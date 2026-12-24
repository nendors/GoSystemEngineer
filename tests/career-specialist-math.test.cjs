const assert=require("node:assert/strict"),C=require("../assets/career-content");
const periods=new Set(),buffers=new Set(),rates=new Set(),ratios=new Set();
for(let i=0;i<200;i++){
 const w=C.specialistSpec({id:"warehouse-"+i,kind:"reconciliation"});assert.ok(w.rows>=100&&w.rows<140);for(const k of ["aTotal","bTotal","aSuccess","bSuccess","num","den"])assert.ok(Number.isInteger(w[k])&&w[k]>0);
 assert.equal(w.aSuccess/w.aTotal,.9);assert.equal(w.bSuccess/w.bTotal,.8);assert.equal(w.num,w.aSuccess+w.bSuccess);assert.equal(w.den,w.aTotal+w.bTotal);assert.notEqual(w.num/w.den,.85);ratios.add(w.num+"/"+w.den);
 const t=C.specialistSpec({id:"timing-"+i,kind:"telemetry"});assert.equal(t.rate*t.period,1000);assert.ok(t.wcet<t.period);assert.equal(t.backlog,(t.rate-t.sync)*t.seconds);assert.ok(t.backlog>0);periods.add(t.period);buffers.add(t.backlog);rates.add(t.rate);
 assert.deepEqual(C.specialistSpec({id:"timing-"+i,kind:"telemetry"}),t);
}
assert.equal(periods.size,5);assert.equal(rates.size,5);assert.ok(buffers.size>=5&&ratios.size>=4);
console.log("PASS 200 independently linked synthetic project inputs; five consistent rates/periods, "+buffers.size+" buffer values, "+ratios.size+" weighted fractions, all deterministic and arithmetically valid.");
