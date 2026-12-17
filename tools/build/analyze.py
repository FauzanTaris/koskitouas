import pymupdf, sys
doc = pymupdf.open(r'C:\Users\ffzan\AppData\Local\Temp\opencode\uas-build\preview.pdf')
print('total pages:', len(doc))
for i, pg in enumerate(doc):
    w, h = pg.rect.width, pg.rect.height
    o = 'L' if w > h else 'P'
    t = pg.get_text().strip()
    imgs = pg.get_images()
    flag = ''
    if len(t) < 130 and not imgs: flag = ' <<SPARSE'
    # image inside page bounds?
    for im in pg.get_image_info():
        b = im['bbox']
        if b[2] > w + 1 or b[3] > h + 1 or b[0] < -1 or b[1] < -1:
            flag += ' <<IMG-OFFPAGE %.0f,%.0f-%.0f,%.0f' % b
    first = t.split('\n')[0][:46] if t else ''
    print('p%02d %s imgs=%d chars=%-5d %-46s%s' % (i+1, o, len(imgs), len(t), first, flag))
