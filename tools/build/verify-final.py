"""Verifikasi akhir DOCX: TOC 47/47 + angka-angka baru laporan."""
import re, sys, pymupdf

PDF = r'C:\Users\ffzan\koskito\tools\build\preview.pdf'
doc = pymupdf.open(PDF)
norm = lambda s: re.sub(r'\s+', ' ', s).strip()
pages = [norm(p.get_text()) for p in doc]

fail = 0
def ok(name, cond, extra=''):
    global fail
    if not cond: fail += 1
    print(('PASS  ' if cond else 'FAIL  ') + name + (('  [' + extra + ']') if extra else ''))

# --- TOC: halaman DAFTAR ISI harus memuat 47 baris entri bernomor halaman
toc_i = next(i for i, t in enumerate(pages) if 'DAFTAR ISI' in t)
toc_text = pages[toc_i]
# entri TOC berformat "Judul <tab> nomor"; hitung baris yang diakhiri angka
entries = re.findall(r'(?:BAB \d|PEMETAAN|\d\.\d |Pemetaan Kompetensi|Timeline dan|DAFTAR PUSTAKA|LAMPIRAN)[^0-9]*(\d{1,2})\s*$', toc_text)
# metode kedua: semua nomor halaman 1..48 yang muncul di baris TOC
toc_lines = [l.strip() for l in doc[toc_i].get_text().splitlines() if l.strip()]
toc_lines = [l for l in toc_lines if 'KosKito — Laporan UAS' not in l]   # buang footer
numbered = [l for l in toc_lines if re.search(r'\d{1,2}$', l)]
ok('TOC memuat 47 entri bernomor', len(numbered) == 47, '%d baris bernomor' % len(numbered))
maxnum = max(int(re.search(r'(\d{1,2})$', l).group(1)) for l in numbered)
ok('nomor TOC tertinggi 48', maxnum == 48, 'maks=%d' % maxnum)

full = ' '.join(pages)
def has(s): return s in full

# --- angka baru (180 kos / 227 tautan / sentimen / baris kode)
for label, s in [
    ('180 kos', '180 kos'),
    ('227 tautan', '227 tautan'),
    ('465 ulasan', '465 ulasan'),
    ('98,28%', '98,28%'),
    ('457 dari 465', '457 dari 465'),
    ('data.js 5.772', '5.772'),
    ('app.js 677', '677'),
    ('total ± 13.500 baris', '13.500'),
    ('pages 6.268', '6.268'),
    ('chatbot+ml 767', '767'),
    ('180 penanda harga', '180 penanda'),
    ('73 skenario', '73 skenario'),
    ('18 modul JavaScript', '18 modul JavaScript'),
    ('fitur lokasi (29 pemeriksaan)', '29 pemeriksaan geolokasi'),
    ('haversine', 'haversine'),
    ('delapan kampus', 'delapan kampus'),
]:
    ok('angka ada: ' + label, has(s), s if not has(s) else '')

# --- angka lama tidak boleh tersisa
for label, s in [('89,09%', '89,09%'), ('62 tautan', '62 tautan'), ('8.200 baris', '8.200'),
                 ('16 kos', '16 kos'), ('55 ulasan', '55 ulasan'), ('714 baris', '"714"'),
                 ('226 tautan', '226 tautan'), ('5.739', '5.739'), ('6.156', '6.156'),
                 ('13.300', '13.300'), ('470 baris', '470 baris')]:
    ok('stale hilang: ' + label, not has(s), 'MASIH ADA' if has(s) else '')

# --- gambar Lampiran B (7) + diagram: jumlah media
import zipfile
z = zipfile.ZipFile(r'C:\Users\ffzan\koskito\laporan\KosKito-Laporan-UAS.docx')
media = [n for n in z.namelist() if n.startswith('word/media/')]
ok('media gambar = 17', len(media) == 17, str(len(media)))

# --- halaman B.1..B.7 ada keterangannya
for g in ['Gambar B.1', 'Gambar B.2', 'Gambar B.3', 'Gambar B.4', 'Gambar B.5', 'Gambar B.6', 'Gambar B.7']:
    ok('keterangan ' + g, has(g))

print()
print('TOTAL HALAMAN PDF:', doc.page_count)
print('SEMUA LULUS' if fail == 0 else '%d GAGAL' % fail)
sys.exit(1 if fail else 0)
