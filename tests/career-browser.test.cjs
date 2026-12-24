const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright"),E=require("../assets/engine"),C=require("../assets/content"),Cal=require("../assets/calendar"),K=require("../assets/career");
const fs=require("node:fs"),crypto=require("node:crypto");
const realGraduation=require("./fixtures/graduation.cjs");
const graduate=realGraduation();
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 const full=Number(process.env.GSE_CAREER_FULL)||0,checkpoint=full===260&&process.env.GSE_CAREER_CHECKPOINT||null,built=path.resolve(__dirname,"../build/index.html"),buildSha=crypto.createHash("sha256").update(fs.readFileSync(built)).digest("hex");let resume=null;if(checkpoint&&fs.existsSync(checkpoint)){resume=JSON.parse(fs.readFileSync(checkpoint,"utf8"));assert.equal(resume.sha256,buildSha,"checkpoint belongs to another frozen build");assert.ok(resume.state.career.weekClosed&&resume.state.career.history.length===resume.closedWeeks);assert.deepEqual(resume.state.graduation,graduate.graduation);console.log("RESUME actual closed week "+resume.closedWeeks);}
 const sizes=full?[{width:1280,height:800}]:[{width:390,height:844},{width:375,height:667},{width:768,height:1024},{width:1280,height:800}];
 for(const size of sizes){
  const ctx=await browser.newContext({viewport:size,isMobile:size.width<1000,hasTouch:size.width<1000,acceptDownloads:true}),p=await ctx.newPage(),errors=[],network=[],scroll=resume?.scroll?.slice()||[];p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
  const url=pathToFileURL(built).href;await p.goto(url);await p.evaluate(({raw,clock})=>{localStorage.setItem("gse-campus-preview-v1",raw);localStorage.setItem("gse-campus-v1","stable-marker");if(clock!==null)localStorage.setItem("gse-preview-clock-v1",clock)}, {raw:JSON.stringify(resume?.state||graduate),clock:resume?.clock??null});if(full)await p.evaluate(()=>localStorage.setItem("gse-feedback-speed-v1","0"));await p.reload();
  const button=(a,id)=>p.locator('button[data-action="career-'+a+'"]'+(id!==undefined?'[data-id="'+id+'"]':''));const click=(a,id)=>button(a,id).click(full?{force:true}:{}),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-preview-v1"))),cs=async()=> (await st()).career;
  const fit=async label=>{if(full&&!/^(week |closed |projects|people|growth|ledger|week$|graduation)/.test(label))return;const d=await p.evaluate(()=>({w:innerWidth,h:innerHeight,dw:document.documentElement.scrollWidth,dh:document.documentElement.scrollHeight,ch:document.querySelector("#screen").clientHeight,sh:document.querySelector("#screen").scrollHeight}));assert.ok(d.dw<=d.w+1&&d.dh<=d.h+1,JSON.stringify({label,d}));if(d.sh>d.ch+2)scroll.push({label,px:d.sh-d.ch})};
  let weeks=full||8,first=1;if(resume){assert.equal((await cs()).calendar.week,resume.closedWeeks);first=resume.closedWeeks+1;if(first<=weeks){if(await button("advance").isDisabled())await p.locator("#testDay").click();await click("advance")}}else{await fit("graduation");await click("enter");assert.equal((await cs()).calendar.week,1);assert.equal((await cs()).projects[0].architecture.deployment,"single");await fit("career first month");if(!(await cs()).calendar.dayMonthEnd)throw Error("missing monthly pace")}
  for(let w=first;w<=weeks;w++){
   await fit("week "+w);let x=await cs();assert.equal(x.calendar.week,w);assert.equal(x.weekClosed,false);
   if(x.offers.length&&x.cash>x.offers[0].startCost+16000&&w<220&&w%12===5){await click("contract",x.offers[0].id);await fit("contract");await click("accept",x.offers[0].id)}
   x=await cs();const now=Date.now()+1000*Cal.DAY;const opts=K.availableTasks(x,now);let task=opts[0];if((x.cash<3500||task.priority<=2&&w%3===0)&&w>4)task=opts.at(-1);else if(w>4&&w%2===1&&task.priority<=3&&opts.some(t=>t.kind==="people"))task=opts.find(t=>t.kind==="people");
   const id=task.kind+"|"+(task.projectId||"");let guard=0;while(!(await button("start",id).count())){assert.ok(++guard<30);await click("page",1)}
   await click("start",id);await fit("intro");await click("intro");await fit("step 1");
   for(let i=0;i<3;i++){
    let y=await cs(),step=y.task.steps[i];assert.equal(y.task.index,i);
    if(w===1&&i===0){const wrong=step.options.find(o=>!o.ok);await click("answer",wrong.id);await fit("wrong feedback");assert.equal((await cs()).task.feedback.ok,false);
      // Real reload keeps feedback/cost state and retries the same step.
      await p.reload();assert.ok(await p.locator(".feedback").count());assert.equal((await cs()).task.index,0);
      if(!full&&size.width===390){await p.waitForFunction(()=>!JSON.parse(localStorage.getItem("gse-campus-preview-v1")).career.task.feedback,{}, {timeout:5500});assert.equal((await cs()).task.index,0)}else await click("next");
    }
    y=await cs();const o=step.options.filter(o=>o.ok&&o.cost<=y.cash&&o.effort<=y.capacity&&o.effort*10<=y.energy).sort((a,b)=>a.cost-b.cost)[0];assert.ok(o,"no affordable browser choice");await click("answer",o.id);await fit("feedback "+w+"-"+i);assert.ok((await cs()).task.feedback.ok);
    if(w===1&&i===1&&!full&&size.width===390){await p.locator("#feedbackPause").click();await p.waitForTimeout(3100);assert.equal((await cs()).task.index,i);await p.locator("#feedbackPause").click()}
    await click("next");
   }
   assert.ok((await cs()).weekly.completed);await fit("receipt "+w);
   if(w===1&&!full&&size.width===390){const primary=(await cs()).weekly.taskId;await click("optional");await click("intro");for(let j=0;j<3;j++){const y=await cs(),o=y.task.steps[j].options.find(o=>o.ok&&o.cost<=y.cash);await click("answer",o.id);await click("next")}assert.equal((await cs()).weekly.taskId,primary);assert.ok((await cs()).weekly.optional.receipt.income>0);assert.equal(await button("optional").count(),0)}
   await click("advance");assert.ok((await cs()).weekClosed);await fit("closed "+w);
   if(full&&w%4===0){assert.deepEqual(errors,[]);assert.deepEqual(network,[]);if(checkpoint){const record={sha256:buildSha,closedWeeks:w,state:await st(),scroll,clock:await p.evaluate(()=>localStorage.getItem("gse-preview-clock-v1"))};fs.writeFileSync(checkpoint+".tmp",JSON.stringify(record));fs.renameSync(checkpoint+".tmp",checkpoint)}if(w%52===0)console.log("PASS actual career browser year "+w/52);else if(checkpoint)console.log("CHECKPOINT actual closed week "+w)}
   if(w<weeks){if(await button("advance").isDisabled())await p.locator("#testDay").click();await click("advance")}
  }
  const x=await cs();assert.equal(x.history.length,weeks);assert.ok(x.projects[0].acceptedWeek!==null);
  if(full===260){assert.equal(x.months.length,60);assert.equal(x.yearReports.length,5);assert.ok(x.finished);assert.match(await p.locator("#stageTitle").innerText(),/2019/);const pending=p.waitForEvent("download");await click("export");assert.match((await pending).suggestedFilename(),/职业档案/)}
  for(const tab of ["projects","people","growth","ledger","week"]){await p.locator('#mobileNav button[data-tab="career-'+tab+'"]').click();await fit(tab);if(tab==="projects"){await click("tech");await fit("tech details");await click("project-back")}if(tab==="growth"){await click("titles");await fit("titles");await click("growth-back");await click("era");await fit("era");await click("growth-back")}if(tab==="ledger"){await click("annual");await fit("annual");await click("ledger")}}
  assert.deepEqual((await st()).graduation,graduate.graduation);assert.equal(await p.evaluate(()=>localStorage.getItem("gse-campus-v1")),"stable-marker");assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log(JSON.stringify({size,weeks,overflows:scroll.slice(0,30),overflowCount:scroll.length,accepted:x.projects.filter(p=>p.acceptedWeek!==null).length,months:x.months.length}));
  await ctx.close();
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
