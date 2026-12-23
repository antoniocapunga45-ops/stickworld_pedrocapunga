// items.js - objectos que as personagens seguram (desenhados na mao)
const{PI,TAU,ell,rr,poly,shade,D}=require('./core');
const hotdog=(G,s=1,bite=0)=>G.at(0,0,0,s,s,()=>{const lw=7/s;
  G.s('#d98a3d',lw,c=>{c.moveTo(-46,-4);c.bezierCurveTo(-50,-26,50,-26,46,-4);c.closePath()});
  G.s('#d5472e',lw*.9,c=>c.roundRect(-55,-17,110,20,10));if(!G.halo){const c=G.c;c.strokeStyle='#ff8d6b';c.lineWidth=3.5;c.beginPath();c.moveTo(-44,-12);c.lineTo(20,-12);c.stroke();c.strokeStyle='#ffd23f';c.lineWidth=6.5;c.beginPath();for(let i=0;i<=32;i++)c.lineTo(-46+i*2.9,-8+Math.sin(i*.95)*5);c.stroke()}
  G.s('#f0ad5a',lw,c=>{c.moveTo(-50,-4);c.bezierCurveTo(-54,24,54,24,50,-4);c.quadraticCurveTo(0,5,-50,-4)});if(!G.halo){G.c.strokeStyle='#ffd394';G.c.lineWidth=4;G.c.beginPath();G.c.moveTo(-36,7);G.c.quadraticCurveTo(-10,13,16,10);G.c.stroke()}});
const dollar=(G,t=0,s=1)=>G.at(0,0,0,s,s,()=>{const w=Math.sin(t*7)*4;const f=c=>{c.moveTo(-40,-20+w*.3);c.quadraticCurveTo(-14,-29+w,0,-20);c.quadraticCurveTo(18,-11-w,40,-20);c.lineTo(40,20);c.quadraticCurveTo(18,29-w,0,20);c.quadraticCurveTo(-14,11+w,-40,20);c.closePath()};G.s('#7ed08a',6,f);if(G.halo)return;G.clip(f,c=>{c.strokeStyle='#3c9a52';c.lineWidth=3;c.strokeRect(-33,-14,66,28)});G.s('#d9f7d6',2.5,ell(0,0,12),'#3c9a52');const c=G.c;c.fillStyle='#2b7a3e';c.font='21px Luckiest';c.textAlign='center';c.fillText('1',0,8)});
const poster=(G,s=1,face)=>G.at(0,0,0,s,s,()=>{const f=c=>{c.moveTo(-62,-84);c.lineTo(62,-88);c.lineTo(65,82);c.lineTo(-60,86);c.closePath()};G.s('#fff3d2',6,f);if(G.halo)return;const c=G.c;c.textAlign='center';c.fillStyle='#e5484d';c.font='26px Luckiest';c.fillText('LOST DOG',1,-55);c.fillStyle='#bfe6ff';c.fillRect(-44,-45,90,72);c.strokeStyle='#15131a';c.lineWidth=3.5;c.strokeRect(-44,-45,90,72);if(face)G.at(1,0,0,.42,.42,()=>face(G));c.fillStyle='#15131a';c.font='17px Luckiest';c.fillText('REWARD',1,46);c.fillStyle='#1f9d55';c.font='32px Luckiest';c.fillText('$5,000',1,76)});
const D1={
 hotdog:(G,o)=>{if(!o.back)return;G.at(o.dc*6,4,-.12*o.dc,o.dc<0?-1:1,1,()=>hotdog(G,.92))},
 hotdogFace:(G,o)=>{if(!o.back)return;G.at(-o.dc*4,-6,-.05*o.dc,o.dc<0?-1:1,1,()=>hotdog(G,.95))},
 hotdogUp:(G,o)=>{if(!o.back)return;G.at(0,-20,-.1,1,1,()=>hotdog(G,1.1))},
 dollar:(G,o)=>{if(!o.back)return;G.at(o.dc*8,-16,-.15*o.dc,1,1,()=>dollar(G,o.t,1.0))},
 poster:(G,o)=>{if(!o.back)return;G.at(o.dc*6,-62,.04,1,1,()=>poster(G,1.0,g=>require('./dog').headIcon(g)))},
 cane:(G,o)=>{if(!o.back)return;G.tube(6,'#a5652f',c=>{c.moveTo(o.dc*10,112);c.lineTo(0,-2);c.quadraticCurveTo(-o.dc*4,-22,-o.dc*20,-14)},4.5)},
 book:(G,o)=>{if(o.back)return;G.at(-o.dc*18,-8,0,1,1,()=>{G.s('#c0392b',6,c=>{c.moveTo(0,20);c.lineTo(-34,12);c.lineTo(-34,-34);c.lineTo(0,-24);c.lineTo(34,-34);c.lineTo(34,12);c.closePath()});G.line(4,null,c=>{c.moveTo(0,-24);c.lineTo(0,20)})})},
 phone:(G,o)=>{if(!o.back)return;G.at(0,-10,.1*o.dc,1,1,()=>{G.s('#2d3350',5,rr(-11,-24,22,42,6));G.s('#7fd3ff',0,rr(-7,-18,14,28,2))})},
 coffee:(G,o)=>{if(!o.back)return;G.at(o.dc*8,-10,0,1,1,()=>{G.s('#fff',5,poly([[-12,-16],[12,-16],[9,16],[-9,16]],1));G.s('#a5652f',0,poly([[-11,-5],[11,-5],[10,6],[-10,6]],1))})},
 beanie:(G,o)=>{if(!o.back)return;G.at(o.dc*8,0,.4,.55,.55,()=>require('./chars').SPEC.beanie(G,{R:80,yaw:.2,lag:[0,0]}))},
 wrench:(G,o)=>{if(!o.back)return;G.at(0,-18,.2*o.dc,1,1,()=>{G.tube(8,'#aab6c6',c=>{c.moveTo(0,18);c.lineTo(0,-14)},4.5);G.s('#aab6c6',4.5,c=>{c.arc(0,-24,14,-PI*.3,PI*1.3);c.lineTo(-5,-24);c.lineTo(5,-24);c.closePath()})})},
};
const draw=(G,n,o)=>{if(!D1[n])throw Error('item? '+n);D1[n](G,o)};
module.exports={draw,hotdog,dollar,poster,D1};
