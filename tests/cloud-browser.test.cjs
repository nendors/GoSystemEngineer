const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const {pathToFileURL}=require("node:url");
const path=require("node:path");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"]});
 try{
  let remote=null;
  async function device(name){
   const ctx=await browser.newContext({viewport:{width:390,height:844}});
   await ctx.route("https://lldmezvyrloexrcmfjrg.supabase.co/**",async route=>{
     const req=route.request(),method=req.method(),url=req.url(),headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"GET,POST,PATCH,OPTIONS","Content-Type":"application/json"};
     const respond=(body,status=200)=>route.fulfill({status,headers,body:JSON.stringify(body)});
     if(method==="OPTIONS")return route.fulfill({status:204,headers});
     if(url.includes("/auth/v1/token"))return respond({access_token:"test-token",refresh_token:"test-refresh-token",expires_in:3600,user:{id:"test-user"}});
     if(url.includes("/auth/v1/logout"))return route.fulfill({status:204,headers});
     if(method==="GET")return respond(remote?[remote]:[]);
     const data=req.postDataJSON();
     if(method==="POST"&&remote)return respond({},409);
     if(method==="PATCH"&&!url.endsWith("revision=eq."+remote?.revision))return respond([]);
     remote={revision:data.revision,game_state:data.game_state,updated_at:new Date().toISOString()};
     return respond([remote])
   });
   const p=await ctx.newPage();const errors=[];p.on("pageerror",e=>errors.push(e.message));
   await p.goto(pathToFileURL(path.resolve(__dirname,"../index.html")).href);
   await p.locator("#cloudOpen").click();
   await p.locator("#cloudEmailDetails").evaluate(e=>e.open=true);await p.locator("#cloudEmail").fill("test@example.invalid");await p.locator("#cloudPassword").fill("fake-password");await p.locator("#cloudLogin").click();
   try{await p.locator("#cloudManage").waitFor({state:"visible",timeout:5000})}catch(e){console.log("status",await p.locator("#cloudStatus").innerText(),errors);throw e}
   return {p,ctx,errors,state:()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-v1")))};
  }
  const a=await device("a");await a.p.getByText("首次同步",{exact:false}).waitFor();await a.p.locator("#cloudUpload").click();await a.p.getByText("已保存本地进度到云端。",{exact:true}).waitFor();assert.equal(remote.revision,1);
  await a.p.locator("#cloudClose").click();await a.p.locator('button[data-action="act"][data-id="job"]').click();
  await a.p.waitForFunction(()=>document.querySelector("#cloudStatus").textContent==="已同步到云端。");
  const cash1=(await a.state()).cash;assert.ok(cash1>1200);assert.equal(remote.game_state.cash,cash1);
  const b=await device("b");await b.p.getByText("本地与云端进度不同",{exact:false}).waitFor();b.p.once("dialog",d=>d.accept());await b.p.locator("#cloudDownload").click();await b.p.getByText("已载入云端存档。",{exact:true}).waitFor();assert.equal((await b.state()).cash,cash1);
  await b.p.locator("#cloudClose").click();await b.p.locator('button[data-action="act"][data-id="job"]').click();await b.p.waitForFunction(()=>document.querySelector("#cloudStatus").textContent==="已同步到云端。");
  const cash2=(await b.state()).cash;assert.ok(cash2>cash1);assert.equal(remote.game_state.cash,cash2);
  await a.p.locator('button[data-action="act"][data-id="social"]').click();await a.p.waitForFunction(()=>document.querySelector("#cloudStatus").textContent.includes("本地与云端进度不同"));
  assert.equal(remote.game_state.cash,cash2);assert.equal(remote.revision,3);
  await a.p.locator("#cloudOpen").click();a.p.once("dialog",d=>d.accept());await a.p.locator("#cloudDownload").click();await a.p.getByText("已载入云端存档。",{exact:true}).waitFor();
  assert.ok(await a.p.evaluate(()=>localStorage.getItem("gse-cloud-local-backup")));
  assert.equal(a.errors.length,0);assert.equal(b.errors.length,0);
  console.log("PASS: two browser devices using mocked cloud API, first sync, auto-save, load, conflict prevention and local backup.");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
