const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright"),C=require("../assets/content"),E=require("../assets/engine");
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 const ctx=await browser.newContext({viewport:{width:375,height:667},isMobile:true,hasTouch:true,deviceScaleFactor:1}),p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
 const url=pathToFileURL(path.resolve(__dirname,"../build/index.html")).href;await p.goto(url);
 const scroll=[];async function fit(label){const d=await p.evaluate(()=>({w:innerWidth,h:innerHeight,dw:document.documentElement.scrollWidth,dh:document.documentElement.scrollHeight,sh:document.querySelector("#screen").scrollHeight,ch:document.querySelector("#screen").clientHeight}));assert.ok(d.dw<=d.w+1&&d.dh<=d.h+1,JSON.stringify({label,d}));if(d.sh>d.ch+2)scroll.push({label,px:d.sh-d.ch});}
 const action=(a,id)=>p.locator('button[data-action="'+a+'"]'+(id!==undefined?'[data-id="'+id+'"]':''));const click=(a,id)=>action(a,id).click();
 for(let term=1;term<=8;term++){
  const courses=C.courses.filter(c=>(c.term||1)===term);
  const ranked=courses.flatMap(c=>c.lesson.map((l,i)=>({c,i,length:(l.body||"").length+(l.diagram||"").length+(l.title||"").length}))).sort((a,b)=>b.length-a.length);
  const {c,i}=ranked[0];const x=E.create(C,"layout-term-"+term,"教学布局验证");x.calendar.week=term*26;const elapsed=Math.floor((x.calendar.week-1)/52);x.calendar.startDay-=elapsed;x.calendar.dayStartWeek=elapsed*52+1;assert.ok(E.restore(x,C),"valid synthetic layout fixture");await p.evaluate(raw=>localStorage.setItem("gse-campus-preview-v1",raw),JSON.stringify(x));await p.reload();await p.locator('#mobileNav button[data-tab="courses"]').click();let guard=0;while(!(await action("lesson",c.id).count())){assert.ok(++guard<10);await click("course-page",1)}await fit("term "+term+" course "+c.id);await click("lesson",c.id);for(let j=0;j<i;j++)await click("lesson-page",1);await fit("term "+term+" longest textbook "+c.id+" section "+(i+1));assert.ok(await p.locator(".mobile-lesson").isVisible());console.log("PASS layout: term "+term+" "+c.id+" longest textbook section "+(i+1));
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify({size:"375x667",longestSectionInnerScroll:scroll}));await ctx.close();
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
