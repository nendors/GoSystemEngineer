"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),English=require("../assets/english-reading"),E=require("../assets/engine"),C=require("../assets/content");
const now=Date.parse("2026-12-25T10:30:00Z"),make=()=>E.create(C,"english-evidence","Student",now);
test("historical source cards map to actual university topics and have valid independent English exercises",()=>{
 assert.equal(English.cards.length,11);assert.equal(new Set(English.cards.map(c=>c.id)).size,11);
 for(const card of English.cards){const course=C.courses.find(c=>c.topics.some(t=>t.id===card.topic));assert.ok(course,card.topic);assert.ok(card.source.year<=2010+Math.floor((course.term-1)/2),card.id);assert.match(card.source.url,/^https:\/\/www\.rfc-editor\.org\/info\/rfc\d+$/);assert.equal(card.source.kind,"original-summary");assert.equal(card.reading.length,2);assert.ok(card.terms.length>=3&&card.diagram.length>=3&&card.legend);assert.equal(new Set(card.choices).size,3);assert.ok(card.choices[card.correct]);assert.ok(card.why);}
});
test("English independent attempts do not change formal grades, technical mastery, resources or RNG; first answer is preserved",()=>{
 const s=make();assert.throws(()=>E.answerEnglish(s,C,"tcp-seq",0),/未开放/);s.courseStates.tcpip.learned=true;
 const baseline=structuredClone(s),first=E.answerEnglish(s,C,"tcp-seq",0);assert.equal(first.correct,false);
 assert.equal(E.answerEnglish(s,C,"tcp-seq",1).correct,true);
 const model=s.englishEvidence;assert.deepEqual(model.cards["tcp-seq"],{firstChoice:0,firstCorrect:false,firstWeek:1,lastChoice:1,lastCorrect:true,lastWeek:1,attempts:2});
 const without=structuredClone(s);delete without.englishEvidence;assert.deepEqual(without,baseline);
 assert.ok(English.validate(model,s.calendar.week));assert.equal(English.validate({...model,cards:{"tcp-seq":{...model.cards["tcp-seq"],firstCorrect:true}}},s.calendar.week),false);
 assert.ok(E.restore(JSON.stringify(s),C));assert.deepEqual(E.restore(JSON.stringify(s),C).englishEvidence,model);
});
test("legacy saves stay unmodified and cannot record while active formal exam/career",()=>{
 const s=make();const restored=E.restore(JSON.stringify(s),C);assert.ok(restored);assert.equal(restored.englishEvidence,undefined);
 s.courseStates.tcpip.learned=true;s.active={type:"exam"};assert.throws(()=>E.answerEnglish(s,C,"tcp-seq",1),/不能/);s.active=null;s.careerActive=true;assert.throws(()=>E.answerEnglish(s,C,"tcp-seq",1),/不能/);
});
