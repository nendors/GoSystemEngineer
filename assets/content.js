/* Original educational scenarios. Options use stable IDs so permutations never change correctness. */
(function(root,factory){const v=factory(typeof module==="object"&&module.exports?require("./event-content.js"):root.GSEEventContent,typeof module==="object"&&module.exports?require("./university-content.js"):root.GSEUniversityContent,typeof module==="object"&&module.exports?require("./question-bank.js"):root.GSEQuestionBank,typeof module==="object"&&module.exports?require("./university-events.js"):root.GSEUniversityEvents,typeof module==="object"&&module.exports?require("./doubled-content.js"):root.GSEDoubledContent,typeof module==="object"&&module.exports?require("./deep-content.js"):root.GSEDeepContent);if(typeof module==="object"&&module.exports)module.exports=v;else root.GSEContent=v})(globalThis,function(EventContent,University,QuestionBank,UniversityEvents,Doubled,Deep){
"use strict";
const q=(id,prompt,options,correct,explanation)=>({id,prompt,options:options.map(([id,text])=>({id,text})),correct,explanation});
const step=(id,title,evidence,options,correct,feedback)=>({id,title,evidence,options:options.map(([id,text])=>({id,text})),correct,feedback});
const courses=[
{id:"hardware",icon:"◈",name:"计算机组成原理",tag:"硬件 · 大一",desc:"从一台电脑认识组件、内存和存储的边界。",lesson:[
{title:"一台电脑里的六个角色",body:"CPU 执行指令；主存（RAM）为正在运行的程序与数据提供工作空间；硬盘存储程序和文件；主板连接各组件；电源供电；外设负责输入输出。内存是易失的，关机丢失内存中的普通数据，而磁盘可持久保存文件。"},
{title:"容量不是速度",body:"内存容量决定能同时容纳多少数据，并不等于每秒处理多少指令。1 KiB = 1024 B，1 MiB = 1024 KiB，1 GiB = 1024 MiB。内存不足可能触发磁盘分页；增加内存能减少此类等待，但不能让所有任务同比提速。"},
{title:"兼容性先于数量",body:"主板与插槽必须支持内存类型、单条容量及总容量。不同内存代际即使看起来相似，也不可假定能互换。购买前对照主板手册，安装后通过自检和系统读数确认。不要盲目加电或强行插入。"},
{title:"数据经过哪里？",diagram:"磁盘（持久） → 内存（工作区） ↔ CPU（执行） → 输出设备",body:"程序加载后由 CPU 从内存获取指令并计算，结果可先存在内存，保存时写回磁盘。遇到性能问题，先测哪一环节等待最久，再考虑升级。"}],
exam:[
q("h1","以下哪个组件主要负责执行机器指令？",[["a","硬盘"],["b","CPU"],["c","电源"],["d","显示器"]],"b","处理器执行指令。硬盘负责存储，其他组件承担供电或输出。"),
q("h2","2 GiB 等于多少 MiB？",[["a","2000 MiB"],["b","1024 MiB"],["c","2048 MiB"],["d","4096 MiB"]],"c","1 GiB = 1024 MiB，所以 2 × 1024 = 2048 MiB。"),
q("h3","突然断电且没有保存，普通内存中的未保存文本通常会怎样？",[["a","自动写到磁盘"],["b","自行转入 CPU"],["c","仍然永久保留"],["d","丢失"]],"d","RAM 易失，断电后普通内存中的数据通常丢失。"),
q("h4","要给指定主板升级内存，第一步应该做什么？",[["a","根据外观买最大容量"],["b","检查主板手册支持的内存规格与容量"],["c","仅比较内存价格"],["d","换显示器"]],"b","先确认兼容性，随后按预算及工作负载选配。")],
practice:{title:"宿舍电脑装机",scenario:"模拟实验设备：主板仅支持 DDR3，两个插槽，每个最多 2 GiB，总计最多 4 GiB。目标是低于 350 元升级到 4 GiB；现在内存为空，配置仅用于虚构实验。",steps:[
step("h-p1","挑选硬件","实验室给出四份报价，请先检查规格。",[["a","2 × 2 GiB DDR2：180 元"],["b","1 × 4 GiB DDR3：220 元"],["c","2 × 2 GiB DDR3：300 元"],["d","2 × 2 GiB DDR4：260 元"]],"c",{"a":"内存类型不兼容。","b":"单条容量超出主板限制。","c":"两个兼容插槽各 2 GiB，共 4 GiB，预算内。","d":"该主板不支持 DDR4。"}),
step("h-p2","模拟开机自检","硬件配置确认。模拟开机后 BIOS 显示 2048 MiB，你需要确认 4 GiB 的识别情况。",[["a","忽略容量，直接算验收通过"],["b","先关机断电，按手册检查第二条内存是否正确安装"],["c","直接购买第三条内存"]],"b",{"a":"目标是 4 GiB，当前未达到。","b":"先按安全流程检查安装。重新测试后 BIOS 显示 4096 MiB。","c":"没有第三个插槽，先排查现有配置。"}),
step("h-p3","验收","复测 BIOS 显示 4096 MiB，实验系统采用 64 位且内存可用。",[["a","记录配置与测试结果，完成验收"],["b","只记录价格，略过测试"],["c","宣布所有程序速度提高两倍"]],"a",{"a":"规格、容量和测试证据齐全，验收通过。","b":"无法证明配置符合目标。","c":"容量不能直接推导所有程序速度。"})
]}},
{id:"binary",icon:"01",name:"数据表示与进制",tag:"数学 · 大一",desc:"从二进制、位、字节到数据容量与编码。",lesson:[
{title:"位与字节",body:"计算机以二进制位（bit）表示信息。8 个 bit 构成 1 byte（B）。无符号 n 位整数可以表示从 0 到 2ⁿ−1 的范围，例如 8 位表示 0 到 255。"},
{title:"二进制转换",body:"每个二进制位的权重从右向左是 1、2、4、8……例如 1011₂ = 8 + 0 + 2 + 1 = 11₁₀。十六进制每个数字对应 4 个二进制位，常用 0x 前缀。"},
{title:"存储量怎么计算",body:"假设一份记录占 32 B，1000 份记录的数据量是 32000 B（不含索引、记录头等开销）。传输速率常用 Mb/s，容量常用 MB，1 byte = 8 bit，所以理想 8 Mb/s 相当于 1 MB/s（十进制单位，不计协议开销）。"},
{title:"一个编号为什么不一定是整数",diagram:"原始文本「0017」 ≠ 文本「17」 ；转为整数后两者皆为 17",body:"编号是标识符，不一定参与计算。含有前导零、有字母、或者来自不同来源时，保持原始文本及其来源；数字相同不等于同一个业务对象。"}],
exam:[
q("b1","二进制 1011 等于十进制多少？",[["a","9"],["b","10"],["c","11"],["d","13"]],"c","8 + 0 + 2 + 1 = 11。"),
q("b2","8 位无符号整数的最大值是多少？",[["a","127"],["b","128"],["c","256"],["d","255"]],"d","最大值为 2⁸−1 = 255。"),
q("b3","16 Mb/s 理想数据传输速度等于多少 MB/s？（按十进制、不计开销）",[["a","2"],["b","8"],["c","16"],["d","128"]],"a","bit 转 byte 除以 8，16 ÷ 8 = 2 MB/s。"),
q("b4","如报名编号需区分 0017 与 17，应该怎么保存？",[["a","整数"],["b","原始文本并保持来源"],["c","浮点数"],["d","删除前导零"]],"b","编号身份的语义由业务定义，保留原始文本和来源避免误合并。")],
practice:{title:"社团成员登记",scenario:"学生社团导出两份匿名模拟名单 A:0017、B:17。两条记录属于不同成员。每条数据固定 64 B，不含文件头或额外开销。",steps:[
step("b-p1","保存规则","原始号有前导零，分表可能出现同号。要求区分来源。",[["a","按整数存储并按号码合并"],["b","只按姓名"],["c","保留来源与原始文本编号"]],"c",{"a":"两个号码会同为整数 17。","b":"同名不能确定身份。","c":"组合来源与文本标识保留身份。"}),
step("b-p2","估算数据量","测算 500 条固定 64 B 记录的裸数据量。",[["a","32000 B"],["b","4000 B"],["c","320000 B"]],"a",{"a":"500 × 64 = 32000 B。","b":"计算时错误除以 8。","c":"多乘了 10。"}),
step("b-p3","检验结果","导入结果实际包含 A:0017、B:17 两个唯一来源编号。",[["a","仅看任务显示成功，不查条数"],["b","核对来源编号和原清单，确认每条保留"],["c","如果姓名相同就删一条"]],"b",{"a":"任务成功并不保证业务完整。","b":"两条身份独立，并与输入逐条一致。","c":"同名不是重复成员的证明。"})
]}},
{id:"coding",icon:"{ }",name:"程序设计入门",tag:"编程 · 大一",desc:"变量、条件、循环与调试，构建第一段可靠代码。",lesson:[
{title:"用变量记录状态",body:"变量用于保存当前值，赋值语句更新变量。假设 int x = 2; x = x + 3; 执行后 x 是 5。整数除法与实数除法不同，在 C 语言中两个正整数 7 / 2 的结果是 3。"},
{title:"条件与边界",body:"if 条件为真才执行指定分支。在 C 中 >= 表示大于或等于，== 比较相等，= 是赋值。若规则为考试 60 分及以上及格，就应该判断 score >= 60，并测试 59、60、61。"},
{title:"循环与累加",diagram:"sum = 0 → i = 1 → sum += i → i++ → 条件继续?",body:"for (int i = 1; i <= 3; i++) sum += i; 若 sum 初始为 0，循环结束是 6。循环初始值、继续条件与更新方向共同决定次数。"},
{title:"调试先复现",body:"把问题变成最小输入和预期结果，然后查看每一步变量变化。修复之后用相同输入复测、增加边界样本，而不是只跑一次正常样例。"}],
exam:[
q("c1","int x=2; x=x+3; 执行后 x 是多少？",[["a","2"],["b","5"],["c","3"],["d","6"]],"b","先存 2，再把 x+3 的值 5 赋给 x。"),
q("c2","C 中两个正整数 7 / 2 的结果是多少？",[["a","3"],["b","3.5"],["c","4"],["d","0"]],"a","两个整数做除法，结果舍去小数部分。"),
q("c3","规则是 60 分及以上及格，应使用哪个条件？",[["a","score > 60"],["b","score == 60"],["c","score >= 60"],["d","score < 60"]],"c","60 分必须包含在通过范围内，使用 >=。"),
q("c4","sum 从 0 开始，依次累加 1、2、3 后值是多少？",[["a","3"],["b","9"],["c","0"],["d","6"]],"d","0+1+2+3=6。")],
practice:{title:"程序社团的小测统计器",scenario:"任务：统计三名同学的成绩中有多少人达到 60 分及以上。输入为 59、60、61，预期为 2 人。",steps:[
step("c-p1","重现错误","已有 C 代码 if (score > 60) passed++; 实际输出 1 人。",[["a","先修改总人数为2"],["b","检查 60 分边界判断"],["c","认为测试样本错误"]],"b",{"a":"硬编码不能推广到其他输入。","b":"60 分因 > 被排除，发现边界问题。","c":"需求已明确包含 60 分。"}),
step("c-p2","修复条件","需要改动 if 语句，及格规则不变。",[["a","if (score >= 60) passed++;"],["b","if (score == 60) passed++;"],["c","if (score < 60) passed++;"]],"a",{"a":"包含所有大于等于 60 的分数。","b":"只有恰好 60 分会计数。","c":"这是统计不及格。"}),
step("c-p3","回归测试","修复后测试输入 59、60、61。还需要什么？",[["a","一次正常输入即可，不测边界"],["b","重新运行边界样本，并测试全不及格、全及格"],["c","删掉测试，让老师看源代码"]],"b",{"a":"仍可能漏掉特殊输入。","b":"边界得到 2、全不及格得到 0、全及格得到 3，验收通过。","c":"源代码并不能代替运行验证。"})
]}}
];
// Stable knowledge IDs and explicit links: prerequisites are curricular, not hidden score gates.
const topicSets=[
 [["hw.roles","组件分工与数据路径",[],["h1","h3","h5","h6"],[]],["hw.capacity","容量与性能",["hw.roles"],["h2","h7","h8"],["h-p3"]],["hw.compat","兼容性与验收",["hw.roles","hw.capacity"],["h4","h9","h10"],["h-p1","h-p2"]]],
 [["data.bits","位、字节与整数范围",[],["b2","b5","b6"],[]],["data.convert","进制转换",["data.bits"],["b1","b7","b8"],[]],["data.size","数据量与传输率",["data.bits"],["b3","b9"],["b-p2"]],["data.identity","标识符与完整性",[],["b4","b10"],["b-p1","b-p3"]]],
 [["code.values","变量与整数运算",[],["c1","c2","c5","c6"],[]],["code.branch","条件与边界",["code.values"],["c3","c7"],["c-p1","c-p2"]],["code.loop","循环累加",["code.values"],["c4","c8"],[]],["code.test","复现与回归验证",["code.branch"],["c9","c10"],["c-p3"]]]
];
const extra=[
 [
 q("h5","编辑器打开一份存在硬盘上的文本，未保存的修改通常首先位于哪里？",[["a","RAM"],["b","显示器"],["c","电源"],["d","网线"]],"a","程序运行中的普通工作数据位于内存；保存时才写回持久存储。"),
 q("h6","输入设备的例子是哪一个？",[["a","显示器"],["b","键盘"],["c","硬盘"],["d","电源"]],"b","键盘把用户输入送往计算机；显示器输出信息。"),
 q("h7","内存总容量 4 GiB，工作集仅约 1 GiB 且无分页，换成 8 GiB 能否保证 CPU 密集计算提速一倍？",[["a","一定翻倍"],["b","一定变慢"],["c","不能保证，先测 CPU 和等待情况"],["d","内存与 CPU 完全无关系"]],"c","容量并非 CPU 指令吞吐量；原内存充足时，加容量不必然提高计算速度。"),
 q("h8","一条 512 MiB 内存和一条 1536 MiB 内存，按容量相加是多少 GiB？",[["a","1"],["b","1.5"],["c","2"],["d","4"]],"c","512+1536=2048 MiB，除以1024 得2 GiB。这里只考容量，真实兼容性须另查。"),
 q("h9","实验主板共两个插槽，各最多 2 GiB，总计最多 4 GiB。下列哪种单条容量不符合限制？",[["a","512 MiB"],["b","1 GiB"],["c","2 GiB"],["d","4 GiB"]],"d","单条上限为2 GiB，4 GiB 超限，即使未超过总上限。"),
 q("h10","维修后 BIOS 显示符合目标的内存容量，但没有记录测试。哪项最合理？",[["a","记录配置、自检结果并检查系统识别"],["b","直接保证所有程序速度翻倍"],["c","只保存报价"],["d","删除测试记录"]],"a","验收应该保存实际证据；自检容量正确不代表所有程序性能翻倍。")
 ],
 [
 q("b5","24 bit 等于多少 byte？",[["a","2"],["b","3"],["c","24"],["d","192"]],"b","每个字节8位，24 ÷ 8 = 3。"),
 q("b6","4 位无符号整数一共能表示多少个不同值？",[["a","4"],["b","8"],["c","15"],["d","16"]],"d","共有2⁴=16个值，从0到15。"),
 q("b7","二进制 1100₂ 对应十进制多少？",[["a","6"],["b","10"],["c","12"],["d","14"]],"c","8+4+0+0=12。"),
 q("b8","十六进制 0x1A 的十进制值是多少？（A=10）",[["a","11"],["b","16"],["c","26"],["d","110"]],"c","1×16+10=26。"),
 q("b9","800 条每条 40 B 的模拟记录需要多少裸数据容量？",[["a","3200 B"],["b","32000 B"],["c","320000 B"],["d","840 B"]],"b","800×40=32000 B。不计文件头和索引。"),
 q("b10","A 表编号 X03 与 B 表编号 X03 属于不同人，怎样核验合并后的身份？",[["a","仅按 X03 去重"],["b","仅按姓名"],["c","分别检查来源与原始编号是否均保留"],["d","改写为整数"]],"c","两条记录的来源不同，应验证组合标识，不能把相同文本号码当作同一人。")
 ],
 [
 q("c5","C 代码 int n=5; n=n*2; n=n-3; 最终 n 是多少？",[["a","2"],["b","7"],["c","10"],["d","13"]],"b","先得到10，再减3。"),
 q("c6","C 中 int a=9/4; 的结果是多少？（正整数）",[["a","2"],["b","2.25"],["c","3"],["d","4"]],"a","正整数除法截去小数部分，结果2。"),
 q("c7","规定年龄恰好18也符合条件。哪一个 C 表达式正确？",[["a","age > 18"],["b","age == 18"],["c","age >= 18"],["d","age < 18"]],"c","大于等于包含边界18，并且允许更大的值。"),
 q("c8","int s=0; for(int i=2;i<=4;i++) s+=i; 执行后 s 是多少？",[["a","6"],["b","7"],["c","9"],["d","10"]],"c","循环依次累加2、3、4，共9。"),
 q("c9","程序本应统计60及以上成绩，目前输入60时输出0。最先做什么？",[["a","直接修改测试数据"],["b","记录可复现输入与期望输出，再查判断条件"],["c","重装电脑"],["d","删除错误提示"]],"b","最小可复现样例与预期有助于定位边界问题。"),
 q("c10","修复及格判断后，测试哪些数据能覆盖关键边界？",[["a","只测90"],["b","只测0"],["c","59、60、61，另测全及格和全不及格"],["d","只检查是否能编译"]],"c","边界前、中、后和集合极端情况能发现常见遗漏。")
 ]
];
for(const [i,c] of courses.entries()){
 c.exam.push(...extra[i]);
 c.topics=topicSets[i].map(([id,title,requires,questions,steps])=>({id,title,requires,questions,steps,course:c.id}));
 for(const t of c.topics){for(const id of t.questions)c.exam.find(q=>q.id===id).topic=t.id;for(const id of t.steps)c.practice.steps.find(p=>p.id===id).topic=t.id}
}
// Weeks 4–6: foundational logic, arrays, modular programs. Original 2010 teaching scenarios.
const extension=[
{id:"logic",icon:"⊕",name:"逻辑与布尔运算",tag:"数学 · 大一",desc:"用真假值、真值表和逻辑组合表达计算机规则。",lesson:[
{title:"真值与逻辑运算",body:"布尔变量有真（1）和假（0）。AND（与）要求两输入都真，OR（或）至少一个真，NOT（非）翻转真假。C语言使用 &&、||、! 表达逻辑；位运算 &、| 与逻辑运算不同。"},
{title:"真值表",diagram:"A B | A∧B A∨B\n0 0 |  0   0\n0 1 |  0   1\n1 0 |  0   1\n1 1 |  1   1",body:"列出两个输入的四种组合，可以验证规则不遗漏任何情况。XOR（异或）在两个输入不同的时候为真。"},
{title:"组合与德摩根律",body:"NOT(A AND B) 等价于 NOT A OR NOT B；NOT(A OR B) 等价于 NOT A AND NOT B。用括号明确组合顺序，不凭自然语言猜。"},
{title:"规则的测试",body:"先定义每个变量的业务含义，再列出可通过和应拒绝的组合。校园实验预约需要预约有效且实验室开放。实验室关闭时即使预约有效也必须拒绝。"}
],exam:[
q("l1","A=1、B=0，A AND B 的值？",[["a","0"],["b","1"],["c","2"],["d","未定义"]],"a","AND仅在都为真时输出真，故0。"),
q("l2","A=0、B=1，A OR B 的值？",[["a","0"],["b","1"],["c","2"],["d","未定义"]],"b","OR有任一真即真，故1。"),
q("l3","A=1，NOT A 的值？",[["a","1"],["b","2"],["c","0"],["d","-1"]],"c","NOT翻转布尔真值，1变0。"),
q("l4","哪组输入使 A XOR B 为真？",[["a","0,0"],["b","1,1"],["c","0,1"],["d","两输入都真"]],"c","异或在输入不同时为真。"),
q("l5","NOT(A AND B) 等价于？",[["a","NOT A AND NOT B"],["b","NOT A OR NOT B"],["c","A OR B"],["d","A AND B"]],"b","德摩根律：对与取非等价于分别取非再或。"),
q("l6","A=0、B=0。NOT(A OR B) 的值？",[["a","0"],["b","1"],["c","2"],["d","-1"]],"b","A OR B=0，再取非得到1。"),
q("l7","实验预约必须有效且实验室开放。令 V 与 O 分别表示两个条件，应使用？",[["a","V || O"],["b","!V && O"],["c","V && O"],["d","!V || !O"]],"c","两个条件都必须满足，使用逻辑与。"),
q("l8","两个独立布尔变量的真值表应列出多少种输入组合？",[["a","2"],["b","3"],["c","4"],["d","8"]],"c","每变量两种，2×2=4。"),
q("l9","C表达式 !(1 && 0) 的结果？",[["a","1"],["b","0"],["c","2"],["d","-1"]],"a","1&&0为0，!0为1。"),
q("l10","允许访问条件是 A && B。哪些测试能覆盖所有真值组合？",[["a","只测1,1"],["b","只测0,0与1,1"],["c","只测0,1与1,0"],["d","0,0；0,1；1,0；1,1"]],"d","四种组合都应验证，尤其单条件为真的情况。")
],practice:{title:"电子实验室预约规则",scenario:"虚构校内实验室：预约有效 V 且实验室开放 O 才允许进入。实现逻辑后必须检查四组证据。",steps:[
step("l-p1","选择规则","需求明确，V与O都是布尔量。",[["a","V || O"],["b","V && O"],["c","!V"]],"b",{"a":"OR会放行未预约或关闭时的情况。","b":"两个条件必须同时成立，符合要求。","c":"未预约反而放行，不符合要求。"}),
step("l-p2","定位缺陷","旧规则 V || O 导致 V=1、O=0 时输出1。正确预期是什么？",[["a","1"],["b","不需要检查"],["c","0"]],"c",{"a":"关闭时不能进入。","b":"该输入揭示了规则错误。","c":"关闭时应拒绝，预期0。"}),
step("l-p3","验收规则","测试表显示 00→0、01→0、10→0、11→1。",[["a","四种输入均与需求一致，记录测试通过"],["b","删掉拒绝样例"],["c","只保存最后一行"]],"a",{"a":"完整真值表满足需求，可以验收。","b":"拒绝样例是必要证据。","c":"只测成功不能证明拒绝逻辑。"})
]},topics:[
{id:"logic.truth",title:"真值与运算",requires:[],questions:["l1","l2","l3","l4","l8"],steps:[]},
{id:"logic.combine",title:"逻辑组合",requires:["logic.truth"],questions:["l5","l6","l7","l9"],steps:["l-p1","l-p2"]},
{id:"logic.validation",title:"规则验证",requires:["logic.combine"],questions:["l10"],steps:["l-p3"]}
]},
{id:"arrays",icon:"▤",name:"数组与内存边界",tag:"编程 · 大一",desc:"将大量同类数据组织成数组，掌握索引、遍历与边界。",lesson:[
{title:"索引与长度",body:"C 数组 int a[4] 声明4个int元素，有效索引0、1、2、3。a[4]越界；访问越界属于未定义行为，不能依赖某次运行结果。"},
{title:"数组存储",diagram:"索引   0   1   2   3\n值    12  30  18  27",body:"数组元素在内存中连续排列。假设每个int占4 B，4个int元素总计16 B。C的int大小依实现而定，计算时应声明条件或使用sizeof。"},
{title:"遍历与查找",body:"对长度为n的数组使用 for(int i=0;i<n;i++)，不使用 i<=n。需要统计满足某条件的元素时，计数器从0开始；求最大值可从第一个有效元素开始，但需先处理空数组。"},
{title:"输入约束与测试",body:"明确最大容量、实际元素数量、合法索引、空输入及越界输入。不要因为一次测试正常就认定所有输入安全。用0、1、最大容量和超容量情况验证。"}
],exam:[
q("a1","int a[5] 的最后一个合法索引是多少？",[["a","3"],["b","4"],["c","5"],["d","6"]],"b","5个元素合法索引0到4。"),
q("a2","int a[3]={7,8,9}; a[1] 的值？",[["a","7"],["b","8"],["c","9"],["d","1"]],"b","C数组从0索引，a[1]是第二个元素。"),
q("a3","假设 int 占4 B，包含6个int的数组占多少字节？",[["a","6"],["b","10"],["c","24"],["d","48"]],"c","6×4=24 B。"),
q("a4","长度 n 的数组应采用哪个循环遍历所有元素且不越界？",[["a","i=0; i<=n; i++"],["b","i=1; i<=n; i++"],["c","i=0; i<n; i++"],["d","i=0; i>n; i++"]],"c","从0到n−1，条件 i<n。"),
q("a5","int a[3]={2,5,1}; 依次累加元素，结果是多少？",[["a","3"],["b","7"],["c","8"],["d","10"]],"c","2+5+1=8。"),
q("a6","在 C 中读取 int a[3] 的 a[3] 会怎样？",[["a","总是得到0"],["b","总是报编译错误"],["c","总是得到末尾元素"],["d","越界，属于未定义行为"]],"d","有效索引0、1、2；不能假定越界的结果。"),
q("a7","统计数组中所有 >=60 的成绩，计数器初始值应为？",[["a","0"],["b","1"],["c","60"],["d","数组长度"]],"a","没有处理任何元素时计数为0。"),
q("a8","求数组最大值，实际元素数量为0，最合理处理是什么？",[["a","读取 a[0]"],["b","报告没有数据，避免读取元素"],["c","返回最后一个元素"],["d","强行改成1个元素"]],"b","空输入没有合法元素，不能读取a[0]。"),
q("a9","数组容量8，实际只填入5个有效元素，统计时上限应该？",[["a","遍历索引0–4"],["b","遍历索引0–7"],["c","遍历索引1–8"],["d","遍历索引0–8"]],"a","实际有效数量5，应只处理0到4。"),
q("a10","要验证最多接收8条记录的程序，应重点覆盖？",[["a","仅4条"],["b","仅8条"],["c","0、1、8、9条"],["d","仅10条"]],"c","空、单条、容量边界与超容量能覆盖关键风险。")
],practice:{title:"机房设备清点",scenario:"虚构设备清点程序用数组保存最多4条实测编号，目前已输入3条，要求统计所有有效编号并拒绝超容量。",steps:[
step("a-p1","确定遍历范围","容量4，实际数量 n=3。",[["a","i=0;i<n;i++"],["b","i=0;i<=4;i++"],["c","i=1;i<=n;i++"]],"a",{"a":"只遍历索引0、1、2，刚好是实际记录。","b":"索引4越界且可能读取未填记录。","c":"遗漏索引0并访问索引3的未填记录。"}),
step("a-p2","处理输入上限","已录入4条，用户再录入1条。",[["a","写 a[4]"],["b","先检查 n<4，不满足时拒绝并提示"],["c","把 n 减1后覆盖旧记录"]],"b",{"a":"a[4]越界。","b":"拒绝超容量，保留原数据。","c":"隐式覆盖会丢失原记录。"}),
step("a-p3","确认验收","测试0条、1条、4条正确统计；第5条被拒绝，原4条未变。",[["a","只记常规场景"],["b","加入更多容量但跳过测试"],["c","记录四种边界与拒绝证据，验收通过"]],"c",{"a":"缺少边界证据。","b":"改变需求后需重新测试。","c":"数量及容量边界都有验证。"})
]},topics:[
{id:"array.index",title:"索引与存储",requires:["code.values"],questions:["a1","a2","a3","a6"],steps:[]},
{id:"array.loop",title:"数组遍历",requires:["array.index","code.loop"],questions:["a4","a5","a7","a9"],steps:["a-p1"]},
{id:"array.boundary",title:"容量与输入边界",requires:["array.index","code.branch"],questions:["a8","a10"],steps:["a-p2","a-p3"]}
]},
{id:"functions",icon:"ƒ",name:"函数与模块化测试",tag:"编程 · 大一",desc:"把复杂任务分成可独立调用与测试的函数，理解参数和返回值。",lesson:[
{title:"函数的输入输出",body:"C 中 int add(int x,int y){return x+y;} 接收两个int参数并返回整数。调用 add(2,3) 得到5。用明确的输入约束和输出说明函数的职责。"},
{title:"值传递和局部变量",body:"普通 C int 参数按值传递，函数内修改参数副本不会直接改变调用处的变量。局部变量的作用域限于其声明所在块。若需返回计算结果，可用 return。指针相关行为在后续课程学习。"},
{title:"拆分职责",diagram:"输入校验 → 计算函数 → 格式输出",body:"把输入、计算、输出分开可以单独测试计算逻辑。函数尽量只承担清晰的一项工作，并避免没有必要的全局可变状态。"},
{title:"单元测试与回归",body:"单元测试检查小函数的输入和期望输出；边界/异常情况应明确处理。修改一个函数后重跑之前通过的测试，确认没有破坏原行为。"}
],exam:[
q("f1","int square(int x){return x*x;} 调用 square(4) 返回？",[["a","4"],["b","8"],["c","16"],["d","64"]],"c","4×4=16。"),
q("f2","int twice(int x){return x*2;} twice(3) 的结果？",[["a","3"],["b","5"],["c","6"],["d","9"]],"c","3×2=6。"),
q("f3","void change(int x){x=9;} int a=2; change(a); 此后 a 的值？",[["a","2"],["b","9"],["c","0"],["d","未定义"]],"a","普通int按值传递，修改参数副本不改变a。"),
q("f4","希望计算函数向调用者提供结果，应使用？",[["a","仅修改局部变量"],["b","return 计算结果"],["c","删除输入参数"],["d","总是修改全局状态"]],"b","返回值用于向调用者传递计算结果。"),
q("f5","将输入、计算和输出拆分的主要优势？",[["a","一定减少所有运行时间"],["b","可以独立测试计算逻辑"],["c","不需要需求"],["d","不需要验证输入"]],"b","清晰拆分有助于独立验证和维护，而非保证性能。"),
q("f6","int pass(int s){return s>=60;} pass(59) 返回？",[["a","1"],["b","59"],["c","60"],["d","0"]],"d","59<60，关系表达式为假，返回0。"),
q("f7","同一函数 pass(60) 返回？",[["a","0"],["b","1"],["c","60"],["d","-1"]],"b","60>=60为真，返回1。"),
q("f8","下列哪组最适合单独检验 pass 函数？",[["a","只看程序窗口颜色"],["b","只测100"],["c","输入59、60、61，断言0、1、1"],["d","删除测试"]],"c","输入、期望和边界都明确。"),
q("f9","修改 pass函数之后，应怎样避免原来的行为被破坏？",[["a","仅运行改动后的新例子"],["b","只检查编译成功"],["c","重新执行既有测试，并增加新场景"],["d","删掉过去的用例"]],"c","回归测试检查已验证行为是否仍然成立。"),
q("f10","若 int total(int x,int y){return x+y;} 要求合法输入0–100，应对 101 怎么处理？",[["a","由明确的输入校验拒绝或报告错误"],["b","直接假定101合法"],["c","无条件改成100"],["d","删除输入约束"]],"a","输入校验必须遵守约定；不应静默修改没有授权的数据。")
],practice:{title:"社团成绩统计函数",scenario:"虚构统计软件将输入校验、是否及格、汇总输出拆分。目标：仅合法0–100评分可处理，边界60及以上返回1。",steps:[
step("f-p1","选择单一职责","函数 pass(s) 只判断已验证分数是否及格。",[["a","返回 s>=60"],["b","直接打印所有成绩"],["c","偷偷改写原始分数"]],"a",{"a":"计算函数职责清晰，结果可独立验证。","b":"输出与判断耦合。","c":"破坏输入数据的完整性。"}),
step("f-p2","检查输入边界","输入101超过约定范围，怎样处理？",[["a","直接传给 pass"],["b","校验拒绝并提示范围0–100"],["c","悄悄截断成100"]],"b",{"a":"违反输入范围，需先处理。","b":"拒绝不合法输入并给反馈，保留原始数据。","c":"未经确认改变数据。"}),
step("f-p3","回归验收","测试 -1、0、59、60、61、100、101，非法拒绝，合法分别得到预期。",[["a","删除非法用例"],["b","只验证60"],["c","保留全部用例及结果，验收"]],"c",{"a":"输入校验没有证据。","b":"遗漏边界与异常。","c":"输入校验和计算边界均得到验证。"})
]},topics:[
{id:"fn.io",title:"参数、返回与局部变量",requires:["code.values"],questions:["f1","f2","f3","f4"],steps:[]},
{id:"fn.design",title:"函数职责与输入约束",requires:["fn.io","code.branch"],questions:["f5","f6","f7"],steps:["f-p1","f-p2"]},
{id:"fn.test",title:"单元与回归测试",requires:["fn.design","code.test"],questions:["f8","f9","f10"],steps:["f-p3"]}
]}
];
for(const c of extension){for(const t of c.topics){t.course=c.id;for(const id of t.questions)c.exam.find(q=>q.id===id).topic=t.id;for(const id of t.steps)c.practice.steps.find(p=>p.id===id).topic=t.id}courses.push(c)}

for(const c of courses)c.term=1;
const originalCourseIds=courses.map(c=>c.id);
courses.push(...University.modules);
for(const c of courses){
 const rows=QuestionBank[c.id]||[];for(const [i,r] of rows.entries()){
  const topic=c.topics[i%c.topics.length],item={...q(c.id+"-bank-"+(i+1),r[0],[["a",r[1]],["b",r[2]],["c",r[3]]],"a",r[4]),topic:topic.id,difficulty:i<2?"基础":"应用"};
  c.exam.push(item);topic.questions.push(item.id);
 }
 c.examSize=Math.min(10,Math.max(4,Math.ceil(c.exam.length*.7)));
 for(const [i,item] of c.exam.entries())if(!item.difficulty)item.difficulty=i%3===0?"基础":"应用";
}
const extraCases={};
for(const c of courses){
 const b=Doubled[c.id];if(!b)continue;
 for(const [i,item] of b.questions.entries()){
  const topic=c.topics[i%c.topics.length],id=c.id+"-double-"+(i+1);
  const opts=item.options.map((text,j)=>({id:String.fromCharCode(97+j),text}));
  const correct=item.kind==="multi"?item.correct.map(j=>opts[j].id):item.kind==="number"?item.correct:opts[item.correct].id;
  c.exam.push({...item,id,options:opts,correct,topic:topic.id,difficulty:item.kind==="single"?(i%3===0?"基础":"应用"):"综合"});topic.questions.push(id);
 }
 c.examSize=Math.min(10,Math.max(4,Math.ceil(c.exam.length*.7)));
 for(const [i,r] of b.cases.entries()){const id=c.id+"-optional-case-"+(i+1);extraCases[id]={id,course:c.id,title:r[0],prompt:r[1],options:[{id:"a",text:r[2]},{id:"b",text:r[3]},{id:"c",text:r[4]}],correct:"a",explanation:r[5]}}
 c.extraPractice={title:b.title,scenario:b.scenario,steps:b.steps.map((r,i)=>{const topic=c.topics[(i+1)%c.topics.length],id=c.id+"-special-"+(i+1);topic.steps.push(id);return {id,title:r[0],evidence:r[1],options:[{id:"a",text:r[2]},{id:"b",text:r[3]},{id:"c",text:r[4]}],correct:"a",topic:topic.id,feedback:{a:r[5],b:"该处理没有满足证据或约束。"+r[5],c:"应先依据证据和验收要求判断。"+r[5]}}})};
}
// Deep chapters explicitly bind lesson pages, new questions and mastery to one stable topic.
for(const u of Deep){
 const c=courses.find(c=>c.id===u.course);
 if(!c||c.topics.some(t=>t.id===u.id)||u.requires.some(id=>!courses.slice(0,courses.indexOf(c)+1).some(course=>course.topics.some(t=>t.id===id))))throw Error("Invalid deep topic "+u.id);
 c.topics.push({id:u.id,title:u.title,requires:u.requires,course:c.id,questions:u.exam.map(q=>q.id),steps:[],deep:true});
 c.lesson.push(...u.lesson);c.exam.push(...u.exam);if(u.legacyExam?.length){c.legacyExam??=[];c.legacyExam.push(...u.legacyExam)}c.examSize=Math.max(c.examSize,c.topics.length);
}
// Legacy lesson sections are mapped to existing knowledge points, not a fixed chapter count.
// Deep pages carry an explicit topic from their definition.
const legacyLessonTopics={hardware:["hw.roles","hw.capacity","hw.compat","hw.roles"],binary:["data.bits","data.convert","data.size","data.identity"],coding:["code.values","code.branch","code.loop","code.test"],logic:["logic.truth","logic.combine","logic.validation","logic.validation"],arrays:["array.index","array.loop","array.boundary","array.boundary"],functions:["fn.io","fn.design","fn.test","fn.test"]};
for(const c of courses)for(const [i,l] of c.lesson.entries())if(!l.topic)l.topic=legacyLessonTopics[c.id]?.[i]||c.topics[Math.min(i,c.topics.filter(t=>!t.deep).length-1)].id;
const events=[
{id:"books",maxWeek:2,title:"二手教材摊",desc:"学长在宿舍楼下整理二手教材。买书可以省下复习所需的精力，也可以把钱留给后续实验。",choices:[{id:"buy",person:"roommate",trust:2,text:"买一套二手教材",cash:-80,energy:15,relationship:1,log:"买到了合适的二手书，恢复一些复习精力。"}, {id:"borrow",person:"roommate",trust:3,text:"和室友商量借阅",cash:0,energy:5,relationship:2,log:"室友愿意分享教材。"}]},
{id:"club",minWeek:2,title:"社团招新",desc:"计算机协会招募新生；认识同学或专注自己的课程都合理。",choices:[{id:"join",person:"senior",trust:4,text:"加入交流小组",relationship:4,cash:-30,energy:5,log:"认识了几位同专业同学。"}, {id:"decline",person:"senior",trust:1,text:"先把作息安排好",energy:12,log:"留出时间休息，准备下一门课程。"}]},
{id:"canteen",minWeek:2,title:"食堂周末临时帮忙",desc:"管理员问是否愿意帮忙登记库存，体验收入与精力的取舍。",choices:[{id:"job",text:"接受帮忙",cash:120,energy:-10,relationship:1,log:"赚到生活费，但有些累。"}, {id:"rest",text:"婉拒，回宿舍休息",energy:15,log:"今天把状态调整好了。"}]}
 ,
{id:"lab-check",title:"实验室值日：内存少了一半",desc:"实验指导老师请你协助排查一台虚构教学机。目标4 GiB，BIOS只显示2 GiB；不能在通电时动硬件。",maxWeek:1,learned:"hardware",choices:[
 {id:"inspect",text:"按手册断电检查内存安装并复测",person:"mentor",trust:4,energy:-8,relationship:2,log:"复测显示4 GiB；导师记住了你的规范排查。"},
 {id:"ask",text:"向实验指导老师请教并共同记录",person:"mentor",trust:2,energy:-3,relationship:1,log:"导师演示了安全检查并让你记录证据。"},
 {id:"skip",text:"先完成自己的作业，暂不接任务",energy:0,log:"本次机会让给了其他同学。"}]},
{id:"shared-notes",title:"室友邀请你一起整理复习笔记",desc:"室友记得你们之前的交流，想用自己的笔记换你的数据表示复习方法。",minWeek:2,trust:{id:"roommate",min:2},choices:[
 {id:"share",text:"共同整理笔记",person:"roommate",trust:3,energy:-6,relationship:2,log:"双方核对笔记，室友更信任你。"},
 {id:"later",text:"先休息，约下次再讨论",person:"roommate",trust:0,energy:6,log:"室友理解你现在需要休息。"}]},
{id:"club-project",title:"协会小项目邀请",desc:"学长正在准备一个虚构社团成绩统计工具。边界测试尚未通过，邀请你来看看。",minWeek:3,learned:"coding",trust:{id:"senior",min:3},choices:[
 {id:"test",text:"先提供59、60、61边界测试，核对需求",person:"senior",trust:4,energy:-8,relationship:3,log:"学长认可你的测试方法，记下未来合作意向。"},
 {id:"defer",text:"谢绝，先确保自己的课程完成",person:"senior",trust:0,log:"你留出了时间准备期末学习。"}]}
 ,
{id:"lab-rule",title:"老师邀请你核验预约规则",desc:"实验室准备改用简单预约工具，导师请你帮忙找出错误放行的组合。",minWeek:4,learned:"logic",trust:{id:"mentor",min:2},choices:[
 {id:"table",text:"列出全部真值组合",person:"mentor",trust:4,energy:-8,relationship:2,log:"导师认可你的完整规则验证。"},
 {id:"decline",text:"先完成本周学习",energy:3,log:"保留精力完成课程。"}]},
{id:"inventory",title:"机房设备清点",desc:"同学们需要核对设备登记，有人担心输入超过数组容量。",minWeek:5,learned:"arrays",choices:[
 {id:"verify",text:"核对实际数量，测试空与满容量",person:"roommate",trust:3,energy:-6,relationship:2,log:"设备清点表没有越界写入或漏记。"},
 {id:"assist",text:"帮忙搬运并收取活动补贴",cash:60,energy:-10,log:"收到活动补贴，也消耗一些精力。"},
 {id:"rest",text:"暂不参加",energy:5,log:"你保留了复习时间。"}]},
{id:"regression",title:"协会代码检查",desc:"学长邀请你检查社团工具的函数拆分和旧测试。",minWeek:6,learned:"functions",trust:{id:"senior",min:3},choices:[
 {id:"review",text:"拆分计算逻辑、提交边界和回归用例",person:"senior",trust:5,energy:-9,relationship:3,log:"学长记录了你的工程实践，后续更愿意邀请你合作。"},
 {id:"skip",text:"先专注自己的课程",energy:5,log:"将机会留给其他同学。"}]}
];
for(const e of events)if(EventContent[e.id])e.challenge=EventContent[e.id];events.push(...UniversityEvents);
const eras=[{year:2010,title:"2010 · 校园机房",description:"以当时常见的台式机、磁盘、内存和本地 C 编译实验为背景。先理解单机原理，不提前使用未来的云原生或生成式 AI。"}];
// Explicit coverage: absence means unfinished content, not a free week.
const weeks=[
 {week:1,title:"新生报到 · 认识计算机",required:["hardware"],stage:"full",kind:"course",term:1},
 {week:2,title:"机房初体验 · 数据表示",required:["binary"],stage:"full",kind:"course",term:1},
 {week:3,title:"我的第一个程序",required:["coding"],stage:"full",kind:"course",term:1},
 {week:4,title:"实验预约规则 · 逻辑",required:["logic"],stage:"full",kind:"course",term:1},
 {week:5,title:"机房清点 · 数组与边界",required:["arrays"],stage:"full",kind:"course",term:1},
 {week:6,title:"社团工具 · 模块化与测试",required:["functions"],stage:"full",kind:"course",term:1}
];
const termNames=["大一上","大一下","大二上","大二下","大三上","大三下","大四上","大四下"];
const eraNotes=["2010秋 · 校园PC与本地C实验","2011春 · C语言、函数与版本控制","2011秋 · 数据结构与算法实验","2012春 · 操作系统与TCP/IP机房","2012秋 · 关系数据库与Web开发","2013春 · 软件工程、权限和持续集成","2013秋 · 服务器虚拟化、监控与架构评审","2014春 · 单校信息化毕业项目与交接"];
const terms=termNames.map((name,i)=>({id:i+1,name,year:2010+Math.floor(i/2),gameYear:2010+Math.floor((i+1)/2),era:eraNotes[i],courses:courses.filter(c=>c.term===i+1).map(c=>c.id)}));
const cases={};
function push(term,w,title,required=[],stage="full",caseDef=null,kind="course"){const k=(term-1)*26+w;if(caseDef)cases[caseDef.id]=caseDef;weeks.push({week:k,term,title,required,stage,caseId:caseDef?.id||null,kind});}
function courseBlock(term,start,c){push(term,start,c.name+" · 学习",[c.id],"learn");push(term,start+1,c.name+" · 理论考核",[c.id],"theory");push(term,start+2,c.name+" · 实操验收",[c.id],"practice");push(term,start+3,c.name+" · 应用案例",[c.id],"full",c.reflection,"case")}
for(let term=1;term<=8;term++){
 const mods=University.modules.filter(c=>c.term===term),tc=University.termCases[term-1],all=terms[term-1].courses;
 if(term===1){mods.forEach((c,i)=>courseBlock(term,7+i*4,c));for(let i=0;i<3;i++)push(term,19+i,"学期项目 · "+tc[i].title,all,"full",tc[i],"case")}
 else{courseBlock(term,1,mods[0]);courseBlock(term,5,mods[1]);push(term,9,"期中综合 · "+tc[0].title,mods.slice(0,2).map(c=>c.id),"full",tc[0],"case");courseBlock(term,10,mods[2]);courseBlock(term,14,mods[3]);push(term,18,"期末综合 · "+tc[1].title,all,"full",tc[1],"case");for(let i=0;i<3;i++)push(term,19+i,(term===8?"毕业设计":"学期项目")+" · "+tc[2+i].title,all,"full",tc[2+i],"case")}
 push(term,22,"学业复盘 · 核查课程与错题",all,"full",null,"review");
 push(term,23,term===8?"毕业材料 · 整理课程与项目记录":"假期安排 · 自主学习与休息",[],"full",null,"holiday");
 push(term,24,term===8?"毕业交接 · 整理个人档案":"假期安排 · 校园或社会实践",[],"full",null,"holiday");
 push(term,25,term===8?"毕业准备 · 规划职业起点":"假期安排 · 准备进入下一学期",[],"full",null,"holiday");
 push(term,26,term===8?"毕业结算 · 生成大学档案":"学期结算 · 成绩与成长",all,"full",null,"settlement");
}
return{courses,events,weeks,terms,cases,extraCases,eras,semester:{year:2010,label:"大一上学期",id:"2010-1",actions:6,pass:60,practicalPass:60}};
});
