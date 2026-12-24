(function(root,factory){const extras=typeof module==="object"&&module.exports?[require("./deep-sem1.js"),require("./deep-sem2.js"),require("./deep-sem3.js"),require("./deep-sem4.js"),require("./deep-sem5.js"),require("./deep-sem6.js"),require("./deep-sem7.js"),require("./deep-sem8.js")]:root.GSEDeepModules||[];const v=factory(extras);if(typeof module==="object"&&module.exports)module.exports=v;else root.GSEDeepContent=v})(globalThis,function(extras){
"use strict";
// Each independent topic has its own lesson sections, assessment and prerequisite.
// Numeric families are deterministic worked exercises, not permutations. The family
// remains inspectable and every variant has an explicit calculation and stable ID.
const challenge=(prompt,correct,steps,misconceptions=[])=>({prompt,correct,explanation:steps.join("；"),tutor:{steps,misconceptions}});
const advanced={
 "tcpip.layers-payload":[
 (mtu,ip,tran)=>challenge(`路径MTU${mtu}B，IP头${ip}B、传输头${tran}B。若新增应用层每包16B序号校验头，单包最多承载多少实际业务正文？`,mtu-ip-tran-16,[`先扣网络与传输头后为${mtu-ip-tran}B`,"每包业务前还需16B应用头",`正文上限=${mtu-ip-tran-16}B`],["传输层有效载荷不等于全部业务正文。"]),
 (mtu,ip,tran)=>challenge(`某路径MTU${mtu}B，IP头${ip}B、传输头${tran}B。路径新增中间封装24B，外层仍受同一MTU限制。每包原应用正文上限现在多少B？`,mtu-ip-tran-24,[`总头开销=${ip+tran+24}B`,`整个封装包仍须≤${mtu}B`,`原应用正文上限=${mtu-ip-tran-24}B`],["封装开销也占路径MTU。"]),
 (mtu,ip,tran)=>challenge(`路径MTU=${mtu}B，IP头${ip}B、传输头${tran}B，要求发送2000B业务正文且不进行IP分片，每个传输包独立携带全部头。最少需要几个含数据的包？`,Math.ceil(2000/(mtu-ip-tran)),[`每包正文≤${mtu-ip-tran}B`,`2000B按上限分组`,`ceil(2000/${mtu-ip-tran})=${Math.ceil(2000/(mtu-ip-tran))}`],["每个传输分段都会重复承担头开销。"]),
 (mtu,ip,tran)=>challenge(`路径MTU${mtu}B、IP头${ip}B、传输头${tran}B。某业务发送包恰好达到MTU；有效正文在发送包中的占比百分之多少？`,100*(mtu-ip-tran)/mtu,[`正文=${mtu-ip-tran}B`,`分母为整个IP数据包${mtu}B`,`占比=${100*(mtu-ip-tran)/mtu}%`],["此比例不包括题目未给出的链路层物理开销。"])
 ],
 "tcpip.layers-packets":[
 (n,p)=>challenge(`正文${n}B，单包正文上限${p}B；每个包另有40B头。如采用最少包数发送，全部头字段合计多少字节？`,40*Math.ceil(n/p),[`包数=ceil(${n}/${p})=${Math.ceil(n/p)}`,"即使最后一包正文未满也需完整头",`头合计=${40*Math.ceil(n/p)}B`],["不要把固定头开销只计一次。"]),
 (n,p)=>challenge(`正文${n}B，原单包有效上限${p}B。新封装使实际正文上限减少32B。最少含业务数据包数？`,Math.ceil(n/(p-32)),[`新正文上限=${p-32}B`,`按新上限分段`,`ceil(${n}/${p-32})=${Math.ceil(n/(p-32))}`],["分段数量可能在容量边界处增加。"]),
 (n,p)=>challenge(`正文${n}B，按每包最多${p}B分段，前面包都尽量装满且最后一包携带剩余。最后一包的正文实际字节数？`,n-p*(Math.ceil(n/p)-1),[`总包数=${Math.ceil(n/p)}`,`前${Math.ceil(n/p)-1}个满包承载${p*(Math.ceil(n/p)-1)}B`,`末包正文=${n-p*(Math.ceil(n/p)-1)}B`],["整除时末包同样装满，不是0字节。"]),
 (n,p)=>challenge(`发送${n}B正文，单包正文上限${p}B。每包额外固定58B（所有头合计）。若无重传，使用最少包数，实际发送的总字节数？`,n+58*Math.ceil(n/p),[`实际正文总和仍${n}B`,`头数=${Math.ceil(n/p)}×58B`,`总=${n+58*Math.ceil(n/p)}B`],["末包未满不需假设填充到最大正文长度。"])
 ],
 "tcpip.layers-wire":[
 (n,p,h,l)=>challenge(`发送${n}帧，正文${p}B/帧，协议头${h}B/帧，链路头尾${l}B/帧。另有每5帧追加一个无正文确认帧（尾组也追加），其头尾开销${h+l}B。总发送字节数？`,n*(p+h+l)+Math.ceil(n/5)*(h+l),[`业务帧合计${n*(p+h+l)}B`,`确认帧数=${Math.ceil(n/5)}，仅每帧${h+l}B开销`,`总=${n*(p+h+l)+Math.ceil(n/5)*(h+l)}B`],["反向确认帧也是流量，需在题设统计口径内纳入。"]),
 (n,p,h,l)=>challenge(`${n}帧各正文${p}B、协议头${h}B、链路头尾${l}B。已发生2帧完整重传，其他无重传。发送端实际线上帧字节总量（含重传）？`,(n+2)*(p+h+l),[`一帧共${p+h+l}B`,`原始及重传共${n+2}帧`,`发送量=${(n+2)*(p+h+l)}B`],["重传增加线上流量，不增加唯一业务数据量。"]),
 (n,p,h,l)=>challenge(`${n}帧、每帧正文${p}B、协议头${h}B、链路头尾${l}B，额外物理开销忽略。问所有帧中的非正文开销比例百分之多少？`,100*(h+l)/(p+h+l),[`每帧非正文${h+l}B`,`每帧全部${p+h+l}B`,`比例=${100*(h+l)/(p+h+l)}%`],["同样帧的比例不随帧数改变。"]),
 (n,p,h,l)=>challenge(`${n}帧正文${p}B，协议头${h}B、链路头尾${l}B。新数据格式把正文压缩为一半，帧数和头开销保持不变。节省多少发送字节？`,n*p/2,[`每帧正文减少${p/2}B`,"头尾开销保持不变",`总节省=${n*p/2}B`],["压缩对固定协议开销不必然产生同等收益。"])
 ],
 "tcpip.transport-ack":[
 (seq,n)=>challenge(`TCP教学模型中期待首字节${seq}，先收到从${seq+n}开始的后一连续${n}字节（中间第一段尚缺，接受乱序缓存）。累积ACK应为多少？`,seq,[`当前仍缺从${seq}开始的段`,"乱序缓存并未填补最早缺口","累积ACK仍期待首个缺失字节 "+seq],["累积确认不能跨过尚未收到的字节。"]),
 (seq,n)=>challenge(`期待字节${seq}，先收到后段[${seq+n},${seq+2*n})且缓存成功；随后前段[${seq},${seq+n})到达，无其他缺口。此后累积ACK？`,seq+2*n,["后一段先到并缓存",`前段到后连续范围合并为[${seq},${seq+2*n})`,`下一期待字节为${seq+2*n}`],["填补缺口后ACK可一次推进到已缓存连续范围的末端。"]),
 (seq,n)=>challenge(`TCP已连续收到从${seq}起的${n}字节，随后原同一段完整重传到达（数据完全相同，无新字节）。忽略控制位和回绕，新累积ACK？`,seq+n,[`初次连续接收后ACK=${seq+n}`,"重传字节全都已经确认，不增加新连续区间",`ACK仍=${seq+n}`],["重复收到相同字节不等于收到新的序号空间。"]),
 (seq,n)=>challenge(`已连续收到从${seq}起${n}字节。下一段首字节序号为${seq+n+20}，因前方缺20字节而乱序缓存；此时累积ACK是多少？`,seq+n,[`现连续覆盖至${seq+n-1}`,`最早缺失=${seq+n}`,"后续段间隔20字节，不能使ACK跨过缺失位置"],["ACK是下一期待字节，而非当前所见最大序号。"])
 ],
 "tcpip.transport-window":[
 (w,out)=>challenge(`有效接收窗口${w}B，当前飞行${out}B。随后收到覆盖1000B已发数据的累积确认（题设out≥1000），接收窗口不变。可新发最大字节数？`,w-out+1000,[`确认后在途=${out-1000}B`,`窗口上限${w}B不变`,`剩余=${w-out+1000}B`],["确认释放在途额度；重复ACK则不释放。"]),
 (w,out)=>challenge(`接收窗口${w}B、在途${out}B，同时拥塞窗口限定最多4000B在途。忽略其他条件，可新发多少字节（若无额度填0）？`,Math.max(0,Math.min(w,4000)-out),[`发送总上限取min(${w},4000)=${Math.min(w,4000)}B`,`扣在途${out}B`,`非负剩余=${Math.max(0,Math.min(w,4000)-out)}B`],["流量与拥塞约束需同时满足。"]),
 (w,out)=>challenge(`接收窗口${w}B、在途${out}B。接收端将窗口下调为原来一半，在途量尚未确认。此时最多还能发多少新数据（无额度填0）？`,Math.max(0,w/2-out),[`新窗口=${w/2}B`,`既有在途${out}B不能被瞬间撤回`,`新发额度=max(0,${w/2}-${out})=${Math.max(0,w/2-out)}B`],["窗口缩小不意味着已发的数据自动消失。"]),
 (w,out)=>challenge(`接收窗口${w}B，飞行${out}B。每个新完整数据段恰为600B（不发送短段），不考虑其他约束。最多可立即发几个新段？`,Math.floor((w-out)/600),[`可用字节额度=${w-out}`,`每个完整新段600B`,`最多floor(${w-out}/600)=${Math.floor((w-out)/600)}段`],["剩余不足一个完整段的额度不可用于这道题的固定长度段。"])
 ],
 "tcpip.transport-stream":[
 (n,a,b)=>challenge(`长度字段声明正文${n}B，已读正文片段${a}B、${b}B。现在又收到20B（可能含下一消息数据），此消息实际还缺多少正文（完整填0）？`,Math.max(0,n-a-b-20),[`前两片累积${a+b}B`,`再读20B最多填补当前正文剩余${n-a-b}B`,`还缺max(0,${n-a-b}-20)=${Math.max(0,n-a-b-20)}B`],["超过消息长度的字节留给下一条消息，不丢弃。"]),
 (n,a,b)=>challenge(`正文长度${n}B，前两次读${a}和${b}B。下一读取恰返回${n-a-b+12}B，其中可能携带下一消息头。完成当前正文后剩在解析缓冲的字节数？`,12,[`当前正文还需${n-a-b}B`,`新返回${n-a-b+12}B`,"使用当前正文所需，余12B保留供后续解析"],["TCP一次read并不等于一个应用消息。"]),
 (n,a,b)=>challenge(`收到消息头声明正文${n}B，应用协议另需4B校验字段（不计入正文）。已实际读正文${a}、${b}B，校验字段未读。还至少需要读取多少字节才可验收完整消息？`,n-a-b+4,[`正文尚缺${n-a-b}B`,"校验字段另需4B",`合计${n-a-b+4}B`],["正文齐全不等于通过完整协议校验。"]),
 (n,a,b)=>challenge(`声明正文${n}B，已读${a}+${b}B，连接随后正常结束且不再有字节。该消息距完整还缺多少正文？`,n-a-b,[`实际收到${a+b}B`,`声明要求${n}B`,`缺口=${n-a-b}B，连接结束应报告截断而非正常完整消息`],["正常TCP关闭不保证应用协议消息完整。"])
 ],
 "tcpip.performance-transfer":[
 (mb,rate)=>challenge(`传输${mb}MB（十进制），物理链路${rate}Mbps，其中20%用于协议开销等，余下全是有效数据。有效传输耗时多少秒？`,8*mb/(.8*rate),[`业务大小${8*mb}Mbit`,`有效速率=${.8*rate}Mbps`,`耗时=${8*mb/(.8*rate)}s`],["链路标称速率与有效应用吞吐不同。"]),
 (mb,rate)=>challenge(`传${mb}MB数据，链路${rate}Mbps；建立连接加入一次80ms固定等待，之后满速，无其他重叠。端到端耗时多少秒？`,.08+8*mb/rate,[`发送时间=${8*mb/rate}s`,"80ms=0.08s",`合计=${.08+8*mb/rate}s`],["固定握手等待和序列化耗时应独立计入。"]),
 (mb,rate)=>challenge(`文件${mb}MB需沿两段串联链路流式传输，速率${rate}Mbps与其一半。忽略启动、排队和尾端固定延迟，按稳态端到端瓶颈速率估算传输多久？`,16*mb/rate,[`两段瓶颈为${rate/2}Mbps`,`文件${8*mb}Mbit`,`稳态估算耗时=${16*mb/rate}s`],["流式传输瓶颈与完整文件先存后转的时间模型不同。"]),
 (mb,rate)=>challenge(`原数据${mb}MB，压缩到原体积一半，链路${rate}Mbps。压缩本身需3秒且必须先完成；忽略其他。新端到端时间多少秒？`,3+4*mb/rate,[`新数据量${mb/2}MB=${4*mb}Mbit`,`发送时间${4*mb/rate}s`,`串联加压缩3秒，总=${3+4*mb/rate}s`],["更低传输量不保证总时间一定更低。"])
 ],
 "tcpip.performance-bdp":[
 (rate,rtt)=>challenge(`链路带宽${rate}Mbps、RTT${rtt}ms。接收和发送均理想，窗口仅为BDP的一半，忽略其他限制。稳态吞吐上限多少Mbps？`,rate/2,[`BDP对应满带宽一个RTT数据量`,"窗口只有半个BDP，单RTT只能发送一半",`吞吐上限=${rate/2}Mbps`],["窗口是字节容量，吞吐是单位时间字节数。"]),
 (rate,rtt)=>challenge(`原带宽${rate}Mbps、RTT${rtt}ms，链路升级至2倍带宽、RTT相对降低一半。新BDP多少十进制字节？`,rate*125*rtt,[`新带宽${2*rate}Mbps`,`新RTT${rtt/2}ms`,`两者乘积不变，转字节后=${rate*125*rtt}B`],["带宽提升和RTT降低对BDP影响方向相反。"]),
 (rate,rtt)=>challenge(`带宽${rate}Mbps、RTT${rtt}ms，发送窗口固定10000B，吞吐受窗口/RTT与带宽双重限制。稳态吞吐上限多少Mbps？`,Math.min(rate,80/rtt),[`窗口速率=10000B×8×1000/${rtt} bit/s`,`转Mbps得${80/rtt}`,`与链路${rate}Mbps取小值=${Math.min(rate,80/rtt)}Mbps`],["需同时满足链路容量与窗口限制。"]),
 (rate,rtt)=>challenge(`理想带宽${rate}Mbps、RTT${rtt}ms，BDP为一RTT可在途字节数。若固定完整数据段最多1000B有效载荷，为允许至少一个BDP的在途数据需准备多少个完整段的窗口容量？`,Math.ceil(rate*125*rtt/1000),[`BDP=${rate*125*rtt}B`,`完整段每个1000B`,`至少ceil(${rate*125*rtt}/1000)=${Math.ceil(rate*125*rtt/1000)}个槽位`],["这是窗口空间量级，不代表必须同时发送所有段。"])
 ],
 "netdiag.subnet-hosts":[
 p=>challenge(`普通IPv4广播子网/${p}，除网络地址与广播地址外，另给默认网关和管理接口各保留1个地址。剩余可分配终端地址数？`,2**(32-p)-4,[`块总地址数${2**(32-p)}`,"网络与广播先减2，再预留2个可用地址",`终端数=${2**(32-p)-4}`],["可用主机地址与业务终端地址不是同一数量。"]),
 p=>challenge(`普通IPv4/${p}子网需进一步划成两个等大的普通广播网段；排除每个网段网络与广播后，两网段可用主机的总数量？`,2**(32-p)-4,[`新前缀/${p+1}，每块地址${2**(31-p)}`,`每块可用${2**(31-p)-2}`,`两块共${2**(32-p)-4}`],["每个普通子网都有独立网络与广播地址开销。"]),
 p=>challenge(`普通IPv4/${p}网段，计划接入10个普通终端和1个网关，排除网络广播。还剩多少可用地址（允许负值）？`,2**(32-p)-13,[`可配置主机=${2**(32-p)-2}`,"需要10+1=11地址",`剩余=${2**(32-p)-13}`],["网关也占用一个普通可配置地址。"]),
 p=>challenge(`普通IPv4/${p}广播子网包含多少个总地址（包括网络及广播），如果将其作为普通主机地址块的空间预算？`,2**(32-p),[`主机位数=32-${p}=${32-p}`,`2^主机位给全部组合数`,`总地址=${2**(32-p)}，可配置主机再另扣2`],["按地址块规划时不应把不可配置地址从块长度移除。"])
 ],
 "netdiag.subnet-network":[
 (p,x)=>{const b=2**(32-p),net=Math.floor(x/b)*b;return challenge(`示例192.0.2.${x}/${p}，不变更前缀。普通广播子网第一可配置主机地址最后段多少？`,net+1,[`块长=${b}`,`网络地址末段=${net}`,`第一可用为${net+1}`],["网络地址本身不分配给普通主机。"])},
 (p,x)=>{const b=2**(32-p),net=Math.floor(x/b)*b;return challenge(`示例192.0.2.${x}/${p}，在同一原/24地址块里选择紧邻当前子网之后的下一等大子网。其网络地址末段多少（题设存在）？`,net+b,[`当前块起点${net}、块大小${b}`,`当前结束${net+b-1}`,`后一块起点${net+b}`],["相邻子网边界按块长而不是可用主机数。"])},
 (p,x)=>{const b=2**(32-(p+1)),net=Math.floor(x/b)*b;return challenge(`原示例192.0.2.${x}/${p}。在地址保持不变下将前缀加1至/${p+1}。新的网络地址末段是多少？`,net,[`新块长度${b}`,`确定新地址所属块floor(${x}/${b})`,`网络末段=${net}`],["改变掩码会改变地址所在的子网。"])},
 (p,x)=>{const b=2**(32-p),net=Math.floor(x/b)*b;return challenge(`示例192.0.2.${x}/${p}，本题将网络地址偏移0作为块内编号起点。该地址是块内第多少偏移？`,x-net,[`网络地址末段${net}`,`当前末段${x}`,`偏移=${x}-${net}=${x-net}`],["块内偏移0等于网络地址，末偏移为广播。"])}
 ],
 "netdiag.subnet-broadcast":[
 (p,x)=>{const b=2**(32-p),lo=Math.floor(x/b)*b;return challenge(`文档地址198.51.100.${x}/${p}，普通广播网段内最后一个可配置普通主机地址的最后段是多少？`,lo+b-2,[`网络末段=${lo}`,`广播末段=${lo+b-1}`,`最后可用=${lo+b-2}`],["最后地址是广播，倒数第二才是最后主机。"])},
 (p,x)=>{const b=2**(32-p),lo=Math.floor(x/b)*b;return challenge(`文档地址198.51.100.${x}/${p}，从当前地址到广播地址的末段数值差（不含首尾计数）？`,lo+b-1-x,[`网络末段${lo}、地址块${b}`,`广播末段${lo+b-1}`,`差=${lo+b-1-x}`],["该差可为0（当前恰为广播），不意味着可新增普通主机等数。"])},
 (p,x)=>{const b=2**(32-(p-1)),lo=Math.floor(x/b)*b;return challenge(`示例地址198.51.100.${x}/${p}，若前缀缩短1位到/${p-1}，新普通广播子网广播地址末段？`,lo+b-1,[`合并后的块大小${b}`,`新网络起点${lo}`,`最后地址=${lo+b-1}`],["合并前缀需按新块边界对齐。"])},
 (p,x)=>{const b=2**(32-p),lo=Math.floor(x/b)*b;return challenge(`示例198.51.100.${x}/${p}，给定子网地址块包含网络广播。若在地址分配表标记普通主机地址数（仅扣网络和广播）而不含外部子网，是多少？`,b-2,[`网络末段${lo}，广播${lo+b-1}`,`块大小${b}`,`扣两端，普通主机数${b-2}`],["网络地址、广播地址都属于块但不能当普通主机。"])}
 ],
 "netdiag.routing-prefix":[
 (a,b,c)=>{const v=[a,b,c].sort((x,y)=>y-x);return challenge(`某目的地址匹配/${a}、/${b}、/${c}及默认/0。最长前缀路由故障且已从转发表撤下，其余有效。新选用前缀长度？`,v[1],[`按长度排序${v.map(x=>"/"+x).join("、")}`,`最长/${v[0]}已撤下`,`选剩余最长/${v[1]}`],["是否存在于实时转发表是最长匹配前提。"])},
 (a,b,c)=>challenge(`目的地址真实匹配/${a}、/${b}、/${c}和新增/${Math.max(a,b,c)+1}，所有有效。新增路由选用后，对应前缀长度是多少？`,Math.max(a,b,c)+1,[`原最长/${Math.max(a,b,c)}`,"新增路由前缀更长且确实匹配该目的",`应选/${Math.max(a,b,c)+1}`],["更长前缀必须实际覆盖目的地址。"]),
 (a,b,c)=>challenge(`目的地址匹配/${a}、/${b}、/${c}，但/${c}的下一跳未解析且在本题中明确不安装到转发表。其余可用。最长匹配前缀长度？`,Math.max(a,b),[`排除不可用的/${c}`,`候选仅/${a}和/${b}`,`最长/${Math.max(a,b)}`],["能否安装可用路由与前缀数值是不同条件。"]),
 (a,b,c)=>challenge(`目的地址真实匹配/${a}、/${b}及默认/0。另有/${c}路由前缀长度可能更大，但其网络不包含目的地址。最终选用前缀长度？`,Math.max(a,b),["最长匹配须先过滤不覆盖目标的路由",`/${c}不匹配，不进入候选`,`剩余最长/${Math.max(a,b)}`],["不能在整个路由表中盲目挑数值最大的前缀。"])
 ],
 "netdiag.routing-ttl":[
 (ttl,t)=>challenge(`DNS缓存原TTL=${ttl}秒，经过${t}秒后收到新的有效响应，重写同一记录并给出TTL=60秒。重新写入20秒后余TTL多少秒？`,40,["收到新有效响应后以其新TTL为起点","重新计时20秒","剩60−20=40秒"],["刷新会重设有效期，不继续用旧记录的剩余时间。"]),
 (ttl,t)=>challenge(`教学DNS缓存TTL=${ttl}秒，经过${t}秒后暂停业务8秒，时钟继续正常走且无刷新。此刻TTL剩余多少秒？`,Math.max(0,ttl-t-8),[`累计真实经过${t+8}秒`,"暂停业务不暂停DNS TTL时钟",`剩余=${Math.max(0,ttl-t-8)}秒`],["无业务访问也会失效。"]),
 (ttl,t)=>challenge(`缓存TTL=${ttl}秒，已过${t}秒；中间代理将收到的剩余TTL再限制到最多30秒，且转发无延迟。代理响应应标出的TTL多少秒？`,Math.min(30,Math.max(0,ttl-t)),[`原缓存剩余${Math.max(0,ttl-t)}秒`,"代理仅允许30秒上限，不能延长原有效期",`新TTL=${Math.min(30,Math.max(0,ttl-t))}秒`],["转发缓存不应自动恢复原始完整TTL。"]),
 (ttl,t)=>challenge(`TTL=${ttl}秒，已过${t}秒，接下来预估一次批处理需200秒且不刷新。批处理结束时原记录将在多少秒以前过期（若仍有效填0）？`,Math.max(0,t+200-ttl),[`批处理结束距写入${t+200}秒`,`原有效至${ttl}秒`,`已过期时长=max(0,${t+200}-${ttl})=${Math.max(0,t+200-ttl)}秒`],["到期后应用应重新查询，不能假设旧结果继续有效。"])
 ],
 "netdiag.evidence-loss":[
 (n,e)=>challenge(`授权测试探测${n}次，未响应${e}次。另有100次同等测试，其中2次未响应。合并经验未响应率百分比？`,100*(e+2)/(n+100),[`累计未响应${e+2}`,`累计探测${n+100}`,`合并=${100*(e+2)/(n+100)}%`],["未响应是观察结果，不能直接认定某网络节点丢包。"]),
 (n,e)=>challenge(`在虚构教学网络中${n}次探测${e}次未响应；独立检查表明其中3次由于测量端准备失败，整体排除无效样本。有效未响应率百分比？`,100*(e-3)/(n-3),[`有效探测数${n-3}`,`有效未响应${e-3}`,`比率=${100*(e-3)/(n-3)}%`],["排除测量端错误必须有证据，不得任意删慢结果。"]),
 (n,e)=>challenge(`教学端到端探测${n}次，未响应${e}。验收要求有效回应率至少98%，保持样本数不变。最少需要多多少次成功响应？`,Math.max(0,Math.ceil(.98*n)-(n-e)),[`目标成功≥${Math.ceil(.98*n)}次`,`现成功响应${n-e}次`,`缺口=${Math.max(0,Math.ceil(.98*n)-(n-e))}`],["是否业务成功另需校验响应内容。"]),
 (n,e)=>challenge(`教学探测${n}次未响应${e}。所有未响应请求各允许一次独立重试，已知重试中20个成功，其余仍失败。问以原请求为统计单位的最终失败率百分比？`,100*(e-20)/n,[`原未响应${e}`,`20个原请求经复测变成功，剩${e-20}`,`分母仍为原${n}请求，最终率=${100*(e-20)/n}%`],["尝试次数与逻辑请求数是不同统计口径。"])
 ],
 "netdiag.evidence-success":[
 (n,to,bad)=>challenge(`虚构探测${n}条，${to}超时、${bad}响应但业务校验错，两类互斥。仅按响应码定义成功会误把多少次失败计成功？`,bad,[`超时${to}无响应，不被计为响应成功`,`有响应但业务失败${bad}条`,`恰误计${bad}条`],["HTTP成功等传输证据不代表业务数据正确。"]),
 (n,to,bad)=>challenge(`端到端探测${n}条，${to}超时、${bad}有响应但校验错。随后将10个超时请求实际重试成功、其他初始结果不变。最终按逻辑请求计真正通过多少？`,n-to-bad+10,[`原真正通过${n-to-bad}`,"10个原失败请求重试后实际通过",`最终=${n-to-bad+10}`],["不能把所有重试尝试当作独立用户成功。"]),
 (n,to,bad)=>challenge(`虚构业务共${n}条探测，${to}超时、${bad}有响应但校验错。只问已收到响应的请求之中业务校验通过率百分数，多少？`,100*(n-to-bad)/(n-to),[`响应总数=${n-to}`,`实际校验通过=${n-to-bad}`,`条件通过率=${100*(n-to-bad)/(n-to)}%`],["条件通过率不等于全部请求端到端成功率。"]),
 (n,to,bad)=>challenge(`虚构端到端探测共${n}条，其中${to}超时、${bad}响应但校验错。验收要求至少97%全部逻辑请求真正通过。需额外修复多少失败（满足填0）？`,Math.max(0,Math.ceil(.97*n)-(n-to-bad)),[`目标真正通过≥${Math.ceil(.97*n)}`,`当前${n-to-bad}`,`缺口=${Math.max(0,Math.ceil(.97*n)-(n-to-bad))}`],["验收必须重新运行并验证完整业务结果。"])
 ],
 "process.states-util":[
 (total,busy)=>challenge(`单核CPU窗口${total}ms，忙${busy}ms，其中忙时间的20%为上下文切换开销。实际业务执行占整个窗口百分之多少？`,80*busy/total,[`业务忙时间为${busy*.8}ms`,`窗口总时长${total}ms不变`,`有效利用率=${80*busy/total}%`],["CPU忙不一定全是有效业务处理。"]),
 (total,busy)=>challenge(`单核窗口${total}ms，忙${busy}ms。优化将忙时间减去200ms，任务规模相同且观察窗口不变。新CPU空闲比例百分之多少？`,100*(total-busy+200)/total,[`新忙时间=${busy-200}ms`,`新空闲时间=${total-busy+200}ms`,`占比=${100*(total-busy+200)/total}%`],["空闲率是忙率补集，不能把旧忙时间作分母。"]),
 (total,busy)=>challenge(`两核同时测${total}ms：核0忙${busy}ms，核1只忙${total/2}ms。整体CPU忙时间占两个核可用时间的百分之多少？`,100*(busy+total/2)/(2*total),[`可用总核时间=${2*total}核·ms`,`忙核时间=${busy+total/2}`,`整体=${100*(busy+total/2)/(2*total)}%`],["多核系统用总核时间归一，不能简单用单核窗口作分母。"]),
 (total,busy)=>challenge(`单核窗口${total}ms忙${busy}ms。另有同一负载连续测500ms，其中100ms忙。两个窗口合并的CPU忙率百分之多少？`,100*(busy+100)/(total+500),[`总忙时间=${busy+100}ms`,`总窗口=${total+500}ms`,`合并=${100*(busy+100)/(total+500)}%`],["窗口长短不同不能无权平均。"])
 ],
 "process.states-overhead":[
 (n,s)=>challenge(`原发生${n}次上下文切换，每次${s}µs；新调度策略切换次数减少20%，每次成本不变。节省时间多少µs？（本题次数可整除5）`,n*s/5,[`少切换${n/5}次`,`单次${s}µs`,`节省=${n*s/5}µs`],["减少开销时间不等于任务本身的CPU时间同比减少。"]),
 (n,s)=>challenge(`调度模型切换${n}次，单次${s}µs；其中3次额外发生页表重建，各增加20µs。切换总耗时多少µs？`,n*s+60,[`常规切换=${n*s}µs`,"额外事件3×20=60µs",`总=${n*s+60}µs`],["额外事件应在原固定开销之上增加。"]),
 (n,s)=>challenge(`切换${n}次各${s}µs，应用有效执行1ms，二者串行无重叠。切换时间占总阶段百分之多少？`,100*n*s/(1000+n*s),[`1ms=1000µs`,`切换总时间=${n*s}µs`,`比例=${100*n*s/(1000+n*s)}%`],["单位需统一，总阶段包含业务和切换。"]),
 (n,s)=>challenge(`阶段要求切换总开销≤300µs，每次${s}µs；原${n}次，需要至少减少多少次切换（满足填0）？`,Math.max(0,n-Math.floor(300/s)),[`预算最多floor(300/${s})=${Math.floor(300/s)}次`,`原${n}次`,`至少减少${Math.max(0,n-Math.floor(300/s))}次`],["不能先四舍五入导致越过时间预算。"])
 ],
 "process.scheduling-fcfs":[
 (a,b,c)=>challenge(`A,B,C同刻到达，FCFS按A,B,C，服务时间${a},${b},${c}ms；每相邻任务切换耗时1ms，首次开始无开销。C的开始时间？`,a+b+2,[`A完成t=${a}`,"A→B切换1ms",`B工作${b}ms再切换1ms，C开始=${a+b+2}`],["切换开销影响实际等待时间。"]),
 (a,b,c)=>challenge(`A,B,C均t=0到达，服务需求${a},${b},${c}ms。改用非抢占SJF（相同长度按A,B,C），无切换开销。A等待多少ms？`,[b,c].filter(x=>x<a).reduce((x,y)=>x+y,0),["先按服务时间从短至长选任务",`比A更短的需求合计${[b,c].filter(x=>x<a).reduce((x,y)=>x+y,0)}ms`,"相同长度A优先，故等待只包含更短任务"],["SJF顺序不是输入顺序。"]),
 (a,b,c)=>challenge(`A于t=0到达、耗时${a}ms；B和C同时于t=1ms到达，B先排队，耗时分别${b},${c}。FCFS不抢占，无切换开销。C从到达到开始等多久？`,a+b-1,[`A在t=${a}完成，B先运行`,`C开始t=${a+b}`,`减去C到达时刻1，等待${a+b-1}ms`],["等待时间从到达时刻而非0计。"]),
 (a,b,c)=>challenge(`A,B,C同刻到达，FCFS按A,B,C，服务时间${a},${b},${c}ms，无切换开销。三任务平均周转时间多少ms？`,(3*a+2*b+c)/3,[`完成时刻分别${a}、${a+b}、${a+b+c}`,"均在0到达，完成时刻就是周转时间",`平均=${(3*a+2*b+c)/3}ms`],["平均等待与平均周转要区分。"])
 ],
 "process.scheduling-turn":[
 (start,end,cpu)=>challenge(`任务在t=${start}ms到达、t=${end}ms完成，CPU服务${cpu}ms；另有题设明确的3ms I/O阻塞且不重叠。仅就绪队列等待时间多少ms？`,end-start-cpu-3,[`周转=${end-start}ms`,`CPU与I/O共${cpu+3}ms`,`就绪等待=${end-start-cpu-3}ms`],["阻塞状态时间不是就绪队列等待。"]),
 (start,end,cpu)=>challenge(`任务到达t=${start}ms，完成t=${end}ms，服务需求${cpu}ms。新优化仅缩短排队等待的一半，其他时间不变、无I/O。新完成时刻是多少ms？`,start+cpu+(end-start-cpu)/2,[`原等待=${end-start-cpu}ms`,`新等待=${(end-start-cpu)/2}ms`,`到达+服务+等待=${start+cpu+(end-start-cpu)/2}ms`],["减少一半等待不等于缩短一半周转。"]),
 (start,end,cpu)=>challenge(`任务到达${start}ms、完成${end}ms，CPU服务${cpu}ms，无I/O。首次得到CPU的时刻是5ms，之后还有抢占。响应时间（从到达到首次运行）多少ms？`,5-start,[`到达时刻${start}ms`,"首次运行发生于5ms",`响应时间=5−${start}=${5-start}ms`],["后续被抢占影响总等待与周转，不影响首次响应时间。"]),
 (start,end,cpu)=>challenge(`任务到达${start}ms、完成${end}ms、CPU服务${cpu}ms，无I/O。周转时间与服务时间的比值（带权周转时间），是多少？`,(end-start)/cpu,[`周转=${end-start}ms`,`服务=${cpu}ms`,`两者相除=${(end-start)/cpu}`],["带权周转是无量纲比值。"])
 ],
 "process.scheduling-rr":[
 (a,b,q)=>{return challenge(`两任务A、B均t=0到达，A在前，需求${a},${b}ms，时间片${q}ms。A首次占用CPU后，如果尚未完成，B接着运行；CPU切换无开销。B首次响应延迟多少ms？`,Math.min(a,q),[`A首片最多${q}ms`,`实际运行min(${a},${q})=${Math.min(a,q)}ms`,`B紧接首次运行，响应延迟${Math.min(a,q)}ms`],["响应延迟不包含B后续等待。"])},
 (a,b,q)=>{let z=[["A",a],["B",b]],t=0,f={},trace=[];while(z.length){let [id,left]=z.shift(),d=Math.min(q,left);t+=d;trace.push(id+":"+d);left-=d;if(left)z.push([id,left]);else f[id]=t}return challenge(`RR中A、B同时到达、A优先，需求${a},${b}ms，片长${q}ms。无开销。B完成时刻多少ms？`,f.B,[`逐段执行${trace.join("、")}`,`B最后一次执行结束=${f.B}ms`,"已完成任务不再入队"],["必须模拟每个任务剩余量，末片可短于时间片。"])},
 (a,b,q)=>{let z=[["A",a],["B",b]],t=0,f={},trace=[];while(z.length){let [id,left]=z.shift(),d=Math.min(q,left);t+=d;trace.push(id+":"+d);left-=d;if(left)z.push([id,left]);else f[id]=t}return challenge(`RR中A、B同时到达、A先，需求${a},${b}ms，片长${q}ms，无开销。A累计就绪等待多少ms？`,f.A-a,[`执行顺序与片长：${trace.join("、")}`,`A周转=${f.A}ms，CPU实际${a}ms`,`等待=${f.A-a}ms`],["等待包括多个被抢占后重新入队的时间段。"])},
 (a,b,q)=>{let z=[["A",a],["B",b]],t=0,last=null,switches=0,trace=[];while(z.length){let [id,left]=z.shift();if(last&&last!==id){t++;switches++}const d=Math.min(q,left);t+=d;trace.push(id+":"+d);last=id;left-=d;if(left)z.push([id,left])}return challenge(`两个RR任务A、B同时到达、A先，需求${a},${b}ms，片长${q}ms。仅由一个任务切换到另一任务需1ms（首次与同任务继续不收费）。全部完成时刻多少ms？`,t,[`执行片依次${trace.join("、")}`,`有效CPU服务合计${a+b}ms，任务间切换${switches}次`,`总至t=${t}ms`],["时间片耗尽不一定发生任务间切换。"])}
 ],
 "process.sync-lost":[
 (start,rounds)=>challenge(`计数器初始${start}，两线程各自每轮执行一次加1，共${rounds}轮。每次操作改为真正原子递增。最终值？`,start+2*rounds,[`每轮有2个独立加1`,"原子读改写保证两次均生效",`最终=${start}+2×${rounds}=${start+2*rounds}`],["仅普通读写变量不能保证读改写整体原子性。"]),
 (start,rounds)=>challenge(`初值${start}，每轮两线程各+1，共${rounds}轮。其中前3轮发生丢失更新（每轮只增加1），后续所有轮原子正确。最终值？`,start+2*rounds-3,["正常总增量2×轮数",`三轮各少1，丢失3次`,`最终=${start+2*rounds-3}`],["错误轮次和正常轮次分别计算。"]),
 (start,rounds)=>challenge(`初值${start}，每轮两线程都先读同一旧值，一个线程写回旧值+2，随后另一个线程写回旧值+1，重复${rounds}轮。最终值？`,start+rounds,["最后写回覆盖前一个线程的+2","每轮最终实际仅增加1",`结果=${start+rounds}`],["最后写入顺序影响竞态结果，不能将所有加法直接相加。"]),
 (start,rounds)=>challenge(`初值${start}，两线程每轮各+1，共${rounds}轮，每轮发生一次丢失更新。与正确原子结果相比，最终值少多少？`,rounds,[`正确结果=${start+2*rounds}`,`竞态结果=${start+rounds}`,`差为${rounds}`],["最终相差值是丢失次数，不是整个最终值。"])
 ],
 "process.sync-locktime":[
 (n,hold,over)=>challenge(`${n}任务各持锁${hold}ms；原管理${over}ms，改用批处理后每5项共享一次管理开销（尾批也收一次），持锁工作仍逐项且串行。总时间？`,n*hold+Math.ceil(n/5)*over,[`持锁工作${n*hold}ms`,`批数=${Math.ceil(n/5)}，管理开销${Math.ceil(n/5)*over}ms`,`总=${n*hold+Math.ceil(n/5)*over}ms`],["批处理减少的是管理开销，不能减少必须执行的临界区工作。"]),
 (n,hold,over)=>challenge(`${n}项任务，原每项持锁${hold}ms+管理${over}ms。将持锁工作中恰4ms的独立部分移到锁外，可完全并行执行且已完成（本题hold≥4）。只问串行临界通道的最短时间？`,n*(hold-4+over),[`每任务临界通道少4ms`,`单项串行${hold-4+over}ms`,`合计=${n*(hold-4+over)}ms`],["题目只统计串行关键路径，不能推断全部端到端时间。"]),
 (n,hold,over)=>challenge(`${n}项独立任务可平均分给两个互不共享数据的互斥锁。每锁内严格串行，每任务${hold}ms+管理${over}ms，两锁可并行工作且均同时开始。最快全部完成多少ms？`,Math.ceil(n/2)*(hold+over),[`两个锁各处理${Math.floor(n/2)}或${Math.ceil(n/2)}项`,`单项串行${hold+over}ms`,`较慢一侧完成时刻=${Math.ceil(n/2)*(hold+over)}ms`],["只有数据确实可独立分片，锁分离才保证正确性。"]),
 (n,hold,over)=>challenge(`单互斥锁每任务持锁${hold}ms+管理${over}ms。窗口50ms，当前仍有${n}项待处理，无新增且从空闲开始。窗口内最多完整处理多少项？`,Math.min(n,Math.floor(50/(hold+over))),[`单项需${hold+over}ms`,`50ms可处理floor(50/${hold+over})=${Math.floor(50/(hold+over))}项`,`不超过实际任务数量，结果${Math.min(n,Math.floor(50/(hold+over)))}`],["最后不足一项时间不能计为已完成。"])
 ],
 "memory.paging-offset":[
 (p,v)=>challenge(`虚拟地址${v}，页大小${p}B。读取从该地址开始连续20字节，首字节偏移${v%p}。跨越多少个不同虚页？`,Math.floor((v+19)/p)-Math.floor(v/p)+1,[`起始页号${Math.floor(v/p)}`,`最后字节地址${v+19}，页号${Math.floor((v+19)/p)}`,`页数差+1=${Math.floor((v+19)/p)-Math.floor(v/p)+1}`],["读取20字节的最后地址是首地址+19。"]),
 (p,v)=>challenge(`虚拟地址${v}，原页大小${p}B改为2倍，虚拟地址不变。新虚页号是多少？`,Math.floor(v/(2*p)),[`新页大小=${2*p}B`,`虚页号为整数除法floor(${v}/${2*p})`,`页号=${Math.floor(v/(2*p))}`],["页大小变化会改变页号及页内偏移的分界。"]),
 (p,v)=>challenge(`虚拟地址${v}，页大小${p}B。不跨页最多能从此地址连续读多少字节（含首字节）？`,p-v%p,[`页内偏移=${v%p}`,`页内可读到偏移${p-1}`,`有效长度=${p-v%p}`],["从页内偏移0开始可读整一页。"]),
 (p,v)=>challenge(`虚拟地址${v}，页大小${p}B。求该地址所属页起始虚拟地址。`,Math.floor(v/p)*p,[`虚页号=${Math.floor(v/p)}`,`页起始地址偏移为0`,`页号×页大小=${Math.floor(v/p)*p}`],["页起始地址不是页号本身。"])
 ],
 "memory.paging-physical":[
 (p,frame,off)=>challenge(`页大小${p}B，当前物理页帧号${frame}，页内偏移${off}。页面被迁移至物理页帧${frame+2}且内容不变。新物理地址多少？`,(frame+2)*p+off,[`新的页帧号${frame+2}`,"同一逻辑字节的页内偏移不变",`物理地址=${(frame+2)*p+off}`],["虚拟地址不一定随物理页迁移改变。"]),
 (p,frame,off)=>challenge(`页大小${p}B，物理页帧${frame}、偏移${off}。在同一页帧内，从该位置至页末最后一个字节相差多少地址单位？`,p-1-off,[`最后一个偏移${p-1}`,`当前位置${off}`,`地址差=${p-1-off}B`],["地址差不包含两端同时计数。"]),
 (p,frame,off)=>challenge(`页大小${p}B，某逻辑页映射到物理帧${frame}，下一个逻辑页映射到不连续的物理帧${frame+3}。当前访问位于本页偏移${off}；向后移动${p-off}字节恰到下一逻辑页首。新物理地址？`,(frame+3)*p,[`移动${p-off}B后逻辑偏移变为0`,`下一逻辑页经映射到帧${frame+3}`,`新物理地址=${(frame+3)*p}`],["跨虚页的物理地址可能不连续，必须重新查页表。"]),
 (p,frame,off)=>challenge(`给定物理地址${frame*p+off}，页大小${p}B。独立反推出物理页帧号是多少？`,frame,[`物理地址由frame×页大小+偏移组成`,`页内偏移${off}小于页大小${p}`,`整数除法得到帧号${frame}`],["不能由物理帧号唯一反推出虚页号。"])
 ],
 "memory.paging-fragment":[
 (p,n)=>challenge(`页大小${p}B，长度${n}B对象与另一个100B对象分别独立整页分配。总内部碎片多少B？`,Math.ceil(n/p)*p-n+p-100,[`第一对象碎片=${Math.ceil(n/p)*p-n}B`,`第二对象一页，碎片${p-100}B`,`合计=${Math.ceil(n/p)*p-n+p-100}B`],["分别独立分配不能共用尾部空间。"]),
 (p,n)=>challenge(`长度${n}B对象在${p}B页上恰需${Math.ceil(n/p)}页。若再增加1B对象数据，且仍独立按整页分配，需额外分配多少整页？`,Math.ceil((n+1)/p)-Math.ceil(n/p),[`旧页数=${Math.ceil(n/p)}`,`新页数=${Math.ceil((n+1)/p)}`,`页数差=${Math.ceil((n+1)/p)-Math.ceil(n/p)}`],["原长度恰好页边界时即使多1B也新增一页。"]),
 (p,n)=>challenge(`页大小${p}B，有两个相同长度${n}B对象。原分别整页分配，改成一个连续打包对象后一起整页分配。省多少字节的整页容量？`,p*(2*Math.ceil(n/p)-Math.ceil(2*n/p)),[`独立页数=${2*Math.ceil(n/p)}`,`打包页数=${Math.ceil(2*n/p)}`,`页数差×${p}B=${p*(2*Math.ceil(n/p)-Math.ceil(2*n/p))}B`],["对象共用尾页的前提是确实允许打包且权限/生命周期相容。"]),
 (p,n)=>challenge(`对象${n}B，页大小由${p}B减半，仍独立整页分配。新内部碎片多少B？`,Math.ceil(2*n/p)*p/2-n,[`新页大小${p/2}B`,`需要ceil(${n}/${p/2})=${Math.ceil(2*n/p)}页`,`容量减对象长=${Math.ceil(2*n/p)*p/2-n}B`],["小页可降低碎片但也可能增加页表和TLB压力。"])
 ],
 "memory.replacement-fifo":[
 (cap,...seq)=>{let q=[],evict=0,trace=[];for(const x of seq){if(!q.includes(x)){if(q.length===cap){evict++;q.shift()}q.push(x)}trace.push(q.join("/"))}return challenge(`初始${cap}个空页帧，FIFO序列[${seq.join("、")}], 只计算因页帧已满造成的置换次数（初次装入空帧不计）。`,evict,[`每次引用后FIFO队列：${trace.join(" → ")}`,"空帧装入只产生缺页，不产生淘汰",`实际满帧淘汰${evict}次`],["缺页和置换并非完全等价。"])},
 (cap,...seq)=>{let q=[seq[0]],miss=0,trace=[];for(const x of seq){if(!q.includes(x)){miss++;if(q.length===cap)q.shift();q.push(x)}trace.push(q.join("/"))}return challenge(`FIFO容量${cap}，初始已驻留第一个引用页${seq[0]}（最早装入，其余帧空）。序列[${seq.join("、")}], 缺页多少次？`,miss,[`初始已有${seq[0]}，首次命中`,`逐次FIFO状态${trace.join(" → ")}`,`缺页${miss}次`],["冷启动空帧与已有驻留页初态不同。"])},
 (cap,...seq)=>{let q=[],miss=0,trace=[];for(const x of seq){if(!q.includes(x)){miss++;if(q.length===cap-1)q.shift();q.push(x)}trace.push(q.join("/"))}return challenge(`初始FIFO页帧容量由${cap}减少至${cap-1}（其余均空）。序列[${seq.join("、")}], 新缺页次数？`,miss,[`容量固定为${cap-1}`,`各次引用后按先入顺序${trace.join(" → ")}`,`缺页合计${miss}`],["FIFO命中不变队列顺序，需要按新容量重新模拟。"])},
 (cap,...seq)=>{let q=[],hits=0,trace=[];for(const x of seq){if(q.includes(x)){hits++;trace.push(x+"命中")}else{if(q.length===cap)q.shift();q.push(x);trace.push(x+"缺页")}}return challenge(`空FIFO容量${cap}，序列[${seq.join("、")}], 每次命中耗时2单位、缺页耗时10单位（独立总耗时）。总时间单位多少？`,2*hits+10*(seq.length-hits),[`逐次结果${trace.join("、")}`,`命中${hits}、缺页${seq.length-hits}`,`总时间=${2*hits+10*(seq.length-hits)}`],["缺页耗时是总成本，本题不再额外加命中开销。"])}
 ],
 "memory.replacement-lru":[
 (cap,...seq)=>{let q=[seq[0]],m=0,trace=[];for(const x of seq){let i=q.indexOf(x);if(i<0){m++;if(q.length===cap)q.shift()}else q.splice(i,1);q.push(x);trace.push(q.join("/"))}return challenge(`LRU容量${cap}，起初已有页${seq[0]}（其余空）。引用[${seq.join("、")}], 缺页次数？`,m,[`首项已有驻留，命中后更新LRU位置`,`每次引用后从最久到最新${trace.join(" → ")}`,`累计缺页${m}`],["命中仍要更新最近使用顺序。"])},
 (cap,...seq)=>{let q=[],m=0,trace=[];for(const x of seq){let i=q.indexOf(x);if(i<0){m++;if(q.length===cap+1)q.shift()}else q.splice(i,1);q.push(x);trace.push(q.join("/"))}return challenge(`LRU原容量${cap}，新增1帧，新容量${cap+1}且初始空。序列[${seq.join("、")}], 新缺页次数？`,m,[`新容量=${cap+1}`,`各次LRU顺序${trace.join(" → ")}`,`缺页次数${m}`],["LRU增加页帧的效果通过真实引用轨迹计算。"])},
 (cap,...seq)=>{let q=[],hits=0,trace=[];for(const x of seq){let i=q.indexOf(x);if(i<0){if(q.length===cap)q.shift();trace.push(x+"缺页")}else{hits++;q.splice(i,1);trace.push(x+"命中")}q.push(x)}return challenge(`空LRU容量${cap}，序列[${seq.join("、")}], 问命中率百分之多少？`,hits*100/seq.length,[`逐次结果${trace.join("、")}`,`命中${hits}，总引用${seq.length}`,`命中率=${hits*100/seq.length}%`],["初次引用页也计入分母。"])},
 (cap,...seq)=>{let q=[],evict=0,trace=[];for(const x of seq){let i=q.indexOf(x);if(i<0){if(q.length===cap){q.shift();evict++}}else q.splice(i,1);q.push(x);trace.push(q.join("/"))}return challenge(`空LRU容量${cap}，序列[${seq.join("、")}], 若每次淘汰页都必须额外写回8KB（题设全部淘汰页已修改），仅写回总量多少KB？`,evict*8,[`逐次LRU顺序${trace.join(" → ")}`,`只有满帧缺页才实际淘汰，共${evict}次`,`写回=${evict*8}KB`],["命中或首次装入空帧不产生写回。"])}
 ],
 "memory.replacement-rate":[
 (n,m)=>challenge(`原${n}次引用有${m}次缺页。下一阶段优化后，同样${n}次引用中缺页数减少一半，问新的缺页率百分比？`,50*m/n,[`缺页由${m}次减至${m/2}次`,`引用总数不变${n}`,`新率=${50*m/n}%`],["缺页数相对减半与下降若干百分点不同。"]),
 (n,m)=>challenge(`已有${n}次引用、${m}次缺页，追加200次实际引用其中5次缺页。合并缺页率百分比？`,100*(m+5)/(n+200),[`新累计缺页=${m+5}`,`新累计引用=${n+200}`,`缺页率=${100*(m+5)/(n+200)}%`],["合并按总计数，不直接平均两阶段百分比。"]),
 (n,m)=>challenge(`有${n}次引用，其中${m}次缺页。验收上限缺页率2%，保持引用数不变，需至少减少多少次缺页？`,Math.max(0,m-Math.floor(.02*n)),[`允许缺页至多floor(2%×${n})=${Math.floor(.02*n)}`,`实测${m}`,`至少减少${Math.max(0,m-Math.floor(.02*n))}次`],["结果应由实际复测确认，而非修改统计口径。"]),
 (n,m)=>challenge(`${n}次引用中${m}次缺页。命中每次耗时2单位、缺页每次总耗时100单位。平均每次引用耗时多少单位？`,((n-m)*2+m*100)/n,[`命中${n-m}次×2`,`缺页${m}次×100`,`加权平均=${((n-m)*2+m*100)/n}`],["缺页总成本已包含全部耗时，不应重复加2。"])
 ],
 "memory.diagnosis-average":[
 (t,p,f)=>challenge(`常规访问${t}ns，缺页率${p}%，额外缺页代价${f}ns。优化将缺页率相对减半但常规及缺页代价不变。新平均访存时间？`,t+p*f/200,[`新缺页率${p/2}%`,`期望额外成本=${p*f/200}ns`,`总=${t+p*f/200}ns`],["缺页率减半并不使总体均时减半。"]),
 (t,p,f)=>challenge(`常规${t}ns、每次缺页额外${f}ns。新目标均时≤${t+10}ns。其他条件不变，可容许缺页率最高为百分之多少？`,1000/f,[`均时预算中留给缺页的成本为10ns`,`概率×${f}≤10`,`上限=10/${f}×100%=${1000/f}%`],["先扣固定常规访问成本。"]),
 (t,p,f)=>challenge(`常规${t}ns，缺页率${p}%，额外代价${f}ns。新硬件常规访问减少10ns，缺页代价增加一倍。新平均时间多少ns？`,t-10+2*p*f/100,[`新常规${t-10}ns`,`新额外${2*f}ns，概率仍${p}%`,`总=${t-10+2*p*f/100}ns`],["优化可能使某一层更快但整体更慢。"]),
 (t,p,f)=>challenge(`常规访问${t}ns，缺页率${p}%，缺页额外${f}ns。若缺页系统额外代价减少200ns但常规访问增加5ns，实际均时净减少多少ns（负表示变慢）？`,2*p-5,[`缺页期望节省=200×${p}%=${2*p}ns`,"常规每次额外增加5ns",`净节省=${2*p-5}ns`],["需按真实缺页概率给收益加权。"])
 ],
 "memory.diagnosis-shared":[
 (a,b,s)=>challenge(`两个进程驻留页分别${a}、${b}MiB，其中共享同一${s}MiB物理页。第三进程驻留40MiB且完全独立。三进程物理去重总量？`,a+b-s+40,[`前两进程去重=${a+b-s}MiB`,"第三进程无重叠，增加40MiB",`总量=${a+b-s+40}MiB`],["物理内存去重应按真实共享关系。"]),
 (a,b,s)=>challenge(`两个进程驻留${a}和${b}MiB，共享${s}MiB页。当B退出且其他进程均不引用B私有页，系统仍保留A及共享给A的页。本题从这两进程物理总占用中释放多少MiB？`,b-s,[`退出前两者去重=${a+b-s}MiB`,`A仍保留全部${a}MiB`,`释放=${b-s}MiB`],["共享页仍被A引用，不因B退出全部释放。"]),
 (a,b,s)=>challenge(`A、B驻留页分别${a}和${b}MiB，共享${s}MiB。采用写时复制，B对其中一半共享页写入并真实产生独立副本，其余无变化。新物理去重占用？`,a+b-s/2,[`原去重=${a+b-s}MiB`,`写时复制新增${s/2}MiB`,`新总=${a+b-s/2}MiB`],["写时复制避免的是未修改时的复制；真实写入可能新增内存。"]),
 (a,b,s)=>challenge(`两个进程驻留${a}与${b}MiB，共享${s}MiB。机器可用于它们的物理预算1600MiB，扣除去重后的实际用量还剩多少（MiB，允许负数）？`,1600-(a+b-s),[`去重物理占用=${a+b-s}MiB`,"独立预算1600MiB",`剩余=1600−${a+b-s}=${1600-(a+b-s)}MiB`],["不能直接把RSS总和当物理独占内存。"])
 ],
 "sorting.properties-ties":[
 (a,b,c)=>challenge(`三键组大小${a}、${b}、${c}。后续有两条新记录加入第一键组，其他不变。要验证整个排序的稳定性，同键记录配对总数新增多少？`,2*a+1,[`原本第一组有${a}项，每个新记录与原${a}项各组成一对`,"两条新记录之间也形成1对",`新增配对=2×${a}+1=${2*a+1}`],["新记录之间的对也需要纳入。"]),
 (a,b,c)=>challenge(`三组不同键记录数${a}、${b}、${c}。由于比较器缺陷，把后两组错误地认为相等。相较正确比较器，额外同键配对数多少？`,b*c,[`原后两组内部配对数量分别保持不变`,`错误地合并后新增所有B和C跨组配对`,`新增=${b}×${c}=${b*c}`],["比较器等价关系错误会改变稳定性检查的范围。"]),
 (a,b,c)=>challenge(`键组大小${a}、${b}、${c}。每一组有唯一的原始输入次序编号。先确认键单调，再只检查同组每个相邻记录的编号递增（编号唯一），共需检查多少同组相邻对？`,a+b+c-3,[`每非空组相邻对数是长度减1`,`三组分别${a-1}、${b-1}、${c-1}对`,`合计=${a+b+c-3}`],["相邻次序递增在编号全序前提下即可推出整组相对顺序。"]),
 (a,b,c)=>challenge(`三个键组分别${a}、${b}、${c}项。排序后第一组完全逆转原始次序，其他组保持原相对次序，主键仍单调。同键相对次序违反原序的记录对有多少？`,a*(a-1)/2,[`只有第一组内部顺序被反转`,`第一组每两个不同记录都逆转先后`,`违反对数=C(${a},2)=${a*(a-1)/2}`],["主键单调正确不等于稳定。"])
 ],
 "sorting.properties-adjacent":[
 n=>challenge(`${n}条记录分成两个非空升序片段，长度分别${Math.floor(n/2)}及${n-Math.floor(n/2)}，两片段内部已独立验证。直接拼接后只需额外比较几对就可确认整体单调？`,1,["已有各片段内单调的可信证据","只剩第一片段末与第二片段首的边界","检查1对即可在传递比较器下推断整体单调"],["成立前提是两个片段原本已通过检查。"]),
 n=>challenge(`${n}条排序结果要求分别验证键单调和ID完整性。已知逐相邻比较需n−1次；每个ID查原始身份集合恰1次（另用去重集合），本题不计集合内部开销。这两项合计多少次检查？`,2*n-1,[`相邻键检查${n-1}次`,`按记录检查身份${n}次`,`合计=${2*n-1}`],["排序正确性还要保证不丢、不重复记录。"]),
 n=>challenge(`${n}个记录要验证环形序列中每一相邻对（包括最后和第一个的连接）满足非降序。需检查对数？`,n,[`普通线性相邻对${n-1}个`,"环形额外有尾到首连接",`总${n}对；若要求全部非降序，则所有元素键必须相等`],["普通排序不需把尾首也当作相邻。"]),
 n=>challenge(`${n}条记录分成每50条一个已排序的非空片段，最后可不足50条。顺序拼接而不归并；为验证整体单调，最少需要补查多少片段间边界？`,Math.ceil(n/50)-1,[`片段数=ceil(${n}/50)=${Math.ceil(n/50)}`,"每两个相邻片段之间一处连接",`边界数=${Math.ceil(n/50)-1}`],["若边界不满足，仍可能需要真正归并。"])
 ],
 "sorting.algorithms-selection":[
 n=>challenge(`普通选择排序${n}项，只执行前3轮寻找最小值（每轮扫描未排序区，元素数足够）。共比较多少次？`,3*n-6,[`三轮各需${n-1}、${n-2}、${n-3}次`,"每轮已固定一个最小元素",`合计=${3*n-6}`],["只执行部分轮次不能套用完整排序次数。"]),
 n=>challenge(`普通选择排序对${n}项已排好序的输入，算法仍每轮扫描剩余候选，并规定选中位置等于当前时不交换。实际交换次数多少？`,0,["每轮的当前首元素已为剩余区最小值","选中位置就是当前位置","因此整个过程0次交换，但仍需比较"],["比较次数和交换次数是不同指标。"]),
 n=>challenge(`${n}项降序且值均不同，普通选择排序升序，每轮交换当前首元素与剩余最小值，不做自交换。实际交换多少次？`,Math.floor(n/2),["第一轮交换最大和最小两个端点","后续每次交换将两个对称位置同时恢复正确，直到中间","降序输入所需真实交换数=floor(n/2)="+Math.floor(n/2)],["该结论针对严格降序输入，不是所有输入的交换次数。"]),
 n=>challenge(`全表${n}项，选择排序改为只选出前10个最小项并保证它们有序；每轮扫描未排序区。共比较多少次（不做后续排序）？`,10*n-55,[`10轮比较依次从${n-1}减至${n-10}`,"和为10n−(1+…+10)",`总比较=${10*n-55}`],["部分排序可以避免剩余全部比较，但不是所有top-k算法中最快。"])
 ],
 "sorting.algorithms-inversions":[
 (...a)=>{return challenge(`数组[${a.join("、")}], 定义逆序为严格a[i]>a[j]。现在改为按键降序排列，多少原始对违反降序（即a[i]<a[j]）？`,a.reduce((t,v,i)=>t+a.slice(i+1).filter(u=>u>v).length,0),["降序的违反条件是i<j且前项小于后项，等值不算",`逐元素统计右侧更大值：${a.map((v,i)=>a.slice(i+1).filter(u=>u>v).length).join("、")}`,`求和=${a.reduce((t,v,i)=>t+a.slice(i+1).filter(u=>u>v).length,0)}`],["排序方向改变时逆序的比较条件也改变。"])},
 (...a)=>{const v=a.map((x,i)=>a.slice(i+1).filter(y=>y<x).length),sum=v.reduce((x,y)=>x+y,0);return challenge(`数组[${a.join("、")}], 使用稳定相邻交换的冒泡排序，直到非降序，且仅在严格前键>后键时交换。总交换次数？`,sum,[`每个元素右侧比它小的数目：${v.join("、")}`,`原逆序对总数${sum}`,"每次交换一个相邻严格逆序恰消除一个逆序，最终全消除"],["比较次数不一定等于交换次数。"])},
 (...a)=>{const b=[...a,0],v=b.map((x,i)=>b.slice(i+1).filter(y=>y<x).length),sum=v.reduce((x,y)=>x+y,0);return challenge(`原数组[${a.join("、")}], 向末尾追加0。新数组严格升序逆序对总数多少？`,sum,[`旧数组内部逆序不变，共${sum-a.filter(x=>x>0).length}`,`新0与其前面所有大于0的元素形成${a.filter(x=>x>0).length}对`,`合计=${sum}`],["新元素可改变逆序总数但不改变既有元素之间顺序。"])},
 (...a)=>{const b=a.slice().reverse(),v=b.map((x,i)=>b.slice(i+1).filter(y=>y<x).length),sum=v.reduce((x,y)=>x+y,0);return challenge(`数组[${a.join("、")}], 先把整个数组反转，再统计严格升序逆序对（相等键不计）。多少个？`,sum,[`反转后[${b.join("、")}]`,`逐元素右侧较小项数${v.join("、")}`,`合计${sum}`],["有相等键时，反转后的逆序数不是总对数直接减原逆序数。"])}
 ],
 "sorting.algorithms-merge":[
 (a,b)=>challenge(`两个升序非空数组长度${a}、${b}，且A的最大键严格小于B的最小键。按标准逐个首元素比较归并（未做快速拼接优化）。实际比较多少次？`,a,["任何A中元素都比任意B元素小","每次比较都取走A的一项，直到A空",`恰需${a}次比较；剩余B直接复制`],["最坏比较上界不等于所有排列的实际次数。"]),
 (a,b)=>challenge(`归并长度${a}和${b}的两个升序数组。若程序采用先比较A末和B首，确认A全部在B之前后直接拼接的快捷路径，且条件已成立，只计关键字比较几次？`,1,["只检查A最大键与B最小键","两数组内部已排序且边界满足","直接拼接，关键字比较1次"],["此优化仍有复制/输出成本，非整体O(1)归并。"]),
 (a,b)=>challenge(`归并两个长度${a}、${b}的数组。规定每个元素从源读入结果恰复制一次，每次两边非空做一比较。若最坏比较次数成立，比较与复制操作个数合计？`,2*(a+b)-1,[`最坏比较为${a+b-1}次`,`完整结果复制${a+b}项`,`计数合计=${2*(a+b)-1}`],["比较量和写入量需分别列出。"]),
 (a,b)=>challenge(`两组已排序记录长度${a}、${b}。输入数组不能修改，新归并数组每项16B，并需要每个原数组各4B迭代位置。新增多少B工作空间（含结果）？`,16*(a+b)+8,[`结果共${a+b}项`,`结果占${16*(a+b)}B`,`两个迭代位置再加8B，共${16*(a+b)+8}B`],["输入已存在，题目只问新增空间。"])
 ],
 "sorting.binary-lower":[
 (...args)=>{const t=args.pop(),a=args;const v=a.filter(x=>x<t).length;return challenge(`升序数组[${a.join("、")}], lower_bound(${t})为首个≥目标处。保持顺序插入目标后，如果再做lower_bound(${t})，结果下标？`,v,[`原严格小于目标的元素数${v}`,"插入的是等于目标的值，不改变严格小于目标的个数",`新lower_bound仍=${v}`],["不存在目标时，lower_bound也可给合法插入位置。"])},
 (...args)=>{const t=args.pop(),a=args;const v=a.filter(x=>x<t).length;return challenge(`升序数组[${a.join("、")}], 函数以lower_bound(${t})识别前缀。删除所有严格小于${t}的元素，剩余长度多少？`,a.length-v,[`lower_bound=${v}，此前全都<目标`,`删除长度为${v}的半开前缀`,`剩余${a.length-v}`],["lower_bound位置本身不属于严格小于目标的前缀。"])},
 (...args)=>{const t=args.pop(),a=args;const v=a.filter(x=>x<t).length,hi=a.filter(x=>x<=t).length;return challenge(`升序数组[${a.join("、")}], 只保留等于${t}的元素，使用lower_bound及upper_bound划区间。保留多少项？`,hi-v,[`lower_bound=${v}`,`upper_bound=${hi}`,`半开区间长度=${hi-v}`],["重复值边界应采用半开区间。"])},
 (...args)=>{const t=args.pop(),a=args.concat();a.unshift(t-1);a.sort((x,y)=>x-y);const v=a.filter(x=>x<t).length;return challenge(`原升序数组[${args.join("、")}], 追加一条键为${t-1}的记录并重新排序。新的lower_bound(${t})下标多少？`,v,[`原小于目标的元素有${v-1}个`,`新键${t-1}<${t}，增加一项`,`新lower_bound=${v}`],["插入小于目标的键会移动目标边界。"])}
 ],
 "sorting.binary-upper":[
 (...args)=>{const t=args.pop(),a=args;const v=a.filter(x=>x<=t).length;return challenge(`升序数组[${a.join("、")}], upper_bound(${t})给首个>目标的位置。只保留≤${t}的记录，保留长度多少？`,v,[`大于目标的元素从下标${v}开始（若无则等于长度）`,"有效前缀为[0,upper_bound)",`长度为${v}`],["上界本身指向不满足≤条件的第一项。"])},
 (...args)=>{const t=args.pop(),a=args;const v=a.filter(x=>x<=t).length;return challenge(`升序数组[${a.join("、")}], 新插入两项键恰等于${t}并保持有序。新upper_bound(${t})下标？`,v+2,[`原≤目标的数量${v}`,"新增两项也≤目标",`upper_bound变为${v+2}`],["目标相等项进入上界前缀，但不会改变lower_bound。"])},
 (...args)=>{const t=args.pop(),a=args;const v=a.filter(x=>x<=t).length;return challenge(`升序数组[${a.join("、")}], upper_bound(${t})用于原地插入新同键记录且保留所有原同键记录先后。数组容量充足。为插入新记录需向后移动多少原元素？`,a.length-v,[`上界位置=${v}`,"新记录应放在全部原有≤目标元素后",`只移动后缀${a.length-v}项`],["同键稳定插入应让原同键在前。"])},
 (...args)=>{const t=args.pop(),a=args;const v=a.filter(x=>x<=t).length,low=a.filter(x=>x<t).length;return challenge(`升序数组[${a.join("、")}], 删除所有等于${t}的键并原地压紧。新的upper_bound(${t})下标？`,low,[`原上界${v}、下界${low}`,`删除${v-low}个相等项`,`新上界和原下界相同=${low}`],["删除匹配范围后上下界重合。"])}
 ],
 "sorting.binary-duplicates":[
 (l,r)=>challenge(`某键匹配半开区间[${l},${r})，在区间右端稳定追加3个同键记录。新的匹配元素数？`,r-l+3,[`原匹配数量=${r-l}`,"追加的三项与目标相等",`新数量=${r-l+3}`],["新upper_bound右移3，旧lower_bound不变。"]),
 (l,r)=>challenge(`某键匹配区间[${l},${r})，从匹配区间移除前两个匹配元素（题设数量足够），数组整体压紧。新upper_bound下标？`,r-2,[`原上界${r}`,"删除两项使后续数据向前2格",`新上界=${r-2}`],["只问上界位置，不是剩余匹配数。"]),
 (l,r)=>challenge(`匹配范围[${l},${r})。在所有匹配元素之前插入4条更小键记录，原匹配记录不变。新lower_bound多少？`,l+4,[`原前缀严格小于目标有${l}项`,"新增4项更小键也位于前缀",`新下界=${l+4}`],["匹配数量不变，但上下界同时右移。"]),
 (l,r)=>challenge(`匹配区间[${l},${r})，查询接口每页最多返回4条匹配记录，末页可不足4。最多需要多少页才能取完？`,Math.ceil((r-l)/4),[`共${r-l}条匹配记录`,"每4条一页，尾页可能不足",`页数=${Math.ceil((r-l)/4)}`],["页数向上取整；空范围则0页。"])
 ],
 "complexity.growth-ops":[
 (n,a,b,c)=>challenge(`程序准确操作数T(n)=${a}n²+${b}n+${c}。数据从${n}升至${n+1}，新增操作多少？`,a*(2*n+1)+b,["比较T(n+1)−T(n)，固定项抵消",`平方差=(2n+1)=${2*n+1}`,`增量=${a}×${2*n+1}+${b}=${a*(2*n+1)+b}`],["增长一项的边际代价不同于总操作数。"]),
 (n,a,b,c)=>challenge(`原T(n)=${a}n²+${b}n+${c}，n=${n}。优化使二次项操作数减半（数学精确），线性与常量保持。新操作数？`,a*n*n/2+b*n+c,[`原二次项=${a*n*n}，减半为${a*n*n/2}`,`线性加常量=${b*n+c}`,`新总数=${a*n*n/2+b*n+c}`],["只优化二次常数不改变渐近Θ(n²)分类。"]),
 (n,a,b,c)=>challenge(`原T(n)=${a}n²+${b}n+${c}，n=${n}。新算法完全消除二次项，但新增15n线性开销，其他项不变。实际节省多少操作（允许负数）？`,a*n*n-15*n,[`消除${a*n*n}个二次操作`,`新增线性${15*n}操作`,`净节省=${a*n*n-15*n}`],["渐近更优不表示所有具体规模都实际更省。"]),
 (n,a,b,c)=>challenge(`T(n)=${a}n²+${b}n+${c}。将规模${n}拆为两个${n/2}的独立等规模小任务，分别各执行一次T。与一次大任务相比实际节省多少操作（不计合并成本）？`,a*n*n/2-c,["线性项总量不变",`二次项由${a*n*n}变为${a*n*n/2}，固定开销多一份${c}`,`节省=${a*n*n/2-c}`],["拆分可能失去跨组关系，只有题设确实独立才可采用。"])
 ],
 "complexity.growth-pair":[
 (m,n)=>challenge(`${m}个课程、${n}条不同记录，原需逐对检查。已建立精确索引，保证每课程只需检查4条候选记录且候选完整。相比全连接省多少次检查？`,m*(n-4),[`原${m*n}次`,`索引后${4*m}次`,`节省${m*(n-4)}次`],["索引构建和查找代价未计，且必须保证不漏候选。"]),
 (m,n)=>challenge(`${m}个课程、${n}记录逐对检查。确定有3个课程与所有记录不相关，可在检查前过滤。仍需多少次？`,(m-3)*n,[`剩${m-3}课程`,`每个仍检查${n}个记录`,`共${(m-3)*n}次`],["过滤条件必须可靠，不是随机抽取。"]),
 (m,n)=>challenge(`有${m}个课程、一门课含${n}条记录。某算法只检查每门课程内记录两两无序组合，每门独立。总检查次数？`,m*n*(n-1)/2,[`每课程组合数C(${n},2)=${n*(n-1)/2}`,"课程之间不交叉检查",`乘课程数得${m*n*(n-1)/2}`],["无序成对且不与自身配对。"]),
 (m,n)=>challenge(`${m}课程与${n}条记录需要全交叉检查，每一对2次操作。可预先计算每门课程的公共结果，代价5次/课程，之后每对只做1次操作。新总操作数？`,5*m+m*n,[`预处理=${5*m}`,`逐对阶段=${m*n}`,`总=${5*m+m*n}`],["预处理是独立固定成本，需加进总成本。"])
 ],
 "complexity.growth-logstep":[
 n=>challenge(`n=${n}为2的幂，每轮整数除4，直到n≤1时停止。共需多少轮？`,Math.ceil(Math.log2(n)/2),[`n=2^${Math.log2(n)}`,"每轮相当于指数减2",`ceil(${Math.log2(n)}/2)=${Math.ceil(Math.log2(n)/2)}轮`],["除数变化会改变具体轮数。"]),
 n=>challenge(`n=${n}，循环每轮减半直到1；每轮对当前n个元素各执行1次操作（最后n=1不处理）。总操作多少？`,2*n-2,[`每轮工作${n},${n/2},… ,2`,"几何级数，末端1不执行",`总=2n−2=${2*n-2}`],["轮数O(log n)不意味总工作也是O(log n)。"]),
 n=>challenge(`n=${n}，每轮n=n/2，直到n≤16停止。每轮固定3个操作，总操作数？`,3*(Math.log2(n)-4),[`初始指数${Math.log2(n)}，终点指数4`,`执行${Math.log2(n)-4}轮`,`每轮3次，总${3*(Math.log2(n)-4)}`],["停止于16，不是1。"]),
 n=>challenge(`大小${n}的数组，先进行一次全量线性检查，每项2操作；之后二分查询一次，每轮1操作，最坏需log₂(n)+1轮。总操作上界是多少？`,2*n+Math.log2(n)+1,[`线性预检=${2*n}`,`二分最坏=${Math.log2(n)+1}`,`相加=${2*n+Math.log2(n)+1}`],["顺序阶段相加，而非乘法；线性主导。"])
 ],
 "complexity.analysis-triangle":[
 n=>challenge(`原双层循环i=1…${n}，内层j=1…i。改为j只取1,3,5,…≤i（奇数），每次加1。总次数多少？`,Array.from({length:n},(_,i)=>Math.ceil((i+1)/2)).reduce((a,b)=>a+b,0),["当外层为i，内层奇数项数为ceil(i/2)",`相邻外层i=1、2各执行1次，i=3、4各2次，依次增长到${n}`,`求和=${Array.from({length:n},(_,i)=>Math.ceil((i+1)/2)).reduce((a,b)=>a+b,0)}`],["奇数范围计数可能不是简单总数除2。"]),
 n=>challenge(`原i=1…${n}，j=1…i。要求不计算i=j的对角线迭代，只计j<i。总次数多少？`,n*(n-1)/2,[`原计数=${n*(n+1)/2}`,`每个i恰好去掉一次j=i，共${n}次`,`新次数=${n*(n-1)/2}`],["去掉对角线不等于把全部循环次数减半。"]),
 n=>challenge(`i从1到${n}，j从i到${n}，仅每次j循环做一操作。若去掉最后一整行（i=${n}），实际操作多少？`,n*(n+1)/2-1,[`第一行${n}次，最后一行1次`,`原合计${n*(n+1)/2}`,`去掉最后行只减1，剩${n*(n+1)/2-1}`],["三角形上半区与下半区计数相等。"]),
 n=>challenge(`i=1…${n}，原j=1…i。现在当i>10时内层最多10次，即j=1…min(i,10)。总次数？`,55+10*(n-10),["前10行合计1+…+10=55",`后${n-10}行各10次`,`总=${55+10*(n-10)}；固定上限使整体线性增长`],["有固定内层上限，渐近复杂度可变化。"])
 ],
 "complexity.analysis-resize":[
 (init,n)=>{let cap=init;while(cap<n)cap*=2;return challenge(`数组初始容量${init}，追加${n}项，每满翻倍。全部完成后未使用的容量是多少项？`,cap-n,[`按2倍扩展直到能容纳${n}`,`最后容量=${cap}`,`未使用=${cap-n}项`],["扩容复制摊还低，但保留多余容量。"])},
 (init,n)=>{let cap=init,copies=0;while(cap<n){copies+=cap;cap*=2}return challenge(`初始容量${init}，顺序追加${n}项，满则翻倍。每个追加写入1次，扩容复制每原元素额外写1次。总元素写入次数（包括全部新增写）？`,n+copies,[`扩容复制旧容量之和=${copies}`,`每个追加都写入一次，共${n}`,`总写入=${n+copies}`],["摊还分析应包括正常写入及扩容写入。"])},
 (init,n)=>{let cap=init,copies=0;while(cap<n){copies+=cap;cap+=init}return challenge(`初始容量${init}，每次满仅增加${init}项容量，不翻倍。每次复制旧数组全部元素，追加${n}项。仅扩容复制次数多少？`,copies,[`扩容复制旧容量为${Array.from({length:Math.max(0,cap/init-1)},(_,i)=>init*(i+1)).join("、")||"无"}`,"每次复制当前全部满数组",`累加等差数列=${copies}`],["固定增量扩容的大量追加可能产生二次复制成本。"])},
 (init,n)=>{let cap=init;while(cap<n)cap*=2;return challenge(`初始容量${init}，追加${n}项，每满翻倍。扩容时旧缓冲与新缓冲同时存在，最后一次扩容的旧空间和新空间合计多少元素槽（不计其他）？`,cap+cap/2,[`最终容量${cap}`,`最后一次翻倍前旧容量${cap/2}`,`瞬时峰值槽数=${cap+cap/2}`],["最终容量小于扩容过程的瞬时内存需求。"])}
 ],
 "complexity.analysis-stackmem":[
 (n,b)=>challenge(`最大同时活跃${n}层，每层${b}B。优化使同一时刻最多只保留前一帧与当前帧，且保持每帧大小。新的局部空间上界多少B？`,2*b,["题设明确只同时保留2帧","每帧大小不变",`峰值=2×${b}=${2*b}B`],["只有可证明不再需要旧帧才可优化。"]),
 (n,b)=>challenge(`递归最多${n}层，每层局部${b}B，并保留固定1024B栈给其他调用。栈上限8192B，剩余多少B（负表示不足）？`,8192-1024-n*b,[`其他调用保留1024B`,`递归最坏${n*b}B`,`剩余=${8192-1024-n*b}B`],["计算栈预算必须扣掉共用调用者的存储。"]),
 (n,b)=>challenge(`递归最多${n}层，每层局部${b}B且另有16B返回地址/对齐等开销。最坏总帧空间上界？`,n*(b+16),[`单层实际占用${b+16}B`,`峰值活跃${n}层`,`总=${n*(b+16)}B`],["局部数据量和完整调用帧占用不同。"]),
 (n,b)=>challenge(`递归峰值${n}层，每层${b}B。每层只保留16B索引，原其余局部数据改为所有层共享的一个${b}B不可变表（确实可共享）。新峰值实际空间？`,16*n+b,[`每层仍需16B状态，合计${16*n}B`,`共享只读表单份${b}B`,`总量=${16*n+b}B`],["只有真正不可变并可共享的数据才能按单份计费。"])
 ],
 "complexity.experiment-throughput":[
 (n,e,sec)=>challenge(`测量${sec}秒完成${n}项、失败${e}项。额外有5秒初始化无完成任务；若报告端到端有效吞吐，需要含初始化时间。成功吞吐多少项/秒？`,(n-e)/(sec+5),[`有效成功量${n-e}`,`总时间从开始计${sec+5}秒`,`吞吐=${(n-e)/(sec+5)}项/秒`],["端到端吞吐不能排除计入约定的初始化成本。"]),
 (n,e,sec)=>challenge(`两次独立测量顺序执行：第1次${sec}秒完成${n}项、失败${e}；第2次10秒成功100项且无失败。合并成功吞吐多少项/秒？`,(n-e+100)/(sec+10),[`成功量合计${n-e+100}`,`总测量时间${sec+10}秒`,`合并吞吐=${(n-e+100)/(sec+10)}项/秒`],["不同时间窗口的吞吐不能无权平均。"]),
 (n,e,sec)=>challenge(`${sec}秒完成${n}项，其中失败${e}项。额外再报告100%成功率下保持同一总完成量的理想成功吞吐，理想值比当前多多少项/秒？`,e/sec,[`理想${n/sec}项/秒`,`当前${(n-e)/sec}项/秒`,`差=${e/sec}项/秒`],["成功吞吐和总完成吞吐的差对应失败吞吐。"]),
 (n,e,sec)=>challenge(`${sec}秒完成${n}项，其中失败${e}，实际成功${n-e}。验收要求成功吞吐至少16项/秒，同一窗口内至少还需增加多少成功任务（满足填0）？`,Math.max(0,16*sec-(n-e)),[`目标成功数=16×${sec}=${16*sec}`,`实际成功${n-e}`,`缺口=${Math.max(0,16*sec-(n-e))}`],["需优化实际成功任务，不是简单增加重试计数。"])
 ],
 "complexity.experiment-percentile":[
 (...x)=>{const p=x.pop(),b=x.concat(200).sort((a,b)=>a-b),rank=Math.ceil(p*b.length/100);return challenge(`延迟样本[${x.join("、")}]ms，新增一次200ms测量。采用nearest rank，合并后的P${p}是多少ms？`,b[rank-1],[`合并排序${b.join("、")}`,`N=6，排名ceil(${p}%×6)=${rank}`,`第${rank}项=${b[rank-1]}ms`],["增加样本既可能改变排名也可能改变分位数值。"])},
 (...x)=>{const p=x.pop(),a=x.slice();return challenge(`延迟样本[${a.join("、")}]ms，nearest rank。若仅允许排除经独立证据确认无效的最大一次测量，剩余样本的P${p}是多少ms？`,a[3],[`原5项中最大${a[4]}无效，剩前4项`,`P${p}近邻秩ceil(${p}%×4)=4`,`第4项=${a[3]}ms`],["不得仅因慢就删除有效样本。"])},
 (...x)=>{const p=x.pop(),b=x.concat(x);b.sort((a,b)=>a-b);const r=Math.ceil(p*b.length/100);return challenge(`样本[${x.join("、")}]ms。两组真实测量恰好得到完全相同的5个样本，合并10项。nearest rank P${p}是多少？`,b[r-1],[`合并后每个值出现两次，排序${b.join("、")}`,`第ceil(${p}%×10)=${r}项`,`对应${b[r-1]}ms`],["重复样本必须来自真实测试，不能复制原数据虚增证据。"])},
 (...x)=>{const p=x.pop(),r=Math.ceil(p*x.length/100);return challenge(`旧延迟[${x.join("、")}]ms；优化使每一个样本延迟都减少5ms且保持非负。nearest rank P${p}优化后是多少？`,x[r-1]-5,[`原分位位置ceil(${p}%×5)=${r}`,`原P${p}=${x[r-1]}ms，统一减少5ms不改变排序`,`新分位=${x[r-1]-5}ms`],["统一减少5ms与比例减半是不同的优化假设。"])}
 ],
 "linear.representation-shift":[
 (n,i)=>challenge(`顺序表已有${n}项，删除下标${i}处连续3项（题设范围合法），保持顺序且原地压紧。之后有多少原元素需要向前移动？`,n-i-3,[`删除范围[${i},${i+2}]`,`其后从${i+3}到${n-1}`,`实际移动数=${n-i-3}`],["删除的元素不是移动的元素。"]),
 (n,i)=>challenge(`原有${n}项顺序表，在下标${i}处批量插入3项。容量充足，程序一次从尾向前将后缀移动3格，而非重复逐项插入。原元素移动次数多少？`,n-i,[`被移动的原有后缀长${n-i}`,"每个后缀元素一次复制到新位置",`原元素移动次数=${n-i}，不乘3`],["移动距离和移动次数需区分。"]),
 (n,i)=>challenge(`顺序表当前${n}项（元素8B），在下标${i}处插入一项。容量用满，另分配足够的新数组并直接将原记录按新位置复制到新区，不在旧区先搬移。总原记录复制字节数？`,8*n,[`所有${n}个原记录需复制到新区`,"直接写至新下标，后缀不重复搬移",`复制量=${n}×8=${8*n}B`],["扩容复制与原地插入的成本不同。"]),
 (n,i)=>challenge(`当前顺序表${n}项，要在下标${i}插入2项。空余容量足，实际插两项后又删除首项，删除后压紧。两步移动原/新已有元素的次数合计？`,n-i+n+1,[`插入时移动${n-i}项`,`插入后长度${n+2}，删首项需移动${n+1}项`,`两次总移动量=${n-i+n+1}`],["每步按当时实际长度计算。"])
 ],
 "linear.representation-links":[
 (n,data,next)=>challenge(`${n}节点单链表改为双向链表，数据${data}B，next和prev各${next}B，无填充。新增空间是多少B？`,n*next,[`每节点原有data+next`,`每节点只新增prev共${next}B`,`总新增${n*next}B`],["改表示只计算新增空间，不是全表大小。"]),
 (n,data,next)=>challenge(`${n}节点单链表，数据${data}B、next ${next}B，本题固定每节点向上取整至16B分配块。不计其他开销，总实际保留多少B？`,n*Math.ceil((data+next)/16)*16,[`单节点裸大小${data+next}B`,`保留块=${Math.ceil((data+next)/16)*16}B`,`总${n*Math.ceil((data+next)/16)*16}B`],["每节点单独分配，需要逐节点取整。"]),
 (n,data,next)=>challenge(`${n}节点单链表，每节点数据${data}B、next${next}B。改为连续数组，元素只存同样数据且无填充，两种表示不计其他开销。新数组比旧链表省多少B？`,n*next,[`旧链表${n*(data+next)}B`,`数组${n*data}B`,`差额=${n*next}B`],["节省指针空间不表示插入操作也一定更快。"]),
 (n,data,next)=>challenge(`${n}个节点，每数据${data}B、next${next}B。另设一个不含数据的哨兵，只有${next}B next字段；另有8B表头元数据。总空间多少B？`,n*(data+next)+next+8,[`实际节点${n*(data+next)}B`,`哨兵${next}B及表头8B`,`合计${n*(data+next)+next+8}B`],["哨兵与业务节点的字段不同。"])
 ],
 "linear.representation-traverse":[
 (a,b)=>challenge(`单链表节点编号从1，持有第${a}个节点指针与表头指针。目标是第3个节点，编号3<${a}。最少需要跟随next几次？`,2,["单链表不能通过next逆行","只能从已有的合法表头开始","1→2→3需两次next"],["已有指针离目标更近也不一定可达。"]),
 (a,b)=>challenge(`双向链表持有第${a}个节点和第${b}个节点的指针，目标是第${Math.floor((a+b)/2)}个节点。可从更近的已知指针出发来回走，最少链接次数？`,Math.min(Math.floor((b-a)/2),Math.ceil((b-a)/2)),[`从前者距离${Math.floor((b-a)/2)}`,`从后者距离${Math.ceil((b-a)/2)}`,`取较小的${Math.floor((b-a)/2)}次`],["双向表允许从后一个节点向prev移动。"]),
 (a,b)=>challenge(`单链表持有第${a}和第${b}个节点。需要从第${a}访问第${b}及第${b+2}；不重新从第${a}遍历，复用已到达的第${b}个节点位置。总next次数？`,b-a+2,[`先走${b-a}条至第${b}节点`,"保留当前指针再走2条",`合计=${b-a+2}`],["复用遍历进度能减少重复访问。"]),
 (a,b)=>challenge(`从第${a}个节点到第${b}个节点，每次next访问成本3单位，每次访问目标节点时另有1单位（只做一次）。总成本多少？`,3*(b-a)+1,[`next次数=${b-a}`,`链接访问部分=${3*(b-a)}`,`目标处理再加1，总=${3*(b-a)+1}`],["不同成本类别要分别计数。"])
 ],
 "linear.stack-size":[
 (start,push,pop)=>challenge(`固定容量6项的栈初始${start}项，依次尝试push ${push}次，满则拒绝，再尝试pop ${pop}次，空则拒绝。最终元素数？`,Math.max(0,Math.min(6,start+push)-pop),[`成功push后不超过6，实际${Math.min(6,start+push)}项`,`随后最多弹出${Math.min(Math.min(6,start+push),pop)}项`,`最终${Math.max(0,Math.min(6,start+push)-pop)}项`],["失败的push/pop不能计入成功数量。"]),
 (start,push,pop)=>challenge(`动态栈初始${start}项，先尝试pop ${pop}次（空则拒绝），然后push ${push}次。最终大小多少？`,Math.max(0,start-pop)+push,[`先弹出${Math.min(start,pop)}项`,`剩余${Math.max(0,start-pop)}`,`再压入${push}项，最终${Math.max(0,start-pop)+push}`],["改变操作顺序可能触发下溢边界。"]),
 (start,push,pop)=>challenge(`栈容量${start+push-2}，初始${start}项，尝试push ${push}次、pop ${pop}次。溢出、下溢操作被拒绝。不计最终元素数，共有多少次失败操作？`,2+Math.max(0,pop-(start+push-2)),[`容量比全部成功push后的长度少2，push失败2次`,`实际可弹出${start+push-2}项，下溢${Math.max(0,pop-(start+push-2))}次`,`失败合计=${2+Math.max(0,pop-(start+push-2))}`],["容量约束改变成功操作数。"]),
 (start,push,pop)=>challenge(`初始${start}项，成功push ${push}次后成功pop ${pop}次。再按LIFO恢复最近一次已弹出数据（题设已另存该值），最终元素数？`,start+push-pop+1,[`第一次结束剩${start+push-pop}项`,"恢复曾弹出的1项需重新push一次",`最终${start+push-pop+1}`],["被弹出的值不会因为读栈顶而自动恢复。"])
 ],
 "linear.stack-postfix":[
 (a,b,c)=>challenge(`后缀表达式 ${a} ${b} ${c} * -。结果是多少？`,a-b*c,[`先弹出${c}与${b}求乘积=${b*c}`,`再弹出${b*c}与${a}，左操作数是${a}`,`相减=${a-b*c}`],["后缀表达式的操作顺序由运算符位置决定。"]),
 (a,b,c)=>challenge(`后缀表达式 ${a} ${b} - ${c} + ${b} *。结果多少？`,(a-b+c)*b,[`第一减法=${a-b}`,`再加${c}=${a-b+c}`,`乘${b}得${(a-b+c)*b}`],["每个二元操作消耗两个栈顶值并压回一个结果。"]),
 (a,b,c)=>challenge(`后缀表达式 ${a} ${b} - ${c} ${b} + *。结果多少？`,(a-b)*(c+b),[`前两值求差${a-b}`,`后两值求和${c+b}`,`两个子表达式相乘=${(a-b)*(c+b)}`],["栈中可能同时保留前一子表达式结果。"]),
 (a,b,c)=>challenge(`计算后缀表达式 ${a} ${b} ${c} + * ${a} -。忽略数值，只问过程中栈最多同时持有几个操作数？`,3,["前三个数字依次入栈，此时深度3","+将两个值替换成一个，然后*再减一","最后压入一个数再-，峰值仍3"],["峰值深度取决于操作序列，不取决于数字大小。"])
 ],
 "linear.stack-depth":[
 (a,b,c,d)=>challenge(`动态栈初始${a}项，依次push ${b}、pop ${c}、push ${d}、pop ${d}（均合法）。若每项8B且固定16B开销，峰值多少B？`,8*Math.max(a+b,a+b-c+d)+16,[`增长阶段峰值候选${a+b}和${a+b-c+d}`,`元素峰值${Math.max(a+b,a+b-c+d)}项`,`按8B再加16B=${8*Math.max(a+b,a+b-c+d)+16}B`],["最后缩栈不意味着之前峰值不存在。"]),
 (a,b,c,d)=>challenge(`栈初始${a}项，先push ${b}，pop ${c}，再push ${d}，所有操作合法。设置容量仅为${a+b}，前两步成功。最后push中有多少次会因满被拒绝？`,Math.max(0,d-c),[`第一阶段达到容量${a+b}`,`弹出${c}项产生${c}个空位`,`末阶段尝试${d}项，拒绝${Math.max(0,d-c)}项`],["升高后的容量限制与实际剩余空间分开考虑。"]),
 (a,b,c,d)=>challenge(`初始${a}项。若先pop ${c}（空拒绝）、再push ${b}、再push ${d}，动态栈没有上限。峰值项数？`,Math.max(a,Math.max(0,a-c)+b+d),[`先弹出后为${Math.max(0,a-c)}项`,`随后两次增长至${Math.max(0,a-c)+b+d}项`,`与初始${a}比较，峰值${Math.max(a,Math.max(0,a-c)+b+d)}`],["初始状态也可能是峰值。"]),
 (a,b,c,d)=>challenge(`初始${a}项，push ${b}、pop ${c}、push ${d}，均合法。系统再为诊断暂存当前每一项的独立副本（每项8B）。此次暂存新增内存多少B？`,8*(a+b-c+d),[`最终深度=${a+b-c+d}`,"诊断只复制当前内容，不复制已弹出项",`暂存新增=${8*(a+b-c+d)}B`],["终态快照大小与过程峰值不同。"])
 ],
 "linear.queue-tail":[
 (c,h,n)=>challenge(`环形队列容量${c}，head=${h}，size=${n}。先成功出队2项，再入队1项。该入队写入下标多少？`,(h+n)%c,[`出队后head=(${h}+2) mod ${c}=${(h+2)%c}`,`size=${n-2}`,`写位置=(新head+新size)mod容量=${(h+n)%c}`],["仅出队保持下一写位置不变。"]),
 (c,h,n)=>challenge(`环形队列容量${c}，head=${h}、size=${n}。连续尝试入队4项，每次满则拒绝，期间不出队。成功次数多少？`,Math.min(4,c-n),[`空余容量=${c-n}`,"尝试4次但不能超过空余",`成功=${Math.min(4,c-n)}次`],["环形尾下标回绕不代表可以覆盖未消费数据。"]),
 (c,h,n)=>challenge(`环形队列容量${c}，head=${h}、size=${n}。已占用元素中的最后一个（非下次写位置）下标？`,(h+n-1)%c,[`从head偏移0到${n-1}是现有元素`,`末元素未取模位置=${h+n-1}`,`取模后${(h+n-1)%c}`],["队尾最后已有数据与下一个空位差一项。"]),
 (c,h,n)=>challenge(`环形队列容量${c}，head=${h}、size=${n}，采用双端队列前端插入且有空位。向前端成功插入一项后新head？`,(h-1+c)%c,["前端插入需向反方向移动head一个槽位",`避免负数索引，用(${h}-1+${c}) mod ${c}`,`新head=${(h-1+c)%c}`],["向队头插入与正常队尾enqueue不同。"])
 ],
 "linear.queue-head":[
 (c,h,n)=>challenge(`容量${c}环形队列初始head=${h}，size=4。连续尝试出队${n}次，空则拒绝。最终head是多少？`,(h+Math.min(4,n))%c,[`成功出队仅${Math.min(4,n)}项`,"失败出队不移动head",`(${h}+${Math.min(4,n)}) mod ${c}=${(h+Math.min(4,n))%c}`],["不能以尝试次数替代成功出队次数。"]),
 (c,h,n)=>challenge(`容量${c}，head=${h}，连续成功出队${n}项后再成功入队2项。问最终head下标。`,(h+n)%c,[`出队后head=(${h}+${n}) mod ${c}=${(h+n)%c}`,"后续入队只写尾部并增加size","head保持上述位置"],["普通FIFO入队不改变头索引。"]),
 (c,h,n)=>challenge(`容量${c}，队列内至少${n}项，head=${h}。连续成功出队${n}项期间head跨越末槽、回到0几次？`,Math.floor((h+n)/c),[`不取模的最终线性位置${h+n}`,`每经过${c}个槽位跨越一次边界`,`回绕次数=floor(${h+n}/${c})=${Math.floor((h+n)/c)}`],["回绕次数与最终余数不是同一个量。"]),
 (c,h,n)=>challenge(`容量${c}，head=${h}，原size=${n}。先成功出队全部${n}项。实现约定队列清空时将head重置为0。此时head多少？`,0,[`所有${n}项成功移除，size=0`,"实现明确定义空队列重置head","因此最终head=0"],["不同环形队列表示可有不同空态不变量。"])
 ],
 "linear.queue-backlog":[
 (initial,a,s,t)=>challenge(`初始积压${initial}，每分钟到达${a}、处理能力${s}项，持续${t}分钟。第1分钟额外批量到达10项（无其他改变）。最终积压？`,initial+(a-s)*t+10,[`每分钟净增加${a-s}`,`${t}分钟常规净增加${(a-s)*t}`,`初始及额外10合计=${initial+(a-s)*t+10}`],["突发流量需单独计入。"]),
 (initial,a,s,t)=>challenge(`初始积压${initial}，到达${a}/分，正常处理${s}/分，持续${t}分。首分钟处理器完全停机，其余正常，最终积压？`,initial+a*t-s*(t-1),[`总到达${a*t}`,`可处理只有${t-1}分钟，共${s*(t-1)}`,`最终=${initial+a*t-s*(t-1)}`],["不能把停机时间计为正常产能。"]),
 (initial,a,s,t)=>challenge(`队列初始${initial}项，每分钟净增加${a-s}项，最多允许积压30项，按分钟结尾判定。最少需要多少分钟首次达到或超过30？`,Math.max(0,Math.ceil((30-initial)/(a-s))),[`距阈值还有${30-initial}项`,`每分增加${a-s}项`,`向上取整需${Math.max(0,Math.ceil((30-initial)/(a-s)))}分钟`],["触及阈值是容量报警，不等于所有请求都已拒绝。"]),
 (initial,a,s,t)=>challenge(`积压${initial}项，持续${t}分钟每分到达${a}、完成${s}。之后完全停止接收请求，处理能力仍${s}/分。最少还需几分钟清空积压（按整分计）？`,Math.ceil((initial+(a-s)*t)/s),[`阶段结束积压${initial+(a-s)*t}项`,"后续不再新增",`每分处理${s}，需ceil(${initial+(a-s)*t}/${s})=${Math.ceil((initial+(a-s)*t)/s)}分钟`],["清空阶段的净消化率与有新请求时不同。"])
 ],
 "trees.structure-perfect":[
 h=>challenge(`完美二叉树高度${h}（根深0），若删除整个最深叶层但保持其他节点，剩余节点多少？`,2**h-1,[`原节点数${2**(h+1)-1}`,`叶数${2**h}`,`差=${2**h-1}`],["删除整层可形成较低一层的完美树。"]),
 h=>challenge(`完美二叉树高度${h}，每个内部节点存8B指针元数据，叶节点不含此元数据。总元数据多少B？`,8*(2**h-1),[`总叶数${2**h}`,`内部节点=${2**h-1}`,`元数据=${8*(2**h-1)}B`],["只给内部节点计元数据。"]),
 h=>challenge(`高度${h}的完美二叉树，移除根的整个左子树，保留根与右子树，剩余节点数？`,2**h,[`左子树高度${h-1}，原大小${2**h-1}`,`右子树同样有${2**h-1}节点`,`保留根再加右子树=${2**h}`],["两棵子树不共享节点。"]),
 h=>challenge(`完美二叉树最大高度${h}。根已存在，从只含根的树逐层构建，每新增非根节点恰增加一条父子边。需添加多少条边？`,2**(h+1)-2,[`最终节点数=${2**(h+1)-1}`,"每个非根节点且只有一个父节点",`边数=N-1=${2**(h+1)-2}`],["节点数与树边数相差一。"])
 ],
 "trees.structure-leaves":[
 (two,one)=>challenge(`二叉树有${two}个双孩子节点、${one}个单孩子节点。总节点数多少？`,2*two+one+1,[`叶数=${two+1}`,`总数=叶+单孩子+双孩子`,`=${two+1}+${one}+${two}=${2*two+one+1}`],["n0=n2+1只直接给叶数，不是总节点数。"]),
 (two,one)=>challenge(`非空二叉树有${two}个双孩子节点、${one}个单孩子节点。父子边数多少？`,2*two+one,[`双孩子节点各出2边，合${2*two}`,`单孩子节点各出1边，合${one}`,`叶无出边，总=${2*two+one}`],["每条边从父节点计数一次。"]),
 (two,one)=>challenge(`非空二叉树原有${two}个双孩子、${one}个单孩子节点。任选一个叶节点，给它添加两个新子节点。新叶数是多少？`,two+2,[`旧叶数=${two+1}`,"原叶变内部节点，减少1个叶，但新增2个叶",`新叶数=${two+2}`],["增加两节点并不使叶数增加2。"]),
 (two,one)=>challenge(`二叉树有${two}个双孩子、${one}个单孩子节点。用每节点固定两个孩子指针表示，空孩子也存NULL。全部NULL孩子指针多少个？`,2*(two+1)+one,[`叶数${two+1}，每叶2个NULL`,`单孩子节点各有1个NULL，共${one}`,`总NULL=${2*(two+1)+one}`],["不计根的外部引用，只计孩子字段。"])
 ],
 "trees.structure-completeheight":[
 n=>challenge(`完全二叉树当前${n}节点。补满现有最后一层成为同高度完美树，还需加多少节点？`,2**(Math.floor(Math.log2(n))+1)-1-n,[`当前高度=${Math.floor(Math.log2(n))}`,`同高度完美容量=${2**(Math.floor(Math.log2(n))+1)-1}`,`差额=${2**(Math.floor(Math.log2(n))+1)-1-n}`],["完全不等于完美；最后一层允许未满。"]),
 n=>challenge(`完全二叉树${n}个节点，删除最后一层的所有节点（保持其余节点）。剩余多少个？`,2**Math.floor(Math.log2(n))-1,[`高度=${Math.floor(Math.log2(n))}`,"前面的所有层均满",`剩余=2^高度−1=${2**Math.floor(Math.log2(n))-1}`],["末层未满时不能按固定一半直接计算。"]),
 n=>challenge(`完全二叉树当前${n}个节点，按层序末端插入并保持完全性。使高度恰增加1，至少要插入多少节点？`,2**(Math.floor(Math.log2(n))+1)-n,[`原高度${Math.floor(Math.log2(n))}`,`首次进入下一层的节点总数=${2**(Math.floor(Math.log2(n))+1)}`,`需要插入${2**(Math.floor(Math.log2(n))+1)-n}个`],["高度变化发生于新层首节点出现。"]),
 n=>challenge(`完全二叉树${n}个节点，使用0起始数组下标。最后一个内部节点下标多少？`,Math.floor((n-2)/2),[`最后节点下标${n-1}`,"其父下标=floor((i−1)/2)",`最后内部节点=${Math.floor((n-2)/2)}`],["数组下标从0开始，父公式与1起始不同。"])
 ],
 "trees.traversal-visits":[
 (n,op)=>challenge(`树有${n}个节点，遍历需每节点${op}次操作，还对每条父子边执行一次操作（不计其他）。总操作数？`,n*op+n-1,[`节点操作=${n*op}`,`父子边有${n-1}条`,`合计=${n*op+n-1}`],["节点与边操作应分别计数。"]),
 (n,op)=>challenge(`树有${n}节点，每节点访问${op}次基本操作。如果按深度优先路径进入和退出每节点时都执行同样${op}次操作（含根），总多少？`,2*n*op,[`进入和退出各${n}次`,`每次${op}操作`,`总=${2*n*op}`],["一个节点可以有多个遍历处理阶段。"]),
 (n,op)=>challenge(`树${n}个节点，完整遍历每次访问${op}基本操作。缓存使其中恰好30个节点无需原处理，只做1次确认（仍要访问）。实际操作数？`,(n-30)*op+30,[`普通处理节点${n-30}个`,`缓存命中30个仍各1次确认`,`总=${(n-30)*op+30}`],["缓存命中并不等于零操作。"]),
 (n,op)=>challenge(`树有${n}节点，第一次遍历每节点${op}操作；第二次遍历只检查前一轮标记的20个节点，每个仍${op}操作（定位索引已具备）。两次合计多少？`,(n+20)*op,[`首次${n*op}`,`第二次仅${20*op}`,`合计=${(n+20)*op}`],["前提是已有索引，无需遍历其余节点查找标记。"])
 ],
 "trees.traversal-width":[
 h=>challenge(`完美二叉树高度${h}，层序遍历按层处理，若队列先一次性装载某层全部节点（不计同时产生的下一层），存储每个节点引用8B。最大层队列存储多少B？`,8*2**h,[`最宽层节点${2**h}`,"每引用8B",`最大层占用${8*2**h}B`],["此题明确只计算单层的引用存储。"]),
 h=>challenge(`高度${h}的完美二叉树，按层序删除最后层右半边所有叶，其余不变。此后最大层宽是多少？`,2**(h-1),[`原末层${2**h}节点，删除一半后剩${2**(h-1)}`,`上一层也有${2**(h-1)}`,`无更宽层，峰值${2**(h-1)}`],["不是每层都被删一半。"]),
 h=>challenge(`完美二叉树高度${h}，改用深度优先递归并在栈中每层持有一个当前节点，不计其他数据。最多同时持有几个活跃节点引用？`,h+1,[`从根深度0到最大深度${h}`,"只保留当前递归路径",`路径上的节点数=${h+1}`],["DFS栈深度与BFS层宽不是一个量。"]),
 h=>challenge(`完美二叉树高度${h}，现仅允许层序处理缓冲最多128节点。若按层完整装入（不分块），最深能完整装入的层深度多少？`,Math.min(h,7),["深度d的层需2^d个槽位","2^7=128，深度8需要256",`再受树高度${h}限制，最深${Math.min(h,7)}`],["无法完整装入不表示无法通过分块实现。"])
 ],
 "trees.search-chain":[
 (n,k)=>challenge(`将1到${n}按升序插入无平衡BST。查询不存在的键${n+1}，每访问节点做一次比较，最后NULL不计比较。需几次？`,n,["树形成右链","目标比所有节点都大，直到最末节点",`实际比较${n}个节点`],["未命中搜索也可能达到最坏路径。"]),
 (n,k)=>challenge(`把1到${n}改为降序插入无平衡BST。搜索键${k}（命中即停），比较多少节点？`,n-k+1,[`根为${n}，形成降序左链`,`比较依次${n}至${k}`,`含两端共${n-k+1}`],["插入顺序决定树形，不只是键集合。"]),
 (n,k)=>challenge(`升序插入1到${n}构造右链。删除最小键1（直接用唯一右孩子取代根），再查找原键${k}。比较多少节点？`,k-1,[`原根1被删除，新根2`,"右链剩余顺序不变",`2至${k}含两端共${k-1}`],["删除根后搜索路径长度改变。"]),
 (n,k)=>challenge(`原升序链查找键${k}需${k}次比较。重建为高度最小的完全BST（${n}个节点），每层一次比较，已知只比较理论最坏上界。相对原来此键的比较数最多可减少至少多少次（只计算两个已知界的差）？`,k-(Math.floor(Math.log2(n))+1),[`原实际比较${k}`,`重建高度${Math.floor(Math.log2(n))}，根至叶上界${Math.floor(Math.log2(n))+1}`,`界差=${k-(Math.floor(Math.log2(n))+1)}`],["这是上界对比而非指定键的真实新路径长度。"])
 ],
 "trees.search-balanced":[
 n=>challenge(`完美BST有${n}节点。根的键是集合的中间键，查询它需要几次比较（一次三路比较）？`,1,["首次访问根","根恰是目标","命中即停止，1次"],["最坏比较次数不是所有查询的固定次数。"]),
 n=>challenge(`完美BST有${n}节点。成功找到最深叶后，还需从根重新独立查找其父节点（不保留旧路径）。最坏合计几次三路比较？`,2*Math.log2(n+1)-1,[`根至叶${Math.log2(n+1)}次`,`根至其父${Math.log2(n+1)-1}次`,`两次合计${2*Math.log2(n+1)-1}`],["重新查找与在原路径直接返回父节点不同。"]),
 n=>challenge(`完美BST${n}节点，将节点集合扩容为下一层完美树（新总数2n+1），则最深查找比较数是多少？`,Math.log2(n+1)+1,[`原层数${Math.log2(n+1)}`,"节点总数变为2n+1，正好增加一层",`新最坏比较=${Math.log2(n+1)+1}`],["平衡树节点规模近翻倍时查找深度只增加一。"]),
 n=>challenge(`完美BST有${n}节点。若不平衡右链查找最末键需${n}次，而完美BST最深叶比较${Math.log2(n+1)}次。两种最坏比较数相差多少？`,n-Math.log2(n+1),[`链形最坏${n}次`,`完美树最坏${Math.log2(n+1)}次`,`差=${n-Math.log2(n+1)}`],["代价比较需要同规模、相同计数定义。"])
 ],
 "recursion.correctness-factorial":[
 n=>{return challenge(`f(0)=1，f(n)=n×f(n-1)。计算f(${n})/f(${n-3})，不需展开整个阶乘。值多少？`,n*(n-1)*(n-2),[`按递推展开f(${n})=${n}×${n-1}×${n-2}×f(${n-3})`,"约去共同非零因子",`剩乘积=${n*(n-1)*(n-2)}`],["识别共享子表达式，可避免构造超大中间值。"])},
 n=>challenge(`f(n)=n×f(n-1)，但错误地写成f(0)=0。若所有运算用数学整数且调用终止，f(${n})结果是多少？`,0,["基例返回0","向上每层都将当前n与子结果0相乘","所有层结果仍为0"],["基例正确性与终止性是不同条件。"]),
 n=>{let v=1;for(let i=1;i<=n;i++)v=v*i%100;return challenge(`f(0)=1，每层f(n)=(n×f(n-1)) mod 100。f(${n})是多少？`,v,["模乘可以在每层约简而不改变最终余数",`从1依次乘到${n}，每次取模100`,`最终余数为${v}`],["这里求余数，不是未经约简的阶乘。"])},
 n=>{let v=1;for(let i=2;i<=n;i+=2)v*=i;return challenge(`改用隔项乘积g(n)，g(0)=1、g(1)=1、g(n)=n×g(n-2)（n≥2）。求g(${n})。`,v,[`由${n}开始每次减2，直到基例0`,`保留的只有偶数因子2、4、…、${n}`,`乘积=${v}`],["递减步长变化后不能套用普通阶乘。"])}
 ],
 "recursion.correctness-steps":[
 (n,k)=>challenge(`F(n)在n≤0返回0；否则返回2+F(n-${k})。F(${n})是多少？`,2*Math.ceil(n/k),[`需${Math.ceil(n/k)}个非基例层`,"每层贡献2而不是1",`结果=${2*Math.ceil(n/k)}`],["递归深度与返回值不是同一指标。"]),
 (n,k)=>challenge(`F(n)在n≤${k}返回0，否则返回1+F(n-${k})。F(${n})是多少？`,Math.max(0,Math.ceil(n/k)-1),[`基例从n≤0改为n≤${k}`,`原需${Math.ceil(n/k)}个非基例层，提前一层停止`,`返回值=${Math.max(0,Math.ceil(n/k)-1)}`],["先根据新停止条件重新求层数。"]),
 (n,k)=>challenge(`F(n)在n≤0返回0，否则返回1+F(n-${k})。从F(${n})开始，含首次及最后基例，总调用次数多少？`,Math.ceil(n/k)+1,[`非基例次数=${Math.ceil(n/k)}`,"最后还有一次命中基例的调用",`合计=${Math.ceil(n/k)+1}`],["返回值计数不一定包含最后基例。"]),
 (n,k)=>challenge(`F(n)在n≤0返回n，否则返回F(n-${k})。F(${n})的返回值是多少？`,n-k*Math.ceil(n/k),[`递减次数=${Math.ceil(n/k)}`,`最终n=${n}-${k}×${Math.ceil(n/k)}`,`基例直接返回该余量=${n-k*Math.ceil(n/k)}`],["终止时n可以为负，不一定正好等于0。"])
 ],
 "recursion.correctness-calls":[
 n=>challenge(`F(n)在n=0直接返回，否则调用F(n-1)一次。每个非基例调用前后各记录一次日志，基例记录一次。F(${n})总日志条数？`,2*n+1,[`有${n}个非基例调用`,`每个两条，共${2*n}`,`基例一条，合计${2*n+1}`],["函数调用次数不同于进入/退出记录次数。"]),
 n=>challenge(`F(n)在n≤1直接返回，否则调用F(n-2)一次，执行F(${n})并计入最后基例，总调用数？`,Math.floor(n/2)+1,[`每次减少2，直至0或1`,`递减次数=${Math.floor(n/2)}`,`含首次及末端，调用数=${Math.floor(n/2)+1}`],["改变递减量及基例，要同时考虑奇偶。"]),
 n=>challenge(`执行F(${n})，每层非基例只调用F(n-1)，基例直接返回。若调用栈限制为10个活跃F帧且尝试进入第11帧必拒绝，最多已成功进入多少帧？`,Math.min(n+1,10),[`正常需${n+1}个同时活跃帧`,"栈只容纳10帧",`最多${Math.min(n+1,10)}帧，未到达基例则失败`],["被拒绝的调用不属于已成功进入的帧。"]),
 n=>challenge(`F(n)在0时返回，每层只调用F(n-1)；函数外连续调用F(${n})和F(5)两次，二者顺序执行、无缓存。总F调用次数？`,n+7,[`首次${n+1}次`,"第二次从5到0共6次",`次序执行总计${n+7}`],["总调用数可累加；峰值栈深度则取最大。"])
 ],
 "recursion.trees-nodes":[
 (b,d)=>challenge(`完整调用树分支因子${b}，叶深度${d}，根深度0。只问叶调用数而非总调用数。`,b**d,[`深度0有1节点`,`每下一层数量乘${b}`,`第${d}层叶数=${b**d}`],["叶节点数不含中间分支及根。"]),
 (b,d)=>challenge(`原完整树分支因子${b}、叶深度${d}。新基例提前一层，即叶深度${d-1}。包含根与叶的总调用数？`,(b**d-1)/(b-1),[`新深度到${d-1}为止`,`各层1、${b}、…、${b}^${d-1}`,`几何和=${(b**d-1)/(b-1)}`],["基例提前能去掉整个原叶层。"]),
 (b,d)=>challenge(`完整递归树分支因子${b}、叶深度${d}。深度优先顺序执行，任何时刻只活跃当前根到节点的路径。最大同时活跃帧数？`,d+1,[`根深度0到最深${d}`,"兄弟子树按顺序执行，已返回的帧不同时保留",`峰值路径长度=${d+1}`],["指数总调用量不意味着调用栈也指数增长。"]),
 (b,d)=>challenge(`原完整树分支因子${b}、叶深度${d}。根的第一个完整子树由于缓存命中，只执行该子树根的一次取缓存调用（不再向下展开），其他子树不变。新总调用数？`,(b**(d+1)-1)/(b-1)-((b**d-1)/(b-1)-1),[`未优化总调用数=${(b**(d+1)-1)/(b-1)}`,`被折叠的子树原有${(b**d-1)/(b-1)}，仍保留1次`,`新总量=${(b**(d+1)-b**d)/(b-1)+1}`],["缓存命中的调用本身仍有一次开销。"])
 ],
 "recursion.trees-halves":[
 n=>challenge(`H(n)在n≤4时返回，否则只调用H(n/2)；n=${n}，是2的幂。峰值活跃帧数？`,Math.log2(n)-1,[`起始${n}=2^${Math.log2(n)}`,"到4（2²）便停止",`指数从${Math.log2(n)}到2，含两端共${Math.log2(n)-1}帧`],["停止阈值变化后对数层数随之变化。"]),
 n=>challenge(`H(n)在n=1返回，否则先完成H(n/2)，再完成第二次H(n/2)；n=${n}。两分支不并行、无缓存。总调用次数（含基例）？`,2*n-1,[`调用树高度log₂(${n})=${Math.log2(n)}`,`叶数=${n}，满二叉树内部节点${n-1}`,`总${2*n-1}次`],["两个分支使总调用数远大于栈深度。"]),
 n=>challenge(`H(n)在n=1返回，否则调用H(n/2)。n=${n}；每个非基例帧48B，基例帧16B。无尾调用优化时峰值栈占多少B？`,48*Math.log2(n)+16,[`非基例帧数=${Math.log2(n)}`,`非基例空间=${48*Math.log2(n)}B`,`加基例16B，峰值=${48*Math.log2(n)+16}B`],["不同帧的空间成本分别计算。"]),
 n=>challenge(`递归H(n)每次取整除2，n≤1即停止，起始n=${n+3}并非2的幂。含首次及基例峰值帧数？`,Math.floor(Math.log2(n+3))+1,[`每次整数除以2，相当于右移一位`,`到1的次数=floor(log₂(${n+3}))=${Math.floor(Math.log2(n+3))}`,`含初始帧=${Math.floor(Math.log2(n+3))+1}帧`],["向下整除与向上减半的递推不同。"])
 ],
 "recursion.trees-stack":[
 (d,s)=>challenge(`实测峰值${d}帧，每帧${s}B。改用迭代后仍需保留显式记录，每层记录只有12B，并额外使用固定64B工作区。新峰值多少B？`,12*d+64,[`显式记录${d}×12=${12*d}B`,"固定工作区64B",`新峰值=${12*d+64}B`],["迭代并非一定完全消除深度相关存储。"]),
 (d,s)=>challenge(`递归峰值${d}帧，每帧${s}B。新增栈保护区256B，栈总预算4096B。实际还剩多少B（负数表示不足）？`,4096-256-d*s,[`可用栈预算=3840B`,`递归实际占用=${d*s}B`,`剩余=${4096-256-d*s}B`],["保护区不能当作普通栈空间。"]),
 (d,s)=>challenge(`峰值${d}帧，每帧原${s}B。每5帧需要额外一份32B元数据（不足5帧也需一份）。峰值多少B？`,d*s+32*Math.ceil(d/5),[`帧本体=${d*s}B`,`元数据份数=${Math.ceil(d/5)}`,`总量=${d*s+32*Math.ceil(d/5)}B`],["元数据按组向上取整。"]),
 (d,s)=>challenge(`某递归峰值${d}帧，各${s}B，同时调用者固定占1024B。线程栈总预算8192B。最多可保留原计划的多少帧且不越预算？`,Math.min(d,Math.floor((8192-1024)/s)),["先扣调用者固定1024B，余7168B",`最多容纳${Math.floor(7168/s)}个完整帧`,`与计划深度${d}取较小值=${Math.min(d,Math.floor(7168/s))}`],["超过限制应提前检测，不应等待栈溢出。"])
 ],
 "recursion.memo-fib":[
 n=>{let a=0,b=1;for(let i=0;i<n+1;i++)[a,b]=[b,a+b];return challenge(`F(0)=0、F(1)=1、F(n)=F(n-1)+F(n-2)。F(0)+F(1)+…+F(${n-1})之和多少？`,a-1,[`将关系改写为F(i)=F(i+2)-F(i+1)`,"连续相加，中间项抵消",`总和=F(${n+1})-1=${a-1}`],["求和不是最后一项；可用望远镜求和。"])},
 n=>{let a=1,b=3;for(let i=0;i<n;i++)[a,b]=[b,a+b];return challenge(`自定义序列G(0)=1，G(1)=3，G(n)=G(n-1)+G(n-2)。G(${n})是多少？`,a,["保留两个新基例1、3","每项仍依赖之前两项，但不是原F序列",`逐项得到G(${n})=${a}`],["递推规则相同，基例不同会得到不同结果。"])},
 n=>{let a=0,b=1;for(let i=0;i<n+1;i++)[a,b]=[b,a+b];return challenge(`朴素F(n)对n≥2各调用F(n-1)、F(n-2)，F(0)、F(1)直接返回，无缓存。执行F(${n})包含所有调用共几次？`,2*a-1,["令C(0)=C(1)=1，C(n)=1+C(n-1)+C(n-2)","令D(n)=C(n)+1，满足F型递推，D(n)=2F(n+1)",`F(${n+1})=${a}，调用次数=${2*a-1}`],["计算结果数值与递归调用次数不同。"])},
 n=>{let a=0,b=1;for(let i=0;i<n;i++)[a,b]=[b,(a+b)%7];return challenge(`序列F(0)=0、F(1)=1，后续每步用前两项之和 modulo 7 存储。F(${n}) mod 7是多少？`,a,["每步取模保持最终余数一致","仅保留两个相邻余数递推",`最终余数为${a}`],["不需要展开大整数后才取模。"])}
 ],
 "recursion.memo-cache":[
 n=>challenge(`求F(${n})，若只需最终结果并迭代滚动保留相邻两项，不计循环变量与临时算术寄存器，长期保存几个F表项即可？`,2,["每次递推只依赖前两项","新结果生成后丢弃不再依赖的最旧值","滚动状态长期只需2项"],["空间优化适用于无需回查旧项的场景。"]),
 n=>challenge(`自底向上保存F(0)至F(${n})，每项8B。缓存已预先保存F(0)至F(10)共11项，可直接沿用。新增多少字节？`,Math.max(0,n-10)*8,[`最终需${n+1}个表项`,"11项已保存",`新增${Math.max(0,n-10)}项×8B=${Math.max(0,n-10)*8}B`],["新增空间不是总缓存大小。"]),
 n=>challenge(`动态规划状态为D(i,j)，i从0到${n}，j从0到3。朴素全部存表且每状态只存一个值。需多少表项？`,4*(n+1),[`i含${n+1}种取值`,"j含4种取值",`笛卡尔积状态数=${4*(n+1)}`],["状态维度增加后不能沿用一维容量。"]),
 n=>challenge(`计算F(${n})时保存从F(0)到F(${n})全部结果，每项8B，内存预算512B。最多有多少项超出预算无法保存（若满足填0）？`,Math.max(0,n+1-64),[`总需${n+1}项`,"预算能保留512/8=64项",`缺口=max(0,${n+1}-64)=${Math.max(0,n+1-64)}项`],["满表与滚动缓存取决于查询需求。"])
 ],
 "debug.diagnosis-errorrate":[
 (n,e)=>challenge(`一轮测试${n}次有${e}次错。额外运行100次全部成功，输入分布一致。合并经验错误率为百分之多少？`,100*e/(n+100),[`错误总次数仍${e}`,`分母变为${n+100}`,`合并错误率=${100*e/(n+100)}%`],["成功样本也计入分母。"]),
 (n,e)=>challenge(`${n}次试验观察${e}次失败。核验发现5次失败来自测试夹具损坏，应将其从有效样本整体剔除。修正后错误率百分之多少？`,100*(e-5)/(n-5),[`有效样本=${n-5}`,`有效失败=${e-5}`,`比率=${100*(e-5)/(n-5)}%`],["剔除无效试验必须同时修改分子分母，并记录原因。"]),
 (n,e)=>challenge(`A组${n}次、${e}次错；B组100次、20次错。若取合并统计而非两组比率平均，错误率百分之多少？`,100*(e+20)/(n+100),[`合并错误=${e+20}`,`合并样本=${n+100}`,`比率=${100*(e+20)/(n+100)}%`],["分组样本量不同，简单平均会偏离合并比率。"]),
 (n,e)=>challenge(`${n}次测试共${e}次错。上线门槛为错误率≤2%，样本数不变。至少需将多少次错误转为成功才达到门槛？`,Math.max(0,e-Math.floor(.02*n)),[`允许错误至多floor(${n}×2%)=${Math.floor(.02*n)}`,`当前错误${e}`,`需减少${Math.max(0,e-Math.floor(.02*n))}次`],["达到指标仍需可信复测，不能只更改统计结果。"])
 ],
 "debug.diagnosis-median":[
 (...x)=>{const a=[...x,100,120].sort((a,b)=>a-b);return challenge(`原5次延迟${x.join("、")}ms；新增两次100、120ms。合并7次的中位数？`,a[3],[`合并后排序${a.join("、")}`,"奇数7项正中为第4项",`中位数=${a[3]}ms`],["中位数必须在合并后的样本上重新排序。"])},
 (...x)=>{const a=[...x].sort((a,b)=>a-b).slice(0,4);return challenge(`测量${x.join("、")}ms，最大值经独立证据确认为错误测量，排除该一次。剩四个有效样本中位数？`,(a[1]+a[2])/2,[`剩余排序${a.join("、")}`,"偶数样本取中间两项平均",`中位数=(${a[1]}+${a[2]})/2=${(a[1]+a[2])/2}ms`],["没有独立证据不应随意剔除慢样本。"])},
 (...x)=>{const a=[...x].sort((a,b)=>a-b);return challenge(`5次测量${x.join("、")}ms。定义P80为nearest-rank最近秩（第ceil(0.8N)项）。P80多少ms？`,a[3],[`排序${a.join("、")}`,"rank=ceil(0.8×5)=4",`第4个值=${a[3]}ms`],["分位数算法必须明确，不能用中位数代替。"])},
 (...x)=>{const a=x.slice().sort((a,b)=>a-b),med=a[2],dev=x.map(v=>Math.abs(v-med)).sort((a,b)=>a-b);return challenge(`五次延迟${x.join("、")}ms，求MAD（各值与中位数的绝对偏差的中位数），单位ms。`,dev[2],[`延迟中位数=${med}`,`绝对偏差排序${dev.join("、")}`,`偏差中位数=${dev[2]}`],["MAD是波动的稳健指标，不等于原延迟中位数。"])}
 ],
 "debug.git-diverge":[
 (base,a,b)=>challenge(`共同历史${base}提交，A独有${a}，B独有${b}。从A使用squash合并B只新增一个聚合提交，不记录B历史为祖先。新A头可达多少不同提交？`,base+a+1,[`A原可达${base+a}个`,"squash只有一个新提交，B的独有提交不成为祖先",`总=${base+a+1}`],["内容合入不代表所有原提交都可达。"]),
 (base,a,b)=>challenge(`共同历史${base}、A独有${a}、B独有${b}。B无冲突rebase到A头，恰生成${b}个新B提交，无合并提交。新B头可达多少提交？`,base+a+b,[`A先有${base+a}个`,`B的新历史串接${b}个`,`总=${base+a+b}`],["rebase会改变重新生出的提交ID。"]),
 (base,a,b)=>challenge(`共同历史${base}、A独有${a}、B独有${b}。A与B当前未合并。若比较 A...B 对称差中的可达提交数量（只给总数），是多少？`,a+b,["共同祖先不纳入对称差",`A独有${a}、B独有${b}`,`相加=${a+b}`],["共同历史长度不影响两端独有差异数量。"]),
 (base,a,b)=>challenge(`共同线性历史${base}，A独有${a}、B独有${b}。先普通合并B到A（新1提交），之后又在新A头提交2次修复。新头可达不同提交数？`,base+a+b+3,[`合并前两分支并集=${base+a+b}`,"普通合并新增1","后续两个提交再加2，总="+(base+a+b+3)],["提交图中共享祖先只计算一次。"])
 ],
 "debug.git-ahead":[
 (n,common)=>challenge(`本地线性头可达${n}个提交，远程头是祖先可达${common}个。之后远程独立新增4个提交，本地不变。两端对称差总提交数？`,n-common+4,[`本地独有仍${n-common}`,"远程现在独有4",`对称差=${n-common+4}`],["分叉后领先/落后需要分别计算。"]),
 (n,common)=>challenge(`本地头可达${n}个，远程头是祖先可达${common}个。成功快进推送到本地头后，本地领先远程几个提交？`,0,["远程头被移动到本地头","两头现在是同一个提交","没有任何本地独有提交，领先0"],["成功同步不是新建合并提交。"]),
 (n,common)=>challenge(`本地头可达${n}个，远程头是祖先可达${common}个。本地在现有头上增加一次revert提交，撤销某个本地提交的文件改动。此时仍比远程领先几个提交？`,n-common+1,[`原领先${n-common}`,"revert创建一个新提交，不会移除被撤销提交的历史",`新领先=${n-common+1}`],["历史中的提交数量和最终内容净变更数不同。"]),
 (n,common)=>challenge(`本地线性头可达${n}个，远程头是祖先可达${common}个。经授权在临时开发分支上把本地最后3个提交整理为1个提交，其他历史不变。领先远程几个？`,n-common-2,[`原领先${n-common}`,"末3个由新1个代替，减少2",`剩领先${n-common-2}`],["改写共享已发布历史需另行协调；此处仅临时分支。"])
 ],
 "debug.regression-bisect":[
 n=>challenge(`明确单调边界，在${n}个候选首坏提交中理想二分。后来证据排除前一半候选，只剩后一半。最坏还需多少次判定？`,Math.log2(n)-1,[`剩${n/2}个候选`,"每次排除一半",`log₂(${n/2})=${Math.log2(n)-1}次`],["利用已验证证据缩小范围，但并非排除提交仅凭猜测。"]),
 n=>challenge(`有${n+1}个候选首坏提交，理想二分每次最大保留ceil(N/2)，单调条件成立。最坏需多少次判定？`,Math.ceil(Math.log2(n+1)),[`候选数${n+1}不是2的整次幂`,"k次判定最多区分2^k个候选",`ceil(log₂(${n+1}))=${Math.ceil(Math.log2(n+1))}`],["最坏次数必须向上取整。"]),
 n=>challenge(`有${n}个候选首坏提交。每次二分判定需要构建10秒并运行20秒，已知端点无需再测，过程串行无重试。最坏时间多少秒？`,30*Math.log2(n),[`最坏判定次数=${Math.log2(n)}`,"每次耗时10+20=30秒",`合计${30*Math.log2(n)}秒`],["应把构建和运行时间一并计入。"]),
 n=>challenge(`有${n}候选首坏提交，理想二分。完成3次可靠判定后，若每次恰减半，剩余多少候选？`,n/8,[`第一次剩${n/2}`,`第二次剩${n/4}`,`第三次剩${n/8}`],["剩余候选数不是判定次数；不稳定失败也不满足理想假设。"])
 ],
 "debug.regression-suite":[
 (n,fail,skip)=>challenge(`清单${n}项，失败${fail}、跳过${skip}，其他通过。只计算实际运行测试中的通过率（百分比），多少？`,100*(n-fail-skip)/(n-skip),[`实际运行=${n-skip}`,`通过=${n-fail-skip}`,`执行通过率=${100*(n-fail-skip)/(n-skip)}%`],["总体覆盖率须另报，不能把跳过当作通过。"]),
 (n,fail,skip)=>challenge(`清单${n}项、失败${fail}、跳过${skip}。下一轮把全部跳过项目实际执行，其中2个失败、其余通过；原失败均已修复并复测通过。新通过数？`,n-2,[`原${fail}项经复测成功`,"跳过的测试全部执行，仍有2个失败",`所有${n}项已运行，通过${n-2}`],["只有真正复测成功才能更新通过状态。"]),
 (n,fail,skip)=>challenge(`清单${n}项、失败${fail}、跳过${skip}。验收要求至少95%的全部清单项通过（跳过也不算通过）。最少还需多少未通过项变成实际通过（满足填0）？`,Math.max(0,Math.ceil(.95*n)-(n-fail-skip)),[`目标=${Math.ceil(.95*n)}项`,`现通过${n-fail-skip}项`,`缺口=${Math.max(0,Math.ceil(.95*n)-(n-fail-skip))}`],["按完整测试清单作分母，而不是已执行项。"]),
 (n,fail,skip)=>challenge(`清单${n}项，失败${fail}、跳过${skip}。通过项每项需2秒，失败项平均需5秒，跳过不执行。所有测试串行共多少秒（不计夹具）？`,2*(n-fail-skip)+5*fail,[`通过项有${n-fail-skip}，耗时${2*(n-fail-skip)}秒`,`失败项耗时${5*fail}秒`,`总${2*(n-fail-skip)+5*fail}秒`],["只累加实际执行测试，但失败的测试也消耗时间。"])
 ],
 "pointer.arithmetic-offset":[
 (addr,s,k)=>challenge(`数组首地址${addr}，元素${s}字节，有${k+1}个元素。p为首地址。求合法尾后指针p+(${k+1})的地址（只计算，不解引用）。`,addr+s*(k+1),[`元素下标范围0到${k}`,`尾后位置下标为${k+1}`,`地址为${addr}+${s}×${k+1}=${addr+s*(k+1)}`],["尾后指针能比较和在同数组求差，但不可解引用。"]),
 (addr,s,k)=>challenge(`数组首地址${addr}，元素${s}字节，p已指向a[${k}]。执行p-=3后，地址多少？`,addr+s*(k-3),[`当前下标${k}`,"向前移动3个元素，不是3字节",`新地址=${addr}+${s}×${k-3}=${addr+s*(k-3)}`],["指针偏移的单位是元素。"]),
 (addr,s,k)=>challenge(`首地址${addr}，元素${s}字节，长度${k+1}。从p指向a[2]开始，最多还能向后移动多少个元素且可以解引用？`,k-2,[`末元素下标${k}`,"当前下标2",`最大合法偏移=${k}-2=${k-2}`],["尾后位置不是可解引用的元素。"]),
 (addr,s,k)=>challenge(`矩阵每行${k}个元素，元素${s}字节，连续按行存放，首地址${addr}，至少有3行。a[2][1]对应地址多少？`,addr+s*(2*k+1),[`跳过两行共${2*k}元素`,"本行向后1元素",`地址=${addr}+${2*k+1}×${s}=${addr+s*(2*k+1)}`],["二维行跨度必须计入列数。"])
 ],
 "pointer.arithmetic-distance":[
 (s,i,j)=>challenge(`同一数组a，长度${j+1}，元素${s}字节。p=&a[${i}]，q=a+${j+1}（尾后）。q-p是多少元素？`,j+1-i,[`尾后下标${j+1}`,`p下标${i}`,`差=${j+1}-${i}=${j+1-i}`],["尾后指针用于计算区间长度，不可访问。"]),
 (s,i,j)=>challenge(`在同数组内，p=&a[${i}]、q=&a[${j}]，元素${s}字节。把q-p的元素差转化为带符号的字节差是多少？`,(j-i)*s,[`元素差=${j}-${i}=${j-i}`,`每元素${s}B`,`字节差=${(j-i)*s}B`],["方向由q-p决定，不能无条件取绝对值。"]),
 (s,i,j)=>challenge(`同一数组内，p=&a[${i}]、q=&a[${j}]，把两指针所指元素都算入连续区间，区间中有多少元素？`,Math.abs(j-i)+1,[`两下标差的绝对值=${Math.abs(j-i)}`,"区间两端均计入",`元素数=${Math.abs(j-i)}+1=${Math.abs(j-i)+1}`],["闭区间长度与半开区间长度差一。"]),
 (s,i,j)=>challenge(`长度至少${i+2}的数组，元素${s}字节。p=&a[${i}]、q=&a[${j}]；执行p--、q++（均合法）后q-p是多少元素？`,j-i+2,[`p改为下标${i-1}`,`q改为下标${j+1}`,`相减=${j+1}-${i-1}=${j-i+2}`],["分别追踪两个独立指针变量的新位置。"])
 ],
 "pointer.arithmetic-alias":[
 (a,b,k)=>challenge(`int x=${a}, y=${b}; int *p=&x, *q=p; p=&y; *p+=${k}; *q+=2; 求x+y。`,a+b+k+2,[`p后续指向y，所以y=${b+k}`,`q仍指x，所以x=${a+2}`,`合计=${a+b+k+2}`],["复制指针值不会把两个指针变量绑定成同一个变量。"]),
 (a,b,k)=>challenge(`int x=${a},y=${b}; int *p=&x,*q=&y,**r=&p; *r=q; **r+=${k}; 求y的最终值。`,b+k,["r指向p这个指针变量","*r=q修改p指向y",`**r就是y，变为${b}+${k}=${b+k}`],["二级指针修改的是指针对象本身。"]),
 (a,b,k)=>challenge(`int x=${a},y=${b}; int*p=&x,*q=p; *q+=${k}; q=&y; *p+=1; 求x。`,a+k+1,[`*q第一次修改x为${a+k}`,"q重新指向y并不改变p",`*p仍修改x，结果${a+k+1}`],["先写入数据再改变指向，之前写入不会撤销。"]),
 (a,b,k)=>challenge(`int x=${a},y=${b}; int*p=&x,*q=&y; int*t=p; p=q; q=t; *p+=${k}; *q-=1; 求x-y。`,a-1-b-k,["交换后p指y、q指x",`y=${b+k}，x=${a-1}`,`x-y=${a-1-b-k}`],["交换指针不等于交换所指数据。"])
 ],
 "pointer.lifetime-allocation":[
 (n,s,h)=>challenge(`动态缓冲区${n}项，每项${s}字节，管理开销${h}字节。扩容前后同时保留旧缓冲区与2倍容量的新缓冲区，各自收取管理开销；峰值多少字节？`,3*n*s+2*h,[`旧区=${n*s+h}B`,`新区=${2*n*s+h}B`,`同时存在，峰值=${3*n*s+2*h}B`],["扩容峰值不是新缓冲区的独立大小。"]),
 (n,s,h)=>challenge(`内存预算${n*s+h+7}B，管理开销${h}B，每项${s}B。为错误回滚还必须预留${s}B。最多完整项数？`,Math.floor((n*s+7-s)/s),[`扣除管理与回滚后可用=${n*s+7-s}B`,`每项${s}B`,`向下取整=${Math.floor((n*s+7-s)/s)}项`],["必须在检查容量前扣除所有固定预留。"]),
 (n,s,h)=>challenge(`${n}项，每项${s}B，管理开销${h}B。分配器按64字节倍数向上保留整个区块（开销也包含在区块内）。实际保留多少字节？`,Math.ceil((n*s+h)/64)*64,[`原需求=${n*s+h}B`,"区块必须为64B整数倍",`ceil(${n*s+h}/64)×64=${Math.ceil((n*s+h)/64)*64}B`],["分配器保留大小可大于对象可访问范围。"]),
 (n,s,h)=>challenge(`原缓冲区${n}项，每项${s}B，管理开销${h}B。有3个指针变量借用同一缓冲区；在不释放原区情况下创建一个完全独立、同样大小的副本。仅两缓冲区合计多少字节？`,2*(n*s+h),["三个借用指针并不创建三个缓冲区",`原区和副本各${n*s+h}B`,`合计=${2*(n*s+h)}B`],["别名数量不等于对象数量；释放要按所有权。"])
 ],
 "pointer.lifetime-bound":[
 (limit,s)=>challenge(`总分配上限${limit}B，固定开销24B，另保留两个元素的空位，每个元素${s}B。最多容纳多少业务元素？`,Math.floor((limit-24)/s)-2,[`先扣固定开销剩${limit-24}B`,`可放${Math.floor((limit-24)/s)}个完整元素`,`扣两个空位后为${Math.floor((limit-24)/s)-2}`],["容量与实际业务项数不同。"]),
 (limit,s)=>challenge(`当前内存上限${limit}B，旧数组仍占${Math.floor(limit/4)}B。新数组每项${s}B，必须先成功分配再释放旧数组。最多新项数？`,Math.floor((limit-Math.floor(limit/4))/s),[`旧数组保留时剩${limit-Math.floor(limit/4)}B`,`按每项${s}B分配`,`向下取整=${Math.floor((limit-Math.floor(limit/4))/s)}`],["失败安全的复制更新需要同时容纳旧对象。"]),
 (limit,s)=>challenge(`内存总预算${limit}B，每项${s}B，每4项另有一个${s}B的索引单元。只按完整4项组分配，最多业务项数？`,4*Math.floor(limit/(5*s)),[`每组4项+1索引占${5*s}B`,`完整组数=${Math.floor(limit/(5*s))}`,`业务项数=${4*Math.floor(limit/(5*s))}`],["索引也消耗空间，不能最后才补上。"]),
 (limit,s)=>challenge(`上限${limit}B，每元素${s}B。分配数需要向上取整至8元素的倍数（允许最后几个为空）。最多可请求多少元素且取整分配仍不越限？`,8*Math.floor(limit/(8*s)),[`每个8元素区块需${8*s}B`,`完整区块数=${Math.floor(limit/(8*s))}`,`最大请求为${8*Math.floor(limit/(8*s))}项`],["检查取整后的分配大小，不能只检查未取整请求。"])
 ],
 "pointer.ownership-update":[
 (a,b,k)=>challenge(`void f(int*p,int*q){*p+=*q; *q+=${k};} int a=${a}, b=${b}; f(&a,&b); 求a+b。`,a+2*b+k,[`先修改a为${a+b}`,`再修改b为${b+k}`,`总和=${a+2*b+k}`],["两个参数都是指针时可修改两个调用者对象。"]),
 (a,b,k)=>challenge(`void f(int*p,int y){*p+=y;y+=${k};*p+=y;} int a=${a},b=${b}; f(&a,b); 求a。`,a+2*b+k,[`第一次a=${a+b}`,`y副本变为${b+k}`,`第二次a=${a+2*b+k}`],["值副本变化不回写b，但可以通过表达式影响a。"]),
 (a,b,k)=>challenge(`void f(int*p,int*q){*p+=1; *q+=*p;} int a=${a},b=${b}; f(&a,&a); 求a+b。`,2*(a+1)+b,[`p与q都指向a，第一次a=${a+1}`,"第二次将当前a再加给自己",`a=${2*(a+1)}，b不变，总和${2*(a+1)+b}`],["参数可能别名同一个对象，不能假设相互独立。"]),
 (a,b,k)=>challenge(`int f(int*p,int y){if(y<10)return 0; *p+=y;return 1;} int a=${a},b=${b}; int ok=f(&a,b); 求a+ok。`,a+(b>=10?b+1:0),[`输入y=${b}，需先检查y≥10`,b>=10?`成功后a=${a+b}，返回1`:"校验失败直接返回0，a不变",`a+ok=${a+(b>=10?b+1:0)}`],["失败路径不能把未执行的写入算进去。"])
 ],
 "pointer.ownership-copy":[
 (n,s)=>challenge(`源数组${n}项，每项${s}B；安全更新需同时保留源数组、完整深复制副本和每项2字节校验表。仅这三部分峰值多少B？`,n*(2*s+2),[`源和副本各${n*s}B`,`校验表${2*n}B`,`合计=${n*(2*s+2)}B`],["副本和元数据都应独立计费。"]),
 (n,s)=>challenge(`数组${n}项，每项${s}B。只对前半部分（奇数向下取整）做独立深复制，后半部分借用只读原数据。新增多少B？`,Math.floor(n/2)*s,[`需复制${Math.floor(n/2)}项`,"借用部分不创建独立项",`新增=${Math.floor(n/2)*s}B`],["借用要求源对象生命周期覆盖访问。"]),
 (n,s)=>challenge(`${n}个记录各有${s}B独立堆数据，外加8B描述符。完整深复制记录数组及堆数据，新增多少B？`,n*(s+8),[`描述符数组=${8*n}B`,`独立内容=${n*s}B`,`合计=${n*(s+8)}B`],["仅复制描述符不是深复制。"]),
 (n,s)=>challenge(`${n}项每项${s}B共享只读源数组。两个调用者各自深复制前10项（不足10项就全部复制），源仍保留。新增空间合计多少B？`,2*Math.min(n,10)*s,[`每个调用者独立复制${Math.min(n,10)}项`,`每份${Math.min(n,10)*s}B`,`两个副本=${2*Math.min(n,10)*s}B`],["独立可写副本不可仅计一次。"])
 ],
 "struct.layout-layout":[
 (a,b,c)=>{const off=Math.ceil(a/b)*b;return challenge(`成员大小和对齐依次${a},${b},${c}B，常规按自然对齐。第二成员偏移是多少B？`,off,[`第一成员从0开始占${a}B`,`第二成员起点需是${b}的倍数`,`向上对齐到${off}B`],["成员偏移不一定是前一成员大小之和。"])},
 (a,b,c)=>{const ss=[a,b,c].sort((x,y)=>y-x),m=ss[0],v=Math.ceil((a+b+c)/m)*m;return challenge(`3字段大小/对齐分别${a},${b},${c}B（均为2的幂）。按对齐从大到小重排，整体按最大对齐。sizeof多少B？`,v,[`重排顺序${ss.join("、")}B`,"大到小后成员间不需额外填充",`尾部按${m}B对齐，大小${v}B`],["优化填充可能改变ABI和字段偏移，不能无条件变更已有接口。"])},
 (a,b,c)=>{const off=Math.ceil((Math.ceil(a/b)*b+b)/c)*c;return challenge(`字段大小/对齐${a},${b},${c}B，前三个字段按此顺序。第三成员起点偏移多少B？`,off,[`第二成员从${Math.ceil(a/b)*b}B开始`,`第二成员结束于${Math.ceil(a/b)*b+b}B`,`向上对齐至${c}的倍数=${off}B`],["每次对齐都从前一成员实际结束位置出发。"])},
 (a,b,c)=>{const m=Math.max(a,b,c,16),end=Math.ceil((Math.ceil(a/b)*b+b)/c)*c+c,v=Math.ceil(end/m)*m;return challenge(`字段大小/自然对齐${a},${b},${c}B；字段规则不变，但显式要求结构整体16B对齐。sizeof多少B？`,v,[`三个字段实际结束偏移=${end}B`,`整体要求${m}B对齐`,`向上补齐大小=${v}B`],["整体额外对齐会增加数组元素跨度。"])}
 ],
 "struct.layout-padding":[
 (a,b,c)=>{const end=Math.ceil((Math.ceil(a/b)*b+b)/c)*c+c,m=Math.max(a,b,c);return challenge(`字段大小/对齐依次${a},${b},${c}B。按最大自然对齐补齐。只计算尾部填充（不含成员之间），是多少B？`,Math.ceil(end/m)*m-end,[`最后字段结束于${end}B`,`整体对齐${m}B，大小${Math.ceil(end/m)*m}B`,`尾部填充=${Math.ceil(end/m)*m-end}B`],["成员之间与尾部填充分开测算。"])},
 (a,b,c)=>{const end=Math.ceil((Math.ceil(a/b)*b+b)/c)*c+c;return challenge(`自然大小/对齐${a},${b},${c}B。仅统计成员之间的填充，不含结构尾部，多少B？`,end-a-b-c,[`成员原始字节总和${a+b+c}B`,`最后成员末端偏移${end}B`,`内部填充=${end-a-b-c}B`],["sizeof减字段大小得总填充，不一定等于内部填充。"])},
 (a,b,c)=>{const m=Math.max(a,b,c),end=Math.ceil((Math.ceil(a/b)*b+b)/c)*c+c,p=Math.ceil(end/m)*m-(a+b+c);return challenge(`结构自然对齐字段${a},${b},${c}B，连续保存10条结构。不含其他开销，总结构填充有多少B？`,10*p,[`单条完整跨度=${Math.ceil(end/m)*m}B`,`每条字段有效字节${a+b+c}B，填充${p}B`,`10条填充累计${10*p}B`],["数组中每个元素的尾部填充也存在。"])},
 (a,b,c)=>{const m=Math.max(a,b,c),end=Math.ceil((Math.ceil(a/b)*b+b)/c)*c+c,size=Math.ceil(end/m)*m;return challenge(`当前结构字段大小/对齐${a},${b},${c}B，sizeof=${size}B。序列化协议明确只逐个写字段（不写填充），传输25条可比直接发送内存镜像减少多少B？`,25*(size-a-b-c),[`内存镜像每条${size}B`,`协议每条${a+b+c}B`,`25条节省${25*(size-a-b-c)}B`],["逐字段编码还须定义字节序与类型，不应传输未初始化填充。"])}
 ],
 "struct.layout-recordarray":[
 (n,s)=>challenge(`记录跨度${s}B，共${n}条。新增每10条一份8B分页索引（不足10条也有一份）。数组和索引合计多少B？`,n*s+Math.ceil(n/10)*8,[`记录数组${n*s}B`,`索引数=${Math.ceil(n/10)}，占${Math.ceil(n/10)*8}B`,`总${n*s+Math.ceil(n/10)*8}B`],["末页不足十条仍需索引。"]),
 (n,s)=>challenge(`连续${n}条记录，完整跨度${s}B。每记录只用前${s-4}B作为协议正文；另为整个文件写32B头。文件总长多少B？`,n*(s-4)+32,[`每记录协议正文${s-4}B`,`全部正文${n*(s-4)}B`,`加一个全局头为${n*(s-4)+32}B`],["文件头只计一次，内存跨度不是线格式大小。"]),
 (n,s)=>challenge(`${n}条记录各${s}B，每页最多装floor(256/${s})条且每条不能跨页。完整256B页面分配共需多少页？`,Math.ceil(n/Math.floor(256/s)),[`每页容纳${Math.floor(256/s)}条`,"记录剩余必须新开一页",`页面数=${Math.ceil(n/Math.floor(256/s))}`],["不能直接把总字节数除页大小，因为记录不可跨页。"]),
 (n,s)=>challenge(`${n}条记录各${s}B，读取每隔3条取一条，即a[0],a[3],…合法下标。仅访问记录所含字节合计多少B（不算缓存读放大）？`,Math.ceil(n/3)*s,[`访问下标每次增加3`,`被访问记录数=${Math.ceil(n/3)}`,`记录有效读取量=${Math.ceil(n/3)*s}B`],["访问元素数量和实际硬件读流量是两个指标。"])
 ],
 "struct.model-valid":[
 (n,bad,dup)=>challenge(`有${n}行，其中${bad}行格式错误，合法行中${dup}行重复身份。校验后又发现3个独立合法身份已撤销。剩余身份数？`,n-bad-dup-3,[`合法行=${n-bad}`,`去重后=${n-bad-dup}`,`排除3个撤销身份得${n-bad-dup-3}`],["撤销的是已去重的独立身份。"]),
 (n,bad,dup)=>challenge(`${n}行中${bad}行非法；附加的${dup}条重复身份统计包含2条非法行，其余都是合法行中额外重复。合规去重身份数？`,n-bad-dup+2,[`非法行已排除${bad}条`,`额外需排除的合法重复只有${dup-2}条`,`结果=${n-bad-dup+2}`],["两类问题有交集，不能重复扣除。"]),
 (n,bad,dup)=>challenge(`${n}行有${bad}非法，余下有${dup}额外重复。修复其中5条非法行，每条对应此前不存在的独立身份（此处仅修复min(5,非法行数)条）。去重后多少身份？`,n-bad-dup+Math.min(5,bad),[`修复前=${n-bad-dup}`,`新增合规身份${Math.min(5,bad)}`,`合计${n-bad-dup+Math.min(5,bad)}`],["必须声明修复后是否与已有身份冲突。"]),
 (n,bad,dup)=>challenge(`${n}行有${bad}非法与${dup}额外合法重复。验收要求有效独立身份至少占原行数90%，缺少多少独立身份（满足填0）？`,Math.max(0,Math.ceil(.9*n)-(n-bad-dup)),[`目标至少${Math.ceil(.9*n)}个`,`实际${n-bad-dup}个`,`差额=${Math.max(0,Math.ceil(.9*n)-(n-bad-dup))}`],["验收阈值按整数计，且不应出现负缺口。"])
 ],
 "struct.model-average":[
 (n,avg,newv)=>challenge(`已有${n}条合法成绩，平均${avg}准确。发现其中一条原值为${avg}，更正为${newv}，记录数不变。新的平均分？`,avg+(newv-avg)/n,[`原总分=${n*avg}`,`更正净变化=${newv-avg}`,`平均=(${n*avg}+${newv-avg})/${n}=${avg+(newv-avg)/n}`],["更正现有记录不能增加计数。"]),
 (n,avg,newv)=>challenge(`A群${n}个记录平均${avg}，B群2个记录平均${newv}，两群不重叠。合并平均分？`,(n*avg+2*newv)/(n+2),[`A群总分${n*avg}`,`B群总分${2*newv}`,`合计除以${n+2}=${(n*avg+2*newv)/(n+2)}`],["不同组规模必须按记录数量加权。"]),
 (n,avg,newv)=>challenge(`原${n}条合法成绩平均${avg}，新增成绩${newv}，但同时删除一条原值为20的合法记录（题设确认存在）。最终总成绩？`,n*avg+newv-20,[`旧总分${n*avg}`,`删除20并新增${newv}`,`新总分=${n*avg+newv-20}`],["删除与新增分别影响总和，不能只做新增。"]),
 (n,avg,newv)=>challenge(`原有${n}条成绩平均${avg}。新记录${newv}与已有身份重复，规则保留更高成绩；已有该人记录为${avg}。最终平均分？`,avg+Math.max(0,newv-avg)/n,["重复身份不增加人数",`总分变动=max(0,${newv}-${avg})=${Math.max(0,newv-avg)}`,`新平均=${avg+Math.max(0,newv-avg)/n}`],["记录数维持不变的前提是按身份合并。"])
 ],
 "struct.serialization-size":[
 (n,f,v)=>challenge(`线格式每记录固定${f}B+变长内容${v}B。新增全局32B头与每记录4B长度字段。总字节数？`,32+n*(f+v+4),[`单条新长度=${f+v+4}B`,`${n}条=${n*(f+v+4)}B`,`加全局头=${32+n*(f+v+4)}B`],["全局和每记录开销的计数不同。"]),
 (n,f,v)=>challenge(`协议每记录固定${f}B、正文${v}B，每条向上补齐到4B倍数方便读取。总共${n}条，文件无全局头。总长度？`,n*Math.ceil((f+v)/4)*4,[`原始单条=${f+v}B`,`补齐单条=${Math.ceil((f+v)/4)*4}B`,`乘记录数得${n*Math.ceil((f+v)/4)*4}B`],["先逐记录对齐再求和，不能只对整个文件对齐。"]),
 (n,f,v)=>challenge(`${n}个记录共享同一不可变${v}B内容。协议改为只写一份共享内容，每条写${f}B固定字段及2B引用。与逐条复制正文相比省多少B（允许负数）？`,n*(f+v)-(v+n*(f+2)),[`旧格式${n*(f+v)}B`,`新格式确实只保存一正文+${n}条引用，共${v+n*(f+2)}B`,`差额=${n*(f+v)-(v+n*(f+2))}B`],["共享要求协议定义引用及内容的一致性。"]),
 (n,f,v)=>challenge(`原${n}条记录，每条固定${f}B、正文${v}B。升级后前两条正文增加5B，其他不变（本题n≥2），另加一个8B版本头。新文件总长多少B？`,n*(f+v)+18,[`原记录总和${n*(f+v)}B`,`两条增10B`,`加8B版本头，总增加18B，新长度${n*(f+v)+18}B`],["格式升级需按实际受影响记录数估算。"])
 ],
 "struct.serialization-remaining":[
 (total,h,field)=>challenge(`帧总${total}B，已验证头${h}B、字段${field}B，尾部还有必须保留的8B校验，不属于接下来字段。剩余可读业务范围多少B？`,total-h-field-8,[`现剩${total-h-field}B`,"最后8B校验留出",`正文剩余${total-h-field-8}B`],["长度边界必须排除尾部协议开销。"]),
 (total,h,field)=>challenge(`帧长${total}B，已消耗${h}B头与${field}B字段。下一字段声明为剩余字节数+4。声明超出边界多少B？`,4,[`实际余量=${total-h-field}B`,`声明长度=${total-h-field+4}B`,"声明减真实余量=4B，必须拒绝而非继续读"],["先比较声明长度与剩余长度。"]),
 (total,h,field)=>challenge(`缓冲区实际只收到${total-12}B，协议声明总帧长${total}B，已验证${h}B头和${field}B字段均已收到。在实际缓冲中剩余多少B？`,total-12-h-field,[`以真实已收字节${total-12}B为边界`,`消耗${h+field}B`,`实际剩余${total-12-h-field}B`],["声明的总帧长不能证明数据已完整接收。"]),
 (total,h,field)=>challenge(`完整帧${total}B，已验证${h}B头+${field}B字段。剩余区间要按3B一组读取，最多完整组数？`,Math.floor((total-h-field)/3),[`真实剩余${total-h-field}B`,`每组需要3B`,`floor(${total-h-field}/3)=${Math.floor((total-h-field)/3)}组`],["最后不足一组的数据不能按完整记录读。"])
 ],
 "hardware.hierarchy-amat":[
  (h,m,p)=>challenge(`缓存查询${h}ns，原未命中率${m}%，未命中额外代价${p}ns。应用数据预取后未命中率减半，查询时间与未命中代价保持不变。新平均访问时间为多少ns？`,h+m*p/200,[`原未命中率${m}%，减半后为${m/2}%`,`每次访问仍要支付查询${h}ns`,`新AMAT=${h}+${m/2}/100×${p}=${h+m*p/200}ns`],["减半的是未命中率，不是所有访问的延迟。"]),
  (h,m,p)=>challenge(`一级缓存每次查询${h}ns，未命中率${m}%。一级未命中后，60%的请求在二级缓存命中，额外耗时15ns；其余40%直接支付内存额外耗时${p}ns（两者为互斥的总额外耗时，不叠加）。平均访问时间多少ns？`,h+m*(.6*15+.4*p)/100,[`条件平均额外耗时=0.6×15+0.4×${p}=${.6*15+.4*p}ns`,`只有一级未命中概率${m/100}进入这条分支`,`AMAT=${h}+${m}/100×${.6*15+.4*p}=${h+m*(.6*15+.4*p)/100}ns`],["二级条件概率与一级未命中概率不能相加。"]),
  (h,m,p)=>challenge(`缓存查询${h}ns，原未命中率${m}%，额外内存代价${p}ns。新负载使内存代价增加25%，优化布局使未命中率相对下降25%。其他条件不变，新AMAT多少ns？`,h+.75*m*1.25*p/100,[`未命中率变为${.75*m}%`,`未命中代价变为${1.25*p}ns`,`AMAT=${h}+${.75*m}/100×${1.25*p}=${h+.75*m*1.25*p/100}ns`],["两个百分比作用于不同量，不能互相抵消。"]),
  (h,m,p)=>{const budget=h+9;return challenge(`缓存查询时间${h}ns、未命中额外代价${p}ns。要求AMAT不超过${budget}ns，未命中率上限是多少百分比（只填数值）？`,9/p*100,[`由AMAT=h+m×p ≤ ${budget}，先减去固定查询时间${h}`,`留给未命中的期望代价至多9ns`,`m≤9/${p}，换算百分比为${9/p*100}%`],["这里求的是概率上限，不是代入原未命中率。"])}
 ],
 "hardware.hierarchy-blocks":[
  (b,e,n)=>{const offset=b/2;return challenge(`每个缓存块${b}B，每元素${e}B；数组第一字节位于缓存块内偏移${offset}B。顺序读取${n}个元素，无其他访存。至少触及多少个不同缓存块？`,Math.ceil((offset+n*e)/b),[`元素覆盖字节数=${n}×${e}=${n*e}`,`由于起点不对齐，必须把偏移${offset}B计入覆盖范围`,`缓存块数=ceil((${offset}+${n*e})/${b})=${Math.ceil((offset+n*e)/b)}`],["不能直接用对齐数组的公式忽略首块偏移。"])},
  (b,e,n)=>challenge(`块${b}B，元素${e}B，数组起点对齐。只读取索引0、2、4……的前${n}个元素，每个读取完整元素且间距不大于一块。至少访问多少不同块？`,Math.floor(((n-1)*2*e)/b)+1,[`最后一次读取的起始偏移=(${n}-1)×2×${e}=${(n-1)*2*e}B`,`索引0所在的首块编号0，步长不跨过整块`,`末元素所在块编号floor(${(n-1)*2*e}/${b})，含首块共${Math.floor(((n-1)*2*e)/b)+1}块`],["读取次数不等于连续元素数量；要考虑内存步长。"]),
  (b,e,n)=>challenge(`块${b}B，元素原为${e}B，改为每条记录含两个这样的字段，共${2*e}B且无额外填充。起点对齐，顺序扫描${n}条完整记录。至少触及多少块？`,Math.ceil(n*2*e/b),[`每条完整记录宽度=${e}×2=${2*e}B`,`覆盖${n}×${2*e}=${n*2*e}B`,`向上取整除以块大小=${Math.ceil(n*2*e/b)}个块`],["记录宽度变了，不能仍按单字段大小计算。"]),
  (b,e,n)=>challenge(`块${b}B，有两个互不重叠且位于不同缓存块的数组，均起点对齐，每元素${e}B。各顺序扫描${n}个元素，无重用。两组总共至少访问多少不同块？`,2*Math.ceil(n*e/b),[`每组覆盖${n*e}B`,`单组缓存块=${Math.ceil(n*e/b)}，分别向上取整`,`独立数组不能共享尾块，总数=${2*Math.ceil(n*e/b)}`],["对两组分别取整，不能把不相邻的末尾空余空间合并。"])
 ],
 "hardware.execution-cpu":[
  (n,c,f)=>challenge(`程序执行${n}百万条指令，CPI=${c}，频率${f}GHz。CPU计算外还要串行等待I/O 40ms，两部分不重叠。端到端耗时多少ms？`,n*c/f+40,[`CPU耗时=${n}×${c}/${f}=${n*c/f}ms`,`I/O是独立的非重叠阶段`,`总耗时=${n*c/f}+40=${n*c/f+40}ms`],["CPU耗时不是整个程序的端到端延迟。"]),
  (n,c,f)=>challenge(`原程序${n}百万条指令，CPI=${c}，频率${f}GHz。新算法减少20%指令，但CPI相对增加25%，频率不变。新CPU耗时多少ms？`,n*c/f,[`指令数变为0.8×${n}=${.8*n}百万条`,`新CPI=1.25×${c}=${1.25*c}`,`相乘0.8×1.25=1，故新CPU耗时=${n*c/f}ms`],["指令减少不代表一定变快，要同时考虑CPI。"]),
  (n,c,f)=>challenge(`程序${n}百万条指令，60%的指令平均CPI=${c}，其余40%平均CPI=${c+1}，频率${f}GHz，且无其他等待。CPU耗时多少ms？`,n*(c+.4)/f,[`按指令比例加权CPI：0.6×${c}+0.4×${c+1}=${c+.4}`,`总周期数=${n}百万×${c+.4}`,`换算为毫秒=${n*(c+.4)/f}ms`],["不同阶段的CPI需加权，不能简单求算术平均。"]),
  (n,c,f)=>{const cap=n*c/f*.8;return challenge(`程序${n}百万条指令、CPI=${c}，原频率${f}GHz。要求CPU耗时至多原来的80%，且不改指令数与CPI，最低需要多少GHz？`,f/.8,[`原耗时=${n*c/f}ms，目标不超过${cap}ms`,`f新≥N×CPI/目标耗时`,`最低频率=${f}/0.8=${f/.8}GHz`],["减少20%时间意味着频率需除以0.8，而不是乘1.2。"])}
 ],
 "hardware.execution-portion":[
  (t,p,k)=>challenge(`任务原耗时${t}ms，CPU计算${p}ms，其余为不可重叠等待；CPU计算提速${k}倍后，等待因资源争用增加25%。新总耗时多少ms？`,(t-p)*1.25+p/k,[`原等待=${t-p}ms，增至${(t-p)*1.25}ms`,`新计算耗时=${p}/${k}=${p/k}ms`,`串行合计=${(t-p)*1.25+p/k}ms`],["加速计算部分时，不能把等待部分一起除以加速倍数。"]),
  (t,p,k)=>challenge(`任务原耗时${t}ms，计算${p}ms、其他阶段${t-p}ms。计算提速${k}倍，但其他阶段也有独立优化，耗时减半。新总耗时多少ms？`,(t-p)/2+p/k,[`等待阶段变为${(t-p)/2}ms`,`计算阶段变为${p/k}ms`,`两段相加=${(t-p)/2+p/k}ms`],["两段分别采用各自加速比。"]),
  (t,p,k)=>challenge(`任务原耗时${t}ms，其中计算${p}ms，其他部分不能加速且无重叠。如果计算速度理论上无限快，总耗时的极限下界为多少ms？`,t-p,[`总耗时必须分别计算两部分`,`计算耗时的极限趋近于0ms`,`剩余不可优化部分=${t}-${p}=${t-p}ms`],["这是理论极限，不是实际承诺零延迟。"]),
  (t,p,k)=>{const budget=t-p+p/k;return challenge(`任务原耗时${t}ms，计算${p}ms；其他部分${t-p}ms不可优化。要求总耗时至多${budget}ms，CPU计算部分至少应提速多少倍？`,k,[`先从目标总耗时减去固定阶段${t-p}ms，计算阶段预算=${budget-(t-p)}ms`,`所需加速倍数≥原计算耗时/新计算预算`,`最低倍数=${p}/${budget-(t-p)}=${k}`],["这是反求局部加速比，不是用目标直接除原总耗时。"])}
 ],
 "binary.signed-sign":[
  (bits,x)=>{const v=x-2**bits,n=bits+4,encoded=2**n+v;return challenge(`原${bits}位补码的比特按无符号解释为${x}。复制符号位扩展到${n}位，再把新比特串按无符号解释，得多少？`,encoded,[`原有符号值=${x}-2^${bits}=${v}`,`符号扩展不改变数学值，目标位宽为${n}`,`负数的目标无符号编码=2^${n}+${v}=${encoded}`],["扩展负数必须复制符号位，不能高位补零。"])},
  (bits,x)=>challenge(`把原${bits}位补码比特模式（按无符号解码为${x}）高位补4个0，作为${bits+4}位补码解释。所得数学值是多少？`,x,[`补零后最高位为0`,`所有非符号有效位的权重保持不变`,`新的有符号值等于原无符号编码${x}`],["这是零扩展，不是保持负值的符号扩展。"]),
  (bits,x)=>{const r=x%256,v=r>=128?r-256:r;return challenge(`把${bits}位比特（原无符号编码${x}）截掉高位，只保留低8位，并按8位补码解释。数学值多少？`,v,[`低8位按模256保留，编码=${r}`,`8位符号位取决于${r}是否≥128`,`补码解释得到${v}`],["缩位可能改变数学值，不能直接沿用原符号。"])},
  (bits,x)=>{const v=x-2**bits;return challenge(`原${bits}位补码比特的无符号编码为${x}。先符号扩展到${bits+1}位，再在新位宽取数学相反数，结果是多少？`,-v,[`先解释为有符号值：${x}-2^${bits}=${v}`,`扩展位宽保证原负值及其相反数可表示`,`相反数为${-v}`],["必须先扩展再求反，避免最小负数不能在原位宽求相反数。"])}
 ],
 "binary.signed-encode":[
  (bits,x)=>challenge(`用${bits}位补码保存−${x}。现将它符号扩展到${bits+4}位，按无符号读取扩展后的比特模式，得到多少？`,2**(bits+4)-x,[`负数的数学值仍为−${x}`,`目标模数是2^${bits+4}，而不是原位宽模数`,`新编码=2^${bits+4}−${x}=${2**(bits+4)-x}`],["位宽增加后负数的无符号编码也会变化。"]),
  (bits,x)=>challenge(`一个${bits}位寄存器先保存−${x}的补码，然后执行一次加1，仍保留${bits}位。最后按无符号读出编码是多少？`,2**bits-x+1,[`初始编码=2^${bits}−${x}=${2**bits-x}`,`加1后数学值=−${x}+1`,`该结果仍为负数，故编码=${2**bits-x+1}`],["不是把负数的绝对值直接加1；操作的是已有负数编码。"]),
  (bits,x)=>challenge(`用${bits}位补码表示−${x}。假设硬件进行一次算术右移，最高位复制原符号位，最低位被丢弃。按有符号数解释移位结果是多少？`,Math.floor(-x/2),[`算术右移一位复制负数的1符号位`,`其数学效果为向负无穷取整的除2`,`floor(−${x}/2)=${Math.floor(-x/2)}`],["算术右移负奇数与C整数除法向零截断不总相同。"]),
  (bits,x)=>{const y=Math.floor(x/2),v=-x+y;return challenge(`在${bits}位有符号寄存器中用补码保存−${x}，加上正整数${y}，结果在有符号表示范围内。按无符号读出结果比特编码多少？`,2**bits+v,[`先算有符号数学结果−${x}+${y}=${v}`,`结果仍为负数且可表示`,`补码的无符号编码=2^${bits}+${v}=${2**bits+v}`],["不能用绝对值直接作为编码。"])}
 ],
 "binary.signed-wrap":[
  (bits,a,b)=>challenge(`原${bits}位无符号加法${a}+${b}改为饱和加法：超过可表示最大值就钳制为最大值，不再回绕。结果多少？`,Math.min(a+b,2**bits-1),[`真实和=${a+b}`,`最大值=2^${bits}−1=${2**bits-1}`,`饱和结果=${Math.min(a+b,2**bits-1)}`],["饱和与保留低位的模运算不同。"]),
  (bits,a,b)=>{const m=2**bits,r=(b-a+m)%m;return challenge(`同一${bits}位无符号寄存器改做${b}−${a}，负结果按模2^${bits}回绕。保留的值多少？`,r,[`数学差=${b-a}`,`模数为${m}`,`结果须在0到${m-1}之间，模运算得${r}`],["减法借位后不是直接保留负数。"])},
  (bits,a,b)=>{const m=2**bits,r=(a+b+1)%m;return challenge(`一个${bits}位无符号加法单元把低位进位1作为额外输入，计算${a}+${b}+1，保留低${bits}位。结果多少？`,r,[`含进位的真实和=${a+b+1}`,`丢弃超过${bits}位的高位`,`按模${m}计算得到${r}`],["进位输入必须算在和里；不要只有两个操作数。"])},
  (bits,a,b)=>{const m=2**bits,r=(a+b)%m,v=r>=m/2?r-m:r;return challenge(`用${bits}位硬件无符号加法得到${a}+${b}的低位模式，再对该模式作同位宽补码解释。最后数学值是多少？`,v,[`先计算低位编码(${a}+${b}) mod ${m}=${r}`,`检查最高位对应的阈值2^${bits-1}=${m/2}`,`补码解释数学值为${v}`],["先保留低位，再决定补码解释；不要把原两个无符号输入直接当有符号加法。"])}
 ],
 "binary.encoding-utf8":[
  (a,b,c)=>{const r=a+3*b+4*c+2+4;return challenge(`原始记录含${a}个ASCII字符、${b}个3B字符、${c}个4B字符。改用2B的CRLF结尾，并在每条记录前加入4B长度头。不含BOM，完整记录多少字节？`,r,[`文本有效载荷=${a}+3×${b}+4×${c}=${a+3*b+4*c}B`,`每条追加CRLF 2B、长度头4B`,`总长=${r}B`],["记录协议头与有效载荷都计入存储预算。"])},
  (a,b,c)=>{const row=a+3*b+4*c+1,r=5*row+3;return challenge(`文件保存5行相同结构的UTF-8记录，每行${a}个ASCII、${b}个3B字符、${c}个4B字符及1B LF。文件开头只放一次3B BOM。文件总字节数？`,r,[`每行=${row}B`,`5行数据=${5*row}B`,`BOM不重复，文件总长度=${r}B`],["BOM仅一次，不应逐行乘以行数。"])},
  (a,b,c)=>{const budget=a+3*b+1+4*(c-1)+2;return challenge(`一行必须先容纳${a}个ASCII、${b}个3B字符和1B LF，记录总上限${budget}B。其余位置最多追加多少个完整的4B UTF-8字符？不得截断字符。`,c-1,[`必需字段占${a+3*b+1}B`,`剩余空间=${budget-(a+3*b+1)}B`,`完整4B字符数=floor(剩余/4)=${c-1}`],["剩2B不能保存半个4B字符。"])},
  (a,b,c)=>{const n=a+3*b+4*c+1+2,r=8*Math.ceil(n/8);return challenge(`记录含${a}个ASCII、${b}个3B、${c}个4B字符、1B LF和2B记录头。存储格式要求每条记录末尾填充到8B整倍数。实际占用多少字节？`,r,[`未填充长度=${n}B`,`需要向上取整到最近的8字节边界`,`物理记录占用=8×ceil(${n}/8)=${r}B`],["存储占用不等于UTF-8原始文本长度。"])}
 ],
 "binary.encoding-little":[
  (lo,hi)=>challenge(`收到两个字节，低地址为${lo}、高地址为${hi}。协议明确要求16位无符号数按大端解释，而非本机小端。十进制值多少？`,lo*256+hi,[`大端先读取高有效字节，低地址对应权重256`,`另一字节权重1`,`值=${lo}×256+${hi}=${lo*256+hi}`],["字段协议规定的字节序比本机字节序优先。"]),
  (lo,hi)=>{const h=hi|128,r=lo+256*h;return challenge(`两个字节按小端保存16位补码：低地址${lo}，高地址${h}（最高位为1）。数学值多少？`,r-65536,[`先还原无符号比特值=${lo}+256×${h}=${r}`,`最高位为1说明16位补码是负数`,`有符号值=${r}−65536=${r-65536}`],["字节序还原与有符号解释是两个步骤。"])},
  (lo,hi)=>challenge(`一个16位无符号字段按小端存储，前后两字节${lo}、${hi}。将其正确转成网络大端后，若发送端优先读出第一个字节，十进制应为多少？`,hi,[`先识别小端低地址${lo}是低有效字节`,`网络大端要求高有效字节先发送`,`转换后第一个字节为${hi}`],["字节序转换是字段序列调整，不是给数值做乘法。"]),
  (lo,hi)=>challenge(`协议把原16位字段扩展为32位无符号小端字段，低到高4个字节依次${lo}、${hi}、1、0。该32位整数为多少？`,lo+hi*256+65536,[`第0字节贡献${lo}`,`第1字节贡献${hi}×256`,`第2字节贡献65536，第3字节为0，总数=${lo+hi*256+65536}`],["不要把第三字节也乘256；权重随字节序号递增。"])
 ],
 "coding.expressions-quotient":[
  (a,b)=>{const q=Math.trunc(a/b),r=a%b;return challenge(`C99中一个int除数为${b}，商${q}，余数${r}。按整除恒等式逆求原被除数是多少？`,q*b+r,[`使用恒等式a=(a/b)×b+a%b`,`先算商乘除数=${q*b}`,`加回余数${r}，得到${q*b+r}`],["余数有符号，不能一律取绝对值。"])},
  (a,b)=>{const v=a+b*2;return challenge(`C99中将被除数${a}改为${a}+2×(${b})，除数仍为${b}，新表达式的余数是多少？`,v%b,[`新被除数=${v}`,`整数商向零截断为${Math.trunc(v/b)}`,`余数=${v}−(${Math.trunc(v/b)}×${b})=${v%b}`],["在改变符号的情况下也要重新依据C的截断规则。"])},
  (a,b)=>{const v=(a%b+b)%b;return challenge(`C99中计算${a}%${b}后希望映射为循环数组的非负索引0…${b-1}，按(r+b)%b规范化，结果是多少？`,v,[`C余数r=${a%b}`,`加模数后的数为${a%b+b}`,`再模${b}得到合法的非负索引${v}`],["负余数不能直接当数组索引。"])},
  (a,b)=>challenge(`有${a}条记录，每批最多${b}条，最后一批允许不满。需要多少个实际批次？`,Math.ceil(a/b),[`先算完整批次数=${Math.floor(a/b)}`,`剩余${a%b}条`,`剩余非零时再安排一批，总计${Math.ceil(a/b)}`],["容量分组求上取整，不是C整数商向下取整。"])
 ],
 "coding.expressions-mixed":[
  (a,b,c)=>challenge(`C代码int x=${a}, y=${b}; double z=(double)x/y+${c}.0; 结果是多少？`,a/b+c,[`(double)x先把被除数提升为实数`,`实数除法=${a/b}，不丢小数`,`再加${c}.0=${a/b+c}`],["转换必须发生在除法之前。"]),
  (a,b,c)=>{const v=(a/b+c)-(Math.trunc(a/b)+c);return challenge(`计算两个C表达式：(double)x/y+${c}.0 与 (double)(x/y)+${c}.0，其中x=${a},y=${b}。前者比后者大多少？`,v,[`前者=${a/b+c}`,`后者先整数除法再提升，得${Math.trunc(a/b)+c}`,`差值=${v}`],["两个写法的差发生在除法阶段，不是后续相加。"])},
  (a,b,c)=>{const v=Math.trunc(a*c/b);return challenge(`C整数x=${a}, y=${b}。业务要求先将总量乘${c}再分组，表达式为 (x*${c})/y，结果多少？`,v,[`先按括号做乘法：${a}×${c}=${a*c}`,`以${b}为除数，整数结果向零截断`,`所得完整组数${v}`],["不能先整数除再乘，否则会提前丢掉余数。"])},
  (a,b,c)=>challenge(`C代码 int x=${a}, y=${b}; double z=(x+y)/${c}.0; 问z的数值。`,(a+b)/c,[`先算整数括号和=${a+b}`,`除数${c}.0是double，进行实数除法`,`结果=${(a+b)/c}`],["外层除数为实数，整数分子不意味着结果截断。"])
 ],
 "coding.expressions-precedence":[
  (a,b,c,d)=>challenge(`表达式${a}+${b}*(${c}-${d})，括号内为一个有符号偏差，结果多少？`,a+b*(c-d),[`括号偏差=${c-d}`,`乘法项=${b*(c-d)}`,`最终=${a+b*(c-d)}`],["负偏差不能直接当绝对值。"]),
  (a,b,c,d)=>challenge(`改为表达式(${a}+${b})*${c}-${d}，先合并两个来源再放大，结果多少？`,(a+b)*c-d,[`合并来源=${a+b}`,`放大后的值=${(a+b)*c}`,`扣除${d}，结果=${(a+b)*c-d}`],["括号改变了原加法与乘法的顺序。"]),
  (a,b,c,d)=>{const n=a+b*c;return challenge(`C中表达式(${a}+${b}*${c})/${d}由int计算，假设均未溢出，结果多少？`,Math.trunc(n/d),[`先乘：${b}×${c}=${b*c}`,`括号和=${n}`,`最后整数除以${d}得到${Math.trunc(n/d)}`],["分母不能先分别同每个加数整除。"])},
  (a,b,c,d)=>challenge(`表达式(${a}+${b})*(${c}-${d})，允许负值且不溢出，结果多少？`,(a+b)*(c-d),[`首括号=${a+b}`,`次括号=${c-d}`,`乘积=${(a+b)*(c-d)}`],["括号内的减法必须先完成。"])
 ],
 "coding.control-step":[
  (a,b,k)=>{let n=0,seq=[];for(let i=b;i>=a;i-=k){n++;seq.push(i)}return challenge(`把循环改为从${b}倒序，for(int i=${b};i>=${a};i-=${k}) count++;。count初始0，结果多少？`,n,[`方向变为递减${k}`,`访问序列为${seq.join("、")||"空"}`,`共有${n}次`],["倒序循环需要逆向条件和递减更新。"])},
  (a,b,k)=>{let n=0,seq=[];for(let i=a;i<b;i+=k){if(i===a+k)continue;n++;seq.push(i)}return challenge(`循环for(int i=${a};i<${b};i+=${k}){if(i==${a+k}) continue; count++;} count初始0，结果多少？`,n,[`循环变量仍每轮增加${k}`,`continue跳过等于${a+k}的那次累加，其余累加索引${seq.join("、")}`,`count=${n}`],["continue不会结束整个循环。"])},
  (a,b,k)=>{let i=a;while(i<b)i+=k;return challenge(`int i=${a}; while(i<${b}) i+=${k}; 循环退出时i的最终值是多少（不是执行次数）？`,i,[`每轮累加${k}`,`退出要求i≥${b}`,`首次不满足循环条件的i=${i}`],["退出值可能越过边界，不能把上界直接作为结果。"])},
  (a,b,k)=>{let n=0;for(let i=a;i<=b;i+=k)n++;return challenge(`上边界改为包含：for(int i=${a};i<=${b};i+=${k}) count++; count初始0，结果多少？`,n,[`开始i=${a}，终止条件允许等于${b}`,`端点等于时仍执行一次`,`共执行${n}轮`],["特别检查初值等于边界的情况。"])}
 ],
 "coding.control-sum":[
  (a,b,k)=>{let v=0,l=[];for(let i=a;i<=b;i+=k)if(i>=0){v+=i;l.push(i)}return challenge(`for(int i=${a};i<=${b};i+=${k}){if(i>=0)s+=i;} s初始0，只累加非负项，结果多少？`,v,[`判断循环条件和非负条件`,`满足两者的项是${l.join("、")}`,`累加得${v}`],["循环遍历到的负数不属于这次累加集合。"])},
  (a,b,k)=>{let v=0,l=[];for(let i=a;i<=b;i+=k){if(i>=a+2*k)break;v+=i;l.push(i)}return challenge(`int s=0; for(int i=${a};i<=${b};i+=${k}){if(i>=${a+2*k})break;s+=i;} 输出s？`,v,[`break发生在累加前`,`仅以下项进入求和：${l.join("、")}`,`s=${v}`],["触发break的元素本身没有加进去。"])},
  (a,b,k)=>{let v=0,j=0,l=[];for(let i=a;i<=b;i+=k,j++){v+=(j%2?-i:i);l.push((j%2?"−":"+")+i)}return challenge(`s=0,j=0，依次遍历i=${a}, i<=${b}, i+=${k}，每轮若j为偶数则s+=i，否则s-=i，随后j++。最终s多少？`,v,[`符号取决于迭代序号j，不是i本身`,`累计表达式：${l.join(" ")}`,`结果=${v}`],["不要把i的奇偶误当j的奇偶。"])},
  (a,b,k)=>{let v=0;for(let i=a;i<b;i+=k)v+=i;return challenge(`int s=0; for(int i=${a};i<${b};i+=${k}) s+=i; 与包含端点的形式不同，最终s多少？`,v,[`严格小于才进入循环`,`当初值等于上界时执行零轮`,`保留初始s或累计得到${v}`],["空循环的累加器保持初值0。"])}
 ],
 "coding.control-nested":[
  (a,b,k)=>challenge(`int n=0; for(int i=0;i<${a};i++)for(int j=0;j<${b};j++){if(j==${k})continue;n++;} n是多少？`,a*(b-1),[`每次外层内循环仍遍历${b}个j`,`continue只跳过j=${k}的累加`,`共${a}×(${b}−1)=${a*(b-1)}`],["continue不退出内层循环。"]),
  (a,b,k)=>challenge(`n=0;外循环i从0到${a-1}，每轮内循环j从0到${b-1}，若j>=${k}则break，否则n++；内循环结束后外层再n++一次。最终多少？`,a*(k+1),[`每轮内层累加${k}次`,`内层之后的外层n++也执行一次`,`每轮${k+1}次，合计${a*(k+1)}`],["内层break不跳过外层剩余语句。"]),
  (a,b,k)=>challenge(`int n=0; for(int i=0;i<${a};i++){if(i==1)break;for(int j=0;j<${b};j++){if(j==${k})break;n++;}} n是多少？`,k,[`i=0执行内层，累计${k}`,`i=1时外层break，后面的内层不执行`,`最终n=${k}`],["这次break位于外层体内，因此退出外层。"]),
  (a,b,k)=>{let n=0,l=[];for(let i=0;i<a;i++){let c=Math.min(i+1,b);n+=c;l.push(c)}return challenge(`int n=0; for(int i=0;i<${a};i++)for(int j=0;j<=i && j<${b};j++)n++; n是多少？`,n,[`每轮j必须同时满足j<=i且j<${b}`,`各轮次数为${l.join("、")}`,`累计得到${n}`],["不能把内层看作固定次数；该次数随外层索引变化。"])}
 ],
 "logic.algebra-table":[
 (n)=>challenge(`有${n}个布尔输入，其中1个固定为真。其余独立变化，需列多少真值表行？`,2**(n-1),[`1个变量固定（1种取值）`,`剩${n-1}个各二选一`,`行数=2^${n-1}=${2**(n-1)}`],["固定变量仍存在，但没有独立变化。"]),
 (n)=>challenge(`共有${n}个布尔变量，但要求前两个总取相同值，其余独立。合法真值表行数？`,2**(n-1),[`前两位只有00或11，共2组`,`其余${n-2}位各2组`,`2×2^${n-2}=${2**(n-1)}`],["有相依约束不能继续按所有变量独立计数。"]),
 (n)=>challenge(`输入改为${n-1}项布尔变量和1项恰有3种状态的枚举，均独立。完整组合有多少？`,3*2**(n-1),[`布尔部分2^${n-1}`,`枚举部分3种`,`乘法原理得${3*2**(n-1)}`],["三态输入不是布尔变量，不能仍乘2。"]),
 (n)=>challenge(`有${n}个独立布尔量，但业务规定全假与全真均非法，其他都合法。合法组合数？`,2**n-2,[`所有组合2^${n}`,`排除两组不同的极端输入`,`合法数=${2**n-2}`],["全真、全假各只对应一行。"])
 ],
 "logic.algebra-or":[
 (n,k)=>challenge(`在${n}个布尔量中指定${k}个始终为假，再将另1个指定变量固定为真；剩余自由。组合数？`,2**(n-k-1),[`固定条件影响${k+1}位`,`余下${n-k-1}位自由`,`组合数=${2**(n-k-1)}`],["固定为真也不再贡献两个状态。"]),
 (n,k)=>challenge(`有${n}个独立布尔量，指定${k}个中至少一个为真，其余不限制。合格组合数？`,(2**k-1)*2**(n-k),[`指定组总数2^${k}`,`排除全假一组，剩${2**k-1}组`,`与其他位组合得${(2**k-1)*2**(n-k)}`],["至少一真不等于恰好一真。"]),
 (n,k)=>challenge(`在${n}项条件中，指定的${k}项要求恰好一项为真，其他自由。合法组合数？`,k*2**(n-k),[`从指定组中选唯一真值，有${k}种`,`其余指定项必须假，非指定组独立`,`结果=${k*2**(n-k)}`],["不能把指定组的全部2^k种都视为合法。"]),
 (n,k)=>challenge(`规定${n}个独立布尔量中的${k}个全为假，且剩下的变量至少一真。符合规定多少行？`,2**(n-k)-1,[`先固定指定组`,`剩余自由组共有2^${n-k}种`,`排除剩余全假，得到${2**(n-k)-1}`],["额外业务约束只排除自由组中的一行。"])
 ],
 "logic.algebra-exact":[
 (n,k)=>{const C=(n,k)=>k<0||k>n?0:Array.from({length:k},(_,i)=>i+1).reduce((v,j)=>v*(n-j+1)/j,1),v=Array.from({length:k+1},(_,i)=>C(n,i)).reduce((a,b)=>a+b,0);return challenge(`有${n}项布尔条件，允许至多${k}项真（包含0项）。合法组合数？`,v,[`按真值个数0…${k}拆互斥类别`,`分别用C(${n},i)计数`,`相加得到${v}`],["至多包含多种数量，不能只算恰好k项。"])},
 (n,k)=>{const v=Array.from({length:k-1},(_,i)=>i+1).reduce((x,j)=>x*(n-j)/j,1);return challenge(`有${n}项条件，恰好${k}项真，并且其中一个指定条件必须为真。组合数？`,v,[`先固定指定项为真`,`从余下${n-1}项选择${k-1}项`,`C(${n-1},${k-1})=${v}`],["已经固定的一真不能重复计入自由选择。"])},
 (n,k)=>{const v=Array.from({length:k},(_,i)=>i+1).reduce((x,j)=>x*(n-j)/j,1);return challenge(`共有${n}项条件，恰好${k}项真，但第一项业务要求强制假。组合数？`,v,[`第一项不参与选择`,`其余${n-1}项选${k}项真`,`组合数${v}`],["固定假的项不能出现在真值集合中。"])},
 (n,k)=>{const C=(n,k)=>Array.from({length:k},(_,i)=>i+1).reduce((x,j)=>x*(n-j+1)/j,1),v=C(n,k)-C(n-2,k-2);return challenge(`有${n}项条件恰好${k}项真，但两项指定条件不能同时为真。合格组合多少？`,v,[`忽略约束有C(${n},${k})=${C(n,k)}`,`禁用组合是指定两项同时真，余下选${k-2}项`,`排除后剩${v}`],["排除的是同时为真，不是两个条件都不能为真。"])}
 ],
 "logic.guards-andbits":[
 (a,b)=>challenge(`设备状态掩码为${a}，b=${b}代表必须清除的标志。仅考虑8位，不影响其他标志，a & (~b & 255) 为多少？`,a&(~b&255),[`在8位内取反b，得到保留掩码${~b&255}`,`a与保留掩码逐位相与`,`结果${a&(~b&255)}`],["清位需要取反掩码，不能直接和禁止掩码相与。"]),
 (a,b)=>challenge(`a=${a},b=${b}表示两个权限掩码，先取二者共有权限，再仅保留低4位。结果十进制多少？`,a&b&15,[`共有权限a&b=${a&b}`,`低四位掩码为15`,`再次按位与得${a&b&15}`],["掩码层间约束需要同时满足，按位与而非算术减法。"]),
 (a,b)=>{const v=(a&b).toString(2).replace(/0/g,"").length;return challenge(`a=${a},b=${b}是权限位。问两者同时置1的位有几位（不是掩码本身）？`,v,[`a&b=${a&b}`,`二进制=${(a&b).toString(2)}`,`统计1的个数=${v}`],["掩码数值和集合元素数量是不同度量。"])},
 (a,b)=>challenge(`初始权限a=${a}，候选b=${b}，只允许所有者权限，并且高4位允许、低4位禁止（8位掩码240）。最后权限掩码？`,a&b&240,[`相交权限=${a&b}`,`240的低4位为0`,`再次与240后得到${a&b&240}`],["两重允许约束都必须满足。"])
 ],
 "logic.guards-orbits":[
 (a,b)=>{const v=(a^b).toString(2).replace(/0/g,"").length;return challenge(`两个独立状态掩码a=${a}、b=${b}。变更审计只关注仅一边为1的位，共几位？`,v,[`异或掩码只保留差异：a XOR b=${a^b}`,`二进制=${(a^b).toString(2)}`,`统计1得到${v}`],["或运算会把同时为1的公共部分也包括进去。"])},
 (a,b)=>challenge(`合并状态a=${a},b=${b}，协议要求最低位必须清零后输出。结果为多少？`,(a|b)&254,[`合并用按位或得${a|b}`,`8位保留掩码254只清除最低位`,`输出${(a|b)&254}`],["先合并再套用保留位限制。"]),
 (a,b)=>{const v=(a|b).toString(2).replace(/0/g,"").length;return challenge(`a=${a}、b=${b}各位表示独立功能标志，至少一个启用的不同标志共有多少个？`,v,[`先求并集掩码a|b=${a|b}`,`公共标志在并集中只占一位`,`数出1的个数=${v}`],["题目问不同标志数量，不是掩码十进制数。"])},
 (a,b)=>challenge(`合并掩码a=${a},b=${b}的启用状态后，另有固定保留位32必须始终置1。最后掩码值多少？`,a|b|32,[`合并两组标志得${a|b}`,`保留位32规定必须为1`,`按位或设置该位，结果${a|b|32}`],["设置标志用按位或，不应用加法以避免重复进位。"])
 ],
 "logic.testing-missingrows":[
 (n,t)=>{const v=2**(n-1)-Math.floor(t/2);return challenge(`对${n}个布尔量，仅测试一个指定输入固定为真的场景。已经覆盖${Math.floor(t/2)}个不同合法组合。仍缺多少组合？`,v,[`有一个变量固定，组合总数2^${n-1}`,`已覆盖${Math.floor(t/2)}个不同组合`,`还缺${v}`],["这里的覆盖范围不是完整的原真值表。"])},
 (n,t)=>{const duplicates=10,v=2**n-(t-duplicates);return challenge(`有${n}个独立布尔变量，执行${t}次测试，其中恰好10次是重复此前已经覆盖的组合。剩余未覆盖组合数？`,v,[`全组合数=${2**n}`,`不同覆盖数=${t}−10=${t-10}`,`剩余=${v}`],["执行次数不等于覆盖的不同组合数。"])},
 (n,t)=>challenge(`在原${n}个布尔量基础上新增1个独立变量；旧的${t}组覆盖只在新变量为假时执行过。扩展后还有多少未覆盖组合？`,2**(n+1)-t,[`新增变量使总组合数翻倍为${2**(n+1)}`,`不能假定新变量为真的新组合已执行，已覆盖仍${t}`,`剩余=${2**(n+1)-t}`],["新增输入维度后原测试不自动覆盖全部新条件。"]),
 (n,t)=>challenge(`有${n}个布尔变量，其中全假、全真两种组合被业务规则禁止。已覆盖${t}组不同合法组合，仍缺多少合法组合？`,2**n-2-t,[`先计算全真值表2^${n}=${2**n}`,`排除2组非法极端输入`,`合法未覆盖=${2**n-2-t}`],["计算合法覆盖范围要先排除明确不可行组合。"])
 ],
 "logic.testing-andcoverage":[
 (n)=>challenge(`对${n}个输入全与的表达式，前两个固定为真，剩余变量独立。使判定为假的组合有多少个？`,2**(n-2)-1,[`自由变量有${n-2}个`,`所有自由变量全真时才成功，共1组`,`假组合数=2^${n-2}−1=${2**(n-2)-1}`],["不能在固定为真的两个输入上重复计数。"]),
 (n)=>challenge(`表达式为(前两个变量的或)与其余${n-2}个变量的全与。所有${n}个变量独立。使整个表达式为真的组合有多少？`,3,[`前两位的或为真有01、10、11三组`,`其余变量必须全部为真，只有1组`,`最终3×1=3组`],["前两位的或不要求两者同时为真。"]),
 (n)=>challenge(`原来${n}个变量全与，设计变更后最后一个仅记录不参与条件。共有${n}个变量的组合中判定为真的有多少组？`,2,[`真正参与判定的${n-1}个变量必须全真`,`最后变量自由取0或1`,`真组合共2组`],["不参与判定的输入仍可有不同测试组合。"]),
 (n)=>challenge(`对${n}个变量全与的表达式，测试场景固定首变量为假，其余独立。使判定为假的组合数？`,2**(n-1),[`首变量假已决定全与为假`,`其余${n-1}位各两种变化`,`所有自由组合均是假，共${2**(n-1)}`],["短路意味着后续无需改变表达式结果，但输入组合仍不同。"])
 ],
 "arrays.layout-addr":[
 (base,s,i)=>challenge(`原数组首地址${base}，每元素${s}B。建立从原下标2开始的子视图，子视图下标${i}合法。对应首地址多少？`,base+(i+2)*s,[`子视图原点偏移2个元素`,`原下标为${i}+2=${i+2}`,`地址=${base}+(${i+2})×${s}=${base+(i+2)*s}`],["子视图下标不是原数组下标。"]),
 (base,s,i)=>challenge(`数组起点${base}，每元素${s}B，现有${i+1}个元素。最后一个有效元素的最后一字节地址是多少？`,base+(i+1)*s-1,[`数组有效长度为${i+1}×${s}B`,`排他末地址=${base+(i+1)*s}`,`最后有效字节=排他末地址−1=${base+(i+1)*s-1}`],["元素首地址与最后一字节不是同一位置。"]),
 (base,s,i)=>challenge(`连续记录起点${base}，每条有效内容${s}B，协议又规定每条尾部保留2B校验字段。下标${i}记录的首地址多少？`,base+i*(s+2),[`每条完整记录步长=${s+2}B`,`经过${i}条完整记录`,`首地址=${base+i*(s+2)}`],["地址计算应使用实际记录跨度，不只是有效载荷。"]),
 (base,s,i)=>challenge(`原数组首地址为${base}、元素${s}B。指针移动到原下标1作为新起点。现在目标元素地址为${base+i*s}，其相对新起点的下标是多少？`,i-1,[`新起点=${base+s}`,`目标与起点距离=${base+i*s-(base+s)}B`,`除以步长${s}得${i-1}`],["反求下标必须减去实际起点。"])
 ],
 "arrays.layout-matrix":[
 (r,c,i,j,s)=>challenge(`矩阵${r}×${c}改用列主序连续存储，每元素${s}B。元素[${i}][${j}]相对起点偏移多少字节？`,(j*r+i)*s,[`每列完整长度=${r}个元素`,`先跨${j}列，再在本列走${i}项`,`偏移=(${j}×${r}+${i})×${s}=${(j*r+i)*s}`],["列主序的主跨度为行数，而非列数。"]),
 (r,c,i,j,s)=>challenge(`矩阵${r}×${c}行主序、每元素${s}B。为对齐，每行有效元素后额外留2个元素宽度的填充。[${i}][${j}]字节偏移多少？`,(i*(c+2)+j)*s,[`实际每行跨度为${c+2}个元素宽度`,`跨行时填充也占空间，本行仍走${j}个元素`,`偏移=${(i*(c+2)+j)*s}`],["物理行跨度不一定等于逻辑列数。"]),
 (r,c,i,j,s)=>challenge(`原${r}×${c}行主序矩阵，每元素${s}B。以原位置[1][1]为子视图起点，依然保留原行跨度。原目标[${i}][${j}]相对新起点多少字节？`,((i-1)*c+j-1)*s,[`两位置原始元素偏移分别=${i*c+j}、${c+1}`,`相减得到${(i-1)*c+j-1}个元素`,`乘${s}得${((i-1)*c+j-1)*s}B`],["子矩阵起点改变不代表原物理行跨度改变。"]),
 (r,c,i,j,s)=>challenge(`矩阵${r}×${c}行主序连续存储，每元素${s}B。元素[${i}][${j}]最后一字节相对矩阵起点的偏移是多少？`,(i*c+j)*s+s-1,[`元素首字节偏移=${(i*c+j)*s}`,`元素占用${s}字节，最后一字节为首地址加${s-1}`,`偏移=${(i*c+j)*s+s-1}B`],["最后字节是首址加长度减1。"])
 ],
 "arrays.layout-rowstride":[
 (r,c,s)=>{const stride=16*Math.ceil(c*s/16);return challenge(`数组${r}行${c}列，每元素${s}B，内存要求每行长度补齐到16B倍数。相邻两行首地址差多少？`,stride,[`每行有效字节=${c*s}`,`按16字节向上补齐`,`物理行跨度=${stride}B`],["对齐填充会增大实际步长。"])},
 (r,c,s)=>challenge(`数组每行${c}个元素、元素${s}B；每行数据前有独立8B元信息。两相邻行的数据起始址之差是多少？`,c*s+8,[`每行有效字节=${c*s}`,`每行前附加8B信息`,`相邻数据首址间跨度=${c*s+8}B`],["两行头部虽不属于数据，也占用地址空间。"]),
 (r,c,s)=>challenge(`矩阵${r}×${c}改为列主序连续存储，每元素${s}字节。从a[0][0]到a[1][0]的地址差多少？`,s,[`同一列内的元素连续`,`相邻两行、列号相同，相差一个元素`,`地址差为${s}B`],["列主序中跨一行不再跨越整行。"]),
 (r,c,s)=>challenge(`表格${r}行${c}列，每元素${s}B，行与行之间固定留16B间隙。最后一行首地址相对第一行的偏移多少？`,(r-1)*(c*s+16),[`两行首址距离=${c*s}+16=${c*s+16}B`,`第一行到最后一行跨${r-1}次`,`总偏移=${(r-1)*(c*s+16)}B`],["跨越次数是行数减一。"])
 ],
 "arrays.algorithms-search":[
 (n,k,skip)=>challenge(`数组有${n}个元素，目标第一次在第${k}个。改为仅搜索第${skip+1}至第${k-1}项，搜索到范围结束就停止。比较次数？`,k-1-skip,[`首次命中位于新搜索范围外`,`需检查范围内全部元素`,`次数=${k-1}−${skip}=${k-1-skip}`],["目标存在于原数组不代表存在于当前搜索范围。"]),
 (n,k,skip)=>challenge(`数组有${n}项，目标最后一次出现于第${k}项。从末尾反向搜索，首次命中即停。比较次数？`,n-k+1,[`检查顺序为第${n}项递减至第${k}项`,`包含命中项`,`比较次数=${n-k+1}`],["反向搜索要依据最后出现位置。"]),
 (n,k,skip)=>challenge(`无序数组共${n}项。仅搜索第${skip+1}项到末尾。若不保证目标存在，最坏情况下等值比较多少次？`,n-skip,[`搜索范围共有${n-skip}项`,`若不存在目标必须检查全部`,`最坏比较${n-skip}次`],["最坏情况不能用已知首次出现位置估计。"]),
 (n,k,skip)=>challenge(`数组共${n}项，目标第一次出现于第${k}项；本次从第${skip+1}项开始，要求找出范围内全部目标位置而非首次命中。等值比较次数多少？`,n-skip,[`起点后范围有${n-skip}项`,`即便第${k}项命中也不能提前退出`,`仍需比较${n-skip}次`],["查找全部匹配与首次命中早停不同。"])
 ],
 "arrays.algorithms-insert":[
 (n,i)=>challenge(`当前有效元素${n}个，容量至少还空2个位置。在下标${i}连续插入两项。将尾段一次向右移动两格，再写入新项；总共进行多少次元素写入（每次移动记一次写入）？`,n-i+2,[`尾段有${n-i}个原元素，各写入一次`,`另写入2个新项`,`总写入=${n-i+2}`],["移动距离2格并不要求逐格复制；题目说明一次移动。"]),
 (n,i)=>challenge(`数组有效长度${n}，留有至少一个空位。改为在最前面插入一项并保持顺序，需要移动多少个原元素？`,n,[`插入位置为下标0`,`所有原元素顺延一个位置`,`移动数=${n}`],["最前面插入要移动所有有效元素，而非整个容量。"]),
 (n,i)=>challenge(`数组有效长度${n}，改为删除下标${i}的有效元素，并保持其余顺序（0≤i<n）。需将多少个后续元素左移？`,n-i-1,[`下标i被删除，不需移动它`,`后续从i+1至n−1`,`共${n-i-1}个`],["删除位本身不计为被搬移元素。"]),
 (n,i)=>challenge(`数组有效长度${n}，一次删除从下标${i}开始的连续2项。保持剩余顺序，尾部原元素各一次左移，共需移动几个？`,n-i-2,[`删除区间为i到i+1`,`需移动的尾段从i+2开始`,`元素数=${n-i-2}`],["一次删除两个元素后，尾部移动距离改变，计数仍为尾部元素数。"])
 ],
 "arrays.algorithms-pair":[
 (n)=>{const a=Math.floor(n/2),b=n-a;return challenge(`长度${n}的数组分成${a}项和${b}项两组，只比较组内不同下标的无序对，不跨组。共比较多少对？`,a*(a-1)/2+b*(b-1)/2,[`第一组对数C(${a},2)`,`第二组对数C(${b},2)`,`相加得${a*(a-1)/2+b*(b-1)/2}`],["分组限制排除了跨组组合。"])},
 (n)=>challenge(`长度${n}的数组改为对每个不同下标的有序对(i,j)都比较，要求i≠j。总比较次数多少？`,n*(n-1),[`首个下标有${n}种`,`第二个不能相同，有${n-1}种`,`乘积=${n*(n-1)}`],["有序对(a,b)和(b,a)都保留，不除2。"]),
 (n)=>challenge(`长度${n}中有一项被标为无效，任何包含它的配对都不比较。对其余不同下标的无序对比较一次，总次数？`,(n-1)*(n-2)/2,[`有效下标还有${n-1}个`,`任取两个不同的有效下标`,`比较数=${(n-1)*(n-2)/2}`],["先过滤实际有效元素，再做组合计数。"]),
 (n)=>{const a=Math.floor(n/2),b=n-a;return challenge(`将${n}个元素分为互斥两组${a}和${b}项，只比较跨组配对，每个跨组对恰好一次。多少次？`,a*b,[`第一组中选一个有${a}种`,`第二组中选一个有${b}种`,`跨组配对数=${a*b}`],["此时不是从全部数组任取2项。"])}
 ],
 "arrays.bounds-slots":[
 (cap,len,m)=>{const r=Math.min(3,len),v=Math.min(m,cap-len+r);return challenge(`容量${cap}，已用${len}。先删除至多3项（若不足则全部删除），再逐项追加${m}个；满则拒绝，不扩容。成功追加多少项？`,v,[`实际删除${r}项`,`删除后空位=${cap-len+r}`,`成功追加=min(空位,${m})=${v}`],["应先应用删除改变的容量。"])},
 (cap,len,m)=>{const v=Math.min(m,Math.max(0,cap-len-2));return challenge(`数组容量${cap}、已用${len}。为了维护应急操作始终保留2个空位，不扩容。追加${m}项最多成功多少？`,v,[`真实空位=${cap-len}`,`减去应急保留后可用${Math.max(0,cap-len-2)}`,`成功数=${v}`],["不能占用明确保留的应急容量。"])},
 (cap,len,m)=>challenge(`容量${cap}、已用${len}。现已成功扩容10个空位，然后追加${m}项，满则拒绝。追加后剩余空位（包括新增容量）是多少？`,Math.max(0,cap+10-len-m),[`新容量=${cap+10}`,`最多可追加${Math.min(m,cap+10-len)}项`,`剩余=${Math.max(0,cap+10-len-m)}`],["使用扩容后的容量，而非原始容量。"]),
 (cap,len,m)=>challenge(`容量${cap}、已用${len}；保持2个应急空位。批量追加${m}项采用全有或全无策略，不允许部分插入。实际成功数？`,m<=cap-len-2?m:0,[`可提供的普通空位=${Math.max(0,cap-len-2)}`,`检查整批${m}项能否同时放下`,`条件不满足时整批拒绝，成功数=${m<=cap-len-2?m:0}`],["批处理原子规则与逐项追加的结果不同。"])
 ],
 "arrays.bounds-charbuf":[
 (cap,used)=>{const v=Math.max(0,cap-used-1-2);return challenge(`char缓冲区容量${cap}B，已有${used}个单字节字符及NUL。需要先追加2B分隔符并始终保留NUL，其余最多可放多少单字节字符？`,v,[`先保留结尾NUL占1B`,`新增分隔符耗2B`,`剩余有效空间=${v}B`],["分隔符与终止符均占容量。"])},
 (cap,used)=>challenge(`原char缓冲区容量${cap}B，已有${used}个单字节字符及NUL。扩容成功8B后，还能追加多少单字节字符且保持NUL？`,cap+8-used-1,[`新容量=${cap+8}B`,`原内容占${used}B，结尾仍要保留1B`,`可追加=${cap+8-used-1}个`],["扩容不是重复扣除原有NUL。"]),
 (cap,used)=>{const v=Math.floor((cap-used-1)/3);return challenge(`char缓冲区容量${cap}B，已有${used}个单字节字符及NUL。现仅可追加恰占3B的完整UTF-8字符，最多追加几个？`,v,[`剩余有效空间=${cap-used-1}B`,`每个完整新字符需3B`,`向下取整为${v}个`],["字符数不是字节数，不能写入半个UTF-8字符。"])},
 (cap,used)=>challenge(`容量${cap}B，已有${used}个单字节字符及NUL。从剩余空间中必须额外为2B分隔符和1B换行留位，最终保留NUL。最多再放几个内容字符？`,Math.max(0,cap-used-4),[`内容、分隔符、换行、NUL都必须计入`,`预留2+1+1=4B`,`剩余内容容量=${Math.max(0,cap-used-4)}B`],["保留字节不能再次用于内容。"])
 ],
 "functions.scope-value":[
 (a,b,k)=>challenge(`C函数改为int f(int *x){*x+=${b};return (*x)*${k};}。int a=${a}; int r=f(&a); r+a为多少？`,(a+b)*k+a+b,[`传入& a，函数通过指针修改调用者的变量`,`调用后a=${a+b}，r=${(a+b)*k}`,`两者之和=${(a+b)*k+a+b}`],["指针传入的是地址，通过解引用可修改原对象。"]),
 (a,b,k)=>challenge(`int f(int x){x+=${b};return x*${k};}，int a=${a}; int r1=f(a),r2=f(a+${b}); r1+r2为多少？`,(a+b)*k+(a+2*b)*k,[`第一次实参为${a}，返回${(a+b)*k}`,`第二次实参为${a+b}，函数局部再加${b}，返回${(a+2*b)*k}`,`合计=${(a+b)*k+(a+2*b)*k}`],["每次调用局部参数重新初始化，不跨调用保存。"]),
 (a,b,k)=>challenge(`有int f(int x){x+=${b};return x*${k};}，int a=${a}; a=f(a); int r=f(a); 最后r多少？`,((a+b)*k+b)*k,[`第一次调用的返回值被赋给调用者a=${(a+b)*k}`,`第二次的局部参数从新a开始，再加${b}`,`乘${k}返回${((a+b)*k+b)*k}`],["值传递不阻止调用者显式接收返回值。"]),
 (a,b,k)=>challenge(`int f(int x){x+=${b};return x*${k};} int a=${a}; int r=f(a); a+=${b}; r+a多少？`,(a+b)*k+a+b,[`调用返回r=${(a+b)*k}，调用者a仍为${a}`,`随后在调用者中显式增加${b}，a=${a+b}`,`合计=${(a+b)*k+a+b}`],["实参与形参独立，调用之后的赋值也需要追踪。"])
 ],
 "functions.scope-static":[
 (start,inc,n)=>{const v=start+inc*Math.ceil(n/2);return challenge(`两个独立函数f、g各有自己的static int x=${start}，每次调用各自x+=${inc}并返回。按f,g,f,g…交替共${n}次调用，最后一次f调用的返回值多少？`,v,[`两个函数的static对象彼此独立`,`f的调用次数为ceil(${n}/2)=${Math.ceil(n/2)}`,`f最后值=${v}`],["不要把g的调用次数也累计到f内部。"])},
 (start,inc,n)=>challenge(`int f(int reset){static int x=${start};if(reset)x=${start};x+=${inc};return x;} 先进行${n-1}次f(0)，第${n}次调用f(1)。最后返回多少？`,start+inc,[`前面调用虽累计，但最后reset重新赋初始值`,`复位后仍执行本次增量${inc}`,`返回${start+inc}`],["复位发生在本次累加之前。"]),
 (start,inc,n)=>challenge(`函数改为int f(){int x=${start};x+=${inc};return x;} 连续调用${n}次，第${n}次返回多少？`,start+inc,[`去掉static后x是自动局部变量`,`每次进入都重新初始化为${start}`,`本次只累加一次得${start+inc}`],["自动局部变量不能跨调用保留上次值。"]),
 (start,inc,n)=>{const v=n*start+inc*n*(n+1)/2;return challenge(`int f(){static int x=${start};x+=${inc};return x;} 将连续${n}次调用的所有返回值求和，结果是多少？`,v,[`第i次返回${start}+i×(${inc})`,`调用次数从1至${n}`,`前缀和=${n}×${start}+(${inc})×${n}×(${n}+1)/2=${v}`],["所有返回值之和不是最后一次返回值。"])}
 ],
 "functions.contracts-budget":[
 (budget,fee,n)=>{const k=Math.min(n,Math.floor(budget/fee));return challenge(`checkout契约改成允许部分购买：余额${budget}，单价${fee}，请求${n}件，最多可购买多少件？`,k,[`负余额仍然禁止`,`余额最多允许floor(${budget}/${fee})件`,`受需求上限${n}约束，实际${k}件`],["部分购买的新契约不同于原子全有或全无。"])},
 (budget,fee,n)=>{const p=fee*.8,need=p*n;return challenge(`订单原价${fee}元/件，已生效的明确规则为每件打八折，折后价${p}元，余额${budget}，请求${n}件仍要求整单原子扣减。返回余额多少？`,budget>=need?budget-need:budget,[`单件实际价=${fee}×0.8=${p}`,`整单费用=${need}`,`校验整笔余额后返回${budget>=need?budget-need:budget}`],["应该核对生效后的价格而非原价。"])},
 (budget,fee,n)=>{const k=n-2,need=fee*k,v=budget-need>=15?budget-need:budget;return challenge(`余额${budget}，每件${fee}，订单数量调整为${k}，但账户必须在支付后保留至少15元。整单原子验证，返回余额多少？`,v,[`整单费用=${need}`,`拟支付余额=${budget-need}`,`检查保留15元约束，结果=${v}`],["余额足够付商品不等于满足应急留存约束。"])},
 (budget,fee,n)=>{let r=budget;for(const k of [n-1,1])if(k*fee<=r)r-=k*fee;return challenge(`余额${budget}、每件${fee}。把原${n}件分成两笔独立原子订单，先${n-1}件再1件，每笔不足则不扣减。最终余额多少？`,r,[`第一笔费用=${(n-1)*fee}`,"第一笔成功与否只影响第二笔的起始余额",`根据实际余额逐笔校验，最终余额=${r}`],["两笔独立事务与整单原子事务的语义不同。"])}
 ],
 "functions.contracts-checkedadd":[
 (x,d,m)=>challenge(`增加操作改为饱和策略：x=${x}，增加${d}，允许最大值${m}，超限就设为上限而不是保留原值。结果多少？`,Math.min(m,x+d),[`拟增加值=${x+d}`,`超过上限时钳制为${m}`,`结果=${Math.min(m,x+d)}`],["饱和与拒绝更新是两种不同契约。"]),
 (x,d,m)=>{let v=x;for(let i=0;i<2;i++)if(v+d<=m)v+=d;return challenge(`调用两次独立checkedAdd操作，每次增量${d}，初始x=${x}，上限${m}；单次超限保持该次调用前值。最终x多少？`,v,[`第一次先判断${x+d}能否提交`,`第二次基于第一笔实际提交后的值判断`,`最终为${v}`],["不要把两笔操作误合并为一次原子大增量。"])},
 (x,d,m)=>challenge(`批准配置将上限从${m}提高${d}，其余规则不变。初始x=${x}，增加${d}，只有不超过新上限才提交。最终值多少？`,x+d<=m+d?x+d:x,[`新上限=${m+d}`,`拟更新值=${x+d}`,`根据新批准上限校验，结果=${x+d<=m+d?x+d:x}`],["使用当前生效约束而不是旧值。"]),
 (x,d,m)=>challenge(`规则加上了下限0并改为减法操作。初始x=${x}，扣减${d}；低于0或超过${m}均拒绝本次更新。最终x多少？`,x-d>=0&&x-d<=m?x-d:x,[`先计算拟扣减值=${x-d}`,`比较下限0和上限${m}`,`最终提交或保留，结果=${x-d>=0&&x-d<=m?x-d:x}`],["加减更新的边界需要同时审查。"])
 ],
 "functions.quality-coverage":[
 (total,hit)=>challenge(`模块原有${total}条可执行语句，已覆盖${hit}条。新增20条可执行语句均未执行，原覆盖未变。新语句覆盖率百分比多少？`,hit/(total+20)*100,[`分母扩大到${total+20}`,`覆蓋的不同语句仍为${hit}`,`新覆盖率=${hit/(total+20)*100}%`],["新增未覆盖代码应纳入分母。"]),
 (total,hit)=>{const v=Math.min(total,hit+15);return challenge(`总可执行语句${total}条，原覆盖${hit}条，新增测试执行了15条此前从未覆盖的不同语句。新覆盖率百分比多少？`,v/total*100,[`新增15条没有与旧覆盖重复`,`累计覆盖为${v}条`,`除总语句数得${v/total*100}%`],["增加测试次数不是增加同样数量的覆盖语句。"])},
 (total,hit)=>challenge(`原模块${total}条可执行语句、覆盖${hit}条。确实删除了其中10条已经覆盖的语句，未新增代码，其他语句覆盖状态不变。新覆盖率多少百分比？`,(hit-10)/(total-10)*100,[`删除的语句同时从总量和已覆盖数扣除`,`新分母=${total-10}，分子=${hit-10}`,`新覆盖率=${(hit-10)/(total-10)*100}%`],["删除覆盖语句时只减分母会夸大覆盖率。"]),
 (total,hit)=>{const v=hit+40-25;return challenge(`总可执行语句${total}，测试集A覆盖${hit}条，B覆盖40条，二者重合25条。合并后的独立语句覆盖率百分比多少？`,v/total*100,[`并集计数=覆盖A+覆盖B−重合`,`合并覆盖=${v}条`,`覆盖率=${v/total*100}%`],["不能把重合语句重复计算。"])}
 ],
 "functions.quality-branches":[
 (total,hit)=>challenge(`原有${total}个可执行分支结果、已覆盖${hit}个。新增4个未覆盖的分支结果。至少还需覆盖多少个不同结果？`,total+4-hit,[`新分支结果总数=${total+4}`,`原覆盖数量不变`,`缺口=${total+4-hit}`],["新增分支不是新增覆盖。"]),
 (total,hit)=>challenge(`总分支结果${total}，原覆盖${hit}个。补充测试验证了3个此前未覆盖的不同分支结果。仍缺多少？`,total-hit-3,[`已覆盖增至${hit+3}`,`总量不变`,`剩余缺口=${total-hit-3}`],["仅覆盖不同且此前未覆盖的结果才减少缺口。"]),
 (total,hit)=>challenge(`总分支结果${total}，测试集A覆盖${hit}个，新增B覆盖8个，与A重叠4个。合并后未覆盖多少？`,total-hit-4,[`新增唯一覆盖=8−4=4`,`合并覆盖=${hit+4}`,`总数减合并覆盖=${total-hit-4}`],["重叠结果不产生新增覆盖。"]),
 (total,hit)=>challenge(`模块原有${total}个分支结果，其中${hit}个已有覆盖。经可审查代码修改确认删除5个原未覆盖且不再存在的分支结果，现实际仍缺多少？`,total-5-hit,[`被删除的5项从总量扣除`,`已覆盖的结果没有删除，仍${hit}个`,`剩余缺口=${total-5-hit}`],["只有实际删除或合法的不可达证据才能改变覆盖观察范围。"])
 ],
 "sets.operations-union":[
 (a,b,k)=>challenge(`系统已保存集合B的全部${b}个唯一编号；导入A的${a}个唯一编号，与B共有${k}个。启用幂等去重后，本次实际新增多少个？`,a-k,[`A中已有记录${k}个不能再次插入`,`本次新增是A−B`,`新增=${a}-${k}=${a-k}`],["实际新增不等于两批合并后的总数。"]),
 (a,b,k)=>challenge(`A有${a}个、B有${b}个唯一编号；已知去重合并后共${a+b-k}个。倒求两集合共同编号数。`,k,[`并集等于两集合大小之和减交集`,`移项：交集=A+B−并集`,`共同编号=${k}`],["不能把并集直接当交集。"]),
 (a,b,k)=>challenge(`A有${a}个唯一编号、B有${b}个，共同${k}个。经双边一致性核验，确认其中2个共享编号均无效，从两集合同时删除。再合并去重复后多少个有效编号？`,a+b-k-2,[`原并集=${a+b-k}`,`2个编号虽然两边存在，但在并集中各计一次`,`删除后=${a+b-k-2}`],["双边删除共享编号时并集只减少一次。"]),
 (a,b,k)=>challenge(`名单A、B大小分别${a}、${b}，共享${k}。先从两边删除10个共有无效编号，再删除仅在A的5个无效编号；之后合并去重。最终多少？`,a+b-k-15,[`原并集=${a+b-k}`,`共有无效编号10个只减一次，A独有再减5个`,`最终=${a+b-k-15}`],["删除重叠数据不能重复扣除。"])
 ],
 "sets.operations-symdiff":[
 (a,b,k)=>challenge(`两个数据集A有${a}个不同键，B有${b}个，共享${k}。本次只需找出A中存在但B遗漏的键。数量多少？`,a-k,[`目标是单向差集A−B`,`共享部分不能算B的遗漏`,`数量=${a-k}`],["双向差异与单向遗漏不同。"]),
 (a,b,k)=>challenge(`A、B分别有${a}、${b}个不同键，共有${k}。补齐仅A存在的键每个耗2单位、仅B存在的键每个耗3单位。修复两边差异总工作量多少？`,2*(a-k)+3*(b-k),[`仅A存在=${a-k}，仅B存在=${b-k}`,`按两类不同单价加权`,`工作量=${2*(a-k)+3*(b-k)}`],["两个方向的修复成本不能一律乘同一个系数。"]),
 (a,b,k)=>challenge(`A、B大小${a}、${b}，共有${k}个键。经确认B暂时缺失了5个原本共享的键，A保持不变。新双向不一致键数？`,a+b-2*k+5,[`原对称差=${a+b-2*k}`,`5个共享键变成仅在A的键，各增加一个差异`,`新不一致数=${a+b-2*k+5}`],["共享区变化要同时考虑双方集合大小与交集。"]),
 (a,b,k)=>challenge(`A、B各有${a}、${b}个键，原共享${k}个。经过业务键纠正，在集合各自大小保持不变下，又确认10个跨系统对应键，新交集${k+10}。双向差异多少？`,a+b-2*(k+10),[`交集更新为${k+10}`,`对称差=|A|+|B|−2|交集|`,`新差异=${a+b-2*(k+10)}`],["一个新增共享键同时消除两个方向的差异。"])
 ],
 "sets.operations-three":[
 (a,b,c,ab,ac,bc,abc)=>{const v=a+b+c-2*(ab+ac+bc)+3*abc;return challenge(`三集合A、B、C大小${a}、${b}、${c}；两两交集${ab}、${ac}、${bc}；三者共有${abc}。只出现在恰好一个集合中的键共有多少？`,v,[`仅A=${a-ab-ac+abc}，仅B=${b-ab-bc+abc}，仅C=${c-ac-bc+abc}`,`每个单独区域互斥`,`三项相加=${v}`],["三者共有部分在两个交集中都被减过，求单区需加回一次。"])},
 (a,b,c,ab,ac,bc,abc)=>{const v=ab+ac+bc-3*abc;return challenge(`三集合大小${a}、${b}、${c}，两两交集${ab}、${ac}、${bc}，三交集${abc}。恰好出现在两个集合中的键多少？`,v,[`各两两交集包含三交集`,`每一个交集都减去${abc}`,`互斥区合计=${v}`],["三交集不属于恰好两个的区域。"])},
 (a,b,c,ab,ac,bc,abc)=>{const v=ab+ac+bc-2*abc;return challenge(`集合A/B/C两两交集${ab}、${ac}、${bc}，三交集${abc}。至少出现在两个集合中的不同键数量？`,v,[`两两交集求和${ab+ac+bc}`,`三交集被统计3次，应只留1次`,`减去2×${abc}得${v}`],["至少两个包括三个，不是恰好两个。"])},
 (a,b,c,ab,ac,bc,abc)=>{const v=a+b+c-ab-ac-bc;return challenge(`三集合大小${a}、${b}、${c}，两两交集${ab}、${ac}、${bc}，三者共有${abc}。业务只需要并集中并非三者同时拥有的键。数量多少？`,v,[`原并集=${a+b+c-ab-ac-bc+abc}`,`排除三者共有${abc}个`,`结果=${v}`],["三交集在原并集中已经只计一次，最终也只减一次。"])}
 ],
 "sets.relations-cartesian":[
 (a,b)=>challenge(`有${a}名虚构学生和${b}门可选课程，其中有一门停开、所有学生均不可选择。所有合法(学生,课程)有序对多少？`,a*(b-1),[`每人合法课程数${b-1}`,`学生各有独立选择`,`配对数=${a*(b-1)}`],["停开课程从合法域移除。"]),
 (a,b)=>{const r=Math.floor(a/2),k=Math.floor(b/2),v=r*k+(a-r)*b;return challenge(`有${a}名学生、${b}门课程，其中${r}名低年级仅能选前${k}门，其余可选全部课程。合法(学生,课程)有序对多少？`,v,[`受限学生贡献${r*k}对`,`其余学生贡献${(a-r)*b}对`,`互斥学生群相加=${v}`],["不同学生群的可选域不同，不能统一乘全部课程。"])},
 (a,b)=>challenge(`有${a}名学生、${b}门课程，除3个不同的禁止(学生,课程)配对外其余均允许。合法有序对多少？`,a*b-3,[`未过滤配对=${a*b}`,`排除确切3个不同对`,`合法=${a*b-3}`],["这里只排除配对，不是从所有学生删除整门课。"]),
 (a,b)=>challenge(`有${a}名学生与${b}门课程，每条候选记录由学生、第一志愿、第二志愿组成，两个志愿不得相同且顺序有意义。所有候选三元组数？`,a*b*(b-1),[`学生有${a}种`,`第一志愿${b}种，第二志愿${b-1}种`,`乘积=${a*b*(b-1)}`],["志愿顺序不同算不同记录。"])
 ],
 "sets.relations-functions":[
 (a,b)=>challenge(`从${a}元素集合A到${b}元素集合B的函数，指定A中一个元素必须映射到B中某个明确元素。函数数目？`,b**(a-1),[`指定输入输出已固定，仅1种`,`其余${a-1}个输入各有${b}个选择`,`总数=${b**(a-1)}`],["固定映射减少一个自由选择。"]),
 (a,b)=>challenge(`从${a}元素A到${b}元素B的函数，指定A中两个不同元素必须映射到同一输出（输出可自由选）。函数数目？`,b**(a-1),[`指定两输入共享同一输出，共${b}种`,`余下${a-2}项各${b}种`,`乘积=${b**(a-1)}`],["相等约束把两个自由决定合并成一个。"]),
 (a,b)=>challenge(`A有${a}个元素，B恰好2个元素。要求函数的两个输出值均至少被一个输入使用。满足条件函数数？`,2**a-2,[`所有函数2^${a}`,`排除所有输入都映射到单一输出的两种情况`,`剩余${2**a-2}`],["两个输出都实际使用是满射约束。"]),
 (a,b)=>challenge(`A有${a}个元素、B有${b}个元素。要求B中某个指定输出至少被一个输入使用，其余不限。函数数？`,b**a-(b-1)**a,[`全部函数数=${b**a}`,`从不使用指定值的函数有${(b-1)**a}种`,`补集相减=${b**a-(b-1)**a}`],["至少使用一次可用补集法，不能强制所有输入都选指定输出。"])
 ],
 "sets.relations-injective":[
 (a,b)=>{const v=Array.from({length:a-1},(_,i)=>b-1-i).reduce((x,y)=>x*y,1);return challenge(`A有${a}元素，B有${b}元素。单射中固定一个指定输入映到指定输出；其他保持互异。函数数？`,v,[`已固定一个输入和输出`,`剩${a-1}个输入，${b-1}个可用输出`,`排列数=${v}`],["固定输出不能被其他输入再次使用。"])},
 (a,b)=>{const v=Array.from({length:a},(_,i)=>b-1-i).reduce((x,y)=>x*y,1);return challenge(`A有${a}元素，B有${b}元素。单射必须避开B中一个禁止使用的指定输出。合格函数数？`,v,[`先删除1个禁止输出，候选${b-1}个`,`逐个输入选择尚未占用的输出`,`排列数=${v}`],["禁止输出需从整个值域候选中排除。"])},
 (a,b)=>{const P=(n,k)=>Array.from({length:k},(_,i)=>n-i).reduce((x,y)=>x*y,1),v=P(b,a)-P(b-1,a);return challenge(`A有${a}元素，B有${b}元素。要求单射中B的一个指定输出必须被使用。函数数？`,v,[`全部单射=${P(b,a)}`,`不使用指定值的单射=${P(b-1,a)}`,`补集相减=${v}`],["指定输出被使用，但没有规定哪个输入使用它。"])},
 (a,b)=>challenge(`从${a}个输入中任意选2个作为部分函数定义域（其他输入未定义），每个选中的输入映到${b}个输出且不得相同。不同部分单射有多少？`,a*(a-1)/2*b*(b-1),[`先无序选定义域C(${a},2)=${a*(a-1)/2}`,`两个不同输入分别选择不同输出，有${b}×${b-1}种`,`合计=${a*(a-1)/2*b*(b-1)}`],["选输入集合无序，但不同输入各自映射有区分。"])
 ],
 "sets.counting-choose":[
 (n,k)=>{const C=(n,k)=>Array.from({length:k},(_,i)=>i+1).reduce((x,j)=>x*(n-j+1)/j,1),v=C(n-1,k-1);return challenge(`从${n}份不同练习选${k}份，其中指定1份必选。选法多少？`,v,[`必选项已占一个名额`,`余下${n-1}份中选${k-1}份`,`组合数=${v}`],["必选项不需要再参与选择。"])},
 (n,k)=>{const C=(n,k)=>Array.from({length:k},(_,i)=>i+1).reduce((x,j)=>x*(n-j+1)/j,1),v=C(n,k)-C(n-2,k-2);return challenge(`从${n}份不同练习选${k}份，其中两份指定练习不能同时入选，其他不限。合法选法多少？`,v,[`全部组合=${C(n,k)}`,`同时选指定两份时其余选${k-2}份，禁用数=${C(n-2,k-2)}`,`相减=${v}`],["不能同时选不等于两份都禁止。"])},
 (n,k)=>{const v=Array.from({length:k},(_,i)=>n-i).reduce((x,y)=>x*y,1);return challenge(`要从${n}份不同练习安排${k}个有顺序的训练位置，每份最多一次。不同训练安排多少种？`,v,[`第一个位置${n}种，第二个${n-1}种`,`持续直到${k}个位置`,`排列数=${v}`],["顺序不同视为不同安排，不能除以阶乘。"])},
 (n,k)=>{const C=(n,k)=>Array.from({length:k},(_,i)=>i+1).reduce((x,j)=>x*(n-j+1)/j,1),v=C(n,k)+C(n,k+1);return challenge(`从${n}份不同练习选${k}份或${k+1}份，顺序不计。这两个方案合计多少种？`,v,[`恰选${k}份有${C(n,k)}种`,`恰选${k+1}份有${C(n,k+1)}种`,`两类互斥，合计${v}`],["选择不同数量的集合属于互斥情况，用加法。"])}
 ],
 "sets.counting-pigeon":[
 (n,m)=>challenge(`原有${n}项任务分入${m}类，先移除10项无效任务，剩余全分配。保证某一类至少有多少项？`,Math.ceil((n-10)/m),[`有效任务为${n-10}`,`分入${m}类`,`抽屉原理上取整=${Math.ceil((n-10)/m)}`],["无效任务移出后不再参与保证。"]),
 (n,m)=>challenge(`原计划${n}项任务分入${m}类，其中一类停用，任务不减少。保证剩余某类至少有多少项？`,Math.ceil(n/(m-1)),[`可用类别变成${m-1}`,`任务数仍为${n}`,`上取整得${Math.ceil(n/(m-1))}`],["分母应使用仍可用类别。"]),
 (n,m)=>challenge(`共${n}项任务、${m}类，每类硬上限7项，不可加类或超限。至少有多少任务必须延期？`,Math.max(0,n-7*m),[`最大容纳量=${m}×7=${7*m}`,`超出的任务不能当前安排`,`延期数=${Math.max(0,n-7*m)}`],["这是容量约束，不是平均负载。"]),
 (n,m)=>{const k=Math.ceil(n/m),v=(k-1)*m+1;return challenge(`有${m}个类别，要求无论怎么分配都至少一类有${k}项。保证这一性质的最少任务总数多少？`,v,[`若每类至多${k-1}项，最多${(k-1)*m}项仍可能没有一类达到${k}`,`再加1项就必突破上限`,`最少=${v}`],["用最不利分配反求保证阈值。"])}
 ],
 "algthink.invariants-remaining":[
 (n,k)=>{const goal=5,v=Math.max(0,Math.ceil((n-goal)/k));return challenge(`remaining初始${n}，每轮max(0,remaining-${k})，现在达到remaining≤${goal}即停。轮数多少？`,v,[`需消减至少${Math.max(0,n-goal)}`,`每轮最多减少${k}`,`轮数上取整=${v}`],["终止阈值改为≤5，而非必须降为0。"])},
 (n,k)=>{let r=n,i=0,steps=[];while(r>0){r=Math.max(0,r-(i%2?2*k:k));steps.push(r);i++}return challenge(`remaining初始${n}，奇数轮减${k}、偶数轮减${2*k}，都在0处截断，首次达到0停止。轮数？`,i,[`两类轮次交替，不能用固定步长统一除`,`各轮之后剩余序列为${steps.join("、")}`,`首次归零在第${i}轮`],["交替步长与固定步长的终止计算不同。"])},
 (n,k)=>{const q=Math.ceil(n/k),v=n-q*k;return challenge(`循环remaining初始${n}，while(remaining>0) remaining-=${k}；没有max截断。循环退出时remaining的最终数学值多少？`,v,[`仍需要${q}轮才能使remaining≤0`,`最后一轮允许跨过0`,`终值=${n}−${q}×${k}=${v}`],["退出值可能为负数。"])},
 (n,k)=>{const rounds=6,v=Math.max(0,n-rounds*k);return challenge(`remaining初始${n}，每轮max(0,remaining-${k})，执行预算最多${rounds}轮，即使尚未完成也要暂停。暂停时剩余量？`,v,[`每轮实际消减不超过${k}`,`最多${rounds}轮可消减${rounds*k}`,`剩余=max(0,${n}−${rounds*k})=${v}`],["轮次预算不是任务自动完成证明。"])}
 ],
 "algthink.invariants-accum":[
 (first,step,n)=>{const v=(n-2)*(2*(first+2*step)+(n-3)*step)/2;return challenge(`长度${n}的等差数组，首项${first}、公差${step}。循环跳过前2个元素，只累加其余。求和？`,v,[`新首项=${first+2*step}`,`累计项数=${n-2}`,`按等差数列公式求和=${v}`],["跳过前缀改变首项和项数。"])},
 (first,step,n)=>{const v=n*(2*first+(n-1)*step)/2+3*n;return challenge(`等差数组首项${first}、公差${step}、共${n}项。累加前对每个已处理项统一加3。最终sum多少？`,v,[`原始前缀和=${n*(2*first+(n-1)*step)/2}`,`每项再增加3，共增加${3*n}`,`最终sum=${v}`],["统一增加的是每个元素，而不是只给总和加3。"])},
 (first,step,n)=>challenge(`等差数组首项${first}、公差${step}。已验证处理前${n-1}项的前缀和，新增第${n}个元素后sum增加多少？`,first+(n-1)*step,[`不变式sum是已处理元素和`,`新的第${n}项为${first}+(${n}-1)×${step}`,`前缀差即新增项=${first+(n-1)*step}`],["不是重新计算整个前缀和。"]),
 (first,step,n)=>challenge(`等差数组首项${first}、公差${step}、处理前${n}项。状态累计sum后需要求这${n}项的数学平均值（不作整数截断）。值多少？`,(2*first+(n-1)*step)/2,[`末项=${first+(n-1)*step}`,`平均值为首末项平均`,`结果=${(2*first+(n-1)*step)/2}`],["平均值不能默认做整数截断。"])
 ],
 "algthink.decompose-coin":[
 (n)=>challenge(`面额改为只有1、3且数量不限，组成${n}，最少硬币数量？`,Math.floor(n/3)+n%3,[`尽量使用3元硬币${Math.floor(n/3)}枚`,`剩余${n%3}元只用1元`,`最少数量=${Math.floor(n/3)+n%3}`],["删除4元面额后不可再使用原来的解。"]),
 (n)=>{const v=Math.min(Math.floor(n/3)+n%3,1+Math.floor((n-4)/3)+(n-4)%3);return challenge(`可用面额1、3、4，4元最多只允许一枚，其他不限，组成${n}最少需要多少枚？`,v,[`枚举4元使用0或1枚`,`剩余金额仅用1、3，分别求最少枚数`,`比较两种后得到${v}`],["有限数量约束会改变原无限硬币模型。"])},
 (n)=>{const r=n-8,v=2+Math.floor(r/3)+r%3;return challenge(`面额1、3不限，但业务规定必须使用恰好两枚4元，组成${n}元。最少总枚数？`,v,[`先使用两枚4元，共8元`,`剩余${r}元仅由3和1组成`,`最少总数=${v}`],["两枚4元是强制而非可选上限。"])},
 (n)=>{const dp=Array(n+1).fill(Infinity);dp[0]=0;for(let i=1;i<=n;i++)for(const m of [1,3,4])if(i>=m)dp[i]=Math.min(dp[i],dp[i-m]+1);const g=Math.floor(n/4)+Math.floor((n%4)/3)+(n%4)%3;return challenge(`面额1、3、4不限，组成${n}。按4优先的贪心枚数减去递推最优枚数，差多少？`,g-dp[n],[`贪心先用最多4元再3元再1元，得${g}枚`,`递推dp[x]=min(dp[x-m]+1)，m取可用面额，最优${dp[n]}枚`,`贪心额外耗费=${g-dp[n]}枚`],["贪心策略对这种面额并不保证最优。"])}
 ],
 "algthink.decompose-leaf":[
 (b,d)=>{const v=Array.from({length:d+1},(_,i)=>b**i).reduce((a,x)=>a+x,0);return challenge(`完整递归树分支数${b}、深度${d}（根0），问所有调用次数（根、内部和叶子均计入）。`,v,[`每层节点为${b}^i`,`根至叶共${d+1}层`,`各层相加=${v}`],["总调用不只统计最后一层的叶子。"])},
 (b,d)=>challenge(`完整递归树每节点有${b}个子调用，原深度${d}；增加提前终止条件，使最大深度减少一层，其余结构不变。新叶子数多少？`,b**(d-1),[`新的深度为${d-1}`,`最后一层包含${b}^${d-1}`,`叶子数=${b**(d-1)}`],["减少一层意味着叶子数除以分支数。"]),
 (b,d)=>{const v=Array.from({length:d},(_,i)=>b**i).reduce((a,x)=>a+x,0);return challenge(`完整递归调用树分支数${b}、深度${d}。只统计至少有一个子调用的内部节点（根也算）。数量多少？`,v,[`内部层深度0至${d-1}`,`最后一层是叶子，不能计入`,`相加得${v}`],["内部节点与叶子不重叠。"])},
 (b,d)=>challenge(`完整调用树原分支数${b}、深度${d}。改为根仅启动2个子调用，下面的每个非叶仍有${b}个子调用，最大深度不变。叶子数量？`,2*b**(d-1),[`根分出两个同构子树`,`每个子树剩余深度${d-1}，叶子${b**(d-1)}个`,`共2×${b**(d-1)}=${2*b**(d-1)}`],["根节点分支约束改变后不能直接使用b^d。"])
 ],
 "algthink.measurement-quad":[
 (old,n)=>challenge(`原复杂度的精确计数为x²，现在另有每个输入10次扫描开销，总计x²+10x。规模${old}到${n}，基本操作次数之比新/旧多少？`,(n*n+10*n)/(old*old+10*old),[`旧规模成本=${old*old+10*old}`,`新规模成本=${n*n+10*n}`,`实际比值=${(n*n+10*n)/(old*old+10*old)}`],["有限规模不能忽略明确给出的线性额外开销。"]),
 (old,n)=>challenge(`对数以2为底，两个规模${old}与${n}均为2的幂。算法改为精确操作数x log₂x，输入增长后的操作比值多少？`,(n*Math.log2(n))/(old*Math.log2(old)),[`旧成本=${old*Math.log2(old)}`,`新成本=${n*Math.log2(n)}`,`比值=${(n*Math.log2(n))/(old*Math.log2(old))}`],["对数部分也随规模变化，不能只比较n。"]),
 (old,n)=>challenge(`原总时间在规模${old}时归一化为1，其中20%是与规模无关的固定开销，80%部分按x²增长。规模增至${n}，新的总时间是旧时间多少倍？`,.2+.8*(n/old)**2,[`固定部分仍为0.2`,`可增长部分倍率为(${n}/${old})²=${(n/old)**2}`,`合成倍率=0.2+0.8×${(n/old)**2}=${.2+.8*(n/old)**2}`],["固定开销不应套用平方增长。"]),
 (old,n)=>challenge(`原规模${old}执行一次平方算法，扩展规模${n}但业务允许拆成3个相等且独立的批次，忽略批间开销。所有批次合计操作数是原单次操作数多少倍？`,3*(n/3)**2/(old*old),[`每批规模=${n/3}`,`3批合计=3×(${n/3})²=${3*(n/3)**2}`,`除原${old*old}得${3*(n/3)**2/(old*old)}`],["只有确实可独立分批的问题才能这样重构。"])
 ],
 "algthink.measurement-amort":[
 (prep,old,fast)=>{const v=Math.floor(prep/(old-fast))+1;return challenge(`索引建立${prep}次操作；原查询${old}、索引查询${fast}。要使索引方案总操作数严格小于原方案（等于不算），至少查询几次？`,v,[`每次节约${old-fast}`,`要求q×${old-fast}>${prep}`,`严格不等式最小整数=${v}`],["严格小于与不超过在整除时不同。"])},
 (prep,old,fast)=>{const p=prep*1.5,v=Math.ceil(p/(old-fast));return challenge(`索引构建基础成本${prep}，实际另外增加50%的数据规范化开销；原查询${old}，索引查询${fast}。至少几次查询使索引总成本不超过原方案？`,v,[`真实一次性开销=${p}`,`每次省${old-fast}`,`向上取整${p}/${old-fast}=${v}`],["一次性预处理的所有费用必须计入。"])},
 (prep,old,fast)=>{const v=Math.ceil(prep/(old-fast-5));return challenge(`构建开销${prep}；原查询${old}，索引查询${fast}，但每次使用索引另需5次验证操作。至少查询几次才不亏？`,v,[`索引每次真实费用=${fast+5}`,`单位节约=${old-fast-5}`,`收回建立费用的查询次数=${v}`],["每次校验是经常成本，不是一次性开销。"])},
 (prep,old,fast)=>{const q=4,v=prep+q*fast-q*old;return challenge(`一次性索引开销${prep}，原查询${old}，索引查询${fast}。实际只有${q}次查询，索引总操作数比原方案多多少次？（可为负）`,v,[`原总成本=${q*old}`,`索引总成本=${prep+q*fast}`,`差额=${v}（负值才代表索引节省）`],["已知实际查询数时要算总成本差，不只看单次速度。"])}
 ],
 "coding.debug-boundary":[
 (a,b,l,r)=>challenge(`正确整数范围[${a},${b}]，错误代码采用[${a+l},${b+r}]。合法却被拒绝与非法却被接受的整数合计多少个？`,l+r,[`低端收窄${l}个合法值`,`高端放宽${r}个非法值`,`误分类两个区间不重叠，合计=${l+r}`],["错误边界可能同时造成误拒绝与误接受。"]),
 (a,b,l,r)=>challenge(`合法整数应满足${a}≤x≤${b}。错误判断使用x>${a+l}且x≤${b-r}。有多少合法整数被误拒绝？`,l+1+r,[`低端严格大于，比含等号再漏1个，低端漏${l+1}项`,`高端漏${r}项`,`合计=${l+1+r}`],["严格大于和大于等于在整数边界相差一值。"]),
 (a,b,l,r)=>challenge(`合法区间[${a},${b}]，旧代码只接受[${a+l},${b-r}]。旧代码实际接受多少个合法整数？`,b-r-a-l+1,[`实际下界${a+l}、上界${b-r}`,`两端均包含`,`数量=上界−下界+1=${b-r-a-l+1}`],["求被接受数量而非被拒绝数量。"]),
 (a,b,l,r)=>challenge(`正确范围[${a},${b}]，错误范围整体右移${l}，变为[${a+l},${b+l}]；误拒绝和误接受的不同整数合计多少？`,2*l,[`低端少接收${l}个`,`高端多接收${l}个`,`两区域互斥，合计=${2*l}`],["区间长度没变不代表接收的值正确。"])
 ],
 "coding.debug-missing":[
 (a,b,k)=>{const v=k*(2*a+k-1)/2;return challenge(`原应累加[${a},${b}]所有整数，代码从${a+k}开始而仍到${b}。正确结果比错误结果大多少？`,v,[`漏的是从${a}至${a+k-1}的低端${k}项`,`等差和=${k}×(${a}+${a+k-1})/2`,`差额=${v}`],["从哪一端漏掉会决定和的差额。"])},
 (a,b,k)=>{const v=k*(2*a+k-1)/2+k*(2*b-k+1)/2;return challenge(`正确累加[${a},${b}]，错误范围同时漏掉前${k}项和最后${k}项（两端不重叠）。正确与错误结果之差？`,v,[`低端漏和=${k*(2*a+k-1)/2}`,`高端漏和=${k*(2*b-k+1)/2}`,`两项相加=${v}`],["两种边界错误应分别计算。"])},
 (a,b,k)=>{let miss=[];for(let i=a+1;i<=b;i+=2)miss.push(i);const v=miss.reduce((x,y)=>x+y,0);return challenge(`本应每次i++累加[${a},${b}]，误改成i+=2，仍从${a}开始。少累加的数之和？`,v,[`错误循环只访问同初值奇偶的一组`,`漏掉的另一组：${miss.join("、")}`,`它们的总和=${v}`],["步长错误不是只丢最近端点。"])},
 (a,b,k)=>{const l=[];for(let i=a;i<=b;i++)if(i%k===0)l.push(i);const v=l.reduce((x,y)=>x+y,0);return challenge(`应累加[${a},${b}]所有整数，但错误条件if(i%${k}==0) continue; 跳过了这些值。正确与错误的差额多少？`,v,[`跳过的是区间中被${k}整除的值`,`这些值为${l.join("、")}`,`漏和=${v}`],["continue跳过符合条件的项，不会结束整个累加。"])}
 ],
 "fileio.streams-record":[
 (size,len)=>challenge(`文件总长${size}B，但最前24B是文件头，不属于固定${len}B记录。最多包含多少完整数据记录？`,Math.floor((size-24)/len),[`纯记录区=${size-24}B`,`每条固定${len}B`,`完整数=floor(${size-24}/${len})=${Math.floor((size-24)/len)}`],["整体字节数应先扣去非记录头。"]),
 (size,len)=>challenge(`文件共${size}B，每条记录正文${len}B，另带2B校验字段，必须完整才有效。无头部，完整记录数多少？`,Math.floor(size/(len+2)),[`实际记录长度=${len+2}B`,`只有完整记录计数`,`floor(${size}/${len+2})=${Math.floor(size/(len+2))}`],["校验字段也占记录空间。"]),
 (size,len)=>challenge(`固定记录长度${len}B，文件${size}B，无头部。尾部不能构成完整记录的剩余字节是多少？`,size%len,[`完整记录数=floor(${size}/${len})`,`完整记录使用${Math.floor(size/len)*len}B`,`余数=${size%len}B`],["本题问尾部余量，不是完整记录条数。"]),
 (size,len)=>challenge(`文件总字节${size}，约定头部固定30B，每条数据记录${len}B；仅完整记录可提交。去头后最多提交多少？`,Math.floor((size-30)/len),[`有效数据区=${size-30}B`,`固定长度除法取整数部分`,`提交数=${Math.floor((size-30)/len)}，不提交残缺尾部`],["提交证据必须同时满足完整长度。"])
 ],
 "fileio.streams-partial":[
 (n,a,b)=>challenge(`目标写入${n}B，已正确写入${a}B；第二次临时写入${b}B后校验失败，明确将文件截断回第一段末尾。恢复后尚有多少目标字节需要写入？`,n-a,[`临时第二段已经回滚，不能算实际保留`,`有效已写=${a}B`,`剩余=${n-a}B`],["曾经写过不等于回滚后仍保留。"]),
 (n,a,b)=>challenge(`目标文件${n}B，前两次从正确偏移依次成功写${a}B和${b}B。恢复后第三次从哪个零基字节偏移开始，才能既不重复也不缺漏？`,a+b,[`首段覆盖0至${a-1}`,`第二段紧随其后并覆盖${b}B`,`下一个未写的位置为${a+b}`],["偏移是已确认的累计长度。"]),
 (n,a,b)=>challenge(`原空文件目标长度${n}B，第一次从0成功写${a}B。第二次错误地再次从0写${b}B（${b}≤${a}），不扩展文件。仍有多少目标字节位置从未写过？`,n-a,[`第二段完全覆盖已存在的前缀子区间`,`实际触及的唯一位置仍为${a}B（内容另需核对）`,`尚未触及=${n-a}B`],["两次写入的字节数不能简单相加，因为覆盖了相同位置。"]),
 (n,a,b)=>challenge(`目标${n}B，前两次按正确偏移写${a}B、${b}B，第三次成功继续写入${b*2}B。尚未写多少字节？`,n-a-b-2*b,[`前两段累计=${a+b}B`,`第三段实际写入${b*2}B`,`剩余=${n-a-b-2*b}B`],["按每次实际返回长度累计，不按请求值猜测。"])
 ],
 "fileio.streams-chunks":[
 (size,chunk)=>challenge(`文件总长${size}B，先独立读取5B固定头部一次，后续仅读取数据区且每次至多${chunk}B，始终尽最大可读量。包含头部读操作共需多少次非空读取？`,1+Math.ceil((size-5)/chunk),[`读取头部一次`,`剩余数据=${size-5}B`,`后续ceil(数据/${chunk})次，共${1+Math.ceil((size-5)/chunk)}次`],["头部单独读取也占用一次读操作。"]),
 (size,chunk)=>challenge(`目标读完${size}B，块上限${chunk}B，但第一读操作只返回7B，后续每次返回最大可用量。至少多少次非空读取？`,1+Math.ceil((size-7)/chunk),[`第一次只消费7B`,`剩${size-7}B按最大块读取`,`总次数=1+ceil(${size-7}/${chunk})=${1+Math.ceil((size-7)/chunk)}`],["短读不代表EOF，也不等于读了完整块。"]),
 (size,chunk)=>challenge(`读取${size}B文件，每次至多${chunk}B且返回最大量。循环还需要在读取完全部数据后额外调用一次read取得EOF。总调用次数（含EOF）？`,Math.ceil(size/chunk)+1,[`非空读取至少ceil(${size}/${chunk})=${Math.ceil(size/chunk)}`,`再执行一次返回0字节的EOF探测`,`总次数=${Math.ceil(size/chunk)+1}`],["读完数据和确认EOF是两件事。"]),
 (size,chunk)=>challenge(`文件${size}B，任务改为只读取前${size-100}B即结束，不产生EOF探测。每次最多${chunk}B，最后一次可短读。最少调用多少次？`,Math.ceil((size-100)/chunk),[`新目标长度=${size-100}B`,`按块长分割并允许最后一块不足`,`次数=${Math.ceil((size-100)/chunk)}`],["按实际任务读入量而不是完整文件大小计数。"])
 ],
 "fileio.formats-count":[
 (n,bad,dup)=>challenge(`共${n}行数据，格式非法${bad}行，重复检测标记${dup}行，其中3行同时非法且重复。两类记录均拒绝，其余新增。新增多少行？`,n-bad-dup+3,[`拒绝集合有重叠，不能直接相加`,`拒绝数=${bad}+${dup}−3`,`新增=${n-bad-dup+3}`],["重叠行只能拒绝一次。"]),
 (n,bad,dup)=>challenge(`共${n}行数据，非法${bad}行、其余重复${dup}行；其他记录中还有10行需人工确认，本批先不提交。已实际新增多少行？`,n-bad-dup-10,[`首先扣除互斥的非法及重复项`,`人工确认中的10行不是已提交`,`实际新增=${n-bad-dup-10}`],["待处理不等于已经新增。"]),
 (n,bad,dup)=>challenge(`共${n}行数据，非法${bad}行、合法数据中的${dup}行为重复键。规则改为对重复键进行合法原位更新而不是拒绝，其他新增。成功处理的总行数（含更新）是多少？`,n-bad,[`非法记录仍排除`,`合法重复现在执行更新，不属于失败`,`新增+更新=${n-bad}`],["成功处理和新插入数是不同指标。"]),
 (n,bad,dup)=>challenge(`文件共${n}行，其中2行是表头。剩余数据包含${bad}行非法、另有${dup}行重复，只新增合法唯一记录。新增多少行？`,n-2-bad-dup,[`数据行数=${n-2}`,`再排除互斥的非法和重复数据`,`新增=${n-2-bad-dup}`],["表头不属于业务数据行。"])
 ],
 "fileio.formats-byte":[
 (n,s,h)=>challenge(`导出文件有20B固定头部，随后${n}行数据，每行正文${s}B及行尾${h}B。文件长度多少？`,20+n*(s+h),[`单行=${s+h}B`,`全部数据=${n*(s+h)}B`,`再加一次头部20B，共${20+n*(s+h)}B`],["文件头仅写一次。"]),
 (n,s,h)=>challenge(`文件包含${n}行，每行正文${s}B，除最后一行外都会写${h}B行尾。文件没有头部，也没有末尾行尾。字节数？`,n*s+(n-1)*h,[`所有正文=${n*s}B`,`分隔行尾只有${n-1}个，共${(n-1)*h}B`,`总长=${n*s+(n-1)*h}B`],["最后一行没有行尾时少一次行尾开销。"]),
 (n,s,h)=>challenge(`文件${n}行，每行正文${s}B与行尾${h}B，恰有两行因转义规则各额外增加2B，其他不变。实际长度多少？`,n*(s+h)+4,[`基础长度=${n*(s+h)}B`,`额外开销=2×2=4B`,`总长=${n*(s+h)+4}B`],["序列化转义可能改变实际字节数。"]),
 (n,s,h)=>{const stride=4*Math.ceil((s+h+3)/4);return challenge(`记录格式包含${s}B正文、${h}B行尾和每条3B元数据；每条记录尾部填充至4B倍数。共${n}条，占多少B？`,n*stride,[`未填充单条=${s+h+3}B`,`每条实际跨度4×ceil(单条/4)=${stride}B`,`全部占用=${n*stride}B`],["对齐填充逐条计算，而不是对整个文件仅一次对齐。"])}
 ],
 "fileio.recovery-retry":[
 (n,done,bad)=>challenge(`原输入${n}个不同键，崩溃前已提交${done}个，重试时发现原有${bad}个非法键和额外2个此前未提交的非法键。两个非法组与已提交互斥。实际新建多少键？`,n-done-bad-2,[`跳过已提交键${done}`,`合法性拒绝数=${bad}+2`,`新增=${n-done-bad-2}`],["重试仍需进行业务校验，不能把此前未知非法键视为有效。"]),
 (n,done,bad)=>challenge(`输入${n}个键，已提交${done}个、非法${bad}个互斥；幂等重试本轮受预算限制最多新增10个，按合法待办执行。实际新增多少？`,Math.min(10,n-done-bad),[`合法尚未提交${n-done-bad}个`,`本轮新增预算10`,`取二者最小，新增=${Math.min(10,n-done-bad)}`],["本轮预算与全部待办量不同，剩余仍需后续处理。"]),
 (n,done,bad)=>challenge(`原有${n}个键，知道${done}个提交、${bad}个非法。崩溃后独立对账又确认10个不同的原待定键已成功提交。剩余实际需新建多少？`,n-done-bad-10,[`实际已提交总数增加到${done+10}`,`非法仍跳过${bad}个`,`剩余合法新增=${n-done-bad-10}`],["必须遵循对账证据，而不是重放未知提交状态。"]),
 (n,done,bad)=>challenge(`原输入${n}个键，已提交${done}个，非法${bad}个；其中3个非法键经独立验证修正为合法，且之前均无提交。幂等重试实际新增多少？`,n-done-(bad-3),[`已提交不重复创建`,`实际仍非法=${bad-3}个`,`新增=${n-done-(bad-3)}`],["只有真正经过验证的修正才改变合法集合。"])
 ],
 "fileio.recovery-space":[
 (old,n,log)=>challenge(`维护导入时需要保留原文件${old}MiB、临时新文件${n}MiB、日志${log}MiB，还需一份原文件独立回滚副本（同样${old}MiB）。同时存在时总需求？`,2*old+n+log,[`原文件和回滚副本各${old}MiB`,`临时文件及日志=${n+log}MiB`,`高峰占用=${2*old+n+log}MiB`],["独立副本不是原文件本身，必须单独计入。"]),
 (old,n,log)=>challenge(`必须同时保留原文件${old}MiB和日志${log}MiB；新文件原需${n}MiB，经独立验证压缩到一半后直接生成，无额外未压缩临时副本。峰值空间至少多少？`,old+n/2+log,[`新文件实际占用${n/2}MiB`,`原文件与日志仍保留不变`,`总需求=${old+n/2+log}MiB`],["只有实际不产生未压缩中间文件才能按压缩占用预算。"]),
 (old,n,log)=>challenge(`原文件${old}MiB已在磁盘上并保留。新文件${n}MiB和日志${log}MiB尚未创建。问此时最少还需多少可用空闲空间（不问总使用量）？`,n+log,[`原文件已经计入当前占用`,`新增仅为新文件与日志`,`所需当前空闲空间=${n+log}MiB`],["总容量、已用空间、剩余可用空间应区分。"]),
 (old,n,log)=>{const cap=400,reserve=30,v=cap-reserve-old-n-log;return challenge(`磁盘总容量${cap}MiB，必须保留${reserve}MiB应急空闲。更新峰值同时保留原文件${old}、临时新文件${n}及日志${log}MiB。满足预留后还剩多少可支配空间？（负值表示不足）`,v,[`可支配上限=${cap-reserve}MiB`,`已知高峰占用=${old+n+log}MiB`,`扣除峰值后为${v}MiB`],["不能将应急余量作为正常可占用容量。"])}
 ]
};

const units=[];
const M=(prompt,options,correct,explanation,difficulty="综合")=>({prompt,options,correct,explanation,difficulty,kind:"multi"});
function unit(course,key,title,requires,sections,questions,formulas=[]){
 const id=course+"."+key, legacyExam=[], exam=questions.map((r,i)=>Array.isArray(r)?({id:id+"-s"+(i+1),topic:id,difficulty:r[5]||"应用",kind:"single",prompt:r[0],options:r.slice(1,4).map((text,j)=>({id:String.fromCharCode(97+j),text})),correct:"a",explanation:r[4]}):({id:id+"-m"+(i+1),topic:id,difficulty:r.difficulty,kind:"multi",prompt:r.prompt,options:r.options.map((text,j)=>({id:String.fromCharCode(97+j),text})),correct:r.correct.map(j=>String.fromCharCode(97+j)),explanation:r.explanation}));
 for(const f of formulas)for(const [i,args] of f.inputs.entries()){
  const [prompt,correct,explanation]=f.solve(...args);
  if(!Number.isFinite(correct)||!prompt||!explanation)throw Error("Invalid numeric question "+id+f.key);
  const family=id+"-"+f.key,old={id:family+"-"+(i+1),topic:id,kind:"number",difficulty:f.difficulty||"综合",family,prompt,correct,explanation,options:[]};
  const fn=advanced[family]?.[i-4];if(fn){const v=fn(...args);if(!Number.isFinite(v.correct)||!v.prompt||!v.explanation)throw Error("Invalid constraint question "+old.id);legacyExam.push(old);exam.push({...old,...v,id:old.id+"-v2",supersedes:old.id,variantTier:"constraint",difficulty:"综合"});}else exam.push({...old,variantTier:advanced[family]?"foundation":"parameter"});
 }
 units.push({course,id,title,requires,lesson:sections.map(([title,body,diagram])=>({title,body,diagram,topic:id})),exam,legacyExam,deep:true});
}
unit("hardware","hierarchy","存储层次、局部性与缓存",["hw.roles","hw.capacity"],[
 ["为什么近CPU的存储更快","寄存器直接参与执行；缓存保存近期使用的指令和数据副本；RAM容量更大，磁盘负责持久性。越靠近CPU，通常延迟越低、容量越小、单位成本越高。层次结构靠局部性降低平均访问成本。","寄存器 → L1/L2缓存 → RAM → 磁盘"],
 ["时间与空间局部性","反复读取同一个变量是时间局部性。连续访问数组的相邻元素是空间局部性：载入一个缓存块时同时带入邻近字节。随机访问大量记录会降低命中率；缓存并非永久存储。"],
 ["平均访问时间的推导","设缓存每次查询耗时h，未命中概率m，未命中额外耗时p，则平均时间T=h+m×p。命中时间已包含在每次访问中，不要给未命中重复加一次h。例h=2ns，m=5%，p=80ns，T=6ns。"],
 ["缓存块与访问序列","若缓存块为64 B，int为4 B，每块可容纳16个连续元素（假设起始对齐）。访问32个连续元素只需两个块；每隔16个元素取一个则每次可能换块。真实命中还受映射和替换策略影响。"],
 ["从测量判断瓶颈","对比CPU执行、缓存未命中、内存分页和磁盘等待等证据；改变数据布局后需要保持输入一致并重复测量。只看CPU主频或内存容量不能判断整体速度。"]
],[
 ["一个循环重复使用相同计数器，主要体现哪种局部性？","时间局部性","空间局部性","持久性","重复访问同一地址是时间局部性。","基础"],
 ["按连续下标依次读取int数组通常有利于什么？","利用已加载缓存块内相邻元素","让磁盘永远不写入","消除所有内存访问","空间局部性提高缓存块的利用率。"],
 ["缓存中保存的数据突然断电后通常如何？","易失，不能作为持久化记录","必然写入磁盘","成为主板固件","缓存一般采用易失存储。"],
 ["增加缓存容量后仍不快，下一步最有用的证据是？","实际命中率和访问延迟分布","仅机箱颜色","只看磁盘标称容量","要核对瓶颈是否真在内存访问。"],
 ["缓存命中时间已包含查询，未命中代价定义为额外时间，平均时间如何计算？","命中时间+未命中率×额外代价","命中率×未命中代价","未命中代价÷命中时间","每次均支付查询，只有未命中额外支付。","综合"],
 ["随机访问巨大数组比顺序扫描更慢，原因最可能是？","缓存块使用效率降低","C语言禁止随机索引","每次都必然写磁盘","不同序列可能导致不同缓存命中率。"]
],[
 {key:"amat",inputs:[[2,10,80],[3,20,70],[1,5,120],[4,15,60],[2,25,40],[5,8,100],[3,12,50],[2,30,90]],solve:(h,m,p)=>[`缓存每次查询 ${h} ns，未命中率 ${m}%，未命中额外耗时 ${p} ns。平均访问时间多少 ns？`,h+m*p/100,`T=${h}+${m}/100×${p}=${h+m*p/100} ns。`]},
 {key:"blocks",inputs:[[32,4,96],[64,8,33],[32,8,23],[128,4,129],[64,4,65],[16,4,17],[128,8,63],[32,2,73]],solve:(b,e,n)=>[`数组首地址对齐缓存块，每块 ${b} B，每元素 ${e} B，顺序读取 ${n} 个元素，无其他访存。至少接触多少个不同块？`,Math.ceil(n*e/b),`每块容纳 ${b/e} 个元素，向上取整 ${n}÷${b/e} 得 ${Math.ceil(n*e/b)}。`]}
]);
unit("hardware","execution","指令执行、吞吐与瓶颈",["hw.roles"],[
 ["指令与处理器时钟","处理器把程序拆为机器指令。概念上每条指令经过取指、译码、执行、访存、写回等步骤；实际处理器可重叠阶段并以不同方式实现。时钟频率单位Hz（每秒周期），一次周期不一定完成一条指令。"],
 ["运行时间的计算","指令数N、平均每指令周期数CPI和时钟频率f决定纯CPU时间：T=N×CPI/f。不同指令、缓存行为会改变CPI；不同算法会改变N。例2×10⁹条、CPI=1.5、3GHz时CPU时间为1秒。"],
 ["并行加速的上限","若旧时间中比例p可加速s倍，而剩余不变，新旧时间比为(1−p)+p/s，总加速比是其倒数。70%任务加速两倍，整体只加速1/(0.3+0.35)≈1.54倍。"],
 ["吞吐量与延迟","延迟是单个请求从开始到完成的时间，吞吐量是单位时间完成的总量。流水线和并行工作可提高吞吐量，但等待队列可能使个体延迟变高。测试需同时记录工作量和时间。"]
],[
 ["同频率A、B执行同一程序，B平均CPI更高，其他相同，哪个CPU时间更短？","A","B","必然一样","T=N×CPI/f，CPI较小者更短。"],
 ["只提升时钟频率，为什么文件导出可能没有明显提速？","任务主要等待存储或其他I/O","所有机器指令必须减少","磁盘容量必然下降","优化对象不是主导等待环节，收益有限。"],
 ["将CPU计算时间减半但磁盘等待不变，应如何估计整体时间？","分别计算两部分再相加","直接整体除以2","整体时间一定不变","局部优化受未优化部分限制。"],
 ["流水线提高每秒完成的指令数，是否必然缩短每条指令的端到端耗时？","不必然","必然","只与硬盘容量有关","吞吐与单项延迟是不同指标。"]
],[
 {key:"cpu",inputs:[[600,2,3],[900,1,3],[800,3,2],[500,2,2],[1500,1,3],[1200,2,4],[700,2,2],[960,3,4]],solve:(n,c,f)=>[`程序执行 ${n} 百万条指令，CPI=${c}，CPU时钟 ${f} GHz。不计I/O，CPU时间多少毫秒？`,n*c/f,`N单位百万、f单位十亿，换算毫秒为 ${n}×${c}÷${f}=${n*c/f} ms。`]},
 {key:"portion",inputs:[[1000,600,3],[1200,800,4],[900,600,2],[1500,1200,4],[800,400,2],[1000,800,4],[2000,1500,3],[1200,900,3]],solve:(t,p,k)=>[`任务原耗时 ${t} ms，其中CPU计算 ${p} ms；仅将计算部分提速 ${k} 倍，其他部分不变。新耗时多少 ms？`,t-p+p/k,`未优化部分 ${t-p} ms，加计算 ${p}÷${k}，合计 ${t-p+p/k} ms。`]}
]);
unit("binary","signed","补码、有符号整数与溢出",["data.bits","data.convert"],[
 ["无符号与补码","n位无符号范围0至2ⁿ−1。同一组n位比特如按二进制补码解释，最高位权重为−2ⁿ⁻¹，其他权重仍为正；范围−2ⁿ⁻¹至2ⁿ⁻¹−1。8位11111111是无符号255、有符号−1。"],
 ["负数如何编码","在二进制补码中，−x的编码可用2ⁿ−x（x正且可表示）得到，亦可对x的二进制逐位取反再加1。8位−5的编码251，即11111011。零只有一种编码。"],
 ["进位不等于有符号溢出","定长无符号加法可按模2ⁿ截断；如果真实和超出范围则发生无符号回绕。补码有符号两个同号数相加却得到异号表示说明数学结果越界。在C中有符号整数溢出未定义，不能假定必然回绕。"],
 ["符号扩展与安全转换","把n位补码扩展到更多位时，复制符号位可保持数学值；无符号扩展则在高位补零。缩小位宽可能丢失高位，必须确认数值范围。"],
 ["工程例题","报名数量采用16位有符号计数，范围−32768至32767；记录超过上限时不能继续累加。选择更宽类型，并在输入、加法和持久化边界做验证。编号本身仍应按业务文本标识保存。"]
],[
 ["8位补码11111111代表什么？","−1","255","−127","最高位负权，其余位之和127，合计−1。","基础"],
 ["8位补码10000000为何不能直接取相反数仍用相同位宽保存？","+128超出正数上限127","因为零不存在","最高位必须清零","负范围比正范围多一个值。"],
 ["C程序对有符号int执行超出范围的加法，能否依赖结果回绕？","不能，C有符号溢出未定义","一定回绕到0","一定抛出异常","使用更宽类型或事前范围检查。"],
 ["用补码将负数从8位扩展到16位，正确方式？","高位复制符号位","高位一律补零","删除低位","符号扩展保留数学值。"],
 ["无符号8位255加1按模256保存为何为0？","结果256除256余0","最高位权重为负","255等于−1","无符号固定宽度为模运算。"]
],[
 {key:"sign",inputs:[[8,129],[8,201],[8,240],[8,250],[12,2049],[12,3900],[16,32770],[16,65001]],solve:(bits,x)=>[`将 ${bits} 位全比特模式（按无符号解码为 ${x}）改为同位宽补码解释，数学值是多少？`,x-2**bits,`符号位为1，${x}−2^${bits}=${x-2**bits}。`]},
 {key:"encode",inputs:[[8,12],[8,65],[8,91],[8,117],[12,137],[12,999],[16,1001],[16,25000]],solve:(bits,x)=>[`用 ${bits} 位补码表示 −${x}，若把该比特模式按无符号整数读取，其值是多少？`,2**bits-x,`编码=2^${bits}−${x}=${2**bits-x}。`]},
 {key:"wrap",inputs:[[8,220,73],[8,240,32],[8,190,90],[8,128,140],[12,4000,301],[12,3600,600],[16,60000,8000],[16,65500,100]],solve:(bits,a,b)=>[`假设固定 ${bits} 位无符号寄存器，${a}+${b}，只保留低 ${bits} 位。结果是多少？`,(a+b)%2**bits,`按模2^${bits}截断：${a+b} mod ${2**bits}=${(a+b)%2**bits}。`]}
]);
unit("binary","encoding","字符编码、字节序与表示边界",["data.identity","data.size"],[
 ["字节不是字符","ASCII为常见英文字母、数字与控制符编码，UTF-8表示Unicode码点，使用1至4字节；常见汉字为3字节，一些补充平面字符需4字节。字符数量、字节长度和屏幕宽度并不等价。"],
 ["明确编码再解码","同一字节序列若误用不匹配编码解码会乱码或丢失信息。文件交换时约定编码，校验解码成功并保留原始文件，不能因显示乱码就删掉记录。"],
 ["多字节整数的字节序","大端先存最高有效字节，小端先存最低有效字节。0x12345678在大端内存自低地址起是12 34 56 78，小端为78 56 34 12。字节序不改变整数数学值，但交换时必须双方一致。"],
 ["数据表示与有效载荷","容量预算区分有效载荷和编码、分隔符、记录头等开销。例每行两个ASCII数字、三个常见汉字、一个LF：UTF-8裸文本2+9+1=12字节；实际文件可能还带BOM或其他字段。"]
],[
 ["UTF-8中，一个汉字与一个ASCII英文字母占用字节数必相同吗？","不一定，常见汉字3字节、ASCII 1字节","一定都1字节","一定都4字节","UTF-8为变长编码。"],
 ["两台机器交换二进制文件的32位整数，必须约定什么？","整数宽度和字节序","显示器分辨率","键盘布局","字段解释依赖宽度和字节序。"],
 ["原始文件乱码，最可靠的第一步是什么？","核对实际编码并保留原始字节","直接删除所有乱码行","把每个字节当ASCII","误解码可能造成不可恢复的信息丢失。"],
 ["存储UTF-8时按字节截断，可能产生什么问题？","截断多字节字符使序列非法","必然保留完整字符","改变CPU字节序","变长编码需在完整字符边界处理。"]
],[
 {key:"utf8",inputs:[[8,4,1],[3,7,2],[12,5,3],[9,8,1],[11,3,2],[5,13,4],[21,6,2],[4,4,5]],solve:(a,b,c)=>[`每行由 ${a} 个ASCII字符、${b} 个恰好3字节的UTF-8字符、${c} 个恰好4字节的UTF-8字符和1字节LF组成。不含BOM，共多少字节？`,a+3*b+4*c+1,`${a}+3×${b}+4×${c}+1=${a+3*b+4*c+1} B。`]},
 {key:"little",inputs:[[18,52],[1,129],[63,3],[200,20],[7,201],[55,9],[12,42],[94,250]],solve:(lo,hi)=>[`一个16位无符号整数按小端存储，低地址字节十进制为 ${lo}，高地址字节为 ${hi}。整数十进制值是多少？`,lo+hi*256,`小端低地址权重1，高地址权重256，${lo}+${hi}×256=${lo+hi*256}。`]}
]);
unit("coding","expressions","整数表达式、转换与优先级",["code.values"],[
 ["表达式与赋值","在C中表达式先按优先级和结合性形成结构，再求值。*、/、%比+、-优先，括号明确计算顺序。赋值=将右侧结果写到左侧，==只比较。"],
 ["整数商与余数","C99及以后有符号整数除法向零截断：-7/3=-2，-7%3=-1，满足a=(a/b)*b+a%b。除数不能为0；不要用余数的符号推断无条件取模。"],
 ["从整数到实数","int a=5,b=2; double x=a/b; 先算整数2再转成2.0；(double)a/b才得到2.5。数值除法的类型由运算数决定而非结果变量。"],
 ["短路与副作用","&&、||依次求值，前者左假、后者左真时不再计算右侧。把计数++等副作用混在条件里难以审查；分拆表达式便于追查真实执行。"],
 ["安全范围","整数类型有界，求和、乘法或索引计算先审查范围。用足够宽的类型且在运算之前提升类型，避免已经溢出后才转宽。"]
],[
 ["int a=9,b=4; double z=a/b; z 是多少？","2.0","2.25","3.0","整数运算先得2，再转换为double。"],
 ["若欲求平均值保留小数，哪式最合适？","(double)sum/count","(double)(sum/count)","sum%count","先转换被除数，避免整数截断；count需非零。"],
 ["int a=-11; a%4 在C99中等于？","-3","1","3","商向零截断为-2，余数=-11-(-8)=-3。"],
 ["若 int x 很大，表达式 (long long)(x*x) 能保证不溢出吗？","不能，乘法本身仍按int执行","能，因为目标类型宽","只要x为正就能","须先提升某个乘数并核验宽类型也足够。"],
 M("写稳健的整数除法函数需要检查哪些条件？",["除数为0","结果类型是否可表示数学商","输出文本字体","是否所有测试只用正数"],[0,1],"除零和商越界都能造成未定义行为；测试应覆盖边界而不是限定正数。")
],[
 {key:"quotient",inputs:[[-31,6],[42,-8],[-47,-9],[51,7],[-71,11],[23,-5],[-101,12],[89,13]],solve:(a,b)=>[`C99中 int a=${a}, b=${b}; int r=a%b; r 为多少？`,a%b,`整数商向零截断为 ${Math.trunc(a/b)}，余数=${a}- (${Math.trunc(a/b)}×${b})=${a%b}。`]},
 {key:"mixed",inputs:[[9,2,5],[17,4,3],[23,6,2],[31,8,4],[47,5,3],[21,4,7],[27,5,6],[39,7,2]],solve:(a,b,c)=>[`C代码 int x=${a}, y=${b}; double z=x/y+${c}.0; z 的数值是多少？`,Math.trunc(a/b)+c,`先做整数除法 ${a}/${b}=${Math.trunc(a/b)}，再与实数${c}.0相加。`]},
 {key:"precedence",inputs:[[3,5,2,4],[9,4,3,5],[5,7,4,2],[12,3,6,7],[6,8,5,3],[7,9,8,4],[20,6,3,9],[11,5,4,8]],solve:(a,b,c,d)=>[`C整型表达式 ${a} + ${b} * ${c} - ${d} 的值？`,a+b*c-d,`先乘 ${b}×${c}=${b*c}，再加减，得 ${a+b*c-d}。`]}
]);
unit("coding","control","条件分支、循环不变式和终止",["code.branch","code.loop"],[
 ["互斥与覆盖","if/else if/else只执行首先满足的分支。由强到弱或由特例到通用排列，避免宽条件遮蔽其子集；多个独立if则可以执行多次。"],
 ["循环的四要素","初始化、继续条件、循环体、更新共同定义迭代。先列出变量序列再判断停止；空循环、重复边界与方向错误是常见缺陷。"],
 ["循环不变式","循环执行前成立、每次迭代保持、退出可推出目标的性质叫不变式。例如 sum累加a[0..i-1]，初始i=0空和为0，每轮加入a[i]再增i。"],
 ["break与continue","break跳出最近的循环；continue跳到下一次迭代（for先执行更新）。嵌套循环内break只结束内层，不能默认结束外层。"],
 ["最小反例","查找失败、计数错误、死循环时，保存最小能复现输入，手工列出每次条件与变量，检查边界及更新，修复后用旧例和反例做回归。"]
],[
 ["if(score>=60) ... else if(score>=90) ... 为何90分不走优秀分支？","前一个宽条件已为真，后一个分支不可达","else if必先于if执行","90小于60","先判断更严格的90，再判断60。"],
 ["for(int i=0;i<5;i++){if(i==2)continue; count++;} count初始0，哪项正确？","count为4","count为5","循环在i=2结束","continue跳过当次体余下工作，仍正常更新。"],
 ["嵌套for内层遇到break，默认结束哪个循环？","最近的内层循环","两层循环全部结束","下一轮外层也必跳过","break只退出当前最近的循环。"],
 ["循环不变式最有价值的用途是什么？","证明迭代过程保持正确关系","保证代码必然没有输入错误","替代退出条件","还需初始化、保持和终止条件。"],
 M("下列哪些情况应作为遍历计数程序的独立边界测试？",["空集合","只有一个元素","恰好达到最大容量","只运行同一个普通输入三次"],[0,1,2],"0、1和满容量分别验证不同路径；反复同一输入不会拓展边界。")
],[
 {key:"step",inputs:[[2,17,3],[0,21,4],[5,29,5],[3,10,2],[-4,8,3],[7,30,6],[6,7,4],[10,10,2]],solve:(a,b,k)=>{let n=0,seq=[];for(let i=a;i<b;i+=k){n++;seq.push(i)}return [`for(int i=${a}; i<${b}; i+=${k}) count++; count初始0，结束为多少？`,n,`满足条件的i依次为${seq.join("、")||"无"}，共${n}次。`]}},
 {key:"sum",inputs:[[2,12,2],[3,15,3],[5,17,4],[1,14,4],[-2,9,3],[7,15,2],[4,25,5],[9,9,1]],solve:(a,b,k)=>{let sum=0,seq=[];for(let i=a;i<=b;i+=k){sum+=i;seq.push(i)}return [`int s=0; for(int i=${a};i<=${b};i+=${k}) s+=i; 结束时s是多少？`,sum,`累加 ${seq.join(" + ")}=${sum}，注意包含上边界。`]}},
 {key:"nested",inputs:[[3,5,2],[4,6,1],[5,7,3],[2,8,5],[6,4,0],[7,9,4],[3,4,3],[8,6,2]],solve:(a,b,k)=>[`int n=0; for(int i=0;i<${a};i++) for(int j=0;j<${b};j++){if(j==${k})break; n++;} n最终多少？`,a*k,`每次外循环只在j=0至${k-1}累加${k}次（k=0则不累加），共${a}×${k}=${a*k}。`]}
]);
unit("coding","debug","程序追踪、断言与可复现调试",["code.test","coding.control"],[
 ["错误分层","语法错误不能编译；运行异常发生在执行期间；逻辑错误可顺利运行却输出错误。第一步按错误类别收集编译器消息、输入、预期以及实际结果。"],
 ["追踪与断言","追踪输出用于观察分支及状态，断言用于检查开发期间应始终成立的内部条件。输入不合法仍需要显式错误处理，不能仅靠可被禁用的断言。"],
 ["定位最小变化","保留失败数据，从同一环境重现；采用二分缩小代码区间或日志定位异常最早出现的位置。不要随意同时改变多个条件导致无法归因。"],
 ["边界值与等价类","范围[a,b]至少检查a-1、a、a+1、b-1、b、b+1（不重叠时）；合法内部值另选代表。找值域、空输入、重复、极端以及非法情况。"]
],[
 ["一段程序编译成功且返回错误总分，最可能属于哪类？","逻辑错误","必定语法错误","必定网络错误","编译成功无法证明业务逻辑正确。"],
 ["输入外部文件有坏行，为什么不能只写assert(valid)？","断言可禁用，应提供明确错误处理","断言可以自动修复文件","断言能替代所有返回值","错误输入是预期运行情况，不是内部不变量。"],
 ["修复前后同时更换测试数据与实现，最大的验证问题是？","无法确认差异由哪个变化引起","一定节省测试时间","能证明所有缺陷都修复","应使用同一数据比较，再扩展测试集。"],
 ["单步调试时发现累加值首次异常在第5轮，下一步优先检查？","第5轮的输入、条件和赋值前后","把整个程序重写","只查看最终值","异常最早发生处有最直接的因果证据。"],
 M("一次可复现的错误报告应包含哪些？",["最小输入","预期和实际结果","运行环境或版本","只写不太好用"],[0,1,2],"复现信息让他人能重跑并对照。")
],[
 {key:"boundary",inputs:[[15,72,1,2],[21,88,4,1],[3,19,3,5],[104,156,1,7],[-20,12,2,4],[40,80,5,6],[60,101,0,3],[9,41,6,0]],solve:(a,b,l,r)=>[`业务规定合法整数x满足 ${a}≤x≤${b}，旧代码写成 ${a+l}≤x≤${b-r}。合法输入中有多少值被旧代码误拒绝？`,l+r,`低端漏掉${l}个，高端漏掉${r}个，合计${l+r}个；两端区间不重叠。`]},
 {key:"missing",inputs:[[0,7,2],[1,9,3],[3,12,1],[2,8,4],[4,15,2],[5,13,3],[1,17,5],[6,22,4]],solve:(a,b,k)=>[`应累加[${a},${b}]所有整数，误写为 for(i=${a}; i<=${b-k};i++) sum+=i; 正确结果比错误结果大多少？`,k*(2*b-k+1)/2,`漏掉从${b-k+1}到${b}的${k}项，和为${k}×(${b-k+1}+${b})/2=${k*(2*b-k+1)/2}。`]}
]);
unit("logic","algebra","布尔代数、真值与逻辑化简",["logic.truth","logic.combine"],[
 ["恒等与互补","A∧1=A、A∨0=A；A∧¬A=0、A∨¬A=1，重复项可消除。利用等价律化简不改变任意输入下的真假。"],
 ["吸收律与分配律","A∨(A∧B)=A，A∧(A∨B)=A。分配律：A∧(B∨C)=(A∧B)∨(A∧C)；真值表可逐行验证。"],
 ["异或和等价","A⊕B为两输入不同，等价 ¬(A⊕B) 为相同。3变量异或为奇数个真时为真，不等同于恰好一个真。"],
 ["真值表的规模","n个独立布尔输入有2^n行；每次添加变量，每一旧行复制为0、1两种。组合约束会排除不可达输入，不能错误地丢掉可达反例。"]
],[
 ["表达式 A∨(A∧B)可以化简为？","A","B","A∧B","吸收律：A真时全式真，A假时全式假。"],
 ["三个输入A=B=C=1，A⊕B⊕C为？","1","0","未定义","异或逐次计算，奇数个1时为1。"],
 ["¬(A∧B) 和 ¬A∨¬B 的关系？","全部真值表行等价","仅A=B=1时不等价","等价于 ¬A∧¬B","德摩根律。"],
 ["(A∨B)∧(A∨¬B) 化简为？","A","B","¬A","分配与互补律：A∨(B∧¬B)=A。"],
 M("哪些恒等式对任意布尔A、B成立？",["A∧A=A","A∨¬A=1","A∧0=A","A∨(A∧B)=A"],[0,1,3],"幂等、互补、吸收律成立；A∧0恒为0。")
],[
 {key:"table",inputs:[[3],[4],[5],[6],[7],[8],[9],[10]],solve:n=>[`有${n}个相互独立的布尔输入，完整真值表有多少行？`,2**n,`每个输入2种取值，共2^${n}=${2**n}行。`]},
 {key:"or",inputs:[[3,1],[4,2],[5,2],[6,3],[7,1],[8,4],[9,3],[10,5]],solve:(n,k)=>[`共有${n}个独立布尔输入，其中指定${k}个变量必须全为假，其余任意。满足条件的真值表有多少行？`,2**(n-k),`${k}个固定为0，余下${n-k}自由变化，2^${n-k}=${2**(n-k)}。`]},
 {key:"exact",inputs:[[4,2],[5,1],[5,3],[6,2],[7,3],[8,2],[8,4],[9,5]],solve:(n,k)=>{let a=1;for(let j=1;j<=k;j++)a=a*(n-j+1)/j;return [`有${n}项互相独立的是非条件，恰好${k}项为真有多少种组合？`,a,`选择${k}个为真，其余为假，组合数C(${n},${k})=${a}。`]}}
]);
unit("logic","guards","短路求值、先后次序与业务守卫",["logic.combine","logic.validation"],[
 ["守卫表达式","守卫先检查操作前置条件，例如 n!=0 && total/n>=60；若n为0不求值右侧，避免除零。AND与OR的短路是语言执行语义，不是普通代数可随意交换执行次序。"],
 ["逻辑与按位不同","C中逻辑&&、||的结果为0或1且短路；&、|按二进制相应位置操作，不具备短路。例2&&1=1，2&1=0。"],
 ["规则优先级","先将自然语言拆为独立条件，再根据必须同时满足、至少一个、恰好一个等结构写括号。账号资格与例外政策可拆成小谓词。"],
 ["边界与反例","对守卫独立测试每个失效条件；已知真实授权规则必须覆盖全部必要条件，不能用任何一个满足就放行。只用虚构布尔规则，不接触真实账号。"]
],[
 ["哪条C守卫能避免divisor==0时执行除法？","divisor!=0 && total/divisor>0","total/divisor>0 && divisor!=0","divisor!=0 | total/divisor>0","需先检查非零，且使用短路逻辑与。"],
 ["C中 2&1 和 2&&1 分别为？","0与1","1与1","2与0","2=10₂、1=01₂，位与为0；非零都为真，逻辑与为1。"],
 ["A为连续输入检查，B读取数据可能产生错误；应先？","只在A成功时才执行B","无条件先读取","用A|B取代短路","先保证读取前置条件成立。"],
 ["规则需会员且未过期，例外是管理员但也必须未过期。哪式正确？","(会员∨管理员)∧未过期","会员∨(管理员∧未过期)","会员∧管理员","未过期约束覆盖两个分支。"],
 M("对逻辑守卫进行审查应注意哪些？",["左侧的前置检查","右侧是否含副作用","括号和优先级","将逻辑与按位与无条件互换"],[0,1,2],"守卫要保证顺序、短路和布尔意义一致。")
],[
 {key:"andbits",inputs:[[6,3],[12,10],[9,5],[27,14],[19,11],[42,25],[54,33],[63,18]],solve:(a,b)=>[`C中对非负整数进行按位与：${a} & ${b}，十进制值是多少？`,a&b,`二进制${a.toString(2)}与${b.toString(2)}各位同时为1才置1，结果${(a&b).toString(2)}₂=${a&b}。`]},
 {key:"orbits",inputs:[[4,3],[8,6],[13,9],[22,7],[28,17],[39,16],[41,29],[52,12]],solve:(a,b)=>[`C中对非负整数计算按位或 ${a} | ${b}，十进制结果？`,a|b,`二进制${a.toString(2)}、${b.toString(2)}每位有1即置1，结果${(a|b).toString(2)}₂=${a|b}。`]}
]);
unit("logic","testing","决策表、最小反例与条件覆盖",["logic.validation","logic.algebra"],[
 ["决策表","每列为一组条件取值，每列对应明确动作，对无法同时发生的组合标明依据，其他列必须有处理结果。规则可由决策表审查冲突与遗漏。"],
 ["判定覆盖与条件覆盖","判定覆盖要求整个判定真和假都执行；条件覆盖要求各基本条件有真和假。二者不保证对方，也不保证每种组合或独立影响。"],
 ["独立影响测试","给定D=A∧B，固定B为真，仅翻转A应改变D；固定A为真，仅翻转B也改变D。通过一组精心选择的测试确认每个条件独立影响判定。"],
 ["不存在的输入与未知","现实数据可能缺字段/未知；不要默认当真或假，先设计输入合法性与异常策略。真值表只分析定义域内的布尔输入。"]
],[
 ["规则 (A&&B) 的判定覆盖至少要求什么？","判定出现真与假","A与B每种组合均出现","仅验证两次为真","判定覆盖不等于全组合覆盖。"],
 ["检验 A&&B 中A能独立改变结果，B应固定为？","真","假","任意未知值","B假时整体一直假，A不影响结果。"],
 ["对 A||B 检验B独立影响，A固定为？","假","真","无法决定","A真时掩盖B。"],
 ["决策表中某一可达组合没有对应动作，意味着？","需求有未定义分支","该组合自动拒绝","自动沿用上一行","应明确需求或错误处理，不能自行推断。"],
 M("比较两条复杂布尔规则是否等价可使用什么方法？",["枚举全部小规模真值表","等价律化简","构造能使输出不同的反例","只检查全真一行"],[0,1,2],"枚举或等价律可以证明等价，发现反例则否定。")
],[
 {key:"missingrows",inputs:[[3,5],[4,9],[5,17],[6,30],[7,70],[8,100],[9,312],[10,800]],solve:(n,t)=>[`独立${n}个布尔变量，共已覆盖${t}组不同组合；距离完整组合覆盖还缺多少个？`,2**n-t,`完整共有2^${n}=${2**n}，差额为${2**n}-${t}=${2**n-t}。`]},
 {key:"andcoverage",inputs:[[3],[4],[5],[6],[7],[8],[9],[10]],solve:n=>[`对于${n}个独立条件的全与表达式，所有输入组合中使判定为假的有多少组？`,2**n-1,`只有全真一组使判定真，其他2^${n}-1=${2**n-1}组为假。`]}
]);
unit("arrays","layout","连续存储、地址计算与二维数组",["array.index"],[
 ["元素地址","固定大小为s字节的连续数组，索引i的地址=起始地址+i×s；i在0至n-1。C允许计算指向尾后一个元素的地址用于比较，但不能解引用。"],
 ["二维排列","C二维数组按行优先排列，a[R][C]有R行C列，元素(i,j)相对字节偏移=(i×C+j)×sizeof(element)。每行连续。"],
 ["行跨度与边界","一行有C个元素，行跨度为C×s。即使平面内某偏移落在物理存储中，a[i][C]仍不是合法列下标；不要以字节数代替维度检查。"],
 ["大小与实际长度","数组容量是能容纳数，实际可用长度是当前数据数。sizeof(a)仅在a仍为数组对象时返回整体字节数；传入函数的数组参数常调整为指针，需显式传长度。"]
],[
 ["a[3][4]按C行主序排列，a[1][2]前有多少元素？","6","5","7","第1行前4项，再偏移2，共6。"],
 ["长度N的数组，合法访问最后一个元素的下标？","N-1（N>0）","N","固定为1","索引从0开始；若N=0没有合法元素。"],
 ["可否解引用数组尾后指针？","不能","只要后面内存空闲就能","数组尾后总为0","尾后位置只能作有限的指针运算/比较，不是元素。"],
 ["函数参数 int arr[] 常调整为何种类型？","int*","整个数组值拷贝","自动附带长度的对象","C数组参数调整为指针，长度需额外提供。"],
 M("二维数组索引合法需要哪些条件？",["0≤i<R","0≤j<C","仅i×C+j<R×C即可","元素类型大小符合地址计算"],[0,1,3],"必须分别验证行列；平面偏移在范围不能证明列合法。")
],[
 {key:"addr",inputs:[[1000,4,9],[2048,2,11],[4096,8,7],[6000,1,23],[8192,4,17],[9000,8,3],[12000,2,45],[20000,4,29]],solve:(base,s,i)=>[`连续数组首地址${base}，元素${s}字节，长度至少${i+1}。下标${i}的元素首地址（十进制）是多少？`,base+s*i,`${base}+${i}×${s}=${base+s*i}。`]},
 {key:"matrix",inputs:[[4,7,2,3,4],[5,6,3,5,2],[3,12,1,8,8],[8,5,7,2,4],[6,9,2,7,1],[7,7,4,6,4],[9,3,5,2,8],[12,8,11,7,2]],solve:(r,c,i,j,s)=>[`C数组a[${r}][${c}]按行主序，元素${s}字节。a[${i}][${j}]首地址相对整个数组起始地址的字节偏移？`,(i*c+j)*s,`(${i}×${c}+${j})×${s}=${(i*c+j)*s}字节。`]},
 {key:"rowstride",inputs:[[5,11,4],[7,9,2],[6,15,8],[3,21,1],[10,4,4],[9,8,8],[12,7,2],[6,18,4]],solve:(r,c,s)=>[`数组a[${r}][${c}]连续行主序存储，每元素${s}字节；从a[0][0]到a[1][0]的地址差（字节）是多少？`,c*s,`一行包含${c}个元素，行跨度${c}×${s}=${c*s}字节。`]}
]);
unit("arrays","algorithms","遍历、查找、原地更新与复杂度",["array.loop"],[
 ["线性查找","从索引0检查目标，成功可提前结束，失败须检查所有有效元素。最坏比较n次；第k个（1起算）命中比较k次。"],
 ["有序数组的二分","升序数组可比较中间元素，排除一半候选，可用闭区间[l,r]，l>r表示找不到。每次更新应排除已比较的mid，避免死循环。"],
 ["原地移动与稳定性","删除中间位置需向左覆盖后续元素；插入时从尾部向右移动，避免先覆盖还未搬的数据。相同关键字的原相对次序是否保持称稳定性。"],
 ["读写次数与性能","顺序扫描处理每项一次，时间O(n)。两层对所有元素配对可达O(n²)。空间成本区分原数组与额外存储；固定额外变量O(1)。"]
],[
 ["只在有序数组才能采用哪种常见搜索？","二分搜索","线性扫描","遍历计数","二分利用排序单调性排除一半。"],
 ["在数组中间插入元素，且已有空容量，向右移动应从何处开始？","末尾往插入位置","插入位置往末尾","任意位置同时覆盖","逆序搬移避免覆盖尚未复制的元素。"],
 ["搜索目标不在无序数组，线性查找最坏必须比较？","所有实际有效元素","只首和尾","一半元素","没有顺序信息不能提前确认所有剩余均无目标。"],
 ["原地反转数组典型操作是什么？","交换两端并向中间收缩","逐项覆盖为最后一个元素","每次复制整个数组","两指针交换可做到常数额外空间。"],
 M("对二分查找循环进行正确性审查应确认哪些？",["数组排序条件","更新区间排除已检查mid","未找到时正确退出","每轮直接把l和r都加1"],[0,1,2],"排序、区间不变式和严格收缩都有必要。")
],[
 {key:"search",inputs:[[10,8,5],[15,1,0],[22,17,9],[8,8,2],[30,29,7],[16,9,4],[12,5,1],[25,19,11]],solve:(n,k,skip)=>[`无序数组已有${n}项，目标第一次出现在第${k}个（从1算）。从第${skip+1}个开始线性查找，找到即停；执行多少次等值比较？`,k-skip,`搜索范围从第${skip+1}项开始，至第${k}项首次命中，比较${k}-${skip}=${k-skip}次。`]},
 {key:"insert",inputs:[[8,3],[12,0],[6,6],[10,7],[5,1],[17,9],[15,14],[20,10]],solve:(n,i)=>[`数组当前有效元素${n}个，有至少一个空位，在下标${i}插入一项（0≤i≤n），为保持相对顺序需要右移原元素多少个？`,n-i,`从原来最后的${n-1}到${i}需要右移，元素数${n}-${i}=${n-i}。`]},
 {key:"pair",inputs:[[5],[8],[12],[16],[21],[32],[40],[64]],solve:n=>[`长度${n}的数组中，每一对不同下标只比较一次（i<j），共比较多少对？`,n*(n-1)/2,`配对数${n}×(${n}-1)/2=${n*(n-1)/2}。`]}
]);
unit("arrays","bounds","容量管理、边界安全与测试设计",["array.boundary","arrays.layout"],[
 ["容量、长度、不变量","设容量cap、已用长度len，始终满足0≤len≤cap；读索引i需0≤i<len，追加需len<cap。写入成功后才更新len，失败不改变原数据。"],
 ["空数组错误","计算最大值必须先检查len>0；若全是负数，不能将最大初值硬设0。用第一个有效元素初始化后从第二项遍历。"],
 ["字符串终止与空间","C字符数组保存以NUL结尾的字符串时，最多存cap-1个有效字节；显式保留终止符空间。字节不是字符计数，编码变长时要判断完整序列。"],
 ["边界测试矩阵","测试len=0、1、cap-1、cap、请求cap+1，以及非法索引-1、len。检查失败后原数据和长度保持不变，避免仅检测返回值。"]
],[
 ["int数组有效长度0，求最大值应先做什么？","返回已定义的空输入结果或错误","返回0视为最大值","访问a[0]","空数组没有最大元素，需明确接口契约。"],
 ["追加前 len==cap，合理行为？","拒绝或成功扩容后再写","先写a[len]再扩容","len立即加1","写之前保证空间。"],
 ["字符缓冲cap=8，C字符串最多可保留多少普通单字节字符？","7","8","9","保留一个NUL终止符。"],
 ["已用长度4，容量20，读取a[9]是否属于业务合法读？","不是，超过有效长度","是，未超过物理容量","一定等于0","容量和已用长度是不同不变量。"],
 M("怎样验证追加失败不会破坏已有数组？",["检查失败后的len仍等于旧值","检查旧元素值未改变","检查返回错误或拒绝","只看打印出成功"],[0,1,2],"错误路径也要验证状态不变。")
],[
 {key:"slots",inputs:[[12,9,6],[10,0,13],[20,18,4],[8,8,3],[16,5,7],[7,2,10],[30,24,8],[40,31,12]],solve:(cap,len,m)=>[`数组容量${cap}、有效长度${len}，重复追加${m}项且满时拒绝（不扩容）。成功追加多少项？`,Math.min(m,cap-len),`剩余容量${cap-len}，成功数量min(${m},${cap-len})=${Math.min(m,cap-len)}。`]},
 {key:"charbuf",inputs:[[9,3],[15,12],[21,17],[17,4],[33,26],[10,9],[24,5],[12,0]],solve:(cap,used)=>[`char缓冲区容量${cap}字节，已有${used}个单字节字符及NUL。还可追加多少个单字节字符且保持NUL终止？`,cap-used-1,`${cap}-${used}-1=${cap-used-1}，最后一字节保留终止符。`]}
]);
unit("functions","scope","栈帧概念、参数传递与变量生命周期",["fn.io"],[
 ["一调用一执行上下文","函数调用保存返回位置和必要状态，局部自动变量有调用期间的生命周期；实现常使用调用栈，但编译器可优化寄存器或内联。"],
 ["值传递与返回","C形参得到实参副本。函数修改int形参不直接改变调用者变量；返回值被调用者接收后才成为调用者结果。"],
 ["作用域与存储期","块作用域决定名字可见范围，存储期决定对象活多久。自动局部变量每次进入重新创建；static局部变量名字仍为局部但其对象在程序执行期间存续。"],
 ["重入与共享状态","隐藏的可变全局或静态数据可能让同样输入得到不同输出，增加测试和并发风险。优先明确状态所有者，从函数参数传入必需输入。"]
],[
 ["int f(int x){x+=2;return x;} int a=5; f(a); a最后为？","5","7","2","C形参按值传递，未接收返回值。"],
 ["C函数局部的static int counter，会发生什么？","对象贯穿程序执行，下一次调用可读上次的值","每次进入都重新分配并置0","全局任意函数都能直接访问其名字","静态存储期与局部作用域不同。"],
 ["函数内部声明同名局部变量，如何影响外部同名变量？","内层名字遮蔽外层，不直接修改外层","外层对象自动删除","外层变量永远等于内层","名字查找与对象生命周期是独立概念。"],
 ["隐藏全局计数且不重置会让单元测试产生什么风险？","测试顺序影响结果","使所有测试独立","确保函数是纯函数","共享可变状态需要初始化与隔离。"],
 M("哪几项属于明确函数契约的组成部分？",["合法输入","返回值语义","可能副作用","仅函数名字的字体"],[0,1,2],"接口需要描述输入输出和可观察状态变化。")
],[
 {key:"value",inputs:[[5,3,4],[7,4,2],[10,-2,5],[3,9,6],[12,1,7],[8,-3,8],[11,2,9],[6,5,10]],solve:(a,b,k)=>[`int f(int x){x+=${b};return x*${k};} int a=${a}; int r=f(a); r+a 为多少？`,(a+b)*k+a,`f里的x为副本，返回(${a}+${b})×${k}；调用者a仍${a}，相加得${(a+b)*k+a}。`]},
 {key:"static",inputs:[[1,3,4],[0,2,5],[3,4,2],[2,5,3],[7,2,6],[4,3,7],[6,1,8],[10,-1,4]],solve:(start,inc,n)=>[`int f(){static int x=${start}; x+=${inc}; return x;} 同一次程序连续调用f共${n}次，第${n}次返回多少？`,start+inc*n,`static变量只初始化一次，${start}+${n}×(${inc})=${start+inc*n}。`]}
]);
unit("functions","contracts","前置后置条件、错误传播与职责拆分",["fn.design"],[
 ["前置与后置条件","调用者满足前置条件（例如输入不为空、长度合法），实现保证后置条件（例如结果在给定范围、状态一致）。外部输入不能只假定合法；接口需规定错误结果。"],
 ["状态变更与失败","更新多个字段时先检查全部前置，再执行修改；失败应明确哪些状态仍未变或能恢复。返回值应区别合法的0和失败。"],
 ["职责与依赖","把计算从读文件、显示、保存中分离，计算函数便于独立测试；依赖外部服务可将接口传入，实现手工替代或模拟，不把真实服务当单元测试。"],
 ["结果与错误码","错误码需要被检查并向上层传播，不能把失败当成功。接口设计统一约定，避免把错误结果继续输入后续计算。"]
],[
 ["函数计算平均值，n==0时最可靠契约是？","明确返回错误或约定无结果","返回任意一个数","仍执行sum/n","平均值需要非零分母，调用者可处理失败。"],
 ["更新两个计数器，第二次校验可能失败，如何避免部分提交？","先校验所有条件再一致更新","先更新第一个，失败忽略","直接将异常打印为空","避免破坏跨字段不变量。"],
 ["计算总分函数直接弹窗并读文件的主要工程问题？","计算与I/O耦合，难隔离测试","函数一定更快","计算结果总是正确","将副作用与纯计算职责分离。"],
 ["成功可能返回0时，如何表示失败更清晰？","另设状态标记并区分结果","把0一律当错误","任意用0掩盖失败","成功的合法值不能与失败状态混淆。"],
 M("审查模块接口应关注哪些？",["输入合法范围","异常和错误码约定","失败是否保持状态一致","把错误码全部丢弃"],[0,1,2],"调用双方必须对失败语义有一致理解。")
],[
 {key:"budget",inputs:[[60,12,5],[90,25,4],[100,18,6],[45,7,8],[80,16,6],[250,60,5],[120,11,12],[50,20,3]],solve:(budget,fee,n)=>[`checkout(budget,fee,n)规定余额足够才一次扣减fee*n，否则返回原余额且标记失败。余额${budget}，单价${fee}，数量${n}。返回的余额多少？`,budget>=fee*n?budget-fee*n:budget,`${fee}×${n}=${fee*n}；${budget>=fee*n?"足够，扣减得"+(budget-fee*n):"不足，原余额保持"+budget}。`]},
 {key:"checkedadd",inputs:[[80,15,100],[95,10,100],[0,20,12],[45,7,48],[5,3,12],[23,17,40],[199,8,200],[60,25,100]],solve:(x,d,m)=>[`函数约定只有x+d不超过上限才提交更新，否则保持x；x=${x}，增加${d}，上限${m}。调用后x的值？`,x+d<=m?x+d:x,`新值${x+d}${x+d<=m?"在范围，提交":"超限，保持"+x}。`]}
]);
unit("functions","quality","单元测试、回归、依赖隔离与覆盖率",["fn.test","functions.contracts"],[
 ["AAA结构","Arrange准备输入与依赖，Act执行被测单位，Assert验证结果与副作用。不让测试依赖运行顺序或真实网络。"],
 ["等价类和边界","按需求把输入划为行为相同的类，挑代表和值域边界，明确每个断言的预期。边界特别容易发生<与<=混淆。"],
 ["回归与特征测试","先复现旧缺陷并写失败测试，再修复并使该测试通过，同时重跑原有测试。旧行为若不清楚，可先冻结经确认的关键行为。"],
 ["覆盖率的局限","语句覆盖=已执行语句/总可执行语句，分支覆盖=走过的分支/总分支。高覆盖度不能证明断言质量、异常路径或需求均正确。"]
],[
 ["AAA中Assert作用？","核对实际结果与期望","准备依赖","只执行函数而不判断","断言必须检查可观察证据。"],
 ["修改旧函数后重跑现有测试目的？","检测回归","证明永远没有缺陷","使代码自动变快","回归测试只覆盖所定义场景。"],
 ["某分支执行过，但测试没有断言任何结果，能说明正确吗？","不能","有覆盖即正确","执行一次即验收","覆盖只说明经过代码，不能证明行为。"],
 ["依赖系统时间的单元测试如何稳定复现？","注入可控制时钟","只在凌晨随机执行","删除时间测试","依赖隔离提供确定输入。"],
 M("导致单元测试不稳定的常见依赖有哪些？",["真实网络状态","未固定的随机数","跨测试共享的可变变量","显式传入的固定输入"],[0,1,2],"真实环境、随机与共享状态会造成非确定性。")
],[
 {key:"coverage",inputs:[[40,30],[50,43],[80,60],[100,79],[120,90],[200,156],[160,128],[250,215]],solve:(total,hit)=>[`报告显示${total}条可执行语句中有${hit}条被执行。语句覆盖率为百分之多少（只填数值）？`,hit/total*100,`${hit}/${total}×100%=${hit/total*100}%。`]},
 {key:"branches",inputs:[[8,5],[12,9],[16,12],[20,14],[24,10],[30,22],[32,18],[40,27]],solve:(total,hit)=>[`待测试模块存在${total}个可执行分支结果，目前已覆盖${hit}个不同结果，至少还有多少个分支结果未覆盖？`,total-hit,`${total}-${hit}=${total-hit}，每个未覆盖结果至少需要执行一次。`]}
]);
for(const register of extras)register(unit,M);
return units;
});
