const assert=require("node:assert/strict");
const path=require("path");
const {pathToFileURL}=require("url");
const {chromium}=require("playwright");
const C=require("../assets/content.js");
const preview=process.env.GSE_PREVIEW_TEST==="1";
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"]});
try {
 const ctx=await browser.newContext({viewport:{width:1280,height:900}});const p=await ctx.newPage();
 await p.clock.install({time:new Date("2026-12-23T16:00:00Z")});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 const requests=[];p.on("request",req=>{if(/^https?:/.test(req.url()))requests.push(req.url())});
 await p.goto(pathToFileURL(path.resolve(__dirname,preview?"../build/index.html":"../index.html")).href);
 if(preview){assert.ok(await p.locator("#testDay").isVisible());assert.equal(await p.locator("#cloudOpen").count(),0);await p.evaluate(()=>localStorage.setItem("gse-campus-v1","stable-sentinel"))}else assert.equal(await p.locator("#testDay").count(),0);
 await p.screenshot({path:process.env.GSE_SCREENSHOT||"/tmp/gse-campus-desktop.png",fullPage:true});
 const click=(action,id)=>p.locator('button[data-action="'+action+'"]'+(id?'[data-id="'+id+'"]':'')).click();
 const state=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),preview?"gse-campus-preview-v1":"gse-campus-v1");
 const event=async()=>{const s=await state();if(!s.event)return;const ev=C.events.find(e=>e.id===s.event);if(!ev.challenge){await p.locator('button[data-action="event"]:not([disabled])').first().click();return}const start=p.locator('button[data-action="event"][data-id="'+ev.challenge.reward+'"]');if(await start.isDisabled()){await click("event","skip");return}await start.click();for(const [i,st] of ev.challenge.steps.entries()){if(i===0){await click("event-answer",st.options.find(o=>o.id!==st.correct).id);await p.reload();assert.ok(await p.locator(".feedback").isVisible());await click("event-next")}await click("event-answer",st.correct);await click("event-next")}assert.match(await p.locator("#screen").innerText(),/问题已解决/);await click("event-result-close")};
 const restoreEnergy=async min=>{let s=await state();while(s.energy<min){if(s.actions===0)await click("act","remedial");else await click("act","rest");await event();s=await state()}};
 assert.ok(await p.locator('button[data-action="lesson"][data-id="binary"]').isDisabled());
 for (const [week,c] of C.courses.entries()){
   await event();await restoreEnergy(10);await click("lesson",c.id);
   assert.ok((await p.locator("#screen").innerText()).includes(c.lesson[0].title));
   await click("learn",c.id);await event();await restoreEnergy(10);await click("exam",c.id);
   assert.equal(await p.locator(".feedback").count(),0);assert.equal(await p.locator(".option.correct").count(),0);
   for(const [i,q] of c.exam.entries()){
      const opt=i===0?q.options.find(x=>x.id!==q.correct).id:q.correct;
      await click("exam-answer",opt);
      assert.ok(await p.locator(".feedback").isVisible());
      await click("exam-next");
   }
   assert.equal((await state()).active.score,90);await click("result-close");await event();await restoreEnergy(12);await click("practice",c.id);
   for(const [i,t] of c.practice.steps.entries()){
      if(i===0){const wrong=t.options.find(o=>o.id!==t.correct);await click("practice-answer",wrong.id);
        assert.match(await p.locator(".feedback").innerText(),/未达目标/);
        await p.reload();assert.ok(await p.locator(".feedback").isVisible());await click("practice-next");
      }
      await click("practice-answer",t.correct);await click("practice-next");
   }
   assert.equal((await state()).active.score,80);await click("result-close");await event();
 assert.ok(await p.getByText("知识图鉴",{exact:true}).isVisible());assert.ok(await p.getByText("校园关系",{exact:true}).isVisible());
 if(week===0){const before=(await state()).courseStates[c.id].theory;await click("review",c.id);const qid=(await state()).active.questionIds[0];await click("exam-answer",c.exam.find(q=>q.id===qid).correct);await click("exam-next");await click("result-close");assert.equal((await state()).courseStates[c.id].theory,before);}
 if(week===0){assert.ok(await p.locator('button[data-action="advance-week"]').isEnabled());await click("advance-week");assert.equal((await state()).weekClosed,true);assert.equal((await state()).actions,0);assert.ok(await p.locator('button[data-action="advance-week"]').isDisabled());}
 if(preview)await p.locator("#testDay").click();else await p.clock.fastForward(86400000);await p.reload();await click("advance-week");assert.equal((await state()).calendar.week,week+2);
 }
 assert.match(await p.locator("#screen").innerText(),/内容待更新/);assert.ok(await p.locator('button[data-action="advance-week"]').isDisabled());
 await p.reload();assert.match(await p.locator("#screen").innerText(),/内容待更新/);assert.equal(errors.length,0);
 await p.setViewportSize({width:390,height:844});await p.locator("#new").click();
 await p.locator("#nameInput").fill("测试学生");await p.locator("#seedInput").fill("mobile-seed");
 await p.getByRole("button",{name:"确认开始"}).click();assert.equal((await state()).seed,"mobile-seed");
 const dims=await p.evaluate(()=>({w:innerWidth,sw:document.documentElement.scrollWidth}));
 assert.ok(dims.sw<=dims.w+1,JSON.stringify(dims));if(preview){assert.equal(await p.evaluate(()=>localStorage.getItem("gse-campus-v1")),"stable-sentinel");assert.equal(requests.length,0);await p.locator("#testWeek").click();assert.ok(await p.locator("#screen").getByText(/待推进 7 周/).isVisible());assert.equal((await state()).calendar.week,1)}await p.screenshot({path:"/tmp/gse-campus-mobile.png",fullPage:true});
 console.log("PASS: "+(preview?"isolated offline preview (no external requests, separate save, fast-forward), ":"")+"browser six implemented weeks, hidden answer before submission, wrong-step retry, reload mid-task, calendar persistence, mobile viewport no overflow.");
 await ctx.close();
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
