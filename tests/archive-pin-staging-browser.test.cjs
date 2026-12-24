"use strict";
// Actual migration/functions/roles in isolated PostgreSQL WASM, browser traffic
// intercepted only to transport RPC arguments. No live account or cloud writes.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright"),K=require("../assets/career"),A=require("../assets/archive-codec"),realGraduation=require("./fixtures/graduation.cjs");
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
  const graduate=realGraduation(),supplied=process.env.GSE_REAL_CAREER_SNAPSHOT?JSON.parse(fs.readFileSync(process.env.GSE_REAL_CAREER_SNAPSHOT,"utf8")).state:null,fakeName=supplied?.name||graduate.name,fakePin="007321";graduate.name=fakeName;graduate.graduation.name=fakeName;
  graduate.career=K.create(graduate.graduation,{now:Date.now(),firstDay:K.day()});graduate.careerActive=true;graduate.career.archiveTestPadding="synthetic fixture for wire testing, not game history. ".repeat(20000);assert.ok(A.byteSize(graduate)>1048576);
  async function device(initial){
   const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});let hold=null,release=null;const pause=()=>{if(!hold)hold=new Promise(r=>{release=r})},resume=()=>{const fn=release;hold=null;release=null;fn?.()};
   await ctx.route("https://lldmezvyrloexrcmfjrg.supabase.co/**",async route=>{
    const r=route.request(),headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"POST,OPTIONS","Content-Type":"application/json"};
    if(r.method()==="OPTIONS")return route.fulfill({status:204,headers});
    const name=r.url().split("/rpc/")[1];if(hold)await hold;
    try{const result=await rpc(name,r.postDataJSON());calls.push({name,status:result.status,revision:result.revision});await route.fulfill({status:200,headers,body:JSON.stringify(result)})}
    catch(e){failures.push(String(e));await route.fulfill({status:500,headers,body:"{}"})}
   });
   const p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
   await p.goto(pathToFileURL(path.resolve(__dirname,"../index.html")).href);await p.evaluate(()=>localStorage.setItem("gse-feedback-speed-v1","0"));await p.reload();
   if(initial){await p.evaluate(raw=>localStorage.setItem("gse-campus-v1",raw),JSON.stringify(initial));await p.reload()}
   await p.locator("#cloudOpen").click();await p.locator("#cloudRoleName").fill(fakeName);await p.locator("#cloudPin").fill(fakePin);
   const click=(a,id)=>p.locator('button[data-action="career-'+a+'"]'+(id!==undefined?'[data-id="'+id+'"]':'')).click();
   return {p,ctx,errors,click,pause,resume,state:()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-v1"))),status:()=>p.locator("#cloudStatus").innerText()};
  }
  // The status text can still show the prior ("synced") write while
  // a fresh compressed snapshot is being serialized. Wait on actual isolated
  // database evidence and the exact new choices, never just a stale label.
  async function waitRemoteChoices(token,expected,minRevision){const deadline=Date.now()+45000;let last=null;while(Date.now()<deadline){const row=await rpc("gse_pin_read",{p_token:token});if(row.status==="ok"){const decoded=await A.unpack(row.game_state),choices=decoded.career.task?.choices||[];last={revision:row.revision,choices};if(row.revision>=minRevision&&choices.length===expected.length&&choices.every((c,i)=>c.option===expected[i].option&&c.step===expected[i].step))return {row,decoded}}await new Promise(resolve=>setTimeout(resolve,400))}throw Error("Actual new remote choices not observed: "+JSON.stringify({expected,minRevision,last}))}
  const a=await device(graduate);
  a.p.once("dialog",d=>d.accept());await a.p.locator("#cloudPinRegister").click();
  await a.p.getByText("已创建角色云档案，自动同步已启用。",{exact:true}).waitFor();
  const tokenA=await a.p.evaluate(()=>JSON.parse(sessionStorage.getItem("gse-pin-session-v1")).token);
  assert.equal(await a.p.locator("#cloudPin").inputValue(),"");assert.ok(!await a.p.evaluate(pin=>JSON.stringify(sessionStorage).includes(pin),fakePin));
  await a.p.locator("#cloudClose").click();
  await a.click("start","project|"+graduate.career.projects[0].id);await a.click("intro");
  let x=(await a.state()).career;await a.click("answer",x.task.steps[0].options.find(o=>o.ok).id);
  const localFirst=(await a.state()).career.task.choices;assert.equal(localFirst.length,1);const firstResult=await waitRemoteChoices(tokenA,localFirst,2);const first=firstResult.row,firstDecoded=firstResult.decoded;await a.p.waitForFunction(()=>document.querySelector("#cloudStatus").textContent==="已同步到云端。");assert.equal(first.game_state.career.encoding,A.VERSION);a.pause();assert.equal(firstDecoded.career.task.choices.length,1);assert.deepEqual(firstDecoded.career.task.choices,localFirst);assert.equal(firstDecoded.career.archiveTestPadding,graduate.career.archiveTestPadding);
  const b=await device(null);b.p.once("dialog",d=>d.accept());await b.p.locator("#cloudPinLogin").click();await b.p.getByText("已打开角色云档案。",{exact:true}).waitFor();
  const tokenB=await b.p.evaluate(()=>JSON.parse(sessionStorage.getItem("gse-pin-session-v1")).token);
  assert.notEqual(tokenA,tokenB);assert.deepEqual((await b.state()).career.task.choices,firstDecoded.career.task.choices);
  await b.p.locator("#cloudClose").click();if((await b.state()).career.task.feedback)await b.click("next");
  x=(await b.state()).career;const selected=x.task.steps[1].options.find(o=>o.ok);await b.click("answer",selected.id);
  const localNewest=(await b.state()).career.task.choices;assert.equal(localNewest.length,2);const resultNewest=await waitRemoteChoices(tokenB,localNewest,first.revision+1),newest=resultNewest.row,newestDecoded=resultNewest.decoded;await b.p.waitForFunction(()=>document.querySelector("#cloudStatus").textContent==="已同步到云端。");assert.equal(newest.game_state.career.encoding,A.VERSION);assert.equal(newestDecoded.career.task.choices.length,2);assert.deepEqual(newestDecoded.career.task.choices,localNewest);
  await a.click("next");x=(await a.state()).career;const alternate=x.task.steps[1].options.find(o=>o.ok&&o.id!==selected.id);assert.ok(alternate);
  await a.click("answer",alternate.id);const competing=(await a.state()).career.task.choices;assert.equal(competing.length,2);assert.notEqual(competing[1].option,localNewest[1].option);a.resume();
  await a.p.waitForFunction(()=>document.querySelector("#cloudStatus").textContent.includes("本地与云端进度不同"));
  const unchanged=await rpc("gse_pin_read",{p_token:tokenA});assert.equal(unchanged.revision,newest.revision);assert.deepEqual((await A.unpack(unchanged.game_state)).career.task.choices,newestDecoded.career.task.choices);
  // Direct stale CAS is rejected by the real function, not just browser reconciliation.
  assert.equal((await rpc("gse_pin_write",{p_token:tokenA,p_expected_revision:first.revision,p_state:first.game_state})).status,"conflict");
  await a.p.locator("#cloudOpen").click();a.p.once("dialog",d=>d.accept());await a.p.locator("#cloudDownload").click();try{await a.p.waitForFunction(expected=>{const raw=JSON.parse(localStorage.getItem("gse-campus-v1"));const backup=localStorage.getItem("gse-cloud-local-backup"),session=JSON.parse(sessionStorage.getItem("gse-pin-session-v1"));const baseline=localStorage.getItem("gse-pin-base-v2:"+session.roleKey);return JSON.stringify(raw.career.task.choices)===JSON.stringify(expected)&&!!backup&&!!baseline},newestDecoded.career.task.choices,{timeout:45000})}catch(e){console.error("download state",JSON.stringify(await a.p.evaluate(()=>({status:document.querySelector("#cloudStatus").textContent,choices:JSON.parse(localStorage.getItem("gse-campus-v1")).career.task?.choices,backup:!!localStorage.getItem("gse-cloud-local-backup")}))));throw e}
  assert.deepEqual((await a.state()).career.task.choices,newestDecoded.career.task.choices);
  const cached=await a.p.evaluate(()=>JSON.parse(localStorage.getItem("gse-cloud-local-backup")));assert.equal(cached.career.encoding,A.VERSION);const savedLocal=await A.unpack(cached);assert.equal(savedLocal.career.archiveTestPadding,graduate.career.archiveTestPadding);assert.deepEqual(savedLocal.career.task.choices,competing);
  const baselineRaw=await a.p.evaluate(()=>JSON.parse(localStorage.getItem("gse-pin-base-v2:"+JSON.parse(sessionStorage.getItem("gse-pin-session-v1")).roleKey)));assert.equal(baselineRaw.state.career.encoding,A.VERSION);assert.equal(await a.p.evaluate(()=>localStorage.getItem("gse-pin-base-v1:"+JSON.parse(sessionStorage.getItem("gse-pin-session-v1")).roleKey)),null);assert.deepEqual((await A.unpack(baselineRaw.state)).career.task.choices,newestDecoded.career.task.choices);
  const download=a.p.waitForEvent("download");await a.p.locator("#cloudExportBackup").click();const file=await download,full=JSON.parse(fs.readFileSync(await file.path(),"utf8"));assert.equal(full.career.archiveTestPadding,graduate.career.archiveTestPadding);assert.ok(A.byteSize(full)>1048576);
  a.p.once("dialog",d=>d.accept());await a.p.locator("#cloudImport").setInputFiles(await file.path());await a.p.getByText("已从文件恢复本地存档；需要时手动选择云端同步。",{exact:true}).waitFor();assert.deepEqual((await a.state()).career.task.choices,full.career.task.choices);assert.equal((await a.state()).career.archiveTestPadding,full.career.archiveTestPadding);
  const beforeQuota=await a.state();await a.p.evaluate(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="gse-campus-v1")throw new DOMException("synthetic quota","QuotaExceededError");return original.call(this,k,v)}});
  a.p.once("dialog",d=>d.accept());await a.p.locator("#cloudDownload").click();await a.p.getByText("本地存储空间不足，已保留原进度，未载入云档。",{exact:true}).waitFor();assert.deepEqual(await a.state(),beforeQuota);
  console.log("PASS large decoded backup export/import, compressed sync baseline/backup, quota failure keeps original");
  await a.p.locator("#cloudLogout").click();await a.p.getByText("已退出云存档；本地存档仍保留。",{exact:true}).waitFor();
  assert.equal((await rpc("gse_pin_read",{p_token:tokenA})).status,"denied");
  assert.deepEqual(a.errors,[]);assert.deepEqual(b.errors,[]);assert.deepEqual(failures,[]);
  if(process.env.GSE_REAL_CAREER_SNAPSHOT){
   const saved=supplied;
   assert.equal(saved.name,fakeName);
   const revision=(await rpc("gse_pin_read",{p_token:tokenB})).revision;
   const r=await rpc("gse_pin_write",{p_token:tokenB,p_expected_revision:revision,p_state:await A.pack(saved,{threshold:1})});
   assert.equal(r.status,"ok");assert.equal(r.revision,revision+1);
   const decoded=await A.unpack(r.game_state);assert.equal(decoded.career.history.length,saved.career.history.length);
   assert.deepEqual(decoded,saved);assert.equal(r.game_state.career.encoding,A.VERSION);
   console.log("PASS actual "+saved.career.history.length+"-week browser archive through real PostgreSQL PIN write/read, UTF-8 JS bytes="+Buffer.byteLength(JSON.stringify(saved)));
  }
  await db.exec("reset role");
  const archive=(await db.query("select pin_hash,octet_length(game_state::text) bytes from gse_pin_private.archives")).rows[0];
  assert.match(archive.pin_hash,/^\$2a\$11\$/);assert.notEqual(archive.pin_hash,fakePin);assert.ok(archive.bytes<1048576);
  console.log("PASS compressed archive actual two browser devices, career evidence, real migrated isolated PostgreSQL RPC, bcrypt PIN, anon role, CAS rejection, backup and revoke; stored bytes="+archive.bytes+"; RPC calls="+calls.length);
  await a.ctx.close();await b.ctx.close();
 }finally{if(browser)await browser.close();await db.close()}
})().catch(e=>{console.error(e);process.exit(1)});
