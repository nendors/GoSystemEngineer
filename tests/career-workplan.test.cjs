const assert=require("node:assert/strict"),K=require("../assets/career"),g=require("./fixtures/graduation.cjs")().graduation;
const day=Date.parse("2026-12-24T06:00:00Z"),now=w=>day+(K.monthAt(w)-1)*K.DAY;
function finish(s,n){const task=K.availableTasks(s,n).at(-1);K.startTask(s,task.kind,task.projectId,n);while(s.task){const t=s.task,o=t.steps[t.index].options.find(o=>o.ok&&o.cost<=s.cash&&o.effort<=s.capacity&&o.effort*10<=s.energy);assert.ok(o);K.answer(s,o.id,n);K.next(s,n)}}
const s=K.create(g,{now:day,seed:"workplan"});
for(const [w,mode,expectStrain] of [[1,"overtime",1],[2,"overtime",2],[3,"rest",0]]){const n=now(w);assert.throws(()=>K.workPlan(s,mode,n));finish(s,n);const energy=s.energy;K.workPlan(s,mode,n);assert.equal(s.calendar.week,w);assert.equal(s.energy,energy);K.closeWeek(s,n);K.advanceWeek(s,now(w+1));assert.equal(s.workStrain,expectStrain);assert.equal(s.workMode,mode);assert.equal(s.energy,Math.min(100,energy+K.WORK_MODES[mode].recovery));assert.equal(s.capacity,Math.max(2,Math.min(10,6+Math.max(0,s.people.length-3)+K.WORK_MODES[mode].capacity)));assert.deepEqual(K.restore(s),s);}
assert.equal(K.workRisk(s).probability,0);
let incidents=0,empty=0;
for(let i=0;i<50;i++){const a=K.create(g,{now:day,seed:"fatigue-"+i});a.workStrain=5;a.energy=60;K.prepareWeek(a,day);const r=K.workRisk(a);assert.equal(r.probability,35);const after=a.energy;if(a.weekly.fatigueIncident){incidents++;assert.equal(after,50)}else{empty++;assert.equal(after,60)}K.prepareWeek(a,day);assert.equal(a.energy,after);assert.deepEqual(K.restore(a),a)}
assert.ok(incidents>0&&empty>0);console.log("PASS: normal/overtime/rest affect next week's real resources only; traceable strain, deterministic one-shot event, no double charge");
