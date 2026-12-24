(function(root){
"use strict";
function mount(opts){
 const $=id=>document.getElementById(id),api=root.GSECloudSave;
 const dialog=$("cloudDialog"),status=$("cloudStatus"),auth=$("cloudAuth"),manage=$("cloudManage"),open=$("cloudOpen");
 let client,remote=null,baseline=null,active=false,auto=false,busy=false,timer=null;
 const sessionKey="gse-cloud-session-v1",baseKey=()=> "gse-cloud-base-v1:"+client.session.userId;
 const readKey=(key,storage=localStorage)=>{try{return JSON.parse(storage.getItem(key))}catch(_){return null}};
 const writeKey=(key,value,storage=localStorage)=>{try{storage.setItem(key,JSON.stringify(value));return true}catch(_){return false}};
 const note=(message)=>{status.textContent=message;open.textContent=active?(auto?"云存档 ✓":"云存档"):"云存档";};
 const snapshot=()=>JSON.parse(JSON.stringify(opts.getState()));
 const setBaseline=(row)=>{baseline={revision:row.revision,state:row.game_state};writeKey(baseKey(),baseline);remote=row;};
 const update=()=>{auth.hidden=active;manage.hidden=!active;document.querySelectorAll('[data-cloud-action]').forEach(b=>b.disabled=busy);$("cloudUser").textContent=active?"已登录":"未登录";};
 const persistSession=()=>{if(client.session)writeKey(sessionKey,client.session,sessionStorage)};
 const info=(row)=>row?"修订 "+row.revision+" · "+new Date(row.updated_at).toLocaleString("zh-CN"):"还没有云端存档";
 const disableAuto=(message)=>{auto=false;note(message)};
 function backupLocal(){if(!writeKey("gse-cloud-local-backup",snapshot()))throw Error("本地备份失败，为避免丢失进度，已取消覆盖。")}
 async function perform(fn){if(busy)return;busy=true;update();try{await fn();persistSession()}catch(e){if(auto&&(e instanceof TypeError||e.status>=500||e.status===429)){note("暂时无法联网，已保留本地进度；恢复网络后将重试。")}else{disableAuto(e.message||"同步暂不可用；本地进度已保留。")}}finally{busy=false;update()}}
 async function fetchRemote(){remote=await client.read();$("cloudVersion").textContent=info(remote);return remote}
 async function reconcile(allowUpload=false){
  if(!active)return;
  const row=await fetchRemote(),local=snapshot(),plan=api.syncPlan({local,remote:row,baseline});
  if(plan.kind==="same"){setBaseline(row);auto=true;note("本地与云端一致。");return}
  if(plan.kind==="download"){if(!opts.validate(row.game_state))throw Error("云存档版本不兼容，请保留当前存档。");backupLocal();opts.replaceState(row.game_state);setBaseline(row);auto=true;note("已恢复云端较新的进度，本地原进度已备份。");return}
  if(plan.kind==="upload"&&(baseline||allowUpload)){
   const result=await client.write(local,plan.revision);setBaseline(result);$("cloudVersion").textContent=info(result);auto=true;note("已同步到云端。");if(!api.equal(snapshot(),local))changed();return;
  }
  disableAuto(row?"本地与云端进度不同。请确认载入云端，或明确选择将本地作为最新存档。":"首次同步，请选择“保存本地到云端”。")
 }
 async function establish(){active=true;auto=false;baseline=readKey(baseKey());await reconcile(false)}
 function changed(){if(!active||!auto)return;clearTimeout(timer);timer=setTimeout(()=>{if(busy){changed();return}perform(()=>reconcile())},1000)}
 function download(state,name){const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});const link=document.createElement("a");link.href=URL.createObjectURL(blob);link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)}
 try{client=new api.CloudSave(root.GSECloudConfig);const session=readKey(sessionKey,sessionStorage);if(session?.accessToken&&session?.refreshToken&&session?.userId){client.session=session;perform(establish)}}catch(_){note("云存档服务尚未配置，仍可使用本地存档。");$("cloudLogin").disabled=true;$("cloudSignup").disabled=true}
 open.addEventListener("click",()=>{dialog.showModal();update()});
 $("cloudClose").onclick=()=>dialog.close();
 $("cloudLoginForm").onsubmit=e=>{e.preventDefault();if(!client)return;const email=$("cloudEmail").value.trim(),password=$("cloudPassword").value;$("cloudPassword").value="";perform(async()=>{await client.login(email,password);await establish()})};
 $("cloudSignup").onclick=()=>{if(!client)return;const email=$("cloudEmail").value.trim(),password=$("cloudPassword").value;if(!$("cloudEmail").checkValidity()||password.length<8){note("请输入有效邮箱及至少 8 位密码。");return}$("cloudPassword").value="";perform(async()=>{if(await client.signup(email,password))await establish();else note("请查收注册确认邮件，确认后返回游戏登录。")})};
 $("cloudSync").onclick=()=>perform(()=>reconcile(false));
 $("cloudUpload").onclick=()=>perform(async()=>{const row=await fetchRemote(),local=snapshot();if(row&&!confirm("将本地进度保存为最新云端存档？当前云端进度可能被替换，请先导出备份。"))return;if(row){download(row.game_state,"gse-cloud-before-replace.json")}const result=await client.write(local,row?.revision||0);setBaseline(result);auto=true;note("已保存本地进度到云端。");$("cloudVersion").textContent=info(result);if(!api.equal(snapshot(),local))changed()});
 $("cloudDownload").onclick=()=>perform(async()=>{const row=await fetchRemote();if(!row)throw Error("还没有云存档。");if(!opts.validate(row.game_state))throw Error("云存档版本与当前游戏不兼容。");if(!confirm("载入云端存档？当前本地进度将自动备份。"))return;backupLocal();opts.replaceState(row.game_state);setBaseline(row);auto=true;note("已载入云端存档。");});
 $("cloudLogout").onclick=()=>perform(async()=>{active=false;auto=false;clearTimeout(timer);sessionStorage.removeItem(sessionKey);await client.logout();baseline=null;remote=null;note("已退出云存档；本地存档仍保留。")});
 $("cloudExport").onclick=()=>download(snapshot(),"gose-system-engineer-save.json");
 $("cloudExportBackup").onclick=()=>{const state=readKey("gse-cloud-local-backup")||readKey("gse-campus-migration-backup-v3")||readKey("gse-campus-migration-backup-v2")||readKey("gse-campus-migration-backup-v1");if(state)download(state,"gose-system-engineer-local-backup.json");else{const raw=localStorage.getItem("gse-campus-unreadable-backup");if(raw!==null){const blob=new Blob([raw],{type:"application/json"});const link=document.createElement("a");link.href=URL.createObjectURL(blob);link.download="gse-unreadable-original.json";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)}else note("暂无被替换的备份。")}};
 $("cloudImport").onchange=async e=>{try{const file=e.target.files?.[0];if(!file)return;if(file.size>1048576)throw Error("存档文件过大。");const value=JSON.parse(await file.text());if(!opts.validate(value))throw Error("存档格式或版本不兼容。");if(!confirm("载入备份文件？当前进度将自动备份。"))return;backupLocal();auto=false;opts.replaceState(value);note("已从文件恢复本地存档；需要时手动选择云端同步。")}catch(error){note(error.message)}finally{e.target.value=""}};
 window.addEventListener("online",()=>{if(active&&auto)changed()});
 // Confirmation emails may redirect with a session fragment. Do not log or retain it; user logs in explicitly.
 if(location.hash.includes("access_token=")||location.hash.includes("refresh_token=")){history.replaceState(null,"",location.pathname+location.search);note("邮箱验证完成后，请在云存档对话框登录。")}
 update();return {changed};
}
root.GSECloudUI={mount};
})(window);
