const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{chromium}=require("playwright"),C=require("../assets/content");
(async()=>{
 const old=fs.readFileSync(process.env.GSE_ALPHA_HTML||path.resolve(__dirname,"../build/GoSystemEngineer-university-alpha.html"));
 assert.equal(crypto.createHash("sha256").update(old).digest("hex"),"6684f4a9ccc0e8ef74e3b82de9604dc37d4b2bc44973bd5733c45a387664d88a");
 const current=fs.readFileSync(path.resolve(__dirname,"../build/index.html"));let html=old;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:["--no-sandbox"]});const ctx=await browser.newContext({viewport:{width:390,height:844}}),p=await ctx.newPage(),url="https://preview.example.test/game";const errors=[];p.on("pageerror",e=>errors.push(e.message));
 try{
 await p.route("**/*",r=>r.request().url()===url?r.fulfill({contentType:"text/html; charset=utf-8",body:html}):r.abort());
 await p.goto(url);let s=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-preview-v1")));
 const click=(a,id)=>p.locator('button[data-action="'+a+'"]'+(id!==undefined?'[data-id="'+id+'"]':'')).click();
 await p.locator("#new").click();await p.locator("#nameInput").fill("旧档测试");await p.locator("#seedInput").fill("depth-migrate-real");await p.getByRole("button",{name:"确认开始"}).click();
 await p.locator('#mobileNav button[data-tab="courses"]').click();await click("lesson","hardware");const n=await p.locator('[data-action="lesson-page"][data-id="1"]').count();
 for(let i=0;i<20&&await p.locator('[data-action="lesson-page"][data-id="1"]:not([disabled])').count();i++)await click("lesson-page",1);
 await click("learn","hardware");if((await s()).event)await click("event","skip");
 await p.locator('#mobileNav button[data-tab="courses"]').click();await click("exam","hardware");let before=await s();
 async function answer(q,wrong=false){if(q.kind==="number"){await p.locator("#numericAnswer").fill(String(wrong?q.correct+1:q.correct));await click("number-submit")}else if(q.kind==="multi"){for(const k of (wrong?q.correct.slice(0,1):q.correct))await click("multi-pick",k);await click("multi-submit")}else await click("exam-answer",wrong?q.options.find(o=>o.id!==q.correct).id:q.correct)}
 let qid=before.active.questionIds[0];await answer(C.courses[0].exam.find(q=>q.id===qid),true);before=await s();assert.equal(before.active.feedback.correct,false);assert.equal(before.active.index,0);
 await p.evaluate(()=>localStorage.setItem("gse-campus-v1","stable-marker"));html=current;await p.reload();let after=await s();
 assert.deepEqual(after.active.questionIds,before.active.questionIds);assert.deepEqual(after.active.answers,before.active.answers);assert.equal(after.cash,before.cash);assert.equal(after.energy,before.energy);assert.equal(after.actions,before.actions);assert.equal(after.active.index,0);assert.equal(after.knowledge["hardware.hierarchy"],undefined);assert.equal(await p.evaluate(()=>localStorage.getItem("gse-campus-v1")),"stable-marker");
 if(await p.locator("#correctionPanel").count()){await p.clock.install();await p.clock.runFor(61000);}await click("exam-next");for(const id of before.active.questionIds.slice(1)){await answer(C.courses[0].exam.find(q=>q.id===id));await click("exam-next")}
 assert.equal((await s()).active.score,90);await click("result-close");if((await s()).event)await click("event","skip");await p.locator('#mobileNav button[data-tab="courses"]').click();await click("review","hardware");assert.deepEqual((await s()).active.questionIds,[qid]);await answer(C.courses[0].exam.find(q=>q.id===qid));await click("exam-next");await click("result-close");assert.equal((await s()).courseStates.hardware.theory,90);assert.equal(await p.locator('[data-action="review"][data-id="hardware"]').isDisabled(),true);
 assert.deepEqual(errors,[]);console.log("PASS: exact published 0.3-alpha save upgrades in same browser origin with active wrong-answer feedback; exam IDs, resources, review and historical grades preserved; newly added mastery not fabricated; stable save isolated.");
 }finally{await ctx.close();await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
