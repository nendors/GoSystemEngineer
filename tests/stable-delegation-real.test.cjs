const fs=require("node:fs"),assert=require("node:assert/strict"),K=require("../assets/career");
const f=process.env.GSE_REAL_CAREER_SNAPSHOT;if(!f)throw Error("provide actual pre-520 career archive");
const source=JSON.parse(fs.readFileSync(f)),old=source.state.career,s=K.restore(old);assert.ok(K.validate(s)&&s.weekClosed&&!s.finished);
const initial=K.monthAt(s.calendar.week),now0=s.calendar.maxDay*K.DAY-8*3600000,clock=w=>now0+Math.max(0,K.monthAt(w)-initial)*K.DAY;
const id=s.projects.find(p=>p.stage==="stable"&&K.hardPass(p)&&!p.debt.some(d=>!d.resolved))?.id;assert.ok(id);
let prior=0,delegated=false;
for(let i=old.calendar.week+1;i<=Math.min(old.calendar.week+140,676);i++){
 if(s.finished)K.continueCareer(s,clock(i));K.advanceWeek(s,clock(i));assert.equal(s.calendar.week,i);
 const tasks=K.availableTasks(s,clock(i)),candidate=tasks.find(x=>x.kind==="stable"&&x.projectId===id);
 if(candidate){const before=JSON.stringify(s),plan=K.stableDelegation(s,id,clock(i));assert.equal(JSON.stringify(s),before,"dry run is read-only");if(plan.ok){const attrs=JSON.stringify(s.attributes),cash=s.cash,hist=s.history.length;assert.ok(prior>=1);const done=K.stableDelegation(s,id,clock(i),true);assert.ok(done.ok);assert.equal(s.history.length,hist);assert.equal(s.weekClosed,false);assert.equal(s.weekly.income,0);assert.equal(s.cash,cash-done.cost);assert.equal(JSON.stringify(s.attributes),attrs);assert.ok(s.weekly.result.delegated&&K.validate(s));assert.equal(K.stableDelegation(s,id,clock(i)).ok,false);console.log("PASS delegation actual prior verification",JSON.stringify({i,id,prior,cost:done.cost,effort:done.effort,sourceWeek:done.sourceWeek,person:done.personId}));delegated=true;break}
  K.startTask(s,"stable",id,clock(i));prior++;
 }else{
  const p=tasks.find(x=>x.kind==="debt"&&x.priority>=5)||tasks.find(x=>x.kind==="capacity"&&x.priority>=4)||tasks.find(x=>x.kind==="project")||tasks.at(-1);K.startTask(s,p.kind,p.projectId,clock(i));
 }
 while(s.task){const t=s.task,o=t.steps[t.index].options.filter(o=>o.ok&&o.cost<=s.cash&&o.effort<=s.capacity&&o.effort*10<=s.energy).sort((a,b)=>a.cost-b.cost)[0];if(!o){K.recover(s,clock(i));continue;}assert.ok(K.answer(s,o.id,clock(i)).ok);K.next(s,clock(i))}
 K.closeWeek(s,clock(i));assert.equal(s.company.arrears,0)
}
assert.ok(delegated,"no stable delegation reached");
