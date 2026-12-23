// dog.js - Biscuit (e qualquer quadrupede): mesmas faixas x/dir/pose/face que os humanos
const C=require('./core');const{PI,TAU,D,clamp,lerp,smooth,ease,mixv,tr,hold,hash,noise,shade,ell,poly}=C;const{RED}=require('./face');
const s=Math.sin;
const DP={ // hip/chest [x,y], head relativo ao peito, pes, cauda (graus), orelhas
 stand:t=>({hip:[-44,-66],ch:[36,-72],hd:[34,-44],ff:[[30,0],[46,0]],fh:[[-56,0],[-40,0]],tail:35+22*s(t*14),ear:0,tilt:0}),
 sit:t=>({hip:[-26,-32],ch:[10,-78],hd:[16,-52],ff:[[16,0],[32,0]],fh:[[-4,0],[8,0]],tail:62+16*s(t*12),ear:0,tilt:0}),
 beg:t=>({hip:[-26,-32],ch:[4,-82],hd:[16,-53],ff:[[16,0],[32,0]],fh:[[-4,0],[8,0]],tail:70+26*s(t*20),ear:-14,tilt:13}),
 lookUp:t=>({hip:[-26,-32],ch:[8,-80],hd:[10,-55],ff:[[16,0],[32,0]],fh:[[-4,0],[8,0]],tail:70+24*s(t*18),ear:-8,tilt:-12}),
 leap:t=>({hip:[-40,-60],ch:[30,-96],hd:[34,-40],ff:[[72,-88],[84,-70]],fh:[[-74,-22],[-62,-10]],tail:80,ear:30,tilt:-22}),
 chew:t=>({hip:[-26,-32],ch:[10,-76],hd:[18,-52+2.5*s(t*24)],ff:[[16,0],[32,0]],fh:[[-4,0],[8,0]],tail:60+30*s(t*22),ear:4*s(t*24),tilt:4*s(t*24)}),
 play:t=>({hip:[-40,-70],ch:[34,-40],hd:[34,-34],ff:[[62,0],[78,0]],fh:[[-52,0],[-36,0]],tail:80+36*s(t*24),ear:6,tilt:0}),
 held:t=>({hip:[-24,-32],ch:[8,-74],hd:[16,-52],ff:[[26,-30],[40,-34]],fh:[[-4,0],[8,0]],tail:62+34*s(t*24),ear:0,tilt:-8})};
const DE={neutral:{eo:1,pu:1,mo:0,mc:.4,ba:0,tong:0},happy:{eo:1,pu:1,mo:.7,mc:1,ba:0,tong:1},puppy:{eo:1.35,pu:1.55,mo:0,mc:-.7,ba:-1,tong:0,spark:1},joy:{eo:0,arc:1,pu:1,mo:.75,mc:1,ba:0,tong:1},sneaky:{eo:.5,pu:1,mo:0,mc:.9,ba:.7,tong:0},full:{eo:0,arc:1,pu:1,mo:0,mc:.6,ba:0,puff:1,tong:0},gulp:{eo:1.3,pu:.8,mo:0,mc:0,ba:0,puff:1,tong:0},open:{eo:1.2,pu:1.2,mo:1.6,mc:.8,ba:0,tong:1},lick:{eo:1,pu:1.1,mo:0,mc:1,ba:0,lick:1,tong:0}};
const DN={eo:1,pu:1,mo:0,mc:.4,ba:0,tong:0,spark:0,puff:0,arc:0,lick:0};
const FUR='#e8a24a',CREAM='#fff0d6',EAR='#a85f2a';
function head(G,o){const{F,yaw,ear=[0,0],t=0,nod=0,gz=[0,0],blink=0}=o,R=46,c=G.c,lw=G.lw||7.5,q=s(yaw),ey=(sd,l)=>{ // orelha caida
    const x=sd*R*.72*Math.cos(yaw)-q*R*.38;G.at(x,-R*.62,(sd*(.30)+ear[0]*sd*D*1.0+ear[1]*D),1,1,()=>G.s(EAR,lw,c=>{c.moveTo(-14,-6);c.bezierCurveTo(-26+sd*8,18,-20+sd*10,58,sd*7,58);c.bezierCurveTo(22+sd*8,56,24,14,13,-8);c.closePath()}))};
  const far=q>=0?1:-1;ey(far);
  G.s(FUR,lw,c=>{c.moveTo(-R*.98,R*.05);c.bezierCurveTo(-R*1.02,-R*1.12,R*1.02,-R*1.12,R*.98,R*.05);c.bezierCurveTo(R*.98,R*.9,R*.45,R*.98,0,R*.98);c.bezierCurveTo(-R*.45,R*.98,-R*.98,R*.9,-R*.98,R*.05)});
  if(!G.halo){G.clip(c=>c.ellipse(0,0,R*.93,R*.86,0,0,TAU),c=>{c.fillStyle=CREAM;c.beginPath();c.ellipse(q*R*.8,-R*.35,R*.17*Math.cos(yaw*.6),R*.8,q*.2,0,TAU);c.fill()})}
  // focinho
  const mx=q*R*.72,my=R*.36-nod*14,mw=R*(.56-.08*Math.abs(q))*(1+F.puff*.32),mh=R*.4*(1+F.puff*.18);
  const drop=F.mo*R*.62;
  if(!G.halo&&F.mo>.05){G.s('#4b0f1d',lw*.8,c=>{c.moveTo(mx-mw*.66,my+mh*.35);c.bezierCurveTo(mx-mw*.62,my+mh*.5+drop,mx-mw*.3,my+mh*.75+drop,mx,my+mh*.75+drop);c.bezierCurveTo(mx+mw*.3,my+mh*.75+drop,mx+mw*.62,my+mh*.5+drop,mx+mw*.66,my+mh*.35)});
    G.clip(c=>c.rect(mx-mw,my,mw*2,mh*2.4+drop),()=>{G.s('#f0757a',lw*.55,c=>{const l=drop*(.55+.5*F.tong)+R*.1;c.moveTo(mx-mw*.34,my+mh*.5);c.bezierCurveTo(mx-mw*.42,my+mh*.6+l*1.2,mx+mw*.42,my+mh*.6+l*1.2,mx+mw*.34,my+mh*.5)})})}
  G.s(CREAM,lw*.8,ell(mx,my,mw,mh));
  if(!G.halo){G.line(lw*.62,null,c=>{const k=F.mc*R*.1,w=mw*.62;c.moveTo(mx-w,my+mh*.42-k);c.quadraticCurveTo(mx-w*.45,my+mh*.42+k*1.2,mx,my+mh*.3);c.quadraticCurveTo(mx+w*.45,my+mh*.42+k*1.2,mx+w,my+mh*.42-k)});G.line(lw*.55,null,c=>{c.moveTo(mx,my-mh*.2);c.lineTo(mx,my+mh*.3)});
    if(F.lick>.5){const u=s(t*13);G.s('#f0757a',lw*.55,ell(mx+u*mw*.6,my+mh*.35-Math.abs(u)*mh*.7,R*.13,R*.19,-u*.9))}}
  G.s('#15131a',2,c=>{const n=R*.2;c.moveTo(mx+q*6-n,my-mh*.62);c.bezierCurveTo(mx+q*6-n*.8,my-mh*1.1,mx+q*6+n*.8,my-mh*1.1,mx+q*6+n,my-mh*.62);c.quadraticCurveTo(mx+q*6,my-mh*.0,mx+q*6-n,my-mh*.62)});
  if(!G.halo){c.fillStyle='#fff';c.beginPath();c.ellipse(mx+q*6-5,my-mh*.78,3.4,2.2,-.3,0,TAU);c.fill();
    for(const sd of[-1,1]){const a=yaw+sd*.44,z=Math.cos(a);if(z<.15)continue;const x=R*.95*s(a),y=-R*.16-nod*22,r=R*.135*F.pu,op=F.eo*(1-blink);
      if(op<.2)G.line(lw*.75,null,c=>{const k=(F.arc||-.3)*7;c.moveTo(x-9*z,y+k*.5);c.quadraticCurveTo(x,y-k*1.3,x+9*z,y+k*.5)});
      else{c.fillStyle='#15131a';c.beginPath();c.ellipse(x+gz[0]*4,y-gz[1]*4,r*lerp(1,z,.6),r*1.2*Math.min(1.1,op),0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(x+gz[0]*4+r*.22,y-gz[1]*4-r*.45,r*.36*(1+F.spark*.25*s(t*20)),r*.38,0,0,TAU);if(F.spark>.5)c.ellipse(x-r*.38+gz[0]*4,y+r*.45,r*.24,r*.22,0,0,TAU);c.fill();if(F.spark>.5){c.fillStyle='rgba(150,205,255,.75)';c.beginPath();c.ellipse(x+gz[0]*4+r*.1,y+r*.72,r*.42,r*.2,0,0,TAU);c.fill()}}
      G.line(lw*.7,'#7a4218',c=>{const b=y-R*.13*F.pu-R*.17-(F.ba<0?3:0),k=F.ba*sd*R*.11;c.moveTo(x-8*z,b+k);c.lineTo(x+8*z,b-k)})}}
  ey(-far);
}
const headIcon=G=>head(G,{F:{...DN,...DE.happy},yaw:.15});
class Dog{constructor(o,dur){Object.assign(this,o);this.S=o.scale||1;this.seed=o.seed||3;if(Array.isArray(o.x)){const n=Math.ceil((dur+.5)*120);this.dist=new Float32Array(n+2);for(let i=1;i<n+2;i++){const w=this.stepAt(i/120);this.dist[i]=this.dist[i-1]+Math.abs(tr(o.x,i/120)-tr(o.x,(i-1)/120))/this.S/w.L}}}
  stepAt(t){const v=(tr(this.x,t+.04)-tr(this.x,t-.04))/.08/this.S,r=smooth((Math.abs(v)-220)/160);return{v,r,L:lerp(120,300,r)}}
  blend(keys,t,res){if(!Array.isArray(keys))return res(keys);let v=res(keys[0][1]);for(let i=1;i<keys.length;i++){const k=keys[i];if(t<k[0])break;const o=k[2]||{},u=(t-k[0])/(o.d||.2);v=u>=1?res(k[1]):mixv(v,res(k[1]),ease[o.e||'back'](u))}return v}
  dirAt(t){const k=this.dir;if(!Array.isArray(k))return k===undefined?1:k;let v=k[0][1];for(let i=1;i<k.length;i++)if(t>=k[i][0])v=lerp(k[i-1][1],k[i][1],ease.io((t-k[i][0])/.14));return v}
  state(t){let p=this.blend(this.pose||'stand',t,n=>DP[n](t+this.seed));const x=tr(this.x||0,t),y=tr(this.y||0,t);let run=0;
    if(this.dist){const{v,r}=this.stepAt(t);run=smooth((Math.abs(v)-40)/120);if(run>0){const i=clamp(t*120,0,this.dist.length-2),ph=lerp(this.dist[i|0],this.dist[(i|0)+1],i%1);const G=fast=>{let g;
        if(fast){const a=ph*TAU,leg=(o,b)=>{const u=a+o;return[b+Math.cos(u)*58,Math.min(0,-s(u)*30)]},e=Math.cos(a);g={hip:[-46-8*e,-66-8*s(a)-6],ch:[38+8*e,-70+7*s(a+.6)-6],hd:[42,-34+4*s(a+1)],ff:[leg(0,40),leg(-.45,44)],fh:[leg(PI*.95,-46),leg(PI*.95-.45,-42)],tail:100+18*s(a),ear:40+22*s(a+1.2),tilt:3*s(a)}}
        else{const leg=(o,b)=>{const u=((ph+o)%1+1)%1;return u<.55?[b+30*(.5-u/.55)*2*.55,0]:[b+30*(-.5+(u-.55)/.45)*2*.55,-14*s((u-.55)/.45*PI)]};g={...DP.stand(t),ff:[leg(0,30),leg(.5,42)],fh:[leg(.5,-52),leg(0,-40)]};g.ear=6*s(ph*TAU*2)}return g};
        p=mixv(p,r<=0?G(0):r>=1?G(1):mixv(G(0),G(1),r),run)}}
    if(this.hop)for(const h of this.hop){const u=(t-h[0])/(h[2]||.4);if(u>0&&u<1){const j=4*u*(1-u)*h[1];for(const k of['hip','ch'])p[k]=[p[k][0],p[k][1]-j];p.lift=(p.lift||0)+j;p.ff=p.ff.map(f=>[f[0],f[1]-j]);p.fh=p.fh.map(f=>[f[0],f[1]-j]);p.ear+=26*Math.cos(u*PI)}}
    return{x,y,p,dc:this.dirAt(t),run}}
  headWorld(t){const s=this.state(t);return[s.x+(s.p.ch[0]+s.p.hd[0])*s.dc*this.S,s.y+(s.p.ch[1]+s.p.hd[1])*this.S]}
  draw(G,t,o={}){const st=this.state(t),{p,dc}=st,c=G.c,S=this.S,F=this.blend(this.face||'neutral',t,n=>({...DN,...DE[n]})),lk=this.look?(()=>{let v=[.5*dc,0];for(const q of this.look)if(t>=q[0])v=mixv(v,q[1],ease.io((t-q[0])/.16));return v})():[.55*dc,0];
    const w=2.3,i=Math.floor(t/w+this.seed*.3),tb=(i-this.seed*.3+.5)*w,blink=Math.abs(t-tb)<.06?1:0;
    c.fillStyle='rgba(20,16,50,.24)';c.beginPath();c.ellipse(st.x,st.y+4,72*S*(1-clamp((p.lift||0)/300)),11*S,0,0,TAU);c.fill();
    c.save();c.translate(st.x,st.y);c.scale(S,S);const X=q=>[q[0]*dc,q[1]],h=X(p.hip),k=X(p.ch),lw=G.lw=o.lw||7.5;
    const br=s(t*5)*1.2,rh=29,rc=28+br;
    const leg=(a,f,bk,col)=>{const A=X(a),B=X(f),L=Math.hypot(B[0]-A[0],B[1]-A[1]),m=[(A[0]+B[0])/2+(bk?-1:1)*dc*Math.max(0,68-L)*.35,(A[1]+B[1])/2];G.tube(13,col,c=>{c.moveTo(...A);c.quadraticCurveTo(...m,B[0],B[1]-9)},lw*.9);G.s(CREAM,lw*.9,ell(B[0]+4*dc,B[1]-7,12,8))};
    const hull=c=>{const a=Math.atan2(k[1]-h[1],k[0]-h[0]);c.arc(h[0],h[1],rh,a+PI/2,a-PI/2);c.arc(k[0],k[1],rc,a-PI/2,a+PI/2);c.closePath()};
    const tail=()=>{const a=(p.tail)*D,b=[h[0]-dc*rh*.8,h[1]-rh*.4],e=[b[0]-dc*Math.sin(a)*46,b[1]-Math.cos(a)*46];G.tube(12,FUR,c=>{c.moveTo(...b);c.quadraticCurveTo(b[0]-dc*26,b[1]-4,...e)},lw*.9);if(!G.halo)G.line(12,CREAM,c=>{c.moveTo(lerp(b[0],e[0],.93),lerp(b[1],e[1],.93));c.lineTo(...e)})};
    const lag=st.run*0;for(const hl of o.halo===0?[0]:[7,0]){G.halo=hl;const dk=shade(FUR,-.18),sit=clamp((-44-p.hip[1]*-1+0)/1);
      tail();leg([p.ch[0]+6,p.ch[1]+12],p.ff[1],0,dk);leg([p.hip[0]+6,p.hip[1]+8],p.fh[1],1,dk);
      G.s(FUR,lw,hull);G.clip(hull,c=>{c.fillStyle=CREAM;c.beginPath();c.ellipse(k[0]+dc*14,k[1]+12,22,34,0,0,TAU);c.fill();c.fillStyle='rgba(60,20,40,.14)';c.beginPath();c.ellipse(h[0]-dc*6,h[1]+24,60,18,0,0,TAU);c.fill();c.fillStyle=EAR;c.beginPath();c.ellipse(h[0]+dc*6,h[1]-20,22,17,.3,0,TAU);c.fill()});
      leg([p.hip[0],p.hip[1]+10],p.fh[0],1,FUR);if(p.hip[1]>-45){G.s(FUR,lw,ell(h[0]+dc*8,h[1]+6,25,24));if(!G.halo){}}leg([p.ch[0],p.ch[1]+14],p.ff[0],0,FUR);
      const hd=[k[0]+p.hd[0]*dc,k[1]+p.hd[1]],n=[lerp(k[0],hd[0],.45),lerp(k[1],hd[1],.45)];
      G.tube(30,FUR,c=>{c.moveTo(k[0]+dc*2,k[1]-6);c.lineTo(...n)},lw);if(!G.halo)G.line(30,FUR,c=>{c.moveTo(k[0],k[1]+4);c.lineTo(...n)});
      G.tube(9,RED,c=>{const a=[lerp(k[0],hd[0],.32),lerp(k[1],hd[1],.32)];c.moveTo(a[0]-15,a[1]-4);c.quadraticCurveTo(a[0],a[1]+9,a[0]+17,a[1]-1)},4.5);G.s('#ffd23f',4,ell(lerp(k[0],hd[0],.32)+dc*4,lerp(k[1],hd[1],.32)+13,7.5));
      const it=hold(this.hold,t);
      G.at(hd[0],hd[1],p.tilt*D*dc,1,1,()=>{head(G,{F,yaw:lk[0]*.95,nod:lk[1],ear:[p.ear*.8,noise(t,3)*2],t,blink,gz:this.gaze||[0,0]});if(it&&it[1]==='hat')G.at(dc*44,50,dc*.35,.6,.6,()=>require('./chars').SPEC.beanie(G,{R:80,yaw:.2*dc,lag:[-st.run*12*dc,0]}));if(it&&it[1]==='wear')G.at(-dc*3,-8,-.08*dc,.58,.58,()=>require('./chars').SPEC.beanie(G,{R:80,yaw:lk[0]*.7,lag:[0,0]}));if(it&&it[1]==='hotdog')G.at(dc*30,24,.08*dc,dc*.8,.8,()=>require('./items').hotdog(G))});
    }G.halo=0;c.restore();G.lw=8;return st}}
module.exports={Dog,headIcon,DP,DE};
