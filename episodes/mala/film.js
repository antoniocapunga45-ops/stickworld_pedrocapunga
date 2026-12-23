// The Suitcase - Kito e Zeca encontram uma mala cheia de dinheiro
const C=require('../../lib/core');const{lerp,clamp,smooth,ease,hash,ell,poly}=C;const{Film}=require('../../lib/film');const F=require('../../lib/fx');const I=require('../../lib/items');const{P}=require('../../lib/poses');
const f=new Film('mala');
const sh=(G,x,y,w,h=13)=>{G.c.fillStyle='rgba(45,30,80,.32)';G.c.beginPath();G.c.ellipse(x,y,w,h,0,0,7);G.c.fill()};
const caseG=(G,x,y,s=1)=>{sh(G,x,y+2,82*s);G.at(x,y-88*s,0,s,s,()=>{G.halo=4.5;I.mala(G);G.halo=0;I.mala(G)})};
const obj=(G,x,y,s,fn,hl=5)=>G.at(x,y,0,s,s,()=>{if(hl){G.halo=hl;fn();G.halo=0}fn()});
const hug={A:{n:[42,70]},B:{n:[50,58]},hA:'grip',hB:'grip',top:1};
// 1. rua: os dois a passear... e uma mala
f.shot(3.0,(A,B)=>({set:'rua',cam:[[0,{x:-70,y:-262,z:1.12}],[1.9,{x:30,y:-250,z:1.3}],[3.0,{x:70,y:-240,z:1.5},'out']],vo:[[.12,'n1']],sfx:[[0,'step*',.45,{every:.34,n:6}],[2.05,'shine',.4],[2.12,'pop',.35]],
 under:(G,t)=>{const x=285;if(t>1.7){G.c.globalAlpha=smooth((t-1.7)*3)*.8;F.rays(G,x,-45,t,{r1:270,r0:40});G.c.globalAlpha=1}caseG(G,x,10,1.0)},
 actors:[A('zeca',{x:[[0,-600],[1.95,-255,'lin'],[2.2,-235,'out']],y:0,pose:[[0,{base:'idle'}],[2.12,'recoil',{d:.2}],[2.6,'idle',{d:.3}]],face:[[0,'bored'],[2.1,'shock',{d:.1}]],look:[[0,[.45,0]],[2.1,[.7,-.18]]],gaze:[[0,[0,0]],[2.1,[1,-.5]]]}),
  A('kito',{x:[[0,-360],[1.95,-15,'lin'],[2.15,5,'out']],y:14,pose:[[0,'idle'],[2.05,'recoil',{d:.16}],[2.55,{base:'reach',lean:12},{d:.26}]],face:[[0,'joy'],[2.02,'shock',{d:.08}]],hop:[[2.05,46,.36]],look:[[0,[-.35,.02]],[.9,[.5,.04]],[2.0,[.75,-.2]]],gaze:[[0,[0,0]],[2.0,[1,-.6]]]})],
 over:(G,t)=>{F.sparkles(G,285,-50,t,{n:5,r:88,s:19});F.bangs(G,55,-440,(t-2.1)/.85,.12,.72,'!')}}));
// 2. Kito ajoelha-se
f.shot(1.55,(A,B)=>({set:'rua',blur:3,cam:[[0,{x:20,y:-205,z:1.72}],[1.55,{x:32,y:-202,z:1.84}]],sfx:[[.05,'swish',.4]],
 under:(G,t)=>F.rays(G,205,-48,t,{r1:330,r0:40}),
 actors:[A('zeca',{x:-205,y:-6,pose:[[0,'idle'],[.35,{base:'crouch',hip:92,lean:22,A:{n:[30,74]},B:{n:[44,66]},top:1},{d:.3}]],face:[[0,'shock'],[.8,'confused']],look:[[0,[.6,-.2]]],gaze:[1,-.6]}),
  A('kito',{x:25,y:12,pose:[[0,'idle'],[.02,{base:'kneel',B:[74,82],hB:'open',lean:18},{d:.3}],[1.05,{base:'kneel',B:[66,70],hB:'open',lean:22},{d:.2}]],face:[[0,'shock']],look:[[0,[-.55,.1]],[.5,[.75,-.22]]],gaze:[[0,[-1,.2]],[.5,[1,-.5]]],say:[[.12,'k1']],loud:.7})],
 over:(G,t)=>{caseG(G,205,22,1.08);F.sparkles(G,205,-40,t,{n:6,r:98,s:15})}}));
// 3. vamos ser ricos!
f.shot(1.5,(A,B)=>({set:'rua',blur:8,cam:[[0,{x:8,y:-300,z:2.55}],[1.5,{x:4,y:-302,z:2.85}]],sfx:[[.02,'shine',.7],[.1,'pop2',.4]],
 actors:[A('kito',{x:-112,y:0,pose:[[0,{A:{n:[24,54]},B:{n:[46,48]},top:1,hA:'open',hB:'open',lean:4}]],face:[[0,'shock'],[.12,'stars',{d:.12}]],look:[[0,[.35,-.05]]],hop:[[.12,18,.25],[.8,14,.22]]}),
  A('zeca',{x:120,y:6,dir:-1,pose:[[0,'idle'],[.05,{base:'think',tilt:3},{d:.2}],[1.12,p=>({...P.laugh(p),lean:-3}),{d:.2}]],face:[[0,'smirk'],[1.15,'laugh',{d:.12}]],look:[[0,[-.2,0]]],say:[[.14,'z1']],loud:.6})],
 over:(G,t)=>{const c=G.c,g=c.createLinearGradient(0,-60,0,-300);g.addColorStop(0,'rgba(255,220,90,.22)');g.addColorStop(1,'rgba(255,220,90,0)');c.fillStyle=g;c.fillRect(-600,-300,1200,300);F.sparkles(G,-112,-330,t,{n:7,r:135,s:15})}}));
// 4. dinheiro!
f.shot(1.9,(A,B)=>({set:'rua',blur:4,cam:[[0,{x:0,y:-175,z:1.9}],[.34,{x:0,y:-190,z:1.72},'back'],[1.9,{x:0,y:-196,z:1.86}]],shake:[[.3,10,.35]],sfx:[[.16,'pop2',.7],[.28,'ching',.9],[.3,'shine',.6],[.34,'whoosh',.4]],
 under:(G,t)=>{if(t>.2)F.rays(G,0,-70,t,{r1:700,r0:80,n:16,col:`rgba(255,232,110,${.85*smooth((t-.2)*6)})`,spin:.5})},
 actors:[A('kito',{x:-178,y:-10,pose:[[0,{base:'crouch',hip:84,lean:20}],[.3,'recoil',{d:.12}],[.62,'cheer',{d:.2}]],face:[[0,'plead'],[.28,'jaw',{d:.08}],[.75,'stars',{d:.1}]],look:[[0,[.5,-.25]],[.7,[.3,0]]],say:[[.62,'k2']],loud:1.1}),
  A('zeca',{x:182,y:-6,dir:-1,pose:[[0,{base:'crouch',hip:84,lean:20}],[.34,'recoil',{d:.12}],[.8,p=>P.dance(p+.3),{d:.2}]],face:[[0,'smirk'],[.3,'shock',{d:.08}],[.8,'laugh',{d:.12}]],look:[[0,[-.5,-.25]],[.8,[-.3,0]]]})],
 over:(G,t)=>{F.notas(G,0,-90,t-.3,{n:20,vx:330,vy:560,g:900,s:.95});const k=t<.2?0:ease.back(clamp((t-.2)/.2));sh(G,0,48,150,16);obj(G,0,42,1.22,()=>I.malaAberta(G,clamp(k,0,1.12)));F.sparkles(G,0,-60,t,{n:7,r:190,s:17});F.pow(G,0,-90,(t-.24)/.35,{r:170,n:14})}}));
// 5. Seu Mario
f.shot(2.05,(A,B)=>({set:'bairro',blur:1.5,cam:[[0,{x:760,y:-240,z:1.35}],[.3,{x:752,y:-245,z:1.6},'back'],[2.05,{x:760,y:-250,z:1.72}]],shake:[[.1,9,.35]],sfx:[[0,'scratch',.5],[.06,'swish',.5],[1.55,'boing',.35]],
 actors:[A('mario',{x:[[0,430],[.24,520,'out']],y:6,pose:[[0,'angry'],[.06,{base:'point',lean:16},{d:.16}],[1.0,{base:'point',lean:12,A:[-50,44],B:[82,96]},{d:.12}],[1.25,{base:'point',lean:18},{d:.12}]],face:[[0,'angry'],[.06,'rage',{d:.1}]],look:[[0,[.6,0]]],say:[[.12,'m1']],loud:1}),
  A('zeca',{x:1035,y:-8,dir:[[0,1],[.18,-1]],pose:[[0,'laugh'],[.22,'recoil',{d:.12}],[1.0,'scared',{d:.25}]],face:[[0,'laugh'],[.2,'shock',{d:.08}],[1.0,'scared',{d:.2}]],look:[[0,[-.6,0]]]}),
  A('kito',{x:865,y:16,dir:[[0,1],[.14,-1]],pose:[[0,hug],[.16,{...hug,lean:-18,fA:[-34,0,0],fB:[22,6,-14]},{d:.12}],[1.05,{...hug,lean:-9,tilt:5},{d:.25}]],hold:[[0,{B:'caseHug'}]],face:[[0,'joy'],[.16,'shock',{d:.08}],[1.05,'worried',{d:.2}]],look:[[0,[-.55,0]]],hop:[[.16,30,.3]]})],
 over:(G,t)=>F.bangs(G,950,-492,(t-.2)/.9,-.1,.62,'!!')}));
// 6. policia
f.shot(1.5,(A,B)=>({set:'rua',blur:3,cam:[[0,{x:20,y:-250,z:1.5}],[.22,{x:-12,y:-270,z:1.95},'back'],[1.5,{x:-14,y:-272,z:2.12}]],shake:[[.1,12,.35]],sfx:[[0,'siren',.5],[0,'boom',.3]],
 under:(G,t)=>{sh(G,205,-22,200,18);obj(G,205,-26,.98,()=>I.viatura(G,t))},
 actors:[A('cop',{x:-60,y:12,pose:[[0,'hips'],[.08,{base:'stop',lean:4,B:[86,152],A:[-52,42],hA:'fist'},{d:.16}]],face:[[0,'determined'],[.06,'rage',{d:.1}]],look:[[0,[.3,0]]],say:[[.14,'c1']],loud:1})],
 screen:(G,t,s)=>{const on=Math.floor(t*7)%2;G.c.fillStyle=on?'rgba(255,40,50,.15)':'rgba(40,90,255,.17)';G.c.fillRect(0,0,s.W,s.H)}}));
// 7. olham um para o outro
f.shot(1.75,(A,B)=>({set:'rua',blur:8,cam:[[0,{x:0,y:-292,z:2.4}],[1.75,{x:0,y:-296,z:2.62}]],vo:[[.04,'n2']],sfx:[[0,'siren',.18]],
 actors:[A('zeca',{x:108,y:0,dir:[[0,-1]],pose:[[0,'scared']],face:[[0,'scared'],[.95,{base:'smirk',lid:.1,big:.5},{d:.12}]],look:[[0,[-.1,0]],[.35,[-.8,.02]]],gaze:[[0,[0,0]],[.35,[-1,0]]]}),
  A('kito',{x:-108,y:8,pose:[[0,hug]],hold:[[0,{B:'caseHug'}]],face:[[0,'scared'],[1.05,{base:'determined',big:.4},{d:.12}]],look:[[0,[.1,0]],[.55,[.8,.02]]],gaze:[[0,[0,0]],[.55,[1,0]]]})],
 screen:(G,t,s)=>{const on=Math.floor(t*7)%2;G.c.fillStyle=on?'rgba(255,40,50,.10)':'rgba(40,90,255,.12)';G.c.fillRect(0,0,s.W,s.H)}}));
// 8. fuga
f.shot(2.75,(A,B)=>{const V=760,X=x0=>[[0,x0],[2.8,x0+V*2.8,'lin']];
 const k=A('kito',{x:X(170),y:26,run:1,keepArms:1,pose:{...hug,lean:14},hold:[[0,{B:'caseHug'}]],face:[[0,'jaw'],[.75,'scared']],look:[[0,[.6,.05]],[1.0,[-.5,.02]],[1.6,[.6,.05]]],say:[[.04,'k3']],loud:1.2});
 const z=A('zeca',{x:[[0,-150],[1.3,-150+V*1.3,'lin'],[1.9,-150+V*1.3+250,'out']],y:12,gait:[[0,1],[1.2,1],[1.32,0]],run:[[0,1],[1.28,1],[1.3,0]],keepArms:[[0,0],[1.26,0],[1.3,1]],pose:[[0,{hA:'open',hB:'open'}],[1.24,{base:'sleep',A:[110,100],B:[96,84],hA:'open',hB:'open',lean:84,nod:.35},{d:.2,e:'io'}]],hop:[[1.26,58,.32]],face:[[0,'scared'],[.7,'jaw'],[1.24,'shock',{d:.08}],[1.55,'cry',{d:.1}]],look:[[0,[.6,.05]],[1.5,[.35,.2]]],say:[[.82,'z2']],loud:1.1});
 const m=A('mario',{x:X(-470),y:-6,run:1,hop:[[1.62,120,.5]],pose:{hA:'fist',hB:'fist'},face:'rage',look:[[0,[.6,0]]]}),c=A('cop',{x:X(-640),y:8,run:1,hop:[[1.86,120,.5]],pose:{hA:'fist',hB:'fist'},face:'rage',look:[[0,[.6,0]]]});
 for(const a of[z,m,c])a.pose=Array.isArray(a.pose)?a.pose:[[0,a.pose]];
 return{set:'bairro',cam:[[0,{x:-70,y:-222,z:1.22}],[1.2,{x:-110+V*1.2,y:-222,z:1.22},'lin'],[1.75,{x:-150+V*1.75,y:-212,z:1.28},'lin'],[2.75,{x:-40+V*2.75,y:-222,z:1.22},'lin']],shake:[[1.56,14,.35]],sfx:[[0,'whoosh',.6],[0,'step*',.7,{every:.145,n:18}],[1.24,'boing',.6],[1.52,'thud',1],[1.56,'slide',.4,{to:.5}],[1.64,'swish',.5],[1.88,'swish',.5]],actors:[m,c,z,k],
  under:(G,t)=>{for(const a of[k,m,c])F.runDust(G,a,t,.12);if(t<1.3)F.runDust(G,z,t,.12);for(let i=0;i<5;i++)F.dust(G,-150+V*1.3+110+i*34,14,(t-1.52-i*.05)/.6,{seed:i*7,n:5,s:1.1})},
  over:(G,t)=>{F.pow(G,-150+V*1.3+250,-60,(t-1.52)/.35,{r:80});F.notas(G,170+V*Math.min(t,2)-40,-230,t-.25,{n:9,vx:60,vy:240,g:560,s:.8,seed:5})},screen:(G,t,s)=>F.speed(G,s.W,s.H,t,{n:12,al:.38})}});
// 9. pegadinha!
f.shot(2.35,(A,B)=>({set:'bairro',blur:1,cam:[[0,{x:2880,y:-262,z:1.3}],[.5,{x:2900,y:-280,z:1.32},'out'],[2.35,{x:2915,y:-290,z:1.42}]],shake:[[.42,8,.3]],sfx:[[0,'slide',.35,{ss:.5,to:.5}],[.42,'boing',.7],[.46,'tada',.55],[1.9,'pop',.4]],
 under:(G,t)=>{sh(G,3080,-22,320,20);obj(G,3080,-26,1.12,()=>I.carrinha(G));F.pow(G,2890,-270,(t-.44)/.35,{r:190,n:14})},
 actors:[A('kito',{x:[[0,2330],[.45,2640,'out']],y:10,run:1,keepArms:1,pose:[[0,{...hug,lean:14}],[.3,{...hug,lean:-20,fA:[-20,0,0],fB:[40,10,-20]},{d:.12}],[.95,{...hug,lean:-4},{d:.3}]],hold:[[0,{B:'caseHug'}]],face:[[0,'scared'],[.42,'jaw',{d:.08}],[1.3,'confused',{d:.2}]],look:[[0,[.6,.05]],[.5,[.65,0]]]}),
  A('luna',{x:3215,y:0,dir:-1,pose:[[0,{base:'crouch',hip:46}],[.44,{B:{h:[1.25,.12]},A:{h:[.9,.42]},hB:'grip',hA:'open',top:1,lean:-3},{d:.22}]],hold:[[0,{B:'cam'}]],face:[[0,'smirk'],[.5,'wink']],look:[[0,[-.35,0]]]}),
  A('maya',{x:[[0,2920],[.4,2920],[.55,2885,'out']],y:18,dir:-1,pose:[[0,{base:'crouch',hip:46}],[.4,{base:'cheer',A:[-116,-150],B:{h:[1.02,1.12]},hB:'grip',top:1,y:0,hip:112},{d:.2}],[1.35,p=>({...P.present(p),B:{h:[1.02,1.12]},hB:'grip',top:1,A:[-60,-100],hA:'open'}),{d:.2}]],hop:[[.4,60,.36]],hold:[[0,{B:'mic'}]],face:[[0,'joy'],[.4,'joy']],look:[[0,[-.4,.02]],[1.2,[-.05,0]]],say:[[.52,'y1']],loud:.9})],
 over:(G,t)=>{F.dust(G,2670,10,(t-.2)/.5,{n:6,dir:1});F.dust(G,2700,12,(t-.28)/.5,{n:5,dir:1,seed:4});}}));
// 10. o que?
f.shot(1.15,(A,B)=>({set:'bairro',blur:7,cam:[[0,{x:2655,y:-292,z:2.7}],[1.15,{x:2655,y:-294,z:2.95}]],sfx:[[0,'scratch',.6]],
 actors:[A('kito',{x:2570,y:8,pose:[[0,hug]],hold:[[0,{B:'caseHug'}]],face:[[0,{base:'shock',mo:.0,mr:0,mc:-.1,mw:.45,big:.7,pu:.7}]],look:[[0,[.3,0]]],say:[[.26,'k4']],loud:.3}),
  A('zeca',{x:[[0,2300],[.4,2760,'out']],y:0,pose:[[0,'idle'],[.4,{base:'pant',lean:20,nod:.1},{d:.2}]],face:[[0,{base:'shock',mo:.0,mr:0,mc:-.1,mw:.45,big:.7,pu:.7}],[.5,{base:'disgust',lid:.3,ms:0,sweat:1}]],look:[[0,[.3,0]]]})],
 over:(G,t)=>{const s=ease.elastic(clamp((t-.5)/.4));if(t>.5)F.text(G,'?',2655,-425,58*s,{col:'#ffc21f',rot:.15})}}));
// 11. premio
f.shot(2.35,(A,B)=>{const z=A('zeca',{x:215,y:2,dir:-1,pose:[[0,p=>P.cheer(p+.13)]],face:[[0,'stars']],look:[[0,[-.25,0]]]});
 return{set:'rua',blur:2,cam:[[0,{x:0,y:-250,z:1.25}],[.3,{x:0,y:-240,z:1.5},'back'],[2.35,{x:0,y:-240,z:1.62}]],shake:[[.06,10,.3]],sfx:[[0,'tada',.55],[.05,'cheer',.5],[.05,'ching',.45]],
 under:(G,t)=>F.rays(G,0,-250,t,{r1:900,r0:90,n:18,col:'rgba(255,232,130,.7)',spin:.4}),
 actors:[A('mario',{x:-430,y:-34,pose:[[0,p=>P.laugh(p)]],face:'laugh',look:[[0,[.3,0]]]}),A('cop',{x:440,y:-34,dir:-1,pose:[[0,'thumbs']],face:'joy',look:[[0,[-.3,0]]]}),
  A('maya',{x:-235,y:6,pose:[[0,p=>({...P.present(p),B:{h:[1.02,1.12]},hB:'grip',top:1,A:[-110+8*Math.sin(p*12),-150],hA:'open'})]],hold:[[0,{B:'mic'}]],face:[[0,'joy']],look:[[0,[.1,0]]],say:[[.5,'y2']],loud:1}),
  A('kito',{x:-10,y:0,pose:[[0,p=>({...P.cheer(p),A:[-118,-150,1.1],B:[118,150,1.1]})]],face:[[0,'laugh']],look:[[0,[.05,.05]]]}),z],
 over:(G,t)=>{const k=ease.back(clamp((t-.04)/.24));sh(G,100,34,190);obj(G,100,-80+Math.sin(t*8)*3,1.12*k,()=>I.cheque(G),4.5);},screen:(G,t,s)=>F.confeti(G,s.W,s.H,t+1.1)}});
// 12. por do sol... e outra mala
f.shot(4.3,(A,B)=>({set:'rua',time:'sunset',cam:[[0,{x:-20,y:-205,z:1.85}],[2.35,{x:-15,y:-208,z:1.95}],[2.8,{x:195,y:-222,z:1.36},'io'],[4.3,{x:200,y:-222,z:1.43}]],vo:[[.22,'n3']],sfx:[[.1,'munch',.3,{to:1.2}],[2.55,'shine',.8],[2.62,'scratch',.4],[3.72,'pop',.6],[3.74,'tada',.5]],
 under:(G,t)=>{for(const s of[-1,1]){sh(G,s*150-15,14,66);G.at(s*150-15,8,0,-s*-1,1,()=>{G.halo=4.5;I.cadeira(G);G.halo=0;I.cadeira(G)})}if(t>2.2){G.c.globalAlpha=smooth((t-2.45)*4);F.rays(G,590,-40,t,{r1:260,r0:30});G.c.globalAlpha=1}caseG(G,590,14,.95)},
 actors:[A('kito',{x:-142,y:10,pose:[[0,p=>({...P.sit(p),hip:92,fA:[38,0,0],fB:[50,0,0],B:{h:[.86,.5]},A:{h:[.55,.72]},hA:'grip',hB:'grip',top:1,lean:1+2*Math.sin(p*9)})],[2.62,p=>({...P.sit(p),hip:92,fA:[38,0,0],fB:[50,0,0],B:{h:[1.12,1.18]},A:{h:[.75,1.3]},hA:'grip',hB:'grip',top:1,lean:-3}),{d:.14}]],hold:[[0,{B:'burger'}]],face:[[0,'yum'],[.9,'laugh'],[1.5,'yum'],[2.6,'shock',{d:.08}],[3.7,'smirk',{d:.14}]],look:[[0,[.4,0]],[2.6,[.78,0]],[3.3,[.45,0]]],gaze:[[0,[0,0]],[2.6,[1,-.1]],[3.7,[1,0]]]}),
  A('zeca',{x:116,y:10,dir:[[0,-1],[2.62,1]],pose:[[0,p=>({...P.sit(p),hip:92,fA:[38,0,0],fB:[50,0,0],B:{h:[.86,.5]},A:{h:[.55,.72]},hA:'grip',hB:'grip',top:1,lean:1+2*Math.sin(p*8+2)})],[2.66,p=>({...P.sit(p),hip:92,fA:[-30,0,0],fB:[36,0,0],B:{h:[1.12,1.18]},A:{h:[.75,1.3]},hA:'grip',hB:'grip',top:1,lean:-3}),{d:.14}]],hold:[[0,{B:'burger'}]],face:[[0,'laugh'],[.8,'yum'],[2.6,'shock',{d:.08}],[3.78,'smirk',{d:.14}]],look:[[0,[-.4,0]],[2.62,[.75,-.1]],[3.3,[-.6,.02]]],gaze:[[0,[0,0]],[2.62,[1,-.4]],[3.3,[-1,0]]],say:[[2.86,'z3']],loud:.3})],
 over:(G,t)=>{sh(G,-14,34,120);obj(G,-14,30,.98,()=>I.mesa(G),4.5);if(t>2.4)F.sparkles(G,590,-40,t,{n:6,r:88,s:18})},
 screen:(G,t,s)=>{if(t>3.98){const k=(t-3.98)/.3;F.iris(G,s.W,s.H,s.W*.35,s.H*.45,1150*(1-ease.io(clamp(k))))}}}));
f.music=[[0,3.0,'happy'],[3.05,8.0,'happy'],[10.05,13.3,'sneaky'],[13.3,18.15,'chase'],[19.5,21.8,'happy'],[21.85,24.35,'warm'],[24.75,26.05,'sneaky']];
module.exports=f;
