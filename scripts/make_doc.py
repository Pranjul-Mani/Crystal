import pymupdf
from pathlib import Path
text=Path('docs/technical-document.md').read_text(encoding='utf-8-sig')
html='<html><body>'+''.join('<h1>'+p[2:]+'</h1>' if p.startswith('# ') else '<p>'+p.replace('**','')+'</p>' for p in text.split('\n\n'))+'</body></html>'
doc=pymupdf.open(); page=doc.new_page(width=595,height=842)
remaining,scale=page.insert_htmlbox(pymupdf.Rect(45,38,550,804),html,css='body {font-family: sans-serif; font-size: 10pt; color:#283f35; line-height:1.4} h1 {font-size:22pt; color:#244f3e; margin-bottom:20px} p{margin-bottom:13px}',scale_low=1)
if remaining<0: raise RuntimeError('Technical document exceeds one page')
doc.save('docs/technical-document.pdf'); page.get_pixmap(matrix=pymupdf.Matrix(1.3,1.3)).save('docs/technical-document-preview.png')
