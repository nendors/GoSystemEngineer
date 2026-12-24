(function(root){
"use strict";
function mount(opts){
 const $=id=>document.getElementById(id),api=root.GSECloudSave,Archive=root.GSEArchiveCodec;
 const dialog=$("cloudDialog"),status=$("cloudStatus"),auth=$("cloudAuth"),manage=$("cloudManage"),open=$("cloudOpen");
 let client,emailClient,pinClient,mode="email",remote=null,baseline=null,active=false,auto=false,busy=false,timer=null;
 const emailSessionKey="gse-cloud-session-v1",pinSessionKey="gse-pin-session-v1",sessionKey=()=>mode==="pin"?pinSessionKey:emailSessionKey,baseKey=()=>mode==="pin"?"gse-pin-base-v2:"+client.session.roleKey:"gse-cloud-base-v2:"+client.session.userId,legacyBaseKey=()=>mode==="pin"?"gse-pin-base-v1:"+client.session.roleKey:"gse-cloud-base-v1:"+client.session.userId;
 const readKey=(key,storage=localStorage)=>{try{return JSON.parse(storage.getItem(key))}catch(_){return null}};
 const writeKey=(key,value,storage=localStorage)=>{try{storage.setItem(key,JSON.stringify(value));return true}catch(_){return false}};
 const note=(message)=>{status.textContent=message;open.textContent=active?(auto?"云存档 ✓":"云存档"):"云存档";};
 const snapshot=()=>JSON.parse(JSON.stringify(opts.getState()));
 const readBaseline=async()=>{const old=readKey(baseKey())||readKey(legacyBaseKey());return old?{revision:old.revision,state:await Archive.unpack(old.state)}:null};
 const setBaseline=async(row)=>{const key=baseKey(),saved={revision:row.revision,state:await Archive.pack(row.game_state)};baseline={revision:row.revision,state:row.game_state};remote=row;if(!writeKey(key,saved))throw Error("云端进度已核验，但本地同步基线存储不足；自动同步暂停，原档未删除。")};
 const update=()=>{auth.hidden=active;manage.hidden=!active;document.querySelectorAll('[data-cloud-action]').forEach(b=>b.disabled=busy);$("cloudUser").textContent=active?(mode==="pin"?"角色："+client.session?.roleName:"已登录邮箱云档案"):"未登录";};
 const persistSession=()=>{if(client?.session)writeKey(sessionKey(),client.session,sessionStorage)};
 const info=(row)=>row?"修订 "+row.revision+" · "+new Date(row.updated_at).toLocaleString("zh-CN"):"还没有云端存档";
 const disableAuto=(message)=>{auto=false;note(message)};
 async function backupLocal(){const before=snapshot(),packed=await Archive.pack(before);if(!api.equal(snapshot(),before))throw Error("本地进度在备份期间发生变化，已取消覆盖，请重试。");if(!writeKey("gse-cloud-local-backup",packed))throw Error("本地备份失败，为避免丢失进度，已取消覆盖。")}
 async function perform(fn){if(busy)return;busy=true;update();try{await fn();persistSession()}catch(e){if(auto&&(e instanceof TypeError||e.status>=500||e.status===429)){note("暂时无法联网，已保留本地进度；恢复网络后将重试。")}else{if(mode==="pin"&&!client?.session){active=false;sessionStorage.removeItem(pinSessionKey)}disableAuto(e.message||"同步暂不可用；本地进度已保留。")}}finally{busy=false;update()}}
 async function fetchRemote(){remote=await client.read();$("cloudVersion").textContent=info(remote);return remote}
 async function reconcile(allowUpload=false){
  if(!active)return;
  const row=await fetchRemote(),local=snapshot(),plan=api.syncPlan({local,remote:row,baseline});
  if(plan.kind==="same"){await setBaseline(row);auto=true;note("本地与云端一致。");return}
  if(plan.kind==="download"){if(!opts.validate(row.game_state))throw Error("云存档版本不兼容，请保留当前存档。");await backupLocal();opts.replaceState(row.game_state);await setBaseline(row);auto=true;note("已恢复云端较新的进度，本地原进度已备份。");return}
  if(plan.kind==="upload"&&(baseline||allowUpload)){
   const result=await client.write(local,plan.revision);await setBaseline(result);$("cloudVersion").textContent=info(result);auto=true;note("已同步到云端。");if(!api.equal(snapshot(),local))changed();return;
  }
  disableAuto(row?"本地与云端进度不同。请确认载入云端，或明确选择将本地作为最新存档。":"首次同步，请选择“保存本地到云端”。")
 }
 async function establish(){active=true;auto=false;baseline=await readBaseline();await reconcile(false)}
 function changed(){if(!active||!auto)return;clearTimeout(timer);timer=setTimeout(()=>{if(busy){changed();return}perform(()=>reconcile())},1000)}
 function download(state,name){const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});const link=document.createElement("a");link.href=URL.createObjectURL(blob);link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)}
 function selectMode(next){if(next!==mode){clearTimeout(timer);active=false;auto=false;baseline=null;remote=null;mode=next;}client=mode==="pin"?pinClient:emailClient;return client}
 function updateRole(){if(!active&&$("cloudRoleName")&&!$("cloudRoleName").value)$("cloudRoleName").value=readKey("gse-pin-last-role")||snapshot().name||""}
 try{emailClient=new api.CloudSave(root.GSECloudConfig);pinClient=new root.GSEPinCloudSave.PinCloudSave(root.GSECloudConfig);const pin=readKey(pinSessionKey,sessionStorage),session=readKey(emailSessionKey,sessionStorage);if(pin&&pinClient.restore(pin)){selectMode("pin");perform(establish)}else if(session?.accessToken&&session?.refreshToken&&session?.userId){selectMode("email");emailClient.session=session;perform(establish)}else selectMode("pin")}catch(_){note("云存档服务尚未配置，仍可使用本地存档。");for(const id of ["cloudLogin","cloudSignup","cloudPinLogin","cloudPinRegister"])$(id).disabled=true}
 open.addEventListener("click",()=>{dialog.showModal();updateRole();update()});
 $("cloudClose").onclick=()=>dialog.close();
 $("cloudLoginForm").onsubmit=e=>{e.preventDefault();if(!emailClient)return;const email=$("cloudEmail").value.trim(),password=$("cloudPassword").value;$("cloudPassword").value="";perform(async()=>{selectMode("email");await client.login(email,password);await establish()})};
 $("cloudSignup").onclick=()=>{if(!emailClient)return;const email=$("cloudEmail").value.trim(),password=$("cloudPassword").value;if(!$("cloudEmail").checkValidity()||password.length<8){note("请输入有效邮箱及至少 8 位密码。");return}$("cloudPassword").value="";perform(async()=>{selectMode("email");if(await client.signup(email,password))await establish();else note("请查收注册确认邮件，确认后返回游戏登录。")})};
 const canon=n=>String(n??"").trim().replace(/\s+/gu," ").toLocaleLowerCase();
 function credentials(){return {name:$("cloudRoleName").value.trim(),pin:$("cloudPin").value}}
 function validPin(c){if(!c.name||!/^[0-9]{6}$/.test(c.pin)){note("输入角色名及6位数字PIN。");return false}return true}
 $("cloudPinForm").onsubmit=e=>{e.preventDefault();if(!pinClient)return;const c=credentials();if(!validPin(c))return;$("cloudPin").value="";perform(async()=>{selectMode("pin");await client.login(c.name,c.pin);writeKey("gse-pin-last-role",client.session.roleName);active=true;auto=false;baseline=await readBaseline();const row=await fetchRemote(),local=snapshot();if(!opts.validate(row.game_state))throw Error("云档案版本不兼容。");if(api.equal(local,row.game_state)){await setBaseline(row);auto=true;note("已打开角色云档案。");return}if(baseline){await reconcile(false);return}if(!confirm("打开该角色云档案？当前本地进度将先备份。")){note("已登录，未替换本地进度；可稍后载入。");return}await backupLocal();opts.replaceState(row.game_state);await setBaseline(row);auto=true;note("已打开角色云档案。")})};
 $("cloudPinRegister").onclick=()=>{if(!pinClient)return;const c=credentials();if(!validPin(c))return;const local=snapshot();if(canon(c.name)!==canon(local.name)){note("新建云档案请使用当前本局角色名；不同名字可以先开始新局。");return}if(!confirm("以角色名「"+c.name+"」和自定义PIN保存当前本地进度？已有同名云档案不会被覆盖。"))return;$("cloudPin").value="";perform(async()=>{selectMode("pin");await client.register(c.name,c.pin,local);writeKey("gse-pin-last-role",client.session.roleName);active=true;auto=false;const row=await fetchRemote();await setBaseline(row);auto=true;note("已创建角色云档案，自动同步已启用。");if(!api.equal(snapshot(),local))changed()})};
 $("cloudSync").onclick=()=>perform(()=>reconcile(false));
 $("cloudUpload").onclick=()=>perform(async()=>{const row=await fetchRemote(),local=snapshot();if(row&&!confirm("将本地进度保存为最新云端存档？当前云端进度可能被替换，请先导出备份。"))return;if(row){download(row.game_state,"gse-cloud-before-replace.json")}const result=await client.write(local,row?.revision||0);await setBaseline(result);auto=true;note("已保存本地进度到云端。");$("cloudVersion").textContent=info(result);if(!api.equal(snapshot(),local))changed()});
 $("cloudDownload").onclick=()=>perform(async()=>{const row=await fetchRemote();if(!row)throw Error("还没有云存档。");if(!opts.validate(row.game_state))throw Error("云存档版本与当前游戏不兼容。");if(!confirm("载入云端存档？当前本地进度将自动备份。"))return;await backupLocal();opts.replaceState(row.game_state);await setBaseline(row);auto=true;note("已载入云端存档。");});
 $("cloudLogout").onclick=()=>perform(async()=>{active=false;auto=false;clearTimeout(timer);sessionStorage.removeItem(sessionKey());await client.logout();baseline=null;remote=null;note("已退出云存档；本地存档仍保留。")});
 $("cloudExport").onclick=()=>download(snapshot(),"gose-system-engineer-save.json");
 $("cloudExportBackup").onclick=async()=>{try{const state=readKey("gse-cloud-local-backup")||readKey("gse-campus-content-backup-"+globalThis.GSEEngine?.CONTENT_REVISION)||readKey("gse-campus-content-backup-0.5.1")||readKey("gse-campus-content-backup-0.5")||readKey("gse-campus-migration-backup-v3")||readKey("gse-campus-migration-backup-v2")||readKey("gse-campus-migration-backup-v1");if(state)download(await Archive.unpack(state),"gose-system-engineer-local-backup.json");else{const raw=localStorage.getItem("gse-campus-unreadable-backup");if(raw!==null){const blob=new Blob([raw],{type:"application/json"});const link=document.createElement("a");link.href=URL.createObjectURL(blob);link.download="gse-unreadable-original.json";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)}else note("暂无被替换的备份。")}}catch(e){note(e.message)}};
 $("cloudImport").onchange=async e=>{try{const file=e.target.files?.[0];if(!file)return;if(file.size>16*1024*1024)throw Error("存档文件过大。");const value=await Archive.unpack(JSON.parse(await file.text()));if(!opts.validate(value))throw Error("存档格式或版本不兼容。");if(!confirm("载入备份文件？当前进度将自动备份。"))return;await backupLocal();auto=false;opts.replaceState(value);note("已从文件恢复本地存档；需要时手动选择云端同步。")}catch(error){note(error.message)}finally{e.target.value=""}};
 window.addEventListener("online",()=>{if(active&&auto)changed()});
 window.addEventListener("focus",()=>{if(active&&auto&&!busy)perform(()=>reconcile())});
 setInterval(()=>{if(active&&auto&&!busy&&!document.hidden)perform(()=>reconcile())},12000);
 // Confirmation emails may redirect with a session fragment. Do not log or retain it; user logs in explicitly.
 if(location.hash.includes("access_token=")||location.hash.includes("refresh_token=")){history.replaceState(null,"",location.pathname+location.search);note("邮箱验证完成后，请在云存档对话框登录。")}
 update();return {changed};
}
root.GSECloudUI={mount};
})(window);
