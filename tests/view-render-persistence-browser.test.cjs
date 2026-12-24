const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const fixture=JSON.parse(fs.readFileSync(process.env.GSE_VIEW_FIXTURE)),key='gse-campus-preview-v1';
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox']});try{for(const viewport of [{width:375,height:667},{width:1280,height:800}]){
 const ctx=await b.newContext({viewport}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(({key})=>{const sg=Storage.prototype.getItem,ss=Storage.prototype.setItem,js=JSON.stringify;window.__counts={reads:0,writes:0,strings:0};window.__failSave=false;
  Storage.prototype.getItem=function(k){if(k===key)window.__counts.reads++;return sg.call(this,k)};
  Storage.prototype.setItem=function(k,v){if(k===key){window.__counts.writes++;if(window.__failSave)throw new DOMException('test quota failure','QuotaExceededError')}return ss.call(this,k,v)};
  JSON.stringify=function(v,...args){if(v?.calendar&&v?.courseStates&&v?.career)window.__counts.strings++;return js.call(this,v,...args)};
  window.__readRaw=()=>sg.call(localStorage,key);
 },{key});const now0=new Date();await p.clock.install({time:now0});await p.goto(pathToFileURL(path.resolve(__dirname,'../build/index.html')).href);
 await p.evaluate(({key,s})=>{localStorage.setItem(key,JSON.stringify(s));localStorage.setItem('gse-preview-clock-v1',String(Math.max(0,s.career.calendar.maxDay-GSECareer.day(Date.now()))));localStorage.setItem('gse-feedback-speed-v1','0')},{key,s:fixture.state});await p.reload();
 const raw=()=>p.evaluate(()=>__readRaw()),state=async()=>JSON.parse(await raw()).career,counts=()=>p.evaluate(()=>({...__counts})),reset=()=>p.evaluate(()=>{__counts={reads:0,writes:0,strings:0}}),nav=t=>p.locator('button[data-tab="career-'+t+'"]'),act=(a,id)=>p.locator('button[data-action="career-'+a+'"]'+(id!==undefined?'[data-id="'+id+'"]':''));
 const original=await raw();
 await reset();for(const tab of ['projects','ledger','people','growth','logs','week'])await nav(tab).click();assert.deepEqual(await counts(),{reads:0,writes:0,strings:0});assert.equal(await raw(),original);
 await nav('projects').click();await reset();await act('page',1).click();assert.equal(await raw(),original);assert.deepEqual(await counts(),{reads:0,writes:0,strings:0});
 // A calendar rollover caused by a real system-time observation must persist even on view-only navigation, with no extra week.
 const before=await state();await p.clock.setSystemTime(new Date(now0.getTime()+24*60*60*1000));await reset();await nav('ledger').click();const rollover=await state();assert.equal(rollover.calendar.maxDay,before.calendar.maxDay+1);assert.equal(rollover.calendar.week,before.calendar.week);assert.deepEqual(rollover.history,before.history);assert.ok((await counts()).writes>=1);
 await reset();await nav('week').click();assert.deepEqual(await counts(),{reads:0,writes:0,strings:0});
 const id=fixture.target;let guard=0;while(!await act('start','project|'+id).count()){assert.ok(++guard<100);await act('page',1).click()}
 await reset();await act('start','project|'+id).click();assert.ok((await counts()).writes>=1);assert.equal((await state()).task.projectId,id);await act('intro').click();
 for(let i=0;i<3;i++){const c=await state(),option=c.task.steps[i].options.find(o=>o.ok&&o.cost<=c.cash&&o.effort<=c.capacity&&o.effort*10<=c.energy);assert.ok(option);await reset();await act('answer',option.id).click();assert.ok((await counts()).writes>=1);assert.equal((await state()).task.feedback.ok,true);await act('next').click()}
 const receipt=await state();assert.equal(receipt.weekly.completed,true);assert.ok(receipt.projects.find(x=>x.id===id).quality.domainProof);await reset();await act('work-setup').click();assert.deepEqual(await counts(),{reads:0,writes:0,strings:0});
 const preFailure=await raw();await p.evaluate(()=>{__failSave=true});await act('work-plan','overtime').click();assert.equal(await raw(),preFailure,'failed save must preserve exact old bytes');
 await p.evaluate(()=>{__failSave=false});await reset();await nav('ledger').click();assert.ok((await counts()).writes>=1,'view navigation retries latest failed mutation');assert.equal((await state()).weekly.nextMode,'overtime');assert.deepEqual((await state()).history,receipt.history);
 await p.reload();assert.equal((await state()).weekly.nextMode,'overtime');assert.equal((await state()).projects.find(x=>x.id===id).quality.domainProof.type,'workflow-control');assert.deepEqual(errors,[]);console.log('PASS',viewport,'same-day view zero serialization/read/write, rollover persists, real three steps persist, write failure preserves and retry restores');await ctx.close();
 }}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
