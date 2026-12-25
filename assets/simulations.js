/* Original, deterministic teaching models. No save, clock, network, or global game state. */
(function(root,factory){const v=factory();if(typeof module==="object"&&module.exports)module.exports=v;else root.GSESimulations=v})(globalThis,function(){
"use strict";
function integer(v,min,max,label){if(!Number.isInteger(v)||v<min||v>max)throw new RangeError(label+" must be an integer in ["+min+","+max+"]");return v}
function sequence(input,min,max,count,key){if(!Array.isArray(input)||input.length<1||input.length>count)throw new RangeError(key);return input.map(v=>integer(v,min,max,key))}
function schedule(input,mode="rr",quantum=2){
 if(!Array.isArray(input)||input.length<1||input.length>8)throw new RangeError("jobs");
 if(!["fcfs","sjf","rr"].includes(mode))throw new RangeError("mode");
 integer(quantum,1,20,"quantum");
 const job=input.map((v,i)=>({id:String.fromCharCode(65+i),arrival:integer(v.arrival,0,30,"arrival"),burst:integer(v.burst,1,20,"burst"),order:i,remaining:v.burst,start:null,end:null})).sort((a,b)=>a.arrival-b.arrival||a.order-b.order);
 const ready=[],trace=[];let tick=0,next=0,done=0;
 function enqueue(){while(next<job.length&&job[next].arrival<=tick)ready.push(job[next++])}
 while(done<job.length){
  enqueue();
  if(!ready.length){trace.push({id:"idle",from:tick,to:job[next].arrival});tick=job[next].arrival;enqueue()}
  if(mode==="sjf")ready.sort((a,b)=>a.burst-b.burst||a.arrival-b.arrival||a.order-b.order);
  const j=ready.shift();if(j.start===null)j.start=tick;
  const d=mode==="rr"?Math.min(quantum,j.remaining):j.remaining;
  trace.push({id:j.id,from:tick,to:tick+d});tick+=d;j.remaining-=d;
  // Arrivals at the boundary join the queue before the expired task rejoins it.
  enqueue();if(j.remaining)ready.push(j);else{j.end=tick;done++}
 }
 const rows=job.sort((a,b)=>a.order-b.order).map(({id,arrival,burst,start,end})=>({id,arrival,burst,start,end,response:start-arrival,turnaround:end-arrival,waiting:end-arrival-burst}));
 return {mode,quantum,trace,rows,averageWaiting:rows.reduce((n,r)=>n+r.waiting,0)/rows.length,averageTurnaround:rows.reduce((n,r)=>n+r.turnaround,0)/rows.length,makespan:tick,model:"单CPU、零切换开销、SJF非抢占、同到达按任务字母顺序"};
}
function pageReplacement(input,capacity,policy="lru"){
 const requests=sequence(input,0,99,30,"requests");integer(capacity,1,8,"capacity");
 if(!["fifo","lru"].includes(policy))throw new RangeError("policy");
 const frames=[],steps=[];let faults=0;
 for(const page of requests){
  const at=frames.indexOf(page),hit=at>=0;let evicted=null;
  if(hit){if(policy==="lru"){frames.splice(at,1);frames.push(page)}}
  else{faults++;if(frames.length===capacity)evicted=frames.shift();frames.push(page)}
  steps.push({page,hit,evicted,frames:frames.slice(),faults});
 }
 return {policy,capacity,steps,faults,hits:requests.length-faults,faultRate:faults/requests.length,model:"空页帧开始；FIFO按装入顺序，LRU按最近使用顺序；无预取"};
}
function averageAccess(hitPercent,hitTimeNs,extraMissNs){
 integer(hitPercent,0,100,"hit rate");integer(hitTimeNs,1,1000,"hit latency");integer(extraMissNs,0,10000,"additional miss");
 const hits=hitPercent,misses=100-hits,hitTotal=hits*hitTimeNs,missTotal=misses*(hitTimeNs+extraMissNs);
 return {hitPercent,hitTimeNs,extraMissNs,hits,misses,hitTotal,missTotal,averageNs:(hitTotal+missTotal)/100,model:"按100次代表性访问计算；未命中总时间=命中访问时间+额外未命中开销，非真实测量"};
}
function tcpHandshake(clientSeq,serverSeq,dropStage=0){
 integer(clientSeq,0,65534,"client seq");integer(serverSeq,0,65534,"server seq");integer(dropStage,0,3,"drop stage");
 const base=[{from:"客户端",to:"服务端",flags:"SYN",seq:clientSeq,ack:null},{from:"服务端",to:"客户端",flags:"SYN+ACK",seq:serverSeq,ack:clientSeq+1},{from:"客户端",to:"服务端",flags:"ACK",seq:clientSeq+1,ack:serverSeq+1}];
 const trace=[];for(let i=0;i<base.length;i++){let m=base[i];if(dropStage===i+1){trace.push({...m,lost:true});if(i===2)trace.push({...base[1],retry:true});trace.push({...m,retry:true})}else trace.push(m)}
 return {trace,established:true,model:"无数据、无序号回绕；一次指定报文丢失后恢复；末次ACK丢失由服务端重传SYN+ACK触发再次确认。"};
}
function bPlusInsert(input,leafCapacity=3){
 const keys=sequence(input,1,99,12,"keys");integer(leafCapacity,2,6,"leaf capacity");if(new Set(keys).size!==keys.length)throw new RangeError("unique keys");
 // A small leaf-directory model illustrates leaf splits, not recursive internal-node balancing.
 let leaves=[[]];const steps=[];for(const key of keys){let i=leaves.findIndex((a,j)=>j===leaves.length-1||key<leaves[j+1][0]);const a=leaves[i];a.push(key);a.sort((a,b)=>a-b);let split=false;if(a.length>leafCapacity){const right=a.splice(Math.ceil(a.length/2));leaves.splice(i+1,0,right);split=true}steps.push({key,split,separators:leaves.slice(1).map(l=>l[0]),leaves:leaves.map(l=>l.slice())})}
 return {leafCapacity,steps,model:"单层目录＋叶链简化模型；页超容量时按升序拆分，右叶首键上升至目录；不模拟多层内部节点或重复键"};
}
function indexCost(rows,matchPercent,covering,lookupCost){
 integer(rows,100,1000000,"rows");integer(matchPercent,1,100,"match percent");integer(lookupCost,1,20,"lookup cost");if(typeof covering!=="boolean")throw new RangeError("covering");
 const matches=Math.ceil(rows*matchPercent/100),scan=rows,index=3+matches*(covering?1:lookupCost+1);
 return {rows,matches,covering,scan,index,choice:index<scan?"索引估算较低":index>scan?"全表扫描估算较低":"估算持平",model:"教学成本单位：扫描每行1、索引起步3、命中索引记录1；非覆盖另计回表；真实优化器依统计与页I/O等决定"};
}
function isolationDemo(mode,commitBeforeRead){
 if(!["uncommitted","committed","snapshot"].includes(mode)||typeof commitBeforeRead!=="boolean")throw new RangeError("isolation");
 const first=100,staged=150;
 const second=mode==="snapshot"?first:mode==="uncommitted"?staged:commitBeforeRead?staged:first;
 const trace=[{event:"T1 首次读取余额",value:first},{event:"T2 暂写余额",value:staged},{event:commitBeforeRead?"T2 提交":"T2 尚未提交",value:staged},{event:"T1 第二次读取",value:second}];
 return {first,second,trace,dirty:!commitBeforeRead&&second===staged,changed:second!==first,model:"单行教学模型；快照在T1首次读取建立，未提交读与读已提交按示例语义；实际数据库实现有所不同；本实验不声称证明串行化"};
}
function cachePenetration(requests,invalidPercent,negativeTTL){
 integer(requests,1,1000,"requests");integer(invalidPercent,0,100,"invalid percent");integer(negativeTTL,0,60,"TTL");
 const invalid=Math.floor(requests*invalidPercent/100);
 // All requests occur once per second and target one identical missing key; valid keys are assumed cached.
 let db=0,valid=0,until=-1;const trace=[];
 for(let i=0;i<invalid;i++){const sec=i;if(sec>=until){db++;until=sec+negativeTTL;trace.push({sec,event:"不存在：访问数据库"})}else{valid++;trace.push({sec,event:"空值缓存命中"})}}
 return {requests,invalid,dbQueries:db,negativeHits:valid,trace:trace.slice(0,8),model:"无效请求连续、每秒1次且针对同一个不存在的键；有效键已缓存；负缓存过期立即失效，需要写入时失效与TTL边界"};
}
function queueFlow(arrival,service,capacity,seconds){
 integer(arrival,0,500,"arrival");integer(service,0,500,"service");integer(capacity,0,2000,"capacity");integer(seconds,1,20,"seconds");
 let backlog=0,rejected=0,processed=0;const trace=[];for(let t=1;t<=seconds;t++){let inQueue=backlog+arrival;const done=Math.min(inQueue,service);processed+=done;inQueue-=done;const overflow=Math.max(0,inQueue-capacity);rejected+=overflow;backlog=inQueue-overflow;trace.push({second:t,done,backlog,rejected:overflow})}
 return {backlog,rejected,processed,trace,model:"每秒先接收、消费后对剩余量执行队列容量上限；多余拒绝/背压，非真实消息队列吞吐模型"};
}
function subnet(lastOctet,prefix){
 integer(lastOctet,0,255,"address");integer(prefix,24,32,"prefix");const block=2**(32-prefix),network=Math.floor(lastOctet/block)*block,broadcast=network+block-1;
 return {ip:"192.168.10."+lastOctet,prefix,network:"192.168.10."+network,broadcast:prefix<=30?"192.168.10."+broadcast:null,hostCount:prefix<=30?block-2:prefix===31?2:1,model:prefix===31?"仅按RFC3021点对点链路示例，两地址可用":prefix===32?"单主机路由，无普通广播地址":"普通IPv4子网，网络及广播地址不用于普通主机"};
}
function workload(rps,workers,rate){
 integer(rps,1,10000,"incoming rps");integer(workers,1,20,"workers");integer(rate,1,1000,"per-worker rps");
 const capacity=workers*rate,util=rps/capacity,backlog=Math.max(0,rps-capacity);
 return {capacity,utilization:util,backlogPerSecond:backlog,model:"独立同质工作单元的理想上限；忽略共享资源、请求分布和尾延迟；利用率≥100%时没有稳态空余，不通过此模型预测真实延迟"};
}
function retry(timeout,baseBackoff,maxAttempts,deadline){
 integer(timeout,1,30,"timeout");integer(baseBackoff,0,20,"backoff");integer(maxAttempts,1,5,"max attempts");integer(deadline,1,120,"deadline");
 let elapsed=0;const trace=[];for(let i=1;i<=maxAttempts;i++){if(elapsed+timeout>deadline)break;trace.push({attempt:i,from:elapsed,to:elapsed+timeout});elapsed+=timeout;if(i<maxAttempts){const wait=baseBackoff*2**(i-1);if(elapsed+wait+timeout>deadline)break;elapsed+=wait}}
 return {trace,attempts:trace.length,totalSeconds:elapsed,model:"所有请求都超时、指数退避、不启动超出整体截止时间的完整尝试；未模拟随机抖动成功率，非幂等写入可能重复"};
}
return {schedule,pageReplacement,averageAccess,tcpHandshake,bPlusInsert,indexCost,isolationDemo,cachePenetration,queueFlow,subnet,workload,retry};
});
