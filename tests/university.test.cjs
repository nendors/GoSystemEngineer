const assert=require("node:assert/strict"),C=require("../assets/content.js"),E=require("../assets/engine.js"),Cal=require("../assets/calendar.js");
const start=Date.parse("2026-12-23T16:00:00Z"),clock=w=>start+Math.floor((w-1)/Cal.DAILY)*Cal.DAY;
function clear(s){if(!s.event)return;const e=C.events.find(x=>x.id===s.event),c=e.choices.find(x=>x.id===e.challenge.reward);if(s.cash+(c.cash||0)<0||s.energy+(c.energy||0)<0){E.chooseEvent(s,C,"skip");return}E.chooseEvent(s,C,c.id);for(const st of e.challenge.steps){E.eventAnswer(s,C,st.correct);E.eventNext(s,C)}}
function ready(s,energy){clear(s);let guard=0;while(s.energy<energy||s.actions<1){if(++guard>20)throw Error("resource deadlock at "+s.calendar.week);E.act(s,C,s.actions<1?"remedial":"rest");clear(s)}}
function exam(s,c,firstWrong=false){ready(s,14);E.startExam(s,C,c.id);const ids=s.active.questionIds.slice();assert.equal(ids.length,c.examSize);assert.equal(new Set(ids).size,ids.length);assert.ok(new Set(ids.map(id=>c.exam.find(q=>q.id===id).topic)).size===c.topics.length);for(const [i,qid] of ids.entries()){const q=c.exam.find(x=>x.id===qid);E.answerExam(s,C,firstWrong&&i===0?(q.kind==="number"?q.correct+1:q.kind==="multi"?q.correct.slice(0,1):q.options.find(o=>o.id!==q.correct).id):q.correct);while(E.correctionRemaining(s))E.confirmCorrection(s,3-E.correctionRemaining(s));E.advanceExam(s,C)}assert.ok(s.active.score>=60);E.dismissResult(s,C);clear(s);return ids}
function practice(s,c){ready(s,14);E.startPractice(s,C,c.id);for(const st of c.practice.steps){E.answerPractice(s,C,st.correct);E.advancePractice(s,C)}assert.equal(s.active.score,100);E.dismissResult(s,C);clear(s)}
function satisfy(s,w){const rule=C.weeks.find(wr=>wr.week===w),stage=rule.stage||"full";for(const id of rule.required){const c=C.courses.find(x=>x.id===id),p=s.courseStates[id];if(!p.learned){ready(s,12);E.learn(s,C,id);clear(s)}if(stage==="learn")continue;if(p.theory===null||p.theory<60)exam(s,c,w%7===0);if(stage==="theory")continue;if(p.practical===null||p.practical<60)practice(s,c)}
 if(rule.caseId&&!s.caseResults[rule.caseId]?.passed){ready(s,6);E.startCase(s,C);const q=C.cases[rule.caseId];if(w%5===0){E.answerCase(s,C,q.options.find(o=>o.id!==q.correct).id);E.nextCase(s,C)}E.answerCase(s,C,q.correct);E.nextCase(s,C);clear(s)}
}
assert.equal(C.terms.length,8);assert.equal(C.weeks.length,208);assert.equal(new Set(C.weeks.map(x=>x.week)).size,208);
const all=C.courses.flatMap(c=>c.exam).concat(Object.values(C.cases),Object.values(C.extraCases));assert.ok(all.length>=802);assert.equal(new Set(all.map(q=>q.id)).size,all.length);assert.ok(C.courses.reduce((n,c)=>n+c.exam.length,0)>=664);assert.equal(Object.keys(C.cases).length+Object.keys(C.extraCases).length,138);assert.ok(C.courses.every(c=>c.extraPractice?.steps.length===3));
for(const c of C.courses){assert.ok(c.lesson.length>=2&&c.practice.steps.length===3);for(const q of c.exam)assert.ok(E.gradeQuestion(q,q.correct)&&q.explanation);for(const st of c.practice.steps)assert.ok(st.options.every(o=>st.feedback[o.id]));assert.ok(c.examSize<c.exam.length)}
let s=E.create(C,"university-208","大学测试",start);assert.throws(()=>E.learn(s,C,"defense"));
for(let w=1;w<=208;w++){
 assert.equal(s.calendar.week,w);assert.equal(s.finished,false);
 if((w-1)%26===0){const offers=E.strategyOptions(s).offers;assert.equal(offers.length,3);E.chooseStrategy(s,offers[(Math.floor((w-1)/26))%3].id);assert.throws(()=>E.chooseStrategy(s,offers[0].id))}
 const rule=C.weeks.find(x=>x.week===w);
 satisfy(s,w);
 assert.ok(E.timeStatus(s,C,clock(w)).canAdvance,"blocked at week "+w+" "+JSON.stringify(E.timeStatus(s,C,clock(w))));
 if(w%10===0&&!s.weekClosed&&s.actions>0&&s.energy>=16){const o=E.activityOptions(s,C).find(x=>x.id==="job");if(!o.disabled){E.act(s,C,"job");clear(s)}}
 E.advanceWeek(s,C,clock(w));assert.equal(s.weekClosed,true);assert.equal(s.weekHistory.length,w);
 if(w%26===0){assert.equal(s.termReports.length,w/26);assert.ok(s.termReports.at(-1).courses.every(c=>c.passed));s=E.restore(JSON.stringify(s),C,clock(w));assert.ok(s);assert.equal(s.weekClosed,true)}
 if(w<208){assert.equal(s.finished,false);if(w%Cal.DAILY===0){assert.equal(E.timeStatus(s,C,clock(w)).remaining,0);assert.throws(()=>E.advanceWeek(s,C,clock(w)));}E.advanceWeek(s,C,clock(w+1));assert.equal(s.weekClosed,false)}
}
assert.equal(s.finished,true);assert.equal(s.graduation.year,2014);assert.equal(s.graduation.terms.length,8);assert.ok(E.report(s,C).courses.every(c=>c.passed));assert.equal(Object.keys(s.caseResults).length,69);assert.equal(Object.keys(s.termStrategies).length,8);assert.equal(s.weekHistory.length,208);assert.deepEqual(E.restore(JSON.stringify(s),C),s);
console.log("PASS: complete 208-week university, 8 term reports, 37 courses, expanded question bank, 69 required cases, seeded 8-term strategies and 2014 graduation archive.");
// Seed reproducibility and variable subsets, early stage cannot exam.
const a=E.create(C,"sample","x",start),b=E.create(C,"sample","x",start);for(const x of [a,b])E.learn(x,C,"hardware");const one=exam(a,C.courses[0]),two=exam(b,C.courses[0]);assert.deepEqual(one,two);
const next=exam(a,C.courses[0]);assert.notDeepEqual(new Set(one),new Set(next));assert.equal(E.reviewQueue(a,C.courses[0]).length,0);
const staging=E.create(C,"stage","x",start);staging.calendar.week=7;staging.calendar.maxDay=staging.calendar.startDay+6;E.learn(staging,C,"sets");assert.equal(E.timeStatus(staging,C,clock(7)).canAdvance,true);clear(staging);E.startExam(staging,C,"sets");assert.equal(staging.active.type,"exam");
console.log("PASS: stratified sample across topics, deterministic same-seed draw, differing retake, stage gating.");

// All 69 additional cases and 37 independent elective labs: real engine operations, no grade replacement.
for(const c of C.courses){const x=E.create(C,"elective-"+c.id,"test",start);const open=C.weeks.find(w=>w.required.includes(c.id)&&["practice","full",undefined].includes(w.stage));x.calendar.week=open.week;x.calendar.maxDay=x.calendar.startDay+Math.floor((open.week-1)/Cal.DAILY);x.calendar.dayStartWeek=1+Math.floor((open.week-1)/Cal.DAILY)*Cal.DAILY;x.courseStates[c.id].learned=true;x.courseStates[c.id].theory=80;x.courseStates[c.id].practical=80;for(const q of Object.values(C.extraCases).filter(q=>q.course===c.id)){E.startCase(x,C,q.id);assert.equal(E.answerCase(x,C,q.correct).correct,true);E.nextCase(x,C);clear(x);assert.ok(x.caseResults[q.id].passed)}
 E.startPractice(x,C,c.id,true);for(const st of c.extraPractice.steps){E.answerPractice(x,C,st.correct);E.advancePractice(x,C)}assert.equal(x.active.extra,true);assert.equal(x.courseStates[c.id].extraPractical,100);assert.equal(x.courseStates[c.id].practical,80);E.dismissResult(x,C);clear(x);
}
const multi=C.courses.flatMap(c=>c.exam).find(q=>q.kind==="multi"),num=C.courses.flatMap(c=>c.exam).find(q=>q.kind==="number");assert.equal(E.gradeQuestion(multi,multi.correct.slice(0,1)),false);assert.equal(E.gradeQuestion(num,num.correct+1),false);assert.throws(()=>E.gradeQuestion(num,"NaN"));
console.log("PASS: 69 optional cases, 37 optional three-step labs, unique exam keys, multi-select/numeric scoring.");
