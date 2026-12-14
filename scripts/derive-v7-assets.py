"""Derive presentation assets from approved originals; no network, no writes to originals."""
import base64
import hashlib
import json
import pathlib
import shutil
import subprocess
import sys

ROOT=pathlib.Path('assets')
OUT=pathlib.Path('derived-v7-assets')
manifest=json.loads((ROOT/'manifest.json').read_text())
paths=[g['path'] for g in manifest['graphics']]+manifest['logos']
assert len(paths)==len(set(paths))==22
magick=shutil.which('magick')
convert=[magick] if magick else [shutil.which('convert') or 'convert']
identify=[magick,'identify'] if magick else [shutil.which('identify') or 'identify']
report=[]
for rel in paths:
    source=ROOT/rel
    assert source.is_file() and not source.is_symlink() and source.resolve().is_relative_to(ROOT.resolve())
    assert source.stat().st_size<=5_000_000
    dest=OUT/pathlib.Path(rel).with_suffix('.webp')
    dest.parent.mkdir(parents=True,exist_ok=True)
    # 512px accommodates high-density displays at the theme's 140–150px rank width.
    bound='640x320>' if rel=='logos/banner.png' else '512x256>'
    args=convert+['-limit','memory','256MiB','-limit','map','512MiB',str(source)+'[0]','-auto-orient','-resize',bound,'-strip','-quality','88','-define','webp:method=6',str(dest)]
    subprocess.run(args,check=True,timeout=35)
    b=dest.read_bytes()
    assert b[:4]==b'RIFF' and b[8:12]==b'WEBP'
    dimensions=subprocess.check_output(identify+['-format','%w %h %n',str(dest)],text=True,timeout=10).split()
    w,h,n=map(int,dimensions)
    assert w>0 and h>0 and n==1 and w<=640 and h<=320
    # Only use a derivative when it reduces size; original WebPs remain valid fallbacks.
    if len(b)>=source.stat().st_size:
        dest.unlink()
        continue
    gitsha=hashlib.sha1(('blob '+str(len(b))+'\0').encode()+b).hexdigest()
    row={'original':rel,'derived':str(dest.relative_to(OUT)),'bytes':len(b),'originalBytes':source.stat().st_size,'width':w,'height':h,'gitSha':gitsha,'poster':source.suffix.lower()=='.gif'}
    report.append(row)
    if '--emit' in sys.argv:
        enc=base64.b64encode(b).decode()
        for i in range(0,len(enc),2048):
            print('KZ_ASSET_DATA|'+row['derived']+'|'+str(i//2048)+'|'+enc[i:i+2048])
print('KZ_ASSET_REPORT|'+json.dumps(report,separators=(',',':')))
print('Derived assets: '+str(len(report))+'; source bytes '+str(sum(r['originalBytes'] for r in report))+'; derived bytes '+str(sum(r['bytes'] for r in report)))
