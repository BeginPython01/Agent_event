"""Draw Scout's app icons (the orb from the mockup) as PNG files for the PWA.

Run from the repo root:  python scripts/make_icons.py
Why a script instead of hand-made images: anyone can re-create the icons,
and changing a color is one line.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent.parent / "frontend" / "public"
BG = (14, 18, 34)  # #0E1222, the app background


def orb(size: int, scale: float) -> Image.Image:
    """A purple orb with a cyan highlight, `scale` = orb diameter / icon size."""
    img = Image.new("RGB", (size, size), BG)
    d = size * scale
    x0 = (size - d) / 2
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    # Dark rim -> purple -> pink centre, drawn as shrinking circles.
    steps = 60
    for i in range(steps):
        t = i / steps
        r = d / 2 * (1 - t)
        cx, cy = x0 + d * 0.5 + d * 0.08 * t, x0 + d * 0.5 + d * 0.04 * t
        c = (int(53 + (225 - 53) * t), int(52 + (183 - 52) * t), int(103 + (249 - 103) * t))
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=c + (255,))
    # Soft cyan highlight top-left.
    hl = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    hd = ImageDraw.Draw(hl)
    hr = d * 0.22
    hx, hy = x0 + d * 0.32, x0 + d * 0.26
    hd.ellipse([hx - hr, hy - hr, hx + hr, hy + hr], fill=(114, 236, 241, 200))
    hl = hl.filter(ImageFilter.GaussianBlur(d * 0.06))
    layer = Image.alpha_composite(layer, hl)
    img.paste(layer, (0, 0), layer)
    return img


if __name__ == "__main__":
    orb(192, 0.78).save(OUT / "icon-192.png")
    orb(512, 0.78).save(OUT / "icon-512.png")
    orb(512, 0.6).save(OUT / "icon-maskable-512.png")  # maskable: keep the orb inside the safe zone
    orb(180, 0.78).save(OUT / "apple-touch-icon.png")
    print("icons written to", OUT)
