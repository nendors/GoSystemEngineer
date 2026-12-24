"use strict";
// Actual migration/functions/roles in isolated PostgreSQL WASM, browser traffic
// intercepted only to transport RPC arguments. No live account or cloud writes.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright"),K=require("../assets/career"),realGraduation=require("./fixtures/graduation.cjs");
(async()=>{
 const root=process.env.GSE_PGLITE_DIST;
 if(!root)throw Error("Set GSE_PGLITE_DIST to @electric-sql/pglite/dist.");
 const {PGlite}=await import(pathToFileURL(path.join(root,"index.js")).href);
 const {pgcrypto}=await import(pathToFileURL(path.join(root,"contrib/pgcrypto.js")).href);
 const db=new PGlite({extensions:{pgcrypto}});
 let browser;
 try{
  await db.exec("create role anon nologin; create role authenticated nologin;");
  await db.exec(fs.readFileSync(path.resolve(__dirname,"../supabase/migrations/20261224_pin_save.sql"),"utf8"));
  await db.exec(fs.readFileSync(path.resolve(__dirname,"pin-cloud-integration.sql"),"utf8"));
  const rpcSQL={
   gse_pin_register:["select public.gse_pin_register($1,$2,$3::jsonb) result",d=>[d.p_name,d.p_pin,JSON.stringify(d.p_state)]],
   gse_pin_login:["select public.gse_pin_login($1,$2) result",d=>[d.p_name,d.p_pin]],
   gse_pin_read:["select public.gse_pin_read($1) result",d=>[d.p_token]],
   gse_pin_write:["select public.gse_pin_write($1,$2::bigint,$3::jsonb) result",d=>[d.p_token,d.p_expected_revision,JSON.stringify(d.p_state)]],
   gse_pin_logout:["select public.gse_pin_logout($1) result",d=>[d.p_token]]
  };
  await db.exec("set role anon");
  let denied=false;try{await db.query("select * from gse_pin_private.archives")}catch{denied=true}assert.ok(denied);
  const rpc=async(name,data)=>{assert.ok(rpcSQL[name],"unexpected RPC "+name);const [sql,args]=rpcSQL[name];return (await db.query(sql,args(data))).rows[0].result};
  const calls=[],failures=[];
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:["--no-sandbox","--disable-dev-shm-usage"]});
  const graduate=realGraduation(),fakeName=graduate.name,fakePin="007321";
  graduate.career=K.create(graduate.graduation,{now:Date.now(),firstDay:K.day()});graduate.careerActive=true;
  async function device(initial){
   const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
   await ctx.route("https://lldmezvyrloexrcmfjrg.supabase.co/**",async route=>{
    const r=route.request(),headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"POST,OPTIONS","Content-Type":"application/json"};
    if(r.method()==="OPTIONS")return route.fulfill({status:204,headers});
    const name=r.url().split("/rpc/")[1];
    try{const result=await rpc(name,r.postDataJSON());calls.push({name,status:result.status,revision:result.revision});await route.fulfill({status:200,headers,body:JSON.stringify(result)})}
    catch(e){failures.push(String(e));await route.fulfill({status:500,headers,body:"{}"})}
   });
   const p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
   await p.goto(pathToFileURL(path.resolve(__dirname,"../index.html")).href);
   if(initial){await p.evaluate(raw=>localStorage.setItem("gse-campus-v1",raw),JSON.stringify(initial));await p.reload()}
   await p.locator("#cloudOpen").click();await p.locator("#cloudRoleName").fill(fakeName);await p.locator("#cloudPin").fill(fakePin);
   const click=(a,id)=>p.locator('button[data-action="career-'+a+'"]'+(id!==undefined?'[data-id="'+id+'"]':'')).click();
   return {p,ctx,errors,click,state:()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-v1"))),status:()=>p.locator("#cloudStatus").innerText()};
  }
  const a=await device(graduate);
  a.p.once("dialog",d=>d.accept());await a.p.locator("#cloudPinRegister").click();
  await a.p.getByText("已创建角色云档案，自动同步已启用。",{exact:true}).waitFor();
  const tokenA=await a.p.evaluate(()=>JSON.parse(sessionStorage.getItem("gse-pin-session-v1")).token);
  assert.equal(await a.p.locator("#cloudPin").inputValue(),"");assert.ok(!await a.p.evaluate(pin=>JSON.stringify(sessionStorage).includes(pin),fakePin));
  await a.p.locator("#cloudClose").click();
  await a.click("start","project|"+graduate.career.projects[0].id);await a.click("intro");
  let x=(await a.state()).career;await a.click("answer",x.task.steps[0].options.find(o=>o.ok).id);await a.p.locator("#feedbackPause").click();
  await a.p.waitForFunction(()=>document.querySelector("#cloudStatus").textContent==="已同步到云端。");
  const first=await rpc("gse_pin_read",{p_token:tokenA});assert.equal(first.game_state.career.task.choices.length,1);
  const b=await device(null);b.p.once("dialog",d=>d.accept());await b.p.locator("#cloudPinLogin").click();await b.p.getByText("已打开角色云档案。",{exact:true}).waitFor();
  const tokenB=await b.p.evaluate(()=>JSON.parse(sessionStorage.getItem("gse-pin-session-v1")).token);
  assert.notEqual(tokenA,tokenB);assert.deepEqual((await b.state()).career.task.choices,first.game_state.career.task.choices);
  await b.p.locator("#cloudClose").click();if((await b.state()).career.task.feedback)await b.click("next");
  x=(await b.state()).career;const selected=x.task.steps[1].options.find(o=>o.ok);await b.click("answer",selected.id);await b.p.locator("#feedbackPause").click();
  await b.p.waitForFunction(()=>document.querySelector("#cloudStatus").textContent==="已同步到云端。");
  const newest=await rpc("gse_pin_read",{p_token:tokenB});assert.equal(newest.game_state.career.task.choices.length,2);
  await a.click("next");x=(await a.state()).career;const alternate=x.task.steps[1].options.find(o=>o.ok&&o.id!==selected.id);assert.ok(alternate);
  await a.click("answer",alternate.id);await a.p.locator("#feedbackPause").click();
  await a.p.waitForFunction(()=>document.querySelector("#cloudStatus").textContent.includes("本地与云端进度不同"));
  const unchanged=await rpc("gse_pin_read",{p_token:tokenA});assert.equal(unchanged.revision,newest.revision);assert.deepEqual(unchanged.game_state.career.task.choices,newest.game_state.career.task.choices);
  // Direct stale CAS is rejected by the real function, not just browser reconciliation.
  assert.equal((await rpc("gse_pin_write",{p_token:tokenA,p_expected_revision:first.revision,p_state:first.game_state})).status,"conflict");
  await a.p.locator("#cloudOpen").click();a.p.once("dialog",d=>d.accept());await a.p.locator("#cloudDownload").click();await a.p.getByText("已载入云端存档。",{exact:true}).waitFor();
  assert.deepEqual((await a.state()).career.task.choices,newest.game_state.career.task.choices);
  assert.ok(await a.p.evaluate(()=>localStorage.getItem("gse-cloud-local-backup")));
  await a.p.locator("#cloudLogout").click();await a.p.getByText("已退出云存档；本地存档仍保留。",{exact:true}).waitFor();
  assert.equal((await rpc("gse_pin_read",{p_token:tokenA})).status,"denied");
  assert.deepEqual(a.errors,[]);assert.deepEqual(b.errors,[]);assert.deepEqual(failures,[]);
  if(process.env.GSE_REAL_CAREER_SNAPSHOT){
   const saved=JSON.parse(fs.readFileSync(process.env.GSE_REAL_CAREER_SNAPSHOT,"utf8")).state;
   assert.equal(saved.name,fakeName);
   const revision=(await rpc("gse_pin_read",{p_token:tokenB})).revision;
   const r=await rpc("gse_pin_write",{p_token:tokenB,p_expected_revision:revision,p_state:saved});
   assert.equal(r.status,"ok");assert.equal(r.revision,revision+1);
   assert.equal(r.game_state.career.history.length,saved.career.history.length);
   assert.deepEqual(r.game_state.career.history,saved.career.history);
   console.log("PASS actual "+saved.career.history.length+"-week browser archive through real PostgreSQL PIN write/read, UTF-8 JS bytes="+Buffer.byteLength(JSON.stringify(saved)));
  }
  await db.exec("reset role");
  const archive=(await db.query("select pin_hash,octet_length(game_state::text) bytes from gse_pin_private.archives")).rows[0];
  assert.match(archive.pin_hash,/^\$2a\$11\$/);assert.notEqual(archive.pin_hash,fakePin);assert.ok(archive.bytes<1048576);
  console.log("PASS actual two browser devices, career evidence, real migrated isolated PostgreSQL RPC, bcrypt PIN, anon role, CAS rejection, backup and revoke; stored bytes="+archive.bytes+"; RPC calls="+calls.length);
  await a.ctx.close();await b.ctx.close();
 }finally{if(browser)await browser.close();await db.close()}
})().catch(e=>{console.error(e);process.exit(1)});
