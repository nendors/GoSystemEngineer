const assert=require("node:assert/strict"),K=require("../assets/career"),g=require("./fixtures/graduation.cjs")().graduation,now=Date.parse("2026-12-24T06:00:00Z");
function second(s,label,id="other"){
 const spec=K.PROJECTS[0];
 s.offers.push({...spec,id,template:spec.id,contract:30000,load:40,startCost:3000,clientLabel:label,rpo:24,rto:120,expires:5,paymentTerms:{days:42,baseRisk:15,prepayment:30}});
 return K.acceptOffer(s,id,now);
}
const s=K.create(g,{now,seed:"isolated-customer"}),p=s.projects[0],first=K.contacts(s).find(c=>c.id===p.clientId);
assert.equal(first.id,"client");assert.equal(first.organization,p.clientLabel);
s.cash=100000;const other=second(s,"虚构测试学校"),c=K.contacts(s).find(c=>c.id===other.clientId);
assert.notEqual(c.id,first.id);assert.equal(s.people.length,3);assert.equal(s.capacity,6);assert.equal(s.customers.length,1);
const before=structuredClone(first),old=c.reliability;
K.startTask(s,"project",other.id,now);K.defer(s,now);assert.deepEqual(first,before);assert.equal(c.reliability,old-3);
assert.equal(c.memories.at(-1).week,1);assert.match(c.memories.at(-1).reason,/延后/);
assert.deepEqual(K.restore(s),s);
const oldSave=structuredClone(s);delete oldSave.customers;for(const p of oldSave.projects)delete p.clientId;delete oldSave.people.find(p=>p.id==="client").organization;
const migrated=K.restore(oldSave);assert.ok(migrated);const [m0,m1]=migrated.projects;assert.equal(m0.clientId,"client");assert.equal(m1.clientId,other.clientId);assert.deepEqual(K.contacts(migrated).find(p=>p.id==="client"),{...first,legacyAggregate:true});assert.deepEqual(K.contacts(migrated).find(p=>p.id===m1.clientId).memories,[]);
assert.equal(K.restore({...s,projects:s.projects.map(x=>({...x,clientId:"missing"}))}),null);
const repeated=K.create(g,{now,seed:"isolated-customer"});repeated.cash=100000;const r=second(repeated,other.clientLabel);assert.equal(r.clientId,other.clientId);assert.equal(K.contacts(repeated).find(x=>x.id===r.clientId).name,c.name);
console.log("PASS: stable per-organization customer IDs, separate attitude/history, no phantom engineer capacity, additive legacy migration and reject invalid association");

const again=K.restore({...s,offers:[{...s.projects[1],id:"repeat-organization",expires:5,clientId:undefined}]});
assert.ok(again);assert.equal(again.offers[0].clientId,other.clientId);assert.equal(again.customers.length,1);
const untouched=structuredClone(K.contacts(s));while(s.task){const st=s.task.steps[s.task.index],ok=st.options.find(o=>o.ok&&o.cost<=s.cash&&o.effort<=s.capacity&&o.effort*10<=s.energy);assert.ok(ok);K.answer(s,ok.id,now);K.next(s,now)}assert.deepEqual(K.contacts(s),untouched);
console.log("PASS: repeat organization reuses the same contact, generic services never misattribute client evidence.");
