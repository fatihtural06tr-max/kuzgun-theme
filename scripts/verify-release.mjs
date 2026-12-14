// Read-only independent verification against exact git commit, not against a mutable branch.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
const sha=process.argv[2]||'';
assert(/^[a-f0-9]{40}$/.test(sha),'Exact revision required');
assert.equal(execFileSync('git',['rev-parse','--verify',sha+'^{commit}'],{encoding:'utf8'}).trim(),sha);
const dir='release-candidate-'+sha.slice(0,12);
assert(lstatSync(dir).isDirectory()&&!lstatSync(dir).isSymbolicLink());
const expected=['candidate-manifest.json','custom-css.txt','custom-footer.html','custom-header.html'];
assert.deepEqual(readdirSync(dir).sort(),expected);
function file(name){assert(expected.includes(name));const p=dir+'/'+name,s=lstatSync(p);assert(s.isFile()&&!s.isSymbolicLink()&&s.size<2_000_000);return readFileSync(p);}
const manifest=JSON.parse(file('candidate-manifest.json'));
assert.equal(manifest.status,'development_hold');assert.equal(manifest.revision,sha);
assert.equal(manifest.rollback.required,true);
const fieldNames=expected.filter(n=>n!=='candidate-manifest.json');
assert.deepEqual(manifest.rollback.fields.slice().sort(),fieldNames);
assert.deepEqual(manifest.inventory.map(x=>x.name).sort(),fieldNames);
for(const row of manifest.inventory){const b=file(row.name);assert.equal(row.bytes,b.length);assert.equal(row.sha256,createHash('sha256').update(b).digest('hex'));}
const sourcePaths=['assets/optimized/logos/banner.webp','assets/optimized/logos/emblem.webp','dist/theme-v6.css','dist/theme-v6.js'];
assert.deepEqual(manifest.sourceAssets.map(x=>x.path).sort(),sourcePaths);
const read=p=>execFileSync('git',['show',sha+':'+p]);
for(const row of manifest.sourceAssets){const b=read(row.path);assert.equal(row.bytes,b.length);assert.equal(row.sha384,'sha384-'+createHash('sha384').update(b).digest('base64'));}
const base='https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@'+sha+'/';
for(const [name,p,tag,attr] of [['custom-header.html','dist/theme-v6.css','link','href'],['custom-footer.html','dist/theme-v6.js','script','src']]){
 const text=file(name).toString('utf8'), matches=[...text.matchAll(new RegExp('<'+tag+'\\b[^>]*>','g'))].filter(m=>m[0].includes('/'+p));
 assert.equal(matches.length,1);
 const html=matches[0][0];
 assert(html.includes(attr+'="'+base+p+'"'));
 assert(html.includes('integrity="sha384-'+createHash('sha384').update(read(p)).digest('base64')+'"'));
 assert(html.includes('crossorigin="anonymous"')&&html.includes('referrerpolicy="no-referrer"'));
}
assert(file('custom-css.txt').equals(read('install/v6/custom-css.txt')));
console.log('Verified offline candidate: three field hashes, four source hashes, exact revision and rollback hold.');
