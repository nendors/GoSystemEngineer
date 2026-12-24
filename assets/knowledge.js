(function(root,factory){const v=factory();if(typeof module==="object"&&module.exports)module.exports=v;else root.GSEKnowledge=v})(globalThis,function(){
"use strict";
function init(s){if(!s.knowledge)s.knowledge={};return s.knowledge}
function entry(s,id){const k=init(s);return k[id]??(k[id]={read:false,questions:{},practices:[],bestLevel:0})}
function evidenceLevel(e){if(!e)return 0;const a=Object.values(e.questions),correct=a.filter(p=>p.lastCorrect).length,wrong=a.filter(p=>!p.lastCorrect).length;return correct>=2&&!wrong?(e.practices.length?3:2):correct?1:0}
function remember(e){e.bestLevel=Math.max(e.bestLevel||0,evidenceLevel(e))}
function read(s,c,{legacyOnly=false}={}){for(const t of c.topics||[]){if(legacyOnly&&t.deep)continue;const e=entry(s,t.id);e.read=true;remember(e)}}
function answer(s,q,correct){if(!q.topic)return;const e=entry(s,q.topic),p=e.questions[q.id]||{attempts:0,wrong:0,lastWeek:0,correctWeeks:[]};p.attempts++;if(!correct)p.wrong++;p.lastCorrect=correct;p.lastWeek=s.calendar.week;if(correct&&!p.correctWeeks.includes(s.calendar.week))p.correctWeeks.push(s.calendar.week);e.questions[q.id]=p;remember(e)}
function apply(s,step){if(step.topic){const e=entry(s,step.topic);if(!e.practices.includes(step.id))e.practices.push(step.id);remember(e)}}
function status(s,t){const e=s.knowledge?.[t.id];if(!e||(!e.read&&!Object.keys(e.questions).length))return {level:0,label:"未学习",due:0,correct:0};const a=Object.values(e.questions),correct=a.filter(p=>p.lastCorrect).length,wrong=a.filter(p=>!p.lastCorrect).length;const level=evidenceLevel(e);return {level,label:[e.read?"已阅读·待验证":"未阅读·待验证","理解","熟练","能够应用"][level],correct,due:wrong}}
function ability(s,content){const point=[0,10,25,45];let xp=0;for(const c of content.courses)for(const t of c.topics||[]){const e=s.knowledge?.[t.id];if(e)xp+=point[Math.min(3,Math.max(e.bestLevel||0,evidenceLevel(e)))];}
 let level=1;const threshold=l=>30*l*(l-1);while(xp>=threshold(level+1))level++;
 return {level,xp,current:threshold(level),next:threshold(level+1),toNext:threshold(level+1)-xp}}
function review(s,c){if(s.courseStates[c.id]?.theory===null||!s.courseStates[c.id])return[];return [...c.exam,...(c.legacyExam||[])].map(q=>({q,p:s.knowledge?.[q.topic]?.questions?.[q.id]})).filter(({p})=>p?.lastCorrect===false).sort((a,b)=>b.p.wrong-a.p.wrong||a.p.lastWeek-b.p.lastWeek||a.q.id.localeCompare(b.q.id)).slice(0,5).map(x=>x.q)}
return {init,read,answer,apply,status,review,ability};
});
