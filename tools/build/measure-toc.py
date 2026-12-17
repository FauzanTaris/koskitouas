import json, re, sys, pymupdf

BASE = r'C:\Users\ffzan\koskito\tools\build'
entries = json.load(open(BASE + r'\toc-entries.json', encoding='utf8'))
doc = pymupdf.open(BASE + r'\preview.pdf')

def norm(s):
    return re.sub(r'\s+', ' ', s).strip()

page_text = [norm(pg.get_text()) for pg in doc]

# halaman daftar isi = halaman pertama yang memuat "DAFTAR ISI"
toc_page = next(i for i, t in enumerate(page_text) if 'DAFTAR ISI' in t)
cursor = toc_page + 1
result, missing = {}, []
for t, lv in entries:
    key = norm(t)
    found = None
    for i in range(cursor, len(page_text)):
        if key in page_text[i]:
            found = i
            break
    if found is None:
        missing.append(t)
        continue
    result[t] = found + 1   # nomor halaman 1-based
    cursor = found
    print('p%-3d %s' % (found + 1, t))

if missing:
    print('TIDAK DITEMUKAN:', missing, file=sys.stderr)
    sys.exit(1)
json.dump(result, open(BASE + r'\toc-pages.json', 'w'), indent=1)
print('toc-pages.json ditulis (%d entri)' % len(result))
