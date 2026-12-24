const assert=require("node:assert/strict");
const C=require("../assets/content.js");
const E=require("../assets/engine.js");
function clear(s){if(s.event){const e=C.events.find(e=>e.id===s.event);let ch=e.choices.find(c=>s.cash+(c.cash||0)>=0&&s.energy+(c.energy||0)>=0);E.chooseEvent(s,C,ch.id)}}
function restIf(s,min){while(s.energy<min){if(s.actions===0){E.act(s,C,"remedial");clear(s)}else{E.act(s,C,"rest");clear(s)}}}
function timeIf(s){if(s.actions===0){E.act(s,C,"remedial");clear(s)}}
function doExam(s,c,wrong=false){timeIf(s);restIf(s,10);E.startExam(s,C,c.id);for(const [i,q] of c.exam.entries()){let option=wrong&&i===0?q.options.find(o=>o.id!==q.correct).id:q.correct;const f=E.answerExam(s,C,option);assert.equal(f.correct,!(wrong&&i===0));assert.throws(()=>E.answerExam(s,C,option));E.advanceExam(s,C)}assert.equal(s.active.kind,"theory");const score=s.active.score;E.dismissResult(s,C);clear(s);return score}
function doPractice(s,c,wrong=false){timeIf(s);restIf(s,12);E.startPractice(s,C,c.id);for(const [i,t] of c.practice.steps.entries()){if(i===0&&wrong){const option=t.options.find(o=>o.id!==t.correct);const current=s.energy;assert.equal(E.answerPractice(s,C,option.id).correct,false);assert.equal(s.energy,Math.max(0,current-4));E.advancePractice(s,C);assert.equal(s.active.index,i)}
assert.equal(E.answerPractice(s,C,t.correct).correct,true);E.advancePractice(s,C)}assert.equal(s.active.kind,"practical");const score=s.active.score;E.dismissResult(s,C);clear(s);return score}
const start=Date.parse("2026-12-23T16:00:00Z"),DAY=86400000;
let s=E.create(C,"fixed-test","tester",start);
assert.equal(s.cash,1200);assert.equal(s.actions,6);
assert.throws(()=>E.startExam(s,C,"hardware"));
assert.throws(()=>E.startPractice(s,C,"hardware"));
assert.throws(()=>E.finish(s,C));
assert.throws(()=>E.learn(s,C,C.courses[1].id));
assert.throws(()=>E.advanceWeek(s,C,start));
for(const [i,c] of C.courses.entries()){timeIf(s);restIf(s,10);E.learn(s,C,c.id);clear(s);assert.ok(s.courseStates[c.id].learned);
assert.equal(doExam(s,c,true),90);assert.equal(doPractice(s,c,true),80);assert.equal(E.progress(s.courseStates[c.id],C.semester).total,86);assert.ok(E.progress(s.courseStates[c.id],C.semester).passed);if(i===0)assert.throws(()=>E.advanceWeek(s,C,start));E.advanceWeek(s,C,start+(i+1)*DAY);assert.equal(s.actions,6)}
assert.equal(s.calendar.week,C.weeks.length+1);assert.equal(s.finished,false);assert.throws(()=>E.advanceWeek(s,C,start+20*DAY),/尚未制作/);assert.throws(()=>E.finish(s,C));
assert.deepEqual(E.restore(JSON.stringify(s),C),s);assert.equal(E.restore("nonsense",C),null);assert.equal(E.restore('{"version":999}',C),null);
let a=E.create(C,"randomseed"),b=E.create(C,"randomseed");E.learn(a,C,"hardware");E.learn(b,C,"hardware");E.startExam(a,C,"hardware");E.startExam(b,C,"hardware");assert.deepEqual(a.active.orders,b.active.orders);
for(const c of C.courses){for(const q of c.exam){assert.equal(q.options.filter(x=>x.id===q.correct).length,1);assert.equal(new Set(q.options.map(x=>x.id)).size,q.options.length);assert.ok(q.explanation)}for(const p of c.practice.steps){assert.equal(p.options.filter(x=>x.id===p.correct).length,1);assert.ok(p.options.every(x=>p.feedback[x.id]))}}
console.log("PASS: six implemented weeks, unsuccessful choices and feedback, duplicate prevention, scoring, resource gates, seeded shuffle, save restoration, data integrity.");

// Calendar-only fixture: no claim that real weeks 7–26 contain courses.
const complete={...C,weeks:[...C.weeks,...Array.from({length:26-C.weeks.length},(_,i)=>({week:i+C.weeks.length+1,required:[],title:"test fixture"}))]};
assert.equal(E.timeStatus(s,complete,start+30*DAY).available,31-(C.weeks.length+1));
for(let i=C.weeks.length+1;i<26;i++)E.advanceWeek(s,complete,start+30*DAY);
assert.equal(s.calendar.week,26);assert.equal(E.timeStatus(s,complete,start).rollback,true);
assert.ok(E.finish(s,complete,start).courses.every(c=>c.passed));assert.ok(s.finished);
const legacy={...s,version:1};delete legacy.calendar;delete legacy.weekHistory;delete legacy.weekActionBudget;delete legacy.legacyResumed;delete legacy.knowledge;delete legacy.people;delete legacy.campusEvents;delete legacy.weekStartUsed;delete legacy.recoveryMode;
const old=E.restore(legacy,C,start);assert.equal(old.version,3);assert.equal(old.calendar.week,1);assert.equal(old.finished,true);assert.deepEqual(old.courseStates,s.courseStates);assert.equal(old.cash,s.cash);assert.equal(legacy.version,1);
E.resumeLegacy(old);assert.equal(old.finished,false);assert.ok(old.legacyCompleted);assert.ok(old.legacyResumed);assert.deepEqual(old.courseStates,s.courseStates);
const Cal=require("../assets/calendar.js");const z=Cal.create(start-1);assert.equal(Cal.status(z,start-1).available,0);assert.equal(Cal.status(z,start).available,1);Cal.observe(z,start+5*DAY);assert.equal(Cal.status(z,start-1).available,6);assert.ok(Cal.status(z,start-1).rollback);assert.equal(Cal.status({...z,week:53,maxDay:z.startDay+52},start).year,2011);
assert.equal(E.restore({...old,calendar:{...old.calendar,week:99}},C,start),null);
console.log("PASS: UTC+8 midnight, offline backlog, rollback, week/term boundary, blocked unbuilt content, legacy migration and finish preservation.");

const extended={...C,courses:[...C.courses,{id:"new-course"}]};const migrated=E.restore(old,extended,start);assert.deepEqual(migrated.courseStates.hardware,old.courseStates.hardware);assert.equal(migrated.courseStates["new-course"].learned,false);assert.equal(old.courseStates["new-course"],undefined);

// Knowledge evidence, spaced review, social consequences and remediation boundaries.
const room=E.create(C,"fixed-social","name",start),room2=E.create(C,"fixed-social","name",start);
assert.deepEqual(room.people,room2.people);E.act(room,C,"social");assert.equal(room.people.roommate.trust,2);
const h=C.courses[0];E.learn(room,C,h.id);assert.equal(E.knowledgeStatus(room,h.topics[0]).label,"已阅读·待验证");assert.equal(E.reviewQueue(room,h).length,0);
E.startExam(room,C,h.id);for(let i=0;i<h.exam.length;i++){const q=h.exam[i];E.answerExam(room,C,i===0?q.options.find(o=>o.id!==q.correct).id:q.correct);E.advanceExam(room,C)}E.dismissResult(room,C);if(room.event){const ev=C.events.find(e=>e.id===room.event);const ch=ev.choices.find(c=>c.person&&room.energy+(c.energy||0)>=0&&room.cash+(c.cash||0)>=0)||ev.choices.at(-1);const oldTrust=ch.person?room.people[ch.person].trust:null;E.chooseEvent(room,C,ch.id);assert.ok(room.campusEvents.length===1);if(ch.person)assert.ok(room.people[ch.person].trust>=oldTrust)}
assert.ok(E.reviewQueue(room,h).some(q=>q.id==="h1"));const grade=room.courseStates.hardware.theory;E.startReview(room,C,h.id);
for(const id of room.active.questionIds){E.answerExam(room,C,h.exam.find(q=>q.id===id).correct);E.advanceExam(room,C)}
assert.equal(room.active.kind,"review");assert.equal(room.courseStates.hardware.theory,grade);E.dismissResult(room,C);clear(room);assert.ok(!E.reviewQueue(room,h).some(q=>q.id==="h1"));
restIf(room,12);timeIf(room);assert.equal(doPractice(room,h),100);assert.equal(E.knowledgeStatus(room,h.topics.find(t=>t.id==="hw.compat")).label,"能够应用");
assert.deepEqual(E.restore(JSON.stringify(room),C),room);
const r=E.create(C,"remedy-test","name",start);r.actions=0;E.act(r,C,"remedial");assert.throws(()=>E.act(r,C,"job"));assert.throws(()=>E.act(r,C,"social"));assert.equal(r.recoveryMode,true);
for(const c of C.courses){assert.equal(c.exam.length,10);for(const q of c.exam)assert.ok(c.topics.some(t=>t.id===q.topic&&t.questions.includes(q.id)));for(const st of c.practice.steps)assert.ok(c.topics.some(t=>t.id===st.topic&&t.steps.includes(st.id)));for(const t of c.topics)assert.ok(t.requires.every(id=>C.courses.some(c=>c.topics.some(x=>x.id===id))))}
console.log("PASS: deterministic people, trust and event effects, topic links, evidence-based mastery, review without changing grades, recovery-only actions.");

const allQuestions=C.courses.flatMap(c=>c.exam.map(q=>q.id)),allTopics=C.courses.flatMap(c=>c.topics.map(t=>t.id));assert.equal(allQuestions.length,60);assert.equal(new Set(allQuestions).size,60);assert.equal(new Set(allTopics).size,allTopics.length);
const previous=E.create({...C,courses:C.courses.slice(0,3)},"old-3-week","student",start);previous.courseStates.hardware.theory=90;previous.courseStates.hardware.learned=true;
const upgraded=E.restore(previous,C,start);assert.equal(upgraded.courseStates.hardware.theory,90);assert.equal(upgraded.courseStates.logic.learned,false);
console.log("PASS: 60 distinct question IDs, cross-course prerequisites and additive migration.");

// User 12/24: ONLY actually incorrect questions, no due-correct or unseen questions.
const retry=E.create(C,"wrong-only","student",start);E.learn(retry,C,h.id);E.startExam(retry,C,h.id);
for(let i=0;i<h.exam.length;i++){const q=h.exam[i];E.answerExam(retry,C,i===1||i===2?q.options.find(o=>o.id!==q.correct).id:q.correct);E.advanceExam(retry,C)}E.dismissResult(retry,C);clear(retry);
retry.calendar.week=3;retry.calendar.maxDay=retry.calendar.startDay+2;
assert.deepEqual(new Set(E.reviewQueue(retry,h).map(q=>q.id)),new Set([h.exam[1].id,h.exam[2].id]));
E.startReview(retry,C,h.id);const ids=retry.active.questionIds.slice();for(const id of ids){const q=h.exam.find(q=>q.id===id);E.answerExam(retry,C,q.correct);E.advanceExam(retry,C)}E.dismissResult(retry,C);clear(retry);assert.equal(E.reviewQueue(retry,h).length,0);assert.equal(retry.courseStates.hardware.theory,80);
console.log("PASS: wrong-only review excludes unseen/previously correct even across weeks; corrected questions exit queue.");
