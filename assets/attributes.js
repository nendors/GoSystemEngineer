(function(root,factory){const v=factory();if(typeof module==="object"&&module.exports)module.exports=v;else root.GSEAttributes=v})(globalThis,function(){
"use strict";
const analysisQuestions=new Set(["h7","h9","h10","b4","b10","c9","c10","l5","l7","l10","a6","a8","a9","a10","f5","f8","f9","f10"]);
const analysisSteps=new Set(["h-p2","b-p3","c-p1","c-p3","l-p2","l-p3","a-p2","a-p3","f-p2","f-p3"]);
function init(s){if(!s.economy||typeof s.economy!=="object")s.economy={earnedByWeek:{}};if(!s.economy.earnedByWeek)s.economy.earnedByWeek={};return s}
function earned(s,amount){init(s);const w=s.calendar.week;s.economy.earnedByWeek[w]=(s.economy.earnedByWeek[w]||0)+Math.max(0,amount)}
function level(xp){xp=Math.max(0,Math.floor(xp));let n=1;const threshold=l=>30*l*(l-1);while(xp>=threshold(n+1))n++;return{level:n,xp,current:threshold(n),next:threshold(n+1),toNext:threshold(n+1)-xp}}
function derive(s,content,Knowledge){
 const k=Knowledge.ability(s,content);let practical=0,analysis=0;
 for(const c of content.courses){const score=s.courseStates[c.id]?.practical??0;if(score>=content.semester.practicalPass)practical+=Math.floor(score/10)*5;const extra=s.courseStates[c.id]?.extraPractical??0;if(extra>=content.semester.practicalPass)practical+=Math.floor(extra/10)*5}
 for(const e of Object.values(s.knowledge||{})){for(const [qid,p] of Object.entries(e.questions||{}))if(analysisQuestions.has(qid)&&p.correctWeeks?.length)analysis+=4;for(const st of new Set(e.practices||[]))if(analysisSteps.has(st))analysis+=8}
 analysis+=4*Object.values(s.caseResults||{}).filter(x=>x.passed).length;analysis+=8*new Set((s.campusEvents||[]).filter(e=>e.solved&&e.analysis).map(e=>e.event)).size;
 const history=new Map(s.weekHistory.map(w=>[w.week,w]));let management=0;for(const w of history.values())management+=10+(w.unusedActions>0?5:0);
 const commerce=Object.values(s.economy?.earnedByWeek||{}).reduce((sum,v)=>sum+(Number.isFinite(v)?Math.min(20,Math.floor(Math.max(0,v)/25)*2):0),0);
 return [
 {id:"professional",name:"专业能力",desc:"知识掌握的最高证据",...k},
 {id:"engineering",name:"工程实践",desc:"不同实操项目的最高验收成绩",...level(practical)},
 {id:"analysis",name:"分析决策",desc:"独立诊断题与证据操作",...level(analysis)},
 {id:"relationship",name:"人际关系",desc:"实际人际属性和合作积累",...level(Math.max(0,s.relationship)*5)},
 {id:"management",name:"项目管理",desc:"真实结周及计划效率",...level(management)},
 {id:"business",name:"商业经营",desc:"已获得的兼职收入与经营积累",...level(commerce)}
 ];
}
function topicEvidence(s,id){const e=s.knowledge?.[id],points=[0,10,25,45];let current=0;if(e){let qs=Object.values(e.questions||{}),correct=qs.filter(x=>x.lastCorrect).length,wrong=qs.filter(x=>!x.lastCorrect).length;current=correct>=2&&!wrong?(e.practices?.length?3:2):correct?1:0}let best=Math.min(3,Math.max(e?.bestLevel||0,current)),analysis=0;for(const [qid,q] of Object.entries(e?.questions||{}))if(analysisQuestions.has(qid)&&q.correctWeeks?.length)analysis+=4;for(const step of new Set(e?.practices||[]))if(analysisSteps.has(step))analysis+=8;return {professional:points[best],analysis,engineering:null,relationship:null,management:null,business:null};}
return {init,earned,derive,level,topicEvidence};
});
