// node check.js <ep> : procura saltos bruscos de articulacoes, pes a escorregar e valores invalidos
const f=require('./episodes/'+process.argv[2]+'/film.js');let bad=0,n=0,slip=[];
f.shots.forEach((s,k)=>{for(const a of s.actors||[]){if(!a.sp)continue;let P=null,V=null;for(let t=0;t<s.dur;t+=1/60){const q=a.state(t),h=a.headWorld(t),A=a.handWorld(t,'A'),B=a.handWorld(t,'B'),j=[...h,...A,...B];n++;if(j.some(v=>!isFinite(v))){console.log('NaN',k+1,a.id,t);bad++;break}
  if(P){const v=j.map((x,i)=>x-P[i]);const m=Math.max(...v.map(Math.abs));if(m>62){console.log(`salto plano ${k+1} ${a.id} t=${t.toFixed(2)} ${m.toFixed(0)}px/frame60`);bad++}V=v}P=j;
  if(q.W>.98&&t>1/60){const g=a.state(t-1/60);for(const z of['fA','fB'])if(q.p[z][1]===0&&g.p[z][1]===0&&g.W>.98)slip.push(Math.abs((q.x+q.p[z][0]*q.dc*a.S)-(g.x+g.p[z][0]*g.dc*a.S)))}}}});
slip.sort((a,b)=>a-b);console.log(n,'poses verificadas,',bad,'problemas; deslize do pe apoiado: mediana',(slip[slip.length>>1]||0).toFixed(2),'px, p95',(slip[slip.length*.95|0]||0).toFixed(2),'px')
