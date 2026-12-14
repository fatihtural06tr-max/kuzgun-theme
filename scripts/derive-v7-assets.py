"""Generate smaller static WebP presentation assets offline using the CI browser."""
import base64
import hashlib
import html
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

ROOT=pathlib.Path('assets')
OUT=pathlib.Path('derived-v7-assets')
manifest=json.loads((ROOT/'manifest.json').read_text())
paths=[g['path'] for g in manifest['graphics']]+manifest['logos']
assert len(paths)==len(set(paths))==22
chrome=next((shutil.which(p) for p in ('google-chrome','chromium','chromium-browser') if shutil.which(p)),None)
assert chrome,'Chromium required'
images=[]
for rel in paths:
    source=ROOT/rel
    assert re.fullmatch(r'(?:logos|ranks/(?:admin|member)|units)/[a-z0-9-]+\.(?:png|webp|gif)',rel)
    assert source.is_file() and not source.is_symlink() and source.resolve().is_relative_to(ROOT.resolve())
    assert source.stat().st_size<=5_000_000
    mime={'png':'image/png','webp':'image/webp','gif':'image/gif'}[source.suffix[1:]]
    images.append('<img data-path="'+html.escape(rel,quote=True)+'" src="data:'+mime+';base64,'+base64.b64encode(source.read_bytes()).decode()+'">')
page='<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'"><pre id="report">PENDING</pre><div id="images" style="display:none">'+''.join(images)+'''</div><script>
window.addEventListener('load',()=>{
 const result=[];
 for(const im of document.querySelectorAll('#images img')){
  const path=im.dataset.path, w=im.naturalWidth, h=im.naturalHeight;
  if(!w||!h||w*h>16000000){document.querySelector('#report').textContent='INVALID '+path;return;}
  const banner=path==='logos/banner.png';
  const scale=Math.min(1,(banner?640:512)/w,(banner?320:256)/h);
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale));
  const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,c.width,c.height);
  const data=c.toDataURL('image/webp',0.88);
  result.push({path,width:c.width,height:c.height,data:data.split(',')[1]});
 }
 document.querySelector('#images').remove();
 document.querySelector('#report').textContent=JSON.stringify(result);
});
</script>'''
with tempfile.TemporaryDirectory(prefix='kz-assets-') as directory:
    tmp=pathlib.Path(directory)
    f=tmp/'assets.html';f.write_text(page)
    proc=subprocess.run([chrome,'--headless','--disable-gpu','--disable-background-networking','--no-first-run','--no-default-browser-check','--user-data-dir='+str(tmp/'profile'),'--virtual-time-budget=20000','--dump-dom',f.as_uri()],capture_output=True,text=True,timeout=100,check=True)
    match=re.search(r'<pre id="report">(.*?)</pre>',proc.stdout,re.S)
    assert match,'No browser output'
    data=json.loads(html.unescape(match.group(1)))
assert len(data)==22
report=[]
for row in data:
    rel=row['path']; assert rel in paths
    source=ROOT/rel; b=base64.b64decode(row['data'],validate=True)
    assert b[:4]==b'RIFF' and b[8:12]==b'WEBP'
    w,h=row['width'],row['height'];assert 0<w<=640 and 0<h<=320
    if len(b)>=source.stat().st_size: continue
    dest=OUT/pathlib.Path(rel).with_suffix('.webp')
    dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(b)
    gitsha=hashlib.sha1(('blob '+str(len(b))+'\0').encode()+b).hexdigest()
    item={'original':rel,'derived':str(dest.relative_to(OUT)),'bytes':len(b),'originalBytes':source.stat().st_size,'width':w,'height':h,'gitSha':gitsha,'poster':source.suffix.lower()=='.gif'}
    report.append(item)
    if '--emit' in sys.argv:
        enc=base64.b64encode(b).decode()
        for i in range(0,len(enc),2048):
            print('KZ_ASSET_DATA|'+item['derived']+'|'+str(i//2048)+'|'+enc[i:i+2048])
print('KZ_ASSET_REPORT|'+json.dumps(report,separators=(',',':')))
print('Derived assets: '+str(len(report))+'; source bytes '+str(sum(r['originalBytes'] for r in report))+'; derived bytes '+str(sum(r['bytes'] for r in report)))
