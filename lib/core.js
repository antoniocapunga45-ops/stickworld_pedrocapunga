// core.js - matematica, easing, faixas de animacao e "pincel" com contorno + halo branco
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');const path=require('path');
for(const f of ['Luckiest','Baloo','Bangers'])GlobalFonts.registerFromPath(path.join(__dirname,'../assets/fonts',f+'.ttf'),f);
const PI=Math.PI,TAU=PI*2,D=PI/180;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,u)=>a+(b-a)*u,mix=lerp;
const smooth=u=>{u=clamp(u);return u*u*(3-2*u)};
const ease={lin:u=>u,io:smooth,out:u=>1-(1-u)**3,in:u=>u**3,expo:u=>u>=1?1:1-2**(-10*u),
  back:u=>{const c=1.9;return 1+(c+1)*(u-1)**3+c*(u-1)**2},                    // passa do alvo e volta
  anti:u=>{const c=1.7,k=c*1.3;return u<.5?((2*u)**2*((k+1)*2*u-k))/2:((2*u-2)**2*((k+1)*(2*u-2)+k)+2)/2}, // antecipa + passa
  elastic:u=>u<=0?0:u>=1?1:2**(-9*u)*Math.sin((u*8-.75)*TAU/3)+1,
  bounce:u=>{const n=7.5625,d=2.75;return u<1/d?n*u*u:u<2/d?n*(u-=1.5/d)*u+.75:u<2.5/d?n*(u-=2.25/d)*u+.9375:n*(u-=2.625/d)*u+.984375}};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const noise=(t,s=0)=>{const i=Math.floor(t),f=smooth(t-i);return lerp(hash(i+s*57),hash(i+1+s*57),f)*2-1};
const mixv=(a,b,u)=>{if(typeof a==='number'&&typeof b==='number')return a+(b-a)*u;
  if(Array.isArray(a)&&Array.isArray(b))return a.map((v,i)=>mixv(v,b[i]===undefined?v:b[i],u));
  if(a&&b&&typeof a==='object'&&typeof b==='object'){const o={...a};for(const k in b)o[k]=k in a?mixv(a[k],b[k],u):b[k];return o}
  return u<.5?(a===undefined?b:a):(b===undefined?a:b)};
// faixa: [[t,valor,easing?],...]  (o easing pertence ao troco que CHEGA a essa chave)
const tr=(k,t)=>{if(!Array.isArray(k)||!Array.isArray(k[0]))return k;if(t<=k[0][0])return k[0][1];
  for(let i=1;i<k.length;i++)if(t<k[i][0]){const a=k[i-1],b=k[i];return mixv(a[1],b[1],(ease[b[2]||'io'])((t-a[0])/(b[0]-a[0])))}return k[k.length-1][1]};
const hold=(k,t)=>{let v=null;for(const x of k||[])if(t>=x[0])v=x;return v};      // ultima chave activa
const hex=c=>{c=c.replace('#','');if(c.length===3)c=[...c].map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(c.substr(i,2),16))};
const rgb=(a,al=1)=>al<1?`rgba(${a.map(v=>Math.round(clamp(v,0,255))).join()},${al})`:'#'+a.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
const cmix=(a,b,u)=>rgb(mixv(hex(a),hex(b),u));const shade=(c,u)=>u<0?cmix(c,'#1b1030',-u):cmix(c,'#ffffff',u);
const INK='#15131a';
class Pen{ // todos os desenhos passam por aqui; com halo>0 desenha so a silhueta branca por tras
  constructor(ctx){this.c=ctx;this.halo=0;this.ink=INK;this.lw=8;ctx.lineJoin=ctx.lineCap='round'}
  s(fill,lw,fn,ink){const c=this.c;c.beginPath();fn(c);if(this.halo){c.strokeStyle=c.fillStyle='#fff';c.lineWidth=(lw||0)+this.halo*2;if(fill)c.fill();c.stroke();return}
    if(fill){c.fillStyle=fill;c.fill()}if(lw){c.strokeStyle=ink||this.ink;c.lineWidth=lw;c.stroke()}}
  line(w,col,fn){const c=this.c;c.beginPath();fn(c);c.strokeStyle=this.halo?'#fff':col||this.ink;c.lineWidth=w+this.halo*2;c.stroke()}
  tube(w,col,fn,lw=this.lw){const c=this.c;c.beginPath();fn(c);if(this.halo){c.strokeStyle='#fff';c.lineWidth=w+2*lw+this.halo*2;c.stroke();return}
    c.strokeStyle=this.ink;c.lineWidth=w+2*lw;c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  clip(fn,draw){if(this.halo)return;const c=this.c;c.save();c.beginPath();fn(c);c.clip();draw(c);c.restore()}
  at(x,y,r,sx,sy,fn){const c=this.c;c.save();c.translate(x,y);if(r)c.rotate(r);if(sx!==1||sy!==1)c.scale(sx,sy);fn(this);c.restore()}
}
const poly=(p,close)=>c=>{p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(close)c.closePath()};
const blob=p=>c=>{const n=p.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let s=m(p[n-1],p[0]);c.moveTo(...s);for(let i=0;i<n;i++)c.quadraticCurveTo(...p[i],...m(p[i],p[(i+1)%n]));c.closePath()};
const ell=(x,y,rx,ry=rx,r=0)=>c=>c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),r,0,TAU);
const rr=(x,y,w,h,r)=>c=>c.roundRect(x,y,w,h,r);
module.exports={createCanvas,PI,TAU,D,clamp,lerp,mix,smooth,ease,rng,hash,noise,mixv,tr,hold,hex,rgb,cmix,shade,INK,Pen,poly,blob,ell,rr};
