"""Build website and independent portal ZIPs without touching accounts or Android."""
from pathlib import Path
import importlib.util, shutil, zipfile, json
root=Path(__file__).resolve().parents[1]
(root/'output').mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('web',root/'scripts/package-web.py')
web=importlib.util.module_from_spec(spec);spec.loader.exec_module(web)
files=list(web.game_files());site=root/'web-site';dist=site/'dist';dist.mkdir(parents=True,exist_ok=True)
for file in files:
    dest=dist/file.relative_to(root);dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(file,dest)
(dist/'game.html').write_bytes((root/'index.html').read_bytes())
(dist/'index.html').write_bytes((root/'portrait.html').read_bytes())
for platform in ['web','itch','crazygames-basic']:
    target=root/'output'/('HexEmpire-'+platform+'.zip')
    with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for file in files:
            rel=file.relative_to(root).as_posix()
            if rel=='ui/portal-config.js' and platform=='crazygames-basic':
                z.writestr(rel,"window.HEXDOMINO_PORTAL=Object.freeze({provider:'crazygames',ads:false});")
            elif rel=='index.html' and platform=='crazygames-basic':
                # CrazyGames embeds games in 16:9 iframes (800x450 and up); the responsive game fills them, the portrait shell would leave a ~250px column.
                z.write(file,'index.html')
            elif rel=='index.html':
                z.write(file,'game.html');z.write(root/'portrait.html','index.html')
            else:z.write(file,rel)
    with zipfile.ZipFile(target) as z:
        assert z.testzip() is None
        assert 'index.html' in z.namelist()
(site/'package.json').write_text(json.dumps({'name':'hexempire-web','private':True,'version':'1.0.0'},indent=2))
print('Website and three platform archives prepared; no database operation.')
