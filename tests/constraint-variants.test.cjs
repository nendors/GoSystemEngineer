const assert=require("node:assert/strict"),C=require("../assets/content"),E=require("../assets/engine"),T=require("../assets/tutor"),c=C.courses[0];
const expected=[7,8.92,8.625,10,5,9,8,10,540,600,840,5,700,300,500,3],qs=c.exam.filter(q=>q.variantTier==="constraint");assert.equal(qs.length,expected.length);assert.equal(C.courses.reduce((sum,c)=>sum+c.exam.length,0),3462);assert.equal(c.legacyExam.length,16);
for(let i=0;i<qs.length;i++){const q=qs[i];assert.equal(q.correct,expected[i],q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(c,q.supersedes));assert.ok(!c.exam.some(x=>x.id===q.supersedes));assert.ok(T.teaching(c,q,q.correct+1).solution.length>=4)}
for(const f of new Set(qs.map(q=>q.family))){const variants=c.exam.filter(q=>q.family===f);assert.equal(variants.filter(q=>q.variantTier==="foundation").length,4);assert.equal(variants.filter(q=>q.variantTier==="constraint").length,4)}
const now=Date.parse("2026-12-24T06:00:00Z"),s=E.create(C,"archived-q","测试",now);const legacy=c.legacyExam[0];E.startExam(s,C,c.id);s.active.questionIds[0]=legacy.id;s.active.orders[0]=[];assert.equal(E.answerExam(s,C,legacy.correct+1).correct,false);for(let i=0;i<3;i++)E.confirmCorrection(s,i);s.active=E.restore(JSON.stringify(s),C,now).active;E.advanceExam(s,C);while(s.active.type==="exam"){const q=E.questionById(c,s.active.questionIds[s.active.index]);E.answerExam(s,C,q.correct);E.advanceExam(s,C)}E.dismissResult(s,C);if(s.event)E.chooseEvent(s,C,"skip");assert.ok(E.reviewQueue(s,c).some(q=>q.id===legacy.id));assert.equal(s.knowledge[legacy.topic].questions[legacy.id+"-v2"],undefined);assert.ok(s.knowledge[legacy.topic].questions[legacy.id]);console.log("PASS 4 families × 4 new constraints, independent expected answers, 3462 active count, legacy in-progress and wrong-only review, no fabricated advanced evidence.");
const binary=C.courses.find(c=>c.id==="binary"),bv=binary.exam.filter(q=>q.variantTier==="constraint"),bExpected=[63489,3900,2,535,65399,3098,-501,53036,4095,1096,2465,64,34,308,1,40,1993,-30409,42,129630];
assert.equal(bv.length,bExpected.length);assert.equal(binary.legacyExam.length,20);
for(let i=0;i<bv.length;i++){const q=bv[i];assert.equal(q.correct,bExpected[i],q.id);assert.ok(q.tutor.steps.length===3);assert.ok(E.questionById(binary,q.supersedes));assert.ok(!binary.exam.some(x=>x.id===q.supersedes));}
for(const f of new Set(bv.map(q=>q.family))){const variants=binary.exam.filter(q=>q.family===f);assert.equal(variants.filter(q=>q.variantTier==="foundation").length,4);assert.equal(variants.filter(q=>q.variantTier==="constraint").length,4)}
console.log("PASS: five binary families updated with 20 verified constraints, including sign extension, truncation, saturation, framing, byte order");
const coding=C.courses.find(c=>c.id==="coding"),cv=coding.exam.filter(q=>q.variantTier==="constraint"),cExpected=[-71,3,7,7,12.4,0.25,32,23,22,124,4,-64,5,3,10,1,12,16,14,0,18,35,3,33,6,12,39,12,9,54,72,56];
assert.equal(cv.length,cExpected.length);assert.equal(coding.legacyExam.length,32);
for(let i=0;i<cv.length;i++){const q=cv[i];assert.ok(Math.abs(q.correct-cExpected[i])<1e-9,q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(coding,q.supersedes));}
for(const f of new Set(cv.map(q=>q.family))){const variants=coding.exam.filter(q=>q.family===f);assert.equal(variants.filter(q=>q.variantTier==="foundation").length,4);assert.equal(variants.filter(q=>q.variantTier==="constraint").length,4)}
console.log("PASS: eight C families, 32 independently verified operator/loop/debug constraint variants");
const logic=C.courses.find(c=>c.id==="logic"),lv=logic.exam.filter(q=>q.variantTier==="constraint"),lExpected=[64,128,768,1022,32,240,192,31,64,7,35,91,16,8,1,16,3,54,5,60,29,166,712,222,31,3,2,512];
assert.equal(lv.length,lExpected.length);assert.equal(logic.legacyExam.length,28);
for(let i=0;i<lv.length;i++){const q=lv[i];assert.equal(q.correct,lExpected[i],q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(logic,q.supersedes))}
console.log("PASS: seven Boolean/bitmask/coverage families; 28 independently verified constraint variants");
const arrays=C.courses.find(c=>c.id==="arrays"),av=arrays.exam.filter(q=>q.variantTier==="constraint"),aExpected=[8268,9031,12180,28,44,168,104,191,16,72,2,440,21,8,11,14,6,17,0,8,100,992,741,1024,7,3,8,0,4,8,6,8];
assert.equal(av.length,aExpected.length);assert.equal(arrays.legacyExam.length,32);
for(let i=0;i<av.length;i++){const q=av[i];assert.equal(q.correct,aExpected[i],q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(arrays,q.supersedes))}
console.log("PASS: eight array families, 32 independently verified bounds/stride/atomic batch constraint variants");
const functions=C.courses.find(c=>c.id==="functions"),fv=functions.exam.filter(q=>q.variantTier==="constraint"),fExpected=[104,56,1071,121,13,7,7,30,5,10,120,10,8,40,207,35,90/140*100,85.5,118/150*100,92,18,5,10,8];
assert.equal(fv.length,fExpected.length);assert.equal(functions.legacyExam.length,24);
for(let i=0;i<fv.length;i++){const q=fv[i];assert.ok(Math.abs(q.correct-fExpected[i])<1e-9,q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(functions,q.supersedes))}
console.log("PASS: six function/contract/coverage families, 24 independently verified advanced variants");
const sets=C.courses.find(c=>c.id==="sets"),sv=sets.exam.filter(q=>q.variantTier==="constraint"),sExpected=[28,0,98,345,20,141,35,130,60,60,48,265,280,139,125,3744,25,64,62,13,24,56,96,168,11,378,17160,1365,19,19,1,991];
assert.equal(sv.length,sExpected.length);assert.equal(sets.legacyExam.length,32);
for(let i=0;i<sv.length;i++){const q=sv[i];assert.equal(q.correct,sExpected[i],q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(sets,q.supersedes))}
console.log("PASS: eight set/relation/counting families, 32 independently verified constraints");
const alg=C.courses.find(c=>c.id==="algthink"),gv=alg.exam.filter(q=>q.variantTier==="constraint"),gExpected=[8,3,-11,37,112,68,21,11,6,7,8,1,31,81,511,128,28/3,6,3.4,3,6,8,10,9];
assert.equal(gv.length,gExpected.length);assert.equal(alg.legacyExam.length,24);
for(let i=0;i<gv.length;i++){const q=gv[i];assert.ok(Math.abs(q.correct-gExpected[i])<1e-9,q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(alg,q.supersedes))}
console.log("PASS: six algorithm and cost-measurement families, 24 independently verified constraints");
const fileio=C.courses.find(c=>c.id==="fileio"),io=fileio.exam.filter(q=>q.variantTier==="constraint"),ioExpected=[39,31,3,10,652,833,440,123,5,23,6,2,89,363,90,468,720,697,44,1200,6,10,165,56,200,710,150,5];
assert.equal(io.length,ioExpected.length);assert.equal(fileio.legacyExam.length,28);
for(let i=0;i<io.length;i++){const q=io[i];assert.equal(q.correct,ioExpected[i],q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(fileio,q.supersedes))}
console.log("PASS: seven file I/O families, 28 real constraint variants; semester 1 all numeric families now 4+4");
const semester2Part1={
 pointer:[8264,12056,22,32060,6,-40,3,2,16,14,9,-15,444,24,512,1340,99,28,80,88,12,26,34,0,242,40,518,160],
 struct:[4,16,16,16,0,2,40,275,488,396,9,1152,57,1052,39,2,80-12/9,338/5,968,740/11,361,128,295,270,116,4,193,41]
};
for(const [id,expected] of Object.entries(semester2Part1)){
 const c=C.courses.find(c=>c.id===id),v=c.exam.filter(q=>q.variantTier==="constraint");
 assert.equal(v.length,expected.length);assert.equal(c.legacyExam.length,expected.length);
 for(let i=0;i<v.length;i++){const q=v[i];assert.ok(Math.abs(q.correct-expected[i])<1e-9,q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(c,q.supersedes));assert.ok(!c.exam.some(x=>x.id===q.supersedes))}
 for(const f of new Set(v.map(q=>q.family))){const a=c.exam.filter(q=>q.family===f);assert.equal(a.filter(q=>q.variantTier==="foundation").length,4);assert.equal(a.filter(q=>q.variantTier==="constraint").length,4)}
}
console.log("PASS: 14 pointer and struct families, 56 individually verified constraints");
const semester2Part2={
 recursion:[210,0,80,3840,14,4,9,-5,51,17,10,70,16,40,3,513,8,2047,544,13,508,-256,7136,59,54,199,287,4,2,200,200,7],
 debug:[21/11,400/49,7.2,6,72,3,50,10,12,31,15,24,81,0,17,35,6,9,270,128,3200/35,178,5,1050]
};
for(const [id,expected] of Object.entries(semester2Part2)){
 const c=C.courses.find(c=>c.id===id),v=c.exam.filter(q=>q.variantTier==="constraint");
 assert.equal(v.length,expected.length);assert.equal(c.legacyExam.length,expected.length);
 for(let i=0;i<v.length;i++){const q=v[i];assert.ok(Math.abs(q.correct-expected[i])<1e-9,q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(c,q.supersedes));assert.ok(!c.exam.some(x=>x.id===q.supersedes))}
 for(const f of new Set(v.map(q=>q.family))){const a=c.exam.filter(q=>q.family===f);assert.equal(a.filter(q=>q.variantTier==="foundation").length,4);assert.equal(a.filter(q=>q.variantTier==="constraint").length,4)}
}
console.log("PASS: recursion/debug 14 families, 56 independently verified constraints; semester 2 complete");
const semester3Part1={
 linear:[16,1,320,10,60,2048,72,1164,2,3,9,25,4,1,3,4,-13,105,156,3,120,1,13,88,3,4,4,4,3,1,1,0,69,73,4,8],
 trees:[31,504,128,510,32,124,37,21,18,63,126,126,296,144,300,707,512,64,9,7,35,9,56,16,1,15,10,1013]
};
for(const [id,expected] of Object.entries(semester3Part1)){
 const c=C.courses.find(c=>c.id===id),v=c.exam.filter(q=>q.variantTier==="constraint");
 assert.equal(v.length,expected.length);assert.equal(c.legacyExam.length,expected.length);
 for(let i=0;i<v.length;i++){const q=v[i];assert.ok(Math.abs(q.correct-expected[i])<1e-9,q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(c,q.supersedes));assert.ok(!c.exam.some(x=>x.id===q.supersedes))}
 for(const f of new Set(v.map(q=>q.family))){const a=c.exam.filter(q=>q.family===f);assert.equal(a.filter(q=>q.variantTier==="foundation").length,4);assert.equal(a.filter(q=>q.variantTier==="constraint").length,4)}
}
console.log("PASS: 16 linear and tree families, 64 independently checked constraints");
const semester3Part2={
 sorting:[9,15,8,15,1,511,45,9,69,0,25,745,4,7,12,5,8,1,55,552,5,2,2,3,5,7,3,2,12,5,13,3],
 complexity:[130,171,900,781,792,400,9450,1680,6,8190,27,65552,324,1128,2144,855,63,25,380,384,48,2272,4032,328,20,800/45,150/45,6,48,17,45,43]
};
for(const [id,expected] of Object.entries(semester3Part2)){
 const c=C.courses.find(c=>c.id===id),v=c.exam.filter(q=>q.variantTier==="constraint");
 assert.equal(v.length,expected.length);assert.equal(c.legacyExam.length,expected.length);
 for(let i=0;i<v.length;i++){const q=v[i];assert.ok(Math.abs(q.correct-expected[i])<1e-9,q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(c,q.supersedes));assert.ok(!c.exam.some(x=>x.id===q.supersedes))}
 for(const f of new Set(v.map(q=>q.family))){const a=c.exam.filter(q=>q.family===f);assert.equal(a.filter(q=>q.variantTier==="foundation").length,4);assert.equal(a.filter(q=>q.variantTier==="constraint").length,4)}
}
console.log("PASS: sorting/complexity 16 families with 64 independently verified constraints; semester 3 all numeric families");
const semester4Part1={
 process:[40,35,45,72.5,100,225,200/3,25,16,6,12,25/3,7,32.5,5,12/11,3,10,6,17,71,169,22,7,108,192,140,16],
 memory:[1,7,240,30720,70041,7747,3072,36,15476,1,0,288,2,6,8,56,3,6,25,32,4,70/12,5,6.41,56,.4,160,5,232,500,125,32]
};
for(const [id,expected] of Object.entries(semester4Part1)){
 const c=C.courses.find(c=>c.id===id),v=c.exam.filter(q=>q.variantTier==="constraint");
 assert.equal(v.length,expected.length);assert.equal(c.legacyExam.length,expected.length);
 for(let i=0;i<v.length;i++){const q=v[i];assert.ok(Math.abs(q.correct-expected[i])<1e-9,q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(c,q.supersedes));assert.ok(!c.exam.some(x=>x.id===q.supersedes))}
 for(const f of new Set(v.map(q=>q.family))){const a=c.exam.filter(q=>q.family===f);assert.equal(a.filter(q=>q.variantTier==="foundation").length,4);assert.equal(a.filter(q=>q.variantTier==="constraint").length,4)}
}
console.log("PASS: process scheduling/synchronization and paging/replacement 15 families, 60 verified constraints");
const semester4Part2={
 tcpip:[1140,1404,3,123200/1300,240,3,200,358,13654,28140,5800/1458,3000,700,4398,19200,90512,9000,2540,0,8,40,12,600,100,5,4.08,240,8,40,400000,8,250],
 netdiag:[60,28,3,4,113,208,0,31,206,1,255,14,12,31,24,26,40,170,30,10,600/180,700/397,4,1.5,10,455,8000/82,14]
};
for(const [id,expected] of Object.entries(semester4Part2)){
 const c=C.courses.find(c=>c.id===id),v=c.exam.filter(q=>q.variantTier==="constraint");
 assert.equal(v.length,expected.length);assert.equal(c.legacyExam.length,expected.length);
 for(let i=0;i<v.length;i++){const q=v[i];assert.ok(Math.abs(q.correct-expected[i])<1e-9,q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(c,q.supersedes));assert.ok(!c.exam.some(x=>x.id===q.supersedes))}
 for(const f of new Set(v.map(q=>q.family))){const a=c.exam.filter(q=>q.family===f);assert.equal(a.filter(q=>q.variantTier==="foundation").length,4);assert.equal(a.filter(q=>q.variantTier==="constraint").length,4)}
}
console.log("PASS: TCP/IP/network diagnosis 15 families, 60 independent constraints; all four semesters of first two university years complete");
const rel=C.courses.find(c=>c.id==="relmodel"),relExpected=[195,80,210,256,58,294,42,29,3840,5744,212,80,12,1,25,5,18,147,640,10,124,42,380,28],relVariants=rel.exam.filter(q=>q.variantTier==="constraint");
assert.equal(relVariants.length,relExpected.length);assert.equal(rel.legacyExam.length,relExpected.length);
for(let i=0;i<relVariants.length;i++){const q=relVariants[i];assert.equal(q.correct,relExpected[i],q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(rel,q.supersedes))}
console.log("PASS: relational keys, normalization, join semantics six families and 24 verified constraint variants");
const sql=C.courses.find(c=>c.id==="sqlquery"),sqlExpected=[29,1000,15,71,241/3,63,81,1690/19,3,9,1,12,2,20,82,12.5,100,2,24,20,500,444,84,200,150,4,29,12],sqlVariants=sql.exam.filter(q=>q.variantTier==="constraint");
assert.equal(sqlVariants.length,sqlExpected.length);assert.equal(sql.legacyExam.length,sqlExpected.length);
for(let i=0;i<sqlVariants.length;i++){const q=sqlVariants[i];assert.ok(Math.abs(q.correct-sqlExpected[i])<1e-9,q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(sql,q.supersedes))}
console.log("PASS: seven SQL aggregation, index cost and join/paging families; 28 verified constraints");
const semester5Part2={
 transaction:[26,86,30,6,1152,1120,16,960,44,160,41,60,38,102,54,6,135,200,180,60,48,30,28,1],
 httpweb:[1620,1380,100,40,3200/780,2500/350,3,24,20,35,40,26,500,760,360,0,58,80,240,115,182,4200,790,3,240,330,450,400/7]
};
for(const [id,expected] of Object.entries(semester5Part2)){
 const c=C.courses.find(c=>c.id===id),v=c.exam.filter(q=>q.variantTier==="constraint");
 assert.equal(v.length,expected.length);assert.equal(c.legacyExam.length,expected.length);
 for(let i=0;i<v.length;i++){const q=v[i];assert.ok(Math.abs(q.correct-expected[i])<1e-9,q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(c,q.supersedes));assert.ok(!c.exam.some(x=>x.id===q.supersedes))}
 for(const f of new Set(v.map(q=>q.family))){const a=c.exam.filter(q=>q.family===f);assert.equal(a.filter(q=>q.variantTier==="foundation").length,4);assert.equal(a.filter(q=>q.variantTier==="constraint").length,4)}
}
console.log("PASS: transaction and HTTP 13 families with 52 independent constraints; semester 5 complete");
const semester6Part1={
 requirements:[700,350,90,0,87.5,70,8,11500/120,6,105,384,9,27,22,1,34,6,76,12,22,5,2,16,9.6,7,0,3,3],
 security:[192,126,80,108,16,340,1200/90,7,58.8,180,60,1,560,9000,1350,480,98.4,76,10,97.75,5,3,10,16,67,87,21,47]
};
for(const [id,expected] of Object.entries(semester6Part1)){
 const c=C.courses.find(c=>c.id===id),v=c.exam.filter(q=>q.variantTier==="constraint");
 assert.equal(v.length,expected.length);assert.equal(c.legacyExam.length,expected.length);
 for(let i=0;i<v.length;i++){const q=v[i];assert.ok(Math.abs(q.correct-expected[i])<1e-9,q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(c,q.supersedes))}
 for(const f of new Set(v.map(q=>q.family))){const a=c.exam.filter(q=>q.family===f);assert.equal(a.filter(q=>q.variantTier==="foundation").length,4);assert.equal(a.filter(q=>q.variantTier==="constraint").length,4)}
}
console.log("PASS: requirements/security 14 families, 56 verified constraints and original IDs retained");
const semester6Part2={
 testdelivery:[40,90,60,197,1,1,7,4,37000/440,98,2200/24,8,290,470,240,140,71,38,87.5,36,120,20,900,80,15,65,10,160,200,3,4,4],
 backup:[17,35,20,90,5,51,180,35,380,224,1,140,130,65,896,238,360,160,240,56,80/3,68,40,840,45,70,77.5,25,17,14,96,16]
};
for(const [id,expected] of Object.entries(semester6Part2)){
 const c=C.courses.find(c=>c.id===id),v=c.exam.filter(q=>q.variantTier==="constraint");
 assert.equal(v.length,expected.length);assert.equal(c.legacyExam.length,expected.length);
 for(let i=0;i<v.length;i++){const q=v[i];assert.ok(Math.abs(q.correct-expected[i])<1e-9,q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(c,q.supersedes));assert.ok(!c.exam.some(x=>x.id===q.supersedes))}
 for(const f of new Set(v.map(q=>q.family))){const a=c.exam.filter(q=>q.family===f);assert.equal(a.filter(q=>q.variantTier==="foundation").length,4);assert.equal(a.filter(q=>q.variantTier==="constraint").length,4)}
}
console.log("PASS: testing, releases and backup 16 families, 64 constraints; semester 6 complete");
const semester7Part1={
 architecture:[6,36,14,72,50,72,69,200/3,100,264,45,228,15,7,-42,32,29,23/6,-2,0,56,0,10,4,20,10,25,15],
 capacity:[160,180,100,45,4,2.8,3.84,500/3,28.8,20,100,200,7/3,1.5,12,17.5,18,135,4,20/19,1260,900,270,720,40,36,225,3,15,12,40/3,100]
};
for(const [id,expected] of Object.entries(semester7Part1)){
 const c=C.courses.find(c=>c.id===id),v=c.exam.filter(q=>q.variantTier==="constraint");
 assert.equal(v.length,expected.length);assert.equal(c.legacyExam.length,expected.length);
 for(let i=0;i<v.length;i++){const q=v[i];assert.ok(Math.abs(q.correct-expected[i])<1e-9,q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(c,q.supersedes))}
 for(const f of new Set(v.map(q=>q.family))){const a=c.exam.filter(q=>q.family===f);assert.equal(a.filter(q=>q.variantTier==="foundation").length,4);assert.equal(a.filter(q=>q.variantTier==="constraint").length,4)}
}
console.log("PASS: architecture/capacity 15 families, 60 genuine verified constraints");
const semester7Part2={
 reliability:[98.375,297500/3000,119400/1198,10,15,5,20,60,110/3,150/7,50,260/14,95.25,98.8,8,118400/1200,30,31,90,120,550,450,4,320,350,80,4,500],
 virtual:[6,18,4,12,36/22,16,50,1,1800,14500,360,480,80,40,10,6,107,54,4,80,6,9,8,500,540,787.5,150,10]
};
for(const [id,expected] of Object.entries(semester7Part2)){
 const c=C.courses.find(c=>c.id===id),v=c.exam.filter(q=>q.variantTier==="constraint");
 assert.equal(v.length,expected.length);assert.equal(c.legacyExam.length,expected.length);
 for(let i=0;i<v.length;i++){const q=v[i];assert.ok(Math.abs(q.correct-expected[i])<1e-9,q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(c,q.supersedes));assert.ok(!c.exam.some(x=>x.id===q.supersedes))}
 for(const f of new Set(v.map(q=>q.family))){const a=c.exam.filter(q=>q.family===f);assert.equal(a.filter(q=>q.variantTier==="foundation").length,4);assert.equal(a.filter(q=>q.variantTier==="constraint").length,4)}
}
console.log("PASS: reliability and virtual deployment 14 families, 56 verified constraints; semester 7 complete");
const semester8Part1={
 thesisreq:[72.5,300,300/7,25,200/3,3.2,36,15,345,190,69,368,7,1,52,700/180,17,22,4,20,15,11,5,12,11,11,9,4500/56],
 thesisdesign:[60,70,16,12,2484,1212,884,5760,703,215,40,70,92,874,162,589,200,49,210,62,28.6,11.1,0,-20,5,4.8,4,50]
};
for(const [id,expected] of Object.entries(semester8Part1)){
 const c=C.courses.find(c=>c.id===id),v=c.exam.filter(q=>q.variantTier==="constraint");
 assert.equal(v.length,expected.length);assert.equal(c.legacyExam.length,expected.length);
 for(let i=0;i<v.length;i++){const q=v[i];assert.ok(Math.abs(q.correct-expected[i])<1e-9,q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(c,q.supersedes))}
 for(const f of new Set(v.map(q=>q.family))){const a=c.exam.filter(q=>q.family===f);assert.equal(a.filter(q=>q.variantTier==="foundation").length,4);assert.equal(a.filter(q=>q.variantTier==="constraint").length,4)}
}
console.log("PASS: capstone problem, workflow, planning, contract, schema and quality design fourteen families");
const semester8Part2={
 thesistest:[9700/102,80,4,100,55,3,7600/83,18,2,19,9,19,5,14,30,1,59,278,92,15,85,45,30,40,12,98,118600/1200,4],
 defense:[3000,420,900,2000,15,20,10/7,36,13,9,8,9,160,240,370,195,21,9,8,1000/54,11,13,1300/30,4]
};
for(const [id,expected] of Object.entries(semester8Part2)){
 const c=C.courses.find(c=>c.id===id),v=c.exam.filter(q=>q.variantTier==="constraint");
 assert.equal(v.length,expected.length);assert.equal(c.legacyExam.length,expected.length);
 for(let i=0;i<v.length;i++){const q=v[i];assert.ok(Math.abs(q.correct-expected[i])<1e-9,q.id);assert.ok(q.tutor.steps.length>=3);assert.ok(E.questionById(c,q.supersedes));assert.ok(!c.exam.some(x=>x.id===q.supersedes))}
 for(const f of new Set(v.map(q=>q.family))){const a=c.exam.filter(q=>q.family===f);assert.equal(a.filter(q=>q.variantTier==="foundation").length,4);assert.equal(a.filter(q=>q.variantTier==="constraint").length,4)}
}
const allFamilies=new Map();let archiveCount=0;
for(const course of C.courses){archiveCount+=course.legacyExam?.length||0;for(const q of course.exam)if(q.family){if(!allFamilies.has(q.family))allFamilies.set(q.family,[]);allFamilies.get(q.family).push(q)}}
assert.equal(allFamilies.size,261);assert.equal(archiveCount,1044);
for(const [family,qs] of allFamilies){assert.equal(qs.length,8,family);assert.equal(qs.filter(q=>q.variantTier==="foundation").length,4,family);assert.equal(qs.filter(q=>q.variantTier==="constraint").length,4,family);assert.equal(new Set(qs.map(q=>q.prompt)).size,8,family);assert.ok(qs.filter(q=>q.variantTier==="constraint").every(q=>q.id.endsWith("-v2")&&q.tutor.steps.length>=3),family)}
console.log("PASS: all eight semesters, all 261 numeric families with four foundation + four actual constraints; 1044 historical IDs retained, 3462 active questions");

// The player must not be forced to enter a long repeating decimal. Integers are strict.
for(const course of C.courses)for(const q of course.exam.filter(q=>q.kind==="number")){assert.ok(E.gradeQuestion(q,q.correct),q.id);assert.ok(E.gradeQuestion(q,q.correct.toFixed(2)),q.id+" two decimal rounding");assert.ok(!E.gradeQuestion(q,q.correct+0.02),q.id+" distinguish a two-hundredth error");if(Number.isInteger(q.correct))assert.ok(!E.gradeQuestion(q,q.correct+0.004),q.id+" integer precision")};
console.log("PASS: every numeric question accepts ordinary two-decimal rounding, strict integer answers, no rounding-only wrong feedback");
