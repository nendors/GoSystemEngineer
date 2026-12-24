"use strict";
const fs=require("node:fs"),path=require("node:path"),{spawnSync}=require("node:child_process");
const root=path.resolve(__dirname,"..");
const required=["engine","university","constraint-variants","tutor-content","deep-content","direct-exam","mandatory-correction","retry-case-event","retry-gradient","week-recovery","cloud-save","pin-cloud-save","archive-codec","archive-cloud","career","career-ai-pilot","career-attitude","career-customer-network","career-customer-contract","career-compare","career-contract-choice","career-debt-heat","career-forecast","career-payment","career-timeline","career-workplan","career-capacity-borrow","career-continuation","career-continuation-balance","career-market-signals","career-staff-training","career-staff-balance"].map(t=>"tests/"+t+".test.cjs");
for(const file of required){if(!fs.existsSync(path.join(root,file)))throw Error("Missing mandatory release test "+file);console.log("RELEASE GATE "+file);const r=spawnSync(process.execPath,[file],{cwd:root,stdio:"inherit"});if(r.status!==0)throw Error("Release gate failed: "+file)}
console.log("PASS "+required.length+" deterministic release gate suites");
