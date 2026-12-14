"""Package the tested game and prepare its existing Capacitor Android checkout."""
from argparse import ArgumentParser
from pathlib import Path
import json
import shutil
import zipfile

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'output'

def game_files():
    for name in ('index.html', 'tile-gallery.html', 'CREDITS.md', 'ECONOMY.md', 'assets/concepts/PARTICLE-CARD-PROMPT.md'):
        yield ROOT / name
    for name in ('ui', 'assets/audio', 'assets/biomes', 'assets/fonts', 'assets/icons', 'assets/ui'):
        yield from (p for p in sorted((ROOT/name).rglob('*')) if p.is_file())

def pack(files, base, target):
    with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
        for file in files:
            archive.write(file, file.relative_to(base).as_posix())
    with zipfile.ZipFile(target) as archive:
        if archive.testzip():
            raise ValueError('Damaged archive '+str(target))

def prepare(repo):
    if not (repo/'.github/workflows/android.yml').is_file():
        raise ValueError('Expected the existing Hexdomino Android build checkout')
    web=repo/'www'
    files=list(game_files())
    for file in files:
        target=web/file.relative_to(ROOT)
        target.parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(file,target)
    package=json.loads((repo/'package.json').read_text(encoding='utf-8'))
    package['dependencies']['@capacitor/app']='^6.0.0'
    package['version']='1.2.0'
    (repo/'package.json').write_text(json.dumps(package,indent=2)+'\n',encoding='utf-8')
    server=[]
    for rel in ('README.md','festival.rules.json','standings.rules.json','weekly-cup.rules.json','firebase.json',
                'functions/package.json','functions/package-lock.json','functions/index.cjs','functions/cup.cjs'):
        src=ROOT/'server'/rel
        dst=repo/'server'/rel
        dst.parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(src,dst)
        server.append(dst)
    shutil.copyfile(ROOT/'README.md',repo/'README.md')
    OUTPUT.mkdir(exist_ok=True)
    pack(files,ROOT,OUTPUT/'Hexdomino-playable.zip')
    source=[*(web/f.relative_to(ROOT) for f in files),repo/'package.json',repo/'capacitor.config.json',repo/'.github/workflows/android.yml',*server,repo/'README.md']
    pack(source,repo,OUTPUT/'Hexdomino-Android-source.zip')
    pack(server,repo/'server',OUTPUT/'Hexdomino-festival-server.zip')

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('checkout',type=Path)
    prepare(args.parse_args().checkout.resolve())
