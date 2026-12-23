// rig.js - avalia e desenha um actor em qualquer instante t (funcao pura: permite render paralelo por fatias)
const C=require('./core');const{PI,TAU,D,clamp,lerp,smooth,ease,mixv,tr,hold,hash,noise,shade,ell,rr,poly,blob}=C;
const{P,B0,gait}=require('./poses');const{getEx,drawFace,faceFx}=require('./face');const{SPEC}=require('./chars');const ITEMS=require('./items');
const T=90,UA=50,FA=50,LG=50,ANK=15;
const ik=(sx,sy,hx,hy,l1,l2,bend,maxS=1.3)=>{let dx=hx-sx,dy=hy-sy,d=Math.hypot(dx,dy)||.01,k=1;const L=l1+l2;if(d>L*.995){k=Math.min(maxS,d/(L*.995));}const a=l1*k,b=l2*k;d=Math.min(d,(a+b)*.999);d=Math.max(d,Math.abs(a-b)+.5);
  const base=Math.atan2(dy,dx),q=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1))*bend;const ex=sx+Math.cos(base+q)*a,ey=sy+Math.sin(base+q)*a;return{e:[ex,ey],h:[sx+Math.cos(base)*d,sy+Math.sin(base)*d],k}};
const near=(a,b)=>{while(a-b>180)a-=360;while(a-b<-180)a+=360;return a};
function resolve(name,t,sp){const raw=typeof name==='string'?(P[name]||(()=>{throw Error('pose? '+name)})())(t):typeof name==='function'?name(t):{...(name.base?P[name.base](t):{}),...name};const p={...B0,...raw};
  const l=p.lean*D,nk=[p.hx+T*Math.sin(l),-p.hip-T*Math.cos(l)],hd=head(p,nk,sp);
  for(const[k,sgn]of[['A',-1],['B',1]]){let a=p[k];if(!Array.isArray(a)){const S=shoulder(p,nk,sgn,sp,1);const g=a.h?[hd[0]+a.h[0]*sp.R,hd[1]+a.h[1]*sp.R]:[nk[0]+a.n[0],nk[1]+a.n[1]];
      const r=ik(S[0],S[1],g[0],g[1],UA,FA,a.e||(k==='A'?1:(g[1]<S[1]?-1:1)));const an=(p,q)=>Math.atan2(q[0]-p[0],q[1]-p[1])/D;a=[an(S,r.e),an(r.e,r.h),r.k]}
    p[k]=[a[0],a[1],Array.isArray(p[k])&&a[2]>1?1+(a[2]-1)*clamp((sp.R-50)/30):a[2]||1]}
  delete p.base;return p}
const shoulder=(p,nk,sgn,sp,dc)=>{const l=p.lean*D,w=(sp.wide||1)*(sp.thin||1)*19*(1-.35*Math.abs(p.turn));return[nk[0]+sgn*w*Math.cos(l)-Math.sin(l)*16,nk[1]+16*Math.cos(l)+sgn*w*Math.sin(l)+p.sh]};
const head=(p,nk,sp)=>{const a=(p.lean*.55+p.tilt*.6+(sp.stoop||0))*D,r=sp.R*(sp.hs?sp.hs[1]:1)+7;return[nk[0]+Math.sin(a)*r,nk[1]-Math.cos(a)*r]};
class Actor{
  constructor(o,dur,voice){Object.assign(this,o);this.sp=SPEC[o.id];this.seed=[...o.id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,o.seed||7)%997;this.S=this.sp.scale*(o.scale||1);this.voice=voice||{};
    if(Array.isArray(o.x)){const n=Math.ceil((dur+.5)*120);this.dist=new Float32Array(n+2);for(let i=1;i<n+2;i++){const t=i/120;this.dist[i]=this.dist[i-1]+(tr(o.x,t)-tr(o.x,t-1/120))/this.S*(this.dirAt(t)>=0?1:-1)/this.stepAt(t).L}}}
  // passada: a fase e integrada e andar/correr misturam-se de forma continua (sem saltos ao travar ou acelerar)
  stepAt(t){const v=(tr(this.x,t+.04)-tr(this.x,t-.04))/.08/this.S,a=Math.abs(v),r=this.run!==undefined?clamp(+tr(this.run,t)):smooth((a-250)/160);return{v,r,L:this.stride||lerp(clamp(a*.95,95,185),330,r)}}
  dirAt(t){const k=this.dir;if(!Array.isArray(k))return k===undefined?1:k;let v=k[0][1];for(let i=1;i<k.length;i++)if(t>=k[i][0])v=lerp(k[i-1][1],k[i][1],ease.io((t-k[i][0])/(k[i][2]||.16)));return v}
  blend(keys,t,res){if(!Array.isArray(keys))return res(keys||'idle');let v=res(keys[0][1]);for(let i=1;i<keys.length;i++){const k=keys[i];if(t<k[0])break;const o=k[2]||{},u=(t-k[0])/(o.d||.26);v=u>=1?res(k[1]):mixv(v,res(k[1]),ease[o.e||'back'](u))}return v}
  state(t){ // esqueleto numerico
    const sp=this.sp,x=tr(this.x||0,t),y=tr(this.y||0,t),dc=this.dirAt(t);let p=this.blend(this.pose||'idle',t,n=>resolve(n,t+this.seed,sp));let W=0;
    if(this.dist){const{v,r,L}=this.stepAt(t);W=smooth((Math.abs(v)-25)/90)*(this.gait===undefined?1:clamp(+tr(this.gait,t)));if(W>0){
        const i=clamp(t*120,0,this.dist.length-2),d=lerp(this.dist[i|0],this.dist[(i|0)+1],i%1);const G=k=>resolve(gait(d+(this.ph||0),k,L),t,sp),g=r<=0?G(0):r>=1?G(1):mixv(G(0),G(1),r);if(this.keepArms==='B'){g.B=p.B;g.hA='fist';g.hB=p.hB}else if(this.keepArms&&(this.keepArms===true||tr(this.keepArms,t)>.5)){g.A=p.A;g.B=p.B;g.hA=p.hA;g.hB=p.hB;g.top=p.top}
        else{g.hA=p.hA;g.hB=p.hB}g.turn=.62;p=mixv(p,g,W)}}
    // respiracao e micro-movimento: nunca totalmente parado
    const b=Math.sin(t*2.6+this.seed);p.sq+=b*.006;p.sh+=b*1.2;p.tilt+=noise(t*.7,this.seed)*2.2*(1-W);p.nod+=noise(t*.6,this.seed+9)*.025;
    if(this.hop)for(const h of this.hop){const u=(t-h[0])/(h[2]||.4);if(u>-.25&&u<1.3){if(u<0)p.sq-=.12*smooth(1+u*4)*1;else if(u<1){p.y+=4*u*(1-u)*(h[1]||60);p.sq+=.08*Math.cos(u*PI)**2}else p.sq-=.13*Math.sin((u-1)/.3*PI)}}
    const say=this.talk(t);if(say){p.nod+=say.e*.05;p.tilt+=Math.sin(t*9+this.seed)*say.e*2.2}
    const l=p.lean*D,hip=[p.hx,-p.hip-p.y],nk=[p.hx+T*Math.sin(l),hip[1]-T*Math.cos(l)],hd=head(p,nk,sp);
    return{x,y,dc,p,hip,nk,hd,say,W}}
  talk(t){if(!this.say)return null;for(const[t0,id]of this.say){const v=this.voice[id];if(!v)throw Error('fala? '+id);const q=t-t0;if(q>=0&&q<=v.dur+.08){let i=0;while(i<v.vis.length-1&&v.vis[i+1][0]<=q+.035)i++;const a=v.vis[i],n=v.vis[i+1]||a;const u=smooth((q+.035-(n[0]-.075))/.075);const m=q+.035<v.vis[0][0]?[0,...v.vis[0].slice(1)].map((z,j)=>j===1?0:z):mixv(a,n,n===a?0:u);
        const e=v.env[Math.min(v.env.length-1,q*30|0)]||0;return{o:m[1],w:m[2],r:m[3],teeth:m[4],k:m[5],e}}}return null}
  faceAt(t){let F=this.blend(this.face||'neutral',t,getEx);const say=this.talk(t);F={...F};
    if(say){const am=.62+.55*F.mo+.35*(this.loud||0),open=say.o*lerp(.55,1.1,Math.min(1,say.e*1.4))*am;const base=F.mo;F.mo=base>.9?Math.max(open,base*.6):open;F.mw=lerp(F.mw,.55+say.w*.55,.7);F.mr=Math.max(0,say.r);F.mt=Math.max(say.teeth,F.mt*.7);F.mk=say.k;F.mc=F.mc*(open<.08?.9:.75)}
    const sd=this.seed,w=2.9,i=Math.floor(t/w+hash(sd)),tb=(i-hash(sd)+.15+.7*hash(i*7+sd))*w,u=(t-tb)/.15;let blink=u>0&&u<1?Math.sin(u*PI):0;if(hash(i*3+sd)>.75){const q=(t-tb-.22)/.15;if(q>0&&q<1)blink=Math.max(blink,Math.sin(q*PI))}return{F,blink:blink>.4?1:blink*1.5}}
  lookAt(t,s){const def=[s.dc*s.p.turn*1.25,s.p.nod];if(!this.look)return def;const k=this.look;let v=def;for(const q of k)if(t>=q[0]){const g=q[1]===null?def:[q[1][0],q[1][1]+s.p.nod*.5];v=mixv(v,g,ease.io((t-q[0])/(q[2]||.18)))}return v}
  gazeAt(t){let v=[0,0];if(this.gaze)for(const q of this.gaze)if(t>=q[0])v=mixv(v,q[1],ease.out((t-q[0])/(q[2]||.09)));return[v[0]+(noise(t*1.6,this.seed+3)>.55?.12:0),v[1]]}
  headWorld(t){const s=this.state(t);return[s.x+s.hd[0]*s.dc*this.S,s.y+s.hd[1]*this.S]}
  handWorld(t,k='B'){const s=this.state(t),sg=k==='A'?-1:1,S0=shoulder(s.p,s.nk,sg,this.sp),a=s.p[k],e=[S0[0]+Math.sin(a[0]*D)*UA*a[2],S0[1]+Math.cos(a[0]*D)*UA*a[2]],h=[e[0]+Math.sin(a[1]*D)*FA*a[2],e[1]+Math.cos(a[1]*D)*FA*a[2]];return[s.x+h[0]*s.dc*this.S,s.y+h[1]*this.S]}
  draw(G,t,o={}){
    const s=this.state(t),s0=this.state(Math.max(0,t-.07)),sp=this.sp,{p,dc}=s,c=G.c,S=this.S;
    let lag=[((s.x+s.hd[0]*dc*S)-(s0.x+s0.hd[0]*s0.dc*S))/S,(s.hd[1]-s0.hd[1])];lag=[clamp(lag[0]*.55,-26,26)+noise(t*.9,5)*1.2,clamp(lag[1]*.7,-30,30)];
    const{F,blink}=this.faceAt(t),lk=this.lookAt(t,s),yaw=clamp(lk[0],-1.3,1.3)*.66,nod=clamp(lk[1],-.6,.6),shk=F.shiver*Math.sin(t*95)*2.2;const it=hold(this.hold,t),items=it?it[1]:{},hat=!Array.isArray(this.hat)?this.hat!==false:(()=>{const h=hold(this.hat,t);return h?h[1]:true})();
    if(!o.noShadow){c.fillStyle='rgba(20,16,50,.24)';c.beginPath();const w=(1-clamp((p.y)/260))*S;c.ellipse(s.x+(p.hx+(p.fA[0]+p.fB[0])*.25+Math.sin(p.lean*D)*30)*dc*S,s.y+4,(74+Math.abs(Math.sin(p.lean*D))*70)*w,13*w,0,0,TAU);c.fill()}
    const X=q=>[q[0]*dc,q[1]];
    c.save();c.translate(s.x+shk*S,s.y);c.scale(S*(1-p.sq*.7),S*(1+p.sq));if(p.rot){c.translate(...X(s.hip));c.rotate(p.rot*D*dc);c.translate(-s.hip[0]*dc,-s.hip[1])}
    const lw=G.lw=o.lw||6.2,limb=12.5;
    // spine frame
    const l=p.lean*D,h=X(s.hip),n=X(s.nk),bd=p.bend*dc,mid=[(h[0]+n[0])/2-Math.cos(l)*bd,(h[1]+n[1])/2-Math.sin(l)*bd];
    const legs=[['A',-1],['B',1]].map(([k,sg])=>{const f=p['f'+k],w=(sp.wide?7+sp.wide*4:8)*(1-.5*Math.abs(p.turn)),H=[s.hip[0]+sg*w,s.hip[1]],an=f[2]*D,hx=f[0]-Math.sin(an)*ANK*.9*(an>0?1:.3),hy=-f[1]-ANK*Math.cos(an)*1-(an>0?Math.sin(an)*20:0)-(f[1]?0:0);
      const r=ik(H[0],H[1],hx,hy-(0),LG,LG,-1*p['k'+k],1.12);return{H:X(H),e:X(r.e),h:X(r.h),a:an,sd:p.splay>0&&sg<0?lerp(1,-1,p.splay):1}});
    const fx=(legs[0].h[0]+legs[1].h[0])/2,ky=(legs[0].e[0]+legs[1].e[0])/2;
    const sit=clamp((100-p.hip)/45);
    const U=(u,v)=>{let q,tx,ty;if(u<=1){const m=1-u;/* neck u=0 -> hip u=1 */q=[m*m*n[0]+2*m*u*mid[0]+u*u*h[0],m*m*n[1]+2*m*u*mid[1]+u*u*h[1]];tx=2*m*(mid[0]-n[0])+2*u*(h[0]-mid[0]);ty=2*m*(mid[1]-n[1])+2*u*(h[1]-mid[1])}
      else{const e=(u-1)*T,g=[lerp(h[0],ky,.55)-h[0],60],gl=Math.hypot(...g);const ax=lerp((h[0]-n[0])/T,g[0]/gl,.8),ay=lerp((h[1]-n[1])/T,g[1]/gl,.8);q=[h[0]+ax*e-lag[0]*(u-1)*1.2,h[1]+ay*e*(1-sit*.5)];tx=ax;ty=ay}
      const L=Math.hypot(tx,ty)||1;return[q[0]+(-ty/L)*-v,q[1]+(tx/L)*-v]};
    const arm=(k,sg)=>{const a=p[k],S0=shoulder(p,s.nk,sg,sp),e=[S0[0]+Math.sin(a[0]*D)*UA*a[2],S0[1]+Math.cos(a[0]*D)*UA*a[2]],hh=[e[0]+Math.sin(a[1]*D)*FA*a[2],e[1]+Math.cos(a[1]*D)*FA*a[2]];return{S:X(S0),e:X(e),h:X(hh),a:Math.atan2((hh[0]-e[0])*dc,(hh[1]-e[1]))}};
    const AR={A:arm('A',-1),B:arm('B',1)};
    const curve=(a,b,d,k=.62)=>{const o=[],p1=[lerp(a[0],b[0],k),lerp(a[1],b[1],k)],p2=[lerp(d[0],b[0],k),lerp(d[1],b[1],k)];for(let i=0;i<=4;i++)o.push([lerp(a[0],p1[0],i/4),lerp(a[1],p1[1],i/4)]);for(let i=1;i<=7;i++){const u=i/7,m=1-u;o.push([m*m*p1[0]+2*m*u*b[0]+u*u*p2[0],m*m*p1[1]+2*m*u*b[1]+u*u*p2[1]])}for(let i=1;i<=4;i++)o.push([lerp(p2[0],d[0],i/4),lerp(p2[1],d[1],i/4)]);return o};
    const part=(pts,f)=>{let L=0;const d=[0];for(let i=1;i<pts.length;i++)d.push(L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const w=L*f,o=[];for(let i=0;i<pts.length;i++){if(d[i]<=w)o.push(pts[i]);else{const u=(w-d[i-1])/(d[i]-d[i-1]);o.push([lerp(pts[i-1][0],pts[i][0],u),lerp(pts[i-1][1],pts[i][1],u)]);break}}return o};
    const TOP=TOPS[sp.top],scol=TOP.sleeve?TOP.sleeve(sp):sp.col;
    const drawLeg=L=>{const pts=curve(L.H,L.e,L.h,.72);G.line(limb,null,poly(pts));if(sp.legs)G.tube(sp.legs.w-6,sp.legs.c,poly(part(pts,sp.legs.len||.9)),lw*.85);
      const d=dc*L.sd,a=L.a*dc;G.at(L.h[0],L.h[1],a,Math.abs(d)<.3?.3*Math.sign(d||1):d,1,()=>{G.s(sp.shoe,lw*.85,c=>{c.moveTo(-11,ANK-1);c.quadraticCurveTo(-14,-6,-3,-7);c.lineTo(8,-7);c.quadraticCurveTo(14,1,25,2);c.quadraticCurveTo(36,5,34,ANK-1);c.closePath()});if(!G.halo){G.c.fillStyle=sp.shoe2||shade(sp.shoe,-.3);G.c.beginPath();G.c.roundRect(-9,ANK-8,42,6,2);G.c.fill();if(sp.shoe2==='#fff'){G.c.beginPath();G.c.moveTo(22,2);G.c.quadraticCurveTo(33,5,32,ANK-4);G.c.lineTo(20,ANK-4);G.c.closePath();G.c.fill()}G.line(2.6,'#fff',c=>{c.moveTo(9,-3);c.lineTo(13,-6);c.moveTo(14,0);c.lineTo(18,-3)})}})};
    const drawArm=(k)=>{const a=AR[k],pts=curve(a.S,a.e,a.h);const im=items[k];
      if(im)G.at(a.h[0],a.h[1],0,1,1,()=>ITEMS.draw(G,im,{dc,a:a.a,t,back:true}));
      G.line(limb,null,poly(pts));hand(G,p['h'+k],a.h,a.a,dc,limb);if(im)G.at(a.h[0],a.h[1],0,1,1,()=>ITEMS.draw(G,im,{dc,a:a.a,t,back:false}));
      if(sp.sleeve){G.tube(TOP.sw||19,k==='B'?shade(scol,-.12):scol,poly(part(pts,sp.sleeve)),lw*.9);if(TOP.cuff&&!G.halo){const q=part(pts,sp.sleeve),e=q[q.length-1],e0=part(pts,sp.sleeve-.07),b=e0[e0.length-1];G.line(TOP.sw||19,TOP.cuff(sp),c=>{c.moveTo(...b);c.lineTo(...e)})}}
      };
    const hc=X(s.hd),R=sp.R,hs=sp.hs||[1,1],rot=(p.lean*.42+p.tilt)*D*dc;
    const hInfo={R,yaw,nod,lag:[lag[0]*Math.cos(rot)+lag[1]*Math.sin(rot),lag[1]*Math.cos(rot)-lag[0]*Math.sin(rot)],F,t,hat,P:(ax,ay)=>{const a=yaw+ax,b=ay+nod*.8;return[R*.97*Math.sin(a)*Math.cos(b),-R*.97*Math.sin(b),Math.max(0,Math.cos(a))]}};
    const skull=sp.sq?c=>{const k=sp.sq;c.moveTo(0,-R);c.bezierCurveTo(R*(.56+k*.25),-R,R,-R*(.56+k*.2),R,0);c.bezierCurveTo(R,R*(.56+k*.3),R*(.56+k*.1),R,0,R);c.bezierCurveTo(-R*(.56+k*.1),R,-R,R*(.56+k*.3),-R,0);c.bezierCurveTo(-R,-R*(.56+k*.2),-R*(.56+k*.25),-R,0,-R)}:c=>c.arc(0,0,R,0,TAU);
    const jaw=F.mo>.9?1+(F.mo-.9)*.16:1;
    const HB=()=>G.at(hc[0],hc[1],rot,hs[0],hs[1]*jaw,()=>sp.back&&sp.back(G,hInfo));
    const HF=()=>G.at(hc[0],hc[1],rot,hs[0],hs[1]*jaw,()=>{G.s('#fff',R*.1,skull);G.clip(skull,c=>{c.fillStyle='rgba(120,120,190,.16)';c.beginPath();c.rect(-R*1.3,-R*1.3,R*2.6,R*2.6);c.ellipse(Math.sign(dc)*R*.12,-R*.12,R*1.03,R*1.02,0,0,TAU);c.fill('evenodd');if(this.under){c.fillStyle=this.under;c.fillRect(-R,-R,2*R,2*R)}});
      if(!this.backView||tr(this.backView,t)<.5)drawFace(G,R,yaw,nod,F,this.gazeAt(t),t,{clip:skull,blink,lashes:sp.lashes,freckles:sp.freckles,brow:sp.brow,browC:sp.browC});sp.front&&sp.front(G,hInfo);if(!sp.browUnder&&!(this.backView&&tr(this.backView,t)>=.5))drawFace(G,R,yaw,nod,F,[0,0],t,{clip:skull,brow:sp.brow,browC:sp.browC,only:'brow'});faceFx(G,R,yaw,nod,F,t)});
    const passes=o.halo===0?[0]:[o.halo||4.5,0];
    for(const hl of passes){G.halo=hl;
      HB();
      if(!p.top||p.top<.5)drawArm('B');
      drawLeg(legs[1]);drawLeg(legs[0]);
      G.line(limb,null,c=>{c.moveTo(...h);c.quadraticCurveTo(...mid,...n);c.lineTo(lerp(n[0],hc[0],.35),lerp(n[1],hc[1],.35))});
      const bo={yaw:dc*p.turn,t,lag,lw,sit};GEAR.back(G,U,sp,bo);TOP.draw(G,U,sp,bo);GEAR.front(G,U,sp,bo);
      if(p.top>=.5){if(p.headOver){}drawArm('A');HF();drawArm('B')}else{HF();drawArm('A')}
    }
    G.halo=0;c.restore();G.lw=8;return s}
}
// maos: preto como os bracos, com dedos quando interessa
function hand(G,k,h,a,dc,limb){const r=11;G.at(h[0],h[1],-a,dc<0?-1:1,1,()=>{const f=(x0,y0,x1,y1,w=6.6)=>G.line(w,null,c=>{c.moveTo(x0,y0);c.lineTo(x1,y1)});
  G.s(G.ink,2,ell(0,5,r,r*1.02));
  if(k==='open'){f(-6,8,-13,20);f(-1,10,-3,25);f(4,9,7,23);f(8,3,18,9)}else if(k==='stop'){f(-7,8,-10,22);f(-2,10,-2.5,26);f(3,10,5,25);f(7,8,12,20);f(9,2,19,4)}
  else if(k==='point'){f(1,8,2,28,7.4)}else if(k==='thumb'){f(6,4,24,2,7.4)}else if(k==='peace'){f(-2,8,-8,27,7);f(3,8,8,27,7)}else if(k==='flat'){f(-4,8,-3,23,8);f(2,8,3,24,8)}})}
// roupas: U(u,v) = ponto ao longo da coluna (u 0 pescoco..1 anca..) e para os lados (v)
const body=(G,U,sp,o,{sh=25,hem=36,u=1.1,neck=10,belly=0,col,hemc=6})=>{const w=(sp.wide||1)*(sp.thin||1),a=sh*w,b=hem*Math.max(w,.9)*(1-.12*Math.abs(o.yaw)),m=(a+b)/2+belly*w;const f=c=>{const q=(x,y)=>U(x,y);c.moveTo(...q(-.02,-neck));c.quadraticCurveTo(...q(.03,-a*.95),...q(.16,-a));c.quadraticCurveTo(...q(.6,-m),...q(u,-b));c.quadraticCurveTo(...q(u+hemc/T,0),...q(u,b));c.quadraticCurveTo(...q(.6,m),...q(.16,a));c.quadraticCurveTo(...q(.03,a*.95),...q(-.02,neck));c.closePath()};
  G.s(col||sp.col,G.lw,f);G.clip(f,c=>{c.fillStyle='rgba(30,12,60,.17)';c.beginPath();const d=o.yaw>=0?-1:1;c.moveTo(...U(-.1,d*b*2));c.lineTo(...U(-.1,d*a*.62));c.quadraticCurveTo(...U(.6,d*m*.45),...U(u+.2,d*b*.55));c.lineTo(...U(u+.2,d*b*2));c.fill()});return{f,a,b,m,u,q:o.yaw*a*.5}};
// acessorios presos ao corpo: mochila, mala a tiracolo, auscultadores
const GEAR={back(G,U,sp,o){const y=clamp(o.yaw*2,-1,1);if(sp.pack){const v=-y*27;G.s(sp.pack,G.lw,blob([U(.02,v-24),U(-.06,v),U(.02,v+24),U(.5,v+31),U(.98,v+25),U(1.05,v),U(.98,v-25),U(.5,v-31)]));if(!G.halo)G.line(3.4,'#5a5768',poly([U(.42,v-26),U(.46,v),U(.42,v+26)]))}
  if(sp.bag&&o.yaw<0)GEAR.bagD(G,U,sp,o)},
 bagD(G,U,sp,o){const y=clamp(o.yaw*2,-1,1),sw=-o.lag[0]*.5,v=-y*30+sw;const p=U(1.0,v);G.at(p[0],p[1],sw*.012,1,1,()=>{G.s(sp.bag,G.lw,c=>c.roundRect(-19,-5,38,29,6));if(!G.halo){G.s(shade(sp.bag,.16),3.4,c=>{c.moveTo(-19,-4);c.lineTo(19,-4);c.lineTo(15,9);c.quadraticCurveTo(0,15,-15,9);c.closePath()});G.s('#fff2b0',2.4,ell(0,10,3.2))}})},
 front(G,U,sp,o){const y=clamp(o.yaw*2,-1,1);if(sp.bag){const v=-y*30-o.lag[0]*.5;G.line(sp.halo?0:4.4,shade(sp.bag,-.45),poly([U(-.02,y*13),U(.98,v)]));if(o.yaw>=0)GEAR.bagD(G,U,sp,o)}
  if(sp.pack&&!G.halo){const q=o.yaw*13;for(const s of[-1,1])G.line(5.5,sp.pack,poly([U(.0,q+s*17),U(.44,q+s*20-y*3)]))}
  if(sp.phones){const q=o.yaw*8;G.tube(5,shade(sp.phones,.15),c=>{c.moveTo(...U(.1,q-21));c.quadraticCurveTo(...U(.0,q),...U(.1,q+21))},4);for(const s of[-1,1]){const e=U(.14,q+s*23);G.s(sp.phones,G.lw*.85,ell(e[0],e[1],11,14.5,s*.25));if(!G.halo)G.s(shade(sp.phones,.35),0,ell(e[0]-3,e[1]-4,3.4,5.4,s*.25))}}}};
const L=(G,U,w,col,pts)=>G.halo||G.line(w,col,poly(pts.map(p=>U(...p))));
const TOPS={
 hoodie:{sw:20,cuff:sp=>shade(sp.col,-.18),draw(G,U,sp,o){const b=body(G,U,sp,o,{sh:27,hem:36,u:1.14});if(G.halo)return;const d=shade(sp.col,-.2);
   G.clip(b.f,c=>{G.line(12,d,poly([U(b.u-.02,-b.b),U(b.u+.04,0),U(b.u-.02,b.b)]))});G.s(shade(sp.col,.12),3.6,poly([U(.66,b.q-13),U(.66,b.q+13),U(.98,b.q+21),U(.98,b.q-21)],1));
   G.s(d,G.lw*.8,c=>{c.moveTo(...U(-.1,-19));c.quadraticCurveTo(...U(.24,b.q-10),...U(.2,b.q));c.quadraticCurveTo(...U(.24,b.q+12),...U(-.1,19));c.closePath()});for(const s of[-1,1])L(G,U,3.6,'#fff',[[.16,b.q+s*7],[.42,b.q+s*8-o.lag[0]*.2]])}},
 tee:{sw:21,draw(G,U,sp,o){body(G,U,sp,o,{sh:26,hem:31,u:1.1})}},
 dress:{sw:20,draw(G,U,sp,o){const b=body(G,U,sp,o,{sh:21,hem:46*(sp.flare||1),u:1.42,hemc:8,belly:-6});if(G.halo)return;G.clip(b.f,c=>{L(G,U,9,shade(sp.col,.35),[[b.u-.1,-b.b*1.1],[b.u-.02,0],[b.u-.1,b.b*1.1]])});L(G,U,8,shade(sp.col,-.35),[[.72,-b.m*.74],[.75,0],[.72,b.m*.74]]);
   for(const s of[-1,1])G.s(sp.col2,4,c=>{c.moveTo(...U(-.03,b.q));c.quadraticCurveTo(...U(.02,b.q+s*18),...U(.12,b.q+s*20));c.quadraticCurveTo(...U(.26,b.q+s*12),...U(.1,b.q));c.closePath()})}},
 apron:{sw:23,cuff:()=>'#fff',draw(G,U,sp,o){const b=body(G,U,sp,o,{sh:25,hem:31,u:1.16,belly:9});if(G.halo)return;G.clip(b.f,c=>{for(let i=-5;i<6;i+=1)L(G,U,6,'#fff',[[-.05,i*13+b.q],[.6,i*16+b.q],[1.3,i*14+b.q]])});
   G.s('#fff',G.lw*.8,c=>{const w=b.a*.62;c.moveTo(...U(.24,b.q-w*.7));c.lineTo(...U(.24,b.q+w*.7));c.quadraticCurveTo(...U(.5,b.q+w),...U(.6,b.q+w*1.25));c.lineTo(...U(1.36,b.q+w*1.15));c.quadraticCurveTo(...U(1.42,b.q),...U(1.36,b.q-w*1.15));c.lineTo(...U(.6,b.q-w*1.25));c.quadraticCurveTo(...U(.5,b.q-w),...U(.24,b.q-w*.7))});
   L(G,U,5,'#cdd5e2',[[.92,b.q-15],[1.12,b.q-14],[1.14,b.q],[1.12,b.q+14],[.92,b.q+15]]);const e=U(.5,b.q);G.s('#e5484d',0,ell(e[0],e[1],9));}},
 long:{sw:22,draw(G,U,sp,o){const s=body(G,U,sp,o,{sh:19,hem:39,u:1.92,hemc:8,col:sp.col3||'#8d5fc9'});if(!G.halo)G.clip(s.f,c=>{const e=U(1.52,o.yaw*16);for(let j=0;j<5;j++){const a=j*TAU/5-.3;G.s('#ffb7ea',2.6,ell(e[0]+Math.cos(a)*9,e[1]+Math.sin(a)*9,6.5,6.5),'#7c2f9c')}G.s('#ffe28a',2,ell(e[0],e[1],4.2));for(let i=0;i<0;i++){const e=U(1.05+(i%4)*.24,(-1.1+hash(i)*2.2)*26);for(let j=0;j<5;j++){c.fillStyle=i%2?'#ffd0ea':'#ffe28a';c.beginPath();c.arc(e[0]+Math.cos(j*TAU/5)*4.6,e[1]+Math.sin(j*TAU/5)*4.6,3.6,0,TAU);c.fill()}}});
   const b=body(G,U,sp,o,{sh:23,hem:32,u:.98});if(G.halo)return;L(G,U,4,shade(sp.col,-.4),[[0,b.q],[.98,b.q]]);for(const u of[.3,.55,.8]){const e=U(u,b.q+7);G.s('#fff',2.4,ell(e[0],e[1],3.6))}L(G,U,7,sp.col2,[[-.02,b.q-12],[.16,b.q],[-.02,b.q+12]])}},
 coat:{sw:19,draw(G,U,sp,o){const b=body(G,U,sp,o,{sh:25,hem:38,u:1.55,hemc:4});if(G.halo)return;const q=b.q;G.s('#7fb7e8',0,poly([U(0,q-9),U(0,q+9),U(.55,q+2),U(.55,q-2)],1));L(G,U,4.5,G.ink,[[0,q-11],[.55,q],[1.56,q]]);L(G,U,4.5,G.ink,[[0,q+11],[.55,q]]);
   for(const s of[-1,1])G.s(sp.col2,3.6,poly([U(.08,q),U(.0,q+s*14),U(.19,q+s*14)],1));G.s('#fff',3.6,poly([U(.55,q+10),U(.55,q+25),U(.76,q+25),U(.76,q+10)],1));L(G,U,4,'#e5484d',[[.42,q+15],[.58,q+15]]);L(G,U,4,'#3d7be0',[[.44,q+20],[.58,q+20]]);for(const u of[.75,1])G.s('#8d97a8',0,ell(...U(u,q-8),3.4))}},
 varsity:{sw:20,sleeve:()=>'#f3ead6',cuff:sp=>sp.col2,draw(G,U,sp,o){const b=body(G,U,sp,o,{sh:27,hem:33,u:1.1});if(G.halo)return;const q=b.q;G.s('#fff',0,poly([U(0,q-10),U(0,q+10),U(1.08,q+5),U(1.08,q-5)],1));L(G,U,4,G.ink,[[0,q-11],[1.1,q-6]]);L(G,U,4,G.ink,[[0,q+11],[1.1,q+6]]);G.clip(b.f,()=>L(G,U,11,sp.col2,[[b.u-.02,-b.b],[b.u+.03,q-6]]));G.clip(b.f,()=>L(G,U,11,sp.col2,[[b.u+.03,q+6],[b.u-.02,b.b]]));
   const e=U(.4,q+19*(o.yaw<-.2?-1:1));G.c.save();G.c.translate(...e);G.c.fillStyle=sp.col2;G.c.font='26px Luckiest';G.c.textAlign='center';G.c.fillText('D',0,10);G.c.restore()}},
 uniform:{sw:22,draw(G,U,sp,o){const b=body(G,U,sp,o,{sh:26,hem:31,u:1.12,belly:4});if(G.halo)return;const q=b.q;L(G,U,3.6,sp.col2,[[.1,q],[1,q]]);G.clip(b.f,()=>L(G,U,12,'#15131a',[[1.0,-60],[1.04,q],[1.0,60]]));G.s('#ffd23f',3,poly([U(.96,q-8),U(.96,q+8),U(1.1,q+8),U(1.1,q-8)],1));G.s('#ffd23f',3.4,ell(...U(.36,q+17),7.5,9));for(const s of[-1,1])G.s(sp.col2,3.4,poly([U(-.02,q),U(-.02,q+s*17),U(.18,q+s*9)],1));G.s('#17295a',0,poly([U(.05,q-4),U(.05,q+4),U(.62,q+6),U(.7,q),U(.62,q-6)],1))}},
 overalls:{sw:20,draw(G,U,sp,o){const b=body(G,U,sp,o,{sh:25,hem:33,u:1.12});if(G.halo)return;const q=b.q,k=sp.col2;G.clip(b.f,()=>{G.s(k,5,poly([U(.42,q-20),U(.42,q+20),U(.72,q+24),U(.76,70),U(1.4,70),U(1.4,-70),U(.76,-70),U(.72,q-24)],1))});for(const s of[-1,1]){L(G,U,8,k,[[.46,q+s*16],[.0,q+s*17]]);G.s('#ffd23f',2.6,ell(...U(.46,q+s*15),4.4))}G.s(shade(k,.2),3.2,poly([U(.56,q-10),U(.56,q+10),U(.78,q+10),U(.78,q-10)],1));G.s(G.ink,7.5,b.f.noop||(c=>{}));}},
 shirt:{sw:18,cuff:()=>'#e4e2ee',draw(G,U,sp,o){const b=body(G,U,sp,o,{sh:24,hem:27,u:1.06});if(G.halo)return;const q=b.q;G.clip(b.f,()=>L(G,U,9,'#1d1b24',[[1.02,-60],[1.05,q],[1.02,60]]));
   G.s('#1d1b24',2,poly([U(.02,q-5),U(.02,q+5),U(.14,q+3),U(.72,q+8),U(.86,q),U(.72,q-8),U(.14,q-3)],1));for(const s of[-1,1])G.s('#fff',3.6,poly([U(-.05,q),U(-.05,q+s*16),U(.16,q+s*9)],1))}},
 skirt:{sw:18,draw(G,U,sp,o){const k=body(G,U,sp,o,{sh:22,hem:38,u:1.42,hemc:7,belly:-6,col:sp.col2});if(!G.halo)G.clip(k.f,()=>{for(const i of[-1,0,1])L(G,U,3,'#55525f',[[1.05,i*14],[1.42,i*22]])});const b=body(G,U,sp,o,{sh:21,hem:25,u:.92,belly:-3});if(G.halo)return;L(G,U,4,shade(sp.col,-.35),[[0,b.q-13],[.13,b.q],[0,b.q+13]])}},
 suit:{sw:20,cuff:()=>'#fff',draw(G,U,sp,o){const b=body(G,U,sp,o,{sh:29,hem:31,u:1.24});if(G.halo)return;const q=b.q;G.s('#fff',0,poly([U(-.02,q-12),U(-.02,q+12),U(.66,q)],1));G.s(sp.col2,3,poly([U(.04,q-5),U(.04,q+5),U(.12,q+3.5),U(.5,q+6),U(.6,q),U(.5,q-6),U(.12,q-3.5)],1));for(const s of[-1,1])G.s(shade(sp.col,.12),3.6,poly([U(-.03,q+s*12),U(.66,q),U(.34,q+s*20),U(.28,q+s*15),U(.22,q+s*20)],1));L(G,U,3.6,'#15131a',[[.66,q],[1.24,q+4]]);G.s('#e8c14a',0,ell(...U(.8,q-5),3));G.s('#fff',0,poly([U(.34,q+22),U(.3,q+28),U(.38,q+30)],1))}},
};
module.exports={Actor,ik,TOPS};
