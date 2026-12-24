const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright"),E=require("../assets/engine"),C=require("../assets/content"),Cal=require("../assets/calendar");
function fixture(now){const s=E.create(C,"pace-52-formal","每日配额测试",now);
 const clear=()=>{if(s.event)E.chooseEvent(s,C,"skip")};const ready=()=>{clear();while(s.actions<1||s.energy<15){E.act(s,C,s.actions<1?"remedial":"rest");clear()}};
 for(let w=1;w<=52;w++){const r=C.weeks.find(r=>r.week===w),stage=r.stage||"full";
  for(const id of r.required){const c=C.courses.find(c=>c.id===id),p=s.courseStates[id];
   if(stage==="learn"){ready();E.learn(s,C,id);clear();continue}
   if(p.theory===null){ready();E.startExam(s,C,id);for(const qid of s.active.questionIds) {const q=c.exam.find(q=>q.id===qid);E.answerExam(s,C,q.correct);E.advanceExam(s,C)}E.dismissResult(s,C);clear()}
   if(stage!=="theory"&&p.practical===null){ready();E.startPractice(s,C,id);for(const v of c.practice.steps){E.answerPractice(s,C,v.correct);E.advancePractice(s,C)}E.dismissResult(s,C);clear()}
  }
  if(r.caseId&&!s.caseResults[r.caseId]?.passed){ready();E.startCase(s,C);E.answerCase(s,C,C.cases[r.caseId].correct);E.nextCase(s,C);clear()}
  E.advanceWeek(s,C,now);if(w<52)E.advanceWeek(s,C,now)
 }
 assert.equal(s.weekHistory.length,52);assert.equal(E.timeStatus(s,C,now).remaining,0);assert.throws(()=>E.advanceWeek(s,C,now));return s
}
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 const ctx=await browser.newContext({viewport:{width:375,height:667},isMobile:true,hasTouch:true}),p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
 const now=Date.parse("2026-12-23T16:00:00Z"),s=fixture(now);
 // Inject the test clock only into the test browser, not the published game.
 await ctx.addInitScript(t=>{const original=Date.now;Date.now=()=>Number(localStorage.getItem("__pace_test_clock")||t);if(!Number.isFinite(Date.now()))Date.now=original},now);
 await p.goto(pathToFileURL(path.resolve(__dirname,"../index.html")).href);
 await p.evaluate(raw=>{localStorage.setItem("gse-campus-v1",raw);localStorage.setItem("gse-campus-preview-v1","test-marker")},JSON.stringify(s));await p.reload();
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-v1"))),button=p.locator('[data-action="advance-week"]');
 assert.match(await p.locator("#screen").innerText(),/今日配额已用完/);assert.ok(await button.isDisabled());assert.equal((await state()).calendar.week,52);assert.equal((await state()).weekHistory.length,52);
 await p.evaluate(t=>localStorage.setItem("__pace_test_clock",String(t)),now-3*Cal.DAY);await p.reload();assert.ok(await button.isDisabled());assert.equal((await state()).calendar.dayStartWeek,1);
 await p.evaluate(t=>localStorage.setItem("__pace_test_clock",String(t)),now+7*Cal.DAY);await p.reload();assert.ok(await button.isEnabled());assert.match(await p.locator("#screen").innerText(),/今日还可完成 52 周/);await button.click();assert.equal((await state()).calendar.week,53);assert.equal((await state()).calendar.dayStartWeek,53);assert.equal((await state()).weekHistory.length,52);assert.equal(await p.evaluate(()=>localStorage.getItem("gse-campus-preview-v1")),"test-marker");
 assert.equal(await p.locator("#testDay").count(),0);assert.deepEqual(errors,[]);
 console.log("PASS: 52 actual campus weeks in one UTC+8 day; game refuses week 53, reload/clock rollback not a reset, seven offline days grant only 52 more upon return, formal preview isolation.");
 await ctx.close()
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
