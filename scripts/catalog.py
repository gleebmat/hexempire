"""Embed native-resolution source artwork from the user's supplied sample pack."""
from pathlib import Path
from PIL import Image
from io import BytesIO
import zipfile,json,base64,re
z=zipfile.ZipFile(r'E:\Downloads\Hex and Tile Samples 1.0.1 (1).zip')
def image(name,kind='',variant=0):
 im=Image.open(BytesIO(z.read(name))).convert('RGBA');im=im.crop((0,128,256,384));bg=Image.new('RGBA',im.size,'#285b77' if kind=='w' else '#756d50');bg.alpha_composite(im);im=bg.convert('RGB');im=Image.blend(im,Image.new('RGB',im.size,'#8bdde7' if variant==2 else '#5a79b9'),.22 if variant==2 else .15) if kind=='w' and variant>1 else im;b=BytesIO();im.save(b,format='PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def raw(name):return 'data:image/png;base64,'+base64.b64encode(z.read(name)).decode()
maps={
 'f':['Tile Basic Terrain Set/forestBroadleaf00.png','Tile Basic Terrain Set/woodlands00.png','Tile Cold Lands/forestPineSnowCovered00.png','Tiles Tropics & Wetlands/jungle00.png'],
 'w':['Tile Basic Terrain Set/ocean00.png','Tile River Coasts & Seas/oceanCalm00.png','Tile River Coasts & Seas/oceanCalm00.png','Tile Basic Terrain Set/ocean00.png'],
 'm':['Tile Basic Terrain Set/mountain00.png','Tile Basic Terrain Set/highlands00.png','Tile Cold Lands/mountainSnow00.png','Tile Volcanic Wastes/volcanoActive00.png'],
 'g':['Tile Medieval Fantasy Locations/plainsFarm00.png','Tile Basic Terrain Set/plains00.png','Tile Deserts/desertYellowHills00.png','Tiles Tropics & Wetlands/tropicalPlains00.png'],
 'd':['Tile Basic Terrain Set/hills00.png','Tile Medieval Fantasy Locations/hillsMine00.png','Tile Deserts/desertYellowMesaLarge00.png','Tile Deserts/desertRedMountains00.png'],
 'p':['Tile Basic Terrain Set/plains00.png','Tile Basic Terrain Set/scrubland00.png','Tile Cold Lands/snowField00.png','Tile Volcanic Wastes/ashPlains00.png'],
 'q':['Tile Basic Terrain Set/scrubland00.png','Tile Basic Terrain Set/marsh00.png','Tile Cold Lands/dirtCold00.png','Tile Deserts/desertRedDirt00.png']}
items=[]
names=['Classic','Wild','Frostbound','Mythic'];tiers=['usual','unusual','rare','epic'];prices=[0,600,1500,3500]
for kind,files in maps.items():
 for i,f in enumerate(files):items.append(dict(id=f'hex-{kind}-{i}',kind='hexes',type=kind,name=names[i],rarity=tiers[i],price=prices[i],art=image('Tile Samples/'+f,kind,i)))
for i,(name,f) in enumerate([('Classic Keep','hexDirtCastle00.png'),('Village Haven','hexDirtVillage00.png'),('Woodland Lodge','hexForestBroadleafForester00.png'),('Highland Citadel','hexHillsMine01.png')]):
 items.append(dict(id=f'kingdom-{i}',kind='kingdoms',type='castle',name=name,rarity=tiers[i],price=prices[i],art=raw('Hex Samples/Hex Medieval Fantasy Locations/'+f)))
Path('tmp/catalog.json').write_text(json.dumps(items,separators=(',',':')),encoding='utf8')
print(len(items),'cosmetic entries')
