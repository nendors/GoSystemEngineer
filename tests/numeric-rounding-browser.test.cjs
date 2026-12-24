"use strict";
const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright"),C=require("../assets/content"),E=require("../assets/engine");
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:["--no-sandbox"]});try{
 const ctx=await browser.newContext({viewport:{width:375,height:667},isMobile:true,hasTouch:true}),p=await ctx.newPage();await p.goto(pathToFileURL(path.resolve(__dirname,"../build/index.html")).href);
 const c=C.courses.find(x=>x.id==="netdiag"),q=c.exam.find(x=>x.id==="netdiag.evidence-loss-6-v2");assert.ok(q&&Math.abs(q.correct-Number(q.correct.toFixed(2)))>0.000001);
 // Synthetic isolated examination fixture for a particular real question.
 const x=E.create(C,"rounding-test","精度验证");x.calendar.week=104;x.calendar.startDay--;x.calendar.dayStartWeek=53;E.startExam(x,C,c.id);x.active.questionIds=[q.id];x.active.orders=[[]];assert.ok(E.restore(x,C));
 await p.evaluate(raw=>{localStorage.setItem("gse-campus-preview-v1",raw);localStorage.setItem("gse-feedback-speed-v1","0")},JSON.stringify(x));await p.reload();
 assert.match(await p.locator(".numeric-entry").innerText(),/小数默认两位/);
 await p.locator("#numericAnswer").fill(q.correct.toFixed(2));await p.locator('[data-action="number-submit"]').click();const s=await p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-preview-v1")));assert.equal(s.active.feedback.correct,true);assert.equal(await p.locator("#correctionPanel").count(),0);assert.ok(await p.locator('[data-action="exam-next"]').isEnabled());console.log("PASS actual rounded numeric answer "+q.id+" "+q.correct.toFixed(2)+" accepted without mistaken forced correction");
 await ctx.close();
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
