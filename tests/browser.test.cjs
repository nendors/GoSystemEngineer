const assert=require("node:assert/strict"),fs=require("node:fs"),crypto=require("node:crypto"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright"),C=require("../assets/content.js");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"]});
 const ctx=await browser.newContext({viewport:{width:1280,height:800},acceptDownloads:true});const p=await ctx.newPage();const errors=[],network=[];p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 try{
 const built=path.resolve(__dirname,"../build/index.html"),sha=crypto.createHash("sha256").update(fs.readFileSync(built)).digest("hex"),checkpoint=process.env.GSE_UNIVERSITY_CHECKPOINT||null;let resume=null;if(checkpoint&&fs.existsSync(checkpoint)){resume=JSON.parse(fs.readFileSync(checkpoint,"utf8"));assert.equal(resume.sha256,sha,"checkpoint belongs to another frozen build");assert.ok(resume.state.weekClosed&&resume.state.calendar.week===resume.closedWeeks);assert.equal(resume.state.termReports.length,Math.floor(resume.closedWeeks/26));console.log("RESUME actual university closed week "+resume.closedWeeks)}
 await p.goto(pathToFileURL(built).href);await p.evaluate(()=>localStorage.setItem("gse-feedback-speed-v1","0"));await p.reload();
 const action=(a,id)=>p.locator('button[data-action="'+a+'"]'+(id!==undefined?'[data-id="'+id+'"]':''));
 const click=(a,id)=>action(a,id).click();
 async function answer(q){if(q.kind==="number"){await p.locator("#numericAnswer").fill(String(q.correct));await click("number-submit")}else if(q.kind==="multi"){for(const id of q.correct)await click("multi-pick",id);await click("multi-submit")}else await click("exam-answer",q.correct)}
 const tab=id=>p.locator('#mobileNav button[data-tab="'+id+'"]').click();
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-preview-v1")));
 await p.evaluate(()=>localStorage.setItem("gse-campus-v1","untouched-stable-marker"));
 if(resume){await p.evaluate(({raw,clock,graduates})=>{localStorage.setItem("gse-campus-preview-v1",raw);if(clock!==null)localStorage.setItem("gse-preview-clock-v1",clock);if(graduates!==null)localStorage.setItem("gse-campus-preview-v1:graduates",graduates)}, {raw:JSON.stringify(resume.state),clock:resume.clock??null,graduates:resume.graduates??null});await p.reload()}else{await p.locator("#new").click();await p.locator("#nameInput").fill("毕业测试");await p.locator("#seedInput").fill("university-browser");await p.getByRole("button",{name:"确认开始"}).click();}
 async function event(){const s=await state();if(!s.event)return;const e=C.events.find(x=>x.id===s.event);const btn=action("event",e.challenge.reward);if(await btn.isDisabled()){await click("event","skip");return}await btn.click();for(const st of e.challenge.steps){await click("event-answer",st.correct);await click("event-next")}await click("event-result-close")}
 async function enough(min){let s=await state(),guard=0;while(s.energy<min||s.actions<1){if(++guard>20)throw Error("resources blocked");await tab("week");await click("act",s.actions<1?"remedial":"rest");await event();s=await state()}}
 async function courseOpen(id){await tab("courses");let guard=0;while(!(await action("lesson",id).count())){if(++guard>10)throw Error("course not shown "+id);await click("course-page",1)}}
 async function fit(label){const d=await p.evaluate(()=>({w:innerWidth,h:innerHeight,dw:document.documentElement.scrollWidth,dh:document.documentElement.scrollHeight,screenH:document.querySelector("#screen").clientHeight,sh:document.querySelector("#screen").scrollHeight}));assert.ok(d.dw<=d.w+1&&d.dh<=d.h+1,JSON.stringify({label,d}))}
 const limit=Number(process.env.GSE_END_WEEK)||208;
 let first=1;if(resume){assert.equal((await state()).calendar.week,resume.closedWeeks);first=resume.closedWeeks+1;if(first<=limit){await tab("week");if(await action("advance-week").isDisabled()){assert.equal(resume.closedWeeks%52,0);await p.locator("#testDay").click()}await click("advance-week")}}
 for(let w=first;w<=limit;w++){
   const rule=C.weeks.find(x=>x.week===w);let s=await state();assert.equal(s.calendar.week,w);
   await tab("week");await fit("week "+w);
   if((w-1)%26===0){await click("strategy-open");await p.locator('button[data-action="strategy-choose"]:not([disabled])').first().click();assert.ok(Object.values((await state()).termStrategies).length>0)}
   for(const id of rule.required){const c=C.courses.find(x=>x.id===id),stage=rule.stage||"full";s=await state();let cs=s.courseStates[id];
     if(!cs.learned){await enough(12);await courseOpen(id);await click("lesson",id);for(let k=1;k<c.lesson.length;k++)await click("lesson-page",1);await click("learn",id);await event()}
     if(stage==="learn")continue;
     s=await state();if(s.courseStates[id].theory===null||s.courseStates[id].theory<60){await enough(14);await courseOpen(id);await click("exam",id);const ids=(await state()).active.questionIds.slice();assert.equal(ids.length,c.examSize);for(const qid of ids){const q=c.exam.find(x=>x.id===qid);assert.equal(await p.locator(".feedback").count(),0);await answer(q);const submitted=await state();assert.equal(submitted.active.feedback?.correct,true,JSON.stringify({week:w,question:qid,feedback:submitted.active.feedback,index:submitted.active.index,kind:q.kind,correct:q.correct}));await click("exam-next")}assert.equal((await state()).active.score,100);await click("result-close");await event()}
     if(stage==="theory")continue;
     s=await state();if(s.courseStates[id].practical===null||s.courseStates[id].practical<60){await enough(14);await courseOpen(id);await click("practice",id);for(const step of c.practice.steps){await click("practice-answer",step.correct);await click("practice-next")}assert.equal((await state()).active.score,100);await click("result-close");await event()}
   }
   if(w===1){await enough(14);await courseOpen("hardware");await click("extras-open","hardware");const x=Object.values(C.extraCases).find(q=>q.course==="hardware");await click("extra-case",x.id);await click("case-answer",x.correct);await click("case-next");await event();assert.ok((await state()).caseResults[x.id].passed);await enough(14);await courseOpen("hardware");await click("extras-open","hardware");await click("extra-practice","hardware");for(const st of C.courses[0].extraPractice.steps){await click("practice-answer",st.correct);await click("practice-next")}assert.equal((await state()).courseStates.hardware.extraPractical,100);await click("result-close");await event();}
   if(rule.caseId&&!(await state()).caseResults[rule.caseId]?.passed){await enough(6);await tab("week");await click("case-start");const q=C.cases[rule.caseId];await click("case-answer",q.correct);await click("case-next");await event();assert.ok((await state()).caseResults[rule.caseId].passed)}
   await tab("week");
   
   await click("advance-week");s=await state();
   if(w%26===0&&w<208){assert.equal(s.weekClosed,true);assert.equal(s.termReports.length,w/26);await click("term-report",w/26);await fit("term report "+w/26);await click("report-back");}
   if(checkpoint&&w%4===0){assert.deepEqual(errors,[]);assert.deepEqual(network,[]);const record={sha256:sha,closedWeeks:w,state:await state(),clock:await p.evaluate(()=>localStorage.getItem("gse-preview-clock-v1")),graduates:await p.evaluate(()=>localStorage.getItem("gse-campus-preview-v1:graduates"))};fs.writeFileSync(checkpoint+".tmp",JSON.stringify(record));fs.renameSync(checkpoint+".tmp",checkpoint);console.log("CHECKPOINT actual university closed week "+w)}
   if(w<208){if(w%52===0){assert.ok(await action("advance-week").isDisabled());await p.locator("#testDay").click()}await click("advance-week");s=await state();assert.equal(s.calendar.week,w+1,"advancing "+w);if(w%26===0){console.log("PASS: browser term "+w/26+" completed")}}
   else assert.ok((await state()).finished);
 }
 if(limit===208){const s=await state();assert.equal(s.termReports.length,8);assert.equal(s.graduation.year,2014);assert.equal(Object.keys(s.caseResults).length,70);assert.match(await p.locator("#stageTitle").innerText(),/大学毕业/);const download=p.waitForEvent("download");await click("graduate-export");const d=await download;assert.match(d.suggestedFilename(),/毕业档案/);assert.ok(await p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-preview-v1:graduates")).length===1));await p.screenshot({path:process.env.GSE_GRADUATION_SCREENSHOT||"/tmp/gse-graduation-browser.png"})}
 assert.equal(await p.evaluate(()=>localStorage.getItem("gse-campus-v1")),"untouched-stable-marker");assert.deepEqual(errors,[]);assert.deepEqual(network,[]);console.log("PASS: browser actual UI through week "+limit+", no network, isolated saves and graduation export.");
 }finally{await ctx.close();await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
