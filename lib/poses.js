// poses.js - espaco "de frente": x positivo = para onde olha. bracos [ombro,antebraco] em graus (0 = para baixo, + = frente),
// ou {h:[x,y]} mao relativa ao centro da cabeca em raios, ou {n:[x,y]} relativa ao pescoco em px. A = lado de tras do ecra (perto), B = lado da frente.
// pes [x, altura, angulo]. splay 1 = pontas para fora. Tudo pode depender do tempo t (ciclos).
const s=Math.sin,PI=Math.PI,sq=(t,f)=>Math.sign(s(t*f))*Math.pow(Math.abs(s(t*f)),.5);
const B0={hip:112,hx:0,lean:0,bend:0,tilt:0,nod:0,turn:.5,y:0,rot:0,sq:0,A:[-16,-8],B:[16,22],fA:[-20,0,0],fB:[20,0,0],splay:.0,hA:'fist',hB:'fist',top:0,kA:1,kB:1,sh:0};
const P={
 idle:t=>({splay:1,lean:s(t*1.3)*.8}),
 hips:t=>({splay:1,A:[-52,42],B:[52,-42],lean:-3,fA:[-26,0,0],fB:[26,0,0]}),
 proud:t=>({splay:1,A:[-55,45],B:[55,-45],lean:-9,bend:8,nod:.12,fA:[-28,0,0],fB:[28,0,0]}),
 crossed:t=>({splay:1,A:{n:[26,50]},B:{n:[-22,42]},top:1,lean:-5}),
 talk:t=>({splay:1,A:[-24+4*s(t*3),20+8*s(t*5)],B:[38+12*s(t*6.1),105+22*s(t*7.3)],hB:'open',lean:3+2*s(t*3.1),tilt:3*s(t*4.2)}),
 explain:t=>({splay:1,A:[-42+8*s(t*5),-105+14*s(t*6.3)],B:[42+8*s(t*5.4+1),105+14*s(t*6.1+2)],hA:'open',hB:'open',tilt:4*s(t*3.6)}),
 point:t=>({lean:8,B:[88,90],A:[-40,38],hB:'point',fA:[-30,0,0],fB:[28,0,0],tilt:2}),
 pointUp:t=>({splay:1,B:[88,158,1.1],A:[-50,42],hB:'point',lean:-3}),
 pointDown:t=>({lean:10,B:[48,30],A:[-40,38],hB:'point',nod:-.2}),
 think:t=>({splay:1,top:1,B:{h:[.3,.86]},A:{n:[30,66]},hB:'point',tilt:6,lean:-2,nod:.1}),
 laugh:t=>({splay:1,lean:-8+5*s(t*19),bend:6,A:{n:[4,62]},B:{n:[24,58]},top:1,nod:.22+.05*s(t*19),hip:108+3*s(t*19),tilt:-6}),
 cheer:t=>({splay:1,y:Math.abs(s(t*8))*34,hip:112-10*Math.max(0,-s(t*16)),A:[-118+8*s(t*16),-150,1.25],B:[118+8*s(t*16+1),150,1.25],hA:'open',hB:'open',nod:.2}),
 jump:t=>({y:80,A:[-115,-145,1.2],B:[115,145,1.2],fA:[-42,52,40],fB:[34,66,-10],nod:.2,hA:'open',hB:'open'}),
 crouch:t=>({hip:70,lean:24,A:[-50,-70],B:[-10,30],fA:[-26,0,0],fB:[24,0,0]}),
 shrug:t=>({splay:1,A:[-34,-128],B:[34,128],hA:'open',hB:'open',tilt:8,sh:-9}),
 facepalm:t=>({splay:1,top:1,B:{h:[.2,-.12]},hB:'open',A:[-14,-4],tilt:8,nod:-.22,lean:8}),
 sobbing:t=>({splay:0,lean:14+3*s(t*17),bend:-10,A:[-10,18],B:[12,30],nod:.1,tilt:4*s(t*9),hip:104+2*s(t*17),fA:[-16,0,0],fB:[20,0,0]}),
 cry:t=>({lean:14,bend:-8,A:{h:[-.32,.12]},B:{h:[.5,.12]},top:1,nod:-.15,hip:106+2*s(t*15)}),
 scared:t=>({lean:-13,A:{h:[-.25,.95]},B:{h:[.55,.95]},top:1,hA:'open',hB:'open',hip:102+1.5*s(t*50),fA:[-10,0,0],fB:[14,0,0]}),
 recoil:t=>({lean:-20,A:[-70,-120],B:[62,112],hA:'open',hB:'open',fA:[-34,0,0],fB:[22,8,-18],nod:.08}),
 stop:t=>({lean:-10,B:[82,150],A:[30,120],hA:'stop',hB:'stop',top:0,fA:[-30,0,0],fB:[18,0,0],turn:.45}),
 angry:t=>({splay:1,lean:7,A:[-26,14],B:[26,34],sh:-6,fA:[-28,0,0],fB:[28,0,0],nod:-.12}),
 rage:t=>({splay:1,lean:4+2*s(t*40),A:[-62,-150+8*s(t*38)],B:[62,150+8*s(t*41)],sh:-8,fA:[-32,0,0],fB:[32,0,0]}),
 sit:t=>({hip:66,hx:-8,lean:-3,fA:[42,0,0],fB:[54,0,0],A:[14,55],B:[24,60]}),
 sitRelax:t=>({hip:66,hx:-10,lean:-12,fA:[44,0,0],fB:[60,0,0],A:[-38,-20],B:[26,58],nod:.08}),
 sitGround:t=>({hip:20,hx:-22,lean:-10,fA:[66,0,-24],fB:[82,0,-24],A:[-34,-14],B:[24,58]}),
 meditate:t=>({hip:20+3*s(t*1.6),y:16+6*s(t*1.6),fA:[46,4,0],fB:[-40,4,0],kB:-1,A:[-46,30],B:[46,-30],hA:'open',hB:'open',turn:0}),
 sleep:t=>({hip:22,hx:-20,lean:82+1.5*s(t*2),bend:3,fA:[-128,4,70],fB:[-114,6,70],A:{h:[.35,.75]},B:[60,120],tilt:-6,turn:.35}),
 lie:t=>({hip:20,hx:-10,lean:-84,fA:[92,6,-70],fB:[104,8,-70],A:[-150,-110],B:[-10,10],turn:.2}),
 kneel:t=>({hip:62,lean:10,fA:[-52,0,58],fB:[34,0,0],A:[-8,20],B:[52,74]}),
 kneelPlead:t=>({hip:58,lean:8,fA:[-52,0,58],fB:[-40,0,58],A:{n:[52,18]},B:{n:[60,16]},top:1,nod:.18}),
 wave:t=>({splay:1,top:1,B:[104,146+24*s(t*13),1.32],A:[-16,-6],hB:'open',tilt:5,lean:-2}),
 thumbs:t=>({splay:1,B:[52,122],A:[-50,42],hB:'thumb',lean:3}),
 peace:t=>({splay:1,B:[78,148],A:[-50,42],hB:'peace',tilt:8}),
 present:t=>({splay:1,B:[72,98],A:[-46,40],hB:'open',lean:-4}),
 reach:t=>({lean:16,B:[86,92],A:[-24,-10],hB:'open',fA:[-34,0,18],fB:[26,0,0]}),
 hold:t=>({B:[34,104],A:[-22,8],hB:'grip'}),
 holdHigh:t=>({splay:1,B:[112,150,1.25],A:[-50,42],hB:'grip',nod:.26,lean:-5}),
 give:t=>({lean:12,B:[72,92],A:[-20,6],hB:'grip',fA:[-28,0,0],fB:[24,0,0]}),
 eat:t=>({splay:1,top:1,B:{h:[.72,.52]},A:{h:[.1,.92]},hB:'grip',hA:'grip',lean:3}),
 sneak:t=>({lean:26,bend:-12,hip:88,A:[-20,70],B:[56,120],fA:[-34,0,24],fB:[30,0,0],hA:'open',hB:'open'}),
 pant:t=>({lean:42+5*s(t*11),bend:-14,hip:100,A:{n:[26,74]},B:{n:[40,66]},top:1,nod:.42+.05*s(t*11),fA:[-26,0,0],fB:[26,0,0]}),
 push:t=>({lean:34,A:[72,92],B:[78,96],hA:'open',hB:'open',fA:[-64,0,30],fB:[8,0,0]}),
 carry:t=>({lean:-10,A:[40,92],B:[46,96],hA:'open',hB:'open',top:1}),
 dance:t=>({splay:1,lean:9*s(t*9),hip:106+6*Math.abs(s(t*9)),A:[-70-50*s(t*9),-120-40*s(t*9)],B:[70-50*s(t*9),120-40*s(t*9)],tilt:-8*s(t*9),fA:[-26,Math.max(0,14*s(t*9)),0],fB:[26,Math.max(0,-14*s(t*9)),0],turn:.3*s(t*4.5)}),
 kick:t=>({lean:-20,A:[-60,-20],B:[-20,60],fA:[-6,0,0],fB:[98,64,-50]}),
 faint:t=>({hip:22,hx:-24,lean:-86,fA:[86,26,-60],fB:[100,4,-70],A:[-120,-100],B:[-150,-130],hA:'open',hB:'open',turn:.15}),
 hugLow:t=>({hip:64,lean:26,bend:-8,fA:[-50,0,58],fB:[36,0,0],A:[46,96],B:[60,112],hA:'open',hB:'open',top:1,nod:-.08}),
 read:t=>({splay:1,A:{n:[30,34]},B:{n:[62,30]},hA:'grip',hB:'grip',top:1,nod:-.28}),
 phone:t=>({splay:1,top:1,B:[100,178,1.25],A:[-50,42],hB:'grip',tilt:6}),
 salute:t=>({splay:0,top:1,B:[112,196,1.6],A:[-10,-4],hB:'flat',lean:-4,fA:[-9,0,0],fB:[9,0,0]}),
 bow:t=>({lean:52,B:{n:[24,48]},A:[-40,-30],nod:-.3,fA:[-14,0,0],fB:[14,0,0],top:1}),
 cane:t=>({splay:1,lean:9,B:[30,58],A:[-8,6],hB:'grip'}),
 grabHead:t=>({splay:1,A:[-122+2*s(t*30),-176,1.42],B:[122+2*s(t*31),176,1.42],hA:'open',hB:'open',top:1,lean:-6}),
 walkHands:t=>({}),
};
// ciclo de andar/correr: f 0..1; pe apoiado recua exactamente a velocidade do corpo -> nunca escorrega
function gait(ph,run,L){const ds=run>.5?.36:.58,H=run>.5?44:20,o={};
  const foot=p=>{p=((p%1)+1)%1;if(p<ds){const u=p/ds;return[L*ds*(.5-u),0,u<.18?-(1-u/.18)*(run>.5?8:20):u>.72?(u-.72)/.28*38:0]}
    const u=(p-ds)/(1-ds),e=u-Math.sin(u*2*PI)/(2*PI)*.55;return[L*ds*(-.5+e)+(run>.5?-Math.sin(PI*u)*12*(1-u):0),Math.sin(PI*Math.pow(u,.8))*H,38*(1-u*1.7)+(run>.5?Math.sin(PI*u)*42*(1-u):0)]};
  o.fA=foot(ph);o.fB=foot(ph+.5);const w=s(ph*2*PI),w2=Math.cos(ph*4*PI);
  if(run>.5){o.hip=104+0*w2;o.y=8+11*s((ph*2-.36)*2*PI);o.lean=17;o.A=[-48*Math.cos(ph*2*PI)-4,-48*Math.cos(ph*2*PI)+86];o.B=[48*Math.cos(ph*2*PI)-4,48*Math.cos(ph*2*PI)+86];o.nod=.06+.04*w2;o.tilt=-6}
  else{o.hip=108-3.5*Math.cos((ph*2-.12)*2*PI)*1;o.y=0;o.lean=3;const c=Math.cos(ph*2*PI);o.A=[-34*c,-34*c+(c<0?22:8)];o.B=[34*c,34*c+(c>0?22:8)];o.nod=.02+.03*w2;o.tilt=2*c}
  o.splay=0;return o}
module.exports={P,B0,gait};
