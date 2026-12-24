(function(root,factory){const v=factory();if(typeof module==="object"&&module.exports)module.exports=v;else root.GSETutor=v})(globalThis,function(){
"use strict";
const sentences=s=>String(s||"").split(/(?<=[。！？；])|\n/).map(x=>x.trim()).filter(Boolean);
function pairs(s){const v=String(s||"").replace(/[^\p{Script=Han}a-zA-Z0-9]/gu,"").toLowerCase(),out=new Set();for(let i=0;i<v.length-1;i++)out.add(v.slice(i,i+2));return out}
function relevance(text,query){const p=pairs(text);let n=0;for(const a of p)if(query.has(a))n++;return n/Math.sqrt(Math.max(1,p.size))}
function teaching(c,q,answer){
 const topic=c.topics.find(t=>t.id===q.topic),query=pairs(q.prompt+" "+q.explanation),sections=c.lesson.filter(l=>l.topic===q.topic),rank=sections.map(l=>({l,score:relevance(l.title+" "+l.body,query)})).sort((a,b)=>b.score-a.score);
 const related=rank[0]?.l,body=related?sentences(related.body):[],ranked=body.map((s,i)=>({s,i,score:relevance(s,query)})).sort((a,b)=>b.score-a.score).slice(0,3).sort((a,b)=>a.i-b.i).map(x=>x.s),opts=q.options||[],asList=Array.isArray(answer)?answer:[answer],expected=Array.isArray(q.correct)?q.correct:[q.correct];
 const label=x=>q.kind==="number"?String(x):(opts.find(o=>o.id===x)?.text||String(x??"未选择"));
 const read=[/(不属于|不正确|错误的是|不能|不应|不包括|不是)/.test(q.prompt)?"老师提醒：这里问的是反例、错误或不满足的条件，先确认题目的判断方向。":/(最先|首先|优先|下一步|首要)/.test(q.prompt)?"老师提醒：题目问的是优先顺序，先按已知证据判断当前最必要的操作。":q.kind==="number"?"老师提醒：先圈出已知量、单位和最终要求，不要直接猜数值。":q.kind==="multi"?"老师提醒：多选题要逐个判断条件；少选和多选都不是完整答案。":"老师提醒：把题干中的限定条件和知识点对应起来，不只看选项是否听起来合理。"];
 const mistake=[];if(q.kind==="number"){mistake.push("你填写了 "+label(answer)+"。先保留这个结果，接下来按教材公式或过程逐步核对每个中间量。");}else if(q.kind==="multi"){const missing=expected.filter(x=>!asList.includes(x)),extra=asList.filter(x=>!expected.includes(x));if(missing.length)mistake.push("漏掉的条件："+missing.map(label).join("；")+"。");if(extra.length)mistake.push("多选的条件："+extra.map(label).join("；")+"。");}else mistake.push("你选的是「"+label(answer)+"」。接下来请回到"+(topic?.title||c.name)+"的决定性条件，判断该选项为何不能满足本题。");
 const parts=sentences(q.explanation);const steps=parts.length?parts:[String(q.explanation||"")];let detailed=[];
 if(q.kind==="number"){detailed.push("先确认公式或追踪规则，再代入题中给出的量。");detailed.push(...steps);detailed.push("数值核对：正确结果 "+label(q.correct)+"；你的结果 "+label(answer)+"。检查是否遗漏单位换算、取整或边界条件。");}
 else{detailed.push("正确结论："+expected.map(label).join("；")+"。");detailed.push(...steps);if(q.kind==="multi"){detailed.push("逐项回看：必须同时包含 "+expected.length+" 项已满足题意的条件；没有依据的额外项不能选。");}else detailed.push("错误结论「"+label(answer)+"」应当放回题干约束检验，而不是仅依据关键词记答案。");}
 // Individually authored worked steps take precedence on advanced variants.
 const authored=q.tutor||{},list=x=>Array.isArray(x)?x.filter(v=>typeof v==="string"&&v.trim()):[];
 const authoredSteps=list(authored.steps);
 // Authored explanation already joins these steps. Do not read the same board twice.
 const solution=authoredSteps.length?(q.kind==="number"?[...authoredSteps,detailed.at(-1)]:[detailed[0],...authoredSteps,detailed.at(-1)]):detailed;
 return {topic:topic?.title||c.name,read:[...read,...list(authored.read)],mistake:[...mistake,...list(authored.misconceptions)],principleTitle:related?.title||topic?.title||c.name,principle:list(authored.principle).length?list(authored.principle):ranked.length?ranked:steps,solution,answer:expected.map(label).join("；")}
}
return{teaching};
});
