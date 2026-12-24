const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright"),C=require("../assets/content");
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:["--no-sandbox"]});try{
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}),p=await ctx.newPage();const errors=[];p.on("pageerror",e=>errors.push(e.message));
await p.goto(pathToFileURL(path.resolve(__dirname,"../build/index.html")).href);
const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-preview-v1")));
const action=(a,id)=>p.locator('button[data-action="'+a+'"]'+(id!==undefined?'[data-id="'+id+'"]':''));
const click=(a,id)=>action(a,id).click();
await p.locator('#mobileNav button[data-tab="courses"]').click();
assert.ok(await action("exam","hardware").isEnabled());
await click("exam","hardware");assert.equal((await state()).courseStates.hardware.learned,false);
async function answer(wrong=false){const s=await state(),q=C.courses[0].exam.find(q=>q.id===s.active.questionIds[s.active.index]);if(q.kind==="number"){await p.locator("#numericAnswer").fill(String(wrong?q.correct+1:q.correct));await click("number-submit")}else if(q.kind==="multi"){for(const id of wrong?q.correct.slice(0,1):q.correct)await click("multi-pick",id);await click("multi-submit")}else await click("exam-answer",wrong?q.options.find(o=>o.id!==q.correct).id:q.correct)}
const started=Date.now();await answer(true);assert.ok(await p.locator("#correctionPanel").isVisible());assert.equal(await action("exam-next").count(),0);
await p.waitForTimeout(6000);assert.equal((await state()).active.index,0);const credit=(await state()).active.feedback.correctionElapsed;assert.ok(credit>=4000&&credit<=7000);await p.reload();assert.ok(await p.locator("#correctionPanel").isVisible());assert.equal(await action("exam-next").count(),0);assert.ok((await state()).active.feedback.correctionElapsed>=credit);
await p.waitForFunction(()=>document.querySelector("#correctionPanel")?.textContent.includes("第 2 / 3 步"),{},{timeout:30000});await p.waitForFunction(()=>document.querySelector("#correctionPanel")?.textContent.includes("第 3 / 3 步"),{},{timeout:30000});await p.waitForFunction(()=>document.querySelector("#correctionRemaining")?.textContent.includes("已完成60秒"),{},{timeout:35000});assert.ok(Date.now()-started>=60000);assert.equal((await state()).active.index,0);await click("exam-next");assert.equal((await state()).active.index,1);
await answer();await p.locator("#feedbackPause").click();await p.waitForTimeout(3300);assert.equal((await state()).active.index,1);await p.locator("#feedbackPause").click();await p.waitForFunction(()=>JSON.parse(localStorage.getItem("gse-campus-preview-v1")).active.index===2,{},{timeout:5000});
for(let i=2;i<10;i++){await answer();await click("exam-next")}
assert.equal((await state()).active.score,90);await click("result-close");const s=await state();if(s.event)await click("event","skip");
await p.locator('#mobileNav button[data-tab="courses"]').click();await click("practice","hardware");const st=C.courses[0].practice.steps[0];await click("practice-answer",st.options.find(o=>o.id!==st.correct).id);assert.ok(await p.locator(".feedback").isVisible());
await p.waitForFunction(()=>!JSON.parse(localStorage.getItem("gse-campus-preview-v1")).active.feedback,{},{timeout:5000});assert.equal((await state()).active.index,0);assert.equal((await state()).active.mistakes,1);
const btn=action("practice-answer",st.correct),xy=await btn.boundingBox();await p.touchscreen.tap(xy.x+xy.width/2,xy.y+xy.height/2);await p.touchscreen.tap(xy.x+xy.width/2,xy.y+xy.height/2);assert.equal(await p.evaluate(()=>visualViewport.scale),1);assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector("#screen")).touchAction),"manipulation");assert.deepEqual(errors,[]);
console.log("PASS: browser direct theory without reading, mandatory real 60-second three-phase correction, reload protection and 3-second correct-answer auto advance, pause/resume, wrong practice retry same step, and rapid touch taps no zoom.");
await ctx.close()}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)})
