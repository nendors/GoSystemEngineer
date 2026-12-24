(function(root,register){if(typeof module==="object"&&module.exports)module.exports=register;else(root.GSEConstraintModules||(root.GSEConstraintModules=[])).push(register)})(globalThis,function(challenge){
"use strict";
// Each family has four independent constraints for the original variants 5–8.
return {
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
 ]
};
});
