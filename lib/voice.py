"""voice.py <episode>  : fala cada linha do guiao com Kokoro e devolve visemas exactos (por fonema).
Le episodes/<ep>/script.json  ->  episodes/<ep>/voice/<id>.wav + voice.json"""
import sys,json,os,re,numpy as np,soundfile as sf,onnxruntime as rt
from concurrent.futures import ThreadPoolExecutor
import espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
from phonemizer.backend import EspeakBackend
EspeakWrapper.set_library(espeakng_loader.get_library_path())
try: EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
except Exception: EspeakWrapper.data_path=espeakng_loader.get_data_path()
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));V=ROOT+'/assets/voice/'
ep=sys.argv[1];D=f'{ROOT}/episodes/{ep}/';S=json.load(open(D+'script.json'))
vocab=json.load(open(V+'tokenizer.json'))['model']['vocab'];inv={v:k for k,v in vocab.items()}
o=rt.SessionOptions();o.intra_op_num_threads=2;sess=rt.InferenceSession(V+'model.onnx',o,providers=['CPUExecutionProvider'])
be=EspeakBackend('en-us',preserve_punctuation=True,with_stress=True);SR=24000
# visema: [abertura, largura, redondo, dentes, lingua]
VM={}
def vm(ch,*v):
    for c in ch: VM[c]=v
vm('pbm',0,.55,0,0,0);vm('fv',.13,.6,0,1,0);vm('wʊuU',.32,.18,1,0,0);vm('oɔOW',.6,.3,.85,0,0)
vm('ɑaʌɐAIʤæ',.95,.72,0,.4,.5);vm('ɛeəɜɚᵊ',.55,.75,0,.5,.3);vm('iɪjJ',.34,1,0,.9,.1)
vm('szʃʒʧ',.2,.8,0,1,0);vm('tdnlðθɾ',.28,.68,0,.7,1);vm('kɡgŋhx',.36,.6,0,.4,.2);vm('ɹr',.34,.35,.55,.2,.2)
def ph(t):
    p=be.phonemize([t],strip=True)[0]
    for a,b in (('ʲ','j'),('r','ɹ'),('x','k'),('ɬ','l'),('oʊ','O'),('aɪ','I'),('eɪ','A'),('aʊ','W'),('ɔɪ','Y'),('dʒ','ʤ'),('tʃ','ʧ'),('ɜːɹ','ɜɹ'),('ɚ','əɹ'),('ː','')):p=p.replace(a,b)
    return ''.join(c for c in p if c in vocab)
def one(l):
    c=S['voices'][l['who']];p=l.get('ph') or ph(l['say']);ids=[vocab[x] for x in p]
    st=np.fromfile(V+c['voice']+'.bin',dtype=np.float32).reshape(-1,1,256)[len(ids)]
    w,d=sess.run(None,dict(input_ids=np.array([[0]+ids+[0]],dtype=np.int64),style=st,speed=np.array([l.get('speed',c.get('speed',1))],dtype=np.float32)))
    w=w.ravel();d=d.ravel().astype(float);k=len(w)/d.sum();cum=np.concatenate([[0],np.cumsum(d)])*k
    e=np.where(np.abs(w)>.012)[0];a=max(0,e[0]-int(.03*SR));b=min(len(w),e[-1]+int(.09*SR));w=w[a:b]
    g=c.get('pitch',0)
    r=np.sqrt((w[np.abs(w)>.01]**2).mean());w=w*(.11/r)
    f=D+f"voice/{l['id']}.wav";sf.write(f,w,SR);q=1.
    if g:
        q=1.0;os.system(f"ffmpeg -v error -y -i {f} -af rubberband=pitch={2**(g/12):.4f}:formant=preserved {f}.t.wav && mv {f}.t.wav {f}")
    vis=[]
    for i,ch in enumerate(p):
        t=(cum[i+1]-a)/SR
        if ch in VM: vis.append([round(t,3),*VM[ch]])
        elif ch in ' ,.!?;:—…' and (cum[i+2]-cum[i+1])/SR>.1: vis.append([round(t+.03,3),0,.5,0,0,0])
    n=int(SR/30);env=[float(np.sqrt((w[i:i+n]**2).mean())) for i in range(0,len(w),n)];m=max(env)
    return l['id'],dict(who=l['who'],say=l['say'],dur=round(len(w)/SR,3),vis=vis+[[round(len(w)/SR,3),0,.5,0,0,0]],env=[round(x/m,2) for x in env])
os.makedirs(D+'voice',exist_ok=True)
for l in S['lines']: l.setdefault('ph',ph(l.get('tts') or l['say']))   # espeak nao e thread-safe: fonetizar em serie
with ThreadPoolExecutor(2) as ex: R=dict(ex.map(one,S['lines']))
json.dump(R,open(D+'voice/voice.json','w'),ensure_ascii=False)
for k,v in R.items(): print(f"{k:5}{v['who']:10}{v['dur']:6.2f}s  {v['say']}")
print('total',round(sum(v['dur'] for v in R.values()),2))
