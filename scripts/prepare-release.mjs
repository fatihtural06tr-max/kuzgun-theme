// Generate offline candidate snippets with immutable URLs and SRI from exact git bytes.
// Does not deploy, commit, modify the existing installer, or contact the CDN.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const revision = process.argv[2] || '';
assert(/^[a-f0-9]{40}$/.test(revision),'Supply an exact full commit SHA');
const sha=execFileSync('git',['rev-parse','--verify',revision+'^{commit}'],{encoding:'utf8'}).trim();
assert.equal(sha,revision,'Commit must resolve exactly');
const read=p=>execFileSync('git',['show',sha+':'+p]);
const digest=p=>'sha384-'+createHash('sha384').update(read(p)).digest('base64');
const base='https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@';
function create(template, asset, tag){
  const html=read(template).toString('utf8');
  const re=tag==='link'?/<link\b[^>]*href="https:\/\/cdn\.jsdelivr\.net\/gh\/fatihtural06tr-max\/kuzgun-theme@[a-f0-9]{40}\/dist\/theme-v6\.css"[^>]*>/g:/<script\b[^>]*src="https:\/\/cdn\.jsdelivr\.net\/gh\/fatihtural06tr-max\/kuzgun-theme@[a-f0-9]{40}\/dist\/theme-v6\.js"[^>]*>/g;
  assert.equal([...html.matchAll(re)].length,1,'Expected one theme asset reference');
  const url=base+sha+'/'+asset;
  const common=' integrity="'+digest(asset)+'" crossorigin="anonymous" referrerpolicy="no-referrer"';
  const replacement=tag==='link'?'<link rel="stylesheet" href="'+url+'"'+common+'>':'<script defer src="'+url+'"'+common+'>';
  let out=html.replace(re,replacement);
  // Use exact candidate commit bytes for the two approved logo derivatives only.
  for(const [original,optimized] of [['emblem.webp','emblem.webp'],['banner.png','banner.webp']]){
    const old=base+'55c030005a1d5ef385f17dfb1675202e44793403/assets/logos/'+original;
    if(out.includes(old)){
      const p='assets/optimized/logos/'+optimized;
      const bytes=read(p);assert(bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP');
      out=out.replaceAll(old,base+sha+'/'+p);
    }
  }
  return out.replace(/<img\b(?![^>]*\breferrerpolicy=)/g,'<img referrerpolicy="no-referrer"');
}
const output='release-candidate-'+sha.slice(0,12);
mkdirSync(output,{recursive:false});
writeFileSync(output+'/custom-header.html',create('install/v6/custom-header.html','dist/theme-v6.css','link'),{flag:'wx'});
writeFileSync(output+'/custom-footer.html',create('install/v6/custom-footer.html','dist/theme-v6.js','script'),{flag:'wx'});
writeFileSync(output+'/custom-css.txt',read('install/v6/custom-css.txt'),{flag:'wx'});
const inventory=['custom-header.html','custom-footer.html','custom-css.txt'].map(name=>{
  const bytes=readFileSync(output+'/'+name);
  return {name,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
});
const sourceAssets=['dist/theme-v6.css','dist/theme-v6.js','assets/optimized/logos/banner.webp','assets/optimized/logos/emblem.webp'].map(path=>{
  const bytes=read(path);
  return {path,bytes:bytes.length,sha384:digest(path)};
});
writeFileSync(output+'/candidate-manifest.json',JSON.stringify({
  status:'development_hold',revision:sha,inventory,sourceAssets,
  rollback:{required:true,fields:inventory.map(x=>x.name),note:'Restore the owner-verified previous three custom fields together. No backup captured by this generator.'}
},null,2)+'\n',{flag:'wx'});
console.log('Offline candidate generated in '+output+'. Check CDN bytes and CORS, browser and acceptance tests before deploying.');
