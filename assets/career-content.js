(function(root,factory){const v=factory();if(typeof module==="object"&&module.exports)module.exports=v;else root.GSECareerContent=v})(globalThis,function(){
"use strict";
// Fictional education-system cases. Templates build concrete state-dependent
// evidence and a series of decisions; no real exam records or security schedules.
const opt=(id,text,ok,explanation,effect={},cost=0,effort=1)=>({id,text,ok,explanation,effect,cost,effort});
const step=(title,prompt,options)=>({title,prompt,options});
const wrong=(id,text,explanation)=>opt(id,text,false,explanation,{},0,0);
const check=(title,prompt,good,bad,reason)=>step(title,prompt,[opt("verify",good,true,reason,{},0,0),wrong("guess",bad,"确认结果需要可观察证据，而不是假设或忽略异常。")]);
const task=(id,title,brief,lesson,steps,outcome)=>({id,title,brief,lesson,steps,outcome});
const businessRules={
 documents:"已确认名单版本、每个有效报名键恰好一份制品、非授权读取拒绝、旧版本不被误用",
 registrations:"复合业务键唯一、限额原子扣减、取消后名额恢复、非授权资源拒绝",
 scheduling:"每个有效报名有且仅有一个合法座位，场次/考场/座位唯一，取消不占座",
 multitenant:"每校数据隔离、稳定业务键、提交与重试幂等、跨校越权拒绝",
 reconciliation:"输入批次可追溯、缺多异三类对账、同键差异人工复核、版本与权限一致",
 telemetry:"模拟设备稳定ID、重复事件去重、离线状态显式、陈旧记录不覆盖新版本",
 storage:"虚构视频对象完整、授权回放、保留期与存储量、缺失或错误对象可报告",
 status:"模拟交接事件版本单调、重复去重、状态新鲜度可见、有异常先人工核对",
 "event-consistency":"合成120条已提交业务记录与唯一投影一一对应，重放重复事件不得产生二次效果或遗漏",
 "remote-reporting":"48次模拟提交含5次重复、39次有效提交与4个版本冲突等待人工确认",
 "release-rollout":"独立试点10000请求错误≤10、P95≤300ms、回退≤5分钟、迁移兼容",
 "retention-archive":"120个合成对象中30个到期、5个冻结不得删，准确删除25个、保留95个，零越权、可恢复",
 "knowledge-assist":"100个合成知识库问题（80可答、20不可答），有证据回答≥72、无证据回答≤4、未知拒答≥19，引用及人工确认，不自动裁决",
 "assistant-governance":"虚构独立版本2留出集：80可答、20未知、20跨角色请求；有据回答≥74、无据≤4、未知拒答≥19、跨角色全拒、引用复验及人工确认",
 "cost-governance":"三个虚构租户的直接费用、共享分摊和总账一致，预算≤900模拟元，P95≤300ms，授权隔离；不凭预计节省记现金",
 "workflow-control":"60个合成待办请求，10重放；50唯一中32合法执行、12等待人工、6非法拒绝，唯一审计齐全、无重复生效和自动审批、可回退"

};
const rule=kind=>kind==="assistive"?"合成样本评估、召回率至少90%、假阳性率不超过5%、人工独立复核且不自动裁决":businessRules[kind]||"业务键、授权、状态与版本一致";
const q=(p,key)=>p.quality[key];
function discovery(s,p){return task("discovery","需求澄清与合同边界",p.clientLabel+" · "+p.name+"。虚构客户报价 ¥"+p.contract+"；高峰验证目标 "+p.load+" 请求/s。客户希望尽快上线，但要求 "+rule(p.kind)+"。","架构评审先把软偏好与硬约束分开，合同写清负载、数据正确性、授权及恢复验收。",[
 step("证据与约束","客户口头说‘零错误、越快越好’，同时提供一份经确认的模拟数据清单。应先做什么？",[
 opt("baseline","以确认清单、峰值负载和异常路径建立验收基线",true,"先固定可测目标，后续才可对照证据。"),wrong("guess","只选最强服务器并承诺所有功能","服务器规格不能证明需求正确。")]),
 step("选择交付范围","客户希望增加可选图表。团队容量有限，哪种方案满足核心交付？",[
 opt("core","本期交付核心闭环并将图表列后续候选",true,"限制范围，保护数据和验收底线。",{trust:1},0,1),
 opt("pilot","先用一批虚构数据试点，确认后按合同扩展",true,"受控试点减少返工，额外投入换取信任。",{trust:3},350,1),
 wrong("skip","为赶工删掉权限和恢复目标","正确性、安全和恢复是硬约束。")]),
 check("确认需求收据","哪些证据可用于签署模拟需求基线？","确认版清单、明确峰值与逐项验收门槛","用聊天截图代替可验证规则","双方可追溯地确认范围和指标。")
 ],"discovery")}
function design(s,p){
 const first=p.id===s.projects[0].id,year=2014+Math.floor((s.calendar.week-1)/52),target=p.load;
 const direct=target<=55,upgraded=target<=110,backup=p.rpo<=4?"log+daily":"daily";
 const opts=[
 opt("tuned","单服务器，模块化单体、关系库与定时备份；按证据调索引",direct,"单机简单可靠，前提是经测量的容量满足目标。",{architecture:{deployment:"single",nodes:1,capacity:55,os:"Linux LTS",web:"Nginx + 应用",database:"relational",backup,planRpo:p.rpo,planRto:p.rto},capacity:55},500,2),
 opt("vertical","单服务器垂直扩容，保持模块化单体与独立备份",upgraded,"先通过实测确定单机容量，减少额外网络复杂度。",{architecture:{deployment:"single",nodes:1,capacity:110,os:"Linux LTS",web:"Nginx + 应用",database:"relational",backup,planRpo:p.rpo,planRto:p.rto},capacity:110},2400,2)];
 if(!first&&year>=2015)opts.push(opt("split","应用与关系库分机，连接池及监测；独立备份",target<=300,"当单机争用确实限制规模时，分离数据库并验收端到端容量。",{architecture:{deployment:"split",nodes:2,capacity:300,os:"Linux LTS",web:"Nginx + 应用",database:"relational",backup,planRpo:p.rpo,planRto:p.rto},capacity:300},4500,2));
 if(first&&direct)opts.splice(1,0,opt("existing-windows","用已有授权的Windows Server/IIS与单体关系库，配置独立备份",true,"复用团队掌握的环境可以降低学习成本；仍须独立备份和容量验收。",{architecture:{deployment:"single",nodes:1,capacity:55,os:"Windows Server",web:"IIS + 应用",database:"relational",backup,planRpo:p.rpo,planRto:p.rto},capacity:55},900,2));
 opts.push(wrong("oversell","省略备份和容量验证，直接承诺无限扩展","没有恢复计划或测量，不具备验收条件。"));
 for(const o of opts){const cap=o.effect?.capacity,arch=o.effect?.architecture;const block=o.id==="oversell"?"缺少恢复计划与容量验证":cap<target?"容量 "+cap+" < 合同 "+target+" 请求/s":null;
 o.tradeoff={benefit:cap?"目标 "+target+" / 方案 "+cap+" 请求/s":"未验证容量",risk:o.id==="vertical"?"单节点故障域与纵向扩容成本":o.id==="split"?"跨节点网络与运维复杂度":o.id==="existing-windows"?"依赖现有授权与维护能力":o.id==="tuned"?"容量余量和单节点故障域":"恢复目标未落实",block};
 }

 return task("design","容量与部署设计",p.name+"。单机教学测量约55请求/s，垂直升级110请求/s；"+(first?"首个业务必须从单服务器开始。":year>=2015?"分机试验约300请求/s。":"2014阶段仍使用单机。")+" 目标"+target+"请求/s；RPO≤"+p.rpo+"小时，RTO≤"+p.rto+"分钟。","部署不是越复杂越好。业务量、故障域、经济与团队能力决定方案；先验证硬约束。",[
 step("解释基准","负载是虚构系统完整业务路径的成功吞吐，哪项检查不可省略？",[
 opt("workload","按实际业务组合核对成功率、尾延迟、授权和恢复",true,"空接口的吞吐不能代表业务能力。"),wrong("cpu","只看CPU利用率","需要完整业务测量。")]),
 step("选部署方案","按本期容量、单机约束与预算请选择。两种满足目标的方案可有不同成本。",opts),
 check("设计评审","如何确认方案可进入实施？","对照业务目标、容量余量和可恢复备份演练计划","只展示技术栈名称","可验证架构决策记录。")
 ],"design")
}
function delivery(s,p){if(p.deliveryTarget>1)return deliveryIteration(s,p);return task("delivery","实施、测试与缺陷治理",p.name+"。模拟数据出现边界重复与权限拒绝用例；必须验证 "+rule(p.kind)+"。","技术实现必须以领域不变量为验收依据，迁移、测试、权限、回滚各自有证据。",[
 step("定位规则边界","小型合成测试集中存在取消、重复和非法访问，应该如何构造预期？",[
 opt("trace","先从确认的需求手算小样本，再做逐键与权限对账",true,"独立预期才能发现同源实现错误。"),wrong("copy","用待测代码生成正确答案","同源错误会被掩盖。")]),
 step("选择实施策略","按当前规模，选择具有完整正确性和授权验证的实施方式。",[
 opt("atomic","复合约束、原子事务、角色+对象归属授权并集成测试",true,"业务正确性和授权分别验证。",{correct:100,security:100,deferDebt:true},250,2),
 opt("batch","隔离暂存、逐项异常分类、原子发布并验证拒绝路径",true,"批处理可以审计异常并可靠发布，成本略高。",{correct:100,security:100},450,2),
 wrong("ui","只做前端去重、隐藏菜单","并发和服务端权限仍不安全。")]),
 check("回归与证据","修复后应如何确认？","验证正常、重复、取消、异常、越权及结果一致","只跑一次正常路径","所有关键不变量均有通过的证据。")
 ],"delivery")}
const recovered=(p,careful=false)=>({recovery:100,rpoHours:p.rpo<=4?(careful?2:3):(careful?8:12),rtoMinutes:p.rto<=60?(careful?40:52):(careful?65:95)});
// The later project types require a second, domain-specific executable metric
// gate, in addition to generic correctness, security, capacity and recovery.
const DOMAIN={
 "event-consistency":{title:"事务发件箱与幂等重放",evidence:"合成业务提交120条，8个事件因确认超时发生重放；业务状态与最终投影均必须为120条。",lesson:"将提交记录与待发布事件写入同一事务，消费者以稳定事件ID幂等处理，独立对账定位遗漏；不假定消息只投递一次。",observe:"核对事务提交点、唯一事件ID、重复重放及最终业务状态",a:"同一事务保存发件箱，轮询发布；消费者按稳定ID去重并对账",b:"事务内记录事件，独立重放演练并按序列核对漏失",bad:"数据库提交后直接发消息，失败时跳过，再生新ID重试",verify:"提交120、唯一投影120、无重复业务效果、无遗漏，重放可复现",proof:{committed:120,unique:120,duplicateApplied:0,loss:0,replayed:true,replayedCount:8}},
 "remote-reporting":{title:"离线同步与版本冲突",evidence:"模拟48次资料提交含5次重复；其余43次中4次与服务器版本冲突，不能盲目覆盖。",lesson:"客户端离线状态不是最终事实；稳定请求键防重，版本比较识别冲突，人工处理不可合并的内容。",observe:"按请求键和旧版本号独立分类、核对冲突数量",a:"服务器校验幂等键与版本，39次有效提交，4次冲突待人工",b:"暂存离线批次，对比基准版本后原子发布39条并单列4条冲突",bad:"让最后一次网络请求覆盖之前所有版本",verify:"5次重复不额外写入、39提交、4冲突均有人工入口",proof:{submissions:48,duplicates:5,committed:39,conflicts:4,manual:true}},
 "release-rollout":{title:"错误预算与金丝雀回退",evidence:"隔离试点10000个合成请求，契约成功率至少99.9%、P95≤300ms、可回退≤5分钟；旧数据格式需兼容。",lesson:"错误预算10次；尾延迟与恢复是独立目标，金丝雀不是上线即成功，需观察指标和保留兼容版本。",observe:"按实际业务成功率、延迟分位数和回退时间定义通过条件",a:"A：8错误、P95 280ms、回退4分钟、向后兼容",b:"B：4错误、P95 240ms、回退3分钟、向后兼容",bad:"C：2错误但P95 380ms且不可回退",verify:"独立测量满足错误、尾延迟、回退、兼容四项，才扩大流量",proof:{requests:10000,errors:8,p95:280,rollback:4,compatible:true},proofB:{requests:10000,errors:4,p95:240,rollback:3,compatible:true}},
 "retention-archive":{title:"保留规则、冻结与恢复",evidence:"120个虚构资料对象，30个到期，其中5个有审批冻结，必须保留。独立恢复样本和非授权读取都须校验。",lesson:"不可用到期时间直接覆盖合法保留义务；先算可删除集合，分权审批、最小权限及独立恢复验证。",observe:"核对对象清单、保留期限、冻结交集与授权拒绝",a:"显式排除5个冻结对象，审计删除25个，保留95个并复测恢复",b:"经审批分批删除25个，签署保留95个与恢复/越权测试",bad:"全部删除已过期的30个对象，不核查冻结",verify:"删除25、保留95，冻结未删、零越权且独立恢复通过",proof:{objects:120,expired:30,heldExpired:5,deleted:25,retained:95,unauthorized:0,restore:true}},
 "knowledge-assist":{title:"合成知识助手证据与拒答评估",evidence:"100个独立合成问题：80可答、20不可答。要求有依据回答至少72、无依据回答至多4、未知拒答至少19；人工确认，不自动作任何决定。",lesson:"检索到文档不等于引用正确；以合成标注集分开计算可答证据覆盖与未知拒答，记录引用与人工复核，严禁用于真实考生判断。",observe:"只使用合成资料及独立标注，核对引用与拒答的定义",a:"A：75有依据、3无依据、2可答拒答；20未知拒答，人工核查",b:"B：72有依据、1无依据、7可答拒答；19未知拒答，人工核查",bad:"C：80回答均生成但无引用验证，自动决定业务结果",verify:"已核对真实引用、未知拒答和人工边界；不使用真实个人数据",proof:{supported:75,unsupported:3,abstained:2,refusedUnknown:20,unsupportedUnknown:0,citations:true,human:true,synthetic:true,autoDecision:false},proofB:{supported:72,unsupported:1,abstained:7,refusedUnknown:19,unsupportedUnknown:1,citations:true,human:true,synthetic:true,autoDecision:false}},
 "assistant-governance":{title:"知识助手版本回归与权限验收",evidence:"版本2独立留出集120条：80可答、20未知、20跨角色。验收有据≥74、无据≤4、未知拒答≥19、20跨角色全拒；引用数与有据数一致，保留人工确认。",lesson:"运营阶段不只复用试点正确率，知识版本更新后独立复验覆盖、来源、拒答和权限。拒绝越权是硬门槛，生成内容不可代替真实决定。",observe:"固定版本2和独立留出集，分别统计三个组，检查人工边界",a:"A：有据75、无据3、可答拒2；未知拒19、无据1；跨角色拒20",b:"B：有据78、无据1、可答拒1；未知拒20；跨角色拒20，追加交叉核验",bad:"只看总准确率，允许一个跨角色问题访问",proof:{datasetVersion:2,independent:true,synthetic:true,human:true,autoDecision:false,supported:75,unsupported:3,abstained:2,unknownRefused:19,unknownUnsupported:1,crossRole:20,crossRoleDenied:20,citations:75,regression:true},proofB:{datasetVersion:2,independent:true,synthetic:true,human:true,autoDecision:false,supported:78,unsupported:1,abstained:1,unknownRefused:20,unknownUnsupported:0,crossRole:20,crossRoleDenied:20,citations:78,regression:true},verify:"两组回答与拒答独立对账，全部越权拒绝，引用和人工确认逐项验证"},
 "cost-governance":{title:"资源计费、分摊与预算对账",evidence:"A/B/C直接模拟元240/180/120，弹性方案210/150/120。共享360按3:2:1分摊。总预算900、P95≤300ms，租户隔离。",lesson:"共享费用先按明确权重分摊，分摊总和应等于真实模拟账单。预算内还要验证实际响应及授权；预计节省不是收入。",observe:"固定三租户和共享计费口径，核对权重及响应门槛",a:"保留资源：直接540 + 共享360＝900；分摊420/300/180；P95 240ms",b:"弹性资源：直接480 + 共享360＝840；分摊390/270/180；P95 280ms，增加复验",bad:"以共享费用不计入预算来宣布直接540元即全部账单",proof:{mode:"reserved",direct:[240,180,120],shared:360,allocated:[420,300,180],bill:900,budget:900,p95:240,reconcile:true,unauthorized:0},proofB:{mode:"elastic",direct:[210,150,120],shared:360,allocated:[390,270,180],bill:840,budget:900,p95:280,reconcile:true,unauthorized:0},verify:"对账三个分摊总和与账单，预算、P95与授权同时通过；不将预算差计收入"},
 "workflow-control":{title:"人工审批、幂等与回退验收",evidence:"60个合成待办请求，含10次重放；50个唯一中32合法执行、12必须等人工、6非法拒绝。50条审计，零重复生效、零自动审批、零越权，可恢复。",lesson:"辅助建议与执行权限必须独立，人工许可不能由建议自动替代。以稳定请求ID去重，按实际状态审计并验证回退。虚构常规业务，不涉及真实考试安全安排。",observe:"独立分类50个唯一请求、10次重放和书面人工审批边界",a:"按稳定请求ID受控执行32条，12待人工、6拒绝，记录50条并验证回退",b:"隔离队列暂存并分阶段人工确认，32/12/6对账、重放0额外效果、复验回退",bad:"为提高自动处理率自动批准待人工12条并隐藏拒绝",proof:{synthetic:true,requests:60,duplicates:10,unique:50,applied:32,awaitingHuman:12,denied:6,audit:50,duplicateApplied:0,autoApprovals:0,unauthorized:0,rollback:true,human:true},verify:"原请求与50唯一审计对齐，32/12/6分类守恒，重放无额外效果、人工和回退证据完整"}

};
function domainSummary(p){const d=p.quality.domainProof;if(!d)return DOMAIN[p.kind]?"专项结果待验证":"";switch(p.kind){
 case "event-consistency":return "已提交 "+d.committed+" · 唯一投影 "+d.unique+" · 重复效果 "+d.duplicateApplied+" · 丢失 "+d.loss;
 case "remote-reporting":return "提交 "+d.submissions+" · 重复 "+d.duplicates+" · 已确认 "+d.committed+" · 冲突 "+d.conflicts;
 case "release-rollout":return "错误 "+d.errors+"/"+d.requests+" · P95 "+d.p95+"ms · 回退 "+d.rollback+"min";
 case "retention-archive":return "删除 "+d.deleted+" · 保留 "+d.retained+" · 冻结到期 "+d.heldExpired+" · 越权 "+d.unauthorized;
 case "knowledge-assist":return "有依据 "+d.supported+"/80 · 无依据 "+(d.unsupported+d.unsupportedUnknown)+" · 未知拒答 "+d.refusedUnknown+"/20";
 case "assistant-governance":return "有据 "+d.supported+"/80 · 未知拒 "+d.unknownRefused+"/20 · 跨角色拒 "+d.crossRoleDenied+"/20";
 case "cost-governance":return "账单 ¥"+d.bill+"/"+d.budget+" · P95 "+d.p95+"ms · 越权 "+d.unauthorized;
 case "workflow-control":return "执行 "+d.applied+" · 待人工 "+d.awaitingHuman+" · 拒 "+d.denied+" · 重复生效 "+d.duplicateApplied;

 default:return "";
 }}
function domainDelivery(p){const d=DOMAIN[p.kind];return task("delivery-domain-"+p.kind,d.title,p.name+"。"+d.evidence,d.lesson,[
 step("核对证据","先确认样本及硬约束。",[opt("observe",d.observe,true,"独立事实和验收口径不能省略。"),wrong("guess","按宣传指标推断已满足合同","没有独立证据不能签署。")]),
 step("方案与实际测量","选择满足全部约束的实测方案。",[opt("implement",d.a,true,"实际测量满足约束。",{correct:100,security:100,domainProof:{type:p.kind,...d.proof}},350,2),opt("careful",d.b,true,"不同投入方案同样经过独立复测。",{correct:100,security:100,domainProof:{type:p.kind,...(d.proofB||d.proof)}},650,2),wrong("shortcut",d.bad,"至少一项领域硬约束不满足。")]),
 check("领域验收","怎样留下可核查的实施证据？",d.verify,"口头描述通过，省略失败条件","完整记录独立测量与不满足项。")],"delivery")}
function deliveryIteration(s,p){
 const index=p.deliveryProgress||0,n=p.deliveryTarget,large=n>2,sequence=large?["schema","access","transaction","performance","integration"]:["schema","integration"],part=sequence[Math.min(index,sequence.length-1)];
 const samples=p.load*12,duplicates=2+(s.calendar.week%5),valid=samples-duplicates;
 const parts={
  schema:{title:"数据契约与异常导入",brief:"合成样本 "+samples+"行，其中 "+duplicates+"条重复业务键；预期有效记录 "+valid+"条（只考虑该重复条件）。",prompt:"如何验证数据粒度、重复排除及可追溯的异常记录？",observe:"按确认规则手算合法及重复分组，逐键核对",fix:"使用暂存校验、唯一约束和事务发布",alt:"分批导入并出具异常清单，验收后原子确认",bad:"只核对总行数并自动覆写重复记录",verify:"有效条数、唯一键、外键及异常清单同时正确",effect:{correct:60},lesson:"数据契约先于批处理和上线，不能用总数抵消重复/缺漏。"},
  access:{title:"学校隔离及授权矩阵",brief:"模拟两个学校的同名记录与三类角色；资源归属必须在服务端逐次验证。",prompt:"如何覆盖跨学校和已撤销角色的非法操作？",observe:"独立列角色、操作和资源归属的允许/拒绝组合",fix:"对象级授权与受控查询范围，再做双租户隔离测试",alt:"权限层与数据访问层明确契约，分别拒绝跨范围访问",bad:"前端隐藏另一学校按钮便视为安全",verify:"合法访问正常，所有跨校、未登录和撤销角色请求拒绝",effect:{security:100},lesson:"认证只是身份基础，授权既要角色也要具体资源归属。"},
  transaction:{title:"并发业务一致性",brief:"模拟两个会话对同一虚构报名或状态记录并发写，存在超时重试。",prompt:"如何确保一次业务请求仅产生一次有效结果？",observe:"记录交错顺序、事务提交状态和稳定业务键",fix:"数据库唯一约束、原子修改和受控幂等重试",alt:"暂存待确认操作，按版本和幂等键原子发布",bad:"客户端重试时重新生成不同业务键",verify:"重复、并发、取消与超时后查询的业务结果一致",effect:{correct:85,architecture:{idempotency:true}},lesson:"事务边界不覆盖所有外部请求，必须核对真实提交及业务幂等。"},
  performance:{title:"峰值负载和故障演练",brief:"合同峰值 "+p.load+" 请求/s，设计验证容量 "+p.quality.capacity+" 请求/s。需要真实结果与恢复演练。",prompt:"选择可信的容量验证负载及恢复路径。",observe:"按报名/查询/生成比例构造虚构负载，记录成功率、P95及队列",fix:"在隔离环境按合同峰值压测并验证已配置备份恢复",alt:"先做逐级加压，限制过载，另做独立故障恢复演练",bad:"只请求空接口并跳过恢复",verify:"业务路径的安全吞吐达到峰值且恢复数据正确",effect:recovered(p),lesson:"空接口吞吐不构成业务容量，恢复要有真实演练。"},
  integration:{title:"跨模块集成与完整回归",brief:"当前阶段已获 "+index+"/"+n+" 项实施证据；本期目标："+rule(p.kind)+"。保留合同容量和授权底线。",prompt:"如何通过完整跨模块结果核对而非按钮是否可点？",observe:"用确认名单版本构造正常、异常、取消、权限及重试情景",fix:"执行完整流程，逐键核对结果与授权拒绝并修正缺口",alt:"隔离试点并用独立可信清单对照，全量异常回归后签实施检查",bad:"按页面按钮数量判断验收",verify:"所有硬性规则、权限和制品一致性实际通过",effect:{correct:100,security:100},lesson:"端到端验收需要跨模块真实业务状态，不是页面数量。"}
 };
 if(part==="integration"&&DOMAIN[p.kind])return domainDelivery(p);
 if(part==="integration"&&p.kind==="assistive")return task("delivery-ai-evaluation","合成片段模型评估与人工边界",p.name+" · 2018年模拟分类器试点。独立验证集200个合成待复核事件、800个合成非事件。合同要求召回≥90%、非事件误报率≤5%、人工复核、不使用真实个人身份或自动裁决。","召回率=TP/(TP+FN)，假阳性率=FP/(FP+TN)。高精确率不代表高召回；合成数据不能直接证明真实场景有效。人工必须拥有独立证据与最终判断权。",[
 step("证据与边界","哪一种评估方法能支持本期试点？",[opt("observe","独立留出合成验证集，分别核对事件与非事件，记混淆矩阵；所有提示由人工复核",true,"独立验证与明确人工边界是试点硬约束。"),wrong("guess","只看训练集总体准确率，自动给出违规名单","没有独立验证且越过辅助复核的业务边界。")]),
 step("阈值与成本权衡","两种阈值在合成验证集上的实际混淆矩阵给出如下。选择符合所有契约者。",[opt("loose","A: TP186/FN14、FP40/TN760；人工复核与权限隔离",true,"召回93%，假阳性率5%，两条硬约束同时满足。",{correct:100,security:100,review:{tp:186,fn:14,fp:40,tn:760,human:true,synthetic:true,autoDiscipline:false}},350,2),opt("balanced","B: TP180/FN20、FP20/TN780；人工复核与额外校准",true,"召回90%，假阳性率2.5%，复核压力较低但校准投入更高。",{correct:100,security:100,review:{tp:180,fn:20,fp:20,tn:780,human:true,synthetic:true,autoDiscipline:false}},650,2),wrong("shortcut","C: TP150/FN50、FP5/TN795，并直接据提示裁决","召回75%低于90%，并且不允许自动裁决，即使误报率低也不合格。")]),
 check("模拟复测与证据","选择可以签署的试点实施证据。","独立合成集的两项指标通过，人工复核路径、权限及回归全部核对；保留不确定性","仅展示训练准确率并删除误报明细","必须保存可追溯混淆矩阵和人工复核边界，不能将试点等同自动裁决。")
 ],"delivery");
 const z=parts[part];return task("delivery-"+part,z.title,p.name+" · 实施 "+(index+1)+"/"+n+"。 "+z.brief,z.lesson,[
  step("证据与缺口",z.prompt,[opt("observe",z.observe,true,"可复现的证据支撑实际选择。"),wrong("guess","直接把现象视为正常，无需核验","没有证据无法判断影响。")]),
  step("实施选择","选择满足当前需求与团队约束的方案。",[opt("implement",z.fix,true,"实施方案对应真实业务约束。",{...z.effect,...(part==="integration"?{deferDebt:true}:{})},250,2),opt("careful",z.alt,true,"更多受控验证降低返工与协作风险。",z.effect,500,2),wrong("shortcut",z.bad,"此方案不能满足关键正确性或安全要求。")]),
  check("复测并留证","哪个结果能推进本期实施里程碑？",z.verify,"只填写完成状态，不提供核验证据","必须依据实际模拟结果留证。")
 ],"delivery")
}
function acceptance(s,p){return task("acceptance","上线演练与业务验收",p.name+"。已记录正确性 "+q(p,"correct")+"%、授权 "+q(p,"security")+"%、恢复 "+q(p,"recovery")+"%，安全容量 "+q(p,"capacity")+"，峰值 "+p.load+"。恢复目标 RPO≤"+p.rpo+"小时、RTO≤"+p.rto+"分钟，需核验实际演练。"+(p.kind==="assistive"?" 另须核验合成混淆矩阵、召回≥90%、非事件误报率≤5%、真实人工复核边界。":DOMAIN[p.kind]?" 另须核验领域专项："+rule(p.kind)+"。 实测："+domainSummary(p)+"。":""),"项目不是答题通过就上线：业务正确性、安全、恢复和容量分别是硬门槛。",[
 step("核对观测","哪一份记录能判断业务是否可交付？",[
 opt("all","核对逐键结果、授权拒绝、恢复演练和真实峰值负载",true,"四类证据必须同时通过。"),wrong("uptime","仅确认服务器在线","在线可能仍存在错误或不可恢复。")]),
 step("处理上线风险","选择受控上线方式。",[
 opt("pilot","小批试点、测恢复点与耗时、观察正确性及成功率",true,"低风险放量后再验收。",{trust:2,...recovered(p,true)},250,1),
 opt("staged","隔离演练备份恢复及回退，再按批准范围上线",true,"小规模系统可采用窗口上线，前提是回退和验收可靠。",{trust:1,...recovered(p)},150,1),
 wrong("skip","跳过恢复演练并直接宣布通过","不能将承诺当作恢复证据。")]),
 check("签署验收","当前四项硬门槛都要实测满足。","对照实测记录签署虚拟验收单，未达标先返工","把分数取平均就算通过","验收由独立硬门槛决定。")
 ],"acceptance")}
function debt(s,p){
 const d=p.debt.filter(x=>!x.resolved).sort((a,b)=>a.due-b.due||a.created-b.created)[0];
 return task("debt",d.due<=s.calendar.week?"技术债暴露：回归缺口":"主动重构：核查待治理技术债",p.name+"。此前延期的非关键报表兼容改进，当前模拟回归发现旧版展示处理未覆盖；债务登记编号 "+d?.id+"。","技术债必须有明确原因、揭示证据、期限和责任。早期允许次年发现，成熟团队同年治理。",[
 step("查明范围","非关键报表失败只在旧版本重复提交后出现，先选择核查：",[
 opt("reproduce","隔离复现旧版本，按关联ID比对业务状态与历史决策",true,"复现确认范围，防止无关修改。"),wrong("restart","重启所有服务后不再检查","故障可能暂时消失，根因未解决。")]),
 step("纠正流程","如何消除非关键报表兼容及重复展示风险？",[
 opt("repair","补异常测试、修正版本/幂等校验并完成回归",true,"可验证的债务治理。",{correct:100,resolveDebt:true},300,2),
 opt("isolate","隔离旧接口，兼容转接并验证新旧契约",true,"隔离影响范围并提供可靠兼容。",{correct:100,resolveDebt:true},650,2),
 wrong("hide","将失败用例标记通过","会掩盖真实问题。")]),
 check("复测验收","如何关闭债务？","旧异常回归通过、新流程和授权不受影响并关闭登记","仅更新任务标题","凭可验证结果关闭。")
 ],"operations")}
function capacity(s,p){
 const target=p.load,base=q(p,"capacity"),year=2014+Math.floor((s.calendar.week-1)/52),next=Math.ceil(base*1.35),more=base+80;
 return task("capacity","性能告警与容量复核",p.name+"。当前虚构高峰 "+target+"请求/s，已验证安全容量 "+base+"；观测到等待延迟增长，业务校验仍须正确。","先通过分层观测检查瓶颈；优化/扩容要有可测效果，保留回退。",[
 step("定位证据","从端到端指标发现高峰变慢，应选：",[
 opt("trace","核查等待队列、慢查询、CPU服务时间与实际成功吞吐",true,"先确认瓶颈，不猜测。"),wrong("guess","直接断言网络故障","没有证据。")]),
 step("优化措施","必须满足当前峰值 "+target+"请求/s，预估方案复测容量如下。",[
 opt("tune","索引及批处理调整，隔离压测约 "+next+"请求/s",next>=target,"先利用现有资源，保留回归及回退。",{capacity:next,architecture:{capacity:next}},450,2),
 ...(year>=2015?[opt("scale","分离读写工作负载并将应用资源扩容，压测约 "+more+"请求/s",more>=target,"资源分离增加运维成本，但满足负载及隔离。",{capacity:more,architecture:{deployment:"split",nodes:Math.max(2,p.architecture.nodes),capacity:more}},1300,2)]:[]),
 wrong("ignore","关闭慢请求统计以减少告警","隐藏指标不能提高实际容量。")]),
 check("复测","应该以何种结果关闭告警？","同一负载下成功吞吐达目标、尾延迟恢复且无数据错","只比较CPU平均值","复测需要同一业务和正确性口径。")
 ],"operations")}
const operations=[
 {id:"version",label:"制品版本复核",evidence:"确认批次与一份模拟输出的版本不一致；业务记录未被覆盖。",select:"核对确认批次、制品版本与稳定业务键",fix:"修复版本绑定并用确认批次重新生成",alt:"隔离过时制品，改用受控版本清单后再生成",bad:"仅把文件名改成最新版",verify:"逐键核对制品、确认版本和授权结果",lesson:"制品是确认状态的投影，版本不匹配需要追踪来源。",kind:["documents","scheduling","reconciliation"]},
 {id:"import",label:"批量导入对账",evidence:"模拟导入汇总出现同键重复和缺失，原始样本仍有记录。",select:"按稳定键列缺、多、异并检查异常分类",fix:"隔离不合法行并原子导入通过校验的记录",alt:"暂存全部样本、按确认规则生成对账清单后发布",bad:"只让总数相等就通过",verify:"逐键比较且唯一约束和版本一致",lesson:"总行数相等不保证同一批数据一致。",kind:["registrations","multitenant","reconciliation"]},
 {id:"permissions",label:"角色权限审计",evidence:"虚构操作员的角色刚调整；一条非本校请求收到拒绝，需要验证变更覆盖旧会话和新会话。",select:"按角色、资源归属和动作建立拒绝矩阵",fix:"撤销不必要角色并验证对象级授权",alt:"分离受限角色与审批角色，核对新旧会话权限",bad:"仅从页面隐藏按钮",verify:"本校合法访问成功、跨校及撤销角色拒绝",lesson:"认证与授权是独立控制，不能凭客户端界面。",kind:[]},
 {id:"backup",label:"恢复演练",evidence:"独立教学备份清单完整，但本月还未进行隔离恢复演练。",select:"选择适用恢复点、版本、依赖和验证样本",fix:"在隔离环境还原备份并测RPO/RTO及业务校验",alt:"恢复至另一隔离实例，核对点位和快照/日志一致",bad:"只看备份成功标签",verify:"记录实际恢复点/耗时、完整性与业务路径通过",lesson:"备份成功不等于可恢复；演练验证业务路径。",kind:[]},
 {id:"stale",label:"陈旧状态处理",evidence:"虚构设备/交接状态存在晚到更新和重复消息；新版本已经保存。",select:"比较事件ID、版本和观测时间，确认晚到与重复",fix:"以稳定事件键去重并拒绝旧版本覆盖",alt:"将异常顺序暂存，人工核对后原子发布",bad:"按到达次序直接覆盖全部状态",verify:"新版本不回退、重复不增记录、异常可见",lesson:"数据新鲜度与幂等是事件处理基本工程约束。",kind:["telemetry","status"]},
 {id:"storage",label:"归档容量抽查",evidence:"模拟归档本期增长快于估算，保留期限、对象完整性和回放权限不可降低。",select:"核对每日增量、保留期、副本、可用容量和实际码率",fix:"增加有余量的存储并从测试副本验证恢复",alt:"按已授权的过期策略清理，重新实测容量、保留和恢复",bad:"无记录删除所有归档以节省成本",verify:"容量余量满足目标、完整性和授权回放通过",lesson:"存储成本可管控但不能用错误删除或放宽授权抵消。",kind:["storage"]},
 {id:"contract",label:"变更需求评审",evidence:"合作方提出一项非关键报表变更，原合同本周关键验收不可变。",select:"记录范围、工期、风险和依赖，确认谁有权批准",fix:"把非关键范围改为下期并保留原验收",alt:"在明确成本与余量后批准受控切片，独立回归",bad:"把临时需求塞入本周并跳过原测试",verify:"以批准的版本、范围和回归结果核对交付",lesson:"变更控制不是拒绝一切，而是保护可验证交付。",kind:[]},
 {id:"monitor",label:"服务监测复盘",evidence:"探针显示进程在线，虚构用户流程仍有少量失败；需调整可行动告警。",select:"关联用户成功率、依赖指标与日志，区分存活和就绪",fix:"按核心业务合成探针建立持续窗口告警",alt:"用独立测试路径监测并落实响应指引和确认人",bad:"只检测进程是否运行",verify:"重新观察合法业务路径、失败告警和处理证据",lesson:"监控应覆盖实际用户结果和处理责任。",kind:[]},
 {id:"release",label:"小版本发布准备",evidence:"新模拟制品已构建；版本、配置和数据库兼容需要检查，尚未上线。",select:"核对制品摘要、依赖、迁移影响和回退计划",fix:"受控小批发布并独立验证原路径",alt:"预演回退与兼容后维护窗口发布，核对业务结果",bad:"直接用生产环境充当试验",verify:"业务不变量、用户路径、错误率和回退结果均记录",lesson:"命令成功不代表真实业务发布成功。",kind:[]},
 {id:"handoff",label:"维护交接",evidence:"当前阶段已有验收记录，需要让另一维护成员独立完成标准操作与故障恢复。",select:"准备依赖、配置模板、恢复步骤及升级责任",fix:"接收方在隔离环境独立操作并记录验收",alt:"配对演练后让接收方重复操作，核实权限移交",bad:"把管理员口令放入公共手册",verify:"接收方独立通过用户路径、恢复和权限检查",lesson:"工程交接依赖可重复证据，不能只签收文档。",kind:[]}
];
// Additional scenario families with distinct advanced engineering evidence.
const advanced=[
 {id:"idempotent",since:2014,label:"重复请求与幂等收据",kind:["documents","registrations","scheduling","multitenant","reconciliation"],evidence:"客户端网络重试后出现潜在重复请求，不能依据响应超时推断提交失败。",detail:(s,p)=>"模拟批次 "+(p.load*3)+"次请求，"+(s.calendar.week%7+2)+"次超时重发；已持久化业务键的查询结果可用于确认。",observe:"按业务键、请求ID和提交记录核对超时请求",fix:"用业务幂等键和唯一约束关联首次结果",alt:"先查已提交状态，在受控后台队列按稳定键去重再完成",bad:"每次超时都换新业务键重试",verify:"同键同参数只产生一次效果，不同参数冲突拒绝，超时后可查结果",lesson:"至少一次传递常见，幂等效果与实际事务语义比HTTP状态重要。",effects:{architecture:{idempotency:true}},altEffects:{architecture:{idempotency:true,jobTable:true}}},
 {id:"connection-pool",since:2015,label:"连接池拥塞",kind:["multitenant","registrations","reconciliation"],evidence:"监测显示数据库连接等待上升，CPU仍有余量；应用连接数不断增加。",detail:(s,p)=>"模拟目标 "+p.load+"请求/s，当前连接池 24，"+(s.calendar.week%9+4)+"个待连接请求；SQL执行时延并非主要等待。",observe:"检查池占用、等待时间、连接泄漏及事务时长",fix:"缩短持有连接的事务并调整有界池，实测等待",alt:"将长批量任务迁到独立资源池，保留交互请求容量",bad:"无上限增加每个进程的连接数量",verify:"连接等待和失败率下降、业务结果不变，数据库总并发受控",lesson:"池大小不是吞吐量的直接保证，长事务和资源上限决定等待。",effects:{architecture:{connectionPool:"bounded"}},altEffects:{architecture:{connectionPool:"isolated",jobPool:true}}},
 {id:"queryPlan",since:2014,label:"查询计划回归",kind:["registrations","documents","reconciliation","multitenant"],evidence:"新增查询条件后计划从有界查找变为大量扫描；写入成本也要测。",detail:(s,p)=>"模拟表 "+p.load*250+" 行，待核对样例约 "+p.load*3+" 行；对照旧计划和真实数据分布。",observe:"比较估算与实际行数、索引前导列、I/O和选择性",fix:"针对常用条件调整组合索引并验证写入开销",alt:"按稳定业务键与时间范围改写查询并验证计划",bad:"为每个字段都建索引且不测写入",verify:"同口径请求的读页数和延迟下降，写入与结果仍正确",lesson:"SQL性能优化要覆盖真实访问路径和读写成本。",effects:{architecture:{indexReview:true}},altEffects:{architecture:{queryPlanReview:true}}},
 {id:"batch-window",since:2014,label:"批量作业抢占交互资源",kind:["documents","scheduling","reconciliation","multitenant"],evidence:"大量模拟导出同一时间执行，交互报名请求延迟变高，数据库连接争用。",detail:(s,p)=>"净负载 "+p.load+"请求/s，批量作业 "+(s.calendar.week%6+3)+"个并行；交互请求有明确时限。",observe:"比较不同作业的资源使用、时窗、排队与业务期限",fix:"错峰批处理并配置受限并发、任务状态和失败报告",alt:"独立进程及资源配额隔离批量工作，保留可靠重试",bad:"让后台任务无限创建线程",verify:"批量交付在约束内且交互目标仍满足，任务可查询、可恢复",lesson:"复杂业务先隔离资源和节奏，不必过早拆完整系统。",effects:{architecture:{batch:"scheduled"}},altEffects:{architecture:{batch:"isolated-worker"}}},
 {id:"cache-keys",since:2015,label:"缓存与业务版本",kind:["documents","registrations","multitenant"],evidence:"频繁读取相同公共配置，数据库压力增大；个人报名状态不可共享缓存。",detail:(s,p)=>"模拟每秒 "+p.load+"个业务请求，约 "+Math.round(p.load*.35)+"个为公共配置读取；确认版本变化要及时生效。",observe:"区分公共、个人及易变化数据，记录命中率与失效边界",fix:"对版本化公共配置使用有期限缓存和明确失效条件",alt:"先合并重复查询、索引优化，避免引入共享缓存状态",bad:"用同一全局缓存键保存所有用户报名状态",verify:"公共配置更新后不读陈旧版本，个人授权无跨用户错误，数据库读压力下降",lesson:"缓存不是万能加速，缓存键和一致性影响实际业务。",effects:{architecture:{cache:"versioned-public"}},altEffects:{architecture:{queryConsolidation:true}}},
 {id:"lb-state",since:2015,label:"负载分配与会话一致",kind:["multitenant","registrations","documents"],evidence:"隔离扩展示范将请求分流，当前应用状态包含本地会话。",detail:(s,p)=>"现有 "+p.architecture.nodes+"个节点，模拟请求每秒"+p.load+"；移除一实例后要验证合法业务身份与状态。",observe:"核对每请求授权、会话保存位置、健康与就绪检查",fix:"将必要会话放入受控共享存储，健康分流并验证切换",alt:"若负载仍满足，暂维持单体部署，先将状态契约独立并演练备份",bad:"复制进程后假设本机内存天然共享",verify:"故障或实例切换后合法请求安全恢复，越权拒绝且未重复提交",lesson:"扩展实例并不自动扩展状态，负载分配需和一致性、故障域一起评估。",effects:{architecture:{session:"shared-controlled",loadBalancer:"validated-pilot"}},altEffects:{architecture:{session:"portable-contract"}}},
 {id:"rollback-migration",since:2015,label:"数据库演进兼容发布",kind:[],evidence:"需要新增可选字段，同时旧应用仍可能短暂运行，回滚不能丢失已提交数据。",detail:(s,p)=>"模拟既有 "+p.load*40+"条记录，旧应用和新应用的字段契约需共存一个发布周期。",observe:"列出旧/新读写契约、迁移可逆性、备份与兼容期限",fix:"先追加兼容字段，迁移并核对后分阶段切应用",alt:"建立明确版本转换层，隔离演练新旧回滚和对账",bad:"先删旧字段再测试旧程序",verify:"两版核心流程、数据完整及回滚都验证通过",lesson:"应用回滚不等于数据库回滚，兼容式迁移减小变更风险。",effects:{architecture:{migration:"expand-contract"}},altEffects:{architecture:{migration:"versioned-adapter"}}},
 {id:"replica",since:2017,label:"副本延迟与读一致性",kind:["multitenant","reconciliation","documents"],evidence:"隔离演练的模拟只读副本延迟导致刚确认的记录在查询中未出现。",detail:(s,p)=>"实验副本滞后 "+(s.calendar.week%8+2)+"秒，业务确认页要求已提交状态可见；次要报表可接受短暂延迟。",observe:"核对提交版本与副本回放位置，区分核心读取和异步报表",fix:"确认后关键读取走权威数据源，次要报表明确延迟",alt:"读取时检查可见版本，等待限定期限或回源",bad:"让确认流程仅从任意滞后副本读取",verify:"确认后读满足版本要求，副本故障不产生错误确认",lesson:"一致性要求按业务区分；读扩容不等于所有读取都可使用陈旧副本。",effects:{architecture:{replica:"critical-read-primary"}},altEffects:{architecture:{replica:"version-gated-read"}}},
 {id:"restore-failover",since:2017,label:"主备切换演练",kind:[],evidence:"隔离演练中主机故障，备用资源可用但共享依赖和写入角色仍需核验。",detail:(s,p)=>"本项目模拟峰值 "+p.load+" 请求/s，恢复演练预算 30分钟；必须检查数据正确性和授权，而非只检查启动。",observe:"核对故障域、主备角色、恢复点及实际可用路径",fix:"受控切换并唯一写入角色，复测恢复和关键业务",alt:"对无需即时高可用的系统按经验证恢复方案还原并诚实记录RTO",bad:"同时开放不协调的多个写入主节点",verify:"仅一个合法写角色，恢复点和恢复时间均可核验，业务状态正常",lesson:"冗余需要独立故障域和正确切换，而不是只增加机器数量。",effects:{architecture:{recoveryPlan:"controlled-failover"}},altEffects:{architecture:{recoveryPlan:"tested-restore"}}},
 {id:"queue-lag",since:2017,label:"异步任务积压",kind:["documents","storage","telemetry","status","reconciliation"],evidence:"模拟异步任务生产速率阶段性超过处理速率，队列积压并出现重试。",detail:(s,p)=>{const prod=Math.max(5,Math.round(p.load*.3)),cons=Math.max(3,Math.round(prod*.8));return "教学模型：生产 "+prod+"条/s、消费 "+cons+"条/s，持续60s，净积压约 "+(prod-cons)*60+"条。";},observe:"查看积压、消费成功率、失败重试及处理耗时",fix:"设置有界队列与幂等消费，提升实际有效消费速率",alt:"分批削峰并给客户展示待处理状态，积压清空后复测",bad:"无限扩队列且重复确认失败任务",verify:"消费能力满足目标，积压有界，重复不新增业务效果，状态可追溯",lesson:"生产/消费差决定积压，背压、幂等和明确失败语义缺一不可。",effects:{architecture:{queue:"bounded-worker",idempotency:true}},altEffects:{architecture:{queue:"scheduled-batches"}}},
 {id:"container-trial",since:2017,label:"隔离部署与镜像试点",kind:[],evidence:"环境差异造成重复部署失败，团队考虑用隔离打包减小配置漂移，但不要求复杂编排平台。",detail:(s,p)=>"模拟 "+p.architecture.nodes+"节点，版本发布需环境一致及回退；现有关系库状态必须保留。",observe:"核对依赖、配置版本、数据卷及回退责任",fix:"先试点可版本化容器镜像，外部配置与持久化分离",alt:"继续使用经过验证的虚拟机模板与部署脚本，消除手工配置差异",bad:"把个人密钥和持久数据直接写进公开镜像",verify:"隔离环境重复部署一致、权限及持久数据正常、回退可演练",lesson:"容器可解决部署一致性，但并不替代数据持久化、安全与可靠性验证。",effects:{architecture:{deploymentPack:"container-pilot"}},altEffects:{architecture:{deploymentPack:"vm-template"}}},
 {id:"object-check",since:2017,label:"对象归档一致性",kind:["storage","documents"],evidence:"模拟对象清单与数据库中制品状态存在少量偏差；存储中对象必须与确认版本关联。",detail:(s,p)=>"模拟目录 "+p.load*16+"个制品索引，发现 "+(s.calendar.week%7+2)+"个状态偏差，待逐键复核。",observe:"以业务ID、对象键、摘要和确认版本逐项对账",fix:"按待提交/已验证状态机管理对象写入并补对账任务",alt:"使用版本化暂存区和独立清单，完成校验后发布引用",bad:"只要对象文件存在就直接确认所有记录",verify:"对象摘要、业务引用、版本和授权回放一致，孤儿可追溯",lesson:"跨存储状态不能假设分布式事务，应采用可核对状态和补偿策略。",effects:{architecture:{objectStore:"verified-catalog"}},altEffects:{architecture:{objectStore:"versioned-manifest"}}},
 {id:"freshness-sla",since:2017,label:"状态新鲜度服务指标",kind:["telemetry","status"],evidence:"部分虚构终端离线，状态值看似正常但更新时间超过约定窗口。",detail:(s,p)=>"模拟设备 "+p.load*2+"个，"+(s.calendar.week%11+3)+"个当前观测超时；只对合成测试数据统计。",observe:"区分设备故障、采集延迟和无新数据，显示最后观测时间",fix:"为陈旧状态提供显式标记、受控重试并核对版本",alt:"离线缓存按版本补传，缺失时保持未知并人工核查",bad:"把所有陈旧状态自动标记正常",verify:"陈旧/离线明确、补传不逆序、合法数据可见且审计完整",lesson:"缺少数据不是正常，状态新鲜度应成为独立业务指标。",effects:{architecture:{freshness:"explicit"}},altEffects:{architecture:{freshness:"buffered-versioned"}}},
 {id:"log-volume",since:2015,label:"日志增长与隐私边界",kind:[],evidence:"业务量增长后日志容量逼近告警阈值，部分详细调试字段非必要。",detail:(s,p)=>"模拟每请求写日志约2KiB，峰值 "+p.load+"请求/s；先估算峰值窗口、留存和索引，不记录凭据或完整个人资料。",observe:"核查日志必要字段、保留期、增长速率及脱敏规则",fix:"结构化最小化日志，按许可保留和归档并验证查询",alt:"仅收集可行动诊断事件，错误及审计按规定保留并容量实测",bad:"记录所有凭据和个人信息用作排障",verify:"检索与关联证据可用，敏感字段不泄露，容量余量符合目标",lesson:"可观测性与隐私、成本共同设计，日志量不是质量本身。",effects:{architecture:{logs:"structured-retention"}},altEffects:{architecture:{logs:"bounded-audit"}}},
 {id:"deadline",since:2014,label:"合同期限与范围冲突",kind:[],evidence:"客户希望提前交付，团队同周已有关键回归；商务与工程对是否压缩测试存在分歧。",detail:(s,p)=>"预计还需 "+(s.calendar.week%4+2)+"人日完成关键验证，本周可追加工作产能有限；核心验收条件不变。",observe:"明确哪些任务在关键路径，核对范围、风险和客户授权",fix:"保留可靠验收，把可选范围推迟并确认里程碑",alt:"结算经验收的受控小范围，书面调整后续交付",bad:"删掉安全与恢复验收以保日期",verify:"变更记录、验收证据、责任和截止时间一致",lesson:"项目管理要承认现实产能，硬约束不可用期限抵消。"},
 {id:"capacity-budget",since:2016,label:"N+1余量与预算评审",kind:[],evidence:"多人提出增加节点，但实际需求与成本取舍需要一起评估。",detail:(s,p)=>"目标峰值 "+p.load+"请求/s，当前实测安全容量 "+p.quality.capacity+"；单节点故障后的容量指标需单独测量。",observe:"区分健康容量和故障后容量，核对独立故障域",fix:"按故障后容量目标选有余量方案并压测，记录新增成本",alt:"若当前合同允许较长RTO，保留单体并完善已验证恢复方案",bad:"按所有机器满载时的标称容量直接承诺容错",verify:"合同要求的故障或恢复场景真实通过，预算合理",lesson:"N+1测试应验证失效条件下的有效容量，不以机器数量替代。",effects:{architecture:{capacityPlan:"fault-domain"}},altEffects:{architecture:{capacityPlan:"recovery-target"}}},
 {id:"data-lifecycle",since:2016,label:"测试数据与保留期限",kind:[],evidence:"测试数据集被要求增加覆盖，真实个人信息不在允许范围内。",detail:(s,p)=>"计划构造 "+p.load*10+"条虚构记录并覆盖缺失、边界、重复及权限，明确到期清理。",observe:"列出必要字段、测试目的、权限与保存期限",fix:"生成合成样本并按确定规则独立核验",alt:"使用最小化脱敏教学模型和可信预期清单，限制访问",bad:"直接复制真实考生个人资料到公共测试目录",verify:"虚构或最小化数据满足覆盖且无凭据、真实身份泄露",lesson:"测试质量来自真实约束与可验证样本，不来自公开真实敏感信息。",effects:{architecture:{testData:"synthetic"}}},
 {id:"backpressure-api",since:2016,label:"接口限流与失败语义",kind:["multitenant","registrations","telemetry","status"],evidence:"短时并发尖峰使后端排队；客户端自动重试进一步放大压力。",detail:(s,p)=>"模拟峰值 "+p.load+"请求/s，若每个失败请求最多重试2次，极端尝试上界 "+p.load*3+"次/s。",observe:"区分有效业务吞吐与尝试次数，找出重试和队列边界",fix:"有界超时、退避和明确限流状态，监测核心成功率",alt:"为允许异步的任务采用受控排队状态，交互流量单独预算",bad:"所有失败立即无限重试",verify:"压力不继续放大、业务结果真实、授权与核心成功率达到目标",lesson:"失败语义应帮助客户端有界重试，不能隐藏真实失败。",effects:{architecture:{retry:"bounded-backoff"}},altEffects:{architecture:{retry:"async-status"}}},
 {id:"observed-quality",since:2014,label:"发布后的业务指标复核",kind:[],evidence:"平均延迟下降但尚未核对失败率及失败操作是否被遗漏。",detail:(s,p)=>"模拟样本 "+p.load*10+"次尝试，观察失败率、P95、实际有效业务数和授权拒绝；窗口与基线必须一致。",observe:"对齐工作负载、测量窗口和完整响应状态",fix:"将成功吞吐、尾延迟和关键约束共同纳入验收",alt:"分组对照新旧版本结果，异常时停止放量再复测",bad:"删除失败样本再计算平均速度",verify:"指标与业务验收同时比较，明确样本和限制",lesson:"只比较平均值容易制造假改进，业务正确性需独立测量。"},
 {id:"customer-handover",since:2015,label:"人员权限与维护交接",kind:[],evidence:"一位虚构项目成员转换职责，客户希望确保连续维护又不继续保留无必要的权限。",detail:(s,p)=>"团队现有 "+s.people.length+"个角色，交接须覆盖运行手册、变更、恢复与只读/维护边界。",observe:"核对实际职责、必要权限、待办及恢复资料完整性",fix:"接收者在隔离环境独立演练并撤销旧职责权限",alt:"分阶段转移责任，权限设置到期并复核独立操作证据",bad:"为方便交接将密码写到公开文件",verify:"必要权限可用、越权拒绝，恢复及验收证据已签收",lesson:"职责变化与权限生命周期须同步，工程交接应独立复验。"}
];
advanced.push(
 {id:"ai-review-calibration",since:2018,label:"分类器漂移与复核容量",kind:["assistive"],evidence:"新一批独立合成样本出现背景条件变化，已上线辅助提示的人工复核队列增长。现有阈值结果不能直接代表新样本。",detail:()=> "合成验证集200待复核事件、800非事件；重测方案A为TP184/FN16、FP32/TN768，方案B为TP180/FN20、FP16/TN784。",observe:"重新建立互不重叠的合成验证集，分组核对漏报和误报率及人工队列容量",fix:"受控校准A，保持人工复核和人工最终判断；留存两类指标",alt:"受控校准B，降低人工复核负载，同时满足召回门槛",bad:"仅降低整体提示数量并自动标记真实考生，忽略漏报",verify:"召回至少90%，非事件误报至多5%，合成样本和独立人工复核同时确认",lesson:"背景变化会导致分布漂移，必须按真实约束重新测量。高准确率不能替代分类别指标。",effects:{review:{tp:184,fn:16,fp:32,tn:768,human:true,synthetic:true,autoDiscipline:false}},altEffects:{review:{tp:180,fn:20,fp:16,tn:784,human:true,synthetic:true,autoDiscipline:false}}},
 {id:"ai-review-privacy",since:2018,label:"辅助复核数据留存与人工证据",kind:["assistive"],evidence:"试点团队讨论保留更多视频材料以改善分类率。合成系统没有真实个人身份，授权范围只允许已批准的证据和有限留存。",observe:"核查样本授权、访问边界、保留期限与人工复核责任",fix:"只使用合成片段，保留最小化审计记录并验证删除及访问权限",alt:"分离评估样本与复核记录，限制查看范围并测试到期清理",bad:"将未授权真实个人资料批量导出，按模型输出自动处理",verify:"合成数据独立、访问和清理实际通过、自动裁决保持关闭",lesson:"统计提示没有独立裁决权，授权与数据最小化要求不能由准确率抵消。",effects:{security:100},altEffects:{security:100}}
);
operations.push(...advanced);
function routine(s,p,def){const verified=def.id==="permissions"?{security:100}:def.id==="backup"?recovered(p):["version","import","stale"].includes(def.id)?{correct:100}:{};return task(def.id,def.label,p.name+" · "+def.evidence+(def.detail?" "+def.detail(s,p):""),"工程手记："+def.lesson,[
 step("收集证据","先选择针对当前现象的检查方法。",[
 opt("observe",def.select||def.observe,true,"这是能够定位业务问题的有效证据。"),wrong("assume","直接假设一切正常，不收集证据","没有范围和证据不能做出可靠决策。")]),
 step("改进与取舍","请选择满足业务约束的处理方案；不同方案成本/信任不同。",[
 opt("repair",def.fix,true,def.id==="contract"?"原合同硬验收不变，延期的非关键报表需求登记为待治理事项。":"可在原范围内验证改进。",{...verified,...(def.effects||{}),trust:1,...(def.id==="contract"?{deferDebt:true}:{})},def.effects?350:180,2),
 opt("careful",def.alt,true,"多投入资源减少协调和恢复风险。",{...verified,...(def.altEffects||{}),trust:2},def.altEffects?600:380,2),
 wrong("shortcut",def.bad,"该做法不能满足真实性、授权或验收要求。")]),
 check("复测并归档","要怎样验证结果？",def.verify,"只看操作提交成功","复测记录应能说明实际结果。")
 ],"operations")}
const business=[
 {id:"service-training",title:"客户操作培训",evidence:"虚构用户反映业务状态含义不清；现有确认名单规则不变，需要交付受控培训和验证材料。",action:"用虚构样本讲清确认、取消、错误路径，让对方独立完成",alternative:"录制文字手册并安排小规模问答与独立操作验收",bad:"发给用户一个真实样本名单并要求自学",verify:"对方独立按手册完成样例，核对权限和状态",reward:1700,attr:"relationship"},
 {id:"service-audit",title:"例行数据质量核验",evidence:"本期服务订单需对授权虚构版本的记录做逐键核对，包含缺多异。",action:"按稳定业务键核对并提交异常报告",alternative:"先分批暂存、独立抽样手算，再输出核对清单",bad:"只核对总条数",verify:"异常类别覆盖、业务键一致且报告可复现",reward:1950,attr:"analysis"},
 {id:"service-report",title:"客户经营沟通与回款",evidence:"客户需要清楚列出已验收范围、阶段费用和下一步，但不能把未验收工作列为已交付。",action:"用验收凭据与合同列出本期服务项目、收款与责任",alternative:"协商分期结算和书面范围，复核到账后记账",bad:"先记录未到账款为现金并谎称上线",verify:"模拟服务收据及实际到账额与验收对应",reward:1550,attr:"business"},
 {id:"service-planning",title:"团队排期与外协检视",evidence:"两个虚构需求争用团队同一时段，关键验收与休息时间需要保护。",action:"核对依赖、优先级、容量及可延期范围并书面确认",alternative:"小规模授权外协非关键工作，独立验收后结算",bad:"取消测试与休息，把所有需求排到同一天",verify:"两任务依赖、资源与验收无冲突，风险负责人明确",reward:1450,attr:"management"},
 {id:"service-inventory",title:"虚构设备与制品清单",evidence:"现有设备/文件数量与记录略有差异，客户要求有可追溯盘点。",action:"按稳定标识盘点并区分缺失、重复、过期记录",alternative:"分组双人核验，隔离不一致项目并确认记录",bad:"为了数量一致随意补造设备",verify:"账实逐项核对，异常有来源及纠正责任",reward:1850,attr:"engineering"},
 {id:"service-scope",title:"小型项目投标咨询",evidence:"虚构学校提出小范围咨询，需说明成本、约束和可独立验证的交付方案，不承诺无限规模。",action:"给出目标、备选技术、限制和可验证估算",alternative:"以付费的小规模隔离概念验证后提供评审报告",bad:"承诺所有规模都能零故障并跳过验证",verify:"范围和成本有证据，客户确认咨询成果",reward:2050,attr:"professional"}
];
const people=[
 {id:"person-overload",title:"合伙人提出产能冲突",evidence:"同一位成员负责两个项目的实施，且本周关键验收相冲突。对方担心被迫连续加班。",observe:"与成员核对实际排期、职责及不可省略的验收项",fix:"协调里程碑、取消低优先级工作并保护休息",alt:"共同拆分可独立交付部分，安排配对支援和复核",bad:"要求无期限加班并删除关键测试",verify:"更新责任、计划和实际可执行的验收清单",attribute:"management"},
 {id:"person-disagree",title:"架构方案发生分歧",evidence:"成员希望使用新技术，另一位担心运维复杂度；当前项目仍有明确成本与正确性目标。",observe:"邀请双方陈述证据、约束、权衡和失败条件",fix:"先做最小隔离实验，按统一指标选择可维护方案",alt:"记录候选、暂保留简单方案及可验证复审触发条件",bad:"只根据资历或声音大小决定",verify:"评审记录有依据、责任与复审条件，团队确认",attribute:"professional"},
 {id:"person-onboarding",title:"新成员交接困惑",evidence:"成员反馈只看到零散文档，不知道如何独立运行测试环境。",observe:"询问卡住的操作，检查手册、权限和依赖是否齐备",fix:"配对示范后由接收方独立部署和验证",alt:"补可重复脚本与运行手册，安排逐项验收",bad:"把管理员密码发到所有人可见的笔记",verify:"接收方独立执行授权测试，记录成功与待办",attribute:"relationship"},
 {id:"person-customer",title:"客户对进度提出疑问",evidence:"联系人认为方案已上线，但团队记录只显示隔离环境验证完成。双方对定义不同。",observe:"当面核对合同阶段、真实验收结果和缺口",fix:"说明当前事实、剩余验收及可执行时间安排",alt:"提供小范围受控演示及可追溯书面里程碑",bad:"把隔离环境通过说成生产全部完成",verify:"客户确认当前状态和下一步验收，保留真实沟通记录",attribute:"business"},
 {id:"person-defect",title:"同事报告隐蔽缺陷",evidence:"一位工程师发现极端边界下的非关键报表缺陷，担心错过交付而不敢汇报。",observe:"感谢汇报并复现影响范围，判断是否触及硬约束",fix:"修复并独立复测，更新缺陷记录及风险",alt:"仅对确认非关键事项书面延期并明确责任与期限",bad:"要求成员删掉缺陷报告",verify:"关键约束均通过，缺陷有真实状态及追踪措施",attribute:"analysis"},
 {id:"person-ownership",title:"故障响应责任不清",evidence:"模拟告警同时发给所有人，但没有明确首个响应者和升级路径。",observe:"梳理实际业务影响、响应责任与可用人员",fix:"建立主备响应职责和可行动的告警指引",alt:"演练值班交接，验证无法响应时的明确升级流程",bad:"让所有人自行猜测谁负责",verify:"授权隔离演练中告警送达、确认、处理与复测有记录",attribute:"management"},
 {id:"person-learning",title:"同事需要新技术实践",evidence:"成员希望学习新部署方法，但公司还没有足够证据证明必须更换生产架构。",observe:"识别能力缺口及实际业务任务，不把流行度作为收益",fix:"安排隔离实践并按真实测量决定是否采用",alt:"保留现有配置，用可复现实验验证候选并共享结论",bad:"立即替换所有线上组件以供学习",verify:"实验结果、限制和不影响正常交付的计划已确认",attribute:"engineering"},
 {id:"person-negotiation",title:"商务与工程对报价分歧",evidence:"商务倾向低价承诺额外功能，工程认为会超出已知验收及产能范围。",observe:"核对实际成本、合约范围、风险和团队余量",fix:"只报价可验收核心范围，附明确新增范围报价条件",alt:"以付费小规模评审验证不确定性再报价",bad:"未计算成本便承诺无限功能",verify:"合同边界、成本估算及关键验收经双方确认",attribute:"business"}
];
function peopleTask(s,def,who){return task(def.id,def.title,who.name+"（"+who.role+"）："+def.evidence+" 当前信任 "+who.trust+"/100。","关系成长来自真实沟通、职责与交付证据；额外资源投入可以换取更稳妥的合作，但不能抵消技术硬约束。",[
 step("听取证据","如何理解双方的实际问题？",[opt("listen",def.observe,true,"先收集事实和诉求，不预设立场。"),wrong("blame","当众指责对方，先压下问题","没有证据或合作计划，可能扩大冲突。")]),
 step("合作方案","选择有可验证结果的处理方式。",[opt("resolve",def.fix,true,"明确责任和实际产能，减少风险。",{trust:2,personId:who.id},0,2),opt("pair",def.alt,true,"配对及额外确认投入换来更强合作。",{trust:4,personId:who.id},180,2),wrong("shortcut",def.bad,"这不能解决真正的职责或业务约束。")]),
 check("共同确认","怎样确认问题已处理？",def.verify,"仅要求对方口头称没有问题","实际可追踪结果与责任比口头承诺可靠。")
 ],"people:"+def.attribute)}
function staffTraining(s,who,skill,label,level){
 const d=skill==="implementation"?{observe:"核对模块依赖、现有技能与可独立运行的验证样本",practice:"配对实现一个受控接口，记录代码审查与边界用例",alt:"由同事独立实现最小模块，安排同伴复查并执行回归",bad:"只看教程就直接授予上线资格",verify:"同事独立复现接口行为，边界测试和审查证据完整",lesson:"开发能力来自独立可验证的贡献，不是看过文档。"}:skill==="operations"?{observe:"确认隔离环境、恢复目标和同事当前排障能力",practice:"同事在隔离环境独立演练备份恢复与异常告警",alt:"按可回滚手册复现故障，独立验证恢复与业务检查",bad:"直接在未授权环境操作并以日志成功代替恢复",verify:"实际恢复点、耗时、业务一致与授权路径全部独立核验",lesson:"运维资格应由可重复的演练和恢复证据支持。"}:{observe:"核对业务边界、客户确认状态和同事实际分析能力",practice:"用虚构需求做可追溯范围与容量估算，并独立评审",alt:"由同事形成约束、报价、风险和验收矩阵，交叉核对",bad:"以关系好或口头承诺代替证据和授权",verify:"需求、费用、约束和验收由同事独立解释并相互一致",lesson:"咨询能力由真实约束及交付证据体现，不能用承诺代替验收。"};
 return task("staff-"+who.id+"-"+skill,"人员培养 · "+label,who.name+"（"+who.role+"）现有Lv."+level+"。本周占用主线任务，培养后记录可验证技能证据，未来可安排匹配协作。",d.lesson,[step("能力缺口","从现有能力和真实任务确定可验证目标。",[opt("observe",d.observe,true,"明确当前差距和独立验收条件。"),wrong("guess","直接把员工标成高级工程师","没有培养证据，不能给等级。")]),step("隔离实践","选择真实可复现的培养方案。",[opt("practice",d.practice,true,"配对实践后仍须独立核验。",{},300,2),opt("careful",d.alt,true,"投入更多指导资源换取完整验证。",{},500,2),wrong("skip",d.bad,"无证据的资格不被接受。")]),check("独立验收","哪种证据能够确认培养完成？",d.verify,"只凭出勤率评定合格","必须有独立完成和复测证据。")],"staff-training")
}
// Two independent specialist teaching fixtures. Values are synthetic and
// derived from the fictional project's ID, never from actual people/devices.
function specialistSpec(p){const basis=Array.from(p.id).reduce((n,c)=>n+c.charCodeAt(0),0);
 if(p.kind==="reconciliation"){const rows=100+basis%40,late=3,duplicates=2,version=2+basis%5,aTotal=10+(basis%2)*10,aSuccess=aTotal*.9,bTotal=100+(basis%3)*10,bSuccess=bTotal*.8;return {type:"warehouse",rows,late,duplicates,version,aTotal,aSuccess,bTotal,bSuccess,num:aSuccess+bSuccess,den:aTotal+bTotal}}
 if(p.kind==="telemetry"){const rate=[10,20,25,40,50][basis%5],sync=rate-(1+basis%4),seconds=[15,20,30][basis%3],backlog=(rate-sync)*seconds;return {type:"timing",rate,sync,seconds,backlog,period:1000/rate,wcet:8}}
 return null}
function specialistReview(s,p){const spec=specialistSpec(p);
 if(spec.type==="warehouse"){const proof={rows:spec.rows,unique:spec.rows,lateApplied:spec.late,duplicateInserts:0,version:spec.version,success:spec.num,total:spec.den,unauthorized:0};return task("specialist-warehouse","专项工程 · 历史数据与口径对账",p.clientLabel+" · "+p.name+"；隔离合成工单记录 "+spec.rows+" 个真实模拟键，含 "+spec.duplicates+" 次重复重放、"+spec.late+" 次迟到更新。只做聚合分析。另两组合成样本成功数/总数："+spec.aSuccess+"/"+spec.aTotal+"、"+spec.bSuccess+"/"+spec.bTotal+"。","事实粒度是每行的业务语义；同一事实按业务键和版本幂等更新。跨不同样本量合并比例，应积累分子与分母再相除。",[
  step("粒度与版本","判断迟到和重复的身份。",[opt("observe","先固定每个工单键一行的粒度、有效来源版本及迟到窗口",true,"已确认粒度、唯一键、版本水位与原合成记录范围。",{specialistProof:{source:spec,grain:"one-key",watermark:true}}),wrong("rows","按导入批次号作为唯一键，保留每次重放为新事实","导入批次不是业务事实粒度。同一业务键更新版本而不是重复新增。")]),
  step("对账与取舍","选择可独立复算的实现。",[opt("increment","按稳定业务键及版本增量更新，再核对拒绝记录与聚合",true,"实际隔离复核："+spec.rows+" 个唯一键、迟到更新"+spec.late+"条、重复新增0；合并成功数/总数 "+spec.num+"/"+spec.den+"。",{specialistProof:proof},400,2),opt("rebuild","保留原批次，隔离重建相同粒度并对比逐键与合计",true,"多付成本换取完整重建对照。模拟结果仍为"+spec.rows+"个唯一键、重复新增0、正确分子分母 "+spec.num+"/"+spec.den+"。",{specialistProof:proof},650,2),wrong("average","逐键核对后，将两组成功率等权平均为85%","两组样本量不同，等权平均失真。应将"+spec.aSuccess+"+"+spec.bSuccess+"和"+spec.aTotal+"+"+spec.bTotal+"分别相加。")]),
  check("专项独立验收","哪些证据支持本次复核？","唯一键"+spec.rows+"、重放新增0、迟到更新"+spec.late+"、聚合"+spec.num+"/"+spec.den+"、越权0","总行数一致即可；两组等权85%","汇总必须能逐键复算；不改变原合同结果。")
 ],"specialist-review")}
 const proof={backlog:spec.backlog,missed:0,dropped:0,duplicate:0,stored:spec.backlog,unauthorized:0,period:spec.period,wcet:spec.wcet};return task("specialist-timing","专项工程 · 设备采样时限与离线缓冲",p.clientLabel+" · "+p.name+"；虚构环境记录器每秒采样"+spec.rate+"条，离线恢复期发送"+spec.sync+"条/秒，持续"+spec.seconds+"秒。仅实验台虚构状态数据。","周期、截止和执行时间不能混为一谈；生产/消费差形成真实积压。隔离实验要记录时限、记录序号、缓冲及授权边界。",[
  step("时限和资源证据","先核对实验输入。",[opt("observe","按每秒"+spec.rate+"次得周期"+spec.period+"ms，再验证最坏执行8ms",true,"周期"+spec.period+"ms、采样执行8ms；不能把发送周期当采样周期。",{specialistProof:{source:spec,scope:"synthetic",budget:true}}),wrong("guess","用发送速率计算采样周期，再以平均耗时判断","采样周期为1000/采样速率，发送是独立任务；最坏执行时间才用于时限分析。")]),
  step("缓冲与调度","期初积压为0，按输入速率和发送速率求净积压，再选择缓冲。",[opt("buffer","中断仅记录必要状态；独立同步，暂存"+spec.backlog+"条，按序重试",true,"实验测得净积压"+spec.backlog+"条，已暂存"+spec.backlog+"；截止漏失/重复/丢弃0。",{specialistProof:proof},400,2),opt("replay","隔离预留"+spec.backlog+"条暂存，分阶段重放并逐条对账",true,"多付资源验证恢复连续性，"+spec.backlog+"个暂存序号完整、重复新增0、授权反例拒绝。",{specialistProof:proof},650,2),wrong("drop","按发送总量"+(spec.sync*spec.seconds)+"条估算净积压","净积压是(生产速率−发送速率)×时间；本例为("+spec.rate+"−"+spec.sync+")×"+spec.seconds+"。")]),
  check("专项独立验收","关闭这次专项治理的必要条件？","周期"+spec.period+"ms、执行上界8ms；暂存"+spec.backlog+"、丢弃/重复/越权0","只核对发送总数和平均执行时间","专项验证需完整时限、数据与授权，不能用平均值抵消边界。")
 ],"specialist-review")}
function reviewRiskMetric(m){return m.capacity<Math.ceil(m.load*1.2)?"performance":m.actualRpo>=m.rpo||m.actualRto>=m.rto?"recovery":"security"}
function reviewScenario(p,m){const priority=reviewRiskMetric(m),recent=(p.architectureReviews||[]).slice(-2).map(r=>r.proof.scenario);return [priority,...["performance","recovery","security"].filter(k=>k!==priority)].find(k=>!recent.includes(k))||priority}
function reviewComparison(category,m){return category==="performance"?{target:Math.ceil(m.load*1.2),observed:m.capacity,meets:m.capacity>=Math.ceil(m.load*1.2),metric:"峰值请求/s"}:category==="recovery"?{target:Math.max(1,Math.floor(m.rto*.75)),observed:m.actualRto,meets:m.actualRto<=Math.max(1,Math.floor(m.rto*.75)),metric:"恢复耗时min"}:{target:100,observed:m.security,meets:null,metric:"既有授权验证%"}}
function architectureReview(s,p){const metric={load:p.load,capacity:p.quality.capacity,rpo:p.rpo,rto:p.rto,actualRpo:p.quality.rpoHours,actualRto:p.quality.rtoMinutes,security:p.quality.security,correct:p.quality.correct},category=reviewScenario(p,metric),label={performance:"容量敏感性",recovery:"恢复敏感性",security:"权限边界"}[category],views=["logical","development","process","physical","scenario"],baseline={scenario:category,views,metric},comparison=reviewComparison(category,metric);
 return task("architecture-review-"+category,"架构评估 · "+label,p.clientLabel+" · "+p.name+"，当前已验收。以真实已验证指标为基线，依据架构视图和业务场景审查未来变化；对照实验不是线上升级。","架构评审要从利益相关者场景识别敏感点与权衡。逻辑视图描述业务职责，开发视图描述模块组织，进程视图关注并发与通信，物理视图描述部署，场景贯通四类视图；质量属性以可测证据评估。",[
 step("场景与视图","本次需要核对哪些架构证据？",[opt("views","将业务操作、逻辑模块、开发依赖、并发进程和部署节点逐项关联；保留原验收指标",true,"已记录五类相互关联的视图及基线，不用单张部署图代替全局。",{reviewProof:baseline}),wrong("diagram","只画一张服务器部署图，其他约束交给后续","不能从单一视图推出业务正确性、并发或部署质量。")]),
 step("敏感点与取舍","在不修改生产架构的前提下，选择评估投入。",[opt("baseline","复核目前验收数据，明确当前负载与恢复/权限限制",true,"当前合同基线："+metric.load+"请求/s、实测容量"+metric.capacity+"；RTO "+metric.actualRto+"/"+metric.rto+"min、权限"+metric.security+"%。",{reviewProof:{mode:"baseline",comparison:null}},200,2),opt("scenario","额外增加独立假设场景，比较新目标与现有测量值",true,"敏感性对照："+comparison.metric+"，假设目标 "+comparison.target+"、现有测量 "+comparison.observed+"；"+(comparison.meets===null?"既有授权证据仅覆盖原场景；新增角色/资源须另做访问矩阵，不能据100%直接承诺。":comparison.meets?"当前证据支持该假设，但不是承诺。":"当前测量不能支持该假设，需要另排实际验证。"),{reviewProof:{mode:"scenario",comparison}},500,2),wrong("promise","未测试就承诺任何扩容/恢复目标并修改合同","推测不是测试，不能替代真实关键指标。")]),
 check("评估验收","怎样关闭本次独立评估？","保留真实基线、视图关联、假设和敏感点证据，原合同硬验收不变","为了通过评审降低原合同验收门槛","原合同、现有测量与假设场景分别记录，不凭分数抵消硬不变量。")
 ],"architecture-review")}
// All trials are small, deterministic fictional models using a recorded assessment.
// They deliberately leave the existing contract and measured production state untouched.
function riskTrial(review,decision){
 const q=review.proof,m=q.metric,c=q.comparison,category=q.scenario,sourceWeek=review.week;
 if(decision==="accept"||decision==="defer")return {sourceWeek,category,decision,trial:null,status:decision==="accept"?"accepted-risk":"deferred"};
 if(!["limited","expanded"].includes(decision))return null;
 const expanded=decision==="expanded";let trial;
 if(category==="performance"){
  const demand=c.target,capacity=m.capacity+(expanded?Math.floor(m.capacity/4):0),handled=Math.min(demand,capacity);
  trial={demand,capacity,handled,rejected:demand-handled,meets:handled===demand};
 }else if(category==="recovery"){
  const originalRestore=Math.ceil(m.actualRto*.65),verify=m.actualRto-originalRestore,restore=expanded?Math.ceil(originalRestore/2):originalRestore,total=restore+verify;
  trial={target:c.target,restore,verify,total,meets:total<=c.target};
 }else{
  // Independent fictional permissions matrix. A limited test leaves two negative cases untested.
  const cases=[{role:"editor",own:true,op:"read",expected:true},{role:"editor",own:false,op:"read",expected:false},{role:"viewer",own:true,op:"write",expected:false},{role:"viewer",own:true,op:"read",expected:true},{role:"guest",own:true,op:"read",expected:false},{role:"editor",own:false,op:"write",expected:false}];
  const results=cases.slice(0,expanded?cases.length:4).map(c=>({...c,observed:c.own&&((c.role==="editor"&&["read","write"].includes(c.op))||(c.role==="viewer"&&c.op==="read"))}));
  const tests=results.length,allowed=results.filter(c=>c.observed).length,unexpected=results.filter(c=>c.observed!==c.expected).length;
  trial={required:cases.length,tested:tests,allowed,denied:tests-allowed,unverified:cases.length-tests,unexpected,meets:tests===cases.length&&unexpected===0};
 }
 return {sourceWeek,category,decision,trial,status:trial.meets?"supported-in-trial":"still-unverified"};
}
function riskTrialSummary(e){
 if(!e.trial)return e.status==="accepted-risk"?"保留风险并明确暂不承诺新目标。":"暂缓复验，4周后重新可选；风险仍存在。";
 const t=e.trial,measure=e.category==="performance"?"模拟请求 "+t.handled+"/"+t.demand+"，未处理 "+t.rejected:e.category==="recovery"?"隔离恢复 "+t.restore+"+核验 "+t.verify+"="+t.total+"min，目标 "+t.target+"min":"授权矩阵 "+t.tested+"/"+t.required+"，未验证 "+t.unverified+"，异常 "+t.unexpected;
 return measure+"；"+(t.meets?"仅本次隔离模型支持假设。":"新目标仍缺支持证据。")+"原合同与生产状态不变。";
}
function riskFollowup(s,p,review,canDefer){
 const c=review.proof.comparison,cat=review.proof.scenario,labels={performance:"容量敏感点",recovery:"恢复敏感点",security:"新授权边界"},label=labels[cat];
 const make=(id,text,cost)=>{const proof=riskTrial(review,id);return opt(id,text,true,riskTrialSummary(proof),{riskProof:proof},cost,2)};
 const choices=[make("accept","接受风险，不承诺新目标",0),make("limited",cat==="performance"?"原容量试验，统计未处理请求":cat==="recovery"?"原恢复步骤试验，独立核验":"核对4个权限样例，记录未测项",300),make("expanded",cat==="performance"?"隔离容量+25%，完整核算请求":cat==="recovery"?"隔离并行恢复，核验不缩短":"全部6个权限样例，含拒绝路径",650)];
 if(canDefer)choices.splice(1,0,make("defer","记录资源冲突，推迟4周",0));
 choices.push(wrong("promise","未经验证，直接修改合同","未来风险、原合同和隔离试验必须严格区分。"));
 return task("risk-followup-"+review.week,"风险决策与复验 · "+label,p.name+" · 第"+review.week+"周评估："+c.metric+"假设目标"+c.target+"，既有测量"+c.observed+"；"+(c.meets===null?"新权限边界尚未验证。":"该假设不受既有证据支持。"),"架构决策记录应区分风险接受、延期和有成本的独立验证。未通过的试验也必须保留证据，不能冒充生产改进。",[
 step("绑定真实来源","先确认风险属于哪个已记录的真实评估？",[opt("trace","引用第"+review.week+"周评估及原合同；不改变生产状态",true,"已锁定原评估及新假设，原硬验收保持。"),wrong("invent","另造一个目标并抹掉原验收证据","风险必须可追溯到确有的评估。")]),
 step("风险处置选择","请选择实施隔离试验、接受风险或有期限的延期。",choices),
 check("决策验收","怎样归档本次决定？","记录真实投入、来源、观察或未验证结论；不宣称生产改造","只要选了试验就宣布风险完全消除","记录试验边界及剩余风险，保持原合同。")],"risk-followup")
}
function changeOrderTask(s,p,o){const rows=20+o.quote%41,version=p.acceptedWeek,proof={rows,unique:rows,unauthorized:0,sourceVersion:version,reconciled:true,writeBacks:0};return task("change-"+o.id,"独立变更单 · 延伸报表",p.clientLabel+" · "+p.name+"，独立报价 ¥"+o.quote+"。模拟 "+rows+" 条确认版数据，确认版本 "+version+"；额外报表不能改变原合同、授权或业务状态。","变更单是独立范围和验收，不是口头承诺或修改原合同金额。",[
 step("独立范围证据","先核对变更与原合同的边界。",[opt("observe","确认独立报表范围、稳定业务键、授权和原验收版本",true,"已确认 "+rows+" 条模拟记录，版本 "+version+"，分别追踪原合同和变更单。",{changeProof:{expected:rows,baseVersion:version,scope:true}}),wrong("overwrite","直接覆盖原合同确认结果","这会破坏既有业务约束。")]),
 step("受控实现","选择可独立复测的限定方案。",[opt("slice","从已确认数据生成独立只读报表并以稳定键核对",true,"独立视图不修改原业务状态。模拟核对："+rows+" 条、唯一键 "+rows+"、越权0、写回0。",{changeProof:proof},o.executionCost,2),opt("review","先隔离生成新报表并与人员交叉抽样后切换",true,"增加复核成本。模拟核对："+rows+" 条、唯一键 "+rows+"、越权0、写回0。",{changeProof:proof},o.executionCost+200,2),wrong("unsafe","复用不受权限约束的数据并跳过原回归","数据正确、授权和原验收不得降低。")]),
 check("变更单硬验收","什么证据才能产生独立应收？","额外样本逐键一致、权限与确认版本通过，原合同硬验收仍有效","只展示报表截图就记收款","独立验证和原业务约束都不可省略。")
 ],"change-order")}
function marketTask(s,m,p,who){
 const d=m.type==="scope"?{lesson:"需求变更独立核算范围、容量、费用与验收。原合同不可被口头需求静默扩大。",observe:"核对签署范围和实际产能，明确额外报表不属于原合同",a:"先给出独立报价及预计资源，保持原验收不变",b:"明确拒绝当期扩展，记录下一轮评审及替代方案",bad:"口头承诺免费追加所有功能，并跳过原测试",verify:"客户确认原边界，额外需求另立记录，不提前承诺收入"}:m.type==="format"?{lesson:"上游字段变化需契约版本和独立兼容回归，逐项比对缺漏、重复和权限失败；不能强行覆盖异常。",observe:"隔离合成旧版/新版样本，复现字段差异和错误路径",a:"添加版本化兼容适配与回退，并独立测试合法/异常记录",b:"暂存新版数据，人工核实差异，分阶段发布并核对旧版本",bad:"直接丢弃缺字段记录并覆写所有历史数据",verify:"独立旧新样本、错误路径与授权回归通过，保留版本证据"}:{lesson:"持续加班会消耗个人及团队的实际产能；明确交接、优先级与恢复比空口加压更可靠。",observe:"和同事核对实际工时、待办、能力缺口与已承诺期限",a:"重新划定本周优先级和安全交接，明确恢复时间",b:"安排可验证配对交接，沟通合理范围与下一轮复盘",bad:"要求继续无期限加班并隐藏排期问题",verify:"实际交接清单、责任与恢复窗口经双方确认"};
 const effects=m.type==="scope"?["认可+1/靠谱+3","认可+1/靠谱+4"]:m.type==="format"?["认可+3/靠谱+1","认可+4/靠谱+2"]:["疲劳−1/靠谱+2","疲劳−2/靠谱+4"];
 return task("market-"+m.type,m.title,(who?.name||"相关联系人")+" · "+m.reason+" 第"+m.expires+"周截止。"+m.impact,d.lesson,[
 step("事实与前兆","先核对真实问题与当前边界。",[opt("observe",d.observe,true,"对齐可复现证据。"),wrong("ignore","认为没有必要确认实际事实","前兆尚未解决。")]),
 step("处置与权衡","选一个有可验证结果的处理方式。",[opt("plan",d.a+"（"+effects[0]+"）",true,"成本较低，保留有效证据及正常关系改善。",{},100,2),opt("careful",d.b+"（"+effects[1]+"）",true,"追加确认资源换取更稳妥的协作或恢复。",{},200,2),wrong("shortcut",d.bad,"此方案违背真实约束。")]),
 check("复测并记录","什么结果才能关闭前兆？",d.verify,"口头要求对方确认，实际问题不复验","证据真实才允许关闭。")
 ],"market")
}
function bidProof(s,o){return task("bid-proof","合同前受控方案验证",o.clientLabel+" 对工程能力尚有疑问，要求验证 "+o.name+"。仅使用虚构模拟数据，目标 "+o.load+" 请求/s；本次不计合同收入。","投标证明需要可复现测试，明确边界、容量、正确性与限制；不能以宣传代替验收。",[
 step("确认客户证据","先对齐模拟数据范围、硬约束和容量目标。",[opt("scope","确认客户验收口径、数据集版本、目标 "+o.load+" 请求/s",true,"形成双方一致的可复现测量边界。",{},0,1),wrong("promise","直接向客户承诺全部性能","无数据和测试边界无法证明实际能力。")]),
 step("搭建隔离验证","如何在不触及真实考务数据的情况下验证方案？",[opt("test","用合成数据验证 "+rule(o.kind)+"、容量及失败边界",true,"记录合成测试结果、异常和不能外推的范围。",{},200,2),opt("replay","复用隔离样例并独立复测主要约束",true,"复用不等于跳过独立证据。",{},100,2),wrong("fabricate","只展示未经验证的宣传图","无法支持客户决策。")]),
 check("证据交接","客户应收到什么？","可复现数据版本、测量结果、限制、未满足约束和后续验收计划","只展示成功截图","透明证据证明能力；合同仍需另行接受。")
 ],"bid-proof")}
function service(s,def){const cost=s.cash<1000?0:80+(s.people.length-3)*10;return task(def.id,def.title,def.evidence,"公司可选择少量有实际验收的服务单保持现金流，每周只结算一次。收益不是无成本刷等级。",[
 step("识别需求","先核对服务目标和客户权限。",[
 opt("scope","明确约定范围、费用、验收与责任",true,"只承诺有证据的内容。"),wrong("anything","先承诺所有需求，范围以后再说","无边界容易造成返工和违约。")]),
 step("服务执行","选择本周能够独立验收的服务措施。",[
 opt("service",def.action,true,"符合服务约定，控制成本。",{trust:1},cost,2),
 opt("careful",def.alternative,true,"额外投入可提高客户信任。",{trust:2},cost+150,2),
 wrong("fake",def.bad,"此做法违反真实性或业务硬约束。")]),
 check("交付与实际到账","何种结果才可以结算服务费？",def.verify,"口头宣布已做完，直接记入现金","只有验收后才计实际收入。")
 ],"service:"+def.attr+":"+def.reward)}
return {discovery,design,delivery,acceptance,debt,capacity,routine,service,operations,business,people,peopleTask,marketTask,staffTraining,changeOrderTask,architectureReview,reviewScenario,reviewComparison,riskTrial,riskTrialSummary,riskFollowup,specialistSpec,specialistReview,bidProof,businessRules,DOMAIN,domainSummary};
});
