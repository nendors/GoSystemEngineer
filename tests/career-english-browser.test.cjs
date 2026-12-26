"use strict";
const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||"/usr/bin/chromium",headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});try{
for(const viewport of [{width:375,height:667},{width:390,height:844},{width:768,height:1024},{width:1280,height:800},{width:1440,height:900}]){
 const ctx=await browser.newContext({viewport}),p=await ctx.newPage(),errors=[],state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-career-demo-v1")));
 p.on("pageerror",e=>errors.push(e.message));await p.goto(pathToFileURL(path.resolve(__dirname,"../build/index.html")).href);
 const action=(a,id)=>p.locator('button[data-action="career-'+a+'"]'+(id!==undefined?'[data-id="'+id+'"]':'')),click=(a,id)=>action(a,id).click();
 async function fit(label){const d=await p.evaluate(()=>({width:innerWidth,height:innerHeight,dw:document.documentElement.scrollWidth,dh:document.documentElement.scrollHeight,ch:document.querySelector("#screen").clientHeight,sh:document.querySelector("#screen").scrollHeight}));assert.ok(d.dw<=d.width+1&&d.dh<=d.height+1&&d.sh<=d.ch+2,JSON.stringify({viewport,label,d}));}
 await p.locator("#careerDemoBtn").click();await p.locator('#mobileNav button[data-tab="career-growth"]').click();const baseline=await state();
 await click("era");await click("english-open");assert.match(await p.locator("#screen").innerText(),/Protect a concurrent revision/);await fit("first");
 for(let i=0;i<2;i++){await click("english-page",1);await fit("page "+i);}
 assert.match(await p.locator("#screen").innerText(),/阅读步骤 3 \/ 5/);await p.reload();await p.locator('#mobileNav button[data-tab="career-growth"]').click();await click("era");await click("english-open");
 assert.match(await p.locator("#screen").innerText(),/阅读步骤 3 \/ 5/);assert.deepEqual(await state(),baseline);await fit("bookmark resume");
 for(let i=2;i<4;i++){await click("english-page",1);await fit("page "+i);}
 assert.doesNotMatch(await p.locator("#screen").innerText(),/Correct:/);assert.deepEqual(await state(),baseline);
 await click("english-answer",1);const answered=await state();assert.equal(answered.career.englishEvidence.cards["career-etag-write"].firstCorrect,false);
 const stripped=structuredClone(answered);delete stripped.career.englishEvidence;assert.deepEqual(stripped,baseline);assert.match(await p.locator("#screen").innerText(),/Correct:/);await fit("feedback");
 await click("english-retry");for(let i=0;i<4;i++)await click("english-page",1);await click("english-answer",0);assert.equal((await state()).career.englishEvidence.cards["career-etag-write"].firstCorrect,false);assert.equal((await state()).career.englishEvidence.cards["career-etag-write"].lastCorrect,true);
 await p.reload();const after=await state();assert.equal(after.career.englishEvidence.cards["career-etag-write"].attempts,2);
 await p.locator('#mobileNav button[data-tab="career-growth"]').click();await click("era");await click("english-open");assert.match(await p.locator("#screen").innerText(),/阅读步骤 5 \/ 5/);assert.doesNotMatch(await p.locator("#screen").innerText(),/Correct:/);assert.deepEqual(await state(),after);
 await p.evaluate(()=>{const k="gse-career-demo-v1:career-english-bookmark-v1",b=JSON.parse(localStorage.getItem(k));b.careerSeed="another career";localStorage.setItem(k,JSON.stringify(b))});await p.reload();await p.locator('#mobileNav button[data-tab="career-growth"]').click();await click("era");await click("english-open");assert.match(await p.locator("#screen").innerText(),/阅读步骤 1 \/ 5/);assert.deepEqual(await state(),after);assert.deepEqual(errors,[]);await ctx.close();console.log("PASS actual career bilingual pages, era gate, independent answer and reload",viewport);
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
