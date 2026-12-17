import zipfile, re
z = zipfile.ZipFile(r'C:\Users\ffzan\koskito\laporan\KosKito-Laporan-UAS.docx')
print('zip:', 'OK' if z.testzip() is None else 'CORRUPT')
x = z.read('word/document.xml').decode('utf8')
print('tab (nomor TOC):', x.count('<w:tab/>'))
print('images:', len([n for n in z.namelist() if n.startswith('word/media/')]))
print('pgSz landscape:', len(re.findall(r'w:w="16838" w:h="11906" w:orient="landscape"', x)))
print('sections:', x.count('<w:sectPr'))
