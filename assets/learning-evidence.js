(function(root,factory){const v=factory(typeof module==="object"&&module.exports?require("./learning-anchors.js"):root.GSELearningAnchors,typeof module==="object"&&module.exports?require("./distractor-analysis.js"):root.GSEDistractors);if(typeof module==="object"&&module.exports)module.exports=v;else root.GSELearningEvidence=v})(globalThis,function(Anchors,Distractors){
"use strict";
const clean=v=>String(v??"").trim();
function hash(s){let h=2166136261;for(const c of s){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
function sectionKey(l){return l.sectionKey||Anchors[String(l.topic)+"|"+clean(l.title)]||String(l.topic)+":"+hash(clean(l.title))}
function sentences(v){return clean(v).split(/(?<=[。！？；])|\n/u).map(clean).filter(Boolean)}
function grams(v){let a=Array.from(clean(v).replace(/[^\p{Script=Han}a-zA-Z0-9]/gu,"").toLowerCase());return new Set(a.slice(0,-1).map((x,i)=>x+a[i+1]))}
function score(a,b){let n=0;for(const x of a)if(b.has(x))n++;return n/Math.sqrt(Math.max(1,b.size))}
function anchor(c,topic,query,explicit){
 const rows=c.lesson.filter(l=>l.topic===topic),target=grams(query),rank=rows.map(l=>({l,score:score(target,grams(l.title+" "+l.body))})).sort((a,b)=>b.score-a.score);
 const exact=explicit&&rows.find(l=>sectionKey(l)===explicit),l=exact||rank[0]?.l;
 if(!l)return null;
 const fragments=sentences(l.body).map((text,i)=>({text,i,score:score(target,grams(text))})).sort((a,b)=>b.score-a.score||a.i-b.i).filter(r=>r.score>0).slice(0,2).sort((a,b)=>a.i-b.i);
 return {key:sectionKey(l),title:l.title,topic:l.topic,exact:!!exact,fragments:fragments.map(x=>({text:x.text,index:x.i})),diagram:l.diagram||null};
}
function compareQuestion(q,answer){
 const expected=Array.isArray(q.correct)?q.correct:[q.correct],actual=Array.isArray(answer)?answer:[answer],opts=q.options||[],label=id=>opts.find(o=>o.id===id)?.text??String(id??"未选择");
 if(q.kind==="number"){const a=Number(answer),b=Number(q.correct);return {type:"number",actual:String(answer),expected:String(q.correct),delta:Number.isFinite(a)&&Number.isFinite(b)?+(a-b).toFixed(6):null,steps:Array.isArray(q.tutor?.steps)?q.tutor.steps:sentences(q.explanation),note:"只记录了最终数值；不能仅凭差值判断你哪一步算错。"}}
 const missing=expected.filter(v=>!actual.includes(v)),extra=actual.filter(v=>!expected.includes(v));
 return {type:q.kind==="multi"?"multi":"single",items:[...extra.map(id=>({id,text:label(id),kind:"多选或误选",analysis:q.tutor?.distractors?.[id]||Distractors[q.id]?.[id]||null})),...missing.map(id=>({id,text:label(id),kind:"遗漏正确条件",analysis:null}))],expected:expected.map(label),note:"先核对题目限定条件。没有独立干扰项证据时只展示原题解析，不猜测错误选项在其他情境中的适用性。"};
}
function practiceReference(c,step){return anchor(c,step.topic,[step.title,step.evidence,...Object.values(step.feedback||{})].join(" "),step.sectionKey)}
function mistakeRows(s,content){
 const list=Array.isArray(s.practiceErrors)?s.practiceErrors:[];
 return list.flatMap(r=>{const c=content.courses.find(x=>x.id===r.course),lab=r.extra?c?.extraPractice:c?.practice,step=lab?.steps.find(t=>t.id===r.step),opt=step?.options.find(o=>o.id===r.option);return c&&step&&opt&&r.option!==step.correct?[{...r,c,step,opt,feedback:step.feedback?.[r.option]||"未达验收目标"}]:[]}).sort((a,b)=>b.lastWeek-a.lastWeek||b.count-a.count||a.step.id.localeCompare(b.step.id));
}
function mistakes(s,c,step,option,extra=false){
 if(option===step.correct)return;
 const list=Array.isArray(s.practiceErrors)?s.practiceErrors:(s.practiceErrors=[]),old=list.find(r=>r.course===c.id&&r.step===step.id&&r.option===option&&r.extra===!!extra);
 if(old){old.count++;old.lastWeek=s.calendar.week}else list.push({course:c.id,step:step.id,option,extra:!!extra,count:1,firstWeek:s.calendar.week,lastWeek:s.calendar.week});
}
function coverage(s,c){return (c.topics||[]).map(t=>{let r=s.knowledge?.[t.id],items=Object.values(r?.questions||{});return {id:t.id,title:t.title,read:!!r?.read,attempted:items.length,correct:items.filter(q=>q.lastCorrect).length,wrong:items.filter(q=>!q.lastCorrect).length,practical:r?.practices?.length||0,totalQuestions:c.exam.filter(q=>q.topic===t.id).length,totalSteps:[...(c.practice?.steps||[]),...(c.extraPractice?.steps||[])].filter(x=>x.topic===t.id).length}})}
return {sectionKey,anchor,compareQuestion,practiceReference,mistakeRows,mistakes,coverage};
});
