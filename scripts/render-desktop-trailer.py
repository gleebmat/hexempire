"""Assemble the desktop-only trailer from recorded scenes and local narration."""
from pathlib import Path
import json, subprocess, sys, wave
root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root/'tmp/trailer-tools'))
import numpy as np
p = root/'output/trailer-desktop'
ff = root/'tmp/video-tools/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe'
scenes = json.loads((p/'timing.json').read_text(encoding='utf-8'))
starts = {x['id']:x['start'] for name in ['captures.json','motion-captures.json'] for x in json.loads((p/name).read_text())}
def run(args):
    subprocess.run([str(ff),'-y','-loglevel','error',*args],check=True)
fade = .35
total = sum(x['seconds'] for x in scenes)-fade*(len(scenes)-1)
rate = 48000
bed = np.zeros(int((total+1)*rate),dtype=np.float64)
fx = np.zeros_like(bed)
rng = np.random.default_rng(42)
offset = 0
subtitles=[]
def stamp(t):
    ms=round(t*1000); return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
for i,s in enumerate(scenes):
    ident=s['id']; duration=s['seconds']
    filters='fps=30,scale=1920:1080,setsar=1,tpad=stop_mode=clone:stop_duration=2'
    # Captions occupy the scenery above the gameplay HUD, never the board.
    if ident in ['auction','build','workshop']:
        (p/f'title-{ident}.txt').write_text(s['title'],encoding='utf-8')
        filters+=f",drawtext=fontfile='C\\:/Windows/Fonts/georgiab.ttf':textfile=title-{ident}.txt:fontcolor=0xffe6b0:fontsize=42:x=(w-tw)/2:y=52:shadowcolor=black:shadowx=2:shadowy=3:alpha='min(1,t/0.4)*min(1,({duration}-t)/0.4)'"
    subprocess.run([str(ff),'-y','-loglevel','error','-ss',str(starts[ident]),'-i',str(p/f'{ident}.webm'),'-an','-vf',filters,'-t',str(duration),'-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p',str(p/f'edited-{ident}.mp4')],check=True,cwd=p)
    with wave.open(str(p/f'voice-{ident}.wav')) as w:
        a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)/32768
        a=np.interp(np.arange(round(len(a)*rate/w.getframerate()))*w.getframerate()/rate,np.arange(len(a)),a)
    a*=min(2.5,.14/max(.001,np.sqrt(np.mean(a*a))))
    at=round((offset+.45)*rate);bed[at:at+len(a)]+=a
    subtitles.append(f'{i+1}\n{stamp(offset+.45)} --> {stamp(offset+.45+len(a)/rate)}\n{s["voice"]}\n')
    t=np.arange(int(.65*rate))/rate
    impact=.12*np.sin(2*np.pi*(75*t-26*t*t))*np.exp(-7*t)
    impact+=rng.normal(0,.018,len(t))*np.exp(-12*t)
    at=round(offset*rate);fx[at:at+len(impact)]+=impact
    offset+=duration-fade
    print('Edited',ident,flush=True)
for name,data in [('narration',bed),('effects',fx)]:
    with wave.open(str(p/f'{name}.wav'),'wb') as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes((np.clip(data,-.98,.98)*32767).astype('<i2').tobytes())
inputs=[]
for s in scenes: inputs+=['-i',str(p/f'edited-{s["id"]}.mp4')]
filters=[];offset=scenes[0]['seconds'];prev='0:v'
for i,s in enumerate(scenes[1:],1):
    offset-=fade; label=f'v{i}'
    filters.append(f'[{prev}][{i}:v]xfade=transition=fade:duration={fade}:offset={offset}[{label}]')
    prev=label;offset+=s['seconds']
run([*inputs,'-filter_complex_threads','2','-filter_complex',';'.join(filters),'-map',f'[{prev}]','-an','-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p',str(p/'picture.mp4')])
audio=f'[1:a]highpass=f=75,asplit=2[voice][side];[2:a]volume=0.25,afade=t=in:d=1,afade=t=out:st={total-2}:d=2[music];[music][side]sidechaincompress=threshold=0.025:ratio=5:attack=15:release=350[duck];[voice][duck][3:a]amix=inputs=3:normalize=0,loudnorm=I=-16:TP=-1:LRA=9,aresample=48000[a]'
target=root/'output/HexEmpire-desktop-trailer-v2.mp4'
run(['-i',str(p/'picture.mp4'),'-i',str(p/'narration.wav'),'-i',str(p/'heroic-age.mp3'),'-i',str(p/'effects.wav'),'-filter_complex',audio,'-map','0:v','-map','[a]','-t',str(total),'-c:v','copy','-c:a','aac','-b:a','192k','-ac','2','-movflags','+faststart','-metadata','title=HexEmpire — Bid. Build. Rule.','-metadata','comment=Music: Heroic Age by Kevin MacLeod (incompetech.com), CC BY 4.0. Edited and mixed.',str(target)])
(root/'output/HexEmpire-desktop-trailer-v2.srt').write_text('\n'.join(subtitles),encoding='utf-8')
print('Finished',target,total,flush=True)
