const assert=require("node:assert/strict"),{chromium}=require("playwright"),{pathToFileURL}=require("node:url"),path=require("node:path"),realGraduation=require("./fixtures/graduation.cjs"),K=require("../assets/career"),D=require("../assets/career-demo"),E=require("../assets/engine"),C=require("../assets/content"),Cal=require("../assets/calendar");
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 let remote=null;
 const g=realGraduation();g.career=K.create(g.graduation,{now:Date.now(),firstDay:K.day()});g.careerActive=true;
 async function device(initial){
  const ctx=await browser.newContext({viewport:{width:390,height:844}});
  await ctx.route("https://lldmezvyrloexrcmfjrg.supabase.co/**",async route=>{
   const req=route.request(),method=req.method(),url=req.url(),headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"GET,POST,PATCH,OPTIONS","Content-Type":"application/json"},respond=(body,status=200)=>route.fulfill({status,headers,body:JSON.stringify(body)});
   if(method==="OPTIONS")return route.fulfill({status:204,headers});
   if(url.includes("/auth/v1/token"))return respond({access_token:"test-token",refresh_token:"test-refresh",expires_in:3600,user:{id:"career-test-user"}});
   if(url.includes("/auth/v1/logout"))return route.fulfill({status:204,headers});
   if(method==="GET")return respond(remote?[remote]:[]);
   const data=req.postDataJSON();if(method==="POST"&&remote)return respond({},409);if(method==="PATCH"&&!url.endsWith("revision=eq."+remote?.revision))return respond([]);
   remote={revision:data.revision,game_state:data.game_state,updated_at:new Date().toISOString()};return respond([remote])
  });
  const p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));await p.goto(pathToFileURL(path.resolve(__dirname,"../index.html")).href);
  if(initial){await p.evaluate(raw=>localStorage.setItem("gse-campus-v1",raw),JSON.stringify(initial));await p.reload()}
  await p.locator("#cloudOpen").click();await p.locator("#cloudEmailDetails").evaluate(e=>e.open=true);await p.locator("#cloudEmail").fill("test@example.invalid");await p.locator("#cloudPassword").fill("fake-password");await p.locator("#cloudLogin").click();await p.locator("#cloudManage").waitFor({state:"visible",timeout:5000});
  return {p,ctx,errors,state:()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-v1"))),click:(a,id)=>p.locator('button[data-action="career-'+a+'"]'+(id!==undefined?'[data-id="'+id+'"]':'')).click()}
 }
 const a=await device(g);await a.p.getByText("首次同步",{exact:false}).waitFor();await a.p.locator("#cloudUpload").click();await a.p.getByText("已保存本地进度到云端。",{exact:true}).waitFor();assert.equal(remote.revision,1);
 await a.p.locator("#cloudClose").click();await a.click("start","project|"+g.career.projects[0].id);await a.click("intro");let x=(await a.state()).career;await a.click("answer",x.task.steps[0].options.find(o=>o.ok).id);await a.p.locator("#feedbackPause").click();
 await a.p.waitForFunction(()=>document.querySelector("#cloudStatus").textContent==="已同步到云端。");const proposed=remote.game_state.career;assert.equal(proposed.task.index,0);assert.equal(proposed.task.feedback.ok,true);assert.equal(proposed.task.choices.length,1);
 const b=await device(null);await b.p.getByText("本地与云端进度不同",{exact:false}).waitFor();b.p.once("dialog",d=>d.accept());await b.p.locator("#cloudDownload").click();await b.p.getByText("已载入云端存档。",{exact:true}).waitFor();assert.deepEqual((await b.state()).career.task.choices,proposed.task.choices);
 await b.p.locator("#cloudClose").click();if((await b.state()).career.task.feedback)await b.click("next");x=(await b.state()).career;assert.equal(x.task.index,1);
 await b.click("answer",x.task.steps[1].options.find(o=>o.ok).id);await b.p.locator("#feedbackPause").click();await b.p.waitForFunction(()=>document.querySelector("#cloudStatus").textContent==="已同步到云端。");const revision=remote.revision,newest=remote.game_state.career;assert.equal(newest.task.choices.length,2);
 await a.click("next");x=(await a.state()).career;assert.equal(x.task.index,1);await a.click("answer",x.task.steps[1].options.find(o=>o.ok&&o.id!==newest.task.choices[1].option).id);await a.p.locator("#feedbackPause").click();await a.p.waitForFunction(()=>document.querySelector("#cloudStatus").textContent.includes("本地与云端进度不同"));assert.equal(remote.revision,revision);assert.deepEqual(remote.game_state.career,newest);
 await a.p.locator("#cloudOpen").click();a.p.once("dialog",d=>d.accept());await a.p.locator("#cloudDownload").click();await a.p.getByText("已载入云端存档。",{exact:true}).waitFor();assert.ok(await a.p.evaluate(()=>localStorage.getItem("gse-cloud-local-backup")));
 // A fictional demo may be legitimate preview state, but cannot import into a real cloud slot.
 const before=(await a.state()).graduation,demonstration=D.create(C,E,Cal,K);
 await a.p.locator("#cloudImport").setInputFiles({name:"demo.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(demonstration))});
 await a.p.getByText("存档格式或版本不兼容。",{exact:true}).waitFor();assert.deepEqual((await a.state()).graduation,before);assert.equal(remote.game_state.demoSandbox,undefined);
 assert.deepEqual(a.errors,[]);assert.deepEqual(b.errors,[]);console.log("PASS: real career state through two mocked cloud browser devices, feedback and evidence persist, compare-and-swap conflict preserves newer state, local backup, fictional demo import rejected.");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
