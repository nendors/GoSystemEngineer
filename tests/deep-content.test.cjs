const assert=require("node:assert/strict"),C=require("../assets/content"),E=require("../assets/engine"),D=require("../assets/deep-content");
const ids=new Set(),prompts=new Set();
for(const c of C.courses){
 for(const t of c.topics){
  assert.ok(c.lesson.some(l=>l.topic===t.id),t.id+" missing lesson");
  assert.ok(t.requires.every(id=>C.courses.slice(0,C.courses.indexOf(c)+1).some(c=>c.topics.some(t=>t.id===id))));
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
assert.ok(ids.size>=3320);assert.ok(D.length>=109);
assert.equal(new Set(D.map(u=>u.course)).size,37);
assert.ok(C.courses.every(c=>D.some(u=>u.course===c.id)));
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
 "functions.quality-coverage-1":75,"functions.quality-branches-1":3,
 "sets.operations-union-1":107,"sets.operations-symdiff-1":33,"sets.operations-three-1":145,
 "sets.relations-cartesian-1":54,"sets.relations-functions-1":9,"sets.relations-injective-1":20,
 "sets.counting-choose-1":15,"sets.counting-pigeon-1":7,
 "algthink.invariants-remaining-1":6,"algthink.invariants-accum-1":105,
 "algthink.decompose-coin-1":2,"algthink.decompose-leaf-1":16,
 "algthink.measurement-quad-1":4,"algthink.measurement-amort-1":5,
 "fileio.streams-record-1":32,"fileio.streams-partial-1":128,"fileio.streams-chunks-1":8,
 "fileio.formats-count-1":107,"fileio.formats-byte-1":480,
 "fileio.recovery-retry-1":26,"fileio.recovery-space-1":190,
 "pointer.arithmetic-offset-1":1042,"pointer.arithmetic-distance-1":7,"pointer.arithmetic-alias-1":10,
 "pointer.lifetime-allocation-1":140,"pointer.lifetime-bound-1":85,
 "pointer.ownership-update-1":17,"pointer.ownership-copy-1":96,
 "struct.layout-layout-1":12,"struct.layout-padding-1":14,"struct.layout-recordarray-1":228,
 "struct.model-valid-1":123,"struct.model-average-1":410,
 "struct.serialization-size-1":105,"struct.serialization-remaining-1":70,
 "recursion.correctness-factorial-1":6,"recursion.correctness-steps-1":5,"recursion.correctness-calls-1":5,
 "recursion.trees-nodes-1":15,"recursion.trees-halves-1":6,"recursion.trees-stack-1":1152,
 "recursion.memo-fib-1":5,"recursion.memo-cache-1":10,
 "debug.diagnosis-errorrate-1":7,"debug.diagnosis-median-1":28,
 "debug.git-diverge-1":16,"debug.git-ahead-1":9,"debug.regression-bisect-1":3,"debug.regression-suite-1":105,
 "linear.representation-shift-1":7,"linear.representation-links-1":1080,"linear.representation-traverse-1":7,
 "linear.stack-size-1":6,"linear.stack-postfix-1":10,"linear.stack-depth-1":13,
 "linear.queue-tail-1":2,"linear.queue-head-1":2,"linear.queue-backlog-1":50,
 "trees.structure-perfect-1":3,"trees.structure-leaves-1":6,"trees.structure-completeheight-1":2,
 "trees.traversal-visits-1":51,"trees.traversal-width-1":4,"trees.search-chain-1":5,"trees.search-balanced-1":3,
 "sorting.properties-ties-1":10,"sorting.properties-adjacent-1":8,"sorting.algorithms-selection-1":15,
 "sorting.algorithms-inversions-1":4,"sorting.algorithms-merge-1":10,"sorting.binary-lower-1":1,
 "sorting.binary-upper-1":3,"sorting.binary-duplicates-1":6,
 "complexity.growth-ops-1":183,"complexity.growth-pair-1":126,"complexity.growth-logstep-1":4,
 "complexity.analysis-triangle-1":21,"complexity.analysis-resize-1":14,"complexity.analysis-stackmem-1":160,
 "complexity.experiment-throughput-1":57,"complexity.experiment-percentile-1":11,
 "process.states-util-1":80,"process.states-overhead-1":240,"process.scheduling-fcfs-1":5,
 "process.scheduling-turn-1":9,"process.scheduling-rr-1":9,"process.sync-lost-1":85,"process.sync-locktime-1":144,
 "memory.paging-offset-1":57,"memory.paging-physical-1":12413,"memory.paging-fragment-1":1892,
 "memory.replacement-fifo-1":5,"memory.replacement-lru-1":6,"memory.replacement-rate-1":7,
 "memory.diagnosis-average-1":108,"memory.diagnosis-shared-1":310,
 "tcpip.layers-payload-1":1460,"tcpip.layers-packets-1":3,"tcpip.layers-wire-1":63480,
 "tcpip.transport-ack-1":1300,"tcpip.transport-window-1":2800,"tcpip.transport-stream-1":270,
 "tcpip.performance-transfer-1":20,"tcpip.performance-bdp-1":100000,
 "netdiag.subnet-hosts-1":1022,"netdiag.subnet-network-1":128,"netdiag.subnet-broadcast-1":127,
 "netdiag.routing-prefix-1":28,"netdiag.routing-ttl-1":35,"netdiag.evidence-loss-1":7,"netdiag.evidence-success-1":51,
 "relmodel.keys-pairs-1":60,"relmodel.keys-duplicate-1":18,"relmodel.normalization-redundant-1":75,"relmodel.normalization-update-1":2,
 "relmodel.algebra-inner-1":48,"relmodel.algebra-left-1":90,
 "sqlquery.aggregation-count-1":83,"sqlquery.aggregation-mean-1":85,"sqlquery.aggregation-rank-1":8,
 "sqlquery.indexes-selectivity-1":6,"sqlquery.indexes-pages-1":20,"sqlquery.joins-nested-1":1600,"sqlquery.joins-offset-1":220,
 "transaction.acid-seats-1":57,"transaction.acid-log-1":960,"transaction.isolation-lost-1":80,"transaction.isolation-snapshot-1":24,
 "transaction.locking-wait-1":120,"transaction.locking-retries-1":14,
 "httpweb.protocol-cache-1":3200,"httpweb.protocol-rate-1":7,"httpweb.session-expiry-1":28,"httpweb.session-store-1":200,
 "httpweb.delivery-latency-1":160,"httpweb.delivery-compression-1":100,"httpweb.delivery-reuse-1":240,
 "requirements.elicitation-interviews-1":360,"requirements.elicitation-coverage-1":75,
 "requirements.modeling-table-1":7,"requirements.modeling-transitions-1":10,"requirements.modeling-trace-1":7,
 "requirements.change-pert-1":5,"requirements.change-capacity-1":6,
 "security.authorization-matrix-1":72,"security.authorization-review-1":77,
 "security.data-retention-1":70,"security.data-mask-1":1080,"security.data-integrity-1":97.5,
 "security.risk-score-1":10,"security.risk-residual-1":40,
 "testdelivery.design-product-1":24,"testdelivery.design-boundary-1":4,"testdelivery.design-passrate-1":85,
 "testdelivery.levels-runtime-1":270,"testdelivery.levels-reopen-1":35,
 "testdelivery.release-canary-1":50,"testdelivery.release-budget-1":75,"testdelivery.release-delta-1":3,
 "backup.objectives-rpo-1":35,"backup.objectives-rto-1":60,
 "backup.strategies-incremental-1":130,"backup.strategies-differential-1":112,"backup.strategies-copies-1":150,
 "backup.verification-copytime-1":30,"backup.verification-remaining-1":55,"backup.verification-missing-1":15,
 "architecture.boundaries-interfaces-1":15,"architecture.boundaries-change-1":28,
 "architecture.tradeoffs-cost-1":144,"architecture.tradeoffs-breakeven-1":12,"architecture.tradeoffs-score-1":23,
 "architecture.integration-backlog-1":30,"architecture.integration-drain-1":6,
 "capacity.workload-peak-1":30,"capacity.workload-cpu-1":2,"capacity.workload-little-1":30,
 "capacity.bottleneck-speedup-1":4,"capacity.bottleneck-savings-1":20,
 "capacity.storage-retention-1":720,"capacity.storage-bitrate-1":16,"capacity.storage-threshold-1":10,
 "reliability.availability-availability-1":99.5,"reliability.availability-downtime-1":10,"reliability.availability-mttr-1":15,
 "reliability.observability-errorrate-1":97,"reliability.observability-probe-1":20,
 "reliability.resilience-budget-1":550,"reliability.resilience-amplification-1":300,
 "virtual.isolation-memory-1":8,"virtual.isolation-vcpu-1":1.5,
 "virtual.deployment-hostcost-1":1350,"virtual.deployment-migration-1":20,"virtual.deployment-steps-1":45,
 "virtual.redundancy-nplus-1":4,"virtual.redundancy-remaining-1":400,
 "thesisreq.problem-improve-1":75,"thesisreq.problem-errors-1":6,
 "thesisreq.workflow-occupancy-1":228,"thesisreq.workflow-conflicts-1":4,
 "thesisreq.planning-critical-1":10,"thesisreq.planning-buffer-1":12,"thesisreq.planning-scope-1":6,
 "thesisdesign.context-contract-1":25,"thesisdesign.context-transfer-1":3200,
 "thesisdesign.schema-records-1":275,"thesisdesign.schema-seats-1":235,"thesisdesign.schema-overlap-1":30,
 "thesisdesign.quality-margin-1":33.3,"thesisdesign.quality-costper-1":5,
 "thesistest.traceability-reqcoverage-1":92.5,"thesistest.traceability-unpassed-1":12,
 "thesistest.consistency-reconcile-1":8,"thesistest.consistency-capacity-1":23,"thesistest.consistency-versions-1":113,
 "thesistest.release-recovery-1":60,"thesistest.release-slo-1":97.5,
 "defense.evidence-sampling-1":450,"defense.evidence-latency-1":30,
 "defense.handover-tasks-1":7,"defense.handover-effort-1":165,
 "defense.portfolio-evidence-1":15,"defense.portfolio-learning-1":7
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
// Cross-course, multi-seed assessment sampling acceptance: each course has a
// manageable 4–7 topics, which all must be represented in each 10-item test.
let draws=0;
for(const c of C.courses){
 const open=C.weeks.find(w=>w.required.includes(c.id)&&["full","theory","practice",undefined].includes(w.stage));
 for(let i=0;i<20;i++){
  const x=E.create(C,"sample-"+i+"-"+c.id,"抽题回归");
  x.calendar.week=open.week;x.calendar.maxDay=x.calendar.startDay+Math.floor((open.week-1)/52);x.calendar.dayStartWeek=1+Math.floor((open.week-1)/52)*52;E.startExam(x,C,c.id);
  const qs=x.active.questionIds.map(id=>c.exam.find(q=>q.id===id));
  assert.equal(qs.length,c.examSize);assert.equal(new Set(qs.map(q=>q.topic)).size,c.topics.length);
  const families=qs.filter(q=>q.family).map(q=>q.family);assert.equal(new Set(families).size,families.length);
  for(const d of ["基础","应用","综合"])if(c.exam.some(q=>q.difficulty===d))assert.ok(qs.some(q=>q.difficulty===d),c.id+" "+d);
  draws++;
 }
}
console.log("PASS: "+draws+" draws across all 37 courses, topics, available difficulty levels and independent numeric families.");
