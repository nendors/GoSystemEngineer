(function(root,factory){const v=factory();if(typeof module==="object"&&module.exports)module.exports=v;else root.GSEKnowledge=v})(globalThis,function(){
"use strict";
function init(s){if(!s.knowledge)s.knowledge={};return s.knowledge}
function entry(s,id){const k=init(s);return k[id]??(k[id]={read:false,questions:{},practices:[]})}
function read(s,c){for(const t of c.topics||[])entry(s,t.id).read=true}
function answer(s,q,correct){if(!q.topic)return;const e=entry(s,q.topic),p=e.questions[q.id]||{attempts:0,wrong:0,lastWeek:0,correctWeeks:[]};p.attempts++;if(!correct)p.wrong++;p.lastCorrect=correct;p.lastWeek=s.calendar.week;if(correct&&!p.correctWeeks.includes(s.calendar.week))p.correctWeeks.push(s.calendar.week);e.questions[q.id]=p}
function apply(s,step){if(step.topic){const e=entry(s,step.topic);if(!e.practices.includes(step.id))e.practices.push(step.id)}}
function status(s,t){const e=s.knowledge?.[t.id];if(!e?.read)return {level:0,label:"未学习",due:0,correct:0};const a=Object.values(e.questions),correct=a.filter(p=>p.lastCorrect).length,wrong=a.filter(p=>!p.lastCorrect).length;const level=correct>=2&&!wrong?(e.practices.length?3:2):correct?1:0;return {level,label:["已阅读·待验证","理解","熟练","能够应用"][level],correct,due:(t.questions.length-a.length)+wrong+a.filter(p=>p.lastCorrect&&s.calendar.week-p.lastWeek>=2).length}}
function review(s,c){if(!s.courseStates[c.id]?.learned||s.courseStates[c.id].theory===null)return[];return c.exam.map(q=>{const p=s.knowledge?.[q.topic]?.questions?.[q.id];const score=p?(p.lastCorrect?(s.calendar.week-p.lastWeek>=2?2:0):4):3;return {q,score,last:p?.lastWeek||0}}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.last-b.last||a.q.id.localeCompare(b.q.id)).slice(0,5).map(x=>x.q)}
return {init,read,answer,apply,status,review};
});
