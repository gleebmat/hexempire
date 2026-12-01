from pathlib import Path
import sys,json,os
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'tmp/trailer-tools'))
import soundfile as sf
from kokoro_onnx import Kokoro
import onnxruntime as rt
os.environ['OMP_NUM_THREADS']='4'
options=rt.SessionOptions();options.intra_op_num_threads=4;options.inter_op_num_threads=2
session=rt.InferenceSession(str(root/'tmp/trailer-model/kokoro-v1.0.onnx'),sess_options=options,providers=['CPUExecutionProvider'])
k=Kokoro.from_session(session,str(root/'tmp/trailer-model/voices-v1.0.bin'))
p=root/'output/trailer-desktop';scenes=json.loads((p/'storyboard.json').read_text())
voice=k.voices['af_heart']*.65+k.voices['af_bella']*.35
for s in scenes:
    target=p/('voice-'+s['id']+'.wav')
    if not target.exists():
        samples,rate=k.create(s['voice'],voice=voice,speed=.97,lang='en-us')
        sf.write(str(target),samples,rate,subtype='PCM_16')
    info=sf.info(target);s['voiceSeconds']=info.duration
    s['seconds']=max(s['seconds'],round(info.duration+.9,2))
    print(s['id'],round(info.duration,2),'seconds',flush=True)
(p/'timing.json').write_text(json.dumps(scenes,indent=2))
