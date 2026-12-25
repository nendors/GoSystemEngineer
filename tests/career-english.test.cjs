"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),English=require("../assets/career-english"),K=require("../assets/career"),Demo=require("../assets/career-demo"),C=require("../assets/content"),E=require("../assets/engine"),Cal=require("../assets/calendar");
test("career reading maps to real project domains, source year gates, original independent English exercises",()=>{
 assert.equal(English.cards.length,5);assert.equal(new Set(English.cards.map(c=>c.id)).size,5);
 for(const c of English.cards){assert.ok(K.PROJECTS.some(p=>p.kind===c.domain&&p.year<=c.year),c.id);assert.ok(c.source.year<=c.year);assert.equal(c.source.kind,"original-summary");assert.ok(c.source.url.startsWith("https://"));assert.equal(c.choices.length,3);assert.ok(c.choices[c.correct]&&c.why);assert.ok(c.terms.length>=3&&c.diagram.length===3);}
 assert.deepEqual(English.available(1).map(c=>c.id),["career-etag-write"]);
 assert.ok(!English.available(52*8+1).some(c=>c.id==="career-ai-independent-measure"));
 assert.equal(English.available(52*9+1).length,5);
});
test("real demo graduation/career saves preserve resources and history; English first attempt and era validation",()=>{
 const outer=Demo.create(C,E,Cal,K,Date.parse("2026-12-25T10:00:00Z")),s=outer.career,baseline=structuredClone(s);
 assert.throws(()=>English.answer(s,"career-ai-independent-measure",2),/未开放/);
 assert.equal(English.answer(s,"career-etag-write",1).correct,false);assert.equal(English.answer(s,"career-etag-write",0).correct,true);
 assert.deepEqual(s.englishEvidence.cards["career-etag-write"],{firstChoice:1,firstCorrect:false,firstWeek:1,lastChoice:0,lastCorrect:true,lastWeek:1,attempts:2});
 const without=structuredClone(s);delete without.englishEvidence;assert.deepEqual(without,baseline);
 assert.deepEqual(K.restore(s).englishEvidence,s.englishEvidence);assert.deepEqual(E.restore(outer,C).career.englishEvidence,s.englishEvidence);
 const bad=structuredClone(s);bad.englishEvidence.cards["career-ai-independent-measure"]={...s.englishEvidence.cards["career-etag-write"]};assert.equal(K.restore(bad),null);
 const old=K.restore(baseline);assert.equal(old.englishEvidence,undefined);s.task={kind:"project"};assert.throws(()=>English.answer(s,"career-etag-write",0),/任务不可中断/);
});
