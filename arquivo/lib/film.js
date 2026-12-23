// film.js - junta planos num episodio; exporta tambem a lista de sons (audio.json) para a mistura
const fs=require('fs'),path=require('path');const{Actor}=require('./rig');const{Dog}=require('./dog');const{Shot}=require('./stage');
class Film{constructor(name,{fps=30,W=1920,H=1080}={}){Object.assign(this,{name,fps,W,H,shots:[],dur:0});this.voice=JSON.parse(fs.readFileSync(path.join(__dirname,'../episodes',name,'voice/voice.json')))}
  shot(dur,fn){const f=this,cur={dur};const A=(id,o)=>new Actor({id,...o},dur,f.voice),B=o=>new Dog(o,dur);const o=fn(A,B);const s=new Shot({...o,dur},this.W,this.H);s.t0=this.dur;this.shots.push(s);this.dur+=dur;return this}
  frame(ctx,t){let s=this.shots[0];for(const q of this.shots)if(t>=q.t0-1e-6)s=q;if(this.last&&this.last!==s){this.last.L=null}this.last=s;s.render(ctx,t-s.t0)}
  audio(){const e=[];for(const s of this.shots){for(const a of s.actors||[])for(const[t,id]of a.say||[])e.push({t:+(s.t0+t).toFixed(3),voice:id,who:a.id});for(const[t,id]of s.vo||[])e.push({t:+(s.t0+t).toFixed(3),voice:id,who:'narrator'});for(const[t,f,g,o]of s.sfx||[])e.push({t:+(s.t0+t).toFixed(3),sfx:f,gain:g||1,...o})}return{dur:this.dur,music:this.music||[],cuts:this.shots.map(s=>+s.t0.toFixed(3)),ev:e}}}
module.exports={Film};
