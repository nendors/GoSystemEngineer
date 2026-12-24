const assert=require("node:assert/strict"),A=require("../assets/archive-codec"),K=require("../assets/career"),g=require("./fixtures/graduation.cjs")().graduation,now=Date.parse("2026-12-24T06:00:00Z");
(async()=>{const c=K.create(g,{now,seed:"archive-test"}),root={version:3,name:"虚构测试",cash:1200,energy:80,actions:2,rng:1,log:[],courseStates:{hardware:{learned:true}},career:c};
 assert.equal(await A.pack(root),root);assert.deepEqual(await A.unpack(root),root);
 // Force compression for a real valid career shape; codec stress history is not a gameplay fixture.
 const wire=await A.pack(root,{threshold:1});assert.equal(wire.career.encoding,A.VERSION);assert.deepEqual(await A.unpack(wire),root);assert.equal(K.restore(wire.career),null);assert.deepEqual(K.restore((await A.unpack(wire)).career),c);
 const many={...root,career:{...c,history:Array.from({length:1040},(_,i)=>({week:i+1,summary:"虚构校务验收证据，完整保留原选择与时间线。".repeat(20),choices:[{id:"choice",cost:100+i,effort:2}]}))}};assert.ok(A.byteSize(many)>1048576);const packed=await A.pack(many);assert.ok(A.byteSize(packed)<A.WIRE_LIMIT);assert.deepEqual(await A.unpack(packed),many);assert.equal(many.career.history.length,1040);
 for(const malformed of [{...packed.career,encoding:"unknown"},{...packed.career,sha256:"0".repeat(64)},{...packed.career,bytes:1},{...packed.career,bytes:A.DECODE_LIMIT+1},{...packed.career,data:packed.career.data.slice(0,-8)+"!!!!AAAA"}])await assert.rejects(A.unpack({...packed,career:malformed}));
 assert.equal(root.career.history.length,0);console.log("PASS: lossless gzip wire, 1040-row synthetic stress, unknown format/length/digest/corruption reject, legacy raw unchanged, old runtime refuses wrapper; bytes", A.byteSize(many),A.byteSize(packed));
})().catch(e=>{console.error(e);process.exit(1)});
