(function(root,factory){const api=factory(typeof module==="object"&&module.exports?require("./archive-codec"):root.GSEArchiveCodec);if(typeof module==="object"&&module.exports)module.exports=api;else root.GSECloudSave=api})(globalThis,function(Archive){
"use strict";
class ConflictError extends Error{constructor(){super("云端进度已更新，请先备份或载入最新存档。");this.name="ConflictError"}}
class CloudSave{
 constructor(config,fetcher=(...args)=>globalThis.fetch(...args)){
  const url=new URL(config.url);
  if(url.protocol!=="https:"||url.username||url.password||url.pathname!=="/"||url.search||url.hash||!url.hostname.endsWith(".supabase.co"))throw Error("无效的 Supabase 项目地址。");
  // Only modern browser-safe publishable keys. Never accept admin or secret credentials.
  if(typeof config.key!=="string"||!config.key.startsWith("sb_publishable_"))throw Error("需要 Supabase Publishable key，不可使用 Secret key。");
  this.base=url.origin;this.key=config.key;this.fetcher=fetcher;this.session=null;this.refreshing=null;
 }
 async request(path,{method="GET",payload,token,prefer}={}){
  const headers={apikey:this.key,"Content-Type":"application/json"};if(token)headers.Authorization="Bearer "+token;if(prefer)headers.Prefer=prefer;
  const response=await this.fetcher(this.base+path,{method,headers,body:payload===undefined?undefined:JSON.stringify(payload)});
  if(!response.ok){const error=new Error("云端请求未成功（HTTP "+response.status+"）。");error.status=response.status;throw error}
  if(response.status===204)return null;return response.json()
 }
 setSession(data){
  if(!data?.access_token||!data?.refresh_token||!data.user?.id)throw Error("登录尚未完成，请确认邮箱或重新登录。");
  this.session={accessToken:data.access_token,refreshToken:data.refresh_token,userId:data.user.id,expiresAt:Date.now()+Math.max(0,Number(data.expires_in)||0)*1000};return this.session.userId
 }
 async login(email,password){this.session=null;return this.setSession(await this.request("/auth/v1/token?grant_type=password",{method:"POST",payload:{email,password}}))}
 async signup(email,password){const data=await this.request("/auth/v1/signup",{method:"POST",payload:{email,password}});if(data.access_token&&data.refresh_token){this.setSession(data);return true}return false}
 async token(){
  if(!this.session)throw Error("请先登录云存档。");
  if(this.session.expiresAt>Date.now()+60000)return this.session.accessToken;
  if(!this.refreshing){const previous=this.session;this.refreshing=this.request("/auth/v1/token?grant_type=refresh_token",{method:"POST",payload:{refresh_token:previous.refreshToken}}).then(result=>{if(this.session!==previous)throw Error("登录状态已经变化。");this.setSession(result);return this.session.accessToken}).finally(()=>this.refreshing=null)}
  return this.refreshing
 }
 async logout(){const previous=this.session;this.session=null;if(previous)try{await this.request("/auth/v1/logout?scope=local",{method:"POST",token:previous.accessToken})}catch(_){}}
 async read(){
  const token=await this.token(),session=this.session,id=session.userId;
  const rows=await this.request("/rest/v1/gse_saves?select=revision,game_state,updated_at&user_id=eq."+encodeURIComponent(id),{token});
  if(!Array.isArray(rows)||rows.length>1)throw Error("云端存档响应异常。");if(!rows[0])return null;const row={...rows[0],game_state:await Archive.unpack(rows[0].game_state)};if(this.session!==session)throw Error("登录状态已经变化。");return row
 }
 async write(state,expectedRevision){
  if(!state||typeof state!=="object"||Array.isArray(state)||!Number.isInteger(expectedRevision)||expectedRevision<0)throw Error("存档格式或修订号无效。");
  const token=await this.token(),session=this.session,id=session.userId;
  const create=expectedRevision===0, path="/rest/v1/gse_saves"+(create?"":"?user_id=eq."+encodeURIComponent(id)+"&revision=eq."+expectedRevision);
  const packed=await Archive.pack(state);if(this.session!==session)throw Error("登录状态已经变化。");const payload={game_state:packed,revision:expectedRevision+1};if(create)payload.user_id=id;
  let rows;try{rows=await this.request(path,{method:create?"POST":"PATCH",payload,token,prefer:"return=representation"})}catch(e){if(create&&e.status===409)throw new ConflictError();throw e}
  if(!Array.isArray(rows)||rows.length!==1||rows[0].revision!==expectedRevision+1)throw new ConflictError();
  const row={...rows[0],game_state:await Archive.unpack(rows[0].game_state)};if(this.session!==session)throw Error("登录状态已经变化。");return row
 }
}
function canonical(value){if(Array.isArray(value))return value.map(canonical);if(value&&typeof value==="object")return Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])]));return value}
function equal(a,b){return JSON.stringify(canonical(a))===JSON.stringify(canonical(b))}
function syncPlan({local,remote,baseline}){
 if(!remote)return baseline===null||baseline===undefined?{kind:"upload",revision:0}:{kind:"conflict"};
 if(equal(local,remote.game_state))return{kind:"same",revision:remote.revision};
 if(!baseline)return{kind:"conflict"};
 if(remote.revision===baseline.revision&&equal(remote.game_state,baseline.state))return{kind:"upload",revision:remote.revision};
 if(equal(local,baseline.state))return{kind:"download",revision:remote.revision};
 return{kind:"conflict"}
}
return{CloudSave,ConflictError,syncPlan,equal}
});
