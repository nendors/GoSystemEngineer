(function(root,factory){const v=factory();if(typeof module==="object"&&module.exports)module.exports=v;else root.GSECalendar=v})(globalThis,function(){
"use strict";
const DAY=86400000,OFFSET=8*3600000,TERM=26,YEAR=52,DAILY=52,MAX=208;
const day=(now=Date.now())=>{if(!Number.isFinite(now))throw Error("无效时钟。");return Math.floor((now+OFFSET)/DAY)};
const create=now=>({week:1,startDay:day(now),maxDay:day(now),dayStartWeek:1});
function valid(c){
 if(!c||!Number.isInteger(c.week)||c.week<1||c.week>MAX||!Number.isSafeInteger(c.startDay)||!Number.isSafeInteger(c.maxDay)||c.maxDay<c.startDay)return false;
 // Legacy 1/week daily clock is accepted only for additive migration.
 if(c.dayStartWeek===undefined)return c.week<=c.maxDay-c.startDay+1;
 return Number.isInteger(c.dayStartWeek)&&c.dayStartWeek>=1&&c.dayStartWeek<=MAX+1&&c.week>=c.dayStartWeek-1&&c.week<=c.dayStartWeek+DAILY-1;
}
function upgrade(c,closed=false){if(!valid(c))throw Error("无效游戏日历。");if(c.dayStartWeek===undefined)c.dayStartWeek=c.week+(closed?1:0);return c}
function observe(c,now,closed=false){upgrade(c,closed);const today=day(now);if(today>c.maxDay){c.maxDay=today;c.dayStartWeek=c.week+(closed?1:0)}return c}
function status(c,now,closed=false){
 const today=day(now),maxDay=Math.max(c.maxDay,today),base=today>c.maxDay||c.dayStartWeek===undefined?c.week+(closed?1:0):c.dayStartWeek;
 const unlocked=Math.min(MAX,base+DAILY-1),completed=Math.max(0,c.week-(closed?0:1)-base+1),quotaRemaining=Math.max(0,DAILY-completed);
 const year=2010+Math.floor((c.week-1)/YEAR),term=Math.floor((c.week-1)/TERM)+1,termWeek=(c.week-1)%TERM+1;
 return {week:c.week,year,term,termWeek,unlocked,available:Math.max(0,unlocked-c.week),quotaRemaining,remaining:Math.max(0,unlocked-c.week+(closed?0:1)),rollback:today<c.maxDay,realDate:new Date(today*DAY).toISOString().slice(0,10),nextUnlock:new Date((maxDay+1)*DAY).toISOString().slice(0,10)}
}
return{DAY,TERM,YEAR,DAILY,day,create,valid,upgrade,observe,status};
});
