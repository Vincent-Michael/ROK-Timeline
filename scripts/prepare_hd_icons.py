#!/usr/bin/env python3
"""Render verified native BC7 sprite crops from the supplied 1.1.14 icon bundles.
Only the selected compressed blocks are stored in the repository; the full game
archive is not copied. The HD atlas retains the original grid and fallback art.
"""
import hashlib
import io
import json
import re
import struct
import sys
from pathlib import Path
from PIL import Image

SOURCE = Path(__file__).resolve().parents[1] / "source-assets"
REV = "1.3.334-hd"
ATLAS_KEYS = ["147","148","149","150","151","152","153","155","19","20","2038","2040","21","22","23","4","46","47","89","9","BGBlue","BGGreen","BGOrange","BGPurple","HeroCarving_Star4","HeroCarving_Star5","HeroCarving_Universal4","mat_12","mat_13","mat_14","mat_22","mat_23","mat_24","mat_27","mat_28","mat_29","mat_32","mat_33","mat_34"]

def decode_bc7(data, w, h):
    if len(data) != w*h or w%4 or h%4:
        raise ValueError("Invalid aligned BC7 crop")
    hdr = struct.pack("<7I",124,0x81007,h,w,len(data),0,1)+bytes(44)
    hdr += struct.pack("<II4s5I",32,4,b"DX10",0,0,0,0,0)
    hdr += struct.pack("<5I",0x1000,0,0,0,0)+struct.pack("<5I",98,3,0,1,0)
    with Image.open(io.BytesIO(b"DDS "+hdr+data)) as im:
        return im.convert("RGBA")

def read_originals():
    data = (SOURCE/"hd-item-sprites.bin").read_bytes()
    manifest = json.loads((SOURCE/"hd-item-sprites.json").read_text(encoding="utf-8"))
    if hashlib.sha256(data).hexdigest() != manifest["sha256"]:
        raise ValueError("Original sprite pack checksum mismatch")
    icons, pos = {}, 0
    for name,offset,length,pw,ph,x,y,w,h in manifest["sprites"]:
        if offset != pos or name in icons or not re.fullmatch(r"img_[A-Za-z0-9_]+",name):
            raise ValueError("Invalid sprite manifest entry: "+name)
        if not (0 <= x < 4 and 0 <= y < 4 and x+w <= pw and y+h <= ph):
            raise ValueError("Invalid sprite crop: "+name)
        im = decode_bc7(data[offset:offset+length],pw,ph)
        icons[name] = im.crop((x,y,x+w,y+h)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
        if icons[name].size != (w,h) or not icons[name].getchannel("A").getbbox():
            raise ValueError("Empty or invalid sprite: "+name)
        pos += length
    if pos != len(data) or len(icons) != 77:
        raise ValueError("Incomplete native asset pack")
    return icons

def write_lossless(im,path):
    im.save(path,format="WEBP",lossless=True,method=6,exact=True)
    with Image.open(path) as check:
        if check.size != im.size or check.convert("RGBA").tobytes() != im.convert("RGBA").tobytes():
            raise ValueError("Lossless WebP round-trip failed: "+str(path))

def render_atlas(assets,icons):
    original=assets/"pre-kvk-reward-icons.webp"
    with Image.open(original) as src:
        old=src.convert("RGBA")
    if old.size != (512,320):
        raise ValueError("Unexpected source reward atlas dimensions")
    atlas=Image.new("RGBA",(1280,800))
    native=fallback=0
    for i,key in enumerate(ATLAS_KEYS):
        col,row=i%8,i//8
        im=icons.get("img_icon_item_"+key)
        if im is None:
            # Unidentified material art retains its prior pixels; no new native detail claimed.
            im=old.crop((col*64,row*64,(col+1)*64,(row+1)*64))
            fallback+=1
        else:
            native+=1
        if im.size != (160,160):
            im=im.resize((160,160),Image.Resampling.LANCZOS)
        atlas.paste(im,(col*160,row*160))
    if native != 27 or fallback != 12:
        raise ValueError("Unexpected native/fallback atlas coverage")
    write_lossless(atlas,assets/"pre-kvk-reward-icons-hd.webp")
    return native,fallback

def refresh_references(root, names):
    # Only rewrite actual known asset URLs. Existing inline labels, counts and dimensions stay intact.
    files=sorted(root.glob("*.html"))+sorted((root/"assets").glob("*.js"))+sorted((root/"assets").glob("*.css"))
    atlas = re.compile(r'(\bassets/)pre-kvk-reward-icons\.webp(?:\?[^\s"\'\\)<>]+)?')
    paths = re.compile(r'(\bassets/)(img_[A-Za-z0-9_]+\.webp)(?:\?[^\s"\'\\)<>]+)?')
    for path in files:
        old=path.read_text(encoding="utf-8")
        s=atlas.sub(lambda m:m.group(1)+"pre-kvk-reward-icons-hd.webp?v="+REV,old)
        s=paths.sub(lambda m:m.group(1)+m.group(2)+"?v="+REV if m.group(2) in names else m.group(0),s)
        if path.name=="pre-kvk-rules.js":
            s=s.replace('".webp?v=1.3.142"','".webp?v='+REV+'"').replace('".webp?v=1.3.248"','".webp?v='+REV+'"')
            s=re.sub(r'const teleportArtwork="data:image/webp;base64,[A-Za-z0-9+/=]+";', 'const teleportArtwork="./assets/img_icon_item_29.webp?v='+REV+'";',s,count=1)
        if path.name in ("war-of-conquest.html","crystal-bundles.html"):
            s=re.sub(r'(\.crystal-icon\{[^{}]*?background:url\(")data:image/webp;base64,[A-Za-z0-9+/=]+("\))',lambda m:m.group(1)+"./assets/img_icon_item_2043.webp?v="+REV+m.group(2),s)
        if s!=old:
            path.write_text(s,encoding="utf-8")

def main(root):
    assets=root/"assets"
    if not assets.is_dir():
        raise ValueError("Missing published assets directory")
    icons=read_originals()
    upgraded=added=kept=0
    for name,im in icons.items():
        target=assets/(name+".webp")
        if target.exists():
            with Image.open(target) as old:
                current=old.size
            if current[0]>=im.width and current[1]>=im.height:
                kept+=1
                continue
            upgraded+=1
        else:
            added+=1
        write_lossless(im,target)
    native,fallback=render_atlas(assets,icons)
    refresh_references(root,{name+".webp" for name in icons})
    report={"originals":len(icons),"upgraded":upgraded,"added":added,"existing_full_size":kept,"atlas_size":[1280,800],"atlas_native_cells":native,"atlas_fallback_cells":fallback}
    print("HD icon build:",json.dumps(report,sort_keys=True))
    (root/"hd-icons.json").write_text(json.dumps(report,sort_keys=True)+"\n",encoding="utf-8")

if __name__=="__main__":
    main(Path(sys.argv[1] if len(sys.argv)>1 else "_site"))
