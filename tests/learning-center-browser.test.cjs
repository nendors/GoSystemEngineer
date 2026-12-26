"use strict";
const E=require("../assets/engine"),C=require("../assets/content");
const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||"/usr/bin/chromium",headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
try{for(const [width,height] of [[375,667],[390,844],[768,1024],[1280,800],[1440,900]]){
 const c=await b.newContext({viewport:{width,height}}),p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
 const action=(a,id)=>p.locator('[data-action="'+a+'"]'+(id===undefined?"":'[data-id="'+id+'"]'));
 const screen=p.locator("#screen"),key="gse-campus-preview-v1",bookmarkKey=key+":reading-bookmark-v1";
 const raw=()=>p.evaluate(k=>localStorage.getItem(k),key);
 const hub=async()=>{await p.locator('#mobileNav [data-tab="knowledge"]').click();await action("learning-center").click();};
 const fit=async label=>{const d=await p.evaluate(()=>{const e=document.querySelector("#screen");return {w:innerWidth,h:innerHeight,dw:document.documentElement.scrollWidth,dh:document.documentElement.scrollHeight,sh:e.scrollHeight,ch:e.clientHeight}});assert.ok(d.dw<=d.w+1&&d.dh<=d.h+1&&d.sh<=d.ch+2,label+" "+JSON.stringify(d));};
 await p.goto(pathToFileURL(path.resolve(__dirname,"../build/index.html")).href);await p.locator("#stageTitle").waitFor();
 const before=await raw();await hub();assert.match(await screen.innerText(),/当前课 · 自适应学习/);assert.match(await screen.innerText(),/暂无错题/);assert.ok(await action("review").isDisabled());await fit("hub");
 await action("reading-resume").click();await action("lesson-page",1).click();let segment=action("lesson-segment-page",1);if(await segment.count()&&await segment.isEnabled())await segment.click();
 const beforeLesson=await screen.innerText(),mark=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),bookmarkKey);assert.ok(mark.title&&mark.topic);assert.equal(await raw(),before);
 await action("learning-center").click();assert.match(await screen.innerText(),/继续上次阅读/);await fit("resume hub");
 await p.reload();await hub();assert.match(await screen.innerText(),/继续上次阅读/);await action("reading-resume").click();assert.equal(await screen.innerText(),beforeLesson);assert.equal(await raw(),before);
 await action("learning-center").click();await p.evaluate(k=>{const m=JSON.parse(localStorage.getItem(k));m.seed="different-run";localStorage.setItem(k,JSON.stringify(m))},bookmarkKey);
 await hub();assert.equal(await action("reading-resume").innerText(),"进入教材");assert.equal(await raw(),before);
 if(width===375){
  const fixture=E.create(C,"hub-review","错题实验",Date.now()),course=C.courses[0];E.startAdaptive(fixture,C,course.id);
  const q=E.questionById(course,fixture.active.questionIds[0]),wrong=q.kind==="number"?q.correct+1:q.kind==="multi"?q.options.filter(x=>!q.correct.includes(x.id)).slice(0,1).map(x=>x.id):q.options.find(x=>x.id!==q.correct).id;
  E.answerExam(fixture,C,wrong);for(let i=0;i<3;i++)E.confirmCorrection(fixture,i);E.advanceExam(fixture,C);
  while(fixture.active.type==="exam"){const item=E.questionById(course,fixture.active.questionIds[fixture.active.index]);E.answerExam(fixture,C,item.correct);E.advanceExam(fixture,C)}
  E.dismissResult(fixture,C);if(fixture.event)E.chooseEvent(fixture,C,"skip");
  assert.deepEqual(E.reviewQueue(fixture,course).map(x=>x.id),[q.id]);await p.evaluate(({key,fixture})=>localStorage.setItem(key,JSON.stringify(fixture)),{key,fixture});
  await p.reload();await hub();await fit("wrong hub");assert.match(await screen.innerText(),/待纠正错题\s+1 题/);await action("review",course.id).click();
  const started=JSON.parse(await raw());assert.equal(started.active.mode,"review");assert.deepEqual(started.active.questionIds,[q.id]);
 }
 assert.deepEqual(errors,[]);await c.close();console.log("PASS learning hub, exact local bookmark/reload and unchanged game",width,height);
 }}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
