// face.js - cara numa esfera falsa: yaw (virar), nod (cima/baixo); tudo sao numeros -> qualquer emocao mistura com qualquer outra
const {PI,TAU,D,clamp,lerp,smooth,ell,mixv,hash,poly,blob}=require('./core');
// eo abertura dos olhos | big esclera grande | lid palpebra | ll bochecha | arc olho fechado (+1 feliz ^, -1 dorme) | br/ba sobrancelha altura/angulo (+zangado) | bs assimetria
// mo boca abre | mw largura | mc curva | mr redonda | mt dentes | mk lingua | ms torta | pu pupila | extras: blush tear sob sweat star heart swirl spark vein gloom
const N={eo:1,big:0,lid:0,ll:0,arc:0,br:0,ba:0,bs:0,mo:0,mw:.8,mc:.35,mr:0,mt:0,mk:.5,ms:0,pu:1,blush:0,tear:0,sob:0,sweat:0,star:0,heart:0,swirl:0,spark:0,vein:0,gloom:0,shiver:0};
const EX={neutral:{},happy:{mc:.9,mw:.95,br:.25,ll:.15},joy:{mo:.62,mc:1,mw:1.1,mt:1,br:.55,ll:.25},laugh:{eo:0,arc:1,mo:.85,mc:1,mw:1.15,mt:1,br:.6},
 smirk:{lid:.38,mc:.6,mw:.7,ms:.9,ba:.35,bs:.6},sad:{ba:-.9,br:.15,mc:-.75,mw:.6,lid:.18},cry:{eo:0,arc:-1,ba:-1,br:.2,mo:.6,mc:-.9,mw:1,mt:.2,tear:1},
 sob:{eo:0,arc:1,ba:-1,br:.3,mo:.95,mc:-.85,mw:1.15,mt:.4,sob:1,shiver:.6},angry:{ba:1,br:-.35,mc:-.7,mw:.7,lid:.2},rage:{ba:1.15,br:-.3,big:.55,pu:.7,mo:.8,mc:-.75,mw:1.15,mt:1,vein:1},
 shock:{big:1,pu:.6,br:1,mo:.62,mr:.9,mw:.62,mc:-.1},jaw:{big:1.15,pu:.42,br:1.15,mo:1.45,mr:.45,mw:.95,mc:-.15,mt:.3},scared:{big:1,pu:.4,br:.8,ba:-.8,mo:.35,mc:-.6,mw:1,mt:1,sweat:1,shiver:1,gloom:.6},
 worried:{ba:-.7,br:.4,mc:-.35,mw:.5,sweat:1},think:{br:.35,bs:.9,mc:-.15,mw:.42,ms:-.7,lid:.12},confused:{big:.25,br:.35,bs:-1,ba:-.2,mc:-.3,mw:.45,ms:.8},
 sleepy:{lid:.68,br:-.15,mc:0,mw:.35},asleep:{eo:0,arc:-1,mo:.22,mr:1,mw:.4,mc:0},stars:{big:1,star:1,br:.9,mo:.75,mc:1,mw:1.1,mt:1,blush:.6},love:{big:1,heart:1,br:.6,mc:1,mw:.9,mo:.3,blush:1},
 blushy:{eo:0,arc:1,mc:.7,mw:.5,blush:1,br:.3},bored:{lid:.5,mc:-.15,mw:.7,br:-.2},smug:{eo:0,arc:-1,mc:.7,ms:.5,mw:.75,br:.4},dizzy:{big:1,swirl:1,mo:.25,mc:-.4,mw:.8,ba:-.4},
 determined:{ba:.75,br:-.15,mc:-.25,mw:.75},plead:{big:.75,spark:1,pu:1.35,ba:-1,br:.5,mc:-.4,mw:.35},disgust:{lid:.35,ba:.4,bs:.5,mo:.2,mc:-.8,mw:.8,mk:1,ms:-.5},wink:{eo:1,wink:1,mc:.9,ms:.4,mo:.2,mw:.85,br:.3},yum:{eo:0,arc:1,mc:1,mw:.8,blush:.5,br:.4,tongue:1},bite:{eo:0,arc:1,mo:1.25,mc:.5,mw:1.05,mt:.7,br:.55}};
const getEx=n=>typeof n==='string'?{...N,wink:0,tongue:0,...EX[n]||(()=>{throw Error('expressao? '+n)})()}:{...N,wink:0,tongue:0,...(n.base?EX[n.base]:{}),...n};
const RED='#e5484d',DARK='#4b0f1d',TONG='#f0757a',BLUE='#58b7f2';
function drawFace(G,R,yaw,nod,F,gaze,t,o={}){
  if(G.halo)return;const c=G.c,lw=R*.085,ink=o.ink||G.ink;
  const P=(ax,ay)=>{const a=yaw+ax,b=ay+nod;return[R*.97*Math.sin(a)*Math.cos(b),-R*.97*Math.sin(b),Math.max(0,Math.cos(a))]};
  c.save();if(o.only==='brow'){c.beginPath();c.rect(-R*1.05,-R*1.5,R*2.1,R*3);c.clip()}else{c.beginPath();o.clip(c);c.clip()}
  if(o.only!=='brow'){
  if(F.gloom>.02){const g=c.createLinearGradient(0,-R,0,R*.3);g.addColorStop(0,`rgba(70,90,200,${.55*F.gloom})`);g.addColorStop(1,'rgba(70,90,200,0)');c.fillStyle=g;c.fillRect(-R*1.3,-R*1.3,R*2.6,R*2)}
  // bochechas
  if(F.blush>.02)for(const s of[-1,1]){const p=P(s*.72,-.24);if(p[2]>.12){c.fillStyle=`rgba(255,110,130,${.42*F.blush})`;c.beginPath();c.ellipse(p[0],p[1],R*.17*p[2],R*.1,0,0,TAU);c.fill();c.strokeStyle=`rgba(230,60,90,${.7*F.blush})`;c.lineWidth=R*.03;for(let i=-1;i<2;i++){c.beginPath();c.moveTo(p[0]+(i*.07+.03)*R*p[2],p[1]-R*.05);c.lineTo(p[0]+(i*.07-.03)*R*p[2],p[1]+R*.05);c.stroke()}}}
  if(o.freckles)for(const s of[-1,1])for(let i=0;i<3;i++){const p=P(s*(.52+.13*i),-.17-(i%2)*.09);if(p[2]>.15){c.fillStyle='#d98a5a';c.beginPath();c.arc(p[0],p[1],R*.024,0,TAU);c.fill()}}
  // boca
  const mp=P(.0,-.5),k=lerp(1,mp[2],.75),w=R*.44*F.mw*k,h=R*.62*F.mo,cv=F.mc,sk=F.ms*R*.1,mx=mp[0]+F.ms*R*.05,my=mp[1]-h*.18;
  if(h<R*.045){G.line(lw,ink,c=>{c.moveTo(mx-w,my-cv*R*.13+sk);c.quadraticCurveTo(mx,my+cv*R*.2,mx+w,my-cv*R*.13-sk)});
    if(cv>.6&&!F.mr)for(const s of[-1,1])G.line(lw*.8,ink,c=>{c.moveTo(mx+s*w-R*.03*s,my-cv*R*.13-sk*s-R*.045);c.lineTo(mx+s*w+R*.035*s,my-cv*R*.13-sk*s+R*.03)});
    if(F.tongue>.5){c.fillStyle=TONG;c.beginPath();c.ellipse(mx+w*.45,my+R*.06,R*.085,R*.11,-.3,0,TAU);c.fill();c.strokeStyle=ink;c.lineWidth=lw*.7;c.stroke()}}
  else{const cp=Math.max(0,cv),cn=Math.max(0,-cv),top=my-h*lerp(.5,.06,cp)-cn*h*.15+cp*R*.02,bot=top+h*(1-cn*.12),yc=lerp(lerp(top+(bot-top)*.5,top-R*.09,cp),bot-(bot-top)*.12,cn),r=F.mr;
    const mouth=c=>{const k1=lerp(.82,1,r);c.moveTo(mx-w,yc+sk);c.bezierCurveTo(mx-w*k1,lerp(yc,top,lerp(.75,1,cn))+sk*.6,mx-w*.55,top,mx,top);c.bezierCurveTo(mx+w*.55,top,mx+w*k1,lerp(yc,top,lerp(.75,1,cn))-sk*.6,mx+w,yc-sk);
      c.bezierCurveTo(mx+w*1.02,lerp(yc,bot,.75),mx+w*.6,bot,mx,bot);c.bezierCurveTo(mx-w*.6,bot,mx-w*1.02,lerp(yc,bot,.75),mx-w,yc+sk)};
    c.beginPath();mouth(c);c.fillStyle=DARK;c.fill();
    c.save();c.beginPath();mouth(c);c.clip();
    c.fillStyle=TONG;c.beginPath();c.ellipse(mx,bot+h*(.12-.16*F.mk),w*.72,h*.42,0,0,TAU);c.fill();
    if(F.mt>.25){c.fillStyle='#fff';const th=Math.min(h*.3,R*.15)*clamp(F.mt*1.4);c.beginPath();c.moveTo(mx-w*1.1,Math.min(top,yc)-R*.1);c.lineTo(mx+w*1.1,Math.min(top,yc)-R*.1);c.lineTo(mx+w*1.1,lerp(top+th,yc+th*.4,.5));c.quadraticCurveTo(mx,top+th*1.35,mx-w*1.1,lerp(top+th,yc+th*.4,.5));c.fill();
      if(F.mt>.8&&cn>.4){c.fillRect(mx-w,bot-th*.8,w*2,th*2)}}
    c.restore();c.beginPath();mouth(c);c.strokeStyle=ink;c.lineWidth=lw*.95;c.stroke()}
  }
  // olhos
  const blink=o.blink||0;
  [-1,1].forEach((s,i)=>{const p=P(s*.4*(o.eyeGap||1),.0);if(p[2]<.1)return;const fx=lerp(1,p[2],.85),big=F.big,wk=F.wink&&s===(yaw>=0?1:-1);
    let op=wk?0:clamp(F.eo*(1-blink),0,1.2);const arc=wk?1:(blink>.5&&F.eo>.3?-.4:F.arc);
    const rx0=R*.108*fx,ry0=R*.185,RX=R*.29*fx*(.75+.25*big),RY=R*.33*(.75+.25*big),b=clamp(big*1.0,0,1.2);
    const gx=clamp(gaze[0],-1,1),gy=clamp(gaze[1],-1,1),x=p[0]+(1-Math.min(1,b))*gx*R*.07,y=p[1]-(1-Math.min(1,b))*gy*R*.06;
    if(o.only==='brow'){}else if(op<.14){G.line(lw*1.1,ink,c=>{const ew=lerp(R*.17,R*.22,Math.min(1,b))*fx,a=arc*R*.13;c.moveTo(x-ew,y+a*.6);c.quadraticCurveTo(x,y-a*1.5,x+ew,y+a*.6)});
      if(F.sob>.5||F.tear>.5){c.strokeStyle=ink;}}
    else{const rx=lerp(rx0,RX,Math.min(1,b))*(b>1?b:1),ry=lerp(ry0,RY,Math.min(1,b))*(b>1?b:1)*op;c.save();
      // palpebras: recorte inclinado conforme a sobrancelha
      const lid=clamp(F.lid+(F.ba>.5?.12*(F.ba-.3):0)),slope=clamp(F.ba,-1,1)*s*-.32,ly=y-ry*1.15+ry*2.3*lid,ll=clamp(F.ll),by=y+ry*1.2-ry*1.4*ll*.6;
      const clipE=c=>{c.moveTo(x-rx*2,ly+slope*rx*-2-(lid<.02?R:0));c.lineTo(x+rx*2,ly+slope*rx*2-(lid<.02?R:0));c.lineTo(x+rx*2,by+R*.0+(ll<.02?R:0));c.quadraticCurveTo(x,by-(ll>.02?ry*.55:0)+(ll<.02?R:0),x-rx*2,by+(ll<.02?R:0));c.closePath()};
      c.beginPath();clipE(c);c.clip();
      if(b>.08){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle='#fff';c.fill();c.strokeStyle=ink;c.lineWidth=lw*.95;c.stroke()}
      const pr=lerp(1,F.pu*1.05,Math.min(1,b)),px=x+Math.min(1,b)*gx*rx*.42,py=y-Math.min(1,b)*gy*ry*.4,prx=rx0*1.12*pr,pry=lerp(ry0*op,rx0*1.25*pr/Math.max(.4,fx),Math.min(1,b));
      if(F.star>.5||F.heart>.5){const q=R*.2*(1+.12*Math.sin(t*14)),z=[];if(F.star>.5)for(let j=0;j<10;j++){const a=-PI/2+j*PI/5,u=j%2?q*.45:q;z.push([x+Math.cos(a)*u*fx,y+Math.sin(a)*u])}
        c.fillStyle=F.star>.5?'#ffc928':RED;c.beginPath();if(F.star>.5)poly(z,1)(c);else{const u=q*.95;c.moveTo(x,y+u);c.bezierCurveTo(x-u*1.7*fx,y-u*.1,x-u*.9*fx,y-u*1.3,x,y-u*.35);c.bezierCurveTo(x+u*.9*fx,y-u*1.3,x+u*1.7*fx,y-u*.1,x,y+u)}c.fill();c.strokeStyle=ink;c.lineWidth=lw*.6;c.stroke()}
      else if(F.swirl>.5){c.strokeStyle=ink;c.lineWidth=lw*.6;c.beginPath();for(let a=0;a<14;a+=.3){const q=a*rx*.065;c.lineTo(x+Math.cos(a+t*9*s)*q,y+Math.sin(a+t*9*s)*q*ry/rx)}c.stroke()}
      else{c.fillStyle=ink;c.beginPath();c.ellipse(px,py,prx,pry,0,0,TAU);c.fill();
        c.fillStyle='#fff';c.beginPath();c.ellipse(px+prx*.25,py-pry*.42,prx*.34,pry*.28,0,0,TAU);c.fill();
        if(F.spark>.5){const q=1+.18*Math.sin(t*22+i);c.beginPath();c.ellipse(px+prx*.2,py-pry*.38,prx*.46*q,pry*.4*q,0,0,TAU);c.ellipse(px-prx*.38,py+pry*.42,prx*.24,pry*.2,0,0,TAU);c.fill();c.fillStyle='rgba(120,190,255,.75)';c.beginPath();c.ellipse(px,py+pry*.75,prx*.75,pry*.22,0,0,TAU);c.fill()}}
      c.restore();
      if(lid>.05){G.line(lw,ink,c=>{const q=rx*(b>.3?1.0:1.5);c.moveTo(x-q,ly-slope*q);c.lineTo(x+q,ly+slope*q)})}
      if(o.lashes&&op>.5){const e=s*(rx+R*.0);for(let j=0;j<2;j++)G.line(lw*.75,ink,c=>{c.moveTo(x+e*.75,y-ry*(.62-.3*j));c.lineTo(x+e*.75+s*R*.1*fx,y-ry*(.62-.3*j)-R*(.075-.03*j))})}}
    if(o.only!=='brow')return;
    const by=y-lerp(ry0,RY,Math.min(1,b))-R*(.13+.1*F.br)-(F.bs*s>0?Math.abs(F.bs)*R*.1:0),bl=R*.19*fx,a=clamp(F.ba,-1.2,1.2)*R*.115*s;
    G.line((o.brow||1)*lw*1.25,o.browC||ink,c=>{c.moveTo(p[0]-bl,by+a);c.quadraticCurveTo(p[0],by-R*.05*(1-Math.abs(F.ba)*.7),p[0]+bl,by-a)});
  });
  c.restore();
}
// lagrimas, suor, veia... desenhados por cima de tudo
function faceFx(G,R,yaw,nod,F,t){if(G.halo)return;const c=G.c,ink=G.ink;const X=ax=>R*.97*Math.sin(yaw+ax);
  const drop=(x,y,s,a=0)=>G.at(x,y,a,s,s,()=>G.s(BLUE,.22,c=>{c.moveTo(0,-1.3);c.bezierCurveTo(.4,-.5,.8,0,.8,.45);c.bezierCurveTo(.8,1.3,-.8,1.3,-.8,.45);c.bezierCurveTo(-.8,0,-.4,-.5,0,-1.3)}));
  if(F.sob>.3)for(const s of[-1,1]){const x0=X(s*.45),y0=-R*.02;c.lineCap='round';
      G.tube(R*.13,BLUE,c=>{c.moveTo(x0,y0);c.quadraticCurveTo(x0+s*R*.12,y0+R*.35,x0+s*R*(.16+.03*Math.sin(t*30)),R*.86)},R*.045);
      c.strokeStyle='#d8f1ff';c.lineWidth=R*.035;c.beginPath();c.moveTo(x0+s*R*.02,y0+R*.1);c.quadraticCurveTo(x0+s*R*.12,y0+R*.4,x0+s*R*.15,R*.7);c.stroke();
      for(let i=0;i<4;i++){const u=(t*2.1+i/4+(s>0?.13:0))%1,vx=.9+.6*hash(i+s*3+Math.floor(t*2.1+i/4+(s>0?.13:0)));drop(x0+s*R*(.2+vx*u*1.15),y0-R*(1.35*u-2.3*u*u)-R*.05,R*.085*(1-u*.35),s*(u-.35)*1.6)}}
  else if(F.tear>.3)for(const s of[-1,1]){const u=(t*1.1+(s>0?.4:0))%1;drop(X(s*.5),R*(.05+.8*u*u),R*.1*Math.min(1,u*5))}
  if(F.sweat>.3){const u=(t*.7)%1,s=yaw>=0?-1:1;drop(s*R*.72,-R*.5+R*.45*u,R*.12*Math.min(1,u*6)*F.sweat,s*.2)}
  if(F.vein>.3){const q=1+.15*Math.sin(t*20);G.at((yaw>=0?-1:1)*-R*.55,-R*.78,.2,q,q,()=>{for(let i=0;i<4;i++){c.save();c.rotate(i*PI/2);G.line(R*.075,RED,c=>{c.moveTo(R*.05,R*.2);c.quadraticCurveTo(R*.06,R*.06,R*.2,R*.05)});c.restore()}})}
}
module.exports={N,EX,getEx,drawFace,faceFx,RED,BLUE};
