const assert=require("node:assert/strict"),C=require("../assets/content"),E=require("../assets/engine"),Cal=require("../assets/calendar"),K=require("../assets/career");
const start=Date.parse("2026-12-23T16:00:00Z"),clock=w=>start+(w-1)*Cal.DAY;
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
const g=s.graduation,original=JSON.stringify(g),a=K.create(g,{now:clock(208),firstDay:s.calendar.startDay+208}),b=K.create(g,{now:clock(208),firstDay:s.calendar.startDay+208});
assert.deepEqual(a,b);assert.equal(JSON.stringify(g),original);
assert.equal(a.projects[0].architecture.deployment,"single");assert.equal(a.projects[0].architecture.nodes,1);assert.equal(a.projects[0].architecture.app,"monolith");assert.equal(a.projects[0].architecture.database,"relational");assert.equal(a.projects[0].year,2014);assert.equal(a.projects[0].life,104);assert.equal(a.projects[0].stage,"discovery");assert.equal(a.history.length,0);assert.equal(a.months.length,0);
assert.equal(a.cash,K.COMPANY_TYPES.find(t=>t.id===a.company.id).cash+Math.min(5000,Math.max(0,Math.floor(g.cash)))-a.projects[0].startCost);
for(const attr of K.attributes(a))assert.equal(attr.xp,g.attributes.find(x=>x.id===attr.id).xp,attr.name);
assert.equal(K.time(a,clock(208)).currentUnlocked,false);assert.equal(K.observe(a,clock(209)).currentUnlocked,true);assert.equal(K.time(a,clock(208)).rollback,true);assert.equal(K.time(a,clock(208)).currentUnlocked,true);assert.equal(K.time(a,clock(220)).unlocked,12);
assert.deepEqual(K.restore(JSON.stringify(a)),a);assert.equal(K.restore({...a,cash:-20}),null);assert.throws(()=>K.create({...g,terms:g.terms.slice(0,7)}));
const variants=new Set(),first=new Set();for(let i=0;i<100;i++){const x=K.create(g,{now:clock(209),seed:"career-"+i});variants.add(x.company.id);first.add(x.projects[0].template);assert.ok(x.cash>0);assert.equal(x.projects[0].startedWeek,1);assert.equal(K.validate(x),true)}
assert.equal(variants.size,3);assert.equal(first.size,3);
console.log("PASS: actual 208-week graduation, immutable evidence inheritance, 3 seeded company types/3 first projects, single-server starting architecture, UTC+8 day unlock + rollback, validated state restore. Career decisions not yet implemented.");
