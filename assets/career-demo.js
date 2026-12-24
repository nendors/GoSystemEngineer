(function(root,factory){const v=factory();if(typeof module==="object"&&module.exports)module.exports=v;else root.GSECareerDemo=v})(globalThis,function(){
"use strict";
// Only called by the visibly labelled, separate local preview sandbox.
// This generates a fictional demonstration graduate from the actual engine.
// It must never be presented as the player's campus achievement or sync to cloud.
function create(C,E,Cal,K,now=Date.now()){
 const base=now-3*Cal.DAY,clock=w=>base+Math.floor((w-1)/Cal.DAILY)*Cal.DAY,s=E.create(C,"fictional-career-demo","职业演示角色",base);
 const clear=()=>{if(s.event)E.chooseEvent(s,C,"skip")};
 function ready(){clear();while(s.actions<1||s.energy<15){E.act(s,C,s.actions<1?"remedial":"rest");clear()}}
 for(let w=1;w<=208;w++){const r=C.weeks.find(r=>r.week===w),stage=r.stage||"full";
  for(const id of r.required){const c=C.courses.find(c=>c.id===id),p=s.courseStates[id];
   if(stage==="learn"){ready();E.learn(s,C,id);clear();continue}
   if(p.theory===null){ready();E.startExam(s,C,id);for(const qid of s.active.questionIds){const q=c.exam.find(q=>q.id===qid);E.answerExam(s,C,q.correct);E.advanceExam(s,C)}E.dismissResult(s,C);clear()}
   if(stage!=="theory"&&p.practical===null){ready();E.startPractice(s,C,id);for(const st of c.practice.steps){E.answerPractice(s,C,st.correct);E.advancePractice(s,C)}E.dismissResult(s,C);clear()}
  }
  if(r.caseId&&!s.caseResults[r.caseId]?.passed){ready();E.startCase(s,C);E.answerCase(s,C,C.cases[r.caseId].correct);E.nextCase(s,C);clear()}
  E.advanceWeek(s,C,clock(w));if(w<208)E.advanceWeek(s,C,clock(w+1))
 }
 if(!s.graduation||!s.finished)throw Error("演示档案生成失败。");
 s.graduation.demo=true;s.career=K.create(s.graduation,{now,firstDay:K.day(now),seed:"fictional-career-demo"});s.career.graduateEvidence.demo=true;s.careerActive=true;s.demoSandbox=true;return s
}
return {create};
});
