(function(root,factory){const v=factory();if(typeof module==="object"&&module.exports)module.exports=v;else root.GSECampus=v})(globalThis,function(){
"use strict";
const roles=[
 {id:"roommate",role:"室友",names:["林晓宇","陈知远","周明哲"],interest:"电脑硬件与校园生活"},
 {id:"senior",role:"协会学长",names:["许嘉诚","张思源","梁子安"],interest:"程序设计与社团项目"},
 {id:"mentor",role:"实验指导老师",names:["何老师","吴老师","郑老师"],interest:"工程实践与验证"}
];
function hash(str){let h=2166136261;for(const c of String(str)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function init(s){if(!s.people)s.people={};for(const r of roles){if(!s.people[r.id])s.people[r.id]={id:r.id,name:r.names[hash(s.seed+":"+r.id)%r.names.length],role:r.role,interest:r.interest,trust:0,interactions:0}}if(!s.campusEvents)s.campusEvents=[];if(!Number.isInteger(s.weekStartUsed))s.weekStartUsed=s.used;if(typeof s.recoveryMode!=="boolean")s.recoveryMode=false;return s}
function bond(s,id,delta){const p=s.people[id];if(!p)return;p.trust=Math.max(-10,Math.min(30,p.trust+delta));p.interactions++}
function eligible(s,e){return (!e.minWeek||s.calendar.week>=e.minWeek)&&(!e.maxWeek||s.calendar.week<=e.maxWeek)&&(!e.learned||s.courseStates[e.learned]?.learned)&&(!e.trust||s.people[e.trust.id]?.trust>=e.trust.min)}
function mark(s,e,c){if(c.person)bond(s,c.person,c.trust||0);s.campusEvents.push({week:s.calendar.week,event:e.id,choice:c.id,person:c.person||null,result:c.log})}
return {init,bond,eligible,mark};
});
