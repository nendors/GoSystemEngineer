const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 const ctx=await browser.newContext({viewport:{width:375,height:667},isMobile:true,hasTouch:true}),p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.goto(pathToFileURL(path.resolve(__dirname,"../build/index.html")).href);
 const campus=()=>p.evaluate(()=>localStorage.getItem("gse-campus-preview-v1")),demo=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-career-demo-v1")));const normal=JSON.parse(await campus());assert.equal(normal.calendar.week,1);
 await p.locator("#careerDemoBtn").click();assert.ok((await demo()).demoSandbox);assert.ok((await demo()).career.graduateEvidence.demo);assert.equal((await demo()).career.calendar.week,1);
 const click=(a,id)=>p.locator('button[data-action="career-'+a+'"]'+(id!==undefined?'[data-id="'+id+'"]':'')).click();
 const initial=await demo(),id=initial.career.projects[0].id;await click("start","project|"+id);await click("intro");for(let i=0;i<3;i++){const y=(await demo()).career,o=y.task.steps[i].options.find(x=>x.ok);await click("answer",o.id);await click("next")}
 await click("advance");assert.equal((await demo()).career.history.length,1);await p.locator("#testWeek").click();await click("advance");assert.equal((await demo()).career.calendar.week,2);
 assert.deepEqual(JSON.parse(await campus()),normal);assert.equal(await p.evaluate(()=>localStorage.getItem("gse-preview-clock-v1")),null);assert.equal(await p.evaluate(()=>localStorage.getItem("gse-career-demo-v1:clock")),"7");assert.equal(await p.evaluate(()=>localStorage.getItem("gse-campus-preview-v1:graduates")),null);
 await p.reload();assert.equal((await demo()).career.calendar.week,2);assert.match(await p.locator("#stageTitle").innerText(),/经营决策/);
 await p.locator("#careerDemoBtn").click();assert.equal(JSON.parse(await campus()).calendar.week,1);assert.match(await p.locator("#stageTitle").innerText(),/第 1 周/);assert.equal(await p.evaluate(()=>localStorage.getItem("gse-preview-clock-v1")),null);
 assert.deepEqual(errors,[]);console.log("PASS: explicit independently labelled vocational demo; real browser task, demo clock, durable reload, exit to unchanged university and no fabricated graduation archives.");
 await ctx.close();
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
