const assert=require("node:assert/strict"),C=require("../assets/content"),E=require("../assets/engine"),D=require("../assets/deep-content");
const ids=new Set(),prompts=new Set();
for(const c of C.courses){
 for(const t of c.topics){
  assert.ok(c.lesson.some(l=>l.topic===t.id),t.id+" missing lesson");
  assert.ok(t.requires.every(id=>C.courses.some(c=>c.topics.some(t=>t.id===id))));
  for(const qid of t.questions)assert.equal(c.exam.find(q=>q.id===qid)?.topic,t.id);
 }
 for(const l of c.lesson)assert.ok(c.topics.some(t=>t.id===l.topic),l.title);
 for(const q of c.exam){
  assert.ok(!ids.has(q.id),q.id);ids.add(q.id);
  assert.ok(!prompts.has(q.prompt.trim()),q.prompt);prompts.add(q.prompt.trim());
  assert.equal(E.gradeQuestion(q,q.correct),true);
  if(q.kind==="number")assert.equal(E.gradeQuestion(q,q.correct+1),false);
 }
 assert.ok(c.examSize>=c.topics.length);
}
assert.ok(ids.size>=1047);assert.ok(D.length>=16);
for(const u of D){assert.ok(u.lesson.length>=3);assert.ok(u.exam.length>=10);assert.ok(u.lesson.every(l=>l.topic===u.id));}
function value(id){return C.courses.flatMap(c=>c.exam).find(q=>q.id===id).correct}
assert.equal(value("hardware.hierarchy-amat-1"),10);
assert.equal(value("hardware.hierarchy-blocks-2"),5);
assert.equal(value("hardware.execution-cpu-3"),1200);
assert.equal(value("hardware.execution-portion-1"),600);
assert.equal(value("binary.signed-sign-1"),-127);
assert.equal(value("binary.signed-encode-1"),244);
assert.equal(value("binary.signed-wrap-1"),37);
assert.equal(value("binary.encoding-utf8-1"),25);
assert.equal(value("binary.encoding-little-1"),13330);
// Representative answers independently calculated, not generated from the question solver.
const checked={
 "coding.expressions-quotient-1":-1,"coding.expressions-mixed-1":9,"coding.expressions-precedence-1":9,
 "coding.control-step-1":5,"coding.control-sum-1":42,"coding.control-nested-1":6,
 "coding.debug-boundary-1":3,"coding.debug-missing-1":13,
 "logic.algebra-table-1":8,"logic.algebra-or-1":4,"logic.algebra-exact-1":6,
 "logic.guards-andbits-1":2,"logic.guards-orbits-1":7,
 "logic.testing-missingrows-1":3,"logic.testing-andcoverage-1":7,
 "arrays.layout-addr-1":1036,"arrays.layout-matrix-1":68,"arrays.layout-rowstride-1":44,
 "arrays.algorithms-search-1":3,"arrays.algorithms-insert-1":5,"arrays.algorithms-pair-1":10,
 "arrays.bounds-slots-1":3,"arrays.bounds-charbuf-1":5,
 "functions.scope-value-1":37,"functions.scope-static-1":13,
 "functions.contracts-budget-1":0,"functions.contracts-budget-2":90,"functions.contracts-checkedadd-1":95,
 "functions.quality-coverage-1":75,"functions.quality-branches-1":3
};
for(const [id,ans] of Object.entries(checked))assert.equal(value(id),ans,id);
for(const u of D)for(const q of u.exam.filter(q=>q.kind==="multi")){
 assert.ok(q.correct.length>1 && q.correct.length<q.options.length,q.id);
 assert.equal(E.gradeQuestion(q,[...q.correct].reverse()),true,q.id);
 assert.equal(E.gradeQuestion(q,q.correct.slice(1)),false,q.id);
}
// A user who learned an old curriculum must not silently gain all new topic evidence.
const base={...C,courses:C.courses.map(c=>({...c,topics:c.topics.filter(t=>!t.deep),exam:c.exam.filter(q=>!c.topics.find(t=>t.id===q.topic)?.deep)}))};
const s=E.create(base,"depth-migrate","学生");
E.learn(s,base,"hardware");if(s.event)E.chooseEvent(s,base,"skip");
const old=E.restore(JSON.stringify(s),C);
assert.equal(old.courseStates.hardware.learned,true);
assert.equal(old.knowledge["hardware.hierarchy"],undefined);
const oldCash=old.cash,oldActions=old.actions;
E.learn(old,C,"hardware");
assert.equal(old.knowledge["hardware.hierarchy"].read,true);assert.equal(old.cash,oldCash);assert.equal(old.actions,oldActions);
assert.equal(E.knowledgeStatus(old,C.courses[0].topics.find(t=>t.id==="hardware.hierarchy")).level,0);
console.log("PASS: explicitly mapped textbook pages, prerequisites, question IDs, formulas, migration without fabricated mastery; "+ids.size+" questions.");
