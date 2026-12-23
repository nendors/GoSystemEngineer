const assert=require("node:assert/strict");
const path=require("path");
const {pathToFileURL}=require("url");
const {chromium}=require("playwright");
const C=require("../assets/content.js");
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"]});
try {
 const ctx=await browser.newContext({viewport:{width:1280,height:900}});const p=await ctx.newPage();
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.goto(pathToFileURL(path.resolve(__dirname,"../index.html")).href);
 await p.screenshot({path:process.env.GSE_SCREENSHOT||"/tmp/gse-campus-desktop.png",fullPage:true});
 const click=(action,id)=>p.locator('button[data-action="'+action+'"]'+(id?'[data-id="'+id+'"]':'')).click();
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-v1")));
 const event=async()=>{const s=await state();if(s.event){const b=p.locator('button[data-action="event"]:not([disabled])').first();await b.click()}};
 const restoreEnergy=async min=>{let s=await state();while(s.energy<min){if(s.actions===0)await click("act","remedial");else await click("act","rest");await event();s=await state()}};
 for (const c of C.courses){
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
   assert.equal((await state()).active.score,75);await click("result-close");await event();await restoreEnergy(12);await click("practice",c.id);
   for(const [i,t] of c.practice.steps.entries()){
      if(i===0){const wrong=t.options.find(o=>o.id!==t.correct);await click("practice-answer",wrong.id);
        assert.match(await p.locator(".feedback").innerText(),/未达目标/);
        await p.reload();assert.ok(await p.locator(".feedback").isVisible());await click("practice-next");
      }
      await click("practice-answer",t.correct);await click("practice-next");
   }
   assert.equal((await state()).active.score,80);await click("result-close");await event();
 }
 await click("finish");assert.match(await p.locator("#screen").innerText(),/完成第一个学期/);
 await p.reload();assert.match(await p.locator("#screen").innerText(),/完成第一个学期/);assert.equal(errors.length,0);
 await p.setViewportSize({width:390,height:844});await p.locator("#new").click();
 await p.locator("#nameInput").fill("测试学生");await p.locator("#seedInput").fill("mobile-seed");
 await p.getByRole("button",{name:"确认开始"}).click();assert.equal((await state()).seed,"mobile-seed");
 const dims=await p.evaluate(()=>({w:innerWidth,sw:document.documentElement.scrollWidth}));
 assert.ok(dims.sw<=dims.w+1,JSON.stringify(dims));await p.screenshot({path:"/tmp/gse-campus-mobile.png",fullPage:true});
 console.log("PASS: browser complete semester, hidden answer before submission, wrong-step retry, reload mid-task, semester report persistence, mobile viewport no overflow.");
 await ctx.close();
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
