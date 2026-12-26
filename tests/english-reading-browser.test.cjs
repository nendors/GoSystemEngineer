"use strict";
const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright"),E=require("../assets/engine"),C=require("../assets/content");
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||"/usr/bin/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});try{
for(const viewport of [{width:375,height:667},{width:390,height:844},{width:768,height:1024},{width:1280,height:800},{width:1440,height:900}]){
 const ctx=await browser.newContext({viewport}),p=await ctx.newPage(),errors=[],state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-preview-v1")));
 p.on("pageerror",e=>errors.push(e.message));await p.goto(pathToFileURL(path.resolve(__dirname,"../build/index.html")).href);
 const fixture=E.create(C,"english-ui","阅读实验",Date.now());fixture.courseStates.tcpip.learned=true;await p.evaluate(s=>localStorage.setItem("gse-campus-preview-v1",JSON.stringify(s)),fixture);await p.reload();
 const action=(a,id)=>p.locator('button[data-action="'+a+'"]'+(id!==undefined?'[data-id="'+id+'"]':'')),click=(a,id)=>action(a,id).click();
 async function openLesson(){await p.locator('#mobileNav button[data-tab="knowledge"]').click();await click("knowledge-open");await click("knowledge-search-open");await p.locator("#knowledgeSearchInput").fill("TCP字节流");await click("knowledge-search-run");await click("topic-read","tcpip.transport");}
 await openLesson();
 async function fit(label){const d=await p.evaluate(()=>({width:innerWidth,height:innerHeight,dw:document.documentElement.scrollWidth,dh:document.documentElement.scrollHeight,ch:document.querySelector("#screen").clientHeight,sh:document.querySelector("#screen").scrollHeight}));assert.ok(d.dw<=d.width+1&&d.dh<=d.height+1&&d.sh<=d.ch+2,JSON.stringify({viewport,label,d}));}
 const baseline=await state();await click("english-open","tcpip.transport");assert.match(await p.locator("#screen").innerText(),/What an ACK proves/);assert.deepEqual(await state(),baseline);await fit("first");
 for(let i=0;i<2;i++){await click("english-page",1);await fit("page "+i);}
 assert.match(await p.locator("#screen").innerText(),/阅读步骤 3 \/ 5/);await p.reload();await openLesson();await click("english-open","tcpip.transport");
 assert.match(await p.locator("#screen").innerText(),/阅读步骤 3 \/ 5/);assert.deepEqual(await state(),baseline);await fit("bookmark resume");
 for(let i=2;i<4;i++){await click("english-page",1);await fit("page "+i);}
 assert.match(await p.locator("#screen").innerText(),/What may the client conclude/);assert.doesNotMatch(await p.locator("#screen").innerText(),/Correct:/);
 await click("english-answer",0);const answered=await state();assert.equal(answered.englishEvidence.cards["tcp-seq"].firstCorrect,false);assert.equal(answered.courseStates.tcpip.theory,baseline.courseStates.tcpip.theory);assert.equal(answered.rng,baseline.rng);assert.equal(answered.actions,baseline.actions);assert.match(await p.locator("#screen").innerText(),/Correct:/);await fit("feedback");
 await p.reload();assert.equal((await state()).englishEvidence.cards["tcp-seq"].firstCorrect,false);
 await openLesson();await click("english-open","tcpip.transport");assert.match(await p.locator("#screen").innerText(),/阅读步骤 5 \/ 5/);assert.doesNotMatch(await p.locator("#screen").innerText(),/Correct:/);assert.deepEqual(await state(),answered);
 await p.evaluate(()=>{const k="gse-campus-preview-v1:campus-english-bookmark-v1",b=JSON.parse(localStorage.getItem(k));b.name="another player";localStorage.setItem(k,JSON.stringify(b))});await p.reload();await openLesson();await click("english-open","tcpip.transport");assert.match(await p.locator("#screen").innerText(),/阅读步骤 1 \/ 5/);assert.deepEqual(await state(),answered);assert.deepEqual(errors,[]);
 console.log("PASS bilingual source preview, actual answer, separate durable evidence",viewport);await ctx.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
