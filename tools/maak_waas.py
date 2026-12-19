"""Maakt de wazige, donkere achtergrond achter de fotomuur van de festival-hero
uit alle bandfoto's (doorgetrokken + vervaagd), en vult 'strookfoto's' (zwarte
balken boven/onder) op met een vervaagde uitvergroting van de foto zelf.
Gebruik: python3 tools/maak_waas.py data/programma-preview-mark.json"""
import json, sys, random
from pathlib import Path
from PIL import Image, ImageFilter, ImageEnhance, ImageStat

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"

def pad(url):
    return PUB / url.split("?")[0].lstrip("/")

def vul_strook(p):
    """Zwarte balken boven/onder (of links/rechts) vervangen door de foto zelf, vergroot en vervaagd."""
    im = Image.open(p).convert("RGB"); w, h = im.size
    def egaal(box): return max(ImageStat.Stat(im.crop(box)).stddev) < 6
    t = 0
    while t < h // 2 and egaal((0, t, w, t + 1)): t += 1
    b = 0
    while b < h // 2 and egaal((0, h - b - 1, w, h - b)): b += 1
    if t + b < h * 0.25:
        return False
    strook = im.crop((0, t, w, h - b))
    bg = strook.resize((w, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(28))
    bg = ImageEnhance.Brightness(bg).enhance(.55)
    bg.paste(strook, (0, t))
    # zachte overgang: rand van de strook een beetje laten uitvloeien
    masker = Image.new("L", (w, h), 0); masker.paste(255, (0, t + 6, w, h - b - 6))
    masker = masker.filter(ImageFilter.GaussianBlur(6))
    uit = Image.composite(im.crop((0, 0, w, h)).copy(), bg, masker)
    uit.paste(strook.crop((0, 6, w, strook.height - 6)), (0, t + 6))
    uit.save(p, "WEBP", quality=86)
    return True

def maak_waas(fotos, uit):
    W, H, n = 1600, 1000, 6
    doek = Image.new("RGB", (W, H))
    cel = W // n
    random.seed(7)
    lijst = fotos[:]
    for r in range(H // cel + 1):
        for c in range(n):
            f = Image.open(lijst[(r * n + c) % len(lijst)]).convert("RGB").resize((cel, cel), Image.LANCZOS)
            doek.paste(f, (c * cel, r * cel))
    doek = doek.filter(ImageFilter.GaussianBlur(60))
    doek = ImageEnhance.Color(doek).enhance(1.2)
    doek = ImageEnhance.Brightness(doek).enhance(.38)
    doek.save(uit, "WEBP", quality=70)

if __name__ == "__main__":
    data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    fotos, gezien = [], set()
    for dag in data["artiesten"].values():
        for a in dag:
            if a.get("foto") and a.get("youtube"):
                p = pad(a["foto"])
                if p not in gezien and p.exists():
                    gezien.add(p); fotos.append(p)
    for p in fotos:
        if vul_strook(p): print("strook opgevuld:", p.name)
    uit = pad(fotos[0].parent.as_posix().split("public")[1] + "/achtergrond-waas.webp")
    maak_waas(fotos, uit); print("waas:", uit.relative_to(ROOT))
