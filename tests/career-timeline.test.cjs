const assert=require("node:assert/strict"),K=require("../assets/career"),g=require("./fixtures/graduation.cjs")().graduation;
const day=Date.parse("2026-12-24T06:00:00Z"),now=w=>day+(K.monthAt(w)-1)*K.DAY;
const s=K.create(g,{now:day,seed:"decision-trace"});
for(let w=1;w<=4;w++){const n=now(w),pick=K.availableTasks(s,n)[0];K.startTask(s,pick.kind,pick.projectId,n);const t=s.task;
 if(w===1){const wrong=t.steps[0].options.find(o=>!o.ok);for(let i=0;i<14;i++){K.answer(s,wrong.id,n);K.next(s,n)}assert.equal(t.trace.length,8);assert.equal(t.traceOmitted,6)}
 for(let j=0;j<3;j++){const o=t.steps[j].options.filter(x=>x.ok&&x.cost<=s.cash&&x.effort<=s.capacity&&x.effort*10<=s.energy).sort((a,b)=>a.cost-b.cost)[0];const before=[s.cash,s.capacity,s.energy];K.answer(s,o.id,n);const r=t.trace.at(-1);assert.deepEqual(r.before,before);assert.equal(r.cost,o.cost);assert.equal(s.cash,before[0]-o.cost);if(r.alt){const alternative=t.steps[j].options.find(x=>x.text===r.alt.text);assert.ok(alternative.ok);assert.equal(r.alt.cash,before[0]-alternative.cost)}K.next(s,n)}
 K.closeWeek(s,n);assert.ok(s.history.at(-1).trace.length>=3);assert.deepEqual(K.restore(s),s);if(w<4)K.advanceWeek(s,now(w+1))}
const fail=K.create(g,{now:day,seed:"stress-only"});fail.company.monthlyOverhead=100000;
for(let w=1;w<=20&&!fail.failure;w++){const n=now(w),pick=K.availableTasks(fail,n).at(-1);K.startTask(fail,pick.kind,pick.projectId,n);while(fail.task){const t=fail.task,o=t.steps[t.index].options.filter(x=>x.ok&&x.cost<=fail.cash&&x.effort<=fail.capacity&&x.effort*10<=fail.energy)[0];assert.ok(o);K.answer(fail,o.id,n);K.next(fail,n)}K.closeWeek(fail,n);if(!fail.failure)K.advanceWeek(fail,now(w+1))}
assert.ok(fail.failure);assert.equal(fail.cash,0);assert.equal(fail.failure.kind,"cash");assert.equal(fail.weekClosed,true);assert.throws(()=>K.advanceWeek(fail,now(fail.calendar.week+1)),/经营失败/);assert.deepEqual(K.restore(fail),fail);
const old=JSON.parse(JSON.stringify(s));for(const h of old.history){delete h.trace;delete h.traceOmitted;delete h.abandoned}assert.equal(K.restore(old).history[0].trace,undefined);
console.log("PASS: choice-time resource counterfactual, bounded attempts, actual close, controlled three-month bankruptcy and old archive recovery");
