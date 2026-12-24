const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright"),C=require("../assets/content.js");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"]});
 try{for(const size of [{width:390,height:844},{width:375,height:667},{width:768,height:1024},{width:1280,height:800}]){
  const ctx=await browser.newContext({viewport:size,isMobile:size.width<1000,hasTouch:size.width<1000,deviceScaleFactor:1}),p=await ctx.newPage();
  const errors=[],overflows=[];p.on("pageerror",e=>errors.push(e.message));
  await p.clock.install();await p.goto(pathToFileURL(path.resolve(__dirname,"../build/index.html")).href);
  const action=(a,id)=>p.locator('button[data-action="'+a+'"]'+(id!==undefined?'[data-id="'+id+'"]':''));
  const tab=id=>p.locator('#mobileNav button[data-tab="'+id+'"]').click();
  async function answer(q,wrong=false){if(q.kind==="number"){await p.locator("#numericAnswer").fill(String(wrong?q.correct+1:q.correct));await click("number-submit")}else if(q.kind==="multi"){for(const id of wrong?q.correct.slice(0,1):q.correct)await click("multi-pick",id);await click("multi-submit")}else await click("exam-answer",wrong?q.options.find(o=>o.id!==q.correct).id:q.correct)}
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-preview-v1")));
  async function fit(label){const d=await p.evaluate(()=>({w:innerWidth,h:innerHeight,docW:document.documentElement.scrollWidth,docH:document.documentElement.scrollHeight,screenH:document.querySelector("#screen").clientHeight,scrollH:document.querySelector("#screen").scrollHeight}));assert.ok(d.docW<=d.w+1&&d.docH<=d.h+1,JSON.stringify({label,d}));if(d.scrollH>d.screenH+2)overflows.push({label,extra:d.scrollH-d.screenH});}
  async function click(a,id){await action(a,id).click()}
  async function event(){const s=await state();if(!s.event)return;const e=C.events.find(e=>e.id===s.event);await fit("event intro "+e.id);const start=action("event",e.challenge.reward);if(await start.isDisabled()){await click("event","skip");return}await start.click();for(const [i,st] of e.challenge.steps.entries()){await fit("event step "+st.id);if(i===0){await click("event-answer",st.options.find(o=>o.id!==st.correct).id);await fit("event wrong "+st.id);await p.reload();assert.ok(await p.locator(".feedback").isVisible());await click("event-next")}await click("event-answer",st.correct);await fit("event feedback "+st.id);await click("event-next")}await fit("event acceptance");await click("event-result-close")}
  async function enough(min){let t=await state();while(t.energy<min||t.actions<1){await tab("week");if(t.actions<1)await click("act","remedial");else await click("act","rest");await event();t=await state()}}
  await fit("week landing");await click("act","job");await fit("random job");assert.ok((await state()).lastActivity);await click("act","social");await event();await fit("random social");await p.screenshot({path:"/tmp/gse-mobile-home-"+size.width+".png"});
  for(const tabId of ["courses","people","knowledge","logs","week"]){await tab(tabId);await fit(tabId)}
  await tab("knowledge");assert.equal(await p.locator(".attribute").count(),6);await click("titles-open");await fit("title list");await click("title-page",1);await fit("title page2");await click("growth-back");await click("knowledge-open");await fit("knowledge atlas");await click("growth-back");await tab("week");
  for(const [i,c] of C.courses.slice(0,6).entries()){
   await event();await enough(10);await tab("week");await click("open-current");await fit("course "+i);await click("lesson",c.id);
   for(let j=0;j<c.lesson.length;j++){await fit("lesson "+c.id+" "+j);if(j<c.lesson.length-1)await click("lesson-page",1)}
   await click("learn",c.id);await event();await enough(10);await tab("courses");await click("exam",c.id);
   const qids=(await state()).active.questionIds.slice();assert.equal(qids.length,c.examSize);for(const [j,qid] of qids.entries()){const q=c.exam.find(x=>x.id===qid);
    await fit("question "+q.id);assert.equal(await p.locator(".feedback").count(),0);
    await answer(q,j===0);
    if(j===0){assert.equal(await action("exam-next").count(),0);await fit("correction "+q.id);await p.clock.runFor(61000);assert.ok(await p.locator("#correctionPanel").isVisible());}else assert.ok(await p.locator(".mobile-answer-summary").isVisible());await fit("feedback "+q.id);await click("exam-next");
   }
   await fit("result "+c.id);await click("result-toggle");await fit("result detail");await click("result-toggle");await click("result-close");await event();
   await enough(12);await tab("courses");await click("practice",c.id);
   for(const [j,step] of c.practice.steps.entries()){
    await fit("practice "+step.id);
    if(j===0){await click("practice-answer",step.options.find(o=>o.id!==step.correct).id);await fit("wrong practice "+step.id);await p.reload();assert.ok(await p.locator(".feedback").isVisible());await click("practice-next")}
    await click("practice-answer",step.correct);await fit("practice feedback "+step.id);await click("practice-next");
   }
   await fit("practice result "+c.id);await click("result-close");await event();
   await tab("week");await click("advance-week");assert.equal((await state()).weekClosed,true);assert.ok(await action("advance-week").isEnabled());await fit("early close");await tab("courses");await click("review",c.id);assert.deepEqual((await state()).active.questionIds,[qids[0]]);await answer(c.exam.find(q=>q.id===qids[0]));await click("exam-next");await click("result-close");assert.ok(await action("review",c.id).isDisabled());
   await tab("week");await click("advance-week");await fit("next week");
  }
  assert.equal((await state()).calendar.week,7);assert.ok(await action("advance-week").isDisabled());assert.match(await p.locator("#screen").innerText(),/集合与关系/);assert.deepEqual(errors,[]);console.log(JSON.stringify({size,overflows}));await ctx.close();
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
