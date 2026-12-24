(function(root,factory){const v=factory();if(typeof module==="object"&&module.exports)module.exports=v;else root.GSECalendar=v})(globalThis,function(){
"use strict";
const DAY=86400000, OFFSET=8*3600000, TERM=26, YEAR=52;
const day=(now=Date.now())=>{if(!Number.isFinite(now))throw Error("无效时钟。");return Math.floor((now+OFFSET)/DAY)};
const create=(now)=>({week:1,startDay:day(now),maxDay:day(now)});
function valid(c){return !!c&&Number.isInteger(c.week)&&c.week>=1&&c.week<=208&&Number.isSafeInteger(c.startDay)&&Number.isSafeInteger(c.maxDay)&&c.maxDay>=c.startDay&&c.week<=c.maxDay-c.startDay+1}
function observe(c,now){if(!valid(c))throw Error("无效游戏日历。");c.maxDay=Math.max(c.maxDay,day(now));return c}
function status(c,now){const today=day(now),maxDay=Math.max(c.maxDay,today),unlocked=Math.min(208,Math.max(1,maxDay-c.startDay+1));const year=2010+Math.floor((c.week-1)/YEAR),term=Math.floor((c.week-1)/TERM)+1,termWeek=(c.week-1)%TERM+1;
return {week:c.week,year,term,termWeek,unlocked,available:Math.max(0,unlocked-c.week),rollback:today<c.maxDay,realDate:new Date(today*DAY).toISOString().slice(0,10),nextUnlock:new Date((c.startDay+c.week)*DAY).toISOString().slice(0,10)}}
return{DAY,TERM,YEAR,day,create,valid,observe,status};
});
