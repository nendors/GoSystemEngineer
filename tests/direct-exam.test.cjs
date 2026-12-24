const assert=require("node:assert/strict"),C=require("../assets/content"),E=require("../assets/engine"),Cal=require("../assets/calendar");
const time=Date.parse("2026-12-23T16:00:00Z"),s=E.create(C,"direct","学生",time),c=C.courses[0];
assert.throws(()=>E.startExam(s,C,"binary"));
E.startExam(s,C,c.id);assert.equal(s.courseStates[c.id].learned,false);
const qs=s.active.questionIds.slice();
for(const [idx,id] of qs.entries()){const q=c.exam.find(q=>q.id===id),wrong=q.kind==="number"?q.correct+1:q.kind==="multi"?q.correct.slice(0,1):q.options.find(o=>o.id!==q.correct).id;E.answerExam(s,C,idx===0?wrong:q.correct);while(E.correctionRemaining(s))E.confirmCorrection(s,3-E.correctionRemaining(s));E.advanceExam(s,C)}
assert.equal(s.active.score,90);E.dismissResult(s,C);
if(s.event)E.chooseEvent(s,C,"skip");
assert.equal(s.courseStates[c.id].learned,false);
assert.equal(E.reviewQueue(s,c).length,1);
assert.ok(c.topics.some(t=>E.knowledgeStatus(s,t).level>=1));
E.startPractice(s,C,c.id);for(const st of c.practice.steps){E.answerPractice(s,C,st.correct);E.advancePractice(s,C)}
E.dismissResult(s,C);if(s.event)E.chooseEvent(s,C,"skip");
assert.ok(E.progress(s.courseStates[c.id],C.semester).passed);
assert.equal(E.timeStatus(s,C,time).canAdvance,true);
const restored=E.restore(JSON.stringify(s),C,time);
assert.equal(restored.courseStates[c.id].learned,false);
assert.equal(E.reviewQueue(restored,c).length,1);
E.advanceWeek(restored,C,time);const actions=restored.actions;
E.learn(restored,C,c.id);assert.equal(restored.actions,actions);assert.equal(restored.courseStates[c.id].learned,true);
console.log("PASS: fresh direct exam without reading, valid score and mastery, wrong-only review, practice, early close, save restore and free later reading.");
