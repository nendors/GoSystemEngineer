"use strict";
const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||"/usr/bin/chromium",headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
try{for(const width of [375,390,768,1280,1440]){
 const viewport={width,height:width===375?667:width===390?844:width===768?1024:width===1280?800:900};
 const ctx=await browser.newContext({viewport}),p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.goto(pathToFileURL(path.resolve(__dirname,"../build/index.html")).href);await p.locator("#stageTitle").waitFor();
 const dims=()=>p.evaluate(()=>{const r=id=>{const e=document.querySelector(id),b=e.getBoundingClientRect();return{x:b.x,y:b.y,w:b.width,h:b.height,visible:getComputedStyle(e).display!=="none"}};return{width:innerWidth,height:innerHeight,docW:document.documentElement.scrollWidth,docH:document.documentElement.scrollHeight,nav:r("#mobileNav"),main:r(".main"),sidebar:r(".sidebar"),phase:document.body.dataset.phase}});
 const check=async phase=>{const d=await dims();assert.equal(d.phase,phase);assert.ok(d.docW<=d.width+1&&d.docH<=d.height+1,JSON.stringify(d));
  if(width<=680){assert.ok(!d.sidebar.visible);assert.ok(d.nav.y>d.main.y);}
  else{assert.ok(d.nav.x+d.nav.w<=d.main.x+1);assert.ok(d.nav.h>d.nav.w);if(width>=1080){assert.ok(d.sidebar.visible);assert.ok(d.main.x+d.main.w<=d.sidebar.x+1);assert.ok(d.sidebar.w>=220)}else assert.ok(!d.sidebar.visible)}
 };
 const readState=key=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),clickTab=id=>p.locator('#mobileNav button[data-tab="'+id+'"]').click();
 await check("campus");const start=await readState("gse-campus-preview-v1");assert.equal(await p.locator("#contextPhase").textContent(),"2010 / 广州 · 校园生活");
 for(const tab of ["courses","knowledge","people","logs","week"])await clickTab(tab);
 assert.deepEqual(await readState("gse-campus-preview-v1"),start);
 if(width>=1080){assert.match(await p.locator("#contextProgress").textContent(),/本学期教材/);assert.ok(await p.locator("#contextProgress").isVisible());}
 await p.locator("#careerDemoBtn").click();await check("career");assert.match(await p.locator("#contextPhase").textContent(),/创业/);assert.match(await p.locator("#contextProgress").textContent(),/稳定维护/);
 const demo=await readState("gse-career-demo-v1");for(const tab of ["career-projects","career-ledger","career-people","career-growth","career-logs","career-week"])await clickTab(tab);
 assert.deepEqual(await readState("gse-career-demo-v1"),demo);assert.deepEqual(errors,[]);await p.screenshot({path:"/tmp/gse3-workspace-"+width+".png"});console.log("PASS actual campus and career navigation, context and unchanged saves",viewport);await ctx.close();
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
