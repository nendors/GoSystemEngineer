(function(root,factory){const v=factory();if(typeof module==="object"&&module.exports)module.exports=v;else root.GSEPortraits=v})(globalThis,function(){
"use strict";
const labels={calm:"平静",pleased:"满意",concerned:"皱眉",surprised:"惊讶"};
const tones=["#d8a889","#edc2a5","#b97e61","#c58f73","#f0c9aa"],hair=["#28343d","#3c3437","#5c4238","#1f4546"],cloth=["#427c78","#495d86","#ac7854","#74708e","#47738f","#8c6273"],bg=["#dcece5","#e1e7f4","#efe4d7","#e6e0ed"];
function seed(s){let h=2166136261;for(const ch of String(s)){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0}
function esc(x){return String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function portrait(id,name,expression="calm"){
 const h=seed(id),skin=tones[h%tones.length],hairColor=hair[(h>>>4)%hair.length],shirt=cloth[(h>>>8)%cloth.length],back=bg[(h>>>12)%bg.length],face=(h>>>16)%3,glasses=((h>>>19)%4===0),wave=(h>>>24)%3;
 const expr=labels[expression]?expression:"calm",eyes=expr==="surprised"?'<circle cx="24" cy="27" r="3" fill="#28343d"/><circle cx="40" cy="27" r="3" fill="#28343d"/>':expr==="pleased"?'<path d="M20 28q4-5 8 0M36 28q4-5 8 0" fill="none" stroke="#28343d" stroke-width="1.8" stroke-linecap="round"/>':'<circle cx="24" cy="27" r="2" fill="#28343d"/><circle cx="40" cy="27" r="2" fill="#28343d"/>';
 const brow=expr==="concerned"?'<path d="M19 22l9 3M37 25l9-3" stroke="#28343d" stroke-width="2" stroke-linecap="round"/>':expr==="surprised"?'<path d="M20 20h8M36 20h8" stroke="#28343d" stroke-width="1.5" stroke-linecap="round"/>':"";
 const mouth=expr==="pleased"?'<path d="M26 35q6 8 12 0" fill="none" stroke="#824b45" stroke-width="2" stroke-linecap="round"/>':expr==="concerned"?'<path d="M26 38q6-6 12 0" fill="none" stroke="#824b45" stroke-width="2" stroke-linecap="round"/>':expr==="surprised"?'<ellipse cx="32" cy="36" rx="3.1" ry="3.7" fill="#824b45"/>':'<path d="M28 36h8" stroke="#824b45" stroke-width="2" stroke-linecap="round"/>';
 const hairPath=wave===0?"M13 24Q9 1 32 3Q55 3 51 26L44 17Q26 21 16 16Z":wave===1?"M12 29V18Q12 3 31 3Q53 2 53 22L47 28L45 15Q28 4 17 21Z":"M12 27Q8 6 28 3Q46 0 53 18L48 26L44 15L35 19L26 13L15 26Z";
 return '<svg class="role-portrait" viewBox="0 0 64 70" role="img" aria-label="'+esc(name+" · "+labels[expr])+'" data-expression="'+expr+'"><rect width="64" height="70" rx="10" fill="'+back+'"/><path d="M4 70V61Q7 49 24 46H40Q58 49 60 61V70" fill="'+shirt+'"/><path d="M25 42h14v9l-7 6-7-6z" fill="'+skin+'"/><ellipse cx="32" cy="26" rx="'+(face===0?17:face===1?19:16)+'" ry="21" fill="'+skin+'"/><path d="'+hairPath+'" fill="'+hairColor+'"/>'+brow+eyes+mouth+(glasses?'<g fill="none" stroke="#536273" stroke-width="1.1"><rect x="17" y="23" width="14" height="9" rx="3"/><rect x="33" y="23" width="14" height="9" rx="3"/><path d="M31 27h2"/></g>':"")+'<path d="M25 50l7 7 7-7" fill="none" stroke="#f5f6ef" stroke-width="1.5"/></svg>'
}
return{portrait,labels};
});
