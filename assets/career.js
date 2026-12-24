(function(root,factory){const v=factory();if(typeof module==="object"&&module.exports)module.exports=v;else root.GSECareer=v})(globalThis,function(){
"use strict";
// Career state is nested inside the existing campus snapshot, with an independent
// 260-week calendar. Graduation evidence is immutable; no invented campus history.
const DAY=86400000,OFFSET=8*3600000,MAX_WEEKS=260,VERSION=1;
const day=(now=Date.now())=>{if(!Number.isFinite(now))throw Error("日期无效");return Math.floor((now+OFFSET)/DAY)};
const clone=x=>JSON.parse(JSON.stringify(x)),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function hash(s){let h=2166136261;for(const c of String(s)){h=Math.imul(h^c.charCodeAt(0),16777619)}return h>>>0||1}
function random(s){let x=s.rng>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0||1;return s.rng/4294967296}
const choose=(s,a)=>a[Math.floor(random(s)*a.length)],range=(s,a,b)=>a+Math.floor(random(s)*(b-a+1));
const COMPANY_TYPES=[
 {id:"studio",label:"校园软件工作室",cash:45000,capability:{code:3,ops:1,sales:1},team:["应用开发合伙人","兼职实施工程师"],note:"擅长交付软件，小规模起步；现场资源和商务拓展不足。"},
 {id:"service",label:"考务服务团队",cash:56000,capability:{code:1,ops:2,sales:3},team:["业务实施合伙人","应用开发工程师"],note:"客户信任基础更稳，业务沟通有优势；软件研发需要投入。"},
 {id:"integrator",label:"设备集成小团队",cash:52000,capability:{code:2,ops:3,sales:1},team:["现场集成合伙人","软件实施工程师"],note:"擅长网络设备与实施，业务渠道与产品化能力有限。"}
];
const PROJECTS=[
 {id:"print",name:"单校准考证生成与打印",year:2014,scale:"small",life:104,kind:"documents",startCost:7000,contract:[22000,32000],load:[20,40],note:"对确认版本的虚构名单生成一人一证；峰值并发、文件版本及授权核验。",target:{correct:100,security:100,capacity:1,recovery:100}},
 {id:"registration",name:"单校报名信息管理",year:2014,scale:"small",life:104,kind:"registrations",startCost:6500,contract:[24000,34000],load:[24,48],note:"校验模拟报名、名额与确认状态；禁止重复业务键，保障恢复。",target:{correct:100,security:100,capacity:1,recovery:100}},
 {id:"schedule",name:"单校考场编排",year:2014,scale:"small",life:104,kind:"scheduling",startCost:7500,contract:[26000,36000],load:[22,44],note:"有效虚构报名与合法场次座位一一对应；处理取消、冲突和文件版本。",target:{correct:100,security:100,capacity:1,recovery:100}},
 {id:"multischool",name:"多校报名及考务平台",year:2015,scale:"large",life:208,kind:"multitenant",startCost:18000,contract:[76000,104000],load:[100,200],note:"学校隔离、并发、导入、并行编排和审计。",target:{correct:100,security:100,capacity:1,recovery:100}},
 {id:"results",name:"成绩数据核验与复核工作台",year:2016,scale:"small",life:104,kind:"reconciliation",startCost:12000,contract:[42000,60000],load:[60,100],note:"虚构结果批次导入、对账、人工复核和版本追溯，不自动裁决真实成绩。",target:{correct:100,security:100,capacity:1,recovery:100}},
 {id:"inspection",name:"考点设备状态巡检",year:2017,scale:"small",life:104,kind:"telemetry",startCost:16000,contract:[46000,66000],load:[80,140],note:"虚构设备清单、离线更新和状态新鲜度；不涉及现实安保地点或配置。",target:{correct:100,security:100,capacity:1,recovery:100}},
 {id:"video",name:"视频巡查及归档存储试点",year:2017,scale:"large",life:208,kind:"storage",startCost:26000,contract:[100000,145000],load:[160,280],note:"模拟码流数据、容量、授权回放及副本保留；人工检查，不自动判断考生违规。",target:{correct:100,security:100,capacity:1,recovery:100}},
 {id:"vehicle-status",name:"虚构材料交接状态服务",year:2018,scale:"small",life:104,kind:"status",startCost:18000,contract:[58000,79000],load:[90,180],note:"仅虚构位置新鲜度、交接事件、状态与人工校核；不包含真实路线、时间或安防方案。",target:{correct:100,security:100,capacity:1,recovery:100}}
];
const ATTRS=[["professional","专业能力"],["engineering","工程实践"],["analysis","分析决策"],["relationship","人际关系"],["management","项目管理"],["business","商业经营"]];
const NAMES=["林","周","叶","陈","何","梁","许","罗","谭","苏"];
const GIVEN=["明远","嘉宁","宇文","晓禾","程安","思齐","柏言","清扬","知行","若川"];
const COMPANY_NAMES=["岭桥","云杉","知行","南栖","青禾","启泉","明沅","星原"];
function level(xp){xp=Math.max(0,Math.floor(xp));let n=1;while(xp>=30*(n+1)*n)n++;return{level:n,xp,current:30*n*(n-1),next:30*n*(n+1)}}
function verifiedGraduation(g){return !!g&&g.year===2014&&Array.isArray(g.terms)&&g.terms.length===8&&g.terms.every((t,i)=>t.term===i+1&&Array.isArray(t.courses)&&t.courses.length>0&&t.courses.every(c=>c.passed===true))&&Array.isArray(g.attributes)&&ATTRS.every(([id])=>g.attributes.some(a=>a.id===id&&Number.isFinite(a.xp)&&a.xp>=0))}
function calendar(now,firstDay){const startDay=Number.isSafeInteger(firstDay)?firstDay:day(now);return{week:1,startDay,maxDay:day(now)}}
function time(s,now=Date.now()){const c=s.calendar,today=day(now),seen=Math.max(c.maxDay,today),unlocked=clamp(seen-c.startDay+1,0,MAX_WEEKS);return {week:c.week,year:2014+Math.floor((c.week-1)/52),yearWeek:(c.week-1)%52+1,unlocked,available:Math.max(0,unlocked-c.week),currentUnlocked:c.week<=unlocked,rollback:today<c.maxDay,nextUnlock:new Date((c.startDay+c.week)*DAY).toISOString().slice(0,10)}}
function observe(s,now=Date.now()){s.calendar.maxDay=Math.max(s.calendar.maxDay,day(now));return time(s,now)}
function makeOffer(s,t){const contract=range(s,...t.contract),load=range(s,...t.load);return {id:t.id+"-"+s.nextProject++,template:t.id,name:t.name,scale:t.scale,life:t.life,contract,load,startCost:t.startCost,note:t.note,year:t.year}}
function makeProject(s,offer){return {...clone(offer),startedWeek:s.calendar.week,stage:"discovery",architecture:{deployment:"single",app:"monolith",database:"relational",nodes:1,capacity:55},quality:{correct:0,security:0,recovery:0,capacity:55},milestones:[],debt:[],acceptedWeek:null,stableWeek:null,receivable:0,retainer:Math.round(offer.contract*0.018)}}
function create(g,{now=Date.now(),firstDay,seed=g?.seed}={}){
 if(!verifiedGraduation(g))throw Error("请使用完整2014毕业档案。");const s={version:VERSION,seed:String(seed||g.seed),rng:hash(String(seed||g.seed)+"|career"),name:String(g.name||"新工程师").slice(0,24),calendar:calendar(now,firstDay),company:null,people:[],cash:0,energy:85,capacity:6,trust:10,reputation:0,attributes:Object.fromEntries(ATTRS.map(([id])=>[id,g.attributes.find(a=>a.id===id).xp])),graduateEvidence:{year:2014,seed:String(g.seed),name:String(g.name),attributes:clone(g.attributes),strategies:clone(g.strategies||{}),campusTitles:clone(g.titles||{})},projects:[],offers:[],nextProject:1,task:null,weekClosed:false,history:[],months:[],finished:false,role:"初级工程师",log:[]};
 const type=choose(s,COMPANY_TYPES);s.company={id:type.id,name:choose(s,COMPANY_NAMES)+"教育技术工作室",label:type.label,capability:clone(type.capability),note:type.note,monthlyOverhead:4600};s.cash=type.cash+clamp(Math.floor(Number(g.cash)||0),0,5000);
 s.people=type.team.map((role,i)=>({id:"team-"+(i+1),name:choose(s,NAMES)+choose(s,GIVEN),role,trust:clamp(10+Math.floor((Number(g.relationship)||0)/10)+range(s,0,5),10,25)}));s.people.push({id:"client",name:choose(s,NAMES)+choose(s,GIVEN),role:"虚构校方项目联系人",trust:range(s,8,14)});
 const first=choose(s,PROJECTS.filter(p=>p.year===2014)),offer=makeOffer(s,first);s.projects.push(makeProject(s,offer));s.cash-=offer.startCost;s.log.push("2014年，"+s.company.name+"接到第一单："+offer.name+"。单服务器、单体应用、关系库起步，待需求及验收。");return s
}
function validate(s){
 if(!s||s.version!==VERSION||!s.calendar||!Number.isInteger(s.calendar.week)||s.calendar.week<1||s.calendar.week>MAX_WEEKS||!Number.isSafeInteger(s.calendar.startDay)||!Number.isSafeInteger(s.calendar.maxDay)||!Number.isFinite(s.cash)||s.cash<0||!Number.isFinite(s.energy)||s.energy<0||s.energy>100||!Number.isInteger(s.capacity)||s.capacity<0||s.capacity>10||!Number.isInteger(s.rng)||s.rng<=0||!COMPANY_TYPES.some(t=>t.id===s.company?.id)||!Array.isArray(s.people)||!Array.isArray(s.projects)||!s.projects.length||!Array.isArray(s.history)||!Array.isArray(s.months)||!Array.isArray(s.offers)||!Array.isArray(s.log)||!ATTRS.every(([id])=>Number.isFinite(s.attributes?.[id])&&s.attributes[id]>=0))return false;
 if(s.calendar.week>1&&s.calendar.week>s.calendar.maxDay-s.calendar.startDay+1)return false;
 if(new Set(s.projects.map(p=>p.id)).size!==s.projects.length)return false;
 return s.projects.every(p=>PROJECTS.some(t=>t.id===p.template&&t.life===p.life)&&Number.isInteger(p.startedWeek)&&p.startedWeek<=s.calendar.week&&Number.isFinite(p.contract)&&p.contract>0&&Number.isFinite(p.load)&&p.load>0&&p.architecture&&p.quality&&Array.isArray(p.milestones)&&Array.isArray(p.debt))
}
function restore(raw){try{const s=typeof raw==="string"?JSON.parse(raw):clone(raw);return validate(s)?s:null}catch(_){return null}}
function attributes(s){return ATTRS.map(([id,name])=>({id,name,...level(s.attributes[id])}))}
return {VERSION,MAX_WEEKS,DAY,COMPANY_TYPES,PROJECTS,create,restore,validate,time,observe,attributes,day,makeOffer,makeProject,random,range,choose,level};
});
