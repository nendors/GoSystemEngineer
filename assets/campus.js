(function(root,factory){const v=factory();if(typeof module==="object"&&module.exports)module.exports=v;else root.GSECampus=v})(globalThis,function(){
"use strict";
const roles=[
 {id:"roommate",role:"室友",names:["林晓宇","陈知远","周明哲"],interest:"电脑硬件与校园生活"},
 {id:"senior",role:"协会学长",names:["许嘉诚","张思源","梁子安"],interest:"程序设计与社团项目"},
 {id:"mentor",role:"实验指导老师",names:["何老师","吴老师","郑老师"],interest:"工程实践与验证"}
];
function hash(str){let h=2166136261;for(const c of String(str)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function init(s){if(!s.people)s.people={};for(const r of roles){if(!s.people[r.id])s.people[r.id]={id:r.id,name:r.names[hash(s.seed+":"+r.id)%r.names.length],role:r.role,interest:r.interest,trust:0,interactions:0}}if(!s.campusEvents)s.campusEvents=[];if(s.eventTask===undefined)s.eventTask=null;if(!Number.isInteger(s.weekStartUsed))s.weekStartUsed=s.used;if(typeof s.recoveryMode!=="boolean")s.recoveryMode=false;if(typeof s.weekClosed!=="boolean")s.weekClosed=false;if(typeof s.lastActivity!=="string")s.lastActivity="";return s}
function bond(s,id,delta){const p=s.people[id];if(!p)return;p.trust=Math.max(-10,Math.min(30,p.trust+delta));p.interactions++}
function eligible(s,e){return (!e.minWeek||s.calendar.week>=e.minWeek)&&(!e.maxWeek||s.calendar.week<=e.maxWeek)&&(!e.learned||s.courseStates[e.learned]?.learned)&&(!e.trust||s.people[e.trust.id]?.trust>=e.trust.min)}
function mark(s,e,c,evidence={}){if(c.person)bond(s,c.person,c.trust||0);s.campusEvents.push({week:s.calendar.week,event:e.id,choice:c.id,person:c.person||null,result:c.log,...evidence})}
// Weekly opportunities are derived from seed+week, not from rendering or refreshing.
const pools={
 rest:[{title:"宿舍午睡",energyGain:[25,38]},{title:"校园散步",energyGain:[22,35]},{title:"图书馆小憩",energyGain:[24,36]}],
 job:[{title:"图书馆值班",energy:10,cashGain:[65,100]},{title:"机房协助",energy:13,cashGain:[75,125]},{title:"食堂帮工",energy:11,cashGain:[70,110]},{title:"整理实验器材",energy:14,cashGain:[85,130]}],
 social:[{title:"室友聚餐",cash:20,energy:5,relationshipGain:[2,4],person:"roommate"},{title:"协会交流",cash:12,energy:8,relationshipGain:[1,4],person:"senior"},{title:"请教实验老师",cash:0,energy:9,relationshipGain:[1,3],person:"mentor"},{title:"同学互助",cash:10,energy:6,relationshipGain:[2,4],person:"roommate"}],
 meal:[{title:"食堂补给",cash:22,energyGain:[34,46]},{title:"小餐馆加餐",cash:30,energyGain:[40,53]},{title:"水果与牛奶",cash:18,energyGain:[27,40]}],
 extra:[{title:"校园志愿活动",energy:9,relationshipGain:[2,4],person:"roommate"},{title:"协会项目帮忙",energy:12,relationshipGain:[2,5],person:"senior"},{title:"实验室整理",energy:11,cashGain:[40,75],relationshipGain:[1,2],person:"mentor"},{title:"二手书整理",energy:9,cashGain:[35,70]}]
};
const add=(range,n)=>range&&range.map(v=>v+n);
function activities(s,level=1,businessLevel=1){
 const cashBonus=Math.min(55,Math.floor(Math.max(0,s.cash)/60))+Math.min(35,(level-1)*5)+Math.min(25,(businessLevel-1)*4),relBonus=Math.min(5,Math.floor(Math.max(0,s.relationship)/6))+Math.min(2,Math.floor((level-1)/3));
 return Object.entries(pools).map(([id,pool])=>{
  const z=pool[hash(s.seed+":"+id+":"+s.calendar.week)%pool.length],trustBonus=z.person?Math.min(2,Math.floor(Math.max(0,s.people[z.person]?.trust||0)/8)):0;
  return {...z,id,cash:z.cash||0,energy:z.energy||0,cashGain:add(z.cashGain,cashBonus),relationshipGain:add(z.relationshipGain,relBonus+trustBonus),trustGain:z.person?[1,3]:null,recovery:id==="rest"||id==="meal"};
 });
}
function activityLabel(o){const fmt=r=>r[0]===r[1]?r[0]:r.join("~");const gain=[o.cashGain?"+¥"+fmt(o.cashGain):"",o.relationshipGain?"人际+"+fmt(o.relationshipGain):"",o.energyGain?"精力+"+fmt(o.energyGain):""].filter(Boolean).join(" · ");const cost=[o.cash?"−¥"+o.cash:"",o.energy?"精力−"+o.energy:""].filter(Boolean).join(" · ");return o.title+"　"+gain+(cost?"（"+cost+"）":"")}
// Titles are achievements, NOT knowledge levels or real professional certificates.
const titles=[
 {id:"freshman",name:"初入校园",desc:"开启新的大学生活",test:()=>true},
 {id:"knowledge2",name:"基础探索者",desc:"知识能力达到 Lv.2",test:(s,l)=>l>=2},
 {id:"knowledge4",name:"勤学进阶者",desc:"知识能力达到 Lv.4",test:(s,l)=>l>=4},
 {id:"knowledge6",name:"扎实的学习者",desc:"知识能力达到 Lv.6",test:(s,l)=>l>=6},
 {id:"hardware-lab",name:"装机学徒",desc:"计算机组成实操达到80分",test:s=>(s.courseStates.hardware?.practical??0)>=80},
 {id:"coding-lab",name:"代码初体验",desc:"程序设计理论与实操均达到60分",test:s=>(s.courseStates.coding?.theory??0)>=60&&(s.courseStates.coding?.practical??0)>=60},
 {id:"test-helper",name:"测试小能手",desc:"数组与函数课程实操均达到80分",test:s=>(s.courseStates.arrays?.practical??0)>=80&&(s.courseStates.functions?.practical??0)>=80},
 {id:"friendly",name:"校园热心人",desc:"人际达到10",test:s=>s.relationship>=10},
 {id:"trusted",name:"可靠的伙伴",desc:"任一人物信任达到8",test:s=>Object.values(s.people).some(p=>p.trust>=8)},
 {id:"cash1500",name:"生活理财家",desc:"资金达到1500元",test:s=>s.cash>=1500},
 {id:"threeweeks",name:"有始有终",desc:"完成至少3周的结算",test:s=>s.weekHistory.length>=3},
 {id:"event-solver",name:"校园排障员",desc:"验收解决3个独立真实问题事件",test:s=>new Set(s.campusEvents.filter(e=>e.solved&&e.analysis).map(e=>e.event)).size>=3}
];
function titleState(s,level){
 if(!s.titles||!Array.isArray(s.titles.unlocked))s.titles={unlocked:["freshman"],equipped:"freshman"};
 const gained=[];for(const t of titles)if(!s.titles.unlocked.includes(t.id)&&t.test(s,level)){s.titles.unlocked.push(t.id);gained.push(t.name)}
 if(!s.titles.unlocked.includes(s.titles.equipped)||!titles.some(t=>t.id===s.titles.equipped))s.titles.equipped="freshman";
 return {equipped:s.titles.equipped,name:titles.find(t=>t.id===s.titles.equipped)?.name||"初入校园",gained,list:titles.map(({id,name,desc})=>({id,name,desc,unlocked:s.titles.unlocked.includes(id)}))};
}
function equipTitle(s,id,level){const t=titleState(s,level);if(!t.list.some(x=>x.id===id&&x.unlocked))throw Error("称号尚未解锁。");s.titles.equipped=id;return titleState(s,level)}
return {init,bond,eligible,mark,activities,activityLabel,titleState,equipTitle};
});
