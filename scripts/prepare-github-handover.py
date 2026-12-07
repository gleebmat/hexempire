"""Copy reviewed source into an existing history-preserving publication checkout.

No credentials, caches, player exports, model weights, or dependency folders.
Does not push, deploy, delete destination files, or change Android assets.
"""
from pathlib import Path
import shutil, json, os
root=Path(__file__).resolve().parents[1]
dest=root/'tmp/github-publish'
assert (dest/'.git').exists(), 'Prepare the publication checkout first'
def copy(src, target):
    target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(src,target)
for path in root.iterdir():
    if path.is_file() and (path.suffix in ('.md','.html') or path.name in ('.gitignore','_headers','firebase.web.json')):
        copy(path,dest/path.name)
for folder in ['ui','assets','tests','scripts','server','docs','reference']:
    for directory, dirs, names in os.walk(root/folder):
        dirs[:]=[d for d in dirs if d not in ['node_modules','__pycache__','.firebase','.git']]
        for name in names:
            path=Path(directory)/name
            if name.startswith('.env') or path.suffix=='.pyc':continue
            copy(path,dest/path.relative_to(root))
package=json.loads((dest/'package.json').read_text())
source=json.loads((root/'package.json').read_text())
package.setdefault('scripts',{}).update(source['scripts'])
package.setdefault('devDependencies',{}).update(source['devDependencies'])
package['description']='HexEmpire game source, web releases, Android shell and developer documentation'
(dest/'package.json').write_text(json.dumps(package,indent=2)+'\n')
marketing=dest/'marketing'
for name in ['HexEmpire-desktop-trailer-v2.mp4','HexEmpire-desktop-trailer-v2.srt']:
    copy(root/'output'/name,marketing/name)
for path in (root/'output/trailer-desktop').iterdir():
    if path.suffix in ('.webm','.wav') and not path.name.startswith(('narration','effects')) or path.name in ['hero.png','heroic-age.mp3','timing.json','storyboard.json','captures.json','motion-captures.json','music-license.json']:
        copy(path,marketing/'trailer-source'/path.name)
copy(root/'docs/TRAILER.md',marketing/'README.md')
print('Prepared source, developer docs and desktop trailer; existing Android project retained.')
