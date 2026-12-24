(function(root,factory){const v=factory(typeof module==="object"&&module.exports?require("./calendar.js"):root.GSECalendar,typeof module==="object"&&module.exports?require("./knowledge.js"):root.GSEKnowledge,typeof module==="object"&&module.exports?require("./campus.js"):root.GSECampus);if(typeof module==="object"&&module.exports)module.exports=v;else root.GSEEngine=v})(globalThis,function(Calendar,Knowledge,Campus){
"use strict";
const VERSION=3;
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
function seedNumber(seed){let h=2166136261;for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0||1}
function random(s){let x=s.rng>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0||1;return s.rng/4294967296}
function shuffle(s,arr){let copy=arr.slice();for(let i=copy.length-1;i>0;i--){let j=Math.floor(random(s)*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}return copy}
function log(s,msg){s.log.unshift(msg);s.log=s.log.slice(0,12)}
function emptyCourse(){return {learned:false,theory:null,practical:null,theoryAttempts:0,practicalAttempts:0,mistakes:0,history:[]}}
function create(content,seed,name,now){const s={version:VERSION,calendar:Calendar.create(now),weekHistory:[],weekActionBudget:content.semester.actions,seed:String(seed),rng:seedNumber(seed),name:String(name||"新同学").slice(0,24),cash:1200,energy:80,relationship:0,actions:content.semester.actions,totalActions:content.semester.actions,used:0,finished:false,remedial:0,active:null,event:null,seenEvents:[],courseStates:{},log:["2010 年 9 月，带着行李走进校园。"]};
for(const c of content.courses)s.courseStates[c.id]=emptyCourse();Knowledge.init(s);Campus.init(s);return s}
function spend(s,actions,energy,cash=0){if(s.actions<actions)throw Error("本周行动不足，可申请补修行动。");if(s.energy<energy)throw Error("精力不足，先休息。");if(s.cash<cash)throw Error("资金不足。");s.actions-=actions;s.used+=actions;s.energy=clamp(s.energy-energy,0,100);s.cash-=cash}
function progress(c,rule){const theory=c.theory??0,practical=c.practical??0,total=Math.round(theory*.6+practical*.4);return{total,passed:c.learned&&c.theory!==null&&c.practical!==null&&theory>=rule.pass&&practical>=rule.practicalPass&&total>=rule.pass}}
function maybeEvent(s,content){if(s.event||s.active||s.finished||s.used-s.weekStartUsed<3||s.campusEvents.some(e=>e.week===s.calendar.week))return;
const remain=content.events.filter(e=>!s.seenEvents.includes(e.id)&&Campus.eligible(s,e));if(!remain.length)return;
s.event=remain[Math.floor(random(s)*remain.length)].id;s.seenEvents.push(s.event)}
function free(s){if(s.finished)throw Error("学期已结束。");if(s.active||s.event)throw Error("先完成正在进行的任务。")}
function weekRule(s,content){return content.weeks?.find(w=>w.week===s.calendar.week)}
function unlocked(s,content,id){return !!content.weeks?.some(w=>w.week<=s.calendar.week&&w.required.includes(id))||!!s.courseStates[id]?.learned}
function requireUnlocked(s,content,id){if(!unlocked(s,content,id))throw Error("本课程尚未开放。")}
function timeStatus(s,content,now){const time=Calendar.status(s.calendar,now),rule=weekRule(s,content),missing=(rule?.required||[]).filter(id=>!s.courseStates[id]||!progress(s.courseStates[id],content.semester).passed);
return {...time,rule,missing,canAdvance:!s.finished&&!s.active&&!s.event&&!!rule&&!missing.length&&(time.termWeek===Calendar.TERM?content.courses.every(c=>progress(s.courseStates[c.id],content.semester).passed):time.available>0)}}
function observe(s,now){Calendar.observe(s.calendar,now)}
function getCourse(content,id){const c=content.courses.find(c=>c.id===id);if(!c)throw Error("课程不存在。");return c}
function learn(s,content,id){free(s);requireUnlocked(s,content,id);const c=getCourse(content,id),state=s.courseStates[id];if(state.learned)return;spend(s,1,10);state.learned=true;Knowledge.read(s,c);log(s,"学习完成："+c.name+"。已获得考试资格。");maybeEvent(s,content)}
function startExam(s,content,id){free(s);requireUnlocked(s,content,id);const c=getCourse(content,id),p=s.courseStates[id];if(!p.learned)throw Error("先完成课程学习。");spend(s,1,10);p.theoryAttempts++;s.active={type:"exam",id,index:0,correct:0,questionIds:c.exam.map(q=>q.id),orders:c.exam.map(q=>shuffle(s,q.options.map(o=>o.id))),answers:[],feedback:null};log(s,"开始考试："+c.name+"。")}
function startReview(s,content,id){free(s);requireUnlocked(s,content,id);const c=getCourse(content,id),qs=Knowledge.review(s,c);if(!qs.length)throw Error("当前没有待复习的本课程题目。");s.active={type:"exam",mode:"review",id,index:0,correct:0,questionIds:qs.map(q=>q.id),orders:qs.map(q=>shuffle(s,q.options.map(o=>o.id))),answers:[],feedback:null};log(s,"错题与间隔复习："+c.name+"。")}
function answerExam(s,content,optionId){const t=s.active;if(t?.type!=="exam"||t.feedback)throw Error("当前不能作答。");const c=getCourse(content,t.id),q=c.exam.find(q=>q.id===t.questionIds[t.index]);if(!q.options.some(o=>o.id===optionId))throw Error("无效选项。");const correct=optionId===q.correct;if(correct)t.correct++;Knowledge.answer(s,q,correct);t.answers.push({question:q.id,option:optionId,correct});t.feedback={correct,text:q.explanation,correctId:q.correct};return t.feedback}
function advanceExam(s,content){const t=s.active;if(t?.type!=="exam"||!t.feedback)throw Error("请先作答。");if(t.index+1<t.questionIds.length){t.index++;t.feedback=null;return}
const c=getCourse(content,t.id),p=s.courseStates[t.id],score=Math.round(t.correct/t.questionIds.length*100);if(t.mode==="review"){s.active={type:"result",id:t.id,kind:"review",score,highest:p.theory,answers:t.answers};log(s,c.name+"复习 "+score+" 分（不修改考试成绩）。");return}p.theory=Math.max(p.theory??0,score);p.history.push({kind:"theory",score});s.active={type:"result",id:t.id,kind:"theory",score,highest:p.theory,answers:t.answers};log(s,c.name+"理论考试 "+score+" 分。")}
function startPractice(s,content,id){free(s);requireUnlocked(s,content,id);const c=getCourse(content,id),p=s.courseStates[id];if(!p.learned||p.theory===null||p.theory<content.semester.pass)throw Error("先通过理论考试。");spend(s,1,12);p.practicalAttempts++;s.active={type:"practice",id,index:0,mistakes:0,stepMistakes:0,successfulSteps:[],feedback:null,orders:c.practice.steps.map(t=>shuffle(s,t.options.map(o=>o.id)))};log(s,"进入实操："+c.practice.title+"。")}
function answerPractice(s,content,optionId){const t=s.active;if(t?.type!=="practice"||t.feedback)throw Error("当前不能作答。");const c=getCourse(content,t.id),step=c.practice.steps[t.index];if(!step.options.some(o=>o.id===optionId))throw Error("无效选项。");const correct=optionId===step.correct;if(!correct){t.mistakes++;t.stepMistakes=(t.stepMistakes||0)+1;s.energy=clamp(s.energy-4,0,100);s.courseStates[t.id].mistakes++}t.feedback={correct,text:step.feedback[optionId],option:optionId};return t.feedback}
function advancePractice(s,content){const t=s.active;if(t?.type!=="practice"||!t.feedback)throw Error("请先选择操作。");if(!t.feedback.correct){t.feedback=null;return}
const c=getCourse(content,t.id);if(!Array.isArray(t.successfulSteps))t.successfulSteps=[];if(t.stepMistakes===0)t.successfulSteps.push(c.practice.steps[t.index].id);t.stepMistakes=0;
if(t.index+1<c.practice.steps.length){t.index++;t.feedback=null;return}
const score=clamp(100-t.mistakes*20,0,100),p=s.courseStates[t.id];if(score>=content.semester.practicalPass)for(const st of c.practice.steps)if(t.successfulSteps.includes(st.id))Knowledge.apply(s,st);p.practical=Math.max(p.practical??0,score);p.history.push({kind:"practical",score});s.active={type:"result",id:t.id,kind:"practical",score,highest:p.practical,mistakes:t.mistakes};log(s,c.name+"实操 "+score+" 分，错误 "+t.mistakes+" 次。")}
function dismissResult(s,content){if(s.active?.type!=="result")throw Error("无结果可关闭。");s.active=null;maybeEvent(s,content)}
function act(s,content,type){free(s);if(s.recoveryMode&&["job","social"].includes(type))throw Error("补修行动只能用于学习、考核和恢复。");if(type==="rest"){spend(s,1,0);s.energy=clamp(s.energy+35,0,100);log(s,"休息恢复精力 35。")}else if(type==="job"){spend(s,1,12);s.cash+=100;log(s,"兼职收入 100 元。")}else if(type==="social"){spend(s,1,6,20);s.relationship+=3;Campus.bond(s,"roommate",2);log(s,"和室友交流学习心得，人际关系 +3，室友信任 +2。")}else if(type==="meal"){spend(s,1,0,25);s.energy=clamp(s.energy+45,0,100);log(s,"好好吃饭休息，精力 +45。")}else if(type==="remedial"){if(s.actions>0)throw Error("请先用完本周行动。");if(!timeStatus(s,content).missing.length)throw Error("本周必修已完成，不需要补修。");s.recoveryMode=true;s.remedial++;s.actions+=4;s.totalActions+=4;s.weekActionBudget+=4;s.energy=clamp(s.energy+30,0,100);log(s,"申请补修行动：增加 4 次行动，记录一次补修。")}else throw Error("未知行动。");maybeEvent(s,content)}
function chooseEvent(s,content,id){if(!s.event)throw Error("目前没有事件。");const ev=content.events.find(e=>e.id===s.event),choice=ev.choices.find(c=>c.id===id);if(!choice)throw Error("无效事件选项。");if(s.cash+(choice.cash||0)<0)throw Error("资金不足，请选择其他选项。");if(s.energy+(choice.energy||0)<0)throw Error("精力不足，请选择其他选项。");s.cash+=choice.cash||0;s.energy=clamp(s.energy+(choice.energy||0),0,100);s.relationship+=choice.relationship||0;Campus.mark(s,ev,choice);log(s,choice.log);s.event=null}
function report(s,content){return{courses:content.courses.map(c=>({id:c.id,name:c.name,...s.courseStates[c.id],...progress(s.courseStates[c.id],content.semester)})),cash:s.cash,energy:s.energy,relationship:s.relationship,used:s.used,remedial:s.remedial,seed:s.seed,people:s.people,knowledge:s.knowledge}}
function advanceWeek(s,content,now){free(s);observe(s,now);const t=timeStatus(s,content,now);
if(!t.rule)throw Error("本周内容尚未制作完成，不能跳过。");
if(t.missing.length)throw Error("请先完成本周必修学习、考试和实操。");
if(t.termWeek===Calendar.TERM){const rep=report(s,content);if(!rep.courses.every(c=>c.passed))throw Error("仍有课程或实操未通过。");s.finished=true;s.legacyResumed=true;log(s,"学期结束，成绩已经保存。");return rep}
if(t.available<1)throw Error("下一游戏周尚未解锁（北京时间每日零点）。");
s.weekHistory.push({week:s.calendar.week,cash:s.cash,energy:s.energy,relationship:s.relationship});
s.calendar.week++;s.weekStartUsed=s.used;s.recoveryMode=false;s.totalActions+=content.semester.actions;s.actions=content.semester.actions;s.weekActionBudget=content.semester.actions;s.energy=clamp(s.energy+25,0,100);log(s,"进入第 "+s.calendar.week+" 周；本周行动已刷新，精力 +25。");return timeStatus(s,content,now)}
function finish(s,content,now){if(s.calendar.week%Calendar.TERM!==0)throw Error("还未到学期结算周。");return advanceWeek(s,content,now)}
function resumeLegacy(s){if(!s.finished||!s.legacyCompleted||s.legacyResumed)throw Error("没有可续玩的旧版学期。");s.finished=false;s.legacyResumed=true;log(s,"旧版成绩已保留，继续新版周回合。")}
function restore(raw,content,now){try{
const v=typeof raw==="string"?JSON.parse(raw):JSON.parse(JSON.stringify(raw));
if(!v||![1,2,VERSION].includes(v.version)||!Number.isFinite(v.cash)||!Number.isFinite(v.energy)||!Number.isInteger(v.actions)||v.actions<0||typeof v.rng!=="number"||!Array.isArray(v.log)||!v.courseStates||typeof v.courseStates!=="object"||Array.isArray(v.courseStates)||!Object.keys(v.courseStates).length)return null;
if(v.version===1){v.version=VERSION;v.calendar=Calendar.create(now);v.weekHistory=[];v.weekActionBudget=v.totalActions;if(v.finished)v.legacyCompleted=true}
// Added courses get fresh records; prior grades and histories remain intact.
for(const c of content.courses){if(!Object.hasOwn(v.courseStates,c.id))v.courseStates[c.id]=emptyCourse();else {const p=v.courseStates[c.id];if(!p||typeof p.learned!=="boolean"||!Array.isArray(p.history)||![p.theory,p.practical].every(n=>n===null||(Number.isFinite(n)&&n>=0&&n<=100)))return null}}
if(!Calendar.valid(v.calendar)||!Array.isArray(v.weekHistory)||!Number.isInteger(v.weekActionBudget)||v.weekActionBudget<1||v.actions>v.weekActionBudget)return null;
if(v.version!==VERSION)v.version=VERSION;
Knowledge.init(v);Campus.init(v);for(const c of content.courses)if(v.courseStates[c.id].learned)Knowledge.read(v,c);
// Older scores alone do not prove mastery of each individual question.
return v}catch(_){return null}}
return{create,learn,startExam,startReview,answerExam,advanceExam,startPractice,answerPractice,advancePractice,dismissResult,act,chooseEvent,report,finish,restore,progress,VERSION,observe,timeStatus,advanceWeek,unlocked,resumeLegacy,knowledgeStatus:Knowledge.status,reviewQueue:Knowledge.review};
});
