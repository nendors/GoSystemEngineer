(function(root,factory){const v=factory(typeof module==="object"&&module.exports?require("./career-content"):root.GSECareerContent,typeof module==="object"&&module.exports?require("./career-english"):root.GSECareerEnglish);if(typeof module==="object"&&module.exports)module.exports=v;else root.GSECareer=v})(globalThis,function(Content,English){
"use strict";
// Career state is nested inside the existing campus snapshot, with an independent
// 260-week calendar. Graduation evidence is immutable; no invented campus history.
const DAY=86400000,OFFSET=8*3600000,MAX_WEEKS=260,EXTENDED_WEEKS=520,THIRD_WEEKS=676,VERSION=1;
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
 {id:"vehicle-status",name:"虚构材料交接状态服务",year:2018,scale:"small",life:104,kind:"status",startCost:18000,contract:[58000,79000],load:[90,180],note:"仅虚构位置新鲜度、交接事件、状态与人工校核；不包含真实路线、时间或安防方案。",target:{correct:100,security:100,capacity:1,recovery:100}},
 {id:"assistive-video",name:"合成视频异常片段辅助复核试点",year:2018,scale:"large",life:208,kind:"assistive",startCost:29000,contract:[110000,155000],load:[170,290],note:"2018年情景：使用合成事件片段模拟传统图像分类，验证误报/漏报、人工复核和独立权限；不识别真实考生、不自动裁决。",target:{correct:100,security:100,capacity:1,recovery:100}},
 {id:"outbox-sync",name:"考务业务事件与可靠同步",year:2019,scale:"small",life:104,kind:"event-consistency",startCost:17000,contract:[65000,85000],load:[100,180],note:"合成状态事件：事务发件箱、幂等消费、重放对账与人工异常处理。",target:{correct:100,security:100,capacity:1,recovery:100}},
 {id:"remote-reporting",name:"跨校远程资料确认与报送",year:2020,scale:"small",life:104,kind:"remote-reporting",startCost:18500,contract:[68000,92000],load:[95,190],note:"虚构资料离线同步、重复提交和版本冲突，人工确认后发布；不使用真实考试资料。",target:{correct:100,security:100,capacity:1,recovery:100}},
 {id:"rollout-platform",name:"考务服务受控发布与可观测平台",year:2021,scale:"large",life:208,kind:"release-rollout",startCost:32000,contract:[125000,165000],load:[170,280],note:"模拟发布批次、SLO、P95和错误预算，兼容迁移及可复测回退。",target:{correct:100,security:100,capacity:1,recovery:100}},
 {id:"retention-archive",name:"考试资料分级归档与留存治理",year:2022,scale:"large",life:208,kind:"retention-archive",startCost:32000,contract:[128000,174000],load:[150,260],note:"合成对象保留、审批冻结、删除范围、授权与独立恢复演练。",target:{correct:100,security:100,capacity:1,recovery:100}},
 {id:"knowledge-assistance",name:"合成考务知识库辅助问答试点",year:2023,scale:"large",life:208,kind:"knowledge-assist",startCost:35000,contract:[135000,180000],load:[150,250],note:"仅虚构制度语料与检索辅助问答，证据引用、拒答和人工确认，不涉及真实个人或自动裁决。",target:{correct:100,security:100,capacity:1,recovery:100}},
 {id:"knowledge-governance",name:"合成考务知识助手运营治理",year:2024,scale:"large",life:208,kind:"assistant-governance",startCost:37000,contract:[150000,200000],load:[160,260],note:"仅虚构语料版本、留出评估、引用、未知拒答与跨角色访问边界；所有正式决定由人确认。",target:{correct:100,security:100,capacity:1,recovery:100}},
 {id:"cost-governance",name:"多校数字服务资源与成本治理",year:2025,scale:"small",life:104,kind:"cost-governance",startCost:22000,contract:[85000,120000],load:[120,190],note:"虚构租户资源计量、共享费用分摊、独立账单对账、预算与尾延迟。模拟费用节省不是即时收入。",target:{correct:100,security:100,capacity:1,recovery:100}},
 {id:"workflow-control",name:"合成教育资料辅助流程治理",year:2026,scale:"large",life:208,kind:"workflow-control",startCost:42000,contract:[165000,215000],load:[150,260],note:"虚构常规待办、人工审批、权限拒绝、幂等执行与审计回退，不涉及真实考试流程或自动裁决。",target:{correct:100,security:100,capacity:1,recovery:100}}

];
const ATTRS=[["professional","专业能力"],["engineering","工程实践"],["analysis","分析决策"],["relationship","人际关系"],["management","项目管理"],["business","商业经营"]];
const NAMES=["林","周","叶","陈","何","梁","许","罗","谭","苏"];
const GIVEN=["明远","嘉宁","宇文","晓禾","程安","思齐","柏言","清扬","知行","若川"];
const COMPANY_NAMES=["岭桥","云杉","知行","南栖","青禾","启泉","明沅","星原"];
const CLIENTS=["虚构松岚学校","虚构星桥学院","虚构青禾教育中心","虚构云岭中学","虚构新溪考务服务单位","虚构晨树学校"];
function level(xp){xp=Math.max(0,Math.floor(xp));let n=1;while(xp>=30*(n+1)*n)n++;return{level:n,xp,current:30*n*(n-1),next:30*n*(n+1)}}
function verifiedGraduation(g){return !!g&&g.year===2014&&Array.isArray(g.terms)&&g.terms.length===8&&g.terms.every((t,i)=>t.term===i+1&&Array.isArray(t.courses)&&t.courses.length>0&&t.courses.every(c=>c.passed===true))&&Array.isArray(g.attributes)&&ATTRS.every(([id])=>g.attributes.some(a=>a.id===id&&Number.isFinite(a.xp)&&a.xp>=0))}
const careerLimit=s=>s?.limitWeeks??MAX_WEEKS;
const monthEnd=(m,limit=MAX_WEEKS)=>Math.min(limit,Math.ceil(m*52/12));
function calendar(now,firstDay,seenDay){const startDay=Number.isSafeInteger(firstDay)?firstDay:day(now),maxDay=Math.max(day(now),Number.isSafeInteger(seenDay)?seenDay:day(now));return{week:1,startDay,maxDay,dayStartWeek:1,dayMonthEnd:monthEnd(1)}}
function time(s,now=Date.now()){
 const c=s.calendar,today=day(now),seen=Math.max(c.maxDay,today),fresh=today>c.maxDay||c.dayMonthEnd===undefined,base=fresh?c.week+(s.weekClosed?1:0):c.dayStartWeek;
 const end=fresh?monthEnd(monthAt(Math.min(careerLimit(s),base)),careerLimit(s)):c.dayMonthEnd,unlocked=seen<c.startDay?0:end,remaining=seen<c.startDay?0:Math.max(0,unlocked-c.week+(s.weekClosed?0:1));
 return {week:c.week,year:2014+Math.floor((c.week-1)/52),yearWeek:(c.week-1)%52+1,month:monthAt(c.week),unlocked,available:Math.max(0,unlocked-c.week),remaining,currentUnlocked:c.week<=unlocked,rollback:today<c.maxDay,nextUnlock:new Date(Math.max(c.startDay,seen+1)*DAY).toISOString().slice(0,10)}}
function observe(s,now=Date.now()){
 const c=s.calendar,today=day(now);if(c.dayMonthEnd===undefined||today>c.maxDay){c.maxDay=Math.max(c.maxDay,today);c.dayStartWeek=c.week+(s.weekClosed?1:0);c.dayMonthEnd=monthEnd(monthAt(Math.min(careerLimit(s),c.dayStartWeek)),careerLimit(s));delete c.dailyLimit}return time(s,now)}
function paymentTerms(s,id){const h=hash(s.seed+"|"+id+"|payment");return {days:30+h%31,baseRisk:hash(s.seed+"|"+id+"|credit")%4===0?30:15,prepayment:30}}
function projectEligibility(s,p){const year=2014+Math.floor((s.calendar.week-1)/52),accepted=s.projects.filter(x=>x.acceptedWeek!==null).length,requirements=[{label:"技术时代",value:year,need:p.year,met:year>=p.year}];if(p.scale==="large"){requirements.push({label:"已验收项目",value:accepted,need:1,met:accepted>=1},{label:"企业口碑",value:s.reputation,need:2,met:s.reputation>=2})}return {eligible:requirements.every(x=>x.met),requirements};}
function makeOffer(s,t){const contract=Math.round(range(s,...t.contract)*(1+((s.company?.capability?.sales||1)-1)*.025)),load=range(s,...t.load),id=t.id+"-"+s.nextProject++;const offer={id,paymentTerms:paymentTerms(s,id),template:t.id,kind:t.kind,name:t.name,scale:t.scale,life:t.life,contract,load,startCost:t.startCost,note:t.note,year:t.year,clientLabel:choose(s,CLIENTS),rpo:t.scale==="large"?4:24,rto:t.scale==="large"?60:120};linkCustomer(s,offer);return offer}
function makeProject(s,offer){return {...clone(offer),paymentTerms:offer.paymentTerms||paymentTerms(s,offer.id),startedWeek:s.calendar.week,stage:"discovery",deliveryTarget:s.projects.length===0?1:offer.scale==="large"?5:2,deliveryProgress:0,architecture:{deployment:"single",app:"monolith",database:"relational",nodes:1,capacity:55},quality:{correct:0,security:0,recovery:0,capacity:55,rpoHours:null,rtoMinutes:null},milestones:[],debt:[],acceptedWeek:null,stableWeek:null,receivable:0,retainer:Math.round(offer.contract*0.025),lastReviewWeek:0,lastGrowthWeek:0,reviewed:[],depositPaid:0,finalPaid:0,guaranteeHeld:offer.guaranteeHeld||0,guaranteeReleased:offer.guaranteeReleased||0,payment:null}}
// Preserve the original liaison as primary; new organizations have independent contacts.
function contacts(s){return [...s.people,...(s.customers||[])]}
function contact(s,id){return contacts(s).find(p=>p.id===id)}
function linkCustomer(s,o){
 s.customers??=[];const primary=s.people.find(p=>p.id==="client");
 if(!primary)throw Error("原始客户联系人缺失");
 o.clientLabel??="虚构校方";
 if(!primary.organization)primary.organization=o.clientLabel;
 if(o.clientId){
  const known=contact(s,o.clientId);if(!known||known.organization!==o.clientLabel)throw Error("客户档案与合同不匹配");
  return known;
 }
 if(primary.organization===o.clientLabel){o.clientId=primary.id;return primary}
 let p=s.customers.find(x=>x.organization===o.clientLabel);
 if(!p){const h=hash(s.seed+"|customer|"+o.clientLabel);p={id:"client-"+h.toString(16),organization:o.clientLabel,name:NAMES[h%NAMES.length]+GIVEN[Math.floor(h/NAMES.length)%GIVEN.length],role:"虚构客户项目联系人",trust:8+h%7,recognition:40+h%7,reliability:50+h%7,memories:[]};s.customers.push(p)}
 o.clientId=p.id;return p;
}
// Contract conditions are evidence-driven and scoped to the specific organization.
function offerConditions(s,o,terms="standard"){
 const c=contact(s,o.clientId);if(!c)throw Error("合同缺少客户身份");
 const contract=terms==="advance"?Math.round(o.contract*.9):o.contract;
 const proofRequired=c.recognition<30&&!o.proof;
 const guarantee=c.reliability<30?Math.round(contract*.05):0;
 return {contract,recognition:c.recognition,reliability:c.reliability,proofRequired,guarantee,startCost:o.startCost+guarantee,prepayment:terms==="advance"?50:30};
}
function initializeAttitude(person){
 if(!Number.isFinite(person.recognition))person.recognition=clamp((person.id==="client"?40:50)+Math.floor((person.trust||0)/5),0,100);
 if(!Number.isFinite(person.reliability))person.reliability=clamp((person.id==="client"?50:60)+Math.floor((person.trust||0)/5),0,100);
 person.memories??=[];return person;
}
function attitude(s,id,recognition,reliability,reason){
 const person=contact(s,id);if(!person)return;
 initializeAttitude(person);const oldR=person.recognition,oldT=person.reliability;
 person.recognition=clamp(oldR+recognition,0,100);person.reliability=clamp(oldT+reliability,0,100);
 if(reason&&(oldR!==person.recognition||oldT!==person.reliability)){person.memories.push({week:s.calendar.week,reason,recognition:person.recognition-oldR,reliability:person.reliability-oldT});person.memories=person.memories.slice(-12)}
}
function create(g,{now=Date.now(),firstDay,seenDay,seed=g?.seed}={}){
 if(!verifiedGraduation(g))throw Error("请使用完整2014毕业档案。");const s={version:VERSION,seed:String(seed||g.seed),rng:hash(String(seed||g.seed)+"|career"),name:String(g.name||"新工程师").slice(0,24),calendar:calendar(now,firstDay,seenDay),company:null,people:[],staffProfiles:{},cash:0,energy:85,capacity:6,trust:10,reputation:0,attributes:Object.fromEntries(ATTRS.map(([id])=>[id,g.attributes.find(a=>a.id===id).xp])),graduateEvidence:{year:2014,seed:String(g.seed),name:String(g.name),attributes:clone(g.attributes),strategies:clone(g.strategies||{}),campusTitles:clone(g.titles||{})},projects:[],offers:[],personIssue:null,peopleHistory:[],marketSignal:null,marketHistory:[],lastMarketWeek:0,changeOrders:[],nextProject:1,task:null,weekClosed:false,weekly:null,history:[],months:[],yearReports:[],finished:false,role:"初级工程师",titles:{unlocked:["career-new"],equipped:"career-new"},log:[]};
 const type=choose(s,COMPANY_TYPES);s.company={id:type.id,name:choose(s,COMPANY_NAMES)+"教育技术工作室",label:type.label,capability:clone(type.capability),note:type.note,monthlyOverhead:type.id==="studio"?12000:type.id==="service"?14000:15000,loan:0,arrears:0};s.cash=type.cash+clamp(Math.floor(Number(g.cash)||0),0,5000);
 s.people=type.team.map((role,i)=>({id:"team-"+(i+1),name:choose(s,NAMES)+choose(s,GIVEN),role,trust:clamp(10+Math.floor((Number(g.relationship)||0)/10)+range(s,0,5),10,25)}));s.people.push({id:"client",name:choose(s,NAMES)+choose(s,GIVEN),role:"虚构校方项目联系人",trust:range(s,8,14)});s.people.forEach(initializeAttitude);initializeStaff(s);
 const first=choose(s,PROJECTS.filter(p=>p.year===2014)),offer=makeOffer(s,first);s.projects.push(makeProject(s,offer));s.cash-=offer.startCost;s.log.push("2014年，"+s.company.name+"接到第一单："+offer.name+"。单服务器、单体应用、关系库起步，待需求及验收。");return s
}
const STAFF_SKILLS={implementation:"工程实施",operations:"运行治理",consulting:"业务分析"};
function staffDefault(who){const role=who.role||"",skills={implementation:1,operations:1,consulting:1};if(/应用开发|软件|项目工程师/.test(role))skills.implementation=3;if(/现场|集成|实施/.test(role))skills.operations=2;if(/业务/.test(role))skills.consulting=3;return {personId:who.id,skills,evidence:[]}}
function initializeStaff(s){s.staffProfiles??={};for(const who of s.people.filter(p=>p.id!=="client"))s.staffProfiles[who.id]??=staffDefault(who);return s.staffProfiles}
function staffPlan(s,id,skill){const who=s.people.find(p=>p.id===id&&id!=="client"),p=s.staffProfiles?.[id];if(!who||!p||!Object.hasOwn(STAFF_SKILLS,skill))return {canTrain:false,canSupport:false,reason:"无该员工或技能。"};const level=p.skills[skill],last=p.evidence.at(-1)?.week||0,qualified=p.evidence.some(e=>e.skill===skill),available=!s.weekClosed&&!s.finished&&!s.failure&&!s.weekly?.completed&&!s.task;return {who,skill,label:STAFF_SKILLS[skill],level,qualified,canTrain:level<4&&(!last||s.calendar.week-last>=8)&&available,canSupport:qualified&&available&&!s.weekly?.staffSupportUsed,reason:level>=4?"已达该技能上限":last&&s.calendar.week-last<8?"距离上次培养不足8周":"培养占用本周真实任务，现金300–500、精力和产能按操作支付。"}}
function assignStaff(s,id,skill,now=Date.now()){prepareWeek(s,now);const plan=staffPlan(s,id,skill);if(!plan.canSupport)throw Error("需有匹配的实际培养凭据且本周尚未用过协作。");if(s.weekly.staffSupport?.personId===id&&s.weekly.staffSupport.skill===skill)return plan;const before=resources(s);s.weekly.staffSupport={personId:id,skill};companyDecision(s,"人员安排",plan.who.name+" · "+plan.label,before,"匹配任务第二步有效操作最多节省1点产能/10精力；非匹配任务不生效，关键验收不变。");return plan}
function shuffleCareer(s,a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(random(s)*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function trainingTask(s,id,skill,now=Date.now()){prepareWeek(s,now);const plan=staffPlan(s,id,skill);if(!plan.canTrain)throw Error("该人员培养当前不可用。");const d=Content.staffTraining(s,plan.who,skill,plan.label,plan.level);s.task={...d,kind:"training",staffTarget:id,staffSkill:skill,staffLevel:plan.level,projectId:null,week:s.calendar.week,index:0,feedback:null,choices:[],mistakes:0,steps:d.steps.map(st=>({...st,options:shuffleCareer(s,st.options)}))};s.weekly.taskId=d.id;s.weekly.projectId=null;return s.task}
function staffTaskSkill(kind,p){if(kind==="project"&&p)return p.stage==="discovery"?"consulting":["design","delivery"].includes(p.stage)?"implementation":null;if(kind==="bid-proof")return "consulting";if(["routine","stable","capacity","debt"].includes(kind))return "operations";return null}
function validateStaff(s){const ids=s.people.filter(p=>p.id!=="client").map(p=>p.id),profiles=s.staffProfiles;if(!profiles||Object.keys(profiles).length!==ids.length||!ids.every(id=>{const p=profiles[id],who=s.people.find(x=>x.id===id);if(!p||p.personId!==id||!Array.isArray(p.evidence))return false;const initial=staffDefault(who);return Object.keys(STAFF_SKILLS).every(k=>Number.isInteger(p.skills?.[k])&&p.skills[k]===initial.skills[k]+p.evidence.filter(e=>e.skill===k).length&&p.skills[k]<=4)&&p.evidence.every((e,i)=>Object.hasOwn(STAFF_SKILLS,e.skill)&&Number.isInteger(e.week)&&e.week>=1&&e.week<=s.calendar.week&&e.choices?.length===3&&e.choices.every((c,j)=>c.step===j)&&e.choices[0].option==="observe"&&e.choices[0].cost===0&&e.choices[0].effort===1&&["practice","careful"].includes(e.choices[1].option)&&e.choices[1].cost===(e.choices[1].option==="practice"?300:500)&&e.choices[1].effort===2&&e.choices[2].option==="verify"&&e.choices[2].cost===0&&e.choices[2].effort===0&&(!i||e.week-p.evidence[i-1].week>=8))}))return false;const plan=s.weekly?.staffSupport;if(plan&&!profiles[plan.personId]?.evidence.some(e=>e.skill===plan.skill))return false;if(s.weekly?.staffSupportUsed&&!plan)return false;if(s.task?.kind==="training"){const p=profiles[s.task.staffTarget];if(!p||p.skills[s.task.staffSkill]!==s.task.staffLevel)return false}return true}
function changeQuote(s,m,p){if(s.changeOrders.some(o=>o.id===m.id+"-change"||o.projectId===p.id&&["proposed","available","accepted","verified"].includes(o.status)))return null;const quote=Math.max(1800,Math.min(15000,Math.round(p.contract*.08/100)*100)),o={id:m.id+"-change",projectId:p.id,clientId:p.clientId,openedWeek:s.calendar.week,status:"proposed",quote,startCost:Math.round(quote*.30/100)*100,executionCost:Math.max(200,Math.round(quote*.15/100)*100),paid:0};s.changeOrders.push(o);return o}
function changeBaseRisk(s,o){const reliability=contact(s,o.clientId).reliability;return clamp(15+(reliability<30?15:reliability>=70?-5:0),0,95)}
function changeRisk(s,o,w=s.calendar.week){return clamp(changeBaseRisk(s,o)+(o.warning&&!o.chased?5*Math.min(3,Math.max(0,w-o.warningWeek+1)):0)-(o.chased?10:0),0,95)}
function processChanges(s,w){for(const o of s.changeOrders){const p=project(s,o.projectId);
 if(o.status==="proposed"&&p.acceptedWeek!==null){o.status="available";o.expires=p.acceptedWeek+4;log(s,p.name+"额外报表独立报价可考虑，非已签合同。")}
 if(o.status==="available"&&w>o.expires){o.status="expired";o.closedWeek=w;log(s,p.name+"独立报价到期，原合同不变，未投入。")}
 if(o.status==="accepted"&&w>o.deadline){o.status="failed";o.closedWeek=w;attitude(s,o.clientId,0,-4,"独立变更单未按期验证");log(s,p.name+"独立变更单逾期，实际投入不退，无应收。")}
 if(o.status==="verified"&&!o.checked&&!o.warning&&w>=o.dueWeek-2&&hash(s.seed+"|"+o.id+"|change-warning")%100<changeBaseRisk(s,o)+25){o.warning=true;o.warningWeek=w;log(s,p.name+"独立变更单回款前兆：审核变慢，未到账，提前确认材料可降低风险。")}
 }}
function changePlan(s,id){const o=s.changeOrders.find(x=>x.id===id),p=o&&project(s,o.projectId);if(!o||!p)return null;const available=!s.task&&!s.weekly?.completed&&!s.weekClosed&&!s.finished&&!s.failure;
 return {...o,name:p.name,clientLabel:p.clientLabel,baseReady:p.acceptedWeek!==null&&hardPass(p),canAccept:o.status==="available"&&hardPass(p)&&s.calendar.week<=o.expires&&s.cash>=o.startCost+1000&&available,canDecline:o.status==="available"&&s.calendar.week<=o.expires&&available,canTask:o.status==="accepted"&&hardPass(p)&&s.calendar.week<=o.deadline&&available,canChase:o.status==="verified"&&o.warning&&!o.chased&&!o.checked&&s.capacity>=1&&available,baseRisk:changeBaseRisk(s,o),risk:changeRisk(s,o)}}
function acceptChange(s,id,now=Date.now()){prepareWeek(s,now);const plan=changePlan(s,id);if(!plan?.canAccept)throw Error("变更单尚未可签、原合同验收不合格或资金/本周资源不足。");const o=s.changeOrders.find(x=>x.id===id),before=resources(s);s.cash-=o.startCost;o.status="accepted";o.acceptedWeek=s.calendar.week;o.deadline=s.calendar.week+5;companyDecision(s,"独立变更单","接下 "+plan.name+" · "+plan.clientLabel+" 独立报表变更",before,"实际启动投入 "+o.startCost+"元；独立验收后才产生应收，原合同不变。",unchanged(before,"暂不签变更"));return o}
function declineChange(s,id,now=Date.now()){prepareWeek(s,now);const plan=changePlan(s,id),o=s.changeOrders.find(x=>x.id===id);if(!plan?.canDecline)throw Error("当前不能放弃该报价。");o.status="declined";o.closedWeek=s.calendar.week;log(s,"放弃独立报表报价，无成本，原合同不变。");return o}
function chaseChange(s,id,now=Date.now()){prepareWeek(s,now);const plan=changePlan(s,id),o=s.changeOrders.find(x=>x.id===id);if(!plan?.canChase)throw Error("暂无可催收的变更款或产能不足。");const before=resources(s);s.capacity--;o.chased=true;o.chaseWeek=s.calendar.week;companyDecision(s,"独立变更应收",plan.name+" · "+plan.clientLabel+" 提前确认款项审核",before,"消耗1产能，延期风险从"+plan.risk+"%降至"+changeRisk(s,o)+"%；尚未到账",unchanged(before,"暂不确认材料"));log(s,plan.name+"独立变更单已确认回款材料，现金尚未增加。");return o}
function settleChanges(s,w){const rows=[];for(const o of s.changeOrders){if(o.status!=="verified"||w<o.dueWeek)continue;if(!o.checked){o.checked=true;const risk=changeRisk(s,o,w);o.riskAtDue=risk;if(hash(s.seed+"|"+o.id+"|change-late")%100<risk){o.delayed=true;o.dueWeek+=2;log(s,"独立变更款延期至第"+o.dueWeek+"周，未到账前不计现金。");continue}}o.status="paid";o.paid=o.quote;o.paidWeek=w;s.cash+=o.quote;rows.push({projectId:o.projectId,changeId:o.id,amount:o.quote,week:w});log(s,"独立变更款实际到账 ¥"+o.quote)}return rows}
function changeEvidencePass(p,o,q){const n=20+o.quote%41;return !!p&&!!q&&q.scope===true&&q.expected===n&&q.rows===n&&q.unique===n&&q.unauthorized===0&&q.writeBacks===0&&q.baseVersion===p.acceptedWeek&&q.sourceVersion===p.acceptedWeek&&q.reconciled===true}
function reviewProofPass(p,q){if(!p||!q||q.views?.join(",")!=="logical,development,process,physical,scenario"||!["performance","recovery","security"].includes(q.scenario)||!["baseline","scenario"].includes(q.mode)||!q.metric)return false;const m=q.metric;
 if(!["load","capacity","rpo","rto","actualRpo","actualRto","security","correct"].every(k=>Number.isFinite(m[k]))||m.load<=0||m.capacity<m.load||m.actualRpo>m.rpo||m.actualRto>m.rto||m.security!==100||m.correct!==100)return false;
 if(q.mode==="baseline")return q.comparison===null;const c=q.comparison;if(!c)return false;const expected=Content.reviewComparison(q.scenario,m);return Object.keys(expected).every(k=>c[k]===expected[k])}
function reviewCurrentPass(p,q){return reviewProofPass(p,q)&&q.scenario===Content.reviewScenario(p,q.metric)&&Object.entries({load:p.load,capacity:p.quality.capacity,rpo:p.rpo,rto:p.rto,actualRpo:p.quality.rpoHours,actualRto:p.quality.rtoMinutes,security:p.quality.security,correct:p.quality.correct}).every(([k,v])=>q.metric[k]===v)}
function architectureReviewReady(s,p){return p.stage==="active"&&hardPass(p)&&p.acceptedWeek!==null&&s.calendar.week-p.acceptedWeek>=13&&(!p.architectureReviews?.length||s.calendar.week-p.architectureReviews.at(-1).week>=26)}
function reviewMetric(p){return {load:p.load,capacity:p.quality.capacity,rpo:p.rpo,rto:p.rto,actualRpo:p.quality.rpoHours,actualRto:p.quality.rtoMinutes,security:p.quality.security,correct:p.quality.correct}}
function reviewCandidatesForWeek(s){const eligible=s.projects.filter(p=>architectureReviewReady(s,p)).sort((a,b)=>(b.load/b.quality.capacity)-(a.load/a.quality.capacity)||((a.architectureReviews?.at(-1)?.week||a.acceptedWeek)-(b.architectureReviews?.at(-1)?.week||b.acceptedWeek))||a.id.localeCompare(b.id));const first=eligible[0];if(!first)return [];const category=Content.reviewScenario(first,reviewMetric(first)),others=eligible.slice(1).sort((a,b)=>(a.architectureReviews?.at(-1)?.week||a.acceptedWeek)-(b.architectureReviews?.at(-1)?.week||b.acceptedWeek)||a.id.localeCompare(b.id));const second=others.find(p=>Content.reviewScenario(p,reviewMetric(p))!==category)||others[0];return second?[first,second]:[first]}
function riskSource(r){return !!r&&r.proof.mode==="scenario"&&r.proof.comparison&&r.proof.comparison.meets!==true}
function riskSources(p){const reviews=p.architectureReviews||[];return reviews.filter((r,i)=>riskSource(r)&&!reviews.slice(i+1).some(x=>x.proof.scenario===r.proof.scenario&&x.proof.mode==="scenario"))}
function riskHistory(p,sourceWeek){return (p.riskFollowups||[]).filter(x=>x.proof.sourceWeek===sourceWeek)}
function riskAvailable(s,p,r){if(!p||p.stage!=="active"||!hardPass(p)||!riskSources(p).includes(r)||r.week>=s.calendar.week)return false;const prior=riskHistory(p,r.week);return !prior.length||prior.length===1&&prior[0].proof.decision==="defer"&&s.calendar.week-prior[0].week>=4}
function riskCandidates(s){const pool=s.projects.flatMap(p=>riskSources(p).filter(r=>riskAvailable(s,p,r)).map(r=>({p,r}))).sort((a,b)=>a.r.week-b.r.week||a.p.id.localeCompare(b.p.id));return pool.length?[pool[Math.floor(s.calendar.week/2)%pool.length]]:[]}
function riskProofPass(r,q){if(!riskSource(r)||!q)return false;const expected=Content.riskTrial(r,q.decision);if(!expected)return false;const same=(a,b)=>a===b||a&&b&&typeof a==="object"&&typeof b==="object"&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>same(a[k],b[k]));return same(expected,q)}
function validateRisk(s,p){const milestones=p.milestones?.filter(m=>m.kind==="risk-followup")||[];if(p.riskFollowups===undefined)return milestones.length===0;if(!Array.isArray(p.riskFollowups)||p.riskFollowups.length!==milestones.length)return false;return p.riskFollowups.every((v,i)=>{const r=(p.architectureReviews||[]).find(r=>r.week===v.proof?.sourceWeek),prior=p.riskFollowups.slice(0,i).filter(x=>x.proof.sourceWeek===r?.week),c=v.choices,d=v.proof?.decision,cost={accept:0,defer:0,limited:300,expanded:650}[d];
 return r&&riskProofPass(r,v.proof)&&Number.isInteger(v.week)&&v.week>r.week&&v.week<=s.calendar.week&&(p.stableWeek==null||v.week<=p.stableWeek)&&(i===0||v.week>p.riskFollowups[i-1].week)&&!(prior.length&&(prior.length!==1||prior[0].proof.decision!=="defer"||d==="defer"||v.week-prior[0].week<4))&&!(p.architectureReviews||[]).some(x=>x.week>r.week&&x.week<v.week&&x.proof.scenario===r.proof.scenario&&x.proof.mode==="scenario")&&Array.isArray(c)&&c.length===3&&c.every((x,j)=>x.step===j)&&c[0].option==="trace"&&c[0].cost===0&&c[0].effort===1&&c[1].option===d&&c[1].cost===cost&&c[1].effort===2&&c[2].option==="verify"&&c[2].cost===0&&c[2].effort===0&&actualReviewReceipt(s,p,v,"risk-followup","risk-followup-"+r.week)})}
function specialistReady(s,p){return ["reconciliation","telemetry"].includes(p.kind)&&p.stage==="active"&&hardPass(p)&&p.acceptedWeek!==null&&s.calendar.week-p.acceptedWeek>=8&&(!p.specialistReviews?.length||s.calendar.week-p.specialistReviews.at(-1).week>=26)}
// One opportunity per specialist subject; rotate within each subject on alternate weeks
// so declining a long-lived old opportunity never hides every newer project.
function specialistCandidatesForWeek(s){return ["reconciliation","telemetry"].flatMap(kind=>{const eligible=s.projects.filter(p=>p.kind===kind&&specialistReady(s,p)).sort((a,b)=>(a.specialistReviews?.at(-1)?.week||a.acceptedWeek)-(b.specialistReviews?.at(-1)?.week||b.acceptedWeek)||a.id.localeCompare(b.id));if(!eligible.length)return [];const index=s.calendar.week%2===0?0:Math.floor(s.calendar.week/2)%eligible.length;return [eligible[index]]})}
function specialistProofPass(p,q){const spec=Content.specialistSpec(p);if(!spec||!q||!q.source||!Object.keys(spec).every(k=>spec[k]===q.source[k]))return false;if(spec.type==="warehouse")return q.grain==="one-key"&&q.watermark===true&&q.rows===spec.rows&&q.unique===spec.rows&&q.lateApplied===spec.late&&q.duplicateInserts===0&&q.version===spec.version&&q.success===spec.num&&q.total===spec.den&&q.unauthorized===0;return q.scope==="synthetic"&&q.budget===true&&q.backlog===spec.backlog&&q.missed===0&&q.dropped===0&&q.duplicate===0&&q.stored===spec.backlog&&q.unauthorized===0&&q.period===spec.period&&q.wcet===spec.wcet}
function reviewChoicesValid(choices,first,second,low,high){if(!Array.isArray(choices)||choices.length!==3||!choices.every((c,i)=>c.step===i))return false;const [a,b,c]=choices;return a.option===first&&a.cost===0&&a.effort===1&&second.includes(b.option)&&b.cost===(b.option===second[0]?low:high)&&b.effort===2&&c.option==="verify"&&c.cost===0&&c.effort===0}
function actualReviewReceipt(s,p,r,kind,taskId){const same=c=>Array.isArray(c)&&c.length===r.choices.length&&r.choices.every((x,i)=>["step","option","cost","effort"].every(k=>x[k]===c[i]?.[k]));const milestone=p.milestones.find(m=>m.week===r.week&&m.kind===kind&&m.task===taskId&&same(m.choices)),row=s.history.find(h=>h.week===r.week)||(s.weekly?.week===r.week?{task:s.weekly.taskId,receipt:s.weekly.result,choices:s.weekly.choices}:null);if(!milestone||!row||row.task!==taskId||row.receipt?.projectId!==p.id||row.receipt.income!==0||!same(row.choices))return false;if(kind==="arch-review"){const m=r.proof.metric,q=milestone.quality,b=milestone.reviewBaseline;if(!q||!b||m.load!==b.load||m.rpo!==b.rpo||m.rto!==b.rto||m.capacity!==q.capacity||m.actualRpo!==q.rpoHours||m.actualRto!==q.rtoMinutes||m.security!==q.security||m.correct!==q.correct)return false}return true}
function validateChanges(s){
 if(!Array.isArray(s.changeOrders)||new Set(s.changeOrders.map(o=>o.id)).size!==s.changeOrders.length||s.history.some(h=>(h.collections||[]).some(c=>c.changeId&&!s.changeOrders.some(o=>o.id===c.changeId))))return false;
 const active=s.changeOrders.filter(o=>["proposed","available","accepted","verified"].includes(o.status));if(new Set(active.map(o=>o.projectId)).size!==active.length)return false;
 return s.changeOrders.every(o=>{const p=project(s,o.projectId),m=s.marketHistory.find(m=>m.id+"-change"===o.id&&m.resolved&&m.type==="scope"&&m.projectId===o.projectId&&m.choices?.[1]?.option==="plan");if(!p||!m||p.clientId!==o.clientId||m.closedWeek!==o.openedWeek||!Number.isInteger(o.openedWeek)||o.openedWeek>s.calendar.week||!["proposed","available","accepted","verified","paid","expired","declined","failed"].includes(o.status))return false;
 const quote=Math.max(1800,Math.min(15000,Math.round(p.contract*.08/100)*100));if(o.quote!==quote||o.startCost!==Math.round(quote*.30/100)*100||o.executionCost!==Math.max(200,Math.round(quote*.15/100)*100))return false;
 if(o.status==="proposed"?o.expires!==undefined:p.acceptedWeek===null||o.expires!==p.acceptedWeek+4)return false;
 if(["accepted","verified","paid","failed"].includes(o.status)&&(!Number.isInteger(o.acceptedWeek)||o.acceptedWeek>o.expires||o.acceptedWeek<p.acceptedWeek||o.deadline!==o.acceptedWeek+5))return false;
 if(["expired","declined","failed"].includes(o.status)&&(!Number.isInteger(o.closedWeek)||o.closedWeek>s.calendar.week||o.status==="expired"&&o.closedWeek!==o.expires+1||o.status==="failed"&&o.closedWeek!==o.deadline+1||o.status==="declined"&&o.closedWeek>o.expires))return false;
 if(["verified","paid"].includes(o.status)){const c=o.choices;if(!Number.isInteger(o.verifiedWeek)||o.verifiedWeek<o.acceptedWeek||o.verifiedWeek>o.deadline||c?.length!==3||!c.every((v,i)=>v.step===i)||c[0].option!=="observe"||c[0].cost!==0||c[0].effort!==1||!["slice","review"].includes(c[1].option)||c[1].cost!==o.executionCost+(c[1].option==="review"?200:0)||c[1].effort!==2||c[2].option!=="verify"||c[2].cost!==0||c[2].effort!==0||o.dueWeek!==o.verifiedWeek+4+(o.delayed?2:0))return false;const row=s.history.find(h=>h.week===o.verifiedWeek)||(s.weekly?.week===o.verifiedWeek?{receipt:s.weekly.result,choices:s.weekly.choices}:null);if(!row||row.receipt?.changeId!==o.id||row.receipt.income!==0||!row.choices||row.choices.length!==3||!c.every((v,i)=>["step","option","cost","effort"].every(k=>v[k]===row.choices[i]?.[k]))||!changeEvidencePass(p,o,o.proof))return false}
 if((o.warning||o.chased||o.checked||o.delayed)&&!["verified","paid"].includes(o.status))return false;
 if(o.warning&&(!Number.isInteger(o.warningWeek)||o.warningWeek<o.verifiedWeek+2||o.warningWeek>o.verifiedWeek+4))return false;
 if(o.chased&&(!o.warning||!Number.isInteger(o.chaseWeek)||o.chaseWeek<o.warningWeek||o.chaseWeek>o.verifiedWeek+4))return false;
 if(o.checked&&(!Number.isInteger(o.riskAtDue)||o.riskAtDue<0||o.riskAtDue>95||s.calendar.week<o.verifiedWeek+4||![ "verified","paid"].includes(o.status)))return false;
 if(o.delayed&&!o.checked||o.status==="paid"&&!o.checked||o.status==="verified"&&o.checked&&!o.delayed)return false;
 const payments=s.history.flatMap(h=>h.collections||[]).filter(c=>c.changeId===o.id);return o.paid===(o.status==="paid"?o.quote:0)&&(o.status!=="paid"?payments.length===0:Number.isInteger(o.paidWeek)&&o.paidWeek>=o.dueWeek&&o.paidWeek<=s.calendar.week&&payments.length===1&&payments[0].amount===o.quote&&payments[0].projectId===o.projectId&&payments[0].week===o.paidWeek)
 })}

// Third-stage integration evidence must correspond to an actual completed
// delivery operation; the in-progress path validates the chosen option too.
const THIRD_KINDS=["assistant-governance","cost-governance","workflow-control"];
function proofEqual(a,b){return a===b||a&&b&&typeof a==="object"&&typeof b==="object"&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>proofEqual(a[k],b[k]))}
function validateThirdDomain(s,p){if(!THIRD_KINDS.includes(p.kind))return true;const d=Content.DOMAIN[p.kind],taskId="delivery-domain-"+p.kind,q=p.quality?.domainProof,rows=p.milestones?.filter(m=>m.task===taskId)||[],t=s.task?.projectId===p.id&&s.task.id===taskId?s.task:null;
 const expected=(choice)=>["implement","careful"].includes(choice)?{type:p.kind,...(choice==="careful"?d.proofB||d.proof:d.proof)}:null;
 if(rows.some(m=>m.choices?.length!==3||m.choices[0].option!=="observe"||m.choices[2].option!=="verify"||!proofEqual(m.quality?.domainProof,expected(m.choices[1].option))||!actualReviewReceipt(s,p,{week:m.week,choices:m.choices},"project",taskId)))return false;
 if(!q)return !rows.length&&p.deliveryProgress<p.deliveryTarget&&p.acceptedWeek===null&&(!t||t.choices.length<2);
 if(!domainPass(p))return false;
 if(p.deliveryProgress<p.deliveryTarget&&t?.choices.length>=2)return proofEqual(q,expected(t.choices[1].option));
 return !!rows.length&&proofEqual(q,rows.at(-1).quality?.domainProof)
}
function validate(s){
 if(s&&!English.validate(s.englishEvidence,s.calendar?.week))return false;
 if(!s||s.version!==VERSION||!s.calendar||!Number.isInteger(s.calendar.week)||s.calendar.week<1||s.calendar.week>careerLimit(s)||!Number.isSafeInteger(s.calendar.startDay)||!Number.isSafeInteger(s.calendar.maxDay)||!Number.isFinite(s.cash)||s.cash<0||!Number.isFinite(s.energy)||s.energy<0||s.energy>100||!Number.isInteger(s.capacity)||s.capacity<0||s.capacity>10||!Number.isInteger(s.rng)||s.rng<=0||!COMPANY_TYPES.some(t=>t.id===s.company?.id)||!Array.isArray(s.people)||!Array.isArray(s.peopleHistory)||!Array.isArray(s.titles?.unlocked)||!s.titles.unlocked.includes(s.titles.equipped)||!Array.isArray(s.projects)||!s.projects.length||!Array.isArray(s.history)||!Array.isArray(s.months)||!Array.isArray(s.yearReports)||!Array.isArray(s.offers)||!Array.isArray(s.log)||!ATTRS.every(([id])=>Number.isFinite(s.attributes?.[id])&&s.attributes[id]>=0))return false;
 if(![MAX_WEEKS,EXTENDED_WEEKS,THIRD_WEEKS].includes(careerLimit(s))||careerLimit(s)>=EXTENDED_WEEKS&&(!s.continuation||s.continuation.completedWeeks!==MAX_WEEKS||!Number.isSafeInteger(s.continuation.openedOnDay)||s.calendar.week<MAX_WEEKS||s.history.length<MAX_WEEKS))return false;
 if(careerLimit(s)===THIRD_WEEKS){const e=s.thirdContinuation;if(!e||e.completedWeeks!==EXTENDED_WEEKS||!Number.isSafeInteger(e.openedOnDay)||e.openedOnDay<s.continuation.openedOnDay||e.openedOnDay>s.calendar.maxDay||s.calendar.week<EXTENDED_WEEKS||s.history.length<EXTENDED_WEEKS||s.months.length<120||s.yearReports.length<10||e.boundaryMonth!==120||e.boundaryYear!==2023||!Number.isFinite(e.boundaryCash)||e.boundaryCash!==s.history[519]?.cash||e.boundaryCash!==s.months[119]?.after||e.boundaryCash!==s.yearReports[9]?.cash||!s.months.slice(0,120).every((r,i)=>r.month===i+1)||!s.yearReports.slice(0,10).every((r,i)=>r.year===2014+i&&r.week===(i+1)*52&&r.tasks===52))return false;}
 else if(s.thirdContinuation!==undefined)return false;
 if(!Number.isInteger(s.calendar.dayStartWeek)||s.calendar.dayStartWeek<1||s.calendar.dayStartWeek>careerLimit(s)+1||!Number.isInteger(s.calendar.dayMonthEnd)||s.calendar.dayMonthEnd!==monthEnd(monthAt(Math.min(careerLimit(s),s.calendar.dayStartWeek)),careerLimit(s))||s.calendar.week<s.calendar.dayStartWeek-1||s.calendar.week>s.calendar.dayMonthEnd||s.calendar.week>1&&s.calendar.maxDay<s.calendar.startDay)return false;
 if(!Array.isArray(s.customers)||new Set(contacts(s).map(p=>p.id)).size!==contacts(s).length||s.customers.some(p=>typeof p.organization!=="string"||!p.id.startsWith("client-"))||[...s.projects,...s.offers].some(o=>!o.clientId||contact(s,o.clientId)?.organization!==o.clientLabel)||new Set(contacts(s).filter(p=>p.organization).map(p=>p.organization)).size!==contacts(s).filter(p=>p.organization).length)return false;
 if(contacts(s).some(p=>!Number.isFinite(p.recognition)||p.recognition<0||p.recognition>100||!Number.isFinite(p.reliability)||p.reliability<0||p.reliability>100||!Array.isArray(p.memories)))return false;
 if(new Set(s.projects.map(p=>p.id)).size!==s.projects.length||!Number.isFinite(s.company.loan)||s.company.loan<0||!Number.isFinite(s.company.arrears)||s.company.arrears<0)return false;
 if(s.capacityDebtRepaid!==undefined&&(!Number.isInteger(s.capacityDebtRepaid)||s.capacityDebtRepaid<0||s.capacityDebtRepaid>2)||s.weekly?.capacityBorrowed!==undefined&&(!Number.isInteger(s.weekly.capacityBorrowed)||s.weekly.capacityBorrowed<0||s.weekly.capacityBorrowed>2))return false;
 const validMarket=m=>m&&MARKET_TYPES.includes(m.type)&&Number.isInteger(m.opened)&&m.opened>=6&&m.opened<=s.calendar.week&&m.expires===m.opened+2&&m.id==="signal-"+m.opened+"-"+m.type&&Number.isInteger(m.chance)&&m.chance>0&&m.chance<=100&&typeof m.title==="string"&&typeof m.reason==="string"&&typeof m.impact==="string"&&!!contact(s,m.personId)&&(m.type==="team"?m.projectId===null&&s.people.some(p=>p.id===m.personId&&p.id!=="client"):project(s,m.projectId)?.clientId===m.personId);
 if(!validateStaff(s)||!validateChanges(s)||s.projects.some(p=>!validateThirdDomain(s,p)))return false;
 if(s.projects.some(p=>!validateRisk(s,p)))return false;
 if(s.projects.some(p=>p.specialistReviews!==undefined&&(!Array.isArray(p.specialistReviews)||p.specialistReviews.some((r,i)=>!Number.isInteger(r.week)||r.week>s.calendar.week||r.week<p.acceptedWeek+8||i>0&&r.week-p.specialistReviews[i-1].week<26||p.acceptedWeek===null||!specialistProofPass(p,r.proof)||!reviewChoicesValid(r.choices,"observe",p.kind==="reconciliation"?["increment","rebuild"]:["buffer","replay"],400,650)||!actualReviewReceipt(s,p,r,"specialist",p.kind==="reconciliation"?"specialist-warehouse":"specialist-timing")))))return false;
 if(s.projects.some(p=>p.architectureReviews!==undefined&&(!Array.isArray(p.architectureReviews)||p.architectureReviews.some((r,i)=>!Number.isInteger(r.week)||r.week> s.calendar.week||r.week<p.acceptedWeek+13||i>0&&r.week-p.architectureReviews[i-1].week<26||!reviewProofPass(p,r.proof)||r.proof.scenario!==Content.reviewScenario({...p,architectureReviews:p.architectureReviews.slice(0,i)},r.proof.metric)||p.acceptedWeek===null||!reviewChoicesValid(r.choices,"views",["baseline","scenario"],200,500)||r.choices[1].option!==r.proof.mode||!actualReviewReceipt(s,p,r,"arch-review","architecture-review-"+r.proof.scenario)))))return false;
 if(!Array.isArray(s.marketHistory)||new Set(s.marketHistory.map(m=>m.id)).size!==s.marketHistory.length||s.marketHistory.some((m,i)=>!validMarket(m)||!Number.isInteger(m.closedWeek)||m.closedWeek<m.opened||m.closedWeek>s.calendar.week||typeof m.resolved!=="boolean"||m.resolved&&(m.choices?.length!==3||m.closedWeek>m.expires)||!m.resolved&&m.closedWeek!==m.expires+1||i>0&&m.opened-s.marketHistory[i-1].opened<8)||!Number.isInteger(s.lastMarketWeek)||s.lastMarketWeek<0||s.lastMarketWeek>s.calendar.week)return false;
 if(s.marketSignal&&(!validMarket(s.marketSignal)||s.marketSignal.opened-(s.marketHistory.at(-1)?.opened||-8)<8||s.marketSignal.expires+1<s.calendar.week||s.weekly&&s.marketSignal.expires<s.calendar.week))return false;
 if(s.lastMarketWeek!==(s.marketSignal?.opened||s.marketHistory.at(-1)?.opened||0))return false;
 if(s.task?.kind==="change"&&!s.changeOrders.some(o=>o.id===s.task.changeId&&o.status==="accepted"))return false;
 if(s.task?.kind==="market"&&s.task.marketSignalId!==s.marketSignal?.id)return false;
 if(s.workStrain!==undefined&&(!Number.isInteger(s.workStrain)||s.workStrain<0||s.workStrain>6)||s.workMode!==undefined&&!["normal","overtime","rest"].includes(s.workMode)||s.weekly?.nextMode!==undefined&&!["normal","overtime","rest"].includes(s.weekly.nextMode))return false;
 if(s.failure&&(s.failure.kind!=="cash"||s.failure.week!==s.calendar.week||!s.weekClosed||s.cash!==0||s.failure.arrears!==s.company.arrears))return false;
 if(s.history.length!==s.calendar.week-1+(s.weekClosed?1:0)||s.history.some((x,i)=>x.week!==i+1)||s.finished!==Boolean(s.weekClosed&&s.calendar.week===careerLimit(s)))return false;
 if(s.weekly&&(s.weekly.week!==s.calendar.week||typeof s.weekly.completed!=="boolean"))return false;
 if(s.task&&(!s.weekly||(s.weekly.completed&&!s.task.optional)||s.task.week!==s.calendar.week||!Array.isArray(s.task.steps)||s.task.steps.length!==3||!Number.isInteger(s.task.index)||s.task.index<0||s.task.index>=s.task.steps.length||!Array.isArray(s.task.choices)||s.task.projectId!==null&&!s.projects.some(p=>p.id===s.task.projectId)))return false;
 if(s.task&&s.task.steps.some(st=>typeof st.title!=="string"||typeof st.prompt!=="string"||!Array.isArray(st.options)||!st.options.some(o=>o.ok===true)||!st.options.some(o=>o.ok===false)||new Set(st.options.map(o=>o.id)).size!==st.options.length||st.options.some(o=>typeof o.text!=="string"||!o.text||typeof o.explanation!=="string"||!Number.isFinite(o.cost)||o.cost<0||!Number.isInteger(o.effort)||o.effort<0)))return false;
 if(s.task&&s.task.choices.length!==s.task.index+(s.task.feedback?.ok?1:0))return false;
 if(s.offers.some(o=>o.proof&&(!Number.isInteger(o.proof.week)||o.proof.week>s.calendar.week||o.proof.week<1||o.proof.task!=="bid-proof"||o.proof.choices?.length!==3)))return false;
 if(s.task?.kind==="bid-proof"&&!s.offers.some(o=>o.id===s.task.offerId&&!o.proof))return false;
 if(s.projects.some(p=>![p.guaranteeHeld,p.guaranteeReleased].every(n=>Number.isInteger(n)&&n>=0)||p.guaranteeHeld+p.guaranteeReleased>Math.round(p.contract*.05)||p.acceptedWeek!==null&&p.guaranteeHeld!==0||p.acceptedWeek===null&&p.guaranteeReleased!==0))return false;
 if(s.projects.some(p=>!p.paymentTerms||![30,50].includes(p.paymentTerms.prepayment??30)||!Number.isInteger(p.paymentTerms.days)||p.paymentTerms.days<30||p.paymentTerms.days>60||![15,30].includes(p.paymentTerms.baseRisk)||!Number.isFinite(p.receivable)||p.receivable<0||!Number.isFinite(p.finalPaid)||p.finalPaid<0||p.payment&&(p.acceptedWeek===null||!Number.isInteger(p.payment.dueWeek)||p.payment.dueWeek<p.acceptedWeek+5||typeof p.payment.paid!=="boolean"||p.payment.paid&&p.receivable!==0||!p.payment.paid&&p.receivable!==p.contract-p.depositPaid-p.finalPaid)))return false;
 return s.projects.every(p=>PROJECTS.some(t=>t.id===p.template&&t.life===p.life&&t.kind===p.kind&&t.year===p.year&&t.year<=2014+Math.floor((p.startedWeek-1)/52))&&Number.isInteger(p.startedWeek)&&p.startedWeek<=s.calendar.week&&Number.isFinite(p.contract)&&p.contract>0&&Number.isFinite(p.load)&&p.load>0&&Number.isInteger(p.deliveryTarget)&&p.deliveryTarget>=1&&Number.isInteger(p.deliveryProgress)&&p.deliveryProgress>=0&&p.deliveryProgress<=p.deliveryTarget&&p.architecture&&p.quality&&["correct","security","recovery"].every(k=>Number.isFinite(p.quality[k])&&p.quality[k]>=0&&p.quality[k]<=100)&&Number.isFinite(p.quality.capacity)&&p.quality.capacity>0&&Number.isFinite(p.rpo)&&Number.isFinite(p.rto)&&["discovery","design","delivery","acceptance","active","stable"].includes(p.stage)&&Array.isArray(p.milestones)&&Array.isArray(p.debt)&&Array.isArray(p.reviewed))
}
// A week is an evidence-bearing decision, not a time skip. All costs and
// rewards are applied exactly once; the persisted task freezes its seed/context.
function log(s,text){s.log.push(String(text));if(s.log.length>300)s.log.splice(0,s.log.length-300)}
const monthAt=w=>Math.floor((w-1)*12/52)+1;
const project=(s,id)=>s.projects.find(p=>p.id===id);
const debtTarget=p=>p.debt.filter(d=>!d.resolved).sort((a,b)=>a.due-b.due||a.created-b.created)[0];
const debtScore=(p,id)=>clamp(p.debt.filter(d=>!d.resolved&&(d.module||"reporting")===id).reduce((n,d)=>n+(d.points||20),0),0,100);
function debtHeat(p){const modules=[["reporting","报表兼容"],["integration","集成契约"],["data","数据正确性"],["delivery","部署恢复"]];return modules.map(([id,label])=>{const entries=p.debt.filter(d=>!d.resolved&&(d.module||"reporting")===id),score=debtScore(p,id);return {id,label,heat:score<30?"green":score<=60?"yellow":"red",open:entries.length,due:entries.length?Math.min(...entries.map(d=>d.due)):null,warning:score>50?"修改影响多个环节；预计需额外回归和返工":null}})}
const pending=p=>["discovery","design","delivery","acceptance"].includes(p.stage);
function reviewPass(p){if(p.kind!=="assistive")return true;const r=p.quality.review;if(!r||r.human!==true||r.synthetic!==true||r.autoDiscipline!==false||![r.tp,r.fn,r.fp,r.tn].every(x=>Number.isInteger(x)&&x>=0))return false;return r.tp+r.fn===200&&r.fp+r.tn===800&&r.tp>=180&&r.fp<=40}
function domainPass(p){
 const d=p.quality.domainProof;
 switch(p.kind){
 case "event-consistency":return d?.type===p.kind&&d.committed===120&&d.unique===120&&d.duplicateApplied===0&&d.loss===0&&d.replayed===true&&d.replayedCount===8;
 case "remote-reporting":return d?.type===p.kind&&d.submissions===48&&d.duplicates===5&&d.committed===39&&d.conflicts===4&&d.manual===true;
 case "release-rollout":return d?.type===p.kind&&d.requests===10000&&Number.isInteger(d.errors)&&d.errors>=0&&d.errors<=10&&Number.isFinite(d.p95)&&d.p95>0&&d.p95<=300&&Number.isFinite(d.rollback)&&d.rollback>0&&d.rollback<=5&&d.compatible===true;
 case "retention-archive":return d?.type===p.kind&&d.objects===120&&d.expired===30&&d.heldExpired===5&&d.deleted===25&&d.retained===95&&d.unauthorized===0&&d.restore===true;
 case "knowledge-assist":return d?.type===p.kind&&[d.supported,d.unsupported,d.abstained,d.refusedUnknown,d.unsupportedUnknown].every(n=>Number.isInteger(n)&&n>=0)&&d.supported+d.unsupported+d.abstained===80&&d.refusedUnknown+d.unsupportedUnknown===20&&d.supported>=72&&d.unsupported+d.unsupportedUnknown<=4&&d.refusedUnknown>=19&&d.citations===true&&d.human===true&&d.synthetic===true&&d.autoDecision===false;
 case "assistant-governance":return d?.type===p.kind&&d.datasetVersion===2&&d.independent===true&&d.synthetic===true&&d.human===true&&d.autoDecision===false&&[d.supported,d.unsupported,d.abstained,d.unknownRefused,d.unknownUnsupported].every(n=>Number.isInteger(n)&&n>=0)&&d.supported+d.unsupported+d.abstained===80&&d.unknownRefused+d.unknownUnsupported===20&&d.supported>=74&&d.unsupported+d.unknownUnsupported<=4&&d.unknownRefused>=19&&d.crossRole===20&&d.crossRoleDenied===20&&d.citations===d.supported&&d.regression===true;
 case "cost-governance":{if(d?.type!==p.kind||!["reserved","elastic"].includes(d.mode)||d.shared!==360||d.budget!==900||d.reconcile!==true||d.unauthorized!==0||d.p95>300||d.p95<=0||!Number.isFinite(d.p95)||!Array.isArray(d.direct)||!Array.isArray(d.allocated)||d.direct.length!==3||d.allocated.length!==3)return false;const expected=d.mode==="reserved"?[240,180,120]:[210,150,120];return d.direct.every((x,i)=>x===expected[i])&&d.allocated.every((x,i)=>x===expected[i]+[180,120,60][i])&&d.bill===expected.reduce((a,b)=>a+b,0)+d.shared&&d.allocated.reduce((a,b)=>a+b,0)===d.bill&&d.bill<=d.budget}
 case "workflow-control":return d?.type===p.kind&&d.synthetic===true&&d.requests===60&&d.duplicates===10&&d.unique===50&&d.applied===32&&d.awaitingHuman===12&&d.denied===6&&d.audit===50&&d.duplicateApplied===0&&d.autoApprovals===0&&d.unauthorized===0&&d.rollback===true&&d.human===true;

 default:return true;
 }
}
const hardPass=p=>reviewPass(p)&&domainPass(p)&&p.quality.correct===100&&p.quality.security===100&&p.quality.recovery===100&&Number.isFinite(p.quality.rpoHours)&&p.quality.rpoHours<=p.rpo&&Number.isFinite(p.quality.rtoMinutes)&&p.quality.rtoMinutes<=p.rto&&p.quality.capacity>=p.load;
function needOpen(s,now){if(s.failure)throw Error("公司已进入经营失败复盘。");if(s.finished)throw Error("本阶段职业篇已完成，请查看职业盘点。");const t=observe(s,now);if(!t.currentUnlocked)throw Error("尚未到达本周解锁日期。");if(s.weekClosed)throw Error("本周已结算，等待下周。");return t}
function paymentRisk(p,w){const pay=p.payment;if(!pay)return p.paymentTerms?.baseRisk||15;return clamp((p.paymentTerms?.baseRisk||15)+(pay.warning&&!pay.chased?5*Math.min(3,Math.max(0,w-pay.warningWeek+1)):0)-(pay.chased?10:0),0,95)}
function paymentWarnings(s,w){for(const p of s.projects){const pay=p.payment;if(!pay||pay.paid||pay.delayed||pay.warning||w<pay.dueWeek-2)continue; if(hash(s.seed+"|"+p.id+"|warning")%100<(p.paymentTerms.baseRisk+25)){pay.warning=true;pay.warningWeek=w;log(s,p.name+"回款前兆：客户审核或预算流程变慢，提前沟通可降低延期风险。")}}}
function chasePayment(s,id,now=Date.now()){prepareWeek(s,now);const p=project(s,id),pay=p?.payment;if(!pay||pay.paid||pay.chased||pay.delayed||!pay.warning||s.task||s.weekly.completed||s.capacity<1)throw Error("当前没有可提前催收的款项，或产能不足。");const before=resources(s);s.capacity--;pay.chased=true;pay.chaseWeek=s.calendar.week;attitude(s,p.clientId,0,1,"主动确认回款材料及时间："+p.name);companyDecision(s,"应收账款","催收 "+p.name,before,"占用1产能，回款风险降低10个百分点；资金未到账",unchanged(before,"暂不催收"));log(s,p.name+"完成主动催收，资金尚未到账。");return pay}
function settleReceivables(s,w){const rows=[];for(const p of s.projects){const pay=p.payment;if(!pay||pay.paid||w<pay.dueWeek)continue;if(!pay.checked){pay.checked=true;const risk=paymentRisk(p,w);pay.riskAtDue=risk;if(hash(s.seed+"|"+p.id+"|late")%100<risk){pay.delayed=true;pay.dueWeek+=2+hash(s.seed+"|"+p.id+"|delay")%3;log(s,p.name+"回款延期至第"+pay.dueWeek+"周，未到账前不计现金。");continue}}const amount=p.receivable;pay.paid=true;pay.paidWeek=w;p.receivable=0;p.finalPaid+=amount;s.cash+=amount;rows.push({projectId:p.id,amount,week:w});log(s,p.name+"尾款实际到账 ¥"+amount)}return rows}
const WORK_MODES={normal:{label:"正常作息",recovery:45,capacity:0},overtime:{label:"加班预案",recovery:25,capacity:1},rest:{label:"休整预案",recovery:60,capacity:-1}};
function workPlan(s,mode,now=Date.now()){needOpen(s,now);if(!WORK_MODES[mode]||!s.weekly?.completed||s.task)throw Error("完成本周验收后才可选择下周作息。");const before=resources(s);s.weekly.nextMode=mode;companyDecision(s,"下周作息",WORK_MODES[mode].label,before,"只在进入下一周后应用预算，不增加周数");return WORK_MODES[mode]}
function workRisk(s){const strain=s.workStrain||0,borrowed=s.capacityDebtRepaid||0,base=strain>=2?10+5*strain:0;return {strain,borrowed,warning:strain>=2||borrowed>0,probability:Math.min(50,base+5*borrowed)}}
function borrowPlan(s){const borrowed=s.weekly?.capacityBorrowed||0,mode=s.weekly?.nextMode||"normal",normal=Math.max(2,Math.min(10,6+Math.max(0,s.people.length-3)+WORK_MODES[mode].capacity));return {borrowed,limit:2,available:!s.weekClosed&&!s.finished&&!s.failure&&s.calendar.week<careerLimit(s)&&borrowed<2&&s.energy>=20&&s.capacity<10&&(!s.weekly?.optionalDone||!!s.task),nextCapacity:Math.max(2,normal-borrowed),nextAfterBorrow:Math.max(2,normal-borrowed-1),riskAdded:5*borrowed}}
function borrowCapacity(s,now=Date.now()){
 prepareWeek(s,now);const plan=borrowPlan(s);if(!plan.available||s.task?.feedback)throw Error("本周不可继续透支；最多2点，且当前精力至少20。");
 const before=resources(s);s.weekly.capacityBorrowed=plan.borrowed+1;s.energy-=10;s.capacity++;companyDecision(s,"产能透支","提前使用下周1点团队产能",before,"当前产能+1、个人精力−10；下周产能−1、疲劳事件风险+5个百分点；不增加周数",unchanged(before,"保留下一周产能"));log(s,"本周已透支 "+s.weekly.capacityBorrowed+" 点；下周必偿还且疲劳事件风险增加 "+(5*s.weekly.capacityBorrowed)+" 个百分点。");return borrowPlan(s)
}
// Conditional market warnings: only real current state can trigger a warning.
// The seed chooses among eligible warnings; a later penalty is explicit,
// bounded and happens once only if the player ignores the stated deadline.
const MARKET_TYPES=["scope","format","team"];
function marketTrace(s,title,chosen,before,detail){const list=s.weekly.companyTrace??=[];if(list.length>=12){s.weekly.companyTraceOmitted=(s.weekly.companyTraceOmitted||0)+1;return}const after=resources(s);list.push({seq:decisionOrder(s),kind:"event",title,chosen,ok:true,before,after,cost:Math.max(0,before[0]-after[0]),effort:Math.max(0,before[1]-after[1]),detail})}
function processMarket(s,w){
 if(s.marketSignal&&s.marketSignal.expires<w){const m=s.marketSignal,p=project(s,m.projectId),before=resources(s),who=contact(s,m.personId),reliability=who.reliability,energy=s.energy,capacity=s.capacity;let result;
  if(m.type==="scope"){attitude(s,m.personId,0,-3,"未回复额外范围询问："+p.name);result=p.name+"额外范围请求已撤回；原合同不变，客户靠谱度−"+(reliability-who.reliability)+"。"}
  else if(m.type==="format"){const end=Math.ceil(w/52)*52,due=w<=104?end+1:Math.min(end,w+3);if(!p.debt.some(d=>d.id===m.id+"-debt"))p.debt.push({id:m.id+"-debt",module:"integration",points:20,created:w,due,reason:"未及时处理上游版本兼容警示",resolved:false});result=p.name+"新增集成债务20点，第"+due+"周应治理；不自动跳过验收。"}
  else {s.energy=Math.max(0,s.energy-5);s.capacity=Math.max(1,s.capacity-1);attitude(s,m.personId,0,-4,"团队排期压力未得到回应");result="精力−"+(energy-s.energy)+"、产能−"+(capacity-s.capacity)+"，具体同事靠谱度−"+(reliability-who.reliability)+"（仅一次）。"}
  log(s,"前兆逾期："+result);marketTrace(s,"前兆逾期",m.title,before,result);s.marketHistory.push({...m,resolved:false,closedWeek:w,result});s.marketSignal=null;
 }
 if(s.marketSignal||w<6||w-(s.lastMarketWeek||0)<8)return;
 // Limit repeated requests for the same project/contact; the warning rate must
 // not approach 100% just because a maturing company operates many projects.
 const recently=(type,target,key,span)=>s.marketHistory.some(m=>m.type===type&&m[key]===target&&w-m.opened<span);
 const options=[];
 for(const p of s.projects){
  if(p.stage==="delivery"&&w-p.startedWeek>=2&&!recently("scope",p.id,"projectId",20))options.push({type:"scope",projectId:p.id,personId:p.clientId,chance:12,title:"客户提出额外范围",reason:p.clientLabel+"希望在当前交付外增加一项非合同报表；原合同验收不变。",impact:"逾期：请求撤回，具体客户靠谱度−3；不改变原合同。"});
  if(p.stage==="active"&&w-p.acceptedWeek>=4&&!recently("format",p.id,"projectId",20))options.push({type:"format",projectId:p.id,personId:p.clientId,chance:10,title:"上游格式兼容预警",reason:p.name+"外部合成数据版本出现字段差异，需先隔离验证。",impact:"逾期：新增20点集成技术债，登记真实治理期限；不直接判定硬验收失效。"});
 }
 const strain=s.workStrain||0;if(strain>=3||(s.capacityDebtRepaid||0)>=2){const team=s.people.filter(p=>p.id!=="client"&&!recently("team",p.id,"personId",12)),who=team[hash(s.seed+"|market-team|"+w)%team.length];if(who)options.push({type:"team",projectId:null,personId:who.id,chance:Math.min(40,15+5*strain),title:"同事提出排期压力",reason:who.name+"指出连续排期/透支压力，本周需要明确交接及恢复计划。",impact:"逾期：下一次处理时精力−5、产能−1，具体同事靠谱度−4（一次）。"})}
 const eligible=MARKET_TYPES.flatMap(type=>{
  const candidates=options.filter(o=>o.type===type);if(!candidates.length)return [];
  const o=candidates[hash(s.seed+"|market-candidate|"+type+"|"+w)%candidates.length];
  return hash(s.seed+"|market|"+o.type+"|"+(o.projectId||o.personId)+"|"+w)%100<o.chance?[o]:[];
 });
 if(!eligible.length)return;const m=eligible[hash(s.seed+"|market-choose|"+w)%eligible.length];
 s.marketSignal={...m,id:"signal-"+w+"-"+m.type,opened:w,expires:w+2};s.lastMarketWeek=w;marketTrace(s,"条件前兆",m.title,resources(s),m.reason+" "+m.impact);log(s,"市场/人物前兆："+m.title+"（第"+(w+2)+"周截止） "+m.reason)
}
function resolveMarket(s,t,p,w){const m=s.marketSignal;if(!m||m.id!==t.marketSignalId||m.expires<w||t.choices.length!==3)throw Error("前兆证据已失效或不完整。");
 const careful=t.choices[1].option==="careful",before=resources(s),who=contact(s,m.personId),oldRecognition=who.recognition,oldReliability=who.reliability,oldStrain=s.workStrain||0;let result;
 if(m.type==="scope"){attitude(s,m.personId,1,careful?4:3,"已确认原合同边界与额外范围报价："+p.name);gain(s,"business",careful?14:10);result="原合同不变，客户认可+"+(who.recognition-oldRecognition)+"、靠谱+"+(who.reliability-oldReliability)+"，未虚构合同收入。";if(!careful){const o=changeQuote(s,m,p);if(o)result+=" 已记录独立报价 ¥"+o.quote+"，待原合同验收后另行选择，不自动签署。"}}
 else if(m.type==="format"){attitude(s,m.personId,careful?4:3,careful?2:1,"上游兼容回归证据通过："+p.name);gain(s,"engineering",careful?16:12);result="兼容复测通过，未增加该债务，客户认可+"+(who.recognition-oldRecognition)+"、靠谱+"+(who.reliability-oldReliability)+"。"}
 else{const change=careful?2:1;s.workStrain=Math.max(0,(s.workStrain||0)-change);attitude(s,m.personId,2,careful?4:2,"实际交接与恢复计划确认");gain(s,"management",careful?14:10);result="交接确认，疲劳压力−"+(oldStrain-s.workStrain)+"、同事靠谱+"+(who.reliability-oldReliability)+"，无即时免费产能。"}
 marketTrace(s,"前兆处置",m.title,before,result);s.marketHistory.push({...m,resolved:true,closedWeek:w,choices:clone(t.choices),result});s.marketSignal=null;log(s,"已实际处置前兆："+m.title+"；所述逾期后果不再触发。");return result
}
function prepareWeek(s,now=Date.now()){
 const t=needOpen(s,now);
 if(s.weekly?.week===t.week)return s.weekly;
 s.weekly={week:t.week,completed:false,taskId:null,projectId:null,actions:[],recoveries:0,bridged:false,optionalDone:false};paymentWarnings(s,t.week);processMarket(s,t.week);processChanges(s,t.week);
 const wr=workRisk(s);if(wr.warning){log(s,"加班或产能偿还疲劳风险："+wr.probability+"%（确定种子，透支贡献 "+(5*wr.borrowed)+" 个百分点），休整可降低长期压力。");if(hash(s.seed+"|workstrain|"+t.week)%100<wr.probability){s.energy=Math.max(0,s.energy-10);s.capacity=Math.max(1,s.capacity-1);s.weekly.fatigueIncident=true;const who=s.people.find(p=>p.id!=="client");if(who)attitude(s,who.id,0,-2,"加班或透支引发沟通与排期压力");log(s,"本周出现疲劳前兆后的产能损失，精力-10、产能-1。")}}
 for(const p of s.projects.filter(p=>p.stage==="active")){const hot=debtHeat(p).find(h=>debtScore(p,h.id)>70);if(hot&&p.lastDebtIncidentWeek!==t.week&&hash(s.seed+"|"+p.id+"|incident|"+t.week)%100<20){p.lastDebtIncidentWeek=t.week;p.debtIncident={week:t.week,module:hot.id,reason:"重复返工导致非关键兼容流程告警"};log(s,p.name+"技术债前兆转为故障：旧接口兼容回归异常，需要优先复现及治理。")}}
 s.offers=s.offers.filter(o=>o.expires>=t.week);
 if(s.personIssue&&s.personIssue.expires<t.week){const who=contact(s,s.personIssue.personId);if(who){who.trust=clamp(who.trust-2,0,100);attitude(s,who.id,0,-4,"沟通事项过期未处理")}s.peopleHistory.push({...s.personIssue,resolved:false,week:t.week});log(s,"团队沟通事项过期未处理，相关成员信任下降。");s.personIssue=null}
 if(!s.personIssue&&t.week>=3&&t.week%7===3){const unseen=Content.people.filter(x=>!s.peopleHistory.some(h=>h.id===x.id));const d=choose(s,unseen.length?unseen:Content.people);const who=d.id==="person-customer"?contact(s,s.projects[(hash(s.seed+"|customer-issue|"+t.week)%s.projects.length)].clientId):choose(s,s.people.filter(p=>p.id!=="client"));s.personIssue={id:d.id,personId:who.id,expires:t.week+4};log(s,who.name+"提出待处理事项："+d.title)}
 const growth=s.projects.filter(p=>p.stage==="active"&&p.acceptedWeek!==null&&t.week-p.acceptedWeek>=13&&t.week-(p.lastGrowthWeek||p.acceptedWeek)>=26);
 for(const p of growth){p.load=Math.ceil(p.load*(1+range(s,8,18)/100));p.lastGrowthWeek=t.week;log(s,p.name+"观察到新一轮模拟业务负载："+p.load+"请求/s。");}
 if(t.week>=5&&t.week%6===5&&s.projects.some(p=>p.acceptedWeek!==null)&&!s.offers.length){
  const eligible=PROJECTS.filter(p=>projectEligibility(s,p).eligible);
  if(eligible.length){let pool=eligible.slice();for(let i=0;i<Math.min(2,eligible.length);i++){const newEra=i===0&&t.year>=2024?pool.filter(x=>x.year>=2024&&!s.projects.some(p=>p.template===x.id)):[];const pick=choose(s,newEra.length?newEra:pool);pool=pool.filter(x=>x.id!==pick.id);const offer=makeOffer(s,pick);offer.expires=t.week+5;s.offers.push(offer)}log(s,"收到 "+s.offers.length+" 个虚构合同机会，有效至第"+(t.week+5)+"周。")}
 }
 return s.weekly
}
function acceptOffer(s,id,now=Date.now(),terms="standard"){
 prepareWeek(s,now);if(s.task||s.weekly.completed)throw Error("本周任务进行中，不能改变合同。");
 const o=s.offers.find(o=>o.id===id);if(!o||!PROJECTS.some(t=>t.id===o.template&&t.year===o.year&&t.year<=time(s,now).year))throw Error("机会已失效或尚未到达技术时代。");linkCustomer(s,o);
 if(s.projects.filter(p=>pending(p)).length>=Math.min(4,2+Math.max(0,s.people.length-3)))throw Error("同时履行的项目已达当前团队上限。");
 if(!["standard","advance"].includes(terms))throw Error("未知合同支付方案。");const conditions=offerConditions(s,o,terms);
 if(conditions.proofRequired)throw Error("该客户能力认可不足30，须先完成本机会的真实方案验证。");
 if(s.cash<conditions.startCost+1000)throw Error("现金不足以支付启动投入、履约保证金并保留基本周转金。");
 const negotiated={...o,paymentTerms:{...o.paymentTerms},guaranteeHeld:conditions.guarantee,guaranteeReleased:0};if(terms==="advance"){negotiated.contract=conditions.contract;negotiated.paymentTerms.prepayment=50;negotiated.discountPercent=10}const before=resources(s);s.cash-=conditions.startCost;const p=makeProject(s,negotiated);s.projects.push(p);s.offers=s.offers.filter(x=>x.id!==id);
 companyDecision(s,"合同选择","接下 "+p.name+(terms==="advance"?"（九折换高预付款）":"（标准报价）"),before,"实际启动投入 "+o.startCost+"元；履约保证金 "+conditions.guarantee+"元（实际验收后退回，不计收入）；合同额 "+p.contract+"，需求证据通过后预付"+p.paymentTerms.prepayment+"%；未验收现金不入账",unchanged(before,"暂不接单"));log(s,"接下合同 "+p.name+"，启动投入 ¥"+o.startCost+(conditions.guarantee?"；额外锁定履约保证金 ¥"+conditions.guarantee:"")+"。");return p
}
function declineOffer(s,id,now=Date.now()){
 prepareWeek(s,now);if(s.task||s.weekly.completed)throw Error("任务进行中，不能改变合同。");
 const offer=s.offers.find(o=>o.id===id);if(!offer)throw Error("机会不存在。");const before=resources(s);
 s.offers=s.offers.filter(o=>o.id!==id);companyDecision(s,"合同选择","放弃 "+offer.name,before,"保留现金，仅失去该机会");log(s,"基于当前资源放弃该合同机会。");
}
function availableTasks(s,now=Date.now()){
 prepareWeek(s,now);if(s.task||s.weekly.completed)return [];
 const list=[],reviewCandidates=reviewCandidatesForWeek(s),specialistCandidates=specialistCandidatesForWeek(s),risk=riskCandidates(s);
 for(const p of s.projects){
  if(pending(p))list.push({kind:"project",projectId:p.id,label:p.name+" · "+({discovery:"需求",design:"设计",delivery:"实施",acceptance:"验收"}[p.stage]),priority:3});
  else if(p.stage==="active"){
   const follow=risk.find(x=>x.p===p);if(follow)list.push({kind:"risk-followup",projectId:p.id,sourceWeek:follow.r.week,label:p.name+" · 风险决策 / "+{performance:"容量",recovery:"恢复",security:"授权"}[follow.r.proof.scenario],priority:1});
   if(specialistCandidates.includes(p))list.push({kind:"specialist",projectId:p.id,label:p.name+" · 专项证据 / "+(p.kind==="reconciliation"?"历史数据":"采样时限"),priority:1});
   if(reviewCandidates.includes(p)){const scenario=Content.reviewScenario(p,reviewMetric(p));list.push({kind:"arch-review",projectId:p.id,scenario,label:p.name+" · 架构评估 / "+{performance:"性能",recovery:"恢复",security:"授权"}[scenario],priority:1})}
   if(p.debtIncident&&p.debt.some(d=>!d.resolved))list.push({kind:"debt",projectId:p.id,label:p.name+" · 技术债故障（优先复现）",priority:6});else if(p.debt.some(d=>!d.resolved&&d.due<=s.calendar.week))list.push({kind:"debt",projectId:p.id,label:p.name+" · 技术债治理",priority:5});
   else if(p.quality.capacity<p.load)list.push({kind:"capacity",projectId:p.id,label:p.name+" · 容量告警",priority:4});
   else if(s.calendar.week-(p.lastReviewWeek||p.acceptedWeek)>=5)list.push({kind:"routine",projectId:p.id,label:p.name+" · 例行工程决策",priority:2});
   if(debtTarget(p)&&!list.some(t=>t.projectId===p.id&&t.kind==="debt"))list.push({kind:"debt",projectId:p.id,label:p.name+" · 主动重构周（占用本周任务）",priority:1});
  }else if(p.stage==="stable"&&s.calendar.week-(p.lastReviewWeek||p.stableWeek)>=26)list.push({kind:"stable",projectId:p.id,label:p.name+" · 定期维护交接复核",priority:1});
 }
 for(const o of s.offers){if(offerConditions(s,o).proofRequired)list.push({kind:"bid-proof",projectId:o.id,label:o.clientLabel+" · 合同前方案验证",priority:2})}
 for(const o of s.changeOrders.filter(o=>o.status==="accepted"&&hardPass(project(s,o.projectId))))list.push({kind:"change",projectId:o.id,label:"独立变更单 · "+project(s,o.projectId).name+" · 第"+o.deadline+"周",priority:3});
 if(s.marketSignal)list.push({kind:"market",projectId:s.marketSignal.projectId||undefined,label:s.marketSignal.title+" · 截至第"+s.marketSignal.expires+"周",priority:2});
 if(s.personIssue){const d=Content.people.find(x=>x.id===s.personIssue.id),person=contact(s,s.personIssue.personId);if(d&&person)list.push({kind:"people",label:person.name+" · "+d.title,priority:1})}
 return list.sort((a,b)=>b.priority-a.priority).concat([{kind:"service",label:"受控服务订单 · 保持经营现金流",priority:0}]);
}
function startTask(s,kind,projectId,now=Date.now()){
 const list=availableTasks(s,now),choice=list.find(x=>x.kind===kind&&x.projectId===projectId);if(!choice)throw Error("此任务当前不可用。");
 const p=project(s,projectId);let d;
 if(kind==="project")d=Content[p.stage](s,p);
 else if(kind==="risk-followup"){const r=p.architectureReviews.find(x=>x.week===choice.sourceWeek);d={...Content.riskFollowup(s,p,r,!riskHistory(p,r.week).length),riskSourceWeek:r.week}}
 else if(kind==="specialist"){d=Content.specialistReview(s,p)}
 else if(kind==="arch-review"){d=Content.architectureReview(s,p)}
 else if(kind==="change"){const o=s.changeOrders.find(x=>x.id===projectId);d={...Content.changeOrderTask(s,project(s,o.projectId),o),changeId:o.id}}
 else if(kind==="market"){const m=s.marketSignal;d={...Content.marketTask(s,m,p,contact(s,m.personId)),marketSignalId:m.id}}
 else if(kind==="bid-proof"){const o=s.offers.find(x=>x.id===projectId);d={...Content.bidProof(s,o),offerId:o.id}}
 else if(kind==="debt")d={...Content.debt(s,p),debtTargetId:debtTarget(p)?.id};
 else if(kind==="capacity")d=Content.capacity(s,p);
 else if(kind==="routine"||kind==="stable"){
  let pool=kind==="stable"?Content.operations.filter(x=>["handoff","backup","permissions"].includes(x.id)):Content.operations.filter(x=>(!x.since||x.since<=2014+Math.floor((s.calendar.week-1)/52))&&(!x.kind.length||x.kind.includes(p.kind)));
  const unseen=pool.filter(x=>!p.reviewed.includes(x.id));if(unseen.length)pool=unseen;
  d=Content.routine(s,p,choose(s,pool));
 }else if(kind==="people"){const dfn=Content.people.find(x=>x.id===s.personIssue.id),who=contact(s,s.personIssue.personId);d=Content.peopleTask(s,dfn,who)}else d=Content.service(s,choose(s,Content.business));
 const shuffle=a=>shuffleCareer(s,a);
 // Store generated evidence, shuffled choices, outcome and state so reload does
 // not alter tasks or cost entries. Every task has explicit evidence, choice, verify.
 const support=s.weekly.staffSupport,skill=staffTaskSkill(kind,p),who=support&&s.people.find(x=>x.id===support.personId),applySupport=who&&support.skill===skill&&!s.weekly.staffSupportUsed&&s.staffProfiles[who.id]?.evidence.some(e=>e.skill===skill);
 const steps=d.steps.map((st,i)=>{const options=st.options.map(o=>{const discount=applySupport&&i===1&&o.ok&&o.effort>=(skill==="consulting"?1:2);return {...o,cost:Math.round(o.cost*(kind==="project"&&s.company.capability.code===3?.9:["routine","stable","capacity","debt"].includes(kind)&&s.company.capability.ops===3?.9:1)),...(discount?{effort:o.effort-1,staffAssisted:who.id,text:o.text+"（"+who.name+"协作，−1产能）"}:{})}});return {...st,options:shuffle(options)}});
 s.task={...d,kind,projectId:p?.id||null,week:s.calendar.week,index:0,feedback:null,choices:[],mistakes:0,steps};s.weekly.taskId=d.id;s.weekly.projectId=p?.id||null;return s.task
}
// Repeat-only maintenance delegation. Dry-run the existing engine, using only prior verified choices.
function stableDelegation(s,id,now=Date.now(),commit=false){
 const p=project(s,id),block=reason=>({ok:false,reason});
 if(!p||p.stage!=="stable"||!hardPass(p)||p.debtIncident||p.debt.some(d=>!d.resolved)||p.quality.capacity<p.load)return block("仅已稳定且当前硬约束正常、无待处理技术债的项目");
 if(s.task||s.weekly?.completed||s.weekClosed||s.failure||!time(s,now).currentUnlocked)return block("仅限正常开启且尚未完成的本周");
 const who=s.people.find(person=>s.staffProfiles[person.id]?.evidence?.some(e=>e.skill==="operations"));
 if(!who)return block("需要有真实运维培养验收记录的成员");
 try{
  const work=clone(s),base=project(work,id),task=startTask(work,"stable",id,now);
  const previous=base.milestones.slice().reverse().find(m=>m.task===task.id&&m.kind==="stable"&&m.wrong===0&&m.choices.length===task.steps.length);
  if(!previous)return block("该定期复核尚无已亲自验收且零错误的同类清单，请先手动完成");
  const before={cash:work.cash,capacity:work.capacity,energy:work.energy,attributes:clone(work.attributes)},choices=previous.choices.map(x=>x.option);
  task.delegated={personId:who.id,personName:who.name,sourceWeek:previous.week};
  for(let i=0;i<choices.length;i++){const o=work.task.steps[i].options.find(x=>x.id===choices[i]);if(!o||!o.ok||o.tradeoff?.block)return block("当前证据或可行方案变化，须人工复核");const f=answer(work,o.id,now);if(!f.ok)return block("复测证据有变化，须人工复核");const n=next(work,now);if(i<choices.length-1&&n.done)return block("复核步骤变化，须人工处理");}
  if(!work.weekly.completed||work.task||!hardPass(base)||work.weekly.income!==0)return block("未取得完整的当前硬验收与复测证据");
  const cost=before.cash-work.cash,effort=before.capacity-work.capacity,energy=before.energy-work.energy;
  if(JSON.stringify(before.attributes)!==JSON.stringify(work.attributes))return block("托管不得重复增长个人属性");
  if(!validate(work))return block("实际档案验证失败");
  if(commit)Object.assign(s,work);
  return {ok:true,personId:who.id,personName:who.name,sourceWeek:previous.week,task:task.id,cost,effort,energy,reason:"仅复用原清单并实际复测，消耗资源、不增个人XP、不自动结周"};
 }catch(e){return block(e.message||"当前资源或条件不满足")}
}
function startOptional(s,now=Date.now()){
 prepareWeek(s,now);if(!s.weekly.completed||s.weekly.optionalDone||s.task||s.capacity<3||s.energy<30)throw Error("本周没有完成主线后可用的额外精力与产能。");
 const pool=Content.business.filter(d=>d.id!==s.weekly.taskId),d=Content.service(s,choose(s,pool));
 const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(random(s)*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
 s.task={...d,steps:d.steps.map(st=>({...st,options:shuffle(st.options)})),kind:"service",optional:true,projectId:null,week:s.calendar.week,index:0,feedback:null,choices:[],mistakes:0};s.weekly.optionalDone=true;return s.task
}
function gain(s,id,n){if(!ATTRS.some(a=>a[0]===id)||!Number.isFinite(n)||n<0)throw Error("成长证据无效");s.attributes[id]+=n}
function apply(s,p,e){
 if(e.trust){s.trust=clamp(s.trust+e.trust,0,100);const target=contact(s,e.personId||p?.clientId);if(target){target.trust=clamp(target.trust+e.trust,0,100);attitude(s,target.id,0,e.trust,"已验证合作方案")}}
 if(!p)return;
 for(const k of ["correct","security","recovery","capacity","rpoHours","rtoMinutes"])if(Number.isFinite(e[k]))p.quality[k]=e[k];
 if(e.architecture)Object.assign(p.architecture,e.architecture);if(e.review)p.quality.review=clone(e.review);if(e.domainProof)p.quality.domainProof=clone(e.domainProof);
 if(e.deferDebt&&!p.debt.some(d=>d.id===p.id+"-report-"+s.calendar.week)){const week=s.calendar.week,end=Math.ceil(week/52)*52;if(week<=104||end-week>=4){const due=week<=104?end+1:Math.min(end,week+3);p.debt.push({id:p.id+"-report-"+week,created:week,due,resolved:false,reason:"延期的非关键旧版报表兼容验证",module:s.task?.id==="delivery-integration"?"integration":"reporting",points:15+hash(s.seed+"|"+p.id+"|debt|"+week)%11})}}
 if(e.resolveDebt&&s.task?.debtTargetId)s.task.debtRepairSelected=true;
}
const resources=s=>[s.cash,s.capacity,s.energy];
function decisionOrder(s){s.weekly.decisionSeq=(s.weekly.decisionSeq||0)+1;return s.weekly.decisionSeq}
function companyDecision(s,title,chosen,before,detail,alternative){const list=s.weekly.companyTrace??=[];if(list.length>=12){s.weekly.companyTraceOmitted=(s.weekly.companyTraceOmitted||0)+1;return}const after=resources(s),record={seq:decisionOrder(s),kind:"company",title,chosen,ok:true,before,after,cost:Math.max(0,before[0]-after[0]),effort:Math.max(0,before[1]-after[1]),detail};if(alternative)record.alt=alternative;list.push(record)}
const unchanged=(before,text)=>({text,cash:before[0],capacity:before[1],energy:before[2]});
function decisionRecord(s,t,step,o,ok=o.ok){
 t.trace??=[];if(!ok&&t.trace.filter(x=>!x.ok).length>=8){t.traceOmitted=(t.traceOmitted||0)+1;return}
 const alternatives=step.options.filter(x=>x.id!==o.id&&x.ok&&x.cost<=s.cash&&x.effort<=s.capacity&&x.effort*10<=s.energy&&!(x.tradeoff?.block)),alt=alternatives.sort((a,b)=>a.cost-b.cost)[0];
 const record={seq:decisionOrder(s),step:t.index,title:step.title,chosen:o.text,decision:o.id,ok,before:[s.cash,s.capacity,s.energy],cost:ok?o.cost:0,effort:ok?o.effort:0};if(!ok&&o.explanation)record.reason=o.explanation;
 if(alt)record.alt={text:alt.text,cash:s.cash-alt.cost,capacity:s.capacity-alt.effort,energy:s.energy-alt.effort*10};
 t.trace.push(record);
}
function engineeringMistakes(s){const rows=[];for(const h of s.history||[]){const add=(task,trace)=>{for(const x of trace||[])if(x.ok===false)rows.push({week:h.week,task,step:x.step,title:x.title,chosen:x.chosen,reason:x.reason||null,decision:x.decision,alternative:x.alt?.text||null})};add(h.task,h.trace);if(h.optional)add(h.optional.task,h.optional.trace);for(const a of h.abandoned||[])add(a.task,a.trace)}return rows.reverse()}
function archiveTrace(s,t,reason){if(!t)return;const a=s.weekly.abandoned??=[];if(a.length<3)a.push({task:t.id,reason,trace:clone(t.trace||[]),omitted:t.traceOmitted||0});else s.weekly.abandonedOmitted=(s.weekly.abandonedOmitted||0)+1}
function answer(s,id,now=Date.now()){
 needOpen(s,now);const t=s.task;if(!t||t.feedback||t.week!==s.calendar.week)throw Error("当前不能选择。");
 const step=t.steps[t.index],o=step.options.find(o=>o.id===id);if(!o)throw Error("无效操作。");
 const p=project(s,t.projectId);if(!o.ok){decisionRecord(s,t,step,o,false);t.mistakes++;if(p&&t.mistakes%3===0)attitude(s,p.clientId,-2,0,"工程判断反复失败："+p.name);s.energy=Math.max(0,s.energy-1);t.feedback={ok:false,text:o.explanation,option:id};return t.feedback}
 // The final hard gate checks actual simulated metrics rather than option ID alone.
 if(t.outcome==="risk-followup"&&t.index===t.steps.length-1){const r=p?.architectureReviews?.find(x=>x.week===t.riskSourceWeek);if(!riskAvailable(s,p,r)||!riskProofPass(r,t.riskProof)||t.choices[1]?.option!==t.riskProof.decision||t.riskProof.decision==="defer"&&riskHistory(p,r.week).length){decisionRecord(s,t,step,o,false);t.feedback={ok:false,orderBlocked:true,option:id,text:"原评估或风险决策证据不完整，不能归档；已投入不退。"};return t.feedback}}
 if(t.outcome==="specialist-review"&&t.index===t.steps.length-1&&(!specialistReady(s,p)||!specialistProofPass(p,t.specialistProof))){decisionRecord(s,t,step,o,false);t.feedback={ok:false,orderBlocked:true,option:id,text:"专项合成数据证据缺失、数值或授权不符，或原硬验收失效。不能形成专项记录，实际投入不退。"};return t.feedback}
 if(t.outcome==="architecture-review"&&t.index===t.steps.length-1&&(!architectureReviewReady(s,p)||!reviewCurrentPass(p,t.reviewProof))){decisionRecord(s,t,step,o,false);t.feedback={ok:false,orderBlocked:true,option:id,text:"评估基线、场景或对照结果缺失，或原硬验收已不符合；不能生成评估记录。已投入不退。"};return t.feedback}
 if(t.outcome==="change-order"&&t.index===t.steps.length-1){const order=s.changeOrders.find(x=>x.id===t.changeId),base=order&&project(s,order.projectId);if(!base||!hardPass(base)||!changeEvidencePass(base,order,t.changeProof)){decisionRecord(s,t,step,o,false);t.feedback={ok:false,orderBlocked:true,option:id,text:!base||!hardPass(base)?"原合同硬验收已不满足，不能产生独立应收。请先修复原项目；已投入不退。":"独立模拟报表核对不通过：行数、唯一键、授权、确认版本或原业务写回异常。不能形成应收，须重新实际处置；投入不退。"};return t.feedback}}
 if(t.outcome==="acceptance"&&t.index===t.steps.length-1&&!hardPass(p)){
  attitude(s,p.clientId,-4,0,"关键验收实际指标未达标："+p.name);decisionRecord(s,t,step,o,false);t.feedback={ok:false,reroute:true,option:id,text:"验收未通过：容量、数据正确性、权限或恢复目标不满足。返回缺失阶段返工，不能按分数抵消。"};return t.feedback
 }
 if(s.cash<o.cost||s.capacity<o.effort||s.energy<o.effort*10)throw Error("本周资源不足：请休整、短期周转或改用可负担方案。");
 decisionRecord(s,t,step,o);s.cash-=o.cost;s.capacity-=o.effort;s.energy-=o.effort*10;apply(s,p,o.effect||{});if(t.kind==="change"&&o.effect?.changeProof)t.changeProof={...t.changeProof,...o.effect.changeProof};if(t.kind==="arch-review"&&o.effect?.reviewProof)t.reviewProof={...t.reviewProof,...o.effect.reviewProof};if(t.kind==="risk-followup"&&o.effect?.riskProof)t.riskProof=clone(o.effect.riskProof);if(t.kind==="specialist"&&o.effect?.specialistProof)t.specialistProof={...t.specialistProof,...o.effect.specialistProof};if(o.staffAssisted){s.weekly.staffSupportUsed=true;t.staffUsed=o.staffAssisted}
 t.choices.push({step:t.index,option:id,cost:o.cost,effort:o.effort});t.feedback={ok:true,text:o.explanation+(p&&t.index===1?" 模拟复测：正确 "+p.quality.correct+"%，授权 "+p.quality.security+"%，恢复 "+p.quality.recovery+"%，容量 "+p.quality.capacity+"/"+p.load+"。":""),option:id,cost:o.cost,effort:o.effort};return t.feedback
}
function next(s,now=Date.now()){
 needOpen(s,now);const t=s.task;if(!t?.feedback)throw Error("先选择操作。");
 if(!t.feedback.ok){
  if(t.feedback.orderBlocked){archiveTrace(s,t,"独立评估/验证证据未满足，返回实际治理");s.task=null;return {done:false,reroute:true}}
  if(t.feedback.reroute){const p=project(s,t.projectId);p.stage=p.quality.capacity<p.load||p.quality.recovery!==100||!p.architecture.backup?"design":"delivery";p.deliveryProgress=Math.max(0,p.deliveryTarget-1);archiveTrace(s,t,"硬验收未满足，返回返工");s.task=null;return {done:false,reroute:true}}
  t.feedback=null;return {done:false}
 }
 if(t.index<t.steps.length-1){t.index++;t.feedback=null;return {done:false}}
 const p=project(s,t.projectId),o=t.outcome,w=s.calendar.week;let income=0,refund=0,signalResult="";
 if(p&&o==="discovery"){if(p.stage!=="discovery")throw Error("状态不匹配");p.stage="design";income=Math.round(p.contract*(p.paymentTerms?.prepayment??30)/100);p.depositPaid=income;gain(s,"management",8)}
 else if(p&&o==="design"){if(p.stage!=="design")throw Error("状态不匹配");p.stage="delivery";attitude(s,p.clientId,4,0,"架构方案及约束复测通过");gain(s,"professional",16)}
 else if(p&&o==="delivery"){if(p.stage!=="delivery")throw Error("状态不匹配");p.deliveryProgress++;if(p.deliveryProgress>=p.deliveryTarget)p.stage="acceptance";gain(s,"engineering",p.deliveryTarget===1?20:12)}
 else if(p&&o==="acceptance"){if(!hardPass(p)||p.stage!=="acceptance")throw Error("关键验收失败");p.stage="active";p.acceptedWeek=w;p.lastReviewWeek=w;p.lastGrowthWeek=w;p.receivable=p.contract-p.depositPaid;refund=p.guaranteeHeld||0;p.guaranteeHeld=0;p.guaranteeReleased=(p.guaranteeReleased||0)+refund;if(refund)log(s,p.name+"实际验收后退回履约保证金 ¥"+refund+"（非收入）");p.payment={dueWeek:w+Math.ceil(p.paymentTerms.days/7),warning:false,warningWeek:null,chased:false,checked:false,delayed:false,paid:false};attitude(s,p.clientId,3,5,"合同实际验收通过");s.reputation+=2;gain(s,"engineering",24);gain(s,"business",15);gain(s,"analysis",8)}
 else if(p&&o==="operations"){if(t.kind==="debt"){const d=p.debt.find(x=>x.id===t.debtTargetId&&!x.resolved);if(!d||!t.debtRepairSelected)throw Error("债务治理缺少已验证的修复记录");d.resolved=true;d.closed=w;if(p.debtIncident?.module===(d.module||"reporting"))p.debtIncident=null;}p.lastReviewWeek=w;p.reviewed.push(t.id);if(!t.delegated){gain(s,t.id==="contract"?"management":t.id==="handoff"?"relationship":"analysis",12);gain(s,"engineering",8)}}
 else if(p&&o==="risk-followup"){const r=p.architectureReviews?.find(x=>x.week===t.riskSourceWeek);if(!riskAvailable(s,p,r)||!riskProofPass(r,t.riskProof)||t.choices.length!==3||t.choices[1].option!==t.riskProof.decision||t.riskProof.decision==="defer"&&riskHistory(p,r.week).length)throw Error("风险决策证据未满足。");p.riskFollowups??=[];p.riskFollowups.push({week:w,proof:clone(t.riskProof),choices:clone(t.choices)});gain(s,"analysis",t.riskProof.trial?12:5);signalResult=Content.riskTrialSummary(t.riskProof)}
 else if(p&&o==="specialist-review"){if(!specialistReady(s,p)||!specialistProofPass(p,t.specialistProof)||t.choices.length!==3)throw Error("独立专项验证未满足。");p.specialistReviews??=[];p.specialistReviews.push({week:w,proof:clone(t.specialistProof),choices:clone(t.choices)});gain(s,"analysis",t.choices[1].option==="rebuild"||t.choices[1].option==="replay"?18:12);gain(s,"engineering",8);signalResult=t.specialistProof.source.type==="warehouse"?"专项模拟"+t.specialistProof.unique+"个唯一键、重复新增0、迟到"+t.specialistProof.lateApplied+"条；比例"+t.specialistProof.success+"/"+t.specialistProof.total+"，授权反例0。":"专项模拟积压"+t.specialistProof.backlog+"条全部核对，截止漏失/重复/丢弃0，授权反例0。"}
 else if(p&&o==="architecture-review"){if(!architectureReviewReady(s,p)||!reviewCurrentPass(p,t.reviewProof)||t.choices.length!==3)throw Error("独立架构评估证据未达到要求。");p.architectureReviews??=[];p.architectureReviews.push({week:w,proof:clone(t.reviewProof),choices:clone(t.choices)});gain(s,"analysis",t.reviewProof.mode==="scenario"?18:12);gain(s,"professional",8);signalResult=t.reviewProof.mode==="scenario"?"已记录敏感性对照："+t.reviewProof.comparison.metric+"，目标 "+t.reviewProof.comparison.target+" 对比现有 "+t.reviewProof.comparison.observed+"；"+(t.reviewProof.comparison.meets===null?"仅有原授权边界证据，需新矩阵试验。":t.reviewProof.comparison.meets?"支持该假设。":"需未来试验，不等于合同承诺。"):"已记录真实基线与五类关联视图；无生产变更。"}
 else if(o==="change-order"){const order=s.changeOrders.find(x=>x.id===t.changeId),base=order&&project(s,order.projectId);if(!order||order.status!=="accepted"||w>order.deadline||!hardPass(base)||!changeEvidencePass(base,order,t.changeProof)||t.choices.length!==3)throw Error("独立变更单验收未满足。");order.proof=clone(t.changeProof);order.status="verified";order.verifiedWeek=w;order.dueWeek=w+4;order.choices=clone(t.choices);attitude(s,order.clientId,2,3,"完成独立变更单验证");gain(s,"engineering",12);signalResult="模拟核对 "+order.proof.rows+" 条、唯一键 "+order.proof.unique+"、越权/写回0，独立变更单应收 ¥"+order.quote+"，预计第"+order.dueWeek+"周到账，原合同不变。"}
 else if(o==="market"){signalResult=resolveMarket(s,t,p,w)}
 else if(o==="staff-training"){const target=s.staffProfiles[t.staffTarget],who=s.people.find(x=>x.id===t.staffTarget);if(!target||!who||target.skills[t.staffSkill]!==t.staffLevel||t.choices.length!==3)throw Error("培养验收证据不完整。");target.skills[t.staffSkill]++;target.evidence.push({skill:t.staffSkill,week:w,choices:clone(t.choices)});attitude(s,who.id,2,3,"独立培养验收："+STAFF_SKILLS[t.staffSkill]);gain(s,"management",12);signalResult=who.name+" · "+STAFF_SKILLS[t.staffSkill]+" Lv."+target.skills[t.staffSkill]+"，可安排匹配协作。"}
 else if(o==="bid-proof"){const offer=s.offers.find(x=>x.id===t.offerId);if(!offer||offer.expires<w||offer.proof)throw Error("合同机会已失效或已验证。");offer.proof={week:w,task:t.id,choices:clone(t.choices)};attitude(s,offer.clientId,10,2,"实际完成合同前方案证据验证："+offer.name);gain(s,"analysis",12);gain(s,"professional",8)}
 else if(o.startsWith("people:")){const attr=o.split(":")[1];gain(s,attr,12);gain(s,"relationship",8);attitude(s,s.personIssue.personId,2,4,"完成沟通事项："+t.title);s.peopleHistory.push({...s.personIssue,resolved:true,week:w});s.personIssue=null}
 else if(o.startsWith("service:")){const [,attr,base]=o.split(":");income=Math.round(Number(base)*2.8)+Math.min(500,Math.floor(s.reputation*25));gain(s,attr,12);gain(s,"business",8)}
 else throw Error("无效验收类型");
 if(p)p.milestones.push({week:w,task:t.id,kind:t.kind,choices:clone(t.choices),wrong:t.mistakes,quality:clone(p.quality),...(t.delegated?{delegated:clone(t.delegated)}:{}),...(t.kind==="arch-review"?{reviewBaseline:{load:p.load,rpo:p.rpo,rto:p.rto}}:{})});
 s.cash+=income+refund;const receipt={title:t.title,summary:(o==="risk-followup"?"风险决定已归档，不等于风险消除。":"证据确认、处理与复测已通过。")+(income?"模拟到账 ¥"+income+"。":p&&o==="acceptance"?"应收尾款 ¥"+p.receivable+"，预计第"+p.payment.dueWeek+"周到账（可能延期）。":"")+(refund?" 退回履约保证金 ¥"+refund+"（非收入）。":"")+(signalResult?" "+signalResult:"")+(t.staffUsed?" "+contact(s,t.staffUsed).name+"协作实际节省1点产能、10精力。":""),income,...(refund?{cashRefund:refund}:{}),projectId:t.projectId,...(t.changeId?{changeId:t.changeId}:{})};
 if(t.optional){s.weekly.optional={task:t.id,choices:clone(t.choices),mistakes:t.mistakes,receipt,trace:clone(t.trace||[]),omitted:t.traceOmitted||0};s.weekly.income+=income}
 else{s.weekly.completed=true;s.weekly.income=income;s.weekly.taskId=t.id;s.weekly.projectId=t.projectId;s.weekly.mistakes=t.mistakes;s.weekly.choices=clone(t.choices);s.weekly.trace=clone(t.trace||[]);s.weekly.traceOmitted=t.traceOmitted||0;s.weekly.result=receipt}
 if(t.delegated){receipt.summary="由 "+t.delegated.personName+" 依第 "+t.delegated.sourceWeek+" 周已验收清单完成当前复测。无额外收入或个人成长奖励；需手动结周。";receipt.delegated=clone(t.delegated)}else gain(s,"relationship",Math.min(3,Math.max(0,3-t.mistakes)));s.task=null;titles(s);log(s,"第"+w+"周验收："+t.title+(income?"，实际模拟收入 ¥"+income:""));return {done:true,result:receipt}
}
function recover(s,now=Date.now()){
 prepareWeek(s,now);if(s.weekly.completed||s.weekly.recoveries>=1||s.energy>=50&&s.capacity>=2)throw Error("当前无需或已使用本周应急休整。");
 const before=resources(s);s.energy=Math.min(100,s.energy+45);s.capacity=Math.min(6,s.capacity+3);s.weekly.recoveries++;companyDecision(s,"应急休整","恢复精力和有限工作容量",before,"每周仅一次",unchanged(before,"不休整"));log(s,"本周应急休整，恢复精力和有限工作容量。")
}
function bridge(s,now=Date.now()){
 prepareWeek(s,now);const c=s.company;if(s.weekly.completed||s.weekly.bridged||s.cash>=2500||c.loan>=16000)throw Error("不符合有限的模拟周转条件。");
 const before=resources(s),amount=Math.min(4000,16000-c.loan);c.loan+=amount;s.cash+=amount;s.weekly.bridged=true;companyDecision(s,"资金周转","借款 "+amount+"元",before,"现金增加，负债同额增加，不是营业收入",unchanged(before,"暂不借款"));log(s,"模拟短期周转 ¥"+amount+"，形成待偿债务，不计经营收入。")
}
function defer(s,now=Date.now()){
 prepareWeek(s,now);if(s.weekly.completed||s.task?.kind==="service")throw Error("已完成任务或正在履行服务订单。");
 if(s.task?.kind==="market")log(s,"暂缓处置前兆："+s.marketSignal?.title+"；截止后果仍有效。");
 else if(s.task?.projectId){const p=project(s,s.task.projectId);s.trust=clamp(s.trust-2,0,100);p.delays=(p.delays||0)+1;attitude(s,p.clientId,0,-3,"主动延后项目："+p.name);log(s,p.name+"延期，已付成本不退；无验收回款。")}
 archiveTrace(s,s.task,"主动延期，已付成本不退");s.task=null;return startTask(s,"service",undefined,now)
}
function hire(s,now=Date.now()){
 prepareWeek(s,now);if(s.task||s.weekly.completed||s.people.length>=8||s.cash<15000||s.reputation<4||s.calendar.week<20)throw Error("尚不满足招聘预算、业绩或人数条件。");
 s.cash-=2600;s.company.monthlyOverhead+=4000;s.people.push({id:"hire-"+s.people.length,name:choose(s,NAMES)+choose(s,GIVEN),role:"项目工程师",trust:range(s,10,18)});initializeAttitude(s.people.at(-1));initializeStaff(s);log(s,"引入项目工程师，增加月固定成本并提升后续周容量。");
}
const TITLE_DEFS=[
 ["career-new","初入职场","完成毕业档并进入职业",(s)=>true],
 ["first-contract","首单验收者","至少1个实际项目验收",(s)=>s.projects.some(p=>p.acceptedWeek!==null)],
 ["steady-keeper","稳定运维交接者","至少1个项目达到生命周期并转稳定",(s)=>s.projects.some(p=>p.stableWeek!==null)],
 ["technical-debt","技术债治理者","实际关闭3项有记录技术债",(s)=>s.projects.flatMap(p=>p.debt).filter(d=>d.resolved).length>=3],
 ["team-coordinator","可靠协作者","完成3项不同类型团队沟通事项",(s)=>new Set(s.peopleHistory.filter(x=>x.resolved).map(x=>x.id)).size>=3],
 ["business-year","年度账簿整理者","真实结算12个月，无未付开支",(s)=>s.months.length>=12&&s.company.arrears===0],
 ["large-acceptance","多项目交付负责人","至少3个项目真实验收，至少1个大型项目",(s)=>s.projects.filter(p=>p.acceptedWeek!==null).length>=3&&s.projects.some(p=>p.scale==="large"&&p.acceptedWeek!==null)],
 ["resilience","可靠性实践者","至少3份恢复演练或切换验收记录",(s)=>s.projects.flatMap(p=>p.milestones).filter(m=>["backup","restore-failover"].includes(m.task)).length>=3],
 ["five-year","五年工程成长档案","职业260周全部完成",(s)=>s.history.length>=MAX_WEEKS],
 ["ten-year","十年架构成长档案","职业520周全部完成",(s)=>s.history.length>=EXTENDED_WEEKS],
 ["thirteen-year","十三年技术演进档案","职业676周全部完成",(s)=>s.history.length>=THIRD_WEEKS]
];
function titles(s){if(!s.titles)s.titles={unlocked:["career-new"],equipped:"career-new"};for(const [id,name,desc,check] of TITLE_DEFS)if(check(s)&&!s.titles.unlocked.includes(id)){s.titles.unlocked.push(id);log(s,"职业称号解锁："+name+"。")}const chosen=TITLE_DEFS.find(t=>t[0]===s.titles.equipped)||TITLE_DEFS[0];return{equipped:chosen[0],name:chosen[1],list:TITLE_DEFS.map(([id,name,desc])=>({id,name,desc,unlocked:s.titles.unlocked.includes(id)}))}}
function equip(s,id){const t=titles(s);if(!t.list.some(x=>x.id===id&&x.unlocked))throw Error("尚未通过相应证据解锁此称号。");s.titles.equipped=id;return titles(s)}
function updateRole(s){
 const a=s.projects.filter(p=>p.acceptedWeek!==null),w=s.calendar.week;
 const enough=(id,n)=>level(s.attributes[id]).level>=n;
 if(w>=312&&a.length>=10&&a.filter(p=>p.scale==="large").length>=3&&enough("engineering",6)&&enough("professional",6)&&enough("management",6)&&s.reputation>=20)s.role="高级系统架构师";
 else if(a.length>=3&&a.some(p=>p.scale==="large")&&w>=104&&enough("engineering",4)&&enough("professional",4)&&enough("management",4)&&s.reputation>=10)s.role="系统架构师";
 else if(a.length>=2&&w>=52&&enough("engineering",3)&&enough("management",3))s.role="技术负责人";
 else if(a.length>=1&&w>=8&&enough("engineering",2))s.role="系统工程师";
}
// Forecast only committed recurring costs and verified maintenance receipts.
function forecast(s){
 const projects=s.projects.filter(p=>["active","stable"].includes(p.stage)),maintenance=projects.filter(hardPass).reduce((n,p)=>n+p.retainer,0);
 const operation=projects.reduce((n,p)=>n+(p.stage==="active"?250:80),0),overhead=s.company.monthlyOverhead+operation,arrears=s.company.arrears;
 const available=Math.max(0,s.cash-arrears),runwayWeeks=overhead?Math.floor(available/overhead*52/12):null;
 const potentialReceivables=s.projects.filter(p=>pending(p)).reduce((n,p)=>n+Math.max(0,p.contract-p.depositPaid-p.finalPaid),0),receivables=s.projects.filter(p=>p.payment&&!p.payment.paid).map(p=>({id:p.id,name:p.name,amount:p.receivable,dueWeek:p.payment.dueWeek,risk:paymentRisk(p,s.calendar.week),warning:p.payment.warning,delayed:p.payment.delayed,chased:p.payment.chased})).sort((a,b)=>a.dueWeek-b.dueWeek);
 const changeReceivables=s.changeOrders.filter(o=>o.status==="verified").map(o=>({id:o.id,name:project(s,o.projectId).name,amount:o.quote,dueWeek:o.dueWeek,risk:changeRisk(s,o),warning:!!o.warning,delayed:!!o.delayed,chased:!!o.chased})).sort((a,b)=>a.dueWeek-b.dueWeek),changePotential=s.changeOrders.filter(o=>o.status==="accepted").reduce((n,o)=>n+o.quote,0);
 const nextLoan=Math.min(s.company.loan,Math.max(0,s.cash+maintenance-overhead-arrears-5000),1500);
 return {maintenance,overhead,arrears,runwayWeeks,potentialReceivables,changeReceivables,changePotential,guaranteesHeld:s.projects.reduce((n,p)=>n+(p.guaranteeHeld||0),0),receivables,projectedCash:s.cash+maintenance-overhead-arrears-nextLoan,net:maintenance-overhead-arrears-nextLoan,repayment:nextLoan,trend:s.history.length?Math.sign(s.cash-s.history.at(-1).cash):0,pastCash:s.history.slice(-12).map(h=>({week:h.week,cash:h.cash})),debtDue:s.projects.flatMap(p=>p.debt.filter(d=>!d.resolved&&d.due<=s.calendar.week).map(d=>({project:p.name,reason:d.reason,due:d.due}))),atRisk:s.projects.filter(p=>p.stage==="active"&&!hardPass(p)).map(p=>p.name)};
}
function closeWeek(s,now=Date.now()){
 const t=needOpen(s,now);if(!s.weekly?.completed||s.weekly.week!==t.week||s.task)throw Error("完成本周实际证据任务和复测后才能结算。");
 const w=t.week,month=monthAt(w),collections=settleReceivables(s,w).concat(settleChanges(s,w));let settled=null;
 for(const p of s.projects){
  if(p.debtIncident&&p.debtIncident.week<=w){s.trust=clamp(s.trust-1,0,100);attitude(s,p.clientId,0,-1,"非关键技术债告警尚未关闭："+p.name)}const age=w-p.startedWeek+1;if(pending(p)&&age>12&&age%4===0){s.trust=clamp(s.trust-2,0,100);attitude(s,p.clientId,0,-2,"项目交付延期："+p.name);log(s,p.name+"交付时间延误，客户信任下降；尚未验收故无尾款。")}
  if(p.stage==="active"&&p.debt.some(d=>!d.resolved&&w-d.due>=4&&(w-d.due)%4===0)){s.trust=clamp(s.trust-1,0,100);log(s,p.name+"到期技术债仍未治理，维护信任下降。")}
  if(p.stage==="active"&&w-p.startedWeek+1>=p.life&&!p.debt.some(d=>!d.resolved)&&hardPass(p)){p.stage="stable";p.stableWeek=w;p.lastReviewWeek=w;log(s,p.name+"达到"+p.life+"周生命周期，移交稳定运维，减少重复干预。");gain(s,"management",15)}
 }
 if(w===careerLimit(s)||monthAt(w+1)!==month){
  const income=s.projects.filter(p=>["active","stable"].includes(p.stage)&&hardPass(p)).reduce((a,p)=>a+p.retainer,0),operation=s.projects.filter(p=>p.stage==="active").length*250+s.projects.filter(p=>p.stage==="stable").length*80,overhead=s.company.monthlyOverhead+operation;
  const before=s.cash,prior=s.company.arrears; s.cash+=income;const due=overhead+prior;const paid=Math.min(s.cash,due);s.cash-=paid;s.company.arrears=due-paid;
  const repay=Math.min(s.company.loan,Math.max(0,s.cash-5000),1500);s.cash-=repay;s.company.loan-=repay;if(s.company.arrears>0)s.trust=clamp(s.trust-3,0,100);
  settled={month,week:w,before,serviceIncome:income,collections:s.history.filter(h=>monthAt(h.week)===month).flatMap(h=>h.collections||[]).concat(collections).reduce((a,c)=>a+c.amount,0),overhead,paid,arrears:s.company.arrears,loanRepayment:repay,after:s.cash};s.months.push(settled);log(s,"第"+month+"个月结算：维护收入 ¥"+income+"，支付 ¥"+paid+"，期末现金 ¥"+s.cash+"。");
 }
 s.history.push({week:w,task:s.weekly.taskId,projectId:s.weekly.projectId,choices:clone(s.weekly.choices),trace:clone(s.weekly.trace||[]),traceOmitted:s.weekly.traceOmitted||0,companyTrace:clone(s.weekly.companyTrace||[]),companyTraceOmitted:s.weekly.companyTraceOmitted||0,nextMode:s.weekly.nextMode||"normal",workStrain:s.workStrain||0,...(s.weekly.capacityBorrowed?{capacityBorrowed:s.weekly.capacityBorrowed}:{}),...(s.capacityDebtRepaid?{capacityDebtRepaid:s.capacityDebtRepaid}:{}),fatigueIncident:!!s.weekly.fatigueIncident,abandoned:clone(s.weekly.abandoned||[]),abandonedOmitted:s.weekly.abandonedOmitted||0,mistakes:s.weekly.mistakes,receipt:clone(s.weekly.result),optional:s.weekly.optional?clone(s.weekly.optional):null,cash:s.cash,trust:s.trust,role:s.role,settled,collections});gain(s,"management",6);updateRole(s);s.capacity=0;s.weekClosed=true;
 if(w%52===0){const annual={year:2014+Math.floor((w-1)/52),week:w,cash:s.cash,loan:s.company.loan,arrears:s.company.arrears,accepted:s.projects.filter(p=>p.acceptedWeek!==null).length,stable:s.projects.filter(p=>p.stableWeek!==null).length,openDebt:s.projects.flatMap(p=>p.debt).filter(d=>!d.resolved).length,role:s.role,trust:s.trust,reputation:s.reputation,attributes:attributes(s),tasks:s.history.slice(-52).length,receipts:s.history.slice(-52).reduce((a,h)=>a+(h.receipt?.income||0)+(h.optional?.receipt?.income||0)+(h.collections||[]).reduce((n,c)=>n+c.amount,0),0)};s.yearReports.push(annual);log(s,annual.year+"年度复盘：实际任务 "+annual.tasks+"周，累计验收 "+annual.accepted+"个，稳定 "+annual.stable+"个；现金 ¥"+annual.cash+"。")}
 if(settled&&s.months.length>=3&&s.months.slice(-3).every(m=>m.arrears>0)&&s.company.arrears>=s.company.monthlyOverhead*2&&s.cash===0){s.failure={kind:"cash",week:w,arrears:s.company.arrears,reason:"连续三个月存在未付成本，当前欠款达到两个月固定开支且现金耗尽"};log(s,"经营失败，进入决策复盘："+s.failure.reason)}
 if(w===careerLimit(s)){s.finished=true;log(s,w===MAX_WEEKS?"2014—2019前五年体验已完成。可选择开启下一阶段，继续原公司与项目。":w===EXTENDED_WEEKS?"2019—2024第二个五年阶段完成，可继续原公司第三阶段。":"2024—2026第三阶段完成，保留完整职业历史，后续章节不是终点。")}
 titles(s);return {closed:true,finished:s.finished,settled}
}
function continueCareer(s,now=Date.now()){
 const prior=careerLimit(s),next=prior===MAX_WEEKS?EXTENDED_WEEKS:prior===EXTENDED_WEEKS?THIRD_WEEKS:null;
 if(!next||s.failure||!s.finished||!s.weekClosed||s.calendar.week!==prior||s.history.length!==prior||s.yearReports.length!==prior/52||s.months.length!==prior/52*12||!validate(s))throw Error("须真实完成当前阶段职业篇才能延续。");
 // Observe real date under prior cap before widening; reuse existing quota exactly once.
 observe(s,now);s.limitWeeks=next;const evidence={completedWeeks:prior,openedOnDay:s.calendar.maxDay};if(prior===MAX_WEEKS)s.continuation=evidence;else s.thirdContinuation={...evidence,boundaryMonth:120,boundaryYear:2023,boundaryCash:s.history[519].cash};s.finished=false;s.calendar.dayMonthEnd=monthEnd(monthAt(Math.min(careerLimit(s),s.calendar.dayStartWeek)),careerLimit(s));titles(s);log(s,"选择继续原公司第"+(prior===MAX_WEEKS?"二":"三")+"阶段：历史、资产、项目、能力与实际时间配额全部保留。");return time(s,now)
}
function advanceWeek(s,now=Date.now()){
 if(s.failure)throw Error("公司已进入经营失败复盘。");if(s.finished)throw Error("本阶段职业篇已完成，请查看职业盘点。");const t=observe(s,now);
 if(!s.weekClosed)return closeWeek(s,now);
 if(!t.available)throw Error("本日职业月已完成，下一游戏月北京时间零点解锁。");const mode=s.weekly?.nextMode||"normal",plan=WORK_MODES[mode]||WORK_MODES.normal;
 s.workStrain=Math.max(0,Math.min(6,(s.workStrain||0)+(mode==="overtime"?1:mode==="rest"?-2:-1)));
 const borrowed=s.weekly?.capacityBorrowed||0;s.capacityDebtRepaid=borrowed;s.calendar.week++;s.weekClosed=false;s.weekly=null;s.energy=Math.min(100,s.energy+plan.recovery);s.capacity=Math.max(2,Math.min(10,6+Math.max(0,s.people.length-3)+plan.capacity)-borrowed);s.workMode=mode;return {week:s.calendar.week,closed:false}
}
function restore(raw){try{const s=typeof raw==="string"?JSON.parse(raw):clone(raw);if(s?.version===VERSION&&s.company){s.company.loan??=0;s.company.arrears??=0;if(s.calendar?.dayMonthEnd===undefined){s.calendar.dayStartWeek=s.calendar.week+(s.weekClosed?1:0);s.calendar.dayMonthEnd=monthEnd(monthAt(Math.min(careerLimit(s),s.calendar.dayStartWeek)),careerLimit(s));delete s.calendar.dailyLimit}s.titles??={unlocked:["career-new"],equipped:"career-new"};s.weekly??=null;s.personIssue??=null;s.peopleHistory??=[];s.marketSignal??=null;s.marketHistory??=[];s.lastMarketWeek??=0;if(s.changeOrders===undefined)s.changeOrders=[];s.yearReports??=[];for(const o of s.offers||[]){o.paymentTerms??=paymentTerms(s,o.id);o.kind??=PROJECTS.find(t=>t.id===o.template)?.kind}for(const p of s.people||[])initializeAttitude(p);if(s.staffProfiles===undefined)initializeStaff(s);if(s.customers===undefined){const original=s.people.find(p=>p.id==="client");if(original)original.legacyAggregate=true}s.customers??=[];for(const p of s.customers)initializeAttitude(p);for(const p of s.projects||[]){p.kind??=PROJECTS.find(t=>t.id===p.template)?.kind;p.paymentTerms??=paymentTerms(s,p.id);p.payment??=null;p.receivable??=0;p.reviewed??=[];p.clientLabel??="虚构校方";linkCustomer(s,p);p.rpo??=p.scale==="large"?4:24;p.rto??=p.scale==="large"?60:120;p.quality.rpoHours??=null;p.quality.rtoMinutes??=null;p.deliveryTarget??=1;p.deliveryProgress??=p.stage==="acceptance"||p.stage==="active"||p.stage==="stable"?p.deliveryTarget:0;p.lastReviewWeek??=0;p.lastGrowthWeek??=0;p.depositPaid??=0;p.finalPaid??=0;p.guaranteeHeld??=0;p.guaranteeReleased??=0;for(const d of p.debt||[]){d.module??="reporting";d.points??=20}}for(const o of s.offers||[])linkCustomer(s,o);if(s.task?.kind==="debt"&&!s.task.debtTargetId){const p=s.projects.find(p=>p.id===s.task.projectId);if(!p)return null;const selected=s.task.index>=2||s.task.index===1&&s.task.feedback?.ok;const premature=selected&&p.debt.find(d=>d.resolved&&d.closed===s.task.week);const d=premature||debtTarget(p);if(d){if(premature){d.resolved=false;delete d.closed}s.task.debtTargetId=d.id;if(selected)s.task.debtRepairSelected=true}else return null}}return validate(s)?s:null}catch(_){return null}}
function attributes(s){return ATTRS.map(([id,name])=>({id,name,...level(s.attributes[id])}))}
return {riskTrialSummary:Content.riskTrialSummary,changePlan,acceptChange,declineChange,chaseChange,STAFF_SKILLS,staffPlan,assignStaff,trainingTask,VERSION,MAX_WEEKS,EXTENDED_WEEKS,THIRD_WEEKS,careerLimit,continueCareer,DAY,COMPANY_TYPES,PROJECTS,projectEligibility,stableDelegation,engineeringMistakes,contacts,offerConditions,forecast,debtHeat,paymentRisk,chasePayment,create,restore,validate,time,observe,attributes,day,prepareWeek,availableTasks,acceptOffer,declineOffer,startTask,startOptional,answer,next,recover,bridge,defer,hire,closeWeek,advanceWeek,hardPass,reviewPass,domainPass,domainSummary:Content.domainSummary,monthAt,monthEnd,WORK_MODES,workPlan,workRisk,borrowPlan,borrowCapacity,titles,equip};
});
