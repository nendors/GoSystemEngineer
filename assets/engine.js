(function(root,factory){const v=factory(typeof module==="object"&&module.exports?require("./calendar.js"):root.GSECalendar,typeof module==="object"&&module.exports?require("./knowledge.js"):root.GSEKnowledge,typeof module==="object"&&module.exports?require("./campus.js"):root.GSECampus,typeof module==="object"&&module.exports?require("./attributes.js"):root.GSEAttributes,typeof module==="object"&&module.exports?require("./career.js"):root.GSECareer,typeof module==="object"&&module.exports?require("./learning-evidence.js"):root.GSELearningEvidence,typeof module==="object"&&module.exports?require("./adaptive-learning.js"):root.GSEAdaptiveLearning,typeof module==="object"&&module.exports?require("./english-reading.js"):root.GSEEnglishReading);if(typeof module==="object"&&module.exports)module.exports=v;else root.GSEEngine=v})(globalThis,function(Calendar,Knowledge,Campus,Attributes,Career,Learning,Adaptive,English){
"use strict";
const VERSION=3,CONTENT_REVISION="1.0";
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
function seedNumber(seed){let h=2166136261;for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0||1}
function random(s){let x=s.rng>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0||1;return s.rng/4294967296}
function shuffle(s,arr){let copy=arr.slice();for(let i=copy.length-1;i>0;i--){let j=Math.floor(random(s)*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}return copy}
function log(s,msg){s.log.unshift(msg);s.log=s.log.slice(0,12)}
function emptyCourse(){return {learned:false,theory:null,practical:null,theoryAttempts:0,practicalAttempts:0,mistakes:0,history:[]}}
function create(content,seed,name,now){const s={version:VERSION,contentRevision:CONTENT_REVISION,calendar:Calendar.create(now),weekHistory:[],weekActionBudget:content.semester.actions,seed:String(seed),rng:seedNumber(seed),name:String(name||"新同学").slice(0,24),cash:1200,energy:80,relationship:0,actions:content.semester.actions,totalActions:content.semester.actions,used:0,finished:false,remedial:0,active:null,event:null,seenEvents:[],courseStates:{},caseResults:{},termReports:[],graduation:null,log:["2010 年 9 月，带着行李走进校园。"]};
for(const c of content.courses)s.courseStates[c.id]=emptyCourse();Knowledge.init(s);Campus.init(s);Attributes.init(s);Campus.titleState(s,1);return s}
function spend(s,actions,energy,cash=0){if(s.actions<actions)throw Error("本周行动不足，可申请补修行动。");if(s.energy<energy)throw Error("精力不足，先休息。");if(s.cash<cash)throw Error("资金不足。");s.actions-=actions;s.used+=actions;s.energy=clamp(s.energy-energy,0,100);s.cash-=cash}
function answerEnglish(s,content,id,choice){if(s.finished||s.careerActive||s.active||s.event)throw Error("当前不能进行独立英文练习");const c=English.byId(id),course=c&&content.courses.find(x=>x.topics.some(t=>t.id===c.topic));if(!course||!unlocked(s,content,course.id))throw Error("英文阅读知识点未开放");return English.record(s,id,choice)}
function progress(c,rule){const theory=c.theory??0,practical=c.practical??0,total=Math.round(theory*.6+practical*.4);return{total,passed:c.theory!==null&&c.practical!==null&&theory>=rule.pass&&practical>=rule.practicalPass&&total>=rule.pass}}
function maybeEvent(s,content){if(s.event||s.active||s.finished||s.weekClosed||s.used-s.weekStartUsed<Campus.threshold(s)||s.campusEvents.some(e=>e.week===s.calendar.week))return;
const remain=content.events.filter(e=>!s.seenEvents.includes(e.id)&&Campus.eligible(s,e));if(!remain.length)return;
s.event=remain[Math.floor(random(s)*remain.length)].id;s.seenEvents.push(s.event)}
function free(s,allowClosed=false){if(s.finished)throw Error("学期已结束。");if(s.active||s.event)throw Error("先完成正在进行的任务。");if(s.weekClosed&&!allowClosed)throw Error("本周已结算，等待下一周；仍可阅读或复习错题。")}
function weekRule(s,content){return content.weeks?.find(w=>w.week===s.calendar.week)}
const ranks={learn:1,theory:2,practice:3,full:3};
function stageOpen(s,content,id,stage="learn"){const n=stage==="theory"?1:(ranks[stage]||1),p=s.courseStates[id];if(stage==="learn"&&p?.learned)return true;if(stage==="theory"&&p?.theory!==null&&p?.theory!==undefined)return true;if(stage==="practice"&&p?.practical!==null&&p?.practical!==undefined)return true;return !!content.weeks?.some(w=>w.week<=s.calendar.week&&w.required.includes(id)&&(ranks[w.stage||"full"]||3)>=n)}
function unlocked(s,content,id){return stageOpen(s,content,id,"learn")}
function requireUnlocked(s,content,id,stage="learn"){if(!stageOpen(s,content,id,stage))throw Error("本课程相应阶段尚未开放。")}
function termCourses(s,content){const term=Calendar.status(s.calendar).term;return content.courses.filter(c=>(c.term||1)===term)}
function stagePassed(p,stage,rule){if(!p)return false;if(stage==="learn")return p.learned||(p.theory!==null&&p.theory>=rule.pass);if(stage==="theory")return p.theory!==null&&p.theory>=rule.pass;return progress(p,rule).passed}
function timeStatus(s,content,now){const time=Calendar.status(s.calendar,now,s.weekClosed),rule=weekRule(s,content),missing=(rule?.required||[]).filter(id=>!stagePassed(s.courseStates[id],rule.stage||"full",content.semester)),caseMissing=!!(rule?.caseId&&!s.caseResults?.[rule.caseId]?.passed);
return {...time,rule,missing,caseMissing,closed:s.weekClosed,canAdvance:!s.finished&&!s.active&&!s.event&&!!rule&&!missing.length&&!caseMissing&&(s.weekClosed?time.available>0:time.termWeek===Calendar.TERM?termCourses(s,content).every(c=>progress(s.courseStates[c.id],content.semester).passed):true)}}
function sampleExam(s,c){
 const pool=c.exam.slice(),target=Math.min(pool.length,Math.max(1,c.examSize||pool.length)),selected=[],groups=new Map();
 for(const q of pool){const k=q.topic||"general";if(!groups.has(k))groups.set(k,[]);groups.get(k).push(q)}
 for(const group of shuffle(s,[...groups.values()])){if(selected.length>=target)break;selected.push(shuffle(s,group)[0])}
 for(const difficulty of ["基础","应用","综合"]){if(selected.length>=target)break;if(!selected.some(q=>q.difficulty===difficulty)){const qs=pool.filter(q=>q.difficulty===difficulty&&!selected.includes(q)&&(!q.family||!selected.some(x=>x.family===q.family)));if(qs.length)selected.push(shuffle(s,qs)[0])}}
 const remaining=shuffle(s,pool.filter(q=>!selected.includes(q)));for(const q of remaining){if(selected.length>=target)break;if(q.family&&selected.some(x=>x.family===q.family))continue;selected.push(q)}
 for(const q of remaining){if(selected.length>=target)break;if(!selected.includes(q))selected.push(q)}
 return shuffle(s,selected);
}
function chooseStrategy(s,id){free(s);const r=Campus.chooseStrategy(s,id);log(s,"本学期成长策略："+r.name+"。");return r}
function startCase(s,content,extraId){free(s);const t=timeStatus(s,content),q=extraId?content.extraCases?.[extraId]:content.cases?.[t.rule?.caseId];if(!q||s.caseResults[q.id]?.passed)throw Error("当前没有待完成的综合案例。");if(extraId){if(!stageOpen(s,content,q.course,"theory")||s.courseStates[q.course]?.theory<content.semester.pass||s.courseStates[q.course]?.theory===null)throw Error("先通过关联课程理论考试。")}else if(t.missing.length)throw Error("先完成本周前置任务。");spend(s,1,6);s.active={type:"case",id:q.id,extra:!!extraId,order:shuffle(s,q.options.map(o=>o.id)),feedback:null,wrong:0};log(s,"进入综合案例："+(q.title||q.prompt)+"。")}
function retryCost(s,task){task.stepMistakes=(task.stepMistakes||0)+1;const cost=task.stepMistakes===2?Math.min(s.energy,10):0;s.energy-=cost;return cost}
function guidedHelp(s,task,id,choice,explanation){if(task.feedback||(task.stepMistakes||0)<3)throw Error("三次尝试未通过后才可求助。");task.assistedSteps??=[];if(!task.assistedSteps.includes(id)){if(s.relationship>=1){s.relationship--;task.helpReceipt="消耗1点人际关系"}else if(s.cash>=500){s.cash-=500;task.helpReceipt="消耗500元"}else task.helpReceipt="资源不足，领取教学辅导（不计独立完成）";task.assistedSteps.push(id)}task.helpText="辅导："+choice+"。"+explanation+"；仍须亲自选择正确操作并完成验收。"+task.helpReceipt;return task.helpText}
function caseHelp(s,content){const t=s.active,q=content.cases?.[t?.id]||content.extraCases?.[t?.id];if(t?.type!=="case"||!q)throw Error("没有待处理案例。");return guidedHelp(s,t,q.id,q.options.find(o=>o.id===q.correct).text,q.explanation)}
function answerCase(s,content,id){const a=s.active,q=content.cases?.[a?.id]||content.extraCases?.[a?.id];if(a?.type!=="case"||a.feedback||!q||!q.options.some(o=>o.id===id))throw Error("不能作答。");const correct=id===q.correct;let cost=0;if(!correct){a.wrong++;cost=retryCost(s,a)}a.feedback={correct,option:id,text:q.explanation,correctId:q.correct,retryCost:cost};return a.feedback}
function nextCase(s,content){const a=s.active;if(a?.type!=="case"||!a.feedback)throw Error("先回答案例。");if(!a.feedback.correct){a.feedback=null;return} s.caseResults[a.id]={passed:true,wrong:a.wrong,week:s.calendar.week,...(a.assistedSteps?.length?{assisted:true}:{})};s.active=null;log(s,"综合案例验收通过。错误 "+a.wrong+" 次。");maybeEvent(s,content)}
function observe(s,now){Calendar.observe(s.calendar,now,s.weekClosed)}
function getCourse(content,id){const c=content.courses.find(c=>c.id===id);if(!c)throw Error("课程不存在。");return c}
function learn(s,content,id){const existing=s.courseStates[id];free(s,!!existing?.learned||existing?.theory>=content.semester.pass);requireUnlocked(s,content,id);const c=getCourse(content,id),state=s.courseStates[id];if(state.learned||state.theory>=content.semester.pass){state.learned=true;Knowledge.read(s,c);log(s,"完成补充阅读："+c.name+"。");return}spend(s,1,Math.max(1,10+(Campus.strategy(s).learn||0)));state.learned=true;Knowledge.read(s,c);log(s,"学习完成："+c.name+"。可随时进行理论考试。");maybeEvent(s,content)}
function startExam(s,content,id){free(s);requireUnlocked(s,content,id,"theory");const c=getCourse(content,id),p=s.courseStates[id];const questions=sampleExam(s,c);spend(s,1,Math.max(1,10+(Campus.strategy(s).exam||0)));p.theoryAttempts++;s.active={type:"exam",id,index:0,correct:0,questionIds:questions.map(q=>q.id),orders:questions.map(q=>shuffle(s,q.options.map(o=>o.id))),answers:[],feedback:null};log(s,"开始考试："+c.name+"。")}
// Read-only university index. The unlock predicate is centralized here so future views cannot leak later courses.
function searchKnowledge(s,content,{query="",wrongOnly=false}={}){const words=String(query).normalize("NFKC").toLocaleLowerCase().trim().split(/\s+/u).filter(Boolean),open=content.courses.filter(c=>unlocked(s,content,c.id)).flatMap(c=>(c.topics||[]).map(t=>({c,t,r:Knowledge.status(s,t)})));const rows=open.filter(({c,t,r})=>(!wrongOnly||r.due>0)&&words.every(w=>(c.name+" "+t.title+" "+t.id).normalize("NFKC").toLocaleLowerCase().includes(w))).sort((a,b)=>b.r.due-a.r.due||(a.c.term||1)-(b.c.term||1)||a.t.title.localeCompare(b.t.title,"zh-CN"));return {total:open.length,rows}}
// Optional normal practice, independent of formal exams and the existing wrong-only review queue.
function recommendLearning(s,content,id,limit=3){return Adaptive.recommendations(s,content.courses.filter(c=>(!id||c.id===id)&&unlocked(s,content,c.id)),{limit})}
function startAdaptive(s,content,id){
 free(s);requireUnlocked(s,content,id);const c=getCourse(content,id),plan=recommendLearning(s,content,id,3);
 if(!plan.length)throw Error("当前没有未尝试的新练习；可复习真实错题或阅读教材。");
 // Preflight sequence before spending. The normal learning action is explicit:
 // it uses a real action and energy but does not modify formal marks.
 if(s.learningModel?.sequence>=1000000)throw Error("学习练习次数已达安全上限");
 spend(s,1,6);const seq=Adaptive.nextSequence(s),local={rng:seedNumber(s.seed+"|adaptive|"+s.calendar.week+"|"+seq)};
 const qs=plan.map(r=>questionById(c,r.questionId));
 s.active={type:"exam",mode:"adaptive",id,index:0,correct:0,questionIds:qs.map(q=>q.id),orders:qs.map(q=>shuffle(local,q.options.map(o=>o.id))),answers:[],feedback:null,learningPlan:plan,learningSequence:seq};
 log(s,"开始独立学习练习："+c.name+"，不改变正式考试成绩。");
}
function startReview(s,content,id){free(s,true);requireUnlocked(s,content,id);const c=getCourse(content,id),qs=Knowledge.review(s,c);if(!qs.length)throw Error("当前没有待复习的本课程题目。");s.active={type:"exam",mode:"review",id,index:0,correct:0,questionIds:qs.map(q=>q.id),orders:qs.map(q=>shuffle(s,q.options.map(o=>o.id))),answers:[],feedback:null};log(s,"错题复习："+c.name+"。")}
function gradeQuestion(q,answer){
 if(q.kind==="multi"){
  if(!Array.isArray(answer)||!answer.length||new Set(answer).size!==answer.length||!answer.every(id=>q.options.some(o=>o.id===id)))throw Error("请至少选择一个有效选项。");
  return answer.length===q.correct.length&&answer.every(id=>q.correct.includes(id));
 }
 if(q.kind==="number"){
  if(typeof answer!=="number"&&typeof answer!=="string")throw Error("请输入数值。");const v=String(answer).trim();
  if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)||!Number.isFinite(Number(v))||v.length>32)throw Error("请输入有效数值。");
  // Unspecified non-integer answers accept normal two-decimal rounding.
  // Integer counts and an explicit per-question tolerance remain strict.
  const tol=q.tolerance??(Number.isInteger(q.correct)?0.000001:0.005000001);
  return Math.abs(Number(v)-q.correct)<=tol;
 }
 if(!q.options.some(o=>o.id===answer))throw Error("无效选项。");return answer===q.correct;
}
function questionById(c,id){return c.exam.find(q=>q.id===id)||c.legacyExam?.find(q=>q.id===id)}
function answerExam(s,content,optionId){const t=s.active;if(t?.type!=="exam"||t.feedback)throw Error("当前不能作答。");const c=getCourse(content,t.id),q=questionById(c,t.questionIds[t.index]);const correct=gradeQuestion(q,optionId);if(correct)t.correct++;const familyPrior=!!q.family&&[...c.exam,...(c.legacyExam||[])].some(other=>other.id!==q.id&&other.family===q.family&&s.knowledge?.[other.topic]?.questions?.[other.id]);const evidence=Adaptive.response(s,q,correct,{mode:t.mode==="review"?"review":t.mode==="adaptive"?"adaptive":"exam",legacyFamily:familyPrior});Knowledge.answer(s,q,correct);titles(s,content);t.answers.push({question:q.id,option:optionId,correct});t.feedback={correct,text:q.explanation,correctId:q.correct,...(!correct?{correctionStep:0,...(evidence?{modelEvidence:evidence}:{})}:{})};return t.feedback}
const CORRECTION_STEPS=3;
function correctionRemaining(s){const t=s.active;return t?.type==="exam"&&t.feedback?.correct===false?Math.max(0,CORRECTION_STEPS-(Number.isInteger(t.feedback.correctionStep)?t.feedback.correctionStep:0)):0}
function confirmCorrection(s,step){const t=s.active;if(!correctionRemaining(s)||!Number.isInteger(step)||step!==CORRECTION_STEPS-correctionRemaining(s))throw Error("请按顺序完成当前讲解步骤。");t.feedback.correctionStep=step+1;if(!correctionRemaining(s))Adaptive.correction(s,t.feedback.modelEvidence);return correctionRemaining(s)}
function advanceExam(s,content){const t=s.active;if(t?.type!=="exam"||!t.feedback)throw Error("请先作答。");if(correctionRemaining(s)>0)throw Error("必须逐步完成错题讲解。");if(t.index+1<t.questionIds.length){t.index++;t.feedback=null;t.selection=[];return}
const c=getCourse(content,t.id),p=s.courseStates[t.id],score=Math.round(t.correct/t.questionIds.length*100);if(t.mode==="adaptive"){s.active={type:"result",id:t.id,kind:"adaptive",score,highest:p.theory,answers:t.answers};log(s,c.name+"学习练习 "+score+" 分（不修改考试成绩）。");return}if(t.mode==="review"){s.active={type:"result",id:t.id,kind:"review",score,highest:p.theory,answers:t.answers};log(s,c.name+"复习 "+score+" 分（不修改考试成绩）。");return}p.theory=Math.max(p.theory??0,score);p.history.push({kind:"theory",score});titles(s,content);s.active={type:"result",id:t.id,kind:"theory",score,highest:p.theory,answers:t.answers};log(s,c.name+"理论考试 "+score+" 分。")}
function practiceDef(c,a){return a?.extra?c.extraPractice:c.practice}
function startPractice(s,content,id,extra=false){free(s);requireUnlocked(s,content,id,"practice");const c=getCourse(content,id),p=s.courseStates[id],lab=extra?c.extraPractice:c.practice;if(!lab)throw Error("该实操尚未开放。");if(p.theory===null||p.theory<content.semester.pass)throw Error("先通过理论考试。");spend(s,1,Math.max(1,12+(Campus.strategy(s).practice||0)));p.practicalAttempts++;s.active={type:"practice",id,extra,index:0,mistakes:0,stepMistakes:0,successfulSteps:[],feedback:null,stepIds:lab.steps.map(t=>t.id),orders:lab.steps.map(t=>shuffle(s,t.options.map(o=>o.id)))};log(s,"进入实操："+lab.title+"。")}
function practiceSteps(c,t){const lab=practiceDef(c,t);return t.stepIds?t.stepIds.map(id=>lab.steps.find(x=>x.id===id)):lab.steps}
function answerPractice(s,content,optionId){const t=s.active;if(t?.type!=="practice"||t.feedback)throw Error("当前不能作答。");const c=getCourse(content,t.id),step=practiceSteps(c,t)[t.index];if(!step.options.some(o=>o.id===optionId))throw Error("无效选项。");const correct=optionId===step.correct;let cost=0;Adaptive.response(s,step,correct,{mode:"practice",assisted:!!t.assistedSteps?.includes(step.id),repeat:(t.stepMistakes||0)>0});if(!correct){t.mistakes++;t.stepMistakes=(t.stepMistakes||0)+1;if(t.stepMistakes===2){cost=Math.min(10,s.energy);s.energy-=cost} s.courseStates[t.id].mistakes++;Learning.mistakes(s,c,step,optionId,t.extra)}t.feedback={correct,text:step.feedback[optionId],option:optionId,retryCost:cost};return t.feedback}
function practiceHelp(s,content){const t=s.active;if(t?.type!=="practice"||t.feedback||(t.stepMistakes||0)<3)throw Error("三次尝试未通过后才可求助。");t.assistedSteps??=[];const c=getCourse(content,t.id),step=practiceSteps(c,t)[t.index];if(!t.assistedSteps.includes(step.id)){if(s.relationship>=1){s.relationship--;t.helpReceipt="消耗1点人际关系"}else if(s.cash>=500){s.cash-=500;t.helpReceipt="消耗500元"}else t.helpReceipt="资源不足，领取教学辅导（不计独立完成）";t.assistedSteps.push(step.id)}t.helpText="辅导："+step.options.find(o=>o.id===step.correct).text+"。"+step.feedback[step.correct]+"；仍须亲自选择正确操作并完成验收。"+t.helpReceipt;return t.helpText}
function advancePractice(s,content){const t=s.active;if(t?.type!=="practice"||!t.feedback)throw Error("请先选择操作。");if(!t.feedback.correct){t.feedback=null;return}
const c=getCourse(content,t.id),steps=practiceSteps(c,t);if(!Array.isArray(t.successfulSteps))t.successfulSteps=[];if(t.stepMistakes===0&&!t.assistedSteps?.includes(steps[t.index].id))t.successfulSteps.push(steps[t.index].id);t.stepMistakes=0;t.helpText=null;t.helpReceipt=null;
if(t.index+1<steps.length){t.index++;t.feedback=null;return}
const score=clamp(100-t.mistakes*20,0,100),p=s.courseStates[t.id];if(score>=content.semester.practicalPass)for(const st of steps)if(t.successfulSteps.includes(st.id))Knowledge.apply(s,st);const k=t.extra?"extraPractical":"practical";p[k]=Math.max(p[k]??0,score);p.history.push({kind:k,score,assistedSteps:t.assistedSteps?.length||0});titles(s,content);s.active={type:"result",id:t.id,kind:"practical",extra:!!t.extra,score,highest:p[k],mistakes:t.mistakes,assistedSteps:t.assistedSteps?.length||0};log(s,(t.extra?"专项":"必修")+c.name+"实操 "+score+" 分，错误 "+t.mistakes+" 次。")}
function dismissResult(s,content){if(s.active?.type!=="result")throw Error("无结果可关闭。");s.active=null;maybeEvent(s,content)}
function activityOptions(s,content){const stats=Attributes.derive(s,content,Knowledge);return Campus.activities(s,stats[0].level,stats[5].level).map(o=>({...o,label:Campus.activityLabel(o),disabled:s.finished||s.weekClosed||s.actions<1||s.energy<o.energy||s.cash<o.cash||(s.recoveryMode&&!o.recovery)}))}
function act(s,content,type){free(s);if(type==="remedial"){
if(s.actions>0)throw Error("请先用完本周行动。");if(!timeStatus(s,content).missing.length&&!timeStatus(s,content).caseMissing)throw Error("本周必修已完成，不需要补修。");s.recoveryMode=true;s.remedial++;s.actions+=4;s.totalActions+=4;s.weekActionBudget+=4;s.energy=clamp(s.energy+30,0,100);s.lastActivity="补修增加4次行动，恢复精力。";log(s,s.lastActivity);maybeEvent(s,content);return;
}
const stats=Attributes.derive(s,content,Knowledge);const o=Campus.activities(s,stats[0].level,stats[5].level).find(x=>x.id===type);if(!o)throw Error("未知行动。");if(s.recoveryMode&&!o.recovery)throw Error("补修行动只能用于学习、考核和恢复。");
spend(s,1,o.energy,o.cash);
const roll=r=>r?r[0]+Math.floor(random(s)*(r[1]-r[0]+1)):0;
const earned=roll(o.cashGain),rel=roll(o.relationshipGain),eg=roll(o.energyGain),trust=roll(o.trustGain);
const oldEnergy=s.energy;s.energy=clamp(s.energy+eg,0,100);s.cash+=earned;s.relationship+=rel;if(earned)Attributes.earned(s,earned);
if(o.person)Campus.bond(s,o.person,trust);
const effect=[earned?"收入 ¥"+earned:"",rel?"人际 +"+rel:"",eg?"精力 +"+(s.energy-oldEnergy):"",o.cash?"花费 ¥"+o.cash:"",o.energy?"精力 −"+o.energy:"",o.person&&trust?s.people[o.person].name+" 信任 +"+trust:""].filter(Boolean).join("，");
s.lastActivity=o.title+"："+effect;log(s,s.lastActivity+"。");titles(s,content);maybeEvent(s,content);return {earned,rel,energy:s.energy-oldEnergy,trust};
}
function eventDef(s,content){if(!s.event)throw Error("目前没有事件。");const ev=content.events.find(e=>e.id===s.event);if(!ev)throw Error("事件内容不存在。");return ev}
function chooseEvent(s,content,id){const ev=eventDef(s,content);
 if(ev.challenge){
   if(id==="skip"){const started=!!s.eventTask;Campus.mark(s,ev,{id:started?"abort":"skip",log:started?"中止问题处理，已投入资源不退回。":"暂不参与，保留本周资源。"},{solved:false,wrong:s.eventTask?.wrong||0,steps:s.eventTask?.verified||[]});log(s,started?"中止："+ev.title+"；已投入资源不退回。":"暂不参与："+ev.title+"。");s.event=null;s.eventTask=null;return}
   if(s.eventTask)throw Error("事件正在处理中。");
   if(id!==ev.challenge.reward)throw Error("请选择开始处理或暂不参与。");
   const c=ev.choices.find(x=>x.id===id),cashCost=Math.max(0,-(c.cash||0)),energyCost=Math.max(0,-(c.energy||0));
   if(s.cash<cashCost||s.energy<energyCost)throw Error("资源不足，可暂不参与。");
   s.cash-=cashCost;s.energy-=energyCost;
   s.eventTask={id:ev.id,choice:id,index:0,wrong:0,feedback:null,verified:[],orders:ev.challenge.steps.map(st=>shuffle(s,st.options.map(o=>o.id)))};
   log(s,"开始解决："+ev.title+"。");return;
 }
 // Retain compatibility for non-challenge events added in future.
 const choice=ev.choices.find(c=>c.id===id);if(!choice)throw Error("无效事件选项。");if(s.cash+(choice.cash||0)<0)throw Error("资金不足。");if(s.energy+(choice.energy||0)<0)throw Error("精力不足。");s.cash+=choice.cash||0;s.energy=clamp(s.energy+(choice.energy||0),0,100);s.relationship+=choice.relationship||0;Campus.mark(s,ev,choice);titles(s,content);log(s,choice.log);s.event=null;
}
function eventHelp(s,content){const e=eventDef(s,content),t=s.eventTask;if(!t)throw Error("没有待处理的事件。");const st=e.challenge.steps[t.index];return guidedHelp(s,t,st.id,st.options.find(o=>o.id===st.correct).text,st.feedback[st.correct])}
function eventAnswer(s,content,id){const e=eventDef(s,content),t=s.eventTask;if(!t||t.feedback)throw Error("当前不能选择操作。");const st=e.challenge.steps[t.index];if(!st.options.some(o=>o.id===id))throw Error("无效选项。");const ok=id===st.correct;let cost=0;if(!ok){t.wrong++;cost=retryCost(s,t)}t.feedback={option:id,correct:ok,text:st.feedback[id],retryCost:cost};return t.feedback}
function eventNext(s,content){const e=eventDef(s,content),t=s.eventTask;if(!t?.feedback)throw Error("请先选择操作。");
 if(!t.feedback.correct){t.feedback=null;return}
 const st=e.challenge.steps[t.index];if(!t.verified.includes(st.id))t.verified.push(st.id);
 if(t.index+1<e.challenge.steps.length){t.index++;t.feedback=null;t.stepMistakes=0;t.helpText=null;t.helpReceipt=null;return}
 const c=e.choices.find(x=>x.id===t.choice);const reward={...c,cash:Math.max(0,c.cash||0),energy:Math.max(0,c.energy||0),relationship:Math.max(0,(c.relationship||0)-t.wrong),trust:Math.max(0,(c.trust||0)-t.wrong)};
 const oldEnergy=s.energy;s.cash+=reward.cash;s.energy=clamp(s.energy+reward.energy,0,100);s.relationship+=reward.relationship;
 const actual=[reward.cash?"收入 ¥"+reward.cash:"",reward.energy?"精力 +"+(s.energy-oldEnergy):"",reward.relationship?"人际 +"+reward.relationship:"",reward.person&&reward.trust?s.people[reward.person].name+" 信任 +"+reward.trust:""].filter(Boolean).join("，");
 reward.log="验收通过："+e.title+"；"+(actual||"没有额外数值回报")+"。错误操作 "+t.wrong+" 次。";
 Campus.mark(s,e,reward,{solved:true,analysis:!!e.challenge.analysis&&!t.assistedSteps?.length,wrong:t.wrong,steps:t.verified.slice(),...(t.assistedSteps?.length?{assisted:true}:{})});
 s.lastActivity=reward.log;log(s,reward.log);s.event=null;s.eventTask=null;titles(s,content);
 return {solved:true,reward,wrong:t.wrong};
}
function report(s,content){return{courses:content.courses.map(c=>({id:c.id,name:c.name,...s.courseStates[c.id],...progress(s.courseStates[c.id],content.semester)})),cash:s.cash,energy:s.energy,relationship:s.relationship,used:s.used,remedial:s.remedial,seed:s.seed,people:s.people,knowledge:s.knowledge}}
function semesterRecord(s,content,term){const cs=termCourses(s,content).map(c=>({id:c.id,name:c.name,theory:s.courseStates[c.id].theory,practical:s.courseStates[c.id].practical,...progress(s.courseStates[c.id],content.semester)}));return {term,week:s.calendar.week,courses:cs,average:cs.length?Math.round(cs.reduce((n,x)=>n+x.total,0)/cs.length):0,attributes:Attributes.derive(s,content,Knowledge),cash:s.cash,energy:s.energy,relationship:s.relationship}}
function weekRecovery(s,mode){free(s);if(!["normal","overtime","rest"].includes(mode))throw Error("无效作息策略。");if(mode==="rest"&&s.actions<2)throw Error("休息需要保留2次未使用行动。");s.weekRecoveryMode=mode;return mode}
function advanceWeek(s,content,now){free(s,true);observe(s,now);const t=timeStatus(s,content,now);
if(!t.rule)throw Error("本周内容尚未制作完成，不能跳过。");
if(t.missing.length||t.caseMissing)throw Error("请先完成本周必修学习、考试、实操或综合案例。");
if(!s.weekClosed){
 if(t.termWeek===Calendar.TERM&&!termCourses(s,content).every(c=>progress(s.courseStates[c.id],content.semester).passed))throw Error("本学期仍有课程未通过。");
 const mode=s.weekRecoveryMode||"normal";if(mode==="rest"&&s.actions<2)throw Error("休息方式需要两次剩余行动；可改选正常或加练。");const reserved=mode==="rest"?2:0;
 s.weekHistory.push({week:s.calendar.week,cash:s.cash,energy:s.energy,relationship:s.relationship,unusedActions:s.actions-reserved,...(mode!=="normal"?{recoveryMode:mode,reservedActions:reserved}:{})});s.actions=0;s.weekClosed=true;titles(s,content);log(s,"第 "+s.calendar.week+" 周已结算，剩余行动已放弃。");
 if(t.termWeek===Calendar.TERM){
  if(!s.termReports.some(r=>r.term===t.term))s.termReports.push(semesterRecord(s,content,t.term));
  if(t.term===(content.terms?.length||1)){
   s.finished=true;s.legacyResumed=true;s.graduation={year:content.terms?.length===8?2014:t.year,name:s.name,seed:s.seed,terms:s.termReports.slice(),attributes:Attributes.derive(s,content,Knowledge),cash:s.cash,relationship:s.relationship,people:JSON.parse(JSON.stringify(s.people)),titles:JSON.parse(JSON.stringify(s.titles)),strategies:{...s.termStrategies}};titles(s,content);s.graduation.titles=JSON.parse(JSON.stringify(s.titles));log(s,"大学阶段完成，毕业档案已保存。");return report(s,content)
  }
  log(s,"第 "+t.term+" 学期已结算，学期成绩保存。");return timeStatus(s,content,now);
 }
 return timeStatus(s,content,now);
}else if(t.available<1)throw Error("今日已达到52周上限，下一配额北京时间零点解锁。");
s.calendar.week++;s.weekClosed=false;s.weekStartUsed=s.used;s.recoveryMode=false;s.lastActivity="";const plan=Campus.strategy(s),previousMode=s.weekHistory.at(-1)?.recoveryMode||"normal",budget=content.semester.actions+(plan.weekActions||0)+(previousMode==="overtime"?1:0);delete s.weekRecoveryMode;s.totalActions+=budget;s.actions=budget;s.weekActionBudget=budget;s.energy=clamp(s.energy+(previousMode==="rest"?40:previousMode==="overtime"?10:25)+(plan.weekRecovery||0),0,100);log(s,"进入第 "+s.calendar.week+" 周，本周行动已刷新。");return timeStatus(s,content,now)}
function finish(s,content,now){if(s.calendar.week%Calendar.TERM!==0)throw Error("还未到学期结算周。");return advanceWeek(s,content,now)}
function resumeLegacy(s){if(!s.finished||!s.legacyCompleted||s.legacyResumed)throw Error("没有可续玩的旧版学期。");s.finished=false;s.legacyResumed=true;log(s,"旧版成绩已保留，继续新版周回合。")}
function restore(raw,content,now){try{
const v=typeof raw==="string"?JSON.parse(raw):JSON.parse(JSON.stringify(raw));
if(!v||![1,2,VERSION].includes(v.version)||!Number.isFinite(v.cash)||!Number.isFinite(v.energy)||!Number.isInteger(v.actions)||v.actions<0||typeof v.rng!=="number"||!Array.isArray(v.log)||!v.courseStates||typeof v.courseStates!=="object"||Array.isArray(v.courseStates)||!Object.keys(v.courseStates).length)return null;
const legacyV1=v.version===1;
if(v.version===1){v.version=VERSION;v.calendar=Calendar.create(now);v.weekHistory=[];v.weekActionBudget=v.totalActions;if(v.finished)v.legacyCompleted=true}
// Added courses get fresh records; prior grades and histories remain intact.
for(const c of content.courses){if(!Object.hasOwn(v.courseStates,c.id))v.courseStates[c.id]=emptyCourse();else {const p=v.courseStates[c.id];if(!p||typeof p.learned!=="boolean"||!Array.isArray(p.history)||![p.theory,p.practical].every(n=>n===null||(Number.isFinite(n)&&n>=0&&n<=100)))return null}}
if(!Calendar.valid(v.calendar)||!Array.isArray(v.weekHistory)||!Number.isInteger(v.weekActionBudget)||v.weekActionBudget<1||v.actions>v.weekActionBudget)return null;
Calendar.upgrade(v.calendar,!!v.weekClosed);
if(v.version!==VERSION)v.version=VERSION;
v.contentRevision=CONTENT_REVISION;
if(v.active?.type==="exam"&&v.active.feedback?.correct===false){const f=v.active.feedback;f.correctionStep=Number.isInteger(f.correctionStep)?clamp(f.correctionStep,0,3):Number.isFinite(f.correctionElapsed)?clamp(Math.floor(f.correctionElapsed/20000),0,2):0;delete f.correctionElapsed}
Knowledge.init(v);Campus.init(v);Attributes.init(v);if(!v.caseResults)v.caseResults={};if(!Array.isArray(v.termReports))v.termReports=[];if(v.graduation===undefined)v.graduation=null;for(const c of content.courses)if(v.courseStates[c.id].learned)Knowledge.read(v,c,{legacyOnly:true});
// Older scores alone do not prove mastery of each individual question.
if(legacyV1&&Array.isArray(v.active?.answers)&&(["exam"].includes(v.active.type)||v.active.type==="result"&&v.active.kind==="theory")){const c=content.courses.find(x=>x.id===v.active.id);for(const a of v.active.answers){const q=c?.exam.find(x=>x.id===a.question);if(q&&typeof a.correct==="boolean"&&gradeQuestion(q,a.option)===a.correct)Knowledge.answer(v,q,a.correct)}}
if(v.eventTask){const e=content.events.find(x=>x.id===v.event),t=v.eventTask;if(!e?.challenge||t.id!==e.id||t.choice!==e.challenge.reward||!Number.isInteger(t.index)||t.index<0||t.index>=e.challenge.steps.length||!Array.isArray(t.verified)||!Array.isArray(t.orders))return null}
if(v.career!==undefined){if(!Career||!Career.restore(v.career))return null;v.career=Career.restore(v.career);v.careerActive=!!v.careerActive}else if(v.careerActive)return null;
if(!Adaptive.validate(v.learningModel,content)||!English.validate(v.englishEvidence,v.calendar.week))return null;if(v.active?.mode==="adaptive"){const t=v.active,c=content.courses.find(x=>x.id===t.id);if(t.type!=="exam"||!c||!Array.isArray(t.questionIds)||!t.questionIds.length||t.questionIds.length>3||!t.questionIds.every(id=>!!c.exam.find(q=>q.id===id))||new Set(t.questionIds).size!==t.questionIds.length||!Number.isSafeInteger(t.index)||t.index<0||t.index>=t.questionIds.length||!Array.isArray(t.orders)||t.orders.length!==t.questionIds.length||!t.orders.every((order,i)=>{const opts=c.exam.find(q=>q.id===t.questionIds[i]).options.map(o=>o.id);return Array.isArray(order)&&new Set(order).size===order.length&&order.length===opts.length&&order.every(o=>opts.includes(o))})||!Array.isArray(t.answers)||t.answers.length!==(t.index+(t.feedback?1:0))||!t.answers.every((a,i)=>a.question===t.questionIds[i]&&typeof a.correct==="boolean"&&gradeQuestion(c.exam.find(q=>q.id===a.question),a.option)===a.correct)||t.correct!==t.answers.filter(a=>a.correct).length||!Array.isArray(t.learningPlan)||t.learningPlan.length!==t.questionIds.length||!t.learningPlan.every((p,i)=>p.courseId===c.id&&p.questionId===t.questionIds[i]&&p.topicId===c.exam.find(q=>q.id===p.questionId).topic&&["prerequisite","weak-topic","transfer","coverage"].includes(p.reason))||!Number.isSafeInteger(t.learningSequence)||t.learningSequence!==v.learningModel?.sequence)return null}Campus.titleState(v,Knowledge.ability(v,content).level);return v}catch(_){return null}}
function titles(s,content){const r=Campus.titleState(s,Knowledge.ability(s,content).level);if(r.gained.length)log(s,"解锁称号："+r.gained.join("、")+"。");return r}
function equipTitle(s,content,id){const r=Campus.equipTitle(s,id,Knowledge.ability(s,content).level);log(s,"佩戴称号："+r.name+"。");return r}
function attributes(s,content){return Attributes.derive(s,content,Knowledge)}
return{create,answerEnglish,searchKnowledge,recommendLearning,startAdaptive,learningStatus:Adaptive.snapshot,questionById,correctionRemaining,confirmCorrection,weekRecovery,learn,startExam,startReview,answerExam,advanceExam,startPractice,answerPractice,practiceHelp,advancePractice,startCase,answerCase,caseHelp,nextCase,chooseStrategy,strategyOptions:Campus.strategyOptions,strategy:Campus.strategy,stageOpen,semesterRecord,dismissResult,act,chooseEvent,eventAnswer,eventHelp,eventNext,report,finish,restore,progress,VERSION,gradeQuestion,practiceSteps,activityOptions,ability:Knowledge.ability,attributes,titles,equipTitle,observe,timeStatus,advanceWeek,unlocked,resumeLegacy,CONTENT_REVISION,knowledgeStatus:Knowledge.status,reviewQueue:Knowledge.review};
});
