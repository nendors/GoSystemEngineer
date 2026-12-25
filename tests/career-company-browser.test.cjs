"use strict";
const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{for(const viewport of [{width:375,height:667},{width:390,height:844},{width:768,height:1024},{width:1280,height:800},{width:1440,height:900}]){
  const p=await b.newPage({viewport}),errors=[];p.on("pageerror",e=>errors.push(e.message));
  await p.goto(pathToFileURL(path.resolve(__dirname,"../build/index.html")).href);
  await p.locator("#careerDemoBtn").click();
  const labels=await p.locator("#mobileNav button").allTextContents();assert.deepEqual(labels.map(t=>t.slice(1)),["本周","项目","公司","人际","知识","日志"]);
  const saved=await p.evaluate(()=>localStorage.getItem("gse-career-demo-v1"));
  await p.locator('[data-tab="career-ledger"]').click();
  const expected=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem("gse-career-demo-v1")).career,f=GSECareer.forecast(s);return {cash:"¥"+s.cash.toLocaleString("zh-CN"),runway:f.runwayWeeks===null?"—":f.runwayWeeks+"周",debt:s.projects.flatMap(p=>GSECareer.debtHeat(p)),due:f.debtDue.length,receivables:[...f.receivables,...f.changeReceivables].reduce((n,r)=>n+r.amount,0),phases:[s.projects.filter(p=>["discovery","design","delivery","acceptance"].includes(p.stage)).length,s.projects.filter(p=>p.stage==="active").length,s.projects.filter(p=>p.stage==="stable").length]}});
  const dashboard=p.locator(".company-dashboard"),content=await dashboard.innerText();
  for(const label of ["最近实际应收","技术债风险","团队与项目",expected.cash,expected.runway,"待到账 ¥"+expected.receivables.toLocaleString("zh-CN"),"到期 "+expected.due])assert.ok(content.includes(label),label);
  assert.deepEqual(await p.locator(".company-pipeline strong").allTextContents(),expected.phases.map(String));
  assert.match(await p.locator(".company-segments").getAttribute("aria-label"),new RegExp("高风险 "+expected.debt.filter(r=>r.heat==="red").length));
  const d=await p.locator("#screen").evaluate(el=>({ch:el.clientHeight,sh:el.scrollHeight,cw:el.clientWidth,sw:el.scrollWidth}));assert.ok(d.sh<=d.ch+2&&d.sw<=d.cw+2,JSON.stringify({viewport,d}));
  for(const action of ["risk","ledger","trend","annual","timeline","changes"]){await p.locator('[data-action="career-'+action+'"]').first().click();await p.locator('[data-tab="career-ledger"]').click();assert.ok(await dashboard.isVisible());}
  assert.equal(await p.evaluate(()=>localStorage.getItem("gse-career-demo-v1")),saved);
  await p.locator('[data-tab="career-logs"]').click();assert.match(await p.locator("#stageTitle").innerText(),/经营日志/);assert.deepEqual(errors,[]);
  console.log("PASS company cockpit read-only real values and single-screen navigation",viewport);await p.close();
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
