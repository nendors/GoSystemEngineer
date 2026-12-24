"use strict";
const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright"),E=require("../assets/engine"),C=require("../assets/content");
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 const sizes=[{width:375,height:667},{width:390,height:844},{width:768,height:1024},{width:1280,height:800}];
 for(const size of sizes){
  const ctx=await browser.newContext({viewport:size,isMobile:size.width<1000,hasTouch:size.width<1000,deviceScaleFactor:1}),p=await ctx.newPage(),errors=[],overflow=[];p.on("pageerror",e=>errors.push(e.message));await p.clock.install();await p.goto(pathToFileURL(path.resolve(__dirname,"../build/index.html")).href);
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-preview-v1")));
  async function fit(label){const d=await p.evaluate(()=>({w:innerWidth,h:innerHeight,dw:document.documentElement.scrollWidth,dh:document.documentElement.scrollHeight,sh:document.querySelector("#screen").scrollHeight,ch:document.querySelector("#screen").clientHeight}));assert.ok(d.dw<=d.w+1&&d.dh<=d.h+1,JSON.stringify({label,d}));if(d.sh>d.ch+2)overflow.push({label,px:d.sh-d.ch})}
  for(let term=1;term<=8;term++){
   // Synthetic layout fixture, not used to claim gameplay elapsed or progress.
   const rank=C.courses.filter(c=>c.term===term).flatMap(c=>c.exam.filter(q=>q.variantTier==="constraint").map(q=>({c,q,weight:q.prompt.length+Math.max(...q.tutor.steps.map(x=>x.length))+q.explanation.length}))).sort((a,b)=>b.weight-a.weight),{c,q}=rank[0];
   const s=E.create(C,"layout-full-"+term,"布局验证",Date.now());s.calendar.week=term*26;const elapsed=Math.floor((s.calendar.week-1)/52);s.calendar.startDay-=elapsed;s.calendar.dayStartWeek=elapsed*52+1;
   E.startExam(s,C,c.id);s.active.questionIds=[q.id];s.active.orders=[[]];s.active.index=0;assert.ok(E.restore(s,C));
   await p.evaluate(raw=>{localStorage.setItem("gse-feedback-speed-v1","0");localStorage.setItem("gse-campus-preview-v1",raw)},JSON.stringify(s));await p.reload();
   assert.equal((await state()).active.questionIds[0],q.id);await fit(term+" question "+q.id);
   await p.locator("#numericAnswer").fill(String(q.correct+1));await p.locator('[data-action="number-submit"]').click();assert.equal((await state()).active.feedback.correct,false);await fit(term+" phase1 "+q.id);
   for(let stage=2;stage<=3;stage++){await p.clock.runFor(21000);assert.match(await p.locator("#correctionPanel").innerText(),new RegExp("第 "+stage+" / 3 步"));await fit(term+" phase"+stage+" "+q.id)}
   await p.clock.runFor(21000);assert.ok(await p.locator('[data-action="exam-next"]').isEnabled());await fit(term+" explanation complete "+q.id);
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({size,terms:8,overflow}));await ctx.close();
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
