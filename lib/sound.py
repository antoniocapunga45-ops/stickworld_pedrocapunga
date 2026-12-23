"""sound.py <ep> : voz + musica original (sintetizada) + efeitos -> episodes/<ep>/mix.wav. Tudo sincronizado por audio.json"""
import sys,json,os,subprocess,numpy as np,soundfile as sf
from scipy.signal import fftconvolve,butter,sosfilt
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));ep=sys.argv[1];D=f'{ROOT}/episodes/{ep}/';A=json.load(open(D+'audio.json'));SR=48000;N=int((A['dur']+.05)*SR);R=np.random.default_rng(5)
def load(f,ss=0,to=None):
    c=['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(to)] if to else [])+['-i',f,'-ar',str(SR),'-ac','1','-f','f32le','-'];x=np.frombuffer(subprocess.run(c,capture_output=True,check=True).stdout,np.float32).astype(float).copy()
    if len(x)>800: x[:200]*=np.linspace(0,1,200);k=min(2400,len(x)//4);x[-k:]*=np.linspace(1,0,k)
    return x
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
T=lambda d:np.arange(int(d*SR))/SR
def step():
    t=T(.09);return (bp(R.normal(size=len(t)),180,1500)*np.exp(-t*60)*1.2+np.sin(2*np.pi*95*t)*np.exp(-t*50)*.5)*.5
def swish(d=.26):
    t=T(d);e=np.sin(np.pi*t/d)**2;return bp(R.normal(size=len(t)),700,5000)*e*.8
def shine():
    t=T(1.1);return sum(np.sin(2*np.pi*f*t)*np.exp(-np.maximum(0,t-i*.055)*5)*(t>i*.055) for i,f in enumerate((1568,1976,2349,3136,3951)))*.12
def boom():
    t=T(.9);return np.tanh(np.sin(2*np.pi*(70*t+18*(1-np.exp(-t*18))))*np.exp(-t*5)*2)*.8+bp(R.normal(size=len(t)),100,900)*np.exp(-t*22)*.5
def thud():
    t=T(.4);return np.sin(2*np.pi*(62*t+9*(1-np.exp(-t*30))))*np.exp(-t*13)+bp(R.normal(size=len(t)),150,1200)*np.exp(-t*40)*.6
def sob():
    t=T(.5);f=520+90*np.sin(2*np.pi*7*t)-160*t;p=2*np.pi*np.cumsum(f)/SR;return (np.sin(p)+.4*np.sin(2*p))*np.sin(np.pi*t/.5)*.15
def siren():
    t=T(1.6);f=np.where((t*2.6)%1<.5,960,720);p=2*np.pi*np.cumsum(f)/SR;return (np.sin(p)+.35*np.sin(2*p)+.2*np.sin(3*p))*np.clip(t*12,0,1)*np.clip((1.6-t)*3,0,1)*.2
def clap():
    t=T(.12);return bp(R.normal(size=len(t)),900,3800)*np.exp(-t*38)*.5
def cheer():
    t=T(2.0);b=bp(R.normal(size=len(t)),500,2600);e=np.clip(t*7,0,1)*np.exp(-t*1.1);o=b*e*.45
    for i in range(46):
        c=clap()*R.uniform(.5,1.1);k=int(R.uniform(.02,1.75)*SR);o[k:k+len(c)]+=c[:len(o)-k]*np.exp(-k/SR*.7)
    return o
SY=dict(siren=siren,cheer=cheer,step=step,swish=swish,shine=shine,boom=boom,thud=thud,sob=sob)
fx=np.zeros(N+SR);vo=np.zeros(N+SR)
def put(b,x,t,g=1):
    i=int(t*SR)
    if i<len(b): x=x[:len(b)-i];b[i:i+len(x)]+=x*g
for e in A['ev']:
    if 'voice' in e: put(vo,load(D+f"voice/{e['voice']}.wav"),e['t'],1.0 if e['who']=='narrator' else 1.05)
    else:
        n=e['sfx'].rstrip('*')
        for k in range(e.get('n',1)):
            if n in SY:x=SY[n]()
            else:
                x=load(f'{ROOT}/assets/sfx/{n}.mp3',e.get('ss',0),e.get('to'));x=x/max(.05,np.sqrt((x[np.abs(x)>.01]**2).mean() if (np.abs(x)>.01).any() else 1))*.13
            put(fx,x,e['t']+k*e.get('every',0),e['gain']*(.75 if n in SY else 1)*(1+.15*R.normal()*(k>0)))
# ---- musica: cordas dedilhadas (Karplus-Strong), baixo, palmas, sinos
HZ=lambda m:440*2**((m-69)/12)
memo={}
def pluck(m,d=.9,br=.5):
    k=(m,d,br)
    if k in memo:return memo[k]
    f=HZ(m);p=int(SR/f);n=int(d*SR);b=R.uniform(-1,1,p);b=np.convolve(np.r_[b,b,b],np.ones(5)/5,'same')[p:2*p];o=np.empty(n+p);o[:p]=b;i=p
    dk=.996 if m<60 else .993
    while i<n+p:
        q=min(p-1,n+p-i);o[i:i+q]=dk*(br*o[i-p:i-p+q]+(1-br)*o[i-p+1:i-p+1+q]);i+=q
    o=o[:n]*np.linspace(1,0,n)**.5;memo[k]=o;return o
def bell(m,d=1.4):
    t=T(d);f=HZ(m);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*6)+.2*np.sin(2*np.pi*f*4*t)*np.exp(-t*9))*np.exp(-t*3.2)*.4
def bow(m,d):
    t=T(d);f=HZ(m)*(1+.004*np.sin(2*np.pi*5.6*t)*np.clip(t*3,0,1));p=2*np.pi*np.cumsum(f)/SR;return sum(np.sin(k*p)/k**1.5 for k in range(1,8))*np.clip(t*5,0,1)*np.clip((d-t)*5,0,1)*.22
def shk():
    t=T(.05);return bp(R.normal(size=len(t)),5000,11000)*np.exp(-t*80)*.25
CH=dict(C=(48,[60,64,67]),F=(53,[60,65,69]),G=(55,[59,62,67]),Am=(45,[60,64,69]),Dm=(50,[62,65,69]),E=(52,[59,64,68]),Fm=(53,[60,65,68]),Em=(52,[59,64,67]))
def sect(kind,L):
    o=np.zeros(int((L+2)*SR));P=lambda x,t,g:put(o,x,t,g) if t<L else None
    if kind in('happy','warm'):
        bpm=132 if kind=='happy' else 104;b=60/bpm;pr=['C','G','Am','F','C','G','F','C'] if kind=='happy' else ['F','G','C','C','F','G','C','C'];mel=[76,79,84,83,81,79,76,0,77,79,81,79,76,74,72,0] if kind=='happy' else [81,0,83,0,84,86,88,0,84,0,83,0,84,0,0,0];i=0
        while i*b<L:
            r,c=CH[pr[(i//2)%8]];P(pluck(r if i%2==0 else r+7-12*(r>50),.6,.5),i*b,.55)
            for h,off in((.5,0),(0,0)) if i%2 else ((.5,0),):
                for q,m in enumerate(c):P(pluck(m,.45,.5),(i+h)*b+q*.012,.28)
            for h in(0,.5):
                m=mel[(i*2+int(h*2))%16]
                if m:P(pluck(m,.7,.55),(i+h)*b,.42);P(bell(m+12,.6),(i+h)*b,.05 if kind=='happy' else .14)
            if i%2:P(clap(),i*b,.35 if kind=='happy' else .12)
            P(shk(),i*b,.4);P(shk(),(i+.5)*b,.6);i+=1
    elif kind=='sad':
        b=.62;seq=[('Am',76),('Am',72),('Dm',77),('Dm',74),('E',76),('E',71),('Am',72),('Am',69),('Fm',68)];i=0
        while i*b<L:
            c,m=seq[i%9];r,k=CH[c]
            if i%2==0:P(bow(m-12,b*2.05),i*b,.42);P(bow(r,b*2.05),i*b,.26)
            for q in range(3):P(bell(k[q]+12,.9),(i+q/3)*b,.13)
            i+=1
    elif kind=='sneaky':
        b=60/126;run=[57,0,60,0,64,63,62,0,57,0,60,0,65,64,63,0];i=0
        while i*b/2<L:
            m=run[i%16]
            if m:P(pluck(m-12,.35,.5),i*b/2,.8);P(pluck(m,.3,.5),i*b/2,.45)
            if i%4==2:P(pluck(76 if i%8==2 else 75,.2),i*b/2,.3);P(clap(),i*b/2,.12)
            P(shk(),i*b/2,.35);i+=1
    elif kind=='chase':
        b=60/196;pr=['Am','Am','E','E','Am','Am','Dm','E'];run=[69,72,76,72,81,76,72,76,71,76,80,76,83,80,76,71];i=0
        while i*b<L:
            r,c=CH[pr[(i//2)%8]];P(pluck(r-(0 if i%2==0 else 5),.3),i*b,.7)
            for q,m in enumerate(c):P(pluck(m,.2),(i+.5)*b,.32)
            for h in(0,1):P(pluck(run[(i*2+h)%16]+(0),.3),(i+h/2)*b,.5);
            P(clap(),(i+.5)*b,.4);P(thud()[:9000],i*b,.35);P(shk(),i*b,.6);P(shk(),(i+.5)*b,.8);i+=1
    n=int(L*SR);o=o[:n+SR//3];o[n:]*=np.linspace(1,0,len(o)-n);return o
mu=np.zeros(N+SR)
for a,b,k in A['music']:
    x=sect(k,b-a);x=x/np.sqrt((x**2).mean())*.075;put(mu,x,a,1.15 if k=='chase' else 1)
ir=R.normal(size=(int(.5*SR),2))*np.exp(-np.arange(int(.5*SR))/SR*11)[:,None];ir/=np.sqrt((ir**2).sum(0))
wet=lambda x,g:np.stack([x+g*fftconvolve(x,ir[:,c])[:len(x)] for c in(0,1)],1)
vo=sosfilt(butter(2,85,'high',fs=SR,output='sos'),vo);v2=np.tanh(vo*1.9)/1.5
env=np.convolve(np.abs(vo),np.ones(7200)/7200,'same');duck=1-.62*np.clip(env/.03,0,1)
m=wet(v2,.05)*1.25+wet(fx,.10)*.95*(1-.68*np.clip(env/.02,0,1))[:,None]+wet(mu,.16)*duck[:,None]
m=m[:N];f=int(.12*SR);m[-f:]*=np.linspace(1,0,f)[:,None]
sf.write(D+'raw.wav',m/max(1,np.abs(m).max()),SR)
subprocess.run(['ffmpeg','-v','error','-y','-i',D+'raw.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=9','-ar',str(SR),D+'mix.wav'],check=True);print('mix ok',A['dur'])
