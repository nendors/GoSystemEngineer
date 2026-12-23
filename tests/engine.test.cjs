const assert=require("node:assert/strict");
const C=require("../assets/content.js");
const E=require("../assets/engine.js");
function clear(s){if(s.event){const e=C.events.find(e=>e.id===s.event);let ch=e.choices.find(c=>s.cash+(c.cash||0)>=0&&s.energy+(c.energy||0)>=0);E.chooseEvent(s,C,ch.id)}}
function restIf(s,min){while(s.energy<min){if(s.actions===0){E.act(s,C,"remedial");clear(s)}else{E.act(s,C,"rest");clear(s)}}}
function timeIf(s){if(s.actions===0){E.act(s,C,"remedial");clear(s)}}
function doExam(s,c,wrong=false){timeIf(s);restIf(s,10);E.startExam(s,C,c.id);for(const [i,q] of c.exam.entries()){let option=wrong&&i===0?q.options.find(o=>o.id!==q.correct).id:q.correct;const f=E.answerExam(s,C,option);assert.equal(f.correct,!(wrong&&i===0));assert.throws(()=>E.answerExam(s,C,option));E.advanceExam(s,C)}assert.equal(s.active.kind,"theory");const score=s.active.score;E.dismissResult(s,C);clear(s);return score}
function doPractice(s,c,wrong=false){timeIf(s);restIf(s,12);E.startPractice(s,C,c.id);for(const [i,t] of c.practice.steps.entries()){if(i===0&&wrong){const option=t.options.find(o=>o.id!==t.correct);const current=s.energy;assert.equal(E.answerPractice(s,C,option.id).correct,false);assert.equal(s.energy,Math.max(0,current-4));E.advancePractice(s,C);assert.equal(s.active.index,i)}
assert.equal(E.answerPractice(s,C,t.correct).correct,true);E.advancePractice(s,C)}assert.equal(s.active.kind,"practical");const score=s.active.score;E.dismissResult(s,C);clear(s);return score}
let s=E.create(C,"fixed-test","tester");
assert.equal(s.cash,1200);assert.equal(s.actions,18);
assert.throws(()=>E.startExam(s,C,"hardware"));
assert.throws(()=>E.startPractice(s,C,"hardware"));
assert.throws(()=>E.finish(s,C));
for(const c of C.courses){timeIf(s);restIf(s,10);E.learn(s,C,c.id);clear(s);assert.ok(s.courseStates[c.id].learned);
assert.equal(doExam(s,c,true),75);assert.equal(doPractice(s,c,true),80);assert.equal(E.progress(s.courseStates[c.id],C.semester).total,77);assert.ok(E.progress(s.courseStates[c.id],C.semester).passed)}
assert.ok(E.finish(s,C).courses.every(c=>c.passed));assert.equal(s.finished,true);assert.throws(()=>E.act(s,C,"rest"));
assert.deepEqual(E.restore(JSON.stringify(s),C),s);assert.equal(E.restore("nonsense",C),null);assert.equal(E.restore('{"version":999}',C),null);
let a=E.create(C,"randomseed"),b=E.create(C,"randomseed");E.learn(a,C,"hardware");E.learn(b,C,"hardware");E.startExam(a,C,"hardware");E.startExam(b,C,"hardware");assert.deepEqual(a.active.orders,b.active.orders);
for(const c of C.courses){for(const q of c.exam){assert.equal(q.options.filter(x=>x.id===q.correct).length,1);assert.equal(new Set(q.options.map(x=>x.id)).size,q.options.length);assert.ok(q.explanation)}for(const p of c.practice.steps){assert.equal(p.options.filter(x=>x.id===p.correct).length,1);assert.ok(p.options.every(x=>p.feedback[x.id]))}}
console.log("PASS: full semester, unsuccessful choices and feedback, duplicate prevention, scoring, resource gates, seeded shuffle, save restoration, data integrity.");
