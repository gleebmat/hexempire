"""Curate semantically consistent variants without changing cosmetic ownership IDs."""
from pathlib import Path
import re,json,base64,zipfile
p=Path('index.html');s=p.read_text(encoding='utf8');m=re.search(r'const COSMETICS=(\[.*?\]);\s*const BOT_LEVELS=',s,re.S);a=json.loads(m[1]);themes=json.loads(re.search(r'const THEME=(.*?)/\*THEME:END\*/',s,re.S)[1].rstrip(';'))
def grade(art,light=1,saturation=1):
 svg=f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="256" height="256" viewBox="0 0 256 256"><defs><filter id="grade" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="{saturation}"/><feComponentTransfer><feFuncR type="linear" slope="{light}"/><feFuncG type="linear" slope="{light}"/><feFuncB type="linear" slope="{light}"/></feComponentTransfer></filter></defs><image xlink:href="{art}" width="256" height="256" filter="url(#grade)"/></svg>'
 return 'data:image/svg+xml;base64,'+base64.b64encode(svg.encode()).decode()
farm=next(x['art'] for x in a if x['id']=='hex-g-0');mine=next(x['art'] for x in a if x['id']=='hex-d-1');mountain=next(x['art'] for x in a if x['id']=='hex-m-0')
labels={'f':['Greenwood','Oak woodland','Winter pines','Ancient forest'],'g':['Summer fields','Golden harvest','Amber fields','Royal harvest'],'w':['Open waters','Deepwater coast','Glacial waters','Sapphire waters'],'m':['Mountain rock','Highland ore','Snowy ridges','Deep iron seams'],'d':['Gold prospect','Hillside mine','Amber mine','Royal gold mine'],'p':['Meadow','Wild meadow','Snowfield','Ash plain'],'q':['Scrubland','Marshland','Cold earth','Red earth']}
z=zipfile.ZipFile(r'E:\Downloads\Hex and Tile Samples 1.0.1 (1).zip')
for x in a:
 if x['id']=='kingdom-3':
  x['art']='data:image/png;base64,'+base64.b64encode(z.read('Hex Samples/Hex Rivers Coasts & Seas/hexPortCentre00.png')).decode();x['name']='Harbour citadel'
 if x['kind']!='hexes':continue
 i=int(x['id'].split('-')[-1]);x['name']=labels[x['type']][i]
 if x['type']=='g':x['art']=grade(farm,[1,1.06,.95,1.1][i],[1,1.08,.85,1.12][i])
 if x['type']=='d':x['art']=grade(mine,[.95,1,1.07,1.12][i],[.85,1,1.1,1.2][i])
 if x['id']=='hex-m-3':x['art']=grade(mountain,.8,.65)
s=s[:m.start(1)]+json.dumps(a,separators=(',',':'))+s[m.end(1):]
p.write_text(s,encoding='utf8');print('Wheat, iron and gold variants now retain resource identity')
