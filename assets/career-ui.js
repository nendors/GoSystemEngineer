(function(root,factory){const v=factory(typeof module==="object"&&module.exports?require("./career"):root.GSECareer);if(typeof module==="object"&&module.exports)module.exports=v;else root.GSECareerUI=v})(globalThis,function(K){
"use strict";
const safe=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]),money=n=>"¥"+Math.round(Number(n)||0).toLocaleString("zh-CN"),clip=(n,a,b)=>Math.min(b,Math.max(a,n));
const stageLabels={discovery:"需求澄清",design:"方案设计",delivery:"实施与验证",acceptance:"待真实验收",active:"运行与演进",stable:"稳定维护"};
const nav=[["week","▣","本周"],["projects","▤","项目"],["people","♙","团队"],["growth","◇","成长"],["ledger","☰","经营"]];
function create({button,setScreen,$,top}){let tab="week",page=0,sub="default",evidence=false;
 const btn=(text,a,id,disabled=false,cls="subtle")=>button(text,"career-"+a,id,disabled,cls);
 function select(t){tab=nav.some(x=>x[0]===t)?t:"week";page=0;sub="default";evidence=false}
 function reset(){select("week")}
 function pager(label,count){const total=Math.max(1,count);page=clip(page,0,total-1);return '<div class="mobile-pager">'+btn("‹ 上一页","page",-1,page===0)+'<span>'+safe(label)+' '+(page+1)+'/'+total+'</span>'+btn("下一页 ›","page",1,page>=total-1)+'</div>'}
 function navHTML(s){return nav.map(([id,icon,label])=>'<button type="button" class="'+(tab===id?"selected":"")+'" data-tab="career-'+id+'" aria-current="'+(tab===id?"page":"false")+'" '+(s.task?"disabled":"")+'><span aria-hidden="true">'+icon+'</span>'+label+'</button>').join("")}
 function hud(s,t,storageOK){
  $("player").textContent=s.name+" · "+s.role;$("eraYear").textContent=" · "+(s.finished?2019:t.year);$("term").textContent=s.company.name+" · 第"+t.week+"/260周";
  $("mobileHud").innerHTML='<div class="hud-week"><b>'+(s.finished?2019:t.year)+'</b><span>工作 '+t.week+'/260</span></div><div><small>公司资金</small><b>'+money(s.cash)+'</b></div><div><small>精力</small><b>'+s.energy+'</b></div><div><small>产能</small><b>'+s.capacity+'</b></div><div><small>信任</small><b>'+s.trust+'</b></div><div><small>专业</small><b>Lv.'+K.attributes(s)[0].level+'</b></div>';
  $("mobileNav").innerHTML=navHTML(s);$("saveStatus").textContent=storageOK?"已本地存档":"存档不可用";
  $("log").innerHTML=s.log.slice(-10).map(x=>'<li>'+safe(x)+'</li>').join("");
  $("stats").innerHTML='<div class="stat"><span>公司现金</span><strong>'+money(s.cash)+'</strong></div><div class="stat"><span>团队信任</span><strong>'+s.trust+'</strong></div><div class="stat"><span>项目</span><strong>'+s.projects.length+'</strong></div>';
 }
 function card(s,t){
  const active=s.projects.filter(p=>p.stage==="active").length,stable=s.projects.filter(p=>p.stage==="stable").length;
  return '<section class="week-card mobile-week career-week"><small>'+safe(s.role)+(s.graduateEvidence.demo?" · 独立演示档":"")+' · 模拟创业 '+safe(s.company.label)+'</small><h3>'+safe(s.company.name)+'</h3><p>'+safe((t.currentUnlocked?"本周可行动":"本周尚未解锁")+" · "+(t.available?"待推进 "+t.available+" 周":"下一周 "+t.nextUnlock))+'</p><div class="mobile-checklist"><span>总项目 '+s.projects.length+'</span><span>运行 '+active+'</span><span>稳定 '+stable+'</span></div></section>';
 }
 function week(s,t,now){
  if(s.finished){const accepted=s.projects.filter(p=>p.acceptedWeek!==null).length,stable=s.projects.filter(p=>p.stage==="stable").length;setScreen("2019 · 五年职业盘点",'<div class="mobile-result"><h3 class="pass">第一阶段职业篇完成</h3><p>260周实际任务 · 60月经营结算</p><p>验收 '+accepted+' 项 · 稳定 '+stable+' 项</p><p>公司现金 '+money(s.cash)+' · 岗位 '+safe(s.role)+'</p><p>欠款 '+money(s.company.arrears)+' · 周转债务 '+money(s.company.loan)+'</p></div><div class="mobile-action-grid">'+btn("导出职业档案","export",undefined,false,"primary")+btn("返回大学档案","campus")+'</div><p class="muted">这是前五年体验节点，不是职业终点。</p>');return}
  if(!t.currentUnlocked){setScreen("2014 · 等待开工",card(s,t)+'<p class="muted">毕业后新的游戏周按现实日解锁；测试版可使用上方日期控件。</p>'+btn("返回大学档案","campus"));return}
  if(s.weekClosed){setScreen("第 "+t.week+" 周 · 已结算",card(s,t)+'<div class="title-current"><strong>✓ 本周已结算</strong><small>'+safe(s.weekly?.result?.summary||"已保存验收记录")+'</small></div>'+btn("进入下一周","advance",undefined,t.available<1,"primary")+'<p class="muted">等待期间可以查看项目、人员与经营记录，不能重复领取收益。</p>');return}
  if(s.weekly?.completed){setScreen("第 "+t.week+" 周 · 验收成功",card(s,t)+'<div class="mobile-result"><h3 class="pass">✓ '+safe(s.weekly.result.title)+'</h3><p>'+safe(s.weekly.result.summary)+'</p><p>本周错误操作 '+s.weekly.mistakes+' 次；'+(s.weekly.optional?"额外服务已验收，到账 "+money(s.weekly.optional.receipt.income):"剩余行动可自主安排")+'</p></div><div class="mobile-action-grid">'+btn("提前结束本周","advance",undefined,false,"primary")+(s.weekly.optionalDone?"":btn("加做服务订单","optional",undefined,s.capacity<3||s.energy<30))+'</div>');return}
  const allTasks=K.availableTasks(s,now),tasks=allTasks.filter(x=>x.kind!=="service"&&x.kind!=="people"),pageSize=innerWidth<=430?1:2;
  const pages=Math.max(1,Math.ceil(tasks.length/pageSize));const pag=pager("项目周任务",pages);
  const opts=tasks.slice(page*pageSize,page*pageSize+pageSize).map(x=>'<article class="title-card career-task-card"><div><b>'+safe(x.label)+'</b><small>'+safe(x.priority>=4?"优先处理":x.kind==="service"?"验收后模拟服务到账":"证据 · 选方案 · 复测")+'</small></div>'+btn("选择","start",x.kind+"|"+(x.projectId||""),false,"primary")+'</article>').join("");
  const offer=s.offers[0];const offerFlag=offer?'<div class="strategy-strip"><span>新合同：'+safe(s.offers.length+"个候选合同")+" · "+safe(offer.name)+'</span>'+btn("比较合同","contract",offer.id)+'</div>':"";
  const quick=btn("服务订单（验收到账）","start","service|",false,"primary")+(allTasks.some(x=>x.kind==="people")?btn("团队沟通事项","start","people|"):"");
  const bridge=s.cash<2500&&s.company.loan<16000&&!s.weekly.bridged?btn("有限周转","bridge"):"";
  const recover=(s.energy<50||s.capacity<2)&&!s.weekly.recoveries?btn("应急休整","recover"):"";
  setScreen("第 "+t.week+" 周 · 经营决策",card(s,t)+offerFlag+pag+'<div class="title-grid">'+(opts||'<p class="muted">无待处理项目任务</p>')+'</div><div class="mobile-action-grid">'+quick+bridge+recover+'</div>'+'<p class="muted">完成一项实际任务和验收后才能结周。优先处理合同阶段、到期债务及容量告警。</p>')
 }
 function task(s){
  const t=s.task,st=t.steps[t.index],feedback=t.feedback;
  if(!t.introSeen||evidence){setScreen(t.title,'<div class="progress"><span>证据档案</span><span>第 '+t.week+' 周</span></div><div class="scenario">'+safe(t.brief)+'</div><div class="learning-block"><h3>工程手记</h3><p>'+safe(t.lesson)+'</p></div>'+btn(t.introSeen?"返回当前步骤":"进入证据处理","intro",undefined,false,"primary"));return}
  const buttons=st.options.map((o,i)=>btn(String.fromCharCode(65+i)+". "+o.text+(o.cost?" · ¥"+o.cost:"")+(o.effort?" / "+o.effort+"产能":""),"answer",o.id,!!feedback,"option")).join("");
  const fb=feedback?'<div class="mobile-answer-summary">你的操作：'+safe(st.options.find(x=>x.id===feedback.option)?.text)+'</div><div class="feedback '+(feedback.ok?"":"bad")+'" role="status"><b>'+(feedback.ok?"处理符合证据":"未达目标，需重新选择")+'</b><br>'+safe(feedback.text)+'</div>'+btn(feedback.ok?(t.index===t.steps.length-1?"完成验收":"下一步"):feedback.reroute?"返回缺失阶段":"重新选择","next",undefined,false,"primary"):'<div class="option-list">'+buttons+'</div>';
  const resources=!feedback?'<div class="row career-controls">'+btn("查看证据","evidence")+((s.energy<50||s.capacity<2)&&!s.weekly.recoveries?btn("应急休整","recover"):"")+(s.cash<2500&&s.company.loan<16000&&!s.weekly.bridged?btn("有限周转","bridge"):"")+(t.kind!=="service"?btn("延期，做服务单","defer"):"")+'</div>':"";
  setScreen(t.title,'<div class="progress"><span>步骤 '+(t.index+1)+'/'+t.steps.length+'</span><span>尝试错误 '+t.mistakes+'</span></div><h3>'+safe(st.title)+'</h3><p class="scenario">'+safe(st.prompt)+'</p>'+fb+resources)
 }
 const techLabels={idempotency:"幂等键",jobTable:"持久任务表",connectionPool:"受控连接池",jobPool:"隔离作业池",indexReview:"索引回归",queryPlanReview:"查询计划验证",batch:"批处理",cache:"版本化缓存",queryConsolidation:"查询合并",session:"会话契约",loadBalancer:"负载分配试点",migration:"兼容迁移",replica:"副本读取策略",recoveryPlan:"恢复演练",queue:"队列",deploymentPack:"部署制品",objectStore:"制品清单",freshness:"状态新鲜度",logs:"日志留存",capacityPlan:"容量方案",testData:"合成测试数据",retry:"有界重试"};
 function projectPage(s,t){const total=s.projects.length;const pag=pager("项目",total),p=s.projects.slice().reverse()[page],a=p.architecture,q=p.quality,age=t.week-p.startedWeek+1;
  setScreen("项目档案",pag+'<article class="card mobile-course career-project"><div class="icon">▧</div><div><small>'+safe(stageLabels[p.stage])+' · '+(p.scale==="small"?"小型":"大型")+'</small><h3>'+safe(p.name)+'</h3><p>'+safe(p.clientLabel)+' · '+safe(p.note)+'</p><small>第 '+age+'/'+p.life+' 周 · 合同 '+money(p.contract)+'</small></div><div class="career-metrics"><b>正确性 '+q.correct+'%</b><b>安全 '+q.security+'%</b><b>恢复 '+q.recovery+'%</b><b>容量 '+q.capacity+'/'+p.load+'</b><span>RPO '+(q.rpoHours??"待测")+'/'+p.rpo+'h</span><span>RTO '+(q.rtoMinutes??"待测")+'/'+p.rto+'m</span></div><div class="score">部署 '+safe(a.deployment==="single"?"单服务器":"多机分离")+' · '+a.nodes+' 节点 · 关系库 · '+(a.backup==="log+daily"?"日志+全量备份":a.backup?"独立备份":"待备份配置")+'</div><div class="career-metrics"><span>实施 '+p.deliveryProgress+'/'+p.deliveryTarget+' · 验收 '+p.milestones.length+'项</span><span>未清债务 '+p.debt.filter(d=>!d.resolved).length+'</span></div></article>'+(Object.keys(a).some(k=>techLabels[k])?'<div class="career-tech"><b>已采用 / 验证：</b>'+Object.keys(a).filter(k=>techLabels[k]).map(k=>'<span>'+safe(techLabels[k])+'</span>').join("")+'</div>':"")+'<p class="muted">业务正确、安全、恢复、容量均独立验收；项目达生命周期且无未清债务才进入稳定维护。</p>')
 }
 function people(s,t){const total=Math.ceil(s.people.length/3),pag=pager("团队",total);
  setScreen("创业团队",pag+'<div class="title-grid">'+s.people.slice(page*3,page*3+3).map(p=>'<article class="title-card"><div><b>'+safe(p.name)+'</b><small>'+safe(p.role)+'</small></div><b>信任 '+p.trust+'</b></article>').join("")+'</div><div class="title-current"><strong>团队能力 '+safe(s.company.label)+'</strong><small>本月固定开支 '+money(s.company.monthlyOverhead)+'；招聘增加产能和长期开支。</small></div>'+btn("招聘工程师 · ¥2,600","hire",undefined,!t.currentUnlocked||s.weekClosed||s.finished||s.weekly?.completed||s.people.length>=8||s.cash<15000||s.reputation<4||t.week<20))
 }
 function growth(s){setScreen("职业六维成长",'<div class="title-current"><strong>'+safe(s.role)+'</strong><small>大学真实毕业XP继承；职业验收证据继续积累。岗位还要求职责、项目、年代与成长条件。</small></div><div class="attribute-grid">'+K.attributes(s).map(a=>'<article class="attribute"><header><b>'+safe(a.name)+'</b><strong>Lv.'+a.level+'</strong></header><div class="meter"><span style="width:'+Math.round(100*(a.xp-a.current)/(a.next-a.current))+'%"></span></div><small>'+a.xp+' XP</small></article>').join("")+'</div><div class="mobile-action-grid">'+btn("导出职业档案","export")+btn("返回大学档案","campus")+'</div>')}
 function ledger(s){
  if(sub==="logs"){const total=Math.max(1,Math.ceil(s.log.length/4)),pag=pager("经营日志",total);setScreen("经营日志",pag+'<ol class="mobile-log">'+s.log.slice().reverse().slice(page*4,page*4+4).map(x=>'<li>'+safe(x)+'</li>').join("")+'</ol>'+btn("月度账单","ledger"));return}
  const total=Math.max(1,s.months.length),pag=pager("月账",total),m=s.months.slice().reverse()[page];
  setScreen("经营账簿",'<div class="title-current"><strong>公司现金 '+money(s.cash)+'</strong><small>未付开支 '+money(s.company.arrears)+' · 周转债务 '+money(s.company.loan)+'</small></div>'+pag+(m?'<div class="career-metrics"><b>第 '+m.month+' 月 / 第 '+m.week+' 周</b><b>期初 '+money(m.before)+'</b><b>维护收入 '+money(m.serviceIncome)+'</b><b>应付费用 '+money(m.overhead)+'</b><b>实际支付 '+money(m.paid)+'</b><b>偿还周转 '+money(m.loanRepayment)+'</b><b>期末 '+money(m.after)+'</b><b>未付 '+money(m.arrears)+'</b></div>':'<p class="muted">第一月结算后显示账单；项目回款及服务订单按实际验收计入。</p>')+btn("查看经营日志","logs"))
 }
 function contract(s){const idx=s.offers.findIndex(x=>x.id===sub),o=s.offers[idx];if(!o){sub="default";page=0;return false}setScreen("合同机会",'<div class="mobile-pager">'+btn("‹ 上一个","offer-page",-1,idx<=0)+'<span>候选 '+(idx+1)+'/'+s.offers.length+'</span>'+btn("下一个 ›","offer-page",1,idx>=s.offers.length-1)+'</div><section class="learning-block"><h3>'+safe(o.name)+'</h3><p>'+safe(o.clientLabel)+' · '+safe(o.note)+'</p><p>合同金额 '+money(o.contract)+' · 启动投入 '+money(o.startCost)+' · 目标 '+o.load+'请求/s · '+o.life+'周稳定周期</p><p>有效至第 '+o.expires+' 周；验收前不计尾款。</p></section><div class="mobile-action-grid">'+btn("接受合同","accept",o.id,s.cash<o.startCost+1000||s.projects.filter(p=>["discovery","design","delivery","acceptance"].includes(p.stage)).length>=Math.min(4,2+Math.max(0,s.people.length-3)),"primary")+btn("放弃机会","decline",o.id)+btn("返回本周","back")+'</div>');return true}
 function draw(s,now,storageOK){const t=K.time(s,now);hud(s,t,storageOK);if(s.task){task(s);return}if(tab==="week"&&sub!=="default"&&contract(s))return;if(tab==="projects")projectPage(s,t);else if(tab==="people")people(s,t);else if(tab==="growth")growth(s);else if(tab==="ledger")ledger(s);else week(s,t,now)}
 function action(s,a,id,now){switch(a){
  case "page":page+=Number(id);break;case "intro":s.task.introSeen=true;evidence=false;break;case "evidence":evidence=true;break;
  case "start":{const [kind,p]=id.split("|");K.startTask(s,kind,p||undefined,now);evidence=false;break}
  case "optional":K.startOptional(s,now);evidence=false;break;case "answer":K.answer(s,id,now);break;case "next":K.next(s,now);evidence=false;if(!s.task)reset();break;
  case "advance":K.advanceWeek(s,now);reset();break;case "recover":K.recover(s,now);break;case "bridge":K.bridge(s,now);break;
  case "defer":K.defer(s,now);evidence=false;break;case "hire":K.hire(s,now);break;
  case "contract":sub=id;break;case "offer-page":sub=s.offers[clip(s.offers.findIndex(o=>o.id===sub)+Number(id),0,s.offers.length-1)].id;break;case "accept":K.acceptOffer(s,id,now);reset();break;case "decline":K.declineOffer(s,id,now);reset();break;
  case "back":reset();break;case "logs":sub="logs";page=0;break;case "ledger":sub="default";page=0;break;
  default:return false
 }return true}
 return {draw,select,reset,action};
}
return {create};
});
