// Lossless cloud wire encoding. Gameplay state remains regular JSON in memory.
// No schema mutation, storage/CAS changes or personal data. Unknown formats fail closed.
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.GSEArchiveCodec=api})(globalThis,function(){
"use strict";
const VERSION="gse-career-gzip-v1",THRESHOLD=700000,WIRE_LIMIT=950000,DECODE_LIMIT=8*1024*1024;
const enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
const byteSize=x=>enc.encode(JSON.stringify(x)).length;
const object=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const fail=msg=>{throw Error(msg)};
function base64(bytes){let s="";for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s)}
function from64(value){if(typeof value!=="string"||value.length>WIRE_LIMIT||value.length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(value))fail("职业压缩档格式异常，已停止加载。");let decoded;try{decoded=atob(value)}catch(_){fail("职业压缩档格式异常，已停止加载。")}const bytes=Uint8Array.from(decoded,c=>c.charCodeAt(0));if(base64(bytes)!==value)fail("职业压缩档格式异常，已停止加载。");return bytes}
async function digest(bytes){if(!globalThis.crypto?.subtle)fail("当前环境无法验证职业档案，请保留本地进度。");return Array.from(new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256",bytes)),n=>n.toString(16).padStart(2,"0")).join("")}
async function stream(bytes,Type,limit){if(typeof Type!=="function")fail("当前浏览器不支持职业档案压缩，请保留本地进度。");const reader=new Blob([bytes]).stream().pipeThrough(new Type("gzip")).getReader();let total=0,parts=[];try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>limit){await reader.cancel();fail("职业档案超过安全大小限制，请保留本地进度。")}parts.push(value)}}finally{reader.releaseLock()}const result=new Uint8Array(total);let offset=0;for(const p of parts){result.set(p,offset);offset+=p.byteLength}return result}
function isEnvelope(c){return object(c)&&Object.hasOwn(c,"encoding")}
function careerShape(c){return object(c)&&Number.isSafeInteger(c.version)&&Array.isArray(c.history)&&Array.isArray(c.projects)&&object(c.calendar)&&Number.isSafeInteger(c.calendar.week)}
async function pack(state,{threshold=THRESHOLD}={}){
 if(!object(state)||isEnvelope(state.career))fail("职业档案状态异常，已停止保存。");
 const bytes=byteSize(state);if(bytes<=threshold){if(bytes>WIRE_LIMIT)fail("存档超过云端大小限制，请保留本地进度。");return state}
 if(!careerShape(state.career)){if(bytes<=WIRE_LIMIT)return state;fail("当前存档超过大小限制且无法压缩，请保留本地进度。")}
 if((typeof globalThis.CompressionStream!=="function"||!globalThis.crypto?.subtle)&&bytes<=WIRE_LIMIT)return state;
 const raw=enc.encode(JSON.stringify(state.career));if(raw.length>DECODE_LIMIT)fail("职业档案超过安全大小限制，请保留本地进度。");
 const zipped=await stream(raw,globalThis.CompressionStream,WIRE_LIMIT),hash=await digest(raw);
 const wire={...state,career:{encoding:VERSION,bytes:raw.length,sha256:hash,data:base64(zipped)}};
 const packed=byteSize(wire);if(bytes<=WIRE_LIMIT&&packed>=bytes)return state;if(packed>WIRE_LIMIT)fail("职业档案压缩后仍超过云端大小限制，请保留本地进度。");return wire
}
async function unpack(wire){
 if(!object(wire))fail("云存档格式异常。");const c=wire.career;if(!isEnvelope(c))return wire;
 if(c.encoding!==VERSION||!Number.isSafeInteger(c.bytes)||c.bytes<1||c.bytes>DECODE_LIMIT||typeof c.sha256!=="string"||!/^[0-9a-f]{64}$/.test(c.sha256))fail("职业压缩档版本或长度不兼容，请勿覆盖旧进度。");
 if(byteSize(wire)>WIRE_LIMIT)fail("职业压缩档大小异常。");
 let raw;try{raw=await stream(from64(c.data),globalThis.DecompressionStream,c.bytes)}catch(e){fail("职业压缩档无法安全解码，请保留原档。")}
 if(raw.length!==c.bytes||await digest(raw)!==c.sha256)fail("职业压缩档校验失败，请保留原档。");
 let career;try{career=JSON.parse(dec.decode(raw))}catch(_){fail("职业压缩档内容异常，请保留原档。")}
 if(!careerShape(career)||isEnvelope(career))fail("职业压缩档内容异常，请保留原档。");
 return {...wire,career}
}
return {VERSION,THRESHOLD,WIRE_LIMIT,DECODE_LIMIT,byteSize,pack,unpack};
});
