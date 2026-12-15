#!/usr/bin/env python3
"""Build original-artwork banner derivatives for the published site.

Never alter the source files or use generated/reconstructed artwork.
The 2x derivative is a conventional resample, not a higher-resolution source.
"""
import base64
import hashlib
import io
import re
import sys
from pathlib import Path

from PIL import Image, ImageFilter

BANNER = re.compile(
    r'(<div\b[^>]*\bclass="[^"]*\bkvk-server-banner\b[^"]*"[^>]*>\s*)'
    r'(<img\b[^>]*\bsrc="data:image/(png|webp);base64,([^"]+)"[^>]*>)',
    re.IGNORECASE,
)
SOURCE_SIZE = (1024, 148)
STORIES = (
    "march-of-the-legions", "heroic-anthem", "tides-of-war",
    "mighty-assembly", "song-of-troy", "king-of-all-britain",
    "siege-of-orleans", "warriors-unbound", "storm-of-stratagems",
    "keener-blades", "king-of-the-nile", "strife-of-the-eight",
)

def render_banner(root: Path, slug: str):
    page = root / (slug + ".html")
    html = page.read_text(encoding="utf-8")
    matches = list(BANNER.finditer(html))
    if len(matches) != 1:
        raise ValueError(f"{slug}: expected one original embedded banner")
    match = matches[0]
    fmt = match.group(3).lower()
    raw = base64.b64decode(match.group(4), validate=True)
    tag = match.group(2)
    if re.search(r'\b(?:srcset|sizes)\s*=', tag):
        raise ValueError(f"{slug}: banner already has responsive sources")
    folder = root / "assets" / "banners"
    folder.mkdir(parents=True, exist_ok=True)
    # Include source and recipe revisions in the name for safe browser caching.
    revision = hashlib.sha256(raw + b"lanczos2x-unsharp45-r0.8-t3-webp-lossless-v1").hexdigest()[:12]
    name = f"{slug}-{revision}"
    original = folder / f"{name}-original.{fmt}"
    high = folder / f"{name}-2x.webp"

    with Image.open(io.BytesIO(raw)) as src:
        src.load()
        if src.size != SOURCE_SIZE or src.format.lower() != fmt:
            raise ValueError(f"{slug}: unexpected original {src.format} {src.size}")
        icc = src.info.get("icc_profile")
        # Preserve transparency. Apply the mild unsharp mask to RGB only.
        rgba = src.convert("RGBA")
        enlarged = rgba.resize((src.width * 2, src.height * 2), Image.Resampling.LANCZOS)
        rgb = enlarged.convert("RGB").filter(
            ImageFilter.UnsharpMask(radius=0.8, percent=45, threshold=3)
        )
        rgb.putalpha(enlarged.getchannel("A"))
        options = {"lossless": True, "method": 6, "exact": True}
        if icc:
            options["icc_profile"] = icc
        rgb.save(high, format="WEBP", **options)
        with Image.open(high) as check:
            check.load()
            if check.size != (2048, 296):
                raise ValueError(f"{slug}: invalid derivative dimensions")
            if check.convert("RGBA").tobytes() != rgb.tobytes():
                raise ValueError(f"{slug}: lossless round-trip failed")

    original.write_bytes(raw)
    if original.read_bytes() != raw:
        raise ValueError(f"{slug}: original bytes changed")
    src = f"./assets/banners/{original.name}"
    retina = f"./assets/banners/{high.name}"
    new_tag = re.sub(
        r'\bsrc="[^"]+"',
        f'src="{src}" srcset="{src} 1024w, {retina} 2048w" sizes="(max-width: 760px) 100vw, (max-width: 1660px) 100vw, 1660px"',
        tag, count=1,
    )
    if new_tag == tag:
        raise ValueError(f"{slug}: responsive source insertion failed")
    updated = html[:match.start(2)] + new_tag + html[match.end(2):]
    page.write_text(updated, encoding="utf-8")
    print(f"{slug}: 1024x148 original {len(raw):,} bytes; 2048x296 derivative {high.stat().st_size:,} bytes")

def main():
    root = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
    for slug in STORIES:
        render_banner(root, slug)
    print(f"Verified original bytes and 2x lossless WebP exports for {len(STORIES)} timelines.")
    from prepare_hd_icons import main as prepare_hd_icons
    prepare_hd_icons(root)

if __name__ == "__main__":
    main()
