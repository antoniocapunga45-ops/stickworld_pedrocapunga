// chars.js - elenco: cabelos, chapeus, roupas. Cada ficha e so dados + pequenas funcoes de desenho.
const {PI,TAU,D,clamp,lerp,poly,blob,ell,shade,hash}=require('./core');
// calota sobre a cabeca (cabelo, gorro, bone): linha da testa y; side = queda dos lados de frente; back = queda atras quando vira
const cap=(R,yaw,{y=-.4,side=-.2,back=.35,g=1.05,up=1}={})=>{const s=Math.sin(yaw),l=lerp(lerp(side,back,Math.max(0,s)),y,Math.max(0,-s)*.8),r=lerp(lerp(side,back,Math.max(0,-s)),y,Math.max(0,s)*.8);
  const aL=PI-Math.asin(clamp(l/g,-.98,.98)),aR=TAU+Math.asin(clamp(r/g,-.98,.98));const L=[R*g*Math.cos(aL),R*g*Math.sin(aL)],Q=[R*g*Math.cos(aR),R*g*Math.sin(aR)],M=[s*R*.62,R*y];
  const line=(c,first)=>{c.bezierCurveTo(lerp(Q[0],M[0],.55),lerp(Q[1],M[1],.95),lerp(M[0],Q[0],.3),M[1],M[0],M[1]);c.bezierCurveTo(lerp(M[0],L[0],.3),M[1],lerp(L[0],M[0],.55),lerp(L[1],M[1],.95),L[0],L[1])};
  return{L,Q,M,path:c=>{c.moveTo(...L);c.save();c.scale(1,up);c.arc(0,0,R*g,aL,aR);c.restore();c.lineTo(...Q);line(c);c.closePath()},line:c=>{c.moveTo(...Q);line(c)}}};
// nuvem de caracois com contorno unico
const cloud=(G,col,cs,lw,hi)=>{const c=G.c;const f=(e,st)=>{c.beginPath();for(const q of cs){c.moveTo(q[0]+q[2]+e,q[1]);c.arc(q[0],q[1],q[2]+e,0,TAU)}c.fillStyle=st;c.fill()};
  f(lw/2+(G.halo||0)+lw/2,G.halo?'#fff':G.ink);if(G.halo)return;f(0,col);if(hi){c.strokeStyle=hi;c.lineWidth=lw*.7;for(const q of cs){if(q[3]===0)continue;c.beginPath();c.arc(q[0],q[1],q[2]*.62,PI*1.1,PI*1.6);c.stroke()}}};
const glasses=(R,col='#15131a',r=.27,fill='rgba(190,230,255,.28)')=>(G,h)=>{if(G.halo)return;const p=h.P(-.42,.09),q=h.P(.42,.09),w=R*.075;
  for(const e of[p,q])if(e[2]>.12)G.s(fill,w,ell(e[0],e[1],R*r*lerp(1,e[2],.8),R*r),col);
  if(p[2]>.12&&q[2]>.12)G.line(w,col,c=>{c.moveTo(p[0]+R*r*p[2]*.95,p[1]-R*.03);c.quadraticCurveTo((p[0]+q[0])/2,p[1]-R*.1,q[0]-R*r*q[2]*.95,q[1]-R*.03)});
  const s=h.yaw>=0?p:q,k=h.yaw>=0?-1:1;if(Math.abs(h.yaw)>.12)G.line(w,col,c=>{c.moveTo(s[0]+k*R*r*Math.max(.3,s[2]),s[1]);c.lineTo(k*R*.95*Math.cos(h.yaw*.4),s[1]-R*.06)})};
const spikes=(R,yaw,col,list)=>G=>{for(const[a,b,len,w,rot]of list){const x=R*Math.sin(yaw+a)*Math.cos(b),z=Math.cos(yaw+a);if(z<-.2)continue;const y=-R*Math.sin(b);G.at(x,y,rot,1,1,()=>G.s(col,R*.05,c=>{c.moveTo(-w*R,0);c.quadraticCurveTo(-w*R*.3,len*R*.6,w*R*.2,len*R);c.quadraticCurveTo(w*R*.9,len*R*.4,w*R,0)}))}};
const ears=R=>(G,h)=>{for(const s of[-1,1]){const x=R*.99*s*Math.cos(h.yaw)+0*R,front=-s*Math.sin(h.yaw);if(front<-.55)continue;const X=lerp(x,-Math.sign(h.yaw||1)*R*.12,Math.max(0,Math.abs(Math.sin(h.yaw))-.75)*2);G.s('#fff',R*.085,ell(X,R*.02,R*.15,R*.2))}};
const S={},K='#17151d',HI='#4b475c';
const dsg=y=>y>=0?1:-1;
const strands=(G,fn,col,w,ls)=>G.clip(fn,c=>{c.strokeStyle=col;c.lineWidth=w;for(const l of ls){c.beginPath();c.moveTo(l[0],l[1]);c.bezierCurveTo(...l.slice(2));c.stroke()}});
/* KITO: bone vermelho ao contrario, sweat amarela, mochila */
S.kito={name:'Kito',R:61,scale:1.25,top:'hoodie',col:'#ffc21f',shoe:'#e8252c',shoe2:'#fff',sleeve:.8,pack:'#2b2933',thin:.95,
  back:(G,h)=>{const{R,yaw}=h;if(h.hat===false){curls(G,h,.95);return}const k=clamp(yaw*2.1,-1,1);
    G.s('#c4161f',R*.1,c=>{c.moveTo(-k*R*.55,-R*.75);c.bezierCurveTo(-k*R*1.25,-R*.55,-k*R*1.75,R*.25,-k*R*1.72,R*.72);c.bezierCurveTo(-k*R*1.66,R*.98,-k*R*1.25,R*.9,-k*R*.78,R*.42);c.closePath()});
    if(!G.halo)G.line(R*.05,'#8e0d16',c=>{c.moveTo(-k*R*1.0,-R*.28);c.quadraticCurveTo(-k*R*1.42,R*.12,-k*R*1.5,R*.62)})},
  front:(G,h)=>{if(h.hat===false){fringe(G,h);return}capRed(G,h)}};
const capRed=(G,h)=>{const{R,yaw}=h,lw=R*.1,p=cap(R,yaw,{y:-.5,side:-.32,back:.2,g:1.09,up:1.07}),d=dsg(yaw);
  G.s('#ee2a30',lw,p.path);G.clip(p.path,c=>{c.fillStyle='rgba(110,0,30,.30)';c.beginPath();c.ellipse(-d*R*1.05,-R*.35,R*.62,R*1.1,-d*.25,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.20)';c.beginPath();c.ellipse(d*R*.05,-R*.98,R*.5,R*.13,d*.12,0,TAU);c.fill();c.strokeStyle='#a90f1a';c.lineWidth=R*.05;c.beginPath();c.moveTo(-d*R*.1,-R*1.2);c.quadraticCurveTo(-d*R*.55,-R*.8,-d*R*.62,-R*.1);c.stroke()});
  const q=h.P(.12,.62),z=Math.max(.3,q[2]);G.s(K,lw*.7,c=>{c.moveTo(q[0]-R*.34*z,q[1]+R*.06);c.bezierCurveTo(q[0]-R*.34*z,q[1]-R*.42,q[0]+R*.32*z,q[1]-R*.44,q[0]+R*.33*z,q[1]+R*.04);c.closePath()});
  if(!G.halo)G.line(R*.07,'#ff6a5e',c=>{c.moveTo(q[0]-R*.3*z,q[1]+R*.13);c.quadraticCurveTo(q[0],q[1]+R*.17,q[0]+R*.3*z,q[1]+R*.11)});
  G.s('#ee2a30',lw*.7,ell(-Math.sin(yaw)*R*.18,-R*1.17,R*.1,R*.06))};
S.capRed=undefined;delete S.capRed;
/* cabelo encaracolado curto (Zeca; Kito sem bone) */
const curls=(G,h,g=1)=>{const{R,yaw,lag}=h,o=-Math.sin(yaw)*R*.2,b=[];for(let i=0;i<13;i++){const a=PI*.93+i/12*PI*1.14;b.push([o+Math.cos(a)*R*(1.02+.05*(i%2))*g-lag[0]*.12,Math.sin(a)*R*(1.0+.07*(i%2))*g-lag[1]*.1,R*(.27+.05*hash(i+2))*g])}b.push([o*.8,-R*.25,R*.98*g,0]);cloud(G,K,b,R*.09,HI)};
const fringe=(G,h)=>{const{R,yaw,lag}=h,b=[];for(let i=0;i<8;i++){const a=-1.28+i*.36;if(Math.cos(yaw*.9+a)<.12)continue;b.push([R*.98*Math.sin(yaw*.9+a)-lag[0]*.08,-R*(.7+.16*Math.cos(a*1.2)),R*(.25-.035*(i%2))])}cloud(G,K,b,R*.06,HI)};
/* ZECA: caracois, auscultadores azuis, calcoes */
S.zeca={name:'Zéca',R:61,scale:1.28,top:'tee',col:'#1f7df0',shoe:'#1f7df0',shoe2:'#fff',legs:{c:'#5b5c66',w:25,len:.46},phones:'#1463d8',thin:.92,back:(G,h)=>curls(G,h),front:fringe};
/* LUNA: rabo de cavalo preto, fita roxa, saia */
S.luna={name:'Luna',R:60,scale:1.22,lashes:1,top:'skirt',col:'#c45be0',col2:'#2b2933',shoe:'#9a3fd0',shoe2:'#fff',thin:.86,bag:'#a23fd6',
  back:(G,h)=>{const{R,yaw,lag}=h,k=clamp(yaw*2.1,-1,1),lx=lag[0],ly=lag[1],X=-k*R*.72,Y=-R*.78;
    const f=c=>{c.moveTo(X+k*R*.25,Y-R*.1);c.bezierCurveTo(X-k*R*.55,Y-R*.75,X-k*R*1.35-lx*.5,Y-R*.15,X-k*R*1.12-lx*1.2,Y+R*1.05-ly*.5);c.bezierCurveTo(X-k*R*1.02-lx*1.6,Y+R*1.75-ly,X-k*R*1.3-lx*2,Y+R*2.15-ly,X-k*R*1.55-lx*2.2,Y+R*2.2-ly);c.bezierCurveTo(X-k*R*1.0-lx*2,Y+R*2.55-ly,X-k*R*.42-lx*1.5,Y+R*2.0-ly,X-k*R*.48-lx,Y+R*1.2-ly*.5);c.bezierCurveTo(X-k*R*.5-lx*.4,Y+R*.7,X-k*R*.1,Y+R*.5,X+k*R*.2,Y+R*.35);c.closePath()};
    G.s(K,R*.09,f);strands(G,f,HI,R*.05,[[X,Y,X-k*R*.8,Y-R*.1,X-k*R*.95-lx,Y+R*.6,X-k*R*.8-lx,Y+R*1.7],[X,Y+R*.1,X-k*R*.5,Y+R*.2,X-k*R*.75-lx,Y+R*.8,X-k*R*.7-lx,Y+R*1.5]]);
    G.s(K,R*.09,cap(R,yaw,{y:-.1,side:.3,back:.72,g:1.08}).path)},
  front:(G,h)=>{const{R,yaw,lag}=h,d=dsg(yaw),q=Math.abs(Math.sin(yaw));G.at(0,0,0,d,1,()=>{const g=1.08,px=R*lerp(.2,.5,q);
      const f=c=>{c.moveTo(R*g*Math.cos(-.42),R*g*Math.sin(-.42));c.arc(0,0,R*g,-.42,-PI*1.12,true);c.bezierCurveTo(-R*.95,R*.62,-R*lerp(.8,.5,q),R*.5,-R*lerp(.72,.42,q),R*.1);c.bezierCurveTo(-R*.45,-R*.05,px-R*.25,-R*.35,px,-R*.72);c.bezierCurveTo(px+R*.12,-R*.5,R*.85,-R*.6,R*g*Math.cos(-.42),R*g*Math.sin(-.42))};
      G.s(K,R*.09,f);strands(G,f,HI,R*.05,[[px-R*.05,-R*.85,-R*.2,-R*.7,-R*.55,-R*.35,-R*.72,R*.15],[px-R*.12,-R*.98,-R*.45,-R*.85,-R*.8,-R*.45,-R*.9,R*.05]]);
      const a=-PI*.80;G.at(-R*.8,-R*.8,-.75,1,1,()=>G.s('#b04be0',R*.08,c=>c.roundRect(-R*.34,-R*.12,R*.68,R*.24,R*.12)))})}};
/* MAYA: caracois grandes, laco amarelo, argolas */
S.maya={name:'Maya',R:60,scale:1.22,lashes:1,top:'dress',col:'#ffc21f',col2:'#ffd95e',shoe:'#ffc21f',shoe2:'#fff',bag:'#f0a500',thin:.95,flare:.86,
  back:(G,h)=>{const{R,yaw,lag}=h,o=-Math.sin(yaw)*R*.3,b=[];for(let i=0;i<17;i++){const a=PI*.74+i/16*PI*1.52,low=Math.max(0,Math.sin(a));b.push([o+Math.cos(a)*R*(1.14+.08*(i%2)+low*.1)-lag[0]*(.3+low),Math.sin(a)*R*1.08+R*.14-lag[1]*low*.5,R*(.31+.07*hash(i))])}b.push([o*.6,R*.05,R*1.12,0]);cloud(G,K,b,R*.09,HI);
    for(const s of[-1,1]){const e=h.P(s*1.35,-.42);if(Math.cos(yaw+s*1.35)<-.3)continue;G.line(R*.17,null,ell(e[0]+s*R*.12-lag[0]*.5,e[1]+R*.2,R*.17,R*.2));if(!G.halo)G.line(R*.09,'#ffc21f',ell(e[0]+s*R*.12-lag[0]*.5,e[1]+R*.2,R*.17,R*.2))}},
  front:(G,h)=>{const{R,yaw,lag}=h,b=[];for(let i=0;i<7;i++){const a=-1.15+i*.38;if(Math.cos(yaw*.9+a)<.1)continue;b.push([R*Math.sin(yaw*.9+a)-lag[0]*.08,-R*(.66+.17*Math.cos(a*1.2)),R*(.24-.03*(i%2))])}cloud(G,K,b,R*.05,HI);
    const p=cap(R,yaw,{y:-.92,side:-.62,back:-.5,g:1.1});G.tube(R*.17,'#ffc21f',p.line,R*.085);
    const x=Math.sin(yaw-.25)*R*.6,y=-R*1.12;G.at(x,y,-.1-yaw*.15,1,1,()=>{const w=lag[0]*.01;for(const s of[-1,1])G.s('#ffc21f',R*.085,c=>{c.moveTo(0,0);c.bezierCurveTo(s*R*.12,-R*.5,s*R*.62,-R*.62-w*R,s*R*.6,-R*.22);c.bezierCurveTo(s*R*.62,R*.1,s*R*.3,R*.12,0,0)});if(!G.halo)for(const s of[-1,1])G.line(R*.045,'#d99400',c=>{c.moveTo(s*R*.1,-R*.05);c.lineTo(s*R*.36,-R*.24)});G.s('#ffb400',R*.08,ell(0,-R*.02,R*.13,R*.12))})}};
/* PROF. ALVES */
S.alves={name:'Prof. Alves',R:58,scale:1.42,hs:[.97,1.06],top:'shirt',col:'#ffffff',col2:'#1d1b24',shoe:'#24222b',shoe2:'#55525f',sleeve:.84,legs:{c:'#2b2933',w:20},brow:1.1,thin:.95,
  back:()=>{},front:(G,h)=>{const{R}=h;glasses(R,K,.33,'rgba(190,225,255,.30)')(G,h);if(!G.halo){const p=h.P(0,.95);for(const s of[0,1])G.line(R*.045,'#a9a6b4',c=>{c.moveTo(p[0]-R*(.24-.06*s),p[1]+R*(.12*s));c.quadraticCurveTo(p[0],p[1]-R*(.07-.12*s),p[0]+R*(.24-.06*s),p[1]+R*.12*s)})}}};
/* SEU MARIO: chapeu de palha, bigode branco, jardineira */
S.mario={name:'Seu Mário',R:62,scale:1.32,hs:[1.04,.98],top:'overalls',col:'#ffffff',col2:'#1f6fe0',wide:1.25,shoe:'#4a3427',shoe2:'#2f2119',legs:{c:'#1f6fe0',w:25},sleeve:.8,brow:1.6,browC:'#77747f',browUnder:1,
  back:(G,h)=>{const{R,yaw}=h,x=-Math.sin(yaw)*R*.25;hatBrim(G,R,x,1)},
  front:(G,h)=>{const{R,yaw,F}=h,lw=R*.09,m=h.P(0,-.25),k=Math.max(.5,m[2]),o=F.mo*R*.06,x=m[0],y=m[1]-o;
    const f=c=>{c.moveTo(x,y-R*.14);c.bezierCurveTo(x+R*.3*k,y-R*.3,x+R*.62*k,y-R*.08,x+R*.8*k,y+R*.2);c.bezierCurveTo(x+R*.55*k,y+R*.3,x+R*.2*k,y+R*.24,x,y+R*.1);c.bezierCurveTo(x-R*.2*k,y+R*.24,x-R*.55*k,y+R*.3,x-R*.8*k,y+R*.2);c.bezierCurveTo(x-R*.62*k,y-R*.08,x-R*.3*k,y-R*.3,x,y-R*.14)};
    G.s('#fff',lw,f);strands(G,f,'#c3c1cd',R*.045,[[x+R*.1*k,y-R*.05,x+R*.3*k,y-R*.05,x+R*.45*k,y,x+R*.6*k,y+R*.15],[x-R*.1*k,y-R*.05,x-R*.3*k,y-R*.05,x-R*.45*k,y,x-R*.6*k,y+R*.15]]);
    const s=Math.sin(yaw)*R*.12;G.c.save();G.c.translate(0,-R*.17);G.s('#f0a63a',lw,c=>{c.moveTo(-R*.8,-R*.6);c.bezierCurveTo(-R*.78+s,-R*1.45,-R*.45+s,-R*1.62,s-R*.1,-R*1.42);c.bezierCurveTo(R*.4+s,-R*1.62,R*.76+s,-R*1.4,R*.8,-R*.6);c.closePath()});
    G.s('#7a4a24',lw*.7,c=>{c.moveTo(-R*.8,-R*.62);c.quadraticCurveTo(s*1.5,-R*.42,R*.8,-R*.62);c.lineTo(R*.79,-R*.86);c.quadraticCurveTo(s*1.5,-R*.68,-R*.79,-R*.86);c.closePath()});
    G.s('#f7b44c',lw,c=>{c.moveTo(-R*1.52,-R*.5);c.bezierCurveTo(-R*1.0,-R*.92,-R*.7,-R*.62,s*1.5,-R*.6);c.bezierCurveTo(R*.7,-R*.62,R*1.0,-R*.92,R*1.52,-R*.5);c.bezierCurveTo(R*1.1,-R*.28,R*.5,-R*.24,s*1.5,-R*.24);c.bezierCurveTo(-R*.5,-R*.24,-R*1.1,-R*.28,-R*1.52,-R*.5)});
    if(!G.halo)for(let i=-6;i<7;i++)G.line(R*.035,'#c57d22',c=>{c.moveTo(i*R*.2+s,-R*(.53+.005*i*i));c.lineTo(i*R*.215+s,-R*(.36+.004*i*i))});G.c.restore()}};
const hatBrim=(G,R,x)=>G.s('#c57d22',R*.09,ell(x,-R*.68,R*1.3,R*.24));
/* DONA ROSA */
S.rosa={name:'Dona Rosa',R:61,scale:1.12,lashes:1,top:'long',col:'#b65fd6',col2:'#e7b5f5',col3:'#9a46c0',wide:1.2,shoe:'#2b2933',shoe2:'#55525f',sleeve:.84,stoop:6,browC:'#8d8a98',
  back:(G,h)=>{const{R,yaw,lag}=h,k=clamp(yaw*2.1,-1,1),x=-k*R*.95-lag[0]*.3;const bun=(x,y,r)=>{G.s('#a9a8b2',R*.09,ell(x,y,r));if(!G.halo)G.line(R*.045,'#7b7986',c=>{for(let a=0;a<10;a+=.35)c.lineTo(x+Math.cos(a)*a*r*.085,y+Math.sin(a)*a*r*.085)})};bun(x,-R*.62,R*.44);bun(x*.45,-R*1.16,R*.3);G.s('#a9a8b2',R*.09,cap(R,yaw,{y:-.1,side:.35,back:.72,g:1.08}).path)},
  front:(G,h)=>{const{R,yaw}=h,d=dsg(yaw),q=Math.abs(Math.sin(yaw));G.at(0,0,0,d,1,()=>{const g=1.08,px=R*lerp(.1,.42,q);const f=c=>{c.moveTo(R*g*Math.cos(-.2),R*g*Math.sin(-.2));c.arc(0,0,R*g,-.2,-PI*1.1,true);c.bezierCurveTo(-R*.8,R*.1,-R*.75,-R*.3,px,-R*.82);c.bezierCurveTo(px+R*.2,-R*.55,R*.9,-R*.5,R*g*Math.cos(-.2),R*g*Math.sin(-.2))};
      G.s('#bebdc7',R*.09,f);strands(G,f,'#8b8996',R*.045,[[px,-R*.92,-R*.35,-R*.8,-R*.75,-R*.45,-R*.92,R*.05],[px,-R*1.0,-R*.5,-R*.95,-R*.95,-R*.5,-R*1.02,-R*.1],[px+R*.1,-R*.9,R*.4,-R*.85,R*.75,-R*.7,R*.95,-R*.35]])});glasses(R,K,.3,'rgba(255,255,255,.35)')(G,h)}};
/* VITOR: cabelo espetado, t-shirt vermelha */
S.vitor={name:'Vítor',R:60,scale:1.33,top:'tee',col:'#e8252c',shoe:'#e8252c',shoe2:'#fff',sleeve:.36,legs:{c:'#2b2933',w:24,len:.42},brow:1.35,
  back:(G,h)=>{const{R,yaw}=h;G.s(K,R*.09,cap(R,yaw,{y:-.1,side:.0,back:.45,g:1.06}).path)},
  front:(G,h)=>{const{R,yaw,lag}=h,d=dsg(yaw),q=Math.abs(Math.sin(yaw)),l=clamp(lag[0]*d,-20,20)*.4;G.at(0,0,0,d,1,()=>{
      const tip=[[1.18,-.72],[.86,-1.22],[.38,-1.5],[-.18,-1.62],[-.72,-1.46],[-1.18,-1.12],[-1.42,-.62],[-1.36,-.12]],val=[[.86,-.86],[.5,-1.06],[.1,-1.14],[-.34,-1.1],[-.74,-.92],[-1.0,-.6],[-1.08,-.22]];
      const f=c=>{c.moveTo(R*.93,-R*.5);tip.forEach((t,i)=>{const p=[t[0]*R-l*(1+.3*i/4),t[1]*R-Math.abs(l)*.1];c.quadraticCurveTo((p[0]+(val[i-1]||[.95,-.55])[0]*R)/2+R*.03,(p[1]+(val[i-1]||[.95,-.55])[1]*R)/2+R*.05,...p);if(val[i])c.quadraticCurveTo(p[0]*.86,p[1]*.8,val[i][0]*R,val[i][1]*R)});c.quadraticCurveTo(-R*1.1,R*.05,-R*.98,R*.22);const e=lerp(-.72,-.4,q);c.lineTo(R*(e),R*.0);c.lineTo(R*(e+.06),-R*.36);c.lineTo(R*(e+.32),-R*.3);c.lineTo(R*(e+.5),-R*.62);c.lineTo(R*(e+.78),-R*.44);c.lineTo(R*(e+.98),-R*.68);c.lineTo(R*.72,-R*.46);c.closePath()};
      G.s(K,R*.07,f);strands(G,f,HI,R*.045,[[-R*.2,-R*.75,-R*.5,-R*.95,-R*.7,-R*1.1,-R*.75,-R*1.2],[R*.2,-R*.8,R*.15,-R*1.0,R*.1,-R*1.15,-R*.05,-R*1.3],[-R*.6,-R*.45,-R*.85,-R*.55,-R*1.0,-R*.6,-R*1.15,-R*.6]])})}};
/* POLICIA */
S.cop={name:'Officer Dias',R:62,scale:1.42,hs:[1.02,1],top:'uniform',col:'#2b4a94',col2:'#1b2f66',wide:1.2,shoe:'#1d1b24',shoe2:'#3b3946',sleeve:.5,legs:{c:'#1f346e',w:23},brow:1.6,
  back:(G,h)=>{G.s(K,h.R*.09,cap(h.R,h.yaw,{y:-.1,side:.0,back:.4,g:1.04}).path)},
  front:(G,h)=>{const{R,yaw}=h,lw=R*.09,s=Math.sin(yaw);
    if(h.F.big<.9||1){const p=h.P(-.4,.05),q=h.P(.4,.05);for(const e of[p,q])if(e[2]>.12)G.s('#1a1822',lw*.8,c=>{const w=R*.33*lerp(1,e[2],.8),y=e[1];c.moveTo(e[0]-w,y-R*.17);c.lineTo(e[0]+w,y-R*.17);c.bezierCurveTo(e[0]+w*1.05,y+R*.2,e[0]+w*.4,y+R*.3,e[0],y+R*.27);c.bezierCurveTo(e[0]-w*.5,y+R*.3,e[0]-w*1.05,y+R*.2,e[0]-w,y-R*.17)});
      if(!G.halo){for(const e of[p,q])if(e[2]>.12)G.line(R*.07,'rgba(255,255,255,.55)',c=>{c.moveTo(e[0]-R*.14,e[1]+R*.1);c.lineTo(e[0]+R*.04,e[1]-R*.09)});G.line(lw*.8,null,c=>{c.moveTo(p[0],p[1]-R*.14);c.lineTo(q[0],q[1]-R*.14);c.moveTo((yaw>=0?p:q)[0],p[1]-R*.12);c.lineTo((yaw>=0?-1:1)*R*.98,-R*.14)})}}
    G.c.save();G.c.translate(0,-R*.16);
    G.s('#223c80',lw,c=>{c.moveTo(-R*.95,-R*.5);c.bezierCurveTo(-R*1.5,-R*1.12,-R*.6,-R*1.4,s*R*.1,-R*1.38);c.bezierCurveTo(R*.6,-R*1.4,R*1.5,-R*1.12,R*.95,-R*.5);c.quadraticCurveTo(s*R*.4,-R*.35,-R*.95,-R*.5)});
    G.s('#14234f',lw*.8,c=>{c.moveTo(-R*.98,-R*.68);c.quadraticCurveTo(s*R*.4,-R*.5,R*.98,-R*.68);c.lineTo(R*.95,-R*.46);c.quadraticCurveTo(s*R*.4,-R*.28,-R*.95,-R*.46);c.closePath()});
    G.s(K,lw*.8,c=>{const k=.76*(1-.2*Math.abs(s));c.moveTo(s*R*.4-R*k,-R*.5);c.quadraticCurveTo(s*R*.6,-R*.36,s*R*.4+R*k,-R*.5);c.quadraticCurveTo(s*R*.8,-R*.12,s*R*.4-R*k,-R*.5)});
    const b=[s*R*.5,-R*.92],z=[];for(let j=0;j<10;j++){const a=-PI/2+j*PI/5,u=j%2?R*.11:R*.24;z.push([b[0]+Math.cos(a)*u,b[1]+Math.sin(a)*u])}G.s('#ffc928',lw*.6,poly(z,1));G.c.restore()}};
S.beanie=undefined;delete S.beanie;
module.exports={SPEC:S,cap,cloud,glasses,ears};
