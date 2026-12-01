"""Export the two painted 4 × 5 sheets per biome and the 3 × 3 table emblem sheet."""
from argparse import ArgumentParser
from itertools import groupby
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps

BIOMES = ("greenvale", "reedfen", "frostmarch", "ambercoast", "emberwild")
NEW_BIOMES = ("saffrondunes", "jadehighlands")
RARITIES = ("usual", "unusual", "rare", "epic", "legendary")
HALVES = {"land": ("p", "s", "f", "g"), "realm": ("w", "m", "d")}
EMBLEMS = ("auction", "receipt", "placement", "harvest", "coronation", "workshop", "knight", "compass", "door")

def swatch(sheet, column, row, columns, rows, inset=0):
    w, h = sheet.size
    return sheet.crop((round(column*w/columns)+inset, round(row*h/rows)+inset,
                       round((column+1)*w/columns)-inset, round((row+1)*h/rows)-inset))

def export_terrain(source, assets, biomes):
    for biome in biomes:
        folder = assets / "biomes" / biome
        folder.mkdir(parents=True, exist_ok=True)
        for group, terrains in HALVES.items():
            with Image.open(source / f"{biome}-{group}.png") as sheet:
                for row, rarity in enumerate(RARITIES):
                    for col, terrain in enumerate(terrains):
                        tile = swatch(sheet, col, row, 4, 5, inset=4).convert("RGB")
                        # At board scale the original art resolves into soft masses of colour.
                        # Keep a clean contour at any zoom while smoothing the interior paint.
                        tile = tile.resize((184,184), Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(.5))
                        tile = tile.resize((224,224), Image.Resampling.BICUBIC)
                        tile.save(folder / f"{rarity}-{terrain}.webp", quality=87, method=6)

def export_emblems(source, assets):
    folder = assets / "icons" / "table"
    folder.mkdir(parents=True, exist_ok=True)
    (assets / "ui").mkdir(parents=True, exist_ok=True)
    with Image.open(source / "emblems.png") as sheet:
        for i, name in enumerate(EMBLEMS):
            icon = swatch(sheet, i%3, i//3, 3, 3).convert("RGBA")
            content = icon.getchannel("A").point(lambda a: 255 if a>45 else 0).getbbox()
            if not content:
                raise ValueError("Missing emblem: "+name)
            # Retain a little of the original soft shadow at the edge of the artwork.
            left,top,right,bottom = content
            icon = icon.crop((max(0,left-3),max(0,top-3),min(icon.width,right+3),min(icon.height,bottom+3)))
            if name == "coronation":
                icon.save(assets/"ui"/"hall-crown.webp",quality=93,method=6)
            icon = ImageOps.contain(icon,(124,124),Image.Resampling.LANCZOS)
            padded = Image.new("RGBA",(128,128))
            padded.alpha_composite(icon,((128-icon.width)//2,(128-icon.height)//2))
            padded.save(folder / (name+".webp"),quality=92,method=6)

def atlas_divisions(projection, count):
    """Find clear gutters without cutting off flags or foundations."""
    n = len(projection)
    cuts = [0]
    for i in range(1,count):
        nominal = round(n*i/count)
        margin = n//(3*count)
        window = range(nominal-margin,nominal+margin)
        gaps = [list(group) for occupied,group in groupby(window,lambda j: projection[j]) if not occupied]
        gap = max(gaps,key=len)
        cuts.append((gap[0]+gap[-1])//2)
    return cuts+[n]

def export_keeps(source,assets,name,biomes):
    with Image.open(source / name) as raw:
        sheet=raw.convert("RGBA")
        mask=sheet.getchannel("A").point(lambda a:255 if a>60 else 0)
        xs,ys=mask.getprojection()
        columns,rows=atlas_divisions(xs,len(biomes)),atlas_divisions(ys,5)
        for c,biome in enumerate(biomes):
            for r,rarity in enumerate(RARITIES):
                castle=sheet.crop((columns[c],rows[r],columns[c+1],rows[r+1]))
                bounds=castle.getchannel("A").point(lambda a:255 if a>10 else 0).getbbox()
                castle=ImageOps.contain(castle.crop(bounds),(151+r*8,190+r*8),Image.Resampling.LANCZOS)
                castle=castle.filter(ImageFilter.GaussianBlur(.34))
                # The game draws the biome ground separately. This origin registers every doorway to its hex.
                canvas=Image.new("RGBA",(224,288))
                canvas.alpha_composite(castle,((224-castle.width)//2,251-castle.height))
                canvas.save(assets/"biomes"/biome/(rarity+"-castle.webp"),quality=91,method=6)

if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Folder containing the ten terrain sheets, keeps.png and emblems.png")
    parser.add_argument("--assets", type=Path, default=Path(__file__).resolve().parents[1] / "assets")
    parser.add_argument("--new-only", action="store_true")
    args = parser.parse_args()
    if not args.new_only:
        export_terrain(args.source,args.assets,BIOMES)
        export_keeps(args.source,args.assets,"keeps.png",BIOMES)
        export_emblems(args.source,args.assets)
    export_terrain(args.source,args.assets,NEW_BIOMES)
    export_keeps(args.source,args.assets,"new-keeps.png",NEW_BIOMES)
    target=args.assets/"ui"/"court"
    target.mkdir(parents=True,exist_ok=True)
    with Image.open(args.source/"home.png") as im:
        im.save(target/"capital.webp",quality=88,method=6)
    with Image.open(args.source/"arenas.png") as sheet:
        for i in range(6):
            swatch(sheet,i%2,i//2,2,3,2).save(target/f"arena-{i}.webp",quality=88,method=6)
