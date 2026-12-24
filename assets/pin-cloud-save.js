(function(root,factory){const api=factory(typeof module==="object"&&module.exports?require("./archive-codec"):root.GSEArchiveCodec);if(typeof module==="object"&&module.exports)module.exports=api;else root.GSEPinCloudSave=api})(globalThis,function(Archive){
"use strict";
class PinCloudError extends Error {constructor(message,code,status){super(message);this.name="PinCloudError";this.code=code;this.status=status}}
class ConflictError extends PinCloudError {constructor(){super("云端进度已更新，请载入最新存档或另行备份本地进度。","conflict");this.name="ConflictError"}}
const messages={invalid:"角色名、6位数字或存档格式有误。",denied:"角色名或数字不正确，或登录已过期。",taken:"角色名已被占用，请换一个名字，或载入已有档案。",limited:"尝试次数过多，请在15分钟后再试。"};
function credentials(name,pin){if(typeof name!=="string"||/[\u0000-\u001f\u007f]/.test(name)||[...name.trim().replace(/\s+/gu," ")].length<1||[...name.trim().replace(/\s+/gu," ")].length>24||typeof pin!=="string"||!/^[0-9]{6}$/.test(pin))throw new PinCloudError(messages.invalid,"invalid");return {p_name:name,p_pin:pin}}
function validShape(state){return Boolean(state&&typeof state==="object"&&!Array.isArray(state)&&Number.isSafeInteger(state.version)&&state.version>0&&state.version<1e6&&typeof state.name==="string"&&state.name.length>0&&Number.isFinite(state.cash)&&Number.isFinite(state.energy)&&Number.isSafeInteger(state.actions)&&state.actions>=0&&Number.isFinite(state.rng)&&Array.isArray(state.log)&&state.courseStates&&typeof state.courseStates==="object"&&!Array.isArray(state.courseStates)&&Object.keys(state.courseStates).length)}
function goodState(state){if(!validShape(state))return false;const size=Archive.byteSize(state);return size<=1048576||Boolean(state.career&&Array.isArray(state.career.history)&&Archive.byteSize(state.career)<=Archive.DECODE_LIMIT&&Archive.byteSize({...state,career:null})<=Archive.WIRE_LIMIT&&size<=Archive.DECODE_LIMIT+Archive.WIRE_LIMIT)}
async function checkArchive(data){if(!data||!Number.isSafeInteger(data.revision)||data.revision<1||!validShape(data.game_state)||Archive.byteSize(data.game_state)>1048576||typeof data.updated_at!=="string")throw new PinCloudError("云端存档响应异常。","response");const state=await Archive.unpack(data.game_state);if(!goodState(state))throw new PinCloudError("云端存档内容异常。","response");return{revision:data.revision,game_state:state,updated_at:data.updated_at}}
class PinCloudSave {
 constructor(config,fetcher=(...args)=>globalThis.fetch(...args)){
  const url=new URL(config.url);
  if(url.protocol!=="https:"||url.username||url.password||url.pathname!=="/"||url.search||url.hash||!url.hostname.endsWith(".supabase.co"))throw Error("无效的 Supabase 项目地址。");
  if(typeof config.key!=="string"||!config.key.startsWith("sb_publishable_"))throw Error("需要 Supabase Publishable key，不可使用 Secret key。");
  this.base=url.origin;this.key=config.key;this.fetcher=fetcher;this.session=null;this.generation=0;
 }
 async rpc(name,payload){
  const response=await this.fetcher(this.base+"/rest/v1/rpc/"+name,{method:"POST",headers:{apikey:this.key,"Content-Type":"application/json"},body:JSON.stringify(payload),cache:"no-store"});
  if(!response.ok)throw new PinCloudError("云端请求未成功（HTTP "+response.status+"）。","http",response.status);
  const data=await response.json();
  if(!data||typeof data.status!=="string")throw new PinCloudError("云端响应异常。","response");
  if(data.status==="conflict")throw new ConflictError();
  if(data.status!=="ok")throw new PinCloudError(messages[data.status]||"云端请求未成功。",data.status);
  return data;
 }
 restore(session){if(!session||typeof session.roleKey!=="string"||!session.roleKey||typeof session.roleName!=="string"||typeof session.token!=="string"||!/^[0-9a-f]{64}$/.test(session.token))return false;this.generation++;this.session={roleKey:session.roleKey,roleName:session.roleName,token:session.token};return true}
 async register(name,pin,state){if(!goodState(state))throw new PinCloudError(messages.invalid,"invalid");const auth=credentials(name,pin),generation=this.generation,wire=await Archive.pack(state);if(generation!==this.generation)throw new PinCloudError("登录状态已变化。","denied");return this.establish("gse_pin_register",{...auth,p_state:wire})}
 async login(name,pin){return this.establish("gse_pin_login",credentials(name,pin))}
 async establish(rpc,payload){const generation=++this.generation;this.session=null;const result=await this.rpc(rpc,payload);if(generation!==this.generation)throw new PinCloudError("登录状态已变化。","denied");if(!this.restore({roleKey:result.role_key,roleName:result.role_name,token:result.token}))throw new PinCloudError("云端登录响应异常。","response");return this.session.roleKey}
 async authenticated(rpc,payload={}){if(!this.session)throw new PinCloudError("请先登录角色云存档。","denied");const session=this.session;try{const result=await this.rpc(rpc,{...payload,p_token:session.token});if(this.session!==session)throw new PinCloudError("登录状态已变化。","denied");return result}catch(e){if(e.code==="denied"&&this.session===session)this.session=null;throw e}}
 async read(){const session=this.session,archive=await checkArchive(await this.authenticated("gse_pin_read"));if(this.session!==session)throw new PinCloudError("登录状态已变化。","denied");return archive}
 async write(state,expectedRevision){if(!goodState(state)||!Number.isSafeInteger(expectedRevision)||expectedRevision<1)throw new PinCloudError(messages.invalid,"invalid");const session=this.session,wire=await Archive.pack(state);if(this.session!==session)throw new PinCloudError("登录状态已变化。","denied");const archive=await checkArchive(await this.authenticated("gse_pin_write",{p_state:wire,p_expected_revision:expectedRevision}));if(this.session!==session)throw new PinCloudError("登录状态已变化。","denied");if(archive.revision!==expectedRevision+1)throw new ConflictError();return archive}
 async logout(){const session=this.session;this.session=null;this.generation++;if(session)await this.rpc("gse_pin_logout",{p_token:session.token})}
}
return {PinCloudSave,PinCloudError,ConflictError,goodState,credentials};
});
