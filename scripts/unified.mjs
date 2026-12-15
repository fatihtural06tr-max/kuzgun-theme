import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [mode,ref]=process.argv.slice(2);
const git=(...args)=>execFileSync('git',args,{maxBuffer:6000000});
const digest=(value,alg='sha256')=>createHash(alg).update(value).digest(alg==='sha256'?'hex':'base64');
const out='install/kuzgun-unified/';
const get=p=>ref?git('show',ref+':'+p):fs.readFileSync(p);
const local=mode==='local'||mode==='verify-local';
const read=f=>get('src/unified/'+f).toString();
const manifest=JSON.parse(get('assets/manifest.json'));
const assets=JSON.parse(get('assets/optimized/manifest.json')).items;
const art=manifest.graphics.map(({name,path})=>{
  const a=assets.find(a=>a.original===path);
  return [name.toLocaleUpperCase('tr-TR'),path,a.derived,a.width,a.height];
});
const js="(()=>{\n'use strict';\nconst art="+JSON.stringify(art)+";\n"+['activity','integrations','main'].map(x=>read(x+'.js')).join('\n')+'\n})();\n';
const css=['tokens','brand','forum','thread','account'].map(x=>read(x+'.css')).join('\n');
const dist={'dist/unified/forum.js':js,'dist/unified/forum.css':css};
if(mode==='build'){
  fs.mkdirSync('dist/unified',{recursive:true});
  for(const [file,value] of Object.entries(dist))fs.writeFileSync(file,value);
  process.exit(0);
}
const cdn='https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@'+ref+'/dist/unified/forum.';
const attr=value=>'integrity="sha384-'+digest(value,'sha384')+'" crossorigin="anonymous" referrerpolicy="no-referrer"';
const fields={
  'custom-header.html':(ref?'<link rel="stylesheet" href="'+cdn+'css" '+attr(css)+'>\n':'<style>\n'+css+'</style>\n')+read('header.html'),
  'custom-footer.html':read('footer.html')+(ref?'<script defer src="'+cdn+'js" '+attr(js)+'></script>\n':'<script>'+js+'</script>'),
  'custom-css.txt':'/* KUZGUN — Stil Custom Header üzerinden bir kez yüklenir. */\n'
};
if(!local){
  assert.match(ref,/^[a-f0-9]{40}$/);
  for(const [name,value] of Object.entries(dist))assert.equal(get(name).toString(),value);
  const inventory=obj=>Object.entries(obj).map(([name,v])=>({name,bytes:Buffer.byteLength(v),sha256:digest(v),sri:'sha384-'+digest(v,'sha384')}));
  const originals='55c030005a1d5ef385f17dfb1675202e44793403',posters='d827fd1b59e6a508db714a530bb9ce02d5370eff';
  const graphics={};
  for(const asset of assets){
    for(const [file,rev] of [['assets/'+asset.original,originals],['assets/optimized/'+asset.derived,posters]]){
      const bytes=get(file);
      assert(bytes.equals(git('show',rev+':'+file)));
      graphics[file]=bytes;
    }
  }
  assert.equal(Object.keys(graphics).length,44);
  fields['manifest.json']=JSON.stringify({status:'staging_required',source:ref,build:'node scripts/unified.mjs build',tests:'docs/acceptance.md',deployed:false,fields:inventory(fields),bundles:inventory(dist),originals,posters,assets:inventory(graphics)},null,2)+'\n';
}
if(local){
  for(const [name,value] of Object.entries(dist))assert.equal(fs.readFileSync(name,'utf8'),value,'Build required: '+name);
  const inventory=obj=>Object.entries(obj).map(([name,v])=>({name,bytes:Buffer.byteLength(v),sha256:digest(v)}));
  const graphics={};
  for(const a of assets)for(const name of ['assets/'+a.original,'assets/optimized/'+a.derived])graphics[name]=fs.readFileSync(name);
  assert.equal(Object.keys(graphics).length,44);
  fields['manifest.json']=JSON.stringify({status:'staging_required',delivery:'inline-local',deployed:false,fields:inventory(fields),bundles:inventory(dist),assets:inventory(graphics)},null,2)+'\n';
}
assert(['local','verify-local','release','verify'].includes(mode));
for(const [name,value] of Object.entries(fields)){
  if(mode==='verify'||mode==='verify-local')assert(fs.readFileSync(out+name).equals(Buffer.from(value)),name+' differs from trusted source');
  else fs.writeFileSync(out+name,value);
}
