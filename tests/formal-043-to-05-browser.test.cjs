"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{chromium}=require("playwright"),C=require("../assets/content"),E=require("../assets/engine");
// Same-origin formal old→new test, synthetic role only. RPC transport is isolated
// here; the migration functions and the two-device flow have a separate actual
// PostgreSQL staging integration test.
(async()=>{
 const old=process.env.GSE_OLD_FORMAL||path.resolve(__dirname,"../../gse-formal-04"),current=process.env.GSE_CURRENT_FORMAL||path.resolve(__dirname,".."),origin="https://formal-43-to-05.example.test",name="版本迁移测试",pin="001627";
 const sha=p=>crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
 const oldC=require(path.join(old,"assets/content.js")),oldE=require(path.join(old,"assets/engine.js")),c=C.courses[0],oc=oldC.courses[0],legacySet=new Set(c.legacyExam.map(q=>q.id));
 let seed=null;for(let i=0;i<1000;i++){const k="formal43-to05-"+i,s=oldE.create(oldC,k,name,Date.now());oldE.startExam(s,oldC,oc.id);if(legacySet.has(s.active.questionIds[0])){seed=k;break}}assert.ok(seed,"cannot find old seeded superseded numeric");
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
 const ctx=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true}),p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));let dir=old,remote=null,revisionWrites=[],token="1".repeat(64);
 await p.route(origin+"/**",r=>{const rel=new URL(r.request().url()).pathname.replace(/^\//,"")||"index.html",target=path.resolve(dir,rel);if(!target.startsWith(dir+path.sep)||!fs.existsSync(target))return r.fulfill({status:404,body:"not found"});const ext=path.extname(target);return r.fulfill({contentType:(ext===".js"?"text/javascript":ext===".css"?"text/css":"text/html")+"; charset=utf-8",body:fs.readFileSync(target)})});
 await ctx.route("https://lldmezvyrloexrcmfjrg.supabase.co/**",async route=>{
  const req=route.request(),headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"POST,OPTIONS","Content-Type":"application/json"},reply=data=>route.fulfill({status:200,headers,body:JSON.stringify(data)});
  if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
  const f=req.url().split("/rpc/")[1],d=req.postDataJSON();
  const sess=()=>({status:"ok",role_key:name,role_name:name,token});
  if(f==="gse_pin_register"){assert.equal(d.p_name,name);assert.equal(d.p_pin,pin);assert.equal(remote,null);remote={revision:1,game_state:d.p_state,updated_at:new Date().toISOString()};return reply({...sess(),revision:1})}
  if(f==="gse_pin_login")return reply(d.p_name===name&&d.p_pin===pin?sess():{status:"denied"});
  if(d.p_token!==token)return reply({status:"denied"});
  if(f==="gse_pin_read")return reply({status:"ok",...remote});
  if(f==="gse_pin_write"){if(d.p_expected_revision!==remote.revision)return reply({status:"conflict"});revisionWrites.push(d.p_expected_revision);remote={revision:remote.revision+1,game_state:d.p_state,updated_at:new Date().toISOString()};return reply({status:"ok",...remote})}
  if(f==="gse_pin_logout")return reply({status:"ok"});return reply({status:"denied"});
 });
 await p.goto(origin+"/");assert.match(await p.locator(".hero .pill").innerText(),/0\.4\.3/);
 await p.evaluate(()=>localStorage.setItem("gse-feedback-speed-v1","0"));await p.reload();
 const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-v1"))),raw=()=>p.evaluate(()=>localStorage.getItem("gse-campus-v1")),click=(a,id)=>p.locator('button[data-action="'+a+'"]'+(id!==undefined?'[data-id="'+id+'"]':'')).click();
 const tab=id=>p.locator('#mobileNav button[data-tab="'+id+'"]').click();
 async function answer(q,wrong=false){if(q.kind==="number"){await p.locator("#numericAnswer").fill(String(q.correct+(wrong?1:0)));await click("number-submit")}else if(q.kind==="multi"){for(const k of q.correct)await click("multi-pick",k);await click("multi-submit")}else await click("exam-answer",wrong?q.options.find(o=>o.id!==q.correct).id:q.correct)}
 await p.locator("#new").click();await p.locator("#nameInput").fill(name);await p.locator("#seedInput").fill(seed);await p.getByRole("button",{name:"确认开始"}).click();
 await p.locator("#cloudOpen").click();await p.locator("#cloudRoleName").fill(name);await p.locator("#cloudPin").fill(pin);p.once("dialog",d=>d.accept());await p.locator("#cloudPinRegister").click();await p.getByText("已创建角色云档案，自动同步已启用。",{exact:true}).waitFor();await p.locator("#cloudClose").click();
 await tab("courses");await click("exam","hardware");let oldState=await st();const qid=oldState.active.questionIds[0],q=oc.exam.find(x=>x.id===qid);assert.ok(q&&q.kind==="number"&&legacySet.has(qid),qid);const nextId=qid+"-v2";assert.equal(E.questionById(c,qid).correct,q.correct);assert.notEqual(E.questionById(c,nextId).prompt,q.prompt);
 await answer(q,true);await p.waitForFunction(()=>document.querySelector("#cloudStatus").textContent==="已同步到云端。");oldState=await st();assert.equal(oldState.active.feedback.correct,false);const original=await raw(),oldRevision=remote.revision;assert.deepEqual(remote.game_state.active.answers,oldState.active.answers);
 await p.evaluate(()=>localStorage.setItem("gse-campus-preview-v1","isolated-preview-marker"));dir=current;await p.clock.install();await p.reload();
 const migrated=await st();assert.equal(migrated.contentRevision,"0.5");assert.equal(await p.evaluate(()=>localStorage.getItem("gse-campus-content-backup-0.5")),original);assert.deepEqual(migrated.active.questionIds,oldState.active.questionIds);assert.deepEqual(migrated.active.answers,oldState.active.answers);assert.equal(migrated.active.feedback.correct,false);assert.equal(migrated.active.feedback.text,oldState.active.feedback.text);assert.equal(migrated.cash,oldState.cash);assert.equal(migrated.energy,oldState.energy);assert.equal(migrated.actions,oldState.actions);
 assert.ok(!migrated.knowledge[q.topic]?.questions?.[nextId]);assert.equal(await p.locator("#testDay").count(),0);assert.equal(await p.evaluate(()=>localStorage.getItem("gse-campus-preview-v1")),"isolated-preview-marker");
 assert.ok(await p.locator("#correctionPanel").isVisible());assert.equal(await p.locator('[data-action="exam-next"]').count(),0);await p.clock.runFor(65000);console.log("migration correction elapsed", (await st()).active.feedback.correctionElapsed);await click("exam-next");
 for(const id of oldState.active.questionIds.slice(1)){const oldQ=oc.exam.find(x=>x.id===id);assert.deepEqual(E.questionById(c,id).correct,oldQ.correct);await answer(oldQ);await click("exam-next")}
 const score=(await st()).active.score;assert.equal(score,90);await click("result-close");if((await st()).event)await click("event","skip");assert.equal((await st()).courseStates.hardware.theory,score);
 await tab("courses");await click("review","hardware");assert.deepEqual((await st()).active.questionIds,[qid]);await answer(q);await click("exam-next");await click("result-close");assert.equal((await st()).courseStates.hardware.theory,score);assert.ok(!(await st()).knowledge[q.topic]?.questions?.[nextId]);
 // Fresh draw cannot select old superseded IDs. Actual exam UI is opened again.
 await tab("courses");await click("exam","hardware");assert.ok((await st()).active.questionIds.every(id=>c.exam.some(x=>x.id===id)));assert.ok((await st()).active.questionIds.every(id=>!legacySet.has(id)));assert.ok(!(await st()).knowledge[q.topic]?.questions?.[nextId]);await p.clock.runFor(3000);
 assert.ok(remote.revision>oldRevision);assert.deepEqual(revisionWrites,revisionWrites.map((_,i)=>i+1));assert.equal(remote.game_state.contentRevision,"0.5");
 await p.locator("#cloudOpen").click();let download=p.waitForEvent("download");await p.locator("#cloudExportBackup").click();let f=await download;const backup=JSON.parse(fs.readFileSync(await f.path(),"utf8"));assert.deepEqual(backup.active.answers,oldState.active.answers);assert.equal(backup.version,oldState.version);await p.locator("#cloudClose").click();
 assert.deepEqual(errors,[]);assert.equal(await p.evaluate(()=>localStorage.getItem("gse-campus-content-backup-0.5")),original);
 console.log("PASS exact formal 0.4.3 → 0.5 same-origin superseded numeric, old feedback/score/review, no invented new mastery, new draw excludes legacy, original backup download and sequential cloud revisions; oldIndexSHA="+sha(path.join(old,"index.html"))+" newIndexSHA="+sha(path.join(current,"index.html"))+" oldID="+qid+" newID="+nextId+" revision="+remote.revision);
 await ctx.close();
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
