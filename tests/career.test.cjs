const assert=require("node:assert/strict"),C=require("../assets/content"),E=require("../assets/engine"),Cal=require("../assets/calendar"),K=require("../assets/career");
const start=Date.parse("2026-12-23T16:00:00Z"),clock=w=>start+Math.floor((w-1)/Cal.DAILY)*Cal.DAY;
let s=E.create(C,"career-real-graduate","毕业测试",start);
function clear(){if(s.event)E.chooseEvent(s,C,"skip")}
function ready(){clear();while(s.actions<1||s.energy<15){E.act(s,C,s.actions<1?"remedial":"rest");clear()}}
for(let w=1;w<=208;w++){
 const rule=C.weeks.find(r=>r.week===w),stage=rule.stage||"full";
 for(const id of rule.required){
  const c=C.courses.find(c=>c.id===id),p=s.courseStates[id];
  if(stage==="learn"){ready();E.learn(s,C,id);clear();continue}
  if(p.theory===null){ready();E.startExam(s,C,id);for(const qid of s.active.questionIds){const q=c.exam.find(q=>q.id===qid);E.answerExam(s,C,q.correct);E.advanceExam(s,C)}E.dismissResult(s,C);clear()}
  if(stage==="theory")continue;
  if(p.practical===null){ready();E.startPractice(s,C,id);for(const st of c.practice.steps){E.answerPractice(s,C,st.correct);E.advancePractice(s,C)}E.dismissResult(s,C);clear()}
 }
 if(rule.caseId&&!s.caseResults[rule.caseId]?.passed){ready();E.startCase(s,C);E.answerCase(s,C,C.cases[rule.caseId].correct);E.nextCase(s,C);clear()}
 E.advanceWeek(s,C,clock(w));if(w<208)E.advanceWeek(s,C,clock(w+1));
}
assert.equal(s.finished,true);assert.equal(s.graduation.year,2014);assert.equal(s.graduation.terms.length,8);
const g=s.graduation,original=JSON.stringify(g),a=K.create(g,{now:clock(208),firstDay:s.calendar.startDay+4}),b=K.create(g,{now:clock(208),firstDay:s.calendar.startDay+4});
assert.deepEqual(a,b);assert.equal(JSON.stringify(g),original);
assert.equal(a.projects[0].architecture.deployment,"single");assert.equal(a.projects[0].architecture.nodes,1);assert.equal(a.projects[0].architecture.app,"monolith");assert.equal(a.projects[0].architecture.database,"relational");assert.equal(a.projects[0].year,2014);assert.equal(a.projects[0].life,104);assert.equal(a.projects[0].stage,"discovery");assert.equal(a.history.length,0);assert.equal(a.months.length,0);
assert.equal(a.cash,K.COMPANY_TYPES.find(t=>t.id===a.company.id).cash+Math.min(5000,Math.max(0,Math.floor(g.cash)))-a.projects[0].startCost);
for(const attr of K.attributes(a))assert.equal(attr.xp,g.attributes.find(x=>x.id===attr.id).xp,attr.name);
assert.equal(K.time(a,clock(208)).currentUnlocked,false);assert.equal(K.observe(a,start+4*Cal.DAY).currentUnlocked,true);assert.equal(K.time(a,clock(208)).rollback,true);assert.equal(K.time(a,clock(208)).currentUnlocked,true);assert.equal(K.time(a,start+15*Cal.DAY).unlocked,5);
assert.deepEqual(K.restore(JSON.stringify(a)),a);assert.equal(K.restore({...a,cash:-20}),null);assert.throws(()=>K.create({...g,terms:g.terms.slice(0,7)}));
const variants=new Set(),first=new Set();for(let i=0;i<100;i++){const x=K.create(g,{now:clock(209),seed:"career-"+i});variants.add(x.company.id);first.add(x.projects[0].template);assert.ok(x.cash>0);assert.equal(x.projects[0].startedWeek,1);assert.equal(K.validate(x),true)}
assert.equal(variants.size,3);assert.equal(first.size,3);
console.log("PASS: actual 208-week graduation, immutable evidence inheritance, 3 seeded company types/3 first projects, single-server starting architecture, UTC+8 day unlock + rollback, validated state restore. Career opening verified.");
// Play all 260 career weeks with actual task choices; wrong attempts, real
// costs, all evidence gates, offers, role, month accounting and maturity.
const seeds=process.env.GSE_MARKET_SEED?[process.env.GSE_MARKET_SEED]:["career-full-1","career-full-2","career-full-3","career-full-4","career-full-5","career-full-6"];const adapt=process.env.GSE_MARKET_STRATEGY!=="naive";
const reports=[],failures=[];
const workDay=w=>start+(3+K.monthAt(w))*Cal.DAY;
function solve(x,now,{alternate=false,wrong=false}={}){
 const t=x.task;assert.ok(t&&t.steps.length===3);
 for(let i=0;i<3;i++){
  let st=x.task.steps[i];assert.equal(x.task.index,i);assert.ok(st.options.some(o=>o.ok));assert.ok(st.options.some(o=>!o.ok));
  if(wrong&&i===0){const w=st.options.find(o=>!o.ok),cash=x.cash,cap=x.capacity;
   assert.equal(K.answer(x,w.id,now).ok,false);assert.equal(x.cash,cash);assert.equal(x.capacity,cap);assert.equal(K.next(x,now).done,false);assert.equal(x.task.index,i);assert.equal(x.task.feedback,null)}
  let opts=st.options.filter(o=>o.ok&&o.cost<=x.cash&&o.effort<=x.capacity&&o.effort*10<=x.energy);
  if(!opts.length&&x.cash<2500&&x.company.loan<16000&&!x.weekly.bridged){K.bridge(x,now);opts=st.options.filter(o=>o.ok&&o.cost<=x.cash&&o.effort<=x.capacity&&o.effort*10<=x.energy)}
  if(!opts.length&&(x.energy<50||x.capacity<2)&&!x.weekly.recoveries){K.recover(x,now);opts=st.options.filter(o=>o.ok&&o.cost<=x.cash&&o.effort<=x.capacity&&o.effort*10<=x.energy)}
  assert.ok(opts.length,t.id+" no affordable options "+JSON.stringify({week:x.calendar.week,cash:x.cash,energy:x.energy,capacity:x.capacity,st}));
  opts.sort((a,b)=>a.cost-b.cost);
  const o=alternate?opts.at(-1):opts[0],before=x.cash;const result=K.answer(x,o.id,now);assert.equal(result.ok,true,t.id+" "+result.text);assert.equal(x.cash,before-o.cost);
  assert.throws(()=>K.answer(x,o.id,now));assert.deepEqual(K.restore(JSON.stringify(x)),x);const done=K.next(x,now);assert.equal(done.done,i===2);
 }
 assert.ok(x.weekly.completed);assert.equal(x.task,null);assert.throws(()=>K.startTask(x,"service",undefined,now));
}
for(const seed of seeds){
 let x=K.create(g,{now:workDay(1),firstDay:s.calendar.startDay+4,seed});
 for(let w=1;w<=260;w++){
  const now=workDay(w);assert.equal(x.calendar.week,w);assert.equal(x.finished,false);assert.throws(()=>K.closeWeek(x,now));
  K.prepareWeek(x,now);let costs=x.projects.filter(p=>["discovery","design","delivery","acceptance"].includes(p.stage)).length;
  const offer=x.offers[0];if(offer&&costs<1&&!K.offerConditions(x,offer).proofRequired&&x.cash>K.offerConditions(x,offer,adapt&&x.cash<45000?"advance":"standard").startCost+(adapt?6000:16000)&&w<220&&(adapt||w%12===5))K.acceptOffer(x,offer.id,now,adapt&&x.cash<45000?"advance":"standard");
  if(w===50&&x.cash>(adapt?100000:25000)&&x.reputation>=4)K.hire(x,now);
  let tasks=K.availableTasks(x,now);let pick=tasks[0];
  // In low cash conditions choose a validated service order rather than skip work;
  // operational/contract tasks otherwise take precedence over routine maintenance.
  if(x.cash<3500||pick.priority<=2&&w%3===0)pick=tasks.at(-1);
  if(adapt&&x.cash>8000&&x.marketSignal&&x.marketSignal.expires<=w+1&&tasks.some(t=>t.kind==="market"))pick=tasks.find(t=>t.kind==="market");
  else if(w%2===1&&tasks.some(x=>x.kind==="people")&&pick.priority<=3)pick=tasks.find(x=>x.kind==="people");
  K.startTask(x,pick.kind,pick.projectId,now);solve(x,now,{alternate:w%5===0,wrong:w%7===0});
  if((adapt||w%9===0)&&x.capacity>=3&&x.energy>=30){const primary=x.weekly.taskId;K.startOptional(x,now);solve(x,now,{alternate:false});assert.equal(x.weekly.taskId,primary);assert.ok(x.weekly.optional?.receipt.income>0);assert.throws(()=>K.startOptional(x,now))}
  K.closeWeek(x,now);if(x.failure){failures.push({seed,week:w,arrears:x.company.arrears});console.log("MARKET_FAILURE",seed,w,x.company.arrears,x.marketHistory.filter(m=>!m.resolved).length);break}assert.equal(x.weekClosed,true);assert.equal(x.history.length,w);assert.equal(x.history.at(-1).choices.length,3);assert.throws(()=>K.closeWeek(x,now));
  assert.ok(Number.isFinite(x.cash)&&x.cash>=0);assert.deepEqual(K.restore(JSON.stringify(x)),x);
  if(w<260){if(w===K.monthEnd(K.monthAt(w))){assert.equal(K.time(x,now).remaining,0);assert.throws(()=>K.advanceWeek(x,now))}K.advanceWeek(x,workDay(w+1));assert.equal(x.weekClosed,false)}
 }
 if(x.failure)continue;assert.equal(x.finished,true);assert.equal(x.months.length,60);assert.equal(x.yearReports.length,5);assert.ok(x.yearReports.every((y,i)=>y.year===2014+i&&y.tasks===52));const titles=K.titles(x);assert.ok(titles.list.find(t=>t.id==="five-year").unlocked);assert.ok(titles.list.find(t=>t.id==="first-contract").unlocked);assert.equal(K.equip(x,"five-year").equipped,"five-year");assert.throws(()=>K.equip(x,"fake-title"));assert.equal(x.history.length,260);assert.equal(new Set(x.history.map(h=>h.week)).size,260);
 assert.equal(x.projects[0].architecture.app,"monolith");assert.equal(x.projects[0].depositPaid+x.projects[0].finalPaid,x.projects[0].contract);
 assert.ok(x.projects.some(p=>p.stage==="stable"&&p.stableWeek-p.startedWeek+1>=p.life));assert.ok(x.projects.every(p=>p.acceptedWeek===null||p.milestones.some(m=>m.task==="acceptance")));
 assert.ok(x.projects.every(p=>p.year<=2014+Math.floor((p.startedWeek-1)/52)));assert.ok(x.projects.flatMap(p=>p.debt).every(d=>d.created<=104?d.due> d.created&&d.due%52===1||d.due===105:d.due<=Math.ceil(d.created/52)*52));
 assert.ok(x.history.some(h=>h.mistakes>0));assert.ok(x.history.some(h=>h.optional));assert.ok(x.peopleHistory.some(h=>h.resolved));assert.ok(x.projects.some(p=>p.reviewed.length>0));assert.equal(K.time(x,workDay(260)).year,2018);
 const snapshot={...s,career:x,careerActive:true},bytes=Buffer.byteLength(JSON.stringify(snapshot),"utf8");assert.ok(bytes<=1048576,seed+" cloud snapshot "+bytes);assert.ok(require("../assets/pin-cloud-save").goodState(snapshot));
 for(let i=1;i<x.marketHistory.length;i++)assert.ok(x.marketHistory[i].opened-x.marketHistory[i-1].opened>=8);
 for(const [i,m] of x.marketHistory.entries()){const earlier=x.marketHistory.slice(0,i).filter(n=>n.type===m.type&&(m.type==="team"?n.personId===m.personId:n.projectId===m.projectId)).at(-1);if(earlier)assert.ok(m.opened-earlier.opened>=(m.type==="team"?12:20));}
 reports.push({seed,marketSignals:x.marketHistory.length,marketResolved:x.marketHistory.filter(m=>m.resolved).length,bytes,projects:x.projects.length,accepted:x.projects.filter(p=>p.acceptedWeek!==null).length,stable:x.projects.filter(p=>p.stage==="stable").length,months:x.months.length,cash:x.cash,arrears:x.company.arrears,role:x.role,distinct:new Set(x.history.map(h=>h.task)).size,people:x.peopleHistory.filter(p=>p.resolved).length,optional:x.history.filter(h=>h.optional).length});
}
if(adapt){assert.equal(reports.length,seeds.length,"every response strategy must complete");assert.ok(reports.every(r=>r.marketResolved>0&&r.arrears===0));}
else if(seeds.length===6){assert.equal(failures.length,3,"naive path is intentionally tested, not reported as success");assert.ok(failures.every(f=>f.arrears>0));}
console.log("ACTUAL: completed",reports.length,"of",seeds.length,"260-week seeded paths with 60 monthly settlements each.");
console.log(JSON.stringify(reports,null,2));

// Hard acceptance and cash-short recovery have their own targeted checks.
let blocked=K.create(g,{now:workDay(1),firstDay:s.calendar.startDay+4,seed:"hard-gate"});
for(let w=1;w<=3;w++){const now=workDay(w);const pick=K.availableTasks(blocked,now)[0];K.startTask(blocked,pick.kind,pick.projectId,now);solve(blocked,now);K.closeWeek(blocked,now);K.advanceWeek(blocked,workDay(w+1))}
const checkNow=workDay(4),p0=blocked.projects[0],before=blocked.cash;K.startTask(blocked,"project",p0.id,checkNow);
for(let i=0;i<2;i++){const o=blocked.task.steps[i].options.find(o=>o.ok);K.answer(blocked,o.id,checkNow);K.next(blocked,checkNow)}
p0.quality.correct=99;assert.equal(K.hardPass(p0),false);assert.equal(K.answer(blocked,"verify",checkNow).ok,false);assert.equal(K.next(blocked,checkNow).reroute,true);assert.equal(p0.stage,"delivery");assert.equal(p0.finalPaid,0);assert.ok(blocked.cash<before);assert.equal(blocked.weekly.completed,false);assert.throws(()=>K.closeWeek(blocked,checkNow));
K.startTask(blocked,"project",p0.id,checkNow);solve(blocked,checkNow);K.closeWeek(blocked,checkNow);assert.equal(p0.stage,"acceptance");
let broke=K.create(g,{now:workDay(1),firstDay:s.calendar.startDay+4,seed:"cash-recover"});broke.cash=0;
K.prepareWeek(broke,workDay(1));K.bridge(broke,workDay(1));assert.equal(broke.cash,4000);assert.equal(broke.company.loan,4000);assert.throws(()=>K.bridge(broke,workDay(1)));K.startTask(broke,"service",undefined,workDay(1));solve(broke,workDay(1));assert.ok(broke.cash>4000);assert.throws(()=>K.startTask(broke,"service",undefined,workDay(1)));
console.log("PASS: independent hard gate rejects bad data and no tail payment, rework persists, limited cash bridge and single weekly payment.");

const monthly=K.create(g,{now:workDay(1),firstDay:K.day(workDay(1))});assert.equal(K.time(monthly,workDay(1)).remaining,5);monthly.calendar.week=5;monthly.weekClosed=true;assert.equal(K.time(monthly,workDay(1)).available,0);K.observe(monthly,workDay(1)+Cal.DAY);assert.equal(K.time(monthly,workDay(1)).available,4);assert.equal(K.time(monthly,workDay(1)).unlocked,9);console.log("PASS: career first month five weeks, next calendar month four weeks; clock rollback and offline gap do not accumulate.");
