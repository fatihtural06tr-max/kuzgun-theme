import json,hashlib
from PIL import Image,ImageChops
from pathlib import Path
def lum(x):
 a=[i/255 for i in bytes.fromhex(x)]
 return sum(w*(v/12.92 if v<=0.04045 else ((v+.055)/1.055)**2.4) for w,v in zip([.2126,.7152,.0722],a))
for bg,colors in [('181a1c',['ecedef','b7bdc3','929aa2','c9d0d5']),('151b18',['e7ece8','aebbb2','94a69a','89b39a']),('005b87',['ffffff'])]:
 for fg in colors:print(bg,fg,round((lum(fg)+.05)/(lum(bg)+.05),2))
for src in Path('assets/identity').glob('*.webp'):
 im=Image.open(src)
 print(src,im.size,im.mode,im.getpixel((0,0)),src.stat().st_size)
 if im.mode=='RGBA':print('alpha',im.getchannel('A').getextrema())
a,b=[Image.open(f'previews/video/t{i}.png').convert('RGB') for i in [0,9]]
for name,box in [('metal',(0,1,95,32)),('flag',(177,6,213,33)),('category',(240,180,370,207))]:
 d=ImageChops.difference(a.crop(box),b.crop(box))
 print(name,d.size,sum(max(pixel)>3 for pixel in d.getdata()),d.getextrema())
data=json.load(open('docs/evidence/motion.json'))
print('motion',len(data)-2,max(d['time'] for d in data[:-2]),set(d['height'] for d in data[:-2]))
print('slogans',[(d['time'],d['quotes']) for d in data[:-2:6]])
