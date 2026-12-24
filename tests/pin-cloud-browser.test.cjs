const assert=require("node:assert/strict"),{chromium}=require("playwright"),{pathToFileURL}=require("node:url"),path=require("node:path");
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 let remote=null,tokenNo=0;const allowed=new Set(),fakeName="角色测试",fakePin="001234";
 async function device(first=false){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await ctx.route("https://lldmezvyrloexrcmfjrg.supabase.co/**",async route=>{
   const req=route.request(),method=req.method(),url=req.url(),headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"GET,POST,PATCH,OPTIONS","Content-Type":"application/json"};
   const respond=body=>route.fulfill({status:200,headers,body:JSON.stringify(body)});
   if(method==="OPTIONS")return route.fulfill({status:204,headers});
   const name=url.split("/rpc/")[1],d=req.postDataJSON();
   const session=()=>{const t=(++tokenNo).toString(16).padStart(64,"0");allowed.add(t);return {status:"ok",token:t,role_key:fakeName,role_name:fakeName}};
   if(name==="gse_pin_register"){if(remote)return respond({status:"taken"});if(d.p_name!==fakeName||d.p_pin!==fakePin)return respond({status:"invalid"});remote={revision:1,game_state:d.p_state,updated_at:new Date().toISOString()};return respond({...session(),revision:1})}
   if(name==="gse_pin_login")return respond(d.p_name===fakeName&&d.p_pin===fakePin&&remote?session():{status:"denied"});
   if(!allowed.has(d.p_token))return respond({status:"denied"});
   if(name==="gse_pin_read")return respond({status:"ok",...remote});
   if(name==="gse_pin_write"){if(d.p_expected_revision!==remote.revision)return respond({status:"conflict"});remote={revision:remote.revision+1,game_state:d.p_state,updated_at:new Date().toISOString()};return respond({status:"ok",...remote})}
   if(name==="gse_pin_logout"){allowed.delete(d.p_token);return respond({status:"ok"})}
   return respond({status:"denied"})
  });
  const p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));await p.goto(pathToFileURL(path.resolve(__dirname,"../index.html")).href);
  if(first){await p.locator("#new").click();await p.locator("#nameInput").fill(fakeName);await p.locator("#seedInput").fill("pin-browser");await p.getByRole("button",{name:"确认开始"}).click()}
  await p.locator("#cloudOpen").click();await p.locator("#cloudRoleName").fill(fakeName);await p.locator("#cloudPin").fill(fakePin);return {p,ctx,errors,state:()=>p.evaluate(()=>JSON.parse(localStorage.getItem("gse-campus-v1")))}
 }
 const a=await device(true);a.p.once("dialog",d=>d.accept());await a.p.locator("#cloudPinRegister").click();await a.p.getByText("已创建角色云档案，自动同步已启用。",{exact:true}).waitFor();assert.equal(remote.revision,1);assert.equal(remote.game_state.name,fakeName);
 assert.equal(await a.p.locator("#cloudPin").inputValue(),"");assert.ok(await a.p.evaluate(()=>JSON.parse(sessionStorage.getItem("gse-pin-session-v1")).token));assert.equal(await a.p.evaluate(()=>JSON.stringify(sessionStorage).includes("001234")),false);
 await a.p.locator("#cloudClose").click();await a.p.locator('button[data-action="act"][data-id="job"]').click();await a.p.waitForFunction(()=>document.querySelector("#cloudStatus").textContent==="已同步到云端。");const firstCash=remote.game_state.cash;assert.ok(firstCash>1200);
 const b=await device(false);b.p.once("dialog",d=>d.accept());await b.p.locator("#cloudPinLogin").click();await b.p.getByText("已打开角色云档案。",{exact:true}).waitFor();assert.equal((await b.state()).cash,firstCash);assert.equal((await b.state()).name,fakeName);assert.ok(await b.p.evaluate(()=>localStorage.getItem("gse-cloud-local-backup")));
 await b.p.locator("#cloudClose").click();await b.p.locator('button[data-action="act"][data-id="job"]').click();await b.p.waitForFunction(()=>document.querySelector("#cloudStatus").textContent==="已同步到云端。");const nextCash=remote.game_state.cash,revision=remote.revision;assert.ok(nextCash>firstCash);
 await a.p.locator('button[data-action="act"][data-id="social"]').click();await a.p.waitForFunction(()=>document.querySelector("#cloudStatus").textContent.includes("本地与云端进度不同"));assert.equal(remote.revision,revision);assert.equal(remote.game_state.cash,nextCash);
 await a.p.locator("#cloudOpen").click();a.p.once("dialog",d=>d.accept());await a.p.locator("#cloudDownload").click();await a.p.getByText("已载入云端存档。",{exact:true}).waitFor();assert.equal((await a.state()).cash,nextCash);assert.ok(await a.p.evaluate(()=>localStorage.getItem("gse-cloud-local-backup")));
 await a.p.locator("#cloudLogout").click();await a.p.getByText("已退出云存档；本地存档仍保留。",{exact:true}).waitFor();assert.equal(await a.p.evaluate(()=>sessionStorage.getItem("gse-pin-session-v1")),null);
 assert.deepEqual(a.errors,[]);assert.deepEqual(b.errors,[]);console.log("PASS: actual two-browser PIN UI, register/open same role with leading zero PIN, auto-save, local backup, CAS conflict protection, logout, no stored plaintext PIN; mock backend only.");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
