from pathlib import Path
import json,subprocess,wave,math
from PIL import Image,ImageDraw,ImageFont
root=Path(__file__).resolve().parents[1];p=root/'output/trailer';ff=root/'tmp/video-tools/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe'
scenes=json.loads((p/'timeline.json').read_text());font=ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf',29);small=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',20)
clips=[];offset=0
for i,s in enumerate(scenes):
 with wave.open(str(p/f'voice-{i}.wav')) as w:voiceDuration=w.getnframes()/w.getframerate()
 duration=max(s['seconds'],voiceDuration+.6)
 im=Image.new('RGB',(720,1280),'#10261e');d=ImageDraw.Draw(im)
 for y in range(1280):d.line((0,y,720,y),fill=(16+int(8*y/1280),38-int(12*y/1280),30-int(9*y/1280)))
 d.line((35,116,685,116),fill='#bf9a55',width=2);d.line((35,1230,685,1230),fill='#bf9a55',width=2)
 words=s['title'].split();lines=[];line=''
 for word in words:
  trial=(line+' '+word).strip()
  if d.textlength(trial,font=font)>650:lines.append(line);line=word
  else:line=trial
 lines.append(line)
 for j,line in enumerate(lines):d.text((360,58+(j-(len(lines)-1)/2)*36),line,font=font,fill='#ffe4a3',anchor='mm')
 d.text((360,1254),'HEXEMPIRE-GAME.WEB.APP  ·  PLAY FREE',font=small,fill='#efdfb9',anchor='mm')
 im.save(p/f'frame-{i}.png')
 target=p/f'clip-{i}.mp4';clips.append(target)
 filters=f'[0:v]crop=432:768:0:0,scale=620:1102,setsar=1,tpad=stop_mode=clone:stop_duration=3[game];[1:v][game]overlay=50:126,fade=t=in:d=0.22,fade=t=out:st={duration-.25}:d=0.25[v];[2:a]highpass=f=90,lowpass=f=11000,loudnorm=I=-16:TP=-1.5:LRA=9,adelay=200|200,apad[voice];[3:a]volume=0.13,afade=t=in:d=0.4,afade=t=out:st={duration-.5}:d=0.5[music];[voice][music]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95[a]'
 cmd=[str(ff),'-y','-loglevel','error','-ss',str(max(0,s['start']-.3)),'-t',str(s['seconds']),'-i',str(p/'gameplay.webm'),'-loop','1','-i',str(p/f'frame-{i}.png'),'-i',str(p/f'voice-{i}.wav'),'-ss',str(offset),'-i',str(root/'assets/audio/celtic-impulse.mp3'),'-filter_complex',filters,'-map','[v]','-map','[a]','-t',str(duration),'-r','30','-c:v','libx264','-preset','fast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-ar','48000','-movflags','+faststart',str(target)]
 subprocess.run(cmd,check=True);offset+=duration;print('Rendered scene',i,flush=True)
(p/'concat.txt').write_text('\n'.join("file '"+c.name+"'" for c in clips))
subprocess.run([str(ff),'-y','-loglevel','error','-f','concat','-safe','0','-i',str(p/'concat.txt'),'-c','copy','-movflags','+faststart',str(root/'output/HexEmpire-trailer-portrait.mp4')],check=True)
# A landscape version keeps the actual portrait gameplay intact for YouTube/store pages.
subprocess.run([str(ff),'-y','-loglevel','error','-i',str(root/'output/HexEmpire-trailer-portrait.mp4'),'-vf','scale=608:1080,pad=1920:1080:(ow-iw)/2:0:color=0x10261e','-c:v','libx264','-preset','fast','-crf','21','-c:a','copy','-movflags','+faststart',str(root/'output/HexEmpire-trailer-landscape.mp4')],check=True)
print('Finished narrated trailers',offset,'seconds')
