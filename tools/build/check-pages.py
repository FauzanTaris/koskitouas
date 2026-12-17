"""Render halaman kunci DOCX v2 -> 2 contact sheet PNG."""
import pymupdf
from PIL import Image

BASE = r"C:\Users\ffzan\koskito\tools\build"
doc = pymupdf.open(BASE + r"\preview2.pdf")

# 0-based: 1=TOC, 2-3=pemetaan, 9-10=diagram usecase(land), 11-13=tabel 2.7, akhir=lampiran C
pick = [1, 2, 3, 9, 10, 11, 12, 40, 41]
imgs = []
for i in pick:
    if i >= len(doc):
        continue
    pix = doc[i].get_pixmap(matrix=pymupdf.Matrix(1.1, 1.1))
    p = BASE + r"\chk-p%d.png" % (i + 1)
    pix.save(p)
    im = Image.open(p)
    im.thumbnail((760, 760))
    imgs.append((i + 1, im))

def sheet(items, out):
    cols, pad = 2, 12
    w = max(im.width for _, im in items)
    h = max(im.height for _, im in items)
    rows = (len(items) + cols - 1) // cols
    canvas = Image.new("RGB", (cols * (w + pad) + pad, rows * (h + pad + 18) + pad), "#333")
    from PIL import ImageDraw
    d = ImageDraw.Draw(canvas)
    for k, (pg, im) in enumerate(items):
        x = pad + (k % cols) * (w + pad)
        y = pad + (k // cols) * (h + pad + 18)
        d.text((x + 4, y), "p%d" % pg, fill="#fff")
        canvas.paste(im, (x, y + 16))
    canvas.save(out)
    print(out, canvas.size)

half = (len(imgs) + 1) // 2
sheet(imgs[:half], BASE + r"\v2-sheet1.png")
sheet(imgs[half:], BASE + r"\v2-sheet2.png")
