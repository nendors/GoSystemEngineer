"use strict";
const assert=require("node:assert/strict"),{test}=require("node:test"),A=require("../assets/adaptive-learning"),E=require("../assets/engine"),C=require("../assets/content"),K=require("../assets/knowledge");
const now=Date.parse("2026-12-25T00:00:00Z"),make=(seed="adaptive-test")=>E.create(C,seed,"实验",now);
const choice=(id,extra={})=>({id,topic:"hw.roles",options:[{id:"a"},{id:"b"},{id:"c"},{id:"d"}],correct:"a",...extra});
const clone=structuredClone;
test("BKT posterior matches hand formula, guessing and weighted evidence are explicit",()=>{
 const p=.25,g=.25,s=.12;
 assert.ok(Math.abs(A.posterior(p,true,g,s)-p*(1-s)/(p*(1-s)+(1-p)*g))<1e-12);
 assert.ok(Math.abs(A.posterior(p,false,g,s)-p*s/(p*s+(1-p)*(1-g)))<1e-12);
 assert.ok(Math.abs(A.posterior(p,true,g,s,0)-p)<1e-12);
 assert.equal(A.guess(choice("a")),.25);assert.ok(A.guess({kind:"number"})<.1);
 assert.equal(A.guess({kind:"multi",options:[1,2,3,4],correct:[1,2]}),1/6);
 assert.throws(()=>A.posterior(NaN,true,g,s));assert.throws(()=>A.posterior(p,true,.99,.2));
});
test("independent correct, consecutive wrong, and mixed/guess evidence behave safely, repeat never farms mastery",()=>{
 const skilled=make(),novice=make(),mixed=make();
 for(let i=0;i<12;i++){A.response(skilled,choice("skill"+i),true);A.response(novice,choice("novice"+i),false);A.response(mixed,choice("mix"+i),i%4===0)}
 assert.ok(A.snapshot(skilled,"hw.roles").p>.9);assert.ok(A.snapshot(novice,"hw.roles").p<.1);assert.ok(A.snapshot(mixed,"hw.roles").p<A.snapshot(skilled,"hw.roles").p);
 const s=make(),q=choice("repeat");A.response(s,q,true);const p=A.snapshot(s,q.topic).p;
 for(let i=0;i<100;i++)assert.equal(A.response(s,q,true,{mode:"review"}).weight,0);
 assert.equal(A.snapshot(s,q.topic).p,p);assert.equal(A.snapshot(s,q.topic).independent,1);
 assert.ok(A.validate(s.learningModel,C));
});
test("same-family numeric variants are discounted, distinct constraints partly weighted, help cannot inflate evidence",()=>{
 const s=make(),q=choice("base",{family:"same",variantTier:"foundation"});
 const p=A.response(s,q,true);assert.equal(p.weight,1);
 const base=A.response(s,choice("base2",{family:"same",variantTier:"foundation"}),true);
 const changed=A.response(s,choice("constraint",{family:"same",variantTier:"constraint"}),true);
 assert.ok(base.weight>0&&base.weight<changed.weight&&changed.weight<1);
 const before=A.snapshot(s,q.topic).p;const helped=A.response(s,choice("assisted"),true,{mode:"practice",assisted:true});
 assert.equal(helped.weight,0);assert.equal(A.snapshot(s,q.topic).p,before);
 assert.equal(A.snapshot(s,q.topic).independent,1);
});
test("recommendation avoids the immediately previous family when there is another unused item",()=>{
 const s=make(),c={id:"test",topics:[{id:"hw.roles",requires:[]}],exam:[choice("f1",{family:"same",difficulty:"基础"}),choice("f2",{family:"same",difficulty:"基础"}),choice("other",{difficulty:"应用"})]};
 A.response(s,c.exam[0],false);const rec=A.recommendations(s,[c]);assert.equal(rec[0].questionId,"other");
 A.response(s,c.exam[2],true);assert.equal(A.recommendations(s,[c])[0].questionId,"f2");
});
test("first wrong correction is modest once; later correct retry does not count as independent proof",()=>{
 const s=make(),q=choice("w"),e=A.response(s,q,false);const p=e.p;
 assert.equal(A.correction(s,e),true);const taught=A.snapshot(s,q.topic).p;assert.ok(taught>p&&taught-p<=.05);
 assert.equal(A.correction(s,e),false);assert.equal(A.response(s,q,true,{mode:"review"}).weight,0);
 assert.equal(A.snapshot(s,q.topic).p,taught);
});
test("old save is unchanged on restore; prior old read not mastery, verified practice weak prior; no old replay inflation",()=>{
 const old=make();K.read(old,C.courses[0]);const raw=clone(old);assert.deepEqual(E.restore(old,C,now),raw);assert.equal(old.learningModel,undefined);
 assert.equal(A.snapshot(old,"hw.roles").p,.25);
 K.apply(old,{id:"legacy-step",topic:"hw.roles"});assert.equal(A.snapshot(old,"hw.roles").p,.39);
 K.answer(old,choice("previous"),true);const e=A.response(old,choice("previous"),true);assert.equal(e.weight,0);assert.equal(e.p,.39);
 assert.ok(A.validate(old.learningModel,C));
});
test("unlocked recommendations are deterministic read-only, no answers, no future topics, no repeated wrong items",()=>{
 const s=make(),before=clone(s),rec=E.recommendLearning(s,C,undefined,10);assert.deepEqual(s,before);assert.deepEqual(E.recommendLearning(s,C,undefined,10),rec);assert.ok(rec.length>0);
 for(const r of rec){assert.ok(E.unlocked(s,C,r.courseId));assert.ok(!("correct" in r)&&!("options" in r))}
 const first=rec[0],c=C.courses.find(c=>c.id===first.courseId),q=E.questionById(c,first.questionId);
 K.answer(s,q,false);const next=E.recommendLearning(s,C,undefined,10);assert.ok(!next.some(x=>x.questionId===first.questionId));
 assert.equal(E.recommendLearning(s,C,"binary").length,0);assert.throws(()=>E.startAdaptive(s,C,"binary"));
});
test("formal exam is invariant across knowledge probabilities; adaptive selection uses independent RNG and no grades",()=>{
 const a=make("same"),b=clone(a);A.response(b,choice("known"),true);
 const beforeA=a.rng,beforeB=b.rng;assert.equal(beforeA,beforeB);
 E.startExam(a,C,"hardware");E.startExam(b,C,"hardware");assert.deepEqual(a.active.questionIds,b.active.questionIds);assert.deepEqual(a.active.orders,b.active.orders);assert.equal(a.rng,b.rng);
 const s=make("same"),prior=s.rng,actions=s.actions,energy=s.energy;const grade=clone(s.courseStates.hardware);
 E.startAdaptive(s,C,"hardware");assert.equal(s.rng,prior);assert.equal(s.actions,actions-1);assert.equal(s.energy,energy-6);assert.equal(s.active.mode,"adaptive");
 const resume=E.restore(s,C,now);assert.deepEqual(resume,s);
 while(s.active.type==="exam"){const q=E.questionById(C.courses[0],s.active.questionIds[s.active.index]);E.answerExam(s,C,q.correct);assert.equal(E.correctionRemaining(s),0);E.advanceExam(s,C)}
 assert.equal(s.active.kind,"adaptive");assert.equal(s.active.score,100);assert.deepEqual(s.courseStates.hardware,grade);assert.equal(s.rng,prior);assert.ok(A.validate(s.learningModel,C));assert.deepEqual(E.restore(s,C,now),s);
});
test("actual adaptive wrong feedback mandatory steps, no formal score changes, actual wrong queue still corrected via review",()=>{
 const s=make();E.startAdaptive(s,C,"hardware");const q=E.questionById(C.courses[0],s.active.questionIds[0]),wrong=q.kind==="number"?q.correct+1:q.kind==="multi"?q.options.filter(o=>!q.correct.includes(o.id)).slice(0,1).map(o=>o.id):q.options.find(o=>o.id!==q.correct).id;
 E.answerExam(s,C,wrong);const p=E.learningStatus(s,q.topic).p;assert.equal(E.correctionRemaining(s),3);assert.throws(()=>E.advanceExam(s,C));
 E.confirmCorrection(s,0);const r=E.restore(s,C,now);assert.equal(E.correctionRemaining(r),2);
 E.confirmCorrection(r,1);E.confirmCorrection(r,2);assert.ok(E.learningStatus(r,q.topic).p>=p);E.advanceExam(r,C);
 while(r.active.type==="exam"){const item=E.questionById(C.courses[0],r.active.questionIds[r.active.index]);E.answerExam(r,C,item.correct);E.advanceExam(r,C)}
 assert.equal(r.courseStates.hardware.theory,null);assert.equal(r.knowledge[q.topic].questions[q.id].lastCorrect,false);assert.equal(r.active.kind,"adaptive");E.dismissResult(r,C);if(r.event)E.chooseEvent(r,C,"skip");assert.deepEqual(E.reviewQueue(r,C.courses[0]).map(q=>q.id),[q.id]);E.startReview(r,C,"hardware");assert.equal(r.active.mode,"review");E.answerExam(r,C,q.correct);E.advanceExam(r,C);assert.equal(r.courseStates.hardware.theory,null);assert.equal(E.reviewQueue(r,C.courses[0]).length,0);
});
test("restore rejects corrupted new model and tampered practice session without touching original",()=>{
 const s=make();E.startAdaptive(s,C,"hardware");const copy=clone(s);copy.active.questionIds[0]="invalid";assert.equal(E.restore(copy,C,now),null);
 const invalid=clone(s);invalid.learningModel.topics["hw.roles"]={p:5};assert.equal(E.restore(invalid,C,now),null);
 const original=clone(s);assert.deepEqual(E.restore(s,C,now),original);
});
