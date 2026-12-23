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
const S={};
/* MILO: o heroi. gorro verde com pompom, sweat laranja */
S.milo={name:'Milo',R:80,scale:1,lashes:0,top:'hoodie',col:'#ff8a2b',legs:null,shoe:'#e9f1f5',shoe2:'#e5484d',sleeve:.72,hair:'#5b3423',
  back:(G,h)=>{const{R,yaw}=h;G.s('#5b3423',R*.09,cap(R,yaw,{y:-.1,side:.12,back:.55,g:1.07}).path)},
  front:(G,h)=>{const{R,yaw,lag}=h,hat=h.hat!==false;const lw=R*.09;
    if(hat){spikes(R,yaw,'#5b3423',[[-.55,.5,.27,.12,.35],[-.22,.54,.3,.12,.15],[.12,.55,.27,.12,-.1],[.45,.52,.24,.11,-.4]])(G);S.beanie(G,h)}
    else{const p=cap(R,yaw,{y:-.66,side:-.05,back:.55,g:1.08});G.s('#5b3423',lw,p.path);
      spikes(R,yaw,'#5b3423',[[-.75,.66,.26,.15,.5],[-.42,.72,.31,.16,.25],[-.05,.75,.31,.16,.05],[.33,.73,.29,.16,-.2],[.68,.68,.25,.14,-.5]])(G);
      for(const[a,l,r]of[[-.5,.36,-.55],[-.15,.46,-.2],[.2,.42,.18],[.5,.32,.55]])G.at(a*R,-R*1.0+Math.abs(a)*R*.16,r-lag[0]*.012,1,1,()=>{G.s('#5b3423',lw,c=>{c.moveTo(-R*.17,R*.1);c.quadraticCurveTo(-R*.06,-R*l*.5,R*.08,-R*l);c.quadraticCurveTo(R*.13,-R*l*.3,R*.17,R*.1)});});
      G.clip(p.path,c=>{c.fillStyle='#5b3423';c.fillRect(-R*1.2,-R*1.2,R*2.4,R*.5)})}}};
S.beanie=(G,h)=>{const{R,yaw,lag}=h,lw=R*.09,g='#22a06b',g2='#178053';const p=cap(R,yaw,{y:-.62,side:-.5,back:-.24,g:1.09,up:1.13});
  const px=-Math.sin(yaw)*R*.22-lag[0]*.9,py=-R*1.3-lag[1]*.35;
  cloud(G,'#fff4dc',[[px,py,R*.17],[px-R*.12,py+R*.05,R*.13],[px+R*.12,py+R*.05,R*.13],[px,py+R*.1,R*.15]],lw*.9);
  G.s(g,lw,p.path);G.clip(p.path,c=>{c.fillStyle=g2;c.beginPath();c.ellipse(-Math.sign(yaw||1)*R*1.0,-R*.7,R*.62,R*1.2,.2,0,TAU);c.fill();c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=R*.05;for(let i=-3;i<4;i++){const x=R*Math.sin(yaw+i*.36);c.beginPath();c.moveTo(px*.4,-R*1.25);c.quadraticCurveTo(x*1.1,-R*1.1,x,-R*.4);c.stroke()}});
  G.tube(R*.23,'#2cbf80',p.line,lw);if(!G.halo){const c=G.c;c.strokeStyle='#178053';c.lineWidth=R*.045;for(let i=-4;i<5;i++){const a=yaw+i*.3,z=Math.cos(a);if(z<.15)continue;const x=R*1.02*Math.sin(a),s=Math.sin(yaw),side=x*s<0?1:0,y=lerp(-R*.58,x<0?p.L[1]:p.Q[1],Math.pow(Math.min(1,Math.abs(x-p.M[0])/(R*1.05)),2.1));c.beginPath();c.moveTo(x,y-R*.08);c.lineTo(x,y+R*.08);c.stroke()}}};
/* ZOE: caracois ruivos, vestido azul-petroleo */
S.zoe={name:'Zoe',R:77,scale:.95,lashes:1,freckles:1,top:'dress',col:'#18b5b0',col2:'#fff',shoe:'#7a3ff2',shoe2:'#5b27c9',sleeve:.34,hair:'#d9512c',
  back:(G,h)=>{const{R,yaw,lag}=h,o=-Math.sin(yaw)*R*.34,b=[];for(let i=0;i<15;i++){const a=PI*.80+i/14*PI*1.4,q=i%2;const low=Math.max(0,Math.sin(a));b.push([o+Math.cos(a)*R*(1.12+.05*q)-lag[0]*(.3+low),Math.sin(a)*R*1.05+R*.08-lag[1]*low*.4,R*(.36+.06*q)])}b.push([o*.6,0,R*1.12,0]);cloud(G,'#c8431f',b,R*.09,'#f07a4d')},
  front:(G,h)=>{const{R,yaw,lag}=h,b=[];for(let i=0;i<6;i++){const a=-.95+i*.36,p=[R*1.02*Math.sin(yaw*.9+a),-R*(.74+.17*Math.cos(a*1.3))];if(Math.cos(yaw+a)<.05)continue;b.push([p[0]-lag[0]*.12,p[1],R*(.27-.03*(i%2))])}cloud(G,'#e0603a',b,R*.09,'#ff9d70');
    G.at(Math.sin(yaw-.75)*R*.95,-R*.98,-.35-yaw*.2,1,1,()=>{G.s('#ffd23f',R*.08,c=>{c.moveTo(0,0);c.bezierCurveTo(-R*.45,-R*.4,-R*.5,R*.3,0,0);c.bezierCurveTo(R*.45,-R*.4,R*.5,R*.3,0,0)});G.s('#ffb400',R*.07,ell(0,0,R*.1))})}};
/* GUS: vendedor de cachorros-quentes */
S.gus={name:'Gus',R:84,scale:1.06,hs:[1.06,.98],top:'apron',col:'#e5484d',col2:'#fff',wide:1.75,belly:1,shoe:'#3a3340',shoe2:'#28232e',legs:{c:'#40507a',w:24},sleeve:.45,hair:'#6b4326',brow:1.7,browC:'#6b4326',
  back:(G,h)=>{const{R,yaw}=h;G.s('#6b4326',R*.09,cap(R,yaw,{y:-.1,side:.05,back:.4,g:1.05}).path)},
  front:(G,h)=>{const{R,yaw,F}=h,lw=R*.09;ears(R)(G,h);const m=h.P(0,-.27),k=Math.max(.45,m[2]),o=F.mo*R*.05;
    G.s('#7b4d2c',lw,c=>{const x=m[0],y=m[1]-o;c.moveTo(x,y-R*.1);c.bezierCurveTo(x+R*.28*k,y-R*.27,x+R*.62*k,y+R*.0,x+R*.68*k,y-R*.12);c.bezierCurveTo(x+R*.66*k,y+R*.26,x+R*.2*k,y+R*.24,x,y+R*.08);c.bezierCurveTo(x-R*.2*k,y+R*.24,x-R*.66*k,y+R*.26,x-R*.68*k,y-R*.12);c.bezierCurveTo(x-R*.62*k,y+R*.0,x-R*.28*k,y-R*.27,x,y-R*.1)});
    G.s('#ffb3a1',lw*.9,ell(m[0]+Math.sin(yaw)*R*.05,m[1]-R*.17-o,R*.16,R*.12));
    G.at(0,-R*.62,-.06,1,1,()=>{const w=R*.92,q=Math.sin(yaw)*R*.1;G.s('#fff',lw,c=>{c.moveTo(-w,R*.1);c.quadraticCurveTo(q,R*.28,w,R*.1);c.lineTo(w*.8+q,-R*.55);c.quadraticCurveTo(q*2,-R*.82,-w*.8+q,-R*.55);c.closePath()});
      G.s('#e5484d',lw*.8,c=>{c.moveTo(-w,R*.1);c.quadraticCurveTo(q,R*.28,w,R*.1);c.lineTo(w*.94,-R*.14);c.quadraticCurveTo(q,R*.04,-w*.94,-R*.14);c.closePath()});G.line(lw*.6,null,c=>{c.moveTo(-w*.5+q,-R*.56);c.quadraticCurveTo(q,-R*.42,w*.5+q,-R*.56)})})}};
/* NANA PEARL */
S.nana={name:'Nana Pearl',R:78,scale:.82,lashes:1,top:'long',col:'#b48be8',col2:'#f7d7ea',wide:1.25,shoe:'#6b3f63',shoe2:'#4c2b46',sleeve:.86,hair:'#e6e0f0',stoop:9,
  back:(G,h)=>{const{R,yaw,lag}=h,x=-Math.sin(yaw)*R*.7-lag[0]*.3;cloud(G,'#ddd5ec',[[x,-R*1.12,R*.42]],R*.09);if(!G.halo){G.c.strokeStyle='#b7abd0';G.c.lineWidth=R*.05;G.c.beginPath();for(let a=0;a<9;a+=.3)G.c.lineTo(x+Math.cos(a)*a*R*.035,-R*1.12+Math.sin(a)*a*R*.035);G.c.stroke()}G.s('#ddd5ec',R*.09,cap(R,yaw,{y:-.1,side:.3,back:.6,g:1.09}).path)},
  front:(G,h)=>{const{R,yaw}=h,p=cap(R,yaw,{y:-.5,side:.0,back:.55,g:1.08});G.s('#efeaf7',R*.09,p.path);G.clip(p.path,c=>{c.strokeStyle='#c6bcdb';c.lineWidth=R*.045;for(let i=-3;i<4;i++){c.beginPath();c.moveTo(Math.sin(yaw)*R*.2,-R*1.08);c.quadraticCurveTo(R*Math.sin(yaw+i*.4)*1.1,-R*.8,R*Math.sin(yaw+i*.5),-R*.2);c.stroke()}});glasses(R,'#8a3f7c',.29)(G,h);
    const e=h.P(-1.2,-.3);if(e[2]>.1)G.s('#ffd23f',R*.05,ell(e[0],e[1],R*.07))}};
/* PROF. QUILL */
S.quill={name:'Prof. Quill',R:76,scale:1.1,hs:[.93,1.08],top:'coat',col:'#f4f7fb',col2:'#3f8f8b',thin:.86,shoe:'#5a3c28',shoe2:'#3e281a',legs:{c:'#6a5a4a',w:20},sleeve:.9,hair:'#cfcad6',brow:1.6,browC:'#9a94a6',
  back:(G,h)=>{const{R,yaw}=h,o=-Math.sin(yaw)*R*.3;cloud(G,'#cfcad6',[[-R*.98+o,-R*.05,R*.27],[-R*1.02+o,R*.24,R*.22],[-R*.92+o,-R*.33,R*.2],[R*.98+o,-R*.05,R*.27],[R*1.02+o,R*.24,R*.22],[R*.92+o,-R*.33,R*.2]],R*.09,'#fff')},
  front:(G,h)=>{const{R}=h;ears(R)(G,h);glasses(R,'#15131a',.3)(G,h);if(!G.halo){G.c.strokeStyle='#c9d2dc';G.c.lineWidth=R*.07;G.c.beginPath();G.c.arc(0,0,R*.8,-PI*.72,-PI*.55);G.c.stroke()}}};
/* DASH, o rival */
S.dash={name:'Dash',R:78,scale:1.04,top:'varsity',col:'#6b3fd4',col2:'#ffd23f',shoe:'#ffd23f',shoe2:'#d9a400',sleeve:.9,hair:'#ffd04a',legs:{c:'#2d3350',w:20},brow:1.2,browC:'#b98509',
  back:(G,h)=>{const{R,yaw}=h;G.s('#e5ac22',R*.09,cap(R,yaw,{y:-.1,side:.1,back:.55,g:1.06}).path)},
  front:(G,h)=>{const{R,yaw,lag}=h,d=yaw>=0?1:-1,p=cap(R,yaw,{y:-.5,side:-.1,back:.5,g:1.07}),q=G.halo;G.s('#ffd04a',R*.09,p.path);
    G.at(0,0,0,d,1,()=>{const l=lag[0]*d*.4;G.s('#ffd04a',R*.09,c=>{c.moveTo(-R*.78,-R*.62);c.bezierCurveTo(-R*.95-l,-R*1.5,R*.2-l,-R*1.75,R*.95-l,-R*1.32);c.bezierCurveTo(R*1.3-l,-R*1.1,R*1.12,-R*.72,R*.8,-R*.58);c.bezierCurveTo(R*.4,-R*.42,-R*.2,-R*.5,-R*.78,-R*.62)});
      if(!q){G.c.strokeStyle='#e5ac22';G.c.lineWidth=R*.06;for(let i=0;i<3;i++){G.c.beginPath();G.c.moveTo(-R*(.5-.25*i),-R*(.78));G.c.bezierCurveTo(-R*(.4-.2*i),-R*1.3,R*(.3+.1*i),-R*1.42+i*R*.12,R*(.75+.05*i),-R*1.22+i*R*.13);G.c.stroke()}}})}};
/* OFFICER BOLT */
S.bolt={name:'Officer Bolt',R:82,scale:1.08,hs:[1.02,1],top:'uniform',col:'#3566c8',col2:'#1f3f86',wide:1.35,shoe:'#26222e',shoe2:'#15131a',sleeve:.5,hair:'#2b2230',legs:{c:'#233a73',w:24},brow:1.7,
  back:(G,h)=>{G.s('#2b2230',h.R*.09,cap(h.R,h.yaw,{y:-.1,side:.0,back:.35,g:1.04}).path)},
  front:(G,h)=>{const{R,yaw}=h,lw=R*.09,s=Math.sin(yaw);ears(R)(G,h);G.c.save();G.c.translate(0,-R*.13);
    G.s('#26468f',lw,c=>{c.moveTo(-R*.95,-R*.5);c.bezierCurveTo(-R*1.45,-R*1.15,-R*.6,-R*1.42,s*R*.1,-R*1.36);c.bezierCurveTo(R*.6,-R*1.42,R*1.45,-R*1.15,R*.95,-R*.5);c.quadraticCurveTo(s*R*.4,-R*.35,-R*.95,-R*.5)});
    G.s('#17295a',lw*.8,c=>{c.moveTo(-R*.98,-R*.68);c.quadraticCurveTo(s*R*.4,-R*.5,R*.98,-R*.68);c.lineTo(R*.95,-R*.46);c.quadraticCurveTo(s*R*.4,-R*.28,-R*.95,-R*.46);c.closePath()});
    G.s('#15131a',lw*.8,c=>{const k=.72*(1-.25*Math.abs(s));c.moveTo(s*R*.4-R*k,-R*.5);c.quadraticCurveTo(s*R*.6,-R*.36,s*R*.4+R*k,-R*.5);c.quadraticCurveTo(s*R*.8,-R*.17,s*R*.4-R*k,-R*.5)});
    const b=[s*R*.5,-R*.92],z=[];for(let j=0;j<10;j++){const a=-PI/2+j*PI/5,u=j%2?R*.1:R*.21;z.push([b[0]+Math.cos(a)*u,b[1]+Math.sin(a)*u])}G.s('#ffd23f',lw*.6,poly(z,1));G.c.restore()}};
/* TINK, a miuda genial */
S.tink={name:'Tink',R:76,scale:.7,lashes:1,freckles:0,top:'overalls',col:'#ffd23f',col2:'#3d7be0',shoe:'#e5484d',shoe2:'#b92e36',sleeve:.36,hair:'#33212e',legs:{c:'#3d7be0',w:26,len:.86},
  back:(G,h)=>{const{R,yaw,lag}=h;for(const s of[-1,1]){const x=s*R*.95*Math.cos(yaw)-Math.sin(yaw)*R*.2,q=s*R*.38-lag[0]*1.2;cloud(G,'#33212e',[[x+q*.8,-R*.6-lag[1]*.4,R*.3],[x+q*1.35,-R*.36-lag[1]*.9,R*.25],[x+q*1.5,-R*.08-lag[1]*1.3,R*.17]],R*.09,'#5d4055');G.s('#ff6fae',R*.07,ell(x+q*.25,-R*.62,R*.14))}G.s('#33212e',R*.09,cap(R,yaw,{y:-.1,side:.1,back:.55,g:1.06}).path)},
  front:(G,h)=>{const{R,yaw}=h,p=cap(R,yaw,{y:-.38,side:-.02,back:.5,g:1.07});G.s('#33212e',R*.09,p.path);G.clip(p.path,c=>{c.strokeStyle='#5d4055';c.lineWidth=R*.05;for(const i of[-2,-1,1,2]){c.beginPath();c.moveTo(Math.sin(yaw)*R*.3,-R*1.05);c.quadraticCurveTo(R*Math.sin(yaw+i*.35),-R*.9,R*Math.sin(yaw+i*.42),-R*.42);c.stroke()}})}};
/* MR. VANCE, o vilao */
S.vance={name:'Mr. Vance',R:77,scale:1.14,hs:[.95,1.06],sq:.35,top:'suit',col:'#2f2b3d',col2:'#c62b3f',shoe:'#15131a',shoe2:'#000',legs:{c:'#2f2b3d',w:22},sleeve:.94,hair:'#1c1822',brow:1.3,
  back:(G,h)=>{G.s('#1c1822',h.R*.09,cap(h.R,h.yaw,{y:-.1,side:.12,back:.5,g:1.04}).path)},
  front:(G,h)=>{const{R,yaw,F}=h,lw=R*.09,s=Math.sin(yaw),p=cap(R,yaw,{y:-.62,side:-.05,back:.5,g:1.06});G.s('#1c1822',lw,c=>{const g=1.07;c.moveTo(...p.L);c.arc(0,0,R*g,(Math.atan2(p.L[1],p.L[0])+TAU)%TAU,Math.atan2(p.Q[1],p.Q[0])+TAU);c.quadraticCurveTo(R*.62,-R*.62,R*.45+s*R*.3,-R*.74);c.lineTo(s*R*.55,-R*.38);c.lineTo(-R*.45+s*R*.3,-R*.74);c.quadraticCurveTo(-R*.62,-R*.62,...p.L)});
    if(!G.halo){G.c.strokeStyle='#5a5468';G.c.lineWidth=R*.06;for(const i of[-1,1]){G.c.beginPath();G.c.arc(0,0,R*.88,-PI/2+i*.25,-PI/2+i*.65,i<0);G.c.stroke()}}
    const m=h.P(0,-.27);for(const i of[-1,1])G.s('#1c1822',lw*.5,c=>{const k=Math.max(.3,m[2]);c.moveTo(m[0]+i*R*.03,m[1]);c.quadraticCurveTo(m[0]+i*R*.22*k,m[1]-R*.1,m[0]+i*R*.42*k,m[1]-R*.12);c.quadraticCurveTo(m[0]+i*R*.24*k,m[1]+R*.04,m[0]+i*R*.03,m[1])})}};
module.exports={SPEC:S,cap,cloud,glasses,ears};
