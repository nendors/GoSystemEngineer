"use strict";
const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright"),C=require("../assets/content");
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:["--no-sandbox","--disable-dev-shm-usage"]});try{
for(const viewport of [{width:375,height:667},{width:390,height:844},{width:768,height:1024},{width:1280,height:800},{width:1440,height:900}]){
 const ctx=await browser.newContext({viewport,hasTouch:viewport.width<800,isMobile:viewport.width<500}),p=await ctx.newPage(),errors=[];
 p.on("pageerror",e=>errors.push(e.message));await p.goto(pathToFileURL(path.resolve(__dirname,"../build/index.html")).href);
 await p.evaluate(()=>localStorage.setItem("gse-feedback-speed-v1","0"));await p.reload();
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-preview-v1")));
 const action=(a,id)=>p.locator('button[data-action="'+a+'"]'+(id!==undefined?'[data-id="'+id+'"]':'')),click=(a,id)=>action(a,id).click();
 async function fit(label){const d=await p.evaluate(()=>({w:innerWidth,h:innerHeight,dw:document.documentElement.scrollWidth,dh:document.documentElement.scrollHeight,ch:document.querySelector("#screen").clientHeight,sh:document.querySelector("#screen").scrollHeight}));assert.ok(d.dw<=d.w+1&&d.dh<=d.h+1&&d.sh<=d.ch+2,JSON.stringify({viewport,label,d}));}
 await p.locator('#mobileNav button[data-tab="courses"]').click();
 const initial=await state();assert.ok(await action("exam","hardware").isEnabled());assert.ok(await action("adaptive-open","hardware").isEnabled());await fit("course");
 await click("adaptive-open","hardware");assert.deepEqual(await state(),initial);assert.equal(await p.locator(".adaptive-card").count(),3);assert.match(await p.locator("#screen").innerText(),/模型估计不是正式分数/);await fit("recommendations");
 await click("adaptive-start","hardware");let v=await state();assert.equal(v.active.mode,"adaptive");assert.equal(v.rng,initial.rng);assert.equal(v.actions,initial.actions-1);assert.equal(v.energy,initial.energy-6);assert.equal(await p.locator(".adaptive-reason").count(),1);
 assert.equal(await p.locator(".mobile-answer-summary").count(),0);await fit("first question");
 let first;
 async function answer(wrong=false){const s=await state(),q=C.courses[0].exam.find(q=>q.id===s.active.questionIds[s.active.index]);if(wrong)first=q;if(q.kind==="number"){await p.locator("#numericAnswer").fill(String(wrong?q.correct+1:q.correct));await click("number-submit")}else if(q.kind==="multi"){const selected=wrong?q.options.filter(o=>!q.correct.includes(o.id)).slice(0,1).map(o=>o.id):q.correct;for(const id of selected)await click("multi-pick",id);await click("multi-submit")}else await click("exam-answer",wrong?q.options.find(o=>o.id!==q.correct).id:q.correct)}
 await answer(true);assert.equal((await state()).active.feedback.correctionStep,0);await click("correction-confirm",0);await p.reload();assert.equal((await state()).active.feedback.correctionStep,1);
 await click("correction-confirm",1);await click("correction-confirm",2);
 for(let i=1;i<3;i++){await answer();if(await action("exam-next").count())await click("exam-next")}
 assert.equal((await state()).active.kind,"adaptive");assert.equal((await state()).courseStates.hardware.theory,null);assert.match(await p.locator("#screen").innerText(),/练习完成/);await fit("result");
 await click("result-close");if((await state()).event)await click("event","skip");await p.locator('#mobileNav button[data-tab="courses"]').click();assert.ok(await action("review","hardware").isEnabled());await click("review","hardware");
 v=await state();assert.equal(v.active.mode,"review");assert.deepEqual(v.active.questionIds,[first.id]);await answer();if(await action("exam-next").count())await click("exam-next");await click("result-close");assert.equal((await state()).courseStates.hardware.theory,null);assert.equal((await state()).knowledge[first.topic].questions[first.id].lastCorrect,true);
 assert.deepEqual(errors,[]);console.log("PASS adaptive real browser read-only recommendation, wrong lecture reload, independent practice and exact wrong review",viewport);await ctx.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
