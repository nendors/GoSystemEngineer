const assert=require("node:assert/strict");
const Full=require("../assets/content.js");
const C={...Full,courses:Full.courses.slice(0,6).map(c=>({...c,exam:c.exam.slice(0,10),topics:c.topics.filter(t=>!t.deep),examSize:10})),weeks:Full.weeks.slice(0,6),terms:[{id:1,courses:Full.courses.slice(0,6).map(c=>c.id)}],cases:{}};
const E=require("../assets/engine.js");
function clear(s){if(!s.event)return;const e=C.events.find(e=>e.id===s.event);if(e.challenge){const ch=e.choices.find(c=>c.id===e.challenge.reward);if(s.cash+(ch.cash||0)<0||s.energy+(ch.energy||0)<0){E.chooseEvent(s,C,"skip");return}E.chooseEvent(s,C,ch.id);for(const step of e.challenge.steps){assert.equal(E.eventAnswer(s,C,step.correct).correct,true);E.eventNext(s,C)}}else {const ch=e.choices.find(c=>s.cash+(c.cash||0)>=0&&s.energy+(c.energy||0)>=0);E.chooseEvent(s,C,ch.id)}}
function restIf(s,min){while(s.energy<min){if(s.actions===0){E.act(s,C,"remedial");clear(s)}else{E.act(s,C,"rest");clear(s)}}}
function timeIf(s){if(s.actions===0){E.act(s,C,"remedial");clear(s)}}
function doExam(s,c,wrong=false){timeIf(s);restIf(s,10);E.startExam(s,C,c.id);for(const [i,qid] of s.active.questionIds.slice().entries()){const q=c.exam.find(x=>x.id===qid);let option=wrong&&i===0?q.options.find(o=>o.id!==q.correct).id:q.correct;const f=E.answerExam(s,C,option);assert.equal(f.correct,!(wrong&&i===0));assert.throws(()=>E.answerExam(s,C,option));while(E.correctionRemaining(s))E.confirmCorrection(s,3-E.correctionRemaining(s));E.advanceExam(s,C)}assert.equal(s.active.kind,"theory");const score=s.active.score;E.dismissResult(s,C);clear(s);return score}
function doPractice(s,c,wrong=false){timeIf(s);restIf(s,12);E.startPractice(s,C,c.id);for(const [i,t] of c.practice.steps.entries()){if(i===0&&wrong){const option=t.options.find(o=>o.id!==t.correct);const current=s.energy;assert.equal(E.answerPractice(s,C,option.id).correct,false);assert.equal(s.energy,current);E.advancePractice(s,C);assert.equal(s.active.index,i)}
assert.equal(E.answerPractice(s,C,t.correct).correct,true);E.advancePractice(s,C)}assert.equal(s.active.kind,"practical");const score=s.active.score;E.dismissResult(s,C);clear(s);return score}
const start=Date.parse("2026-12-23T16:00:00Z"),DAY=86400000;
let s=E.create(C,"fixed-test","tester",start);
assert.equal(s.cash,1200);assert.equal(s.actions,6);
assert.throws(()=>E.startExam(s,C,"binary"));
assert.throws(()=>E.startPractice(s,C,"hardware"));
assert.throws(()=>E.finish(s,C));
assert.throws(()=>E.learn(s,C,C.courses[1].id));
assert.throws(()=>E.advanceWeek(s,C,start));
for(const [i,c] of C.courses.entries()){timeIf(s);restIf(s,10);E.learn(s,C,c.id);clear(s);assert.ok(s.courseStates[c.id].learned);
assert.equal(doExam(s,c,true),90);assert.equal(doPractice(s,c,true),80);assert.equal(E.progress(s.courseStates[c.id],C.semester).total,86);assert.ok(E.progress(s.courseStates[c.id],C.semester).passed);const oldActions=s.actions;if(i===0)assert.ok(oldActions>0);const result=E.advanceWeek(s,C,start);assert.equal(result.closed,true);assert.equal(s.actions,0);assert.equal(s.weekHistory.length,i+1);assert.equal(s.weekHistory.at(-1).unusedActions,oldActions);assert.throws(()=>E.act(s,C,"job"));assert.equal(E.restore(JSON.stringify(s),C,start).weekClosed,true);E.advanceWeek(s,C,start);assert.equal(s.actions,6)}
assert.equal(s.calendar.week,C.weeks.length+1);assert.equal(s.finished,false);assert.throws(()=>E.advanceWeek(s,C,start+20*DAY),/尚未制作/);assert.throws(()=>E.finish(s,C));
assert.deepEqual(E.restore(JSON.stringify(s),C),s);assert.equal(E.restore("nonsense",C),null);assert.equal(E.restore('{"version":999}',C),null);
let a=E.create(C,"randomseed"),b=E.create(C,"randomseed");E.learn(a,C,"hardware");E.learn(b,C,"hardware");E.startExam(a,C,"hardware");E.startExam(b,C,"hardware");assert.deepEqual(a.active.orders,b.active.orders);
for(const c of C.courses){for(const q of c.exam){assert.equal(q.options.filter(x=>x.id===q.correct).length,1);assert.equal(new Set(q.options.map(x=>x.id)).size,q.options.length);assert.ok(q.explanation)}for(const p of c.practice.steps){assert.equal(p.options.filter(x=>x.id===p.correct).length,1);assert.ok(p.options.every(x=>p.feedback[x.id]))}}
console.log("PASS: six implemented weeks, unsuccessful choices and feedback, duplicate prevention, scoring, resource gates, seeded shuffle, save restoration, data integrity.");

// Calendar-only fixture: no claim that real weeks 7–26 contain courses.
const complete={...C,weeks:[...C.weeks,...Array.from({length:26-C.weeks.length},(_,i)=>({week:i+C.weeks.length+1,required:[],title:"test fixture"}))]};
assert.equal(E.timeStatus(s,complete,start+30*DAY).available,51);
for(let i=C.weeks.length+1;i<26;i++){E.advanceWeek(s,complete,start+30*DAY);E.advanceWeek(s,complete,start+30*DAY)}
assert.equal(s.calendar.week,26);assert.equal(E.timeStatus(s,complete,start).rollback,true);
assert.ok(E.finish(s,complete,start).courses.every(c=>c.passed));assert.ok(s.finished);
const legacy={...s,version:1};delete legacy.calendar;delete legacy.weekHistory;delete legacy.weekActionBudget;delete legacy.legacyResumed;delete legacy.knowledge;delete legacy.people;delete legacy.campusEvents;delete legacy.weekStartUsed;delete legacy.recoveryMode;delete legacy.weekClosed;delete legacy.lastActivity;delete legacy.eventTask;delete legacy.termReports;delete legacy.graduation;delete legacy.caseResults;delete legacy.termStrategies;delete legacy.economy;delete legacy.titles;
const old=E.restore(legacy,C,start);assert.equal(old.version,3);assert.equal(old.calendar.week,1);assert.equal(old.finished,true);assert.deepEqual(old.courseStates,s.courseStates);assert.equal(old.cash,s.cash);assert.equal(legacy.version,1);
E.resumeLegacy(old);assert.equal(old.finished,false);assert.ok(old.legacyCompleted);assert.ok(old.legacyResumed);assert.deepEqual(old.courseStates,s.courseStates);
const Cal=require("../assets/calendar.js");const z=Cal.create(start-1);assert.equal(Cal.status(z,start-1).available,51);assert.equal(Cal.status(z,start).remaining,52);Cal.observe(z,start+5*DAY);assert.equal(Cal.status(z,start-1).available,51);assert.ok(Cal.status(z,start-1).rollback);
z.week=52;assert.equal(Cal.status(z,start+5*DAY,true).available,0);assert.equal(Cal.status(z,start+5*DAY,true).remaining,0);assert.equal(Cal.status(z,start+10*DAY,true).available,52);Cal.observe(z,start+10*DAY,true);assert.equal(z.dayStartWeek,53);assert.equal(Cal.status(z,start+5*DAY,true).available,52);assert.equal(Cal.status(z,start+10*DAY,true).quotaRemaining,52);z.week=53;assert.equal(Cal.status(z,start).year,2011);
const oldPace={week:40,startDay:z.startDay,maxDay:z.startDay+50};assert.ok(Cal.valid(oldPace));Cal.upgrade(oldPace,false);assert.equal(oldPace.week,40);assert.equal(oldPace.dayStartWeek,40);
assert.equal(E.restore({...old,calendar:{...old.calendar,week:99}},C,start),null);
console.log("PASS: UTC+8 midnight, daily 52-week cap, no offline quota banking, rollback, week/term boundary, blocked unbuilt content, legacy migration and finish preservation.");

const extended={...C,courses:[...C.courses,{id:"new-course"}]};const migrated=E.restore(old,extended,start);assert.deepEqual(migrated.courseStates.hardware,old.courseStates.hardware);assert.equal(migrated.courseStates["new-course"].learned,false);assert.equal(old.courseStates["new-course"],undefined);

// Knowledge evidence, spaced review, social consequences and remediation boundaries.
const room=E.create(C,"fixed-social","name",start),room2=E.create(C,"fixed-social","name",start);
assert.deepEqual(room.people,room2.people);const social=E.activityOptions(room,C).find(o=>o.id==="social");const socialResult=E.act(room,C,"social");assert.ok(socialResult.rel>=social.relationshipGain[0]&&socialResult.rel<=social.relationshipGain[1]);assert.ok(room.people[social.person].trust>0);
const h=C.courses[0];E.learn(room,C,h.id);clear(room);assert.equal(E.knowledgeStatus(room,h.topics[0]).label,"已阅读·待验证");assert.equal(E.reviewQueue(room,h).length,0);
E.startExam(room,C,h.id);for(const qid of room.active.questionIds.slice()){const q=h.exam.find(x=>x.id===qid);E.answerExam(room,C,q.id==="h1"?q.options.find(o=>o.id!==q.correct).id:q.correct);while(E.correctionRemaining(room))E.confirmCorrection(room,3-E.correctionRemaining(room));E.advanceExam(room,C)}E.dismissResult(room,C);if(room.event){clear(room);assert.equal(room.campusEvents.length,1)}
assert.ok(E.reviewQueue(room,h).some(q=>q.id==="h1"));const grade=room.courseStates.hardware.theory;E.startReview(room,C,h.id);
for(const id of room.active.questionIds){E.answerExam(room,C,h.exam.find(q=>q.id===id).correct);while(E.correctionRemaining(room))E.confirmCorrection(room,3-E.correctionRemaining(room));E.advanceExam(room,C)}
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
for(const qid of retry.active.questionIds.slice()){const q=h.exam.find(x=>x.id===qid);E.answerExam(retry,C,q.id===h.exam[1].id||q.id===h.exam[2].id?q.options.find(o=>o.id!==q.correct).id:q.correct);while(E.correctionRemaining(retry))E.confirmCorrection(retry,3-E.correctionRemaining(retry));E.advanceExam(retry,C)}E.dismissResult(retry,C);clear(retry);
retry.calendar.week=3;retry.calendar.maxDay=retry.calendar.startDay+2;
assert.deepEqual(new Set(E.reviewQueue(retry,h).map(q=>q.id)),new Set([h.exam[1].id,h.exam[2].id]));
E.startReview(retry,C,h.id);const ids=retry.active.questionIds.slice();for(const id of ids){const q=h.exam.find(q=>q.id===id);E.answerExam(retry,C,q.correct);while(E.correctionRemaining(retry))E.confirmCorrection(retry,3-E.correctionRemaining(retry));E.advanceExam(retry,C)}E.dismissResult(retry,C);clear(retry);assert.equal(E.reviewQueue(retry,h).length,0);assert.equal(retry.courseStates.hardware.theory,80);
console.log("PASS: wrong-only review excludes unseen/previously correct even across weeks; corrected questions exit queue.");

// Weekly opportunities, bounded monotone bonuses, replayability, earned knowledge XP.
const w1=E.create(C,"activity-test","x",start),w2=E.create(C,"activity-test","x",start);
assert.deepEqual(E.activityOptions(w1,C),E.activityOptions(w2,C));const before=w1.rng;E.activityOptions(w1,C);assert.equal(w1.rng,before);
const job=E.activityOptions(w1,C).find(o=>o.id==="job"),gain=E.act(w1,C,"job");assert.deepEqual(gain,E.act(w2,C,"job"));assert.ok(gain.earned>=job.cashGain[0]&&gain.earned<=job.cashGain[1]);assert.equal(w1.cash,1200+gain.earned);
const low=E.create(C,"activity-test","x",start),high=E.create(C,"activity-test","x",start);low.cash=100;high.cash=4000;low.relationship=0;high.relationship=30;
for(const id of ["job","social"]){const lo=E.activityOptions(low,C).find(o=>o.id===id),hi=E.activityOptions(high,C).find(o=>o.id===id),field=id==="job"?"cashGain":"relationshipGain";assert.ok(hi[field][0]>lo[field][0]);assert.ok(hi[field][1]>lo[field][1]);}
const original=E.activityOptions(low,C).map(o=>o.title);low.calendar.week=2;low.calendar.maxDay=low.calendar.startDay+1;assert.notDeepEqual(E.activityOptions(low,C).map(o=>o.title),original);
const K=require("../assets/knowledge.js");const lev=E.create(C,"level-test","x",start);assert.equal(E.ability(lev,C).level,1);K.read(lev,h);for(const q of h.exam)K.answer(lev,q,true);for(const step of h.practice.steps)K.apply(lev,step);const achieved=E.ability(lev,C);assert.ok(achieved.level>1);K.answer(lev,h.exam[0],false);assert.deepEqual(E.ability(lev,C),achieved);for(let i=0;i<10;i++)K.answer(lev,h.exam[0],true);assert.deepEqual(E.ability(lev,C),achieved);
console.log("PASS: seeded weekly activities and rewards, positive bounded attribute bonuses, early weekly settlement, monotonic no-grind knowledge levels.");

// Six enduring attributes, independently evidenced and title unlock/equip persistence.
const stats0=E.attributes(E.create(C,"fresh","x",start),C);assert.equal(stats0.length,6);assert.ok(stats0.every(a=>a.level===1&&a.xp===0));
const profile=E.attributes(s,C);assert.equal(new Set(profile.map(a=>a.id)).size,6);assert.ok(profile.find(a=>a.id==="engineering").xp>0);assert.ok(profile.find(a=>a.id==="management").xp>0);
assert.ok(E.attributes(w1,C).find(a=>a.id==="business").xp>0);
const t0=E.create(C,"title","x",start);assert.equal(E.titles(t0,C).name,"初入校园");assert.throws(()=>E.equipTitle(t0,C,"hardware-lab"));t0.courseStates.hardware.practical=80;assert.ok(E.titles(t0,C).list.find(t=>t.id==="hardware-lab").unlocked);E.equipTitle(t0,C,"hardware-lab");assert.equal(E.restore(JSON.stringify(t0),C,start).titles.equipped,"hardware-lab");t0.cash=1600;E.titles(t0,C);t0.cash=10;assert.ok(E.titles(t0,C).list.find(t=>t.id==="cash1500").unlocked);
console.log("PASS: six attributes, independent evidence, unlocked title selection and persistent earned titles.");

// Every authored problem event exercises evidence -> decision -> verified solution, not one click.
for(const ev of C.events){const x=E.create(C,"event-"+ev.id,"tester",start);x.event=ev.id;const reward=ev.choices.find(c=>c.id===ev.challenge.reward),cash=x.cash,energy=x.energy,rel=x.relationship;const grade=x.courseStates.hardware.theory;
 E.chooseEvent(x,C,reward.id);assert.ok(x.eventTask);assert.equal(x.cash,cash+Math.min(0,reward.cash||0));assert.equal(x.energy,energy+Math.min(0,reward.energy||0));assert.equal(x.relationship,rel);
 const first=ev.challenge.steps[0],bad=first.options.find(o=>o.id!==first.correct);assert.equal(E.eventAnswer(x,C,bad.id).correct,false);assert.throws(()=>E.eventAnswer(x,C,bad.id));const restored=E.restore(JSON.stringify(x),C,start);assert.deepEqual(restored,x);E.eventNext(x,C);assert.equal(x.eventTask.index,0);
 for(const st of ev.challenge.steps){assert.equal(E.eventAnswer(x,C,st.correct).correct,true);E.eventNext(x,C)}assert.equal(x.event,null);assert.equal(x.eventTask,null);assert.equal(x.campusEvents.length,1);assert.ok(x.campusEvents[0].solved);assert.equal(x.campusEvents[0].wrong,1);assert.equal(x.campusEvents[0].steps.length,ev.challenge.steps.length);assert.equal(x.cash,cash+(reward.cash||0));assert.equal(x.relationship,rel+Math.max(0,(reward.relationship||0)-1));assert.equal(x.courseStates.hardware.theory,grade);assert.throws(()=>E.eventNext(x,C));
}
const abort=E.create(C,"abort","tester",start);abort.event="lab-check";E.chooseEvent(abort,C,"inspect");const energyAfter=abort.energy;E.chooseEvent(abort,C,"skip");assert.equal(abort.event,null);assert.equal(abort.energy,energyAfter);assert.equal(abort.relationship,0);assert.equal(abort.campusEvents[0].solved,false);
const poor=E.create(C,"poor-event","tester",start);poor.event="lab-check";poor.energy=0;assert.throws(()=>E.chooseEvent(poor,C,"inspect"));E.chooseEvent(poor,C,"skip");assert.equal(poor.event,null);
console.log("PASS: all 25 multi-step events, cost reservation, wrong-operation retry, persisted evidence, verified reward once, abort and low-resource safety.");
