from pathlib import Path
import re,html5lib,tinycss2,json,collections
from xml.etree import ElementTree as ET
for path in [*Path('install').glob('*.html'),Path('install/forest/custom-header.html')]:
 parser=html5lib.HTMLParser(strict=True)
 dom=parser.parseFragment(path.read_text())
 ids=[]
 for node in dom.iter():
  assert not node.tag.endswith('script')
  for key,val in node.attrib.items():
   assert not key.startswith('on')
   if key=='id':ids.append(val)
   if key in ('href','src'):assert val.startswith(('/','#','https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@','https://www.instagram.com/siberkuzgun/','data:image/'))
  if node.tag.endswith('}img'):assert node.get('alt')
 assert len(set(ids))==len(ids)
 print(path,'PASS')
for path in Path('live').glob('*.css'):
 css=path.read_text(); rules=tinycss2.parse_stylesheet(css,skip_comments=True,skip_whitespace=True)
 assert not set(re.findall(r'var\((--kg-\w+)',css))-set(re.findall(r'(--kg-\w+):',css))
 def inspect(rs):
  selectors=[]
  for rule in rs:
   assert rule.type!='error'
   if rule.type=='at-rule':
    assert rule.at_keyword in ('keyframes','media')
    inspect(tinycss2.parse_rule_list(rule.content,skip_comments=True,skip_whitespace=True))
   selectors.append(tinycss2.serialize(rule.prelude).strip())
   if rule.type=='qualified-rule':
    decl=tinycss2.parse_declaration_list(rule.content,skip_comments=True,skip_whitespace=True)
    assert all(d.type=='declaration' for d in decl)
    assert len({d.name for d in decl})==len(decl)
  assert len(set(selectors))==len(selectors)
 inspect(rules)
 assert not re.search('url\\(|@import',css)
 print(path,len(css.encode()),css.count('!important'),'important',css.count('@keyframes'),'keyframes')
for path in Path('preview').glob('*.xhtml'):
 doc=ET.parse(path)
 for el in doc.iter():
  assert not el.tag.endswith('script')
  for key in ['href','src']:
   val=el.get(key)
   if val and not val.startswith(('#','https:')):assert (path.parent/val).is_file(),val
print('Önizleme bağlantıları PASS')
