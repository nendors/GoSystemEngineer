(function(root,factory){const v=factory();if(typeof module==="object"&&module.exports)module.exports=v;else root.GSEAdaptiveLearning=v})(globalThis,function(){
"use strict";
// BKT parameters are explicit, conservative design priors, NOT calibrated player data.
// This module never reads/writes the game's RNG, resources, exam marks or wrong queue.
const VERSION=1, MIN=.01, MAX=.99, PRIOR=.25, SLIP=.12, TRANSFER_T=.08;
const clamp=(p)=>Math.max(MIN,Math.min(MAX,p));
const own=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined;
const plain=o=>!!o&&typeof o==="object"&&!Array.isArray(o)&&(Object.getPrototypeOf(o)===Object.prototype||Object.getPrototypeOf(o)===null);
const idOK=id=>typeof id==="string"&&id.length>0&&id.length<=180&&!["__proto__","constructor","prototype"].includes(id)&&/^[a-zA-Z0-9._|:-]+$/.test(id);
const num=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
const finite=(v)=>typeof v==="number"&&Number.isFinite(v);
function seedNumber(value){let h=2166136261;for(const c of String(value)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function guess(q){
 const n=Array.isArray(q?.options)?q.options.length:0;
 if(q?.kind==="number")return .06;
 if(q?.kind==="multi"){
  const k=Array.isArray(q.correct)?q.correct.length:0;
  if(!n||!k||k>n)return .1;
  // Guessing the exact set rather than one option. Conservative lower bound.
  let combinations=1;for(let j=1;j<=k;j++)combinations=combinations*(n-j+1)/j;
  return Math.min(.25,Math.max(.04,1/combinations));
 }
 return Math.min(.45,Math.max(.1,n>1?1/n:.25));
}
function posterior(p,correct,g,s=SLIP,weight=1){
 if(![p,g,s,weight].every(finite)||p<=0||p>=1||g<=0||g>=1||s<=0||s>=1||g+s>=1||weight<0||weight>1||typeof correct!=="boolean")throw Error("Invalid BKT inputs");
 const likelihood=correct?(1-s)/g:s/(1-g);
 const z=Math.log(p/(1-p))+weight*Math.log(likelihood);
 return clamp(1/(1+Math.exp(-z)));
}
function prior(s,topic){
 const e=own(s.knowledge,topic);
 // Old scores/last correct are not evidence of independent first attempts.
 // Only old verified unassisted practice yields a conservative prior lift.
 return Array.isArray(e?.practices)&&e.practices.length ? .39 : PRIOR;
}
function fresh(s,topic){return {p:prior(s,topic),independent:0,responses:0,correct:0,assisted:0,lastWeek:0,seen:{},families:{},lastFamily:null}}
function snapshot(s,topic){
 if(!idOK(topic))throw Error("Invalid learning topic");
 const e=own(s.learningModel?.topics,topic);
 return e?{p:e.p,independent:e.independent,responses:e.responses,correct:e.correct,assisted:e.assisted,lastWeek:e.lastWeek,legacyPrior:false}
 :{p:prior(s,topic),independent:0,responses:0,correct:0,assisted:0,lastWeek:0,legacyPrior:prior(s,topic)!==PRIOR};
}
function model(s){if(s.learningModel===undefined)s.learningModel={version:VERSION,topics:{},sequence:0};if(s.learningModel.version!==VERSION||!plain(s.learningModel.topics))throw Error("Invalid learning model");return s.learningModel}
function entry(s,topic){const m=model(s);return own(m.topics,topic)??(m.topics[topic]=fresh(s,topic))}
function response(s,q,correct,{mode="exam",assisted=false,repeat=false,legacyFamily=false}={}){
 if(!q?.topic||!idOK(q.topic)||!idOK(q.id)||typeof correct!=="boolean")return null;
 if(!["exam","review","adaptive","practice"].includes(mode))throw Error("Invalid learning evidence mode");
 const week=Number.isSafeInteger(s.calendar?.week)&&s.calendar.week>=0?s.calendar.week:0;
 const e=entry(s,q.topic),item=(mode==="practice"?"step:":"question:")+q.id;
 const family=idOK(q.family)?"family:"+q.family:null;
 const existing=own(e.seen,item),legacy=mode==="practice"?own(s.knowledge,q.topic)?.practices?.includes(q.id):!!own(own(s.knowledge,q.topic)?.questions,q.id);
 let weight=1,reason="independent";
 if(existing||legacy||repeat||mode==="review"){weight=0;reason="repeat-or-correction"}
 else if(assisted){weight=0;reason="assisted"}
 else if(family&&(own(e.families,family)||legacyFamily)){
  // Prior family exposure is not an independent, full-weight proof even
  // when the prompt uses another number. Constraint changes earn more weight.
  weight=q.variantTier==="constraint"?.55:.22;reason="related-family";
 }
 if(e.responses<100000)e.responses++;
 if(correct&&e.correct<100000)e.correct++;
 if(assisted&&e.assisted<100000)e.assisted++;
 if(weight===1&&e.independent<100000)e.independent++;
 if(!existing&&Object.keys(e.seen).length<4000)e.seen[item]={week,reason,correct};
 if(family&&Object.keys(e.families).length<1000)e.families[family]=Math.min(1000000,(e.families[family]||0)+1);
 e.lastFamily=family;
 e.lastWeek=week;
 if(weight>0){
  e.p=posterior(e.p,correct,guess(q),SLIP,weight);
  if(mode==="adaptive"&&correct)e.p=clamp(e.p+(1-e.p)*TRANSFER_T*weight);
 }
 return {topic:q.topic,item,p:e.p,weight,reason,correct};
}
// Teaching completed after the first independent wrong response: a modest
// learning transition, not proof of mastery, never applied twice.
function correction(s,evidence){
 if(!evidence||evidence.correct||evidence.weight<=0||!idOK(evidence.topic)||!idOK(evidence.item))return false;
 const e=own(s.learningModel?.topics,evidence.topic),seen=own(e?.seen,evidence.item);
 if(!seen||seen.correct!==false||seen.taught===true||seen.reason!==evidence.reason)return false;
 seen.taught=true;e.p=clamp(e.p+(1-e.p)*.05*Math.min(1,evidence.weight));return true;
}
function validate(m,content){
 if(m===undefined)return true;
 if(!plain(m)||m.version!==VERSION||!num(m.sequence,1000000)||!plain(m.topics)||Object.keys(m.topics).length>2000)return false;
 const validTopics=content?new Set(content.courses.flatMap(c=>(c.topics||[]).map(t=>t.id))):null;
 for(const [topic,e] of Object.entries(m.topics)){
  if(!idOK(topic)||(validTopics&&!validTopics.has(topic))||!plain(e)||!finite(e.p)||e.p<MIN||e.p>MAX||
   !["independent","responses","correct","assisted"].every(k=>num(e[k],100000))||
   e.independent>e.responses||e.correct>e.responses||e.assisted>e.responses||!num(e.lastWeek,1000000)||
   !plain(e.seen)||Object.keys(e.seen).length>4000||!plain(e.families)||Object.keys(e.families).length>1000||
   (e.lastFamily!==null&&!idOK(e.lastFamily)))return false;
  for(const [id,v] of Object.entries(e.seen))if(!idOK(id)||!plain(v)||!num(v.week,1000000)||!["independent","repeat-or-correction","assisted","related-family"].includes(v.reason)||typeof v.correct!=="boolean"||(v.taught!==undefined&&v.taught!==true))return false;
  for(const [id,n] of Object.entries(e.families))if(!idOK(id)||!num(n,1000000))return false;
 }
 return true;
}
// Read-only recommendation from already-unlocked course objects. No answers
// are returned; the caller resolves the stable ID only upon explicit start.
function recommendations(s,courses,{limit=3}={}){
 const cap=Number.isInteger(limit)?Math.max(1,Math.min(10,limit)):3,rows=[],topics=new Map();
 for(const c of courses)for(const t of c.topics||[])topics.set(t.id,{c,t});
 const needed=new Set();
 for(const [id,{t}] of topics)if(snapshot(s,id).p<.7)for(const pre of t.requires||[])if(topics.has(pre)&&snapshot(s,pre).p<.6)needed.add(pre);
 for(const c of courses){const legacyFamilies=new Set((c.exam||[]).filter(q=>q.family&&own(own(s.knowledge,q.topic)?.questions,q.id)).map(q=>q.family));for(const q of c.exam||[]){
  if(!q.topic||!topics.has(q.topic)||!idOK(q.id))continue;
  const e=own(s.learningModel?.topics,q.topic),old=own(own(s.knowledge,q.topic)?.questions,q.id);
  // Do not recommend old/actual incorrect items here; the wrong-only queue
  // is the only review surface. Prefer unused independent transfer items.
  if(own(e?.seen,"question:"+q.id)||old)continue;
  const st=snapshot(s,q.topic),fam=idOK(q.family)?"family:"+q.family:null;
  const prerequisite=needed.has(q.topic),weak=st.p<.6,priorFamily=fam&&(own(e?.families,fam)||legacyFamilies.has(q.family));
  const appropriate=st.p<.45?(q.difficulty==="基础"?1:q.difficulty==="应用"?.58:.22):st.p<.75?(q.difficulty==="应用"?1:q.difficulty==="基础"?.62:.48):(q.difficulty==="综合"?1:.55);
  const gap=1-st.p;
  const score=(gap*4+(prerequisite?1.4:0)+appropriate+(q.variantTier==="constraint"&&st.p>=.55?.4:0))-(priorFamily ? .85 : 0)-(fam&&e?.lastFamily===fam ? .55 : 0);
  const reason=prerequisite?"prerequisite":weak?"weak-topic":q.variantTier==="constraint"?"transfer":"coverage";
  rows.push({courseId:c.id,topicId:q.topic,questionId:q.id,difficulty:q.difficulty||"未知",reason,score,
    family:fam||null,recentFamily:!!(fam&&e?.lastFamily===fam),tie:seedNumber([s.seed,s.calendar?.week,s.learningModel?.sequence||0,c.id,q.id].join("|"))});
 }}
 rows.sort((a,b)=>b.score-a.score||a.tie-b.tie||a.questionId.localeCompare(b.questionId));
 const result=[],usedTopics=new Set(),usedFamilies=new Set(),freshTopics=new Set(rows.filter(r=>!r.recentFamily).map(r=>r.topicId));
 for(const r of rows){if(r.recentFamily&&freshTopics.has(r.topicId))continue;if(usedTopics.has(r.topicId)||r.family&&usedFamilies.has(r.family))continue;result.push(r);usedTopics.add(r.topicId);if(r.family)usedFamilies.add(r.family);if(result.length>=cap)break}
 return result.map(({tie,score,family,recentFamily,...r})=>r);
}
function nextSequence(s){const m=model(s);if(m.sequence>=1000000)throw Error("学习练习次数已达安全上限");return ++m.sequence;}
return {VERSION,MIN,MAX,SLIP,PRIOR,guess,posterior,snapshot,response,correction,validate,recommendations,nextSequence};
});
