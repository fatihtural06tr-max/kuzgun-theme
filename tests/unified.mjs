import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
import vm from 'node:vm';
const read=f=>fs.readFileSync(f,'utf8');
const digest=s=>createHash('sha256').update(s).digest('hex');
const js=read('dist/unified/forum.js'),css=read('dist/unified/forum.css');
new vm.Script(js);
assert.doesNotMatch(js,/innerHTML|outerHTML|insertAdjacentHTML|m\.trust|\beval\(|localStorage|sessionStorage|\.override\(|preventDefault|stopPropagation|MutationObserver/);
assert.equal(js.match(/m\.mount\(/g).length,1);
assert.doesNotMatch(css,/kz-v5|kz-obsidian|i\.ibb\.co|@import|url\(/);
const rules=read('docs/v7-progression-policy.json');
assert.equal(digest(rules),'ce4e4f511660d08a38b92de64564c7a22bebed9e320a857afb0439b12b6c1afd');
assert.equal(digest(read('docs/v7-topic-tags.json')),'7250ade8b321d1c199f100cf6574cf789ee4949ddf858240fca236766903cb9e');
const {ranks,medals}=JSON.parse(rules);
assert.equal(ranks.length,7);
assert(ranks.every(r=>r.logic==='AND' && r.assign_group_id===null));
assert.equal(medals.length,26);
assert.equal(medals.filter(m=>m.mode==='automatic_after_admin_review').length,18);
assert.equal(JSON.parse(read('docs/v7-topic-tags.json')).groups.flatMap(x=>x.tags).length,44);
const ctx={document:{readyState:'loading',addEventListener(){}}};
vm.runInNewContext(js.replace('})();','globalThis.API={rows,profile,insignia,actorKey,set:v=>{app=v;m=(tag,attrs,children)=>({tag,attrs,children})}};})();'),ctx);
const {rows,profile,insignia,actorKey,set}=ctx.API;
const row={type:'discussions',id:'7',attributes:{title:'Örnek',commentCount:1}};
const table=(attrs={},id='7')=>({data:[{...row,id,attributes:{...row.attributes,...attrs}}]});
assert.equal(rows(table(),3).length,1);
for(const n of [0,2,null,'1'])assert.equal(rows(table({commentCount:n}),3).length,0);
for(const key of ['isHidden','isPrivate','hiddenAt','deletedAt','isApproved'])
  assert.equal(rows(table({[key]:key!=='isApproved'}),0).length,0);
for(const id of ['01','0','-1','1/2','!','5.2','9'.repeat(22),null,[],1])assert.equal(rows(table({},id),0).length,0);
assert.throws(()=>rows({},0));
const state={session:{user:{}},route:{user:s=>s}};
set(state);
const first=actorKey();assert.equal(first,actorKey());state.session.user=null;assert.notEqual(first,actorKey());
assert.equal(profile('/u/Çağrı'),'/u/Çağrı');
for(const path of ['//other.test','/u/..','/u/%2F','/u/%252f','/u/%00','/u/a#b','/u/a?b','/u/a/b','/u/','/u/\\'])assert(!profile(path));
function group(name,id){return {id:()=>id,nameSingular:()=>name}}
const staff=group('Moderatör',4);
assert.equal(insignia({groups:()=>[group('Kurucu',4),group('Moderatör',42)]},false),null);
assert.equal(insignia({groups:()=>[staff,staff]},false).attrs.length,1);
const rank=insignia({groups:()=>[group('Çaylak',7),group('Başbuğ',9),group('Nefer',8)]},false);
assert.equal(rank.attrs.length,1);assert.equal(rank.attrs[0].attrs[1].attrs.alt,'BAŞBUĞ');
assert.equal(insignia({groups:()=>[group('Kurucu',123)]},false),null);
assert.equal(rows({data:[null,row,row],included:[null]},0).length,1);
assert.equal(profile('/u/%E0%A4%A'),undefined);
assert.equal(profile(null),undefined);
assert.equal(rows(table({title:'<img onerror=alert(1)>'}),0)[0].title,'<img onerror=alert(1)>');
console.log('UI invariants, record handling, identity, group and policy tests passed.');
const dir='install/kuzgun-unified/';
if(fs.existsSync(dir+'manifest.json')){
  const manifest=read(dir+'manifest.json');
  const sha=JSON.parse(manifest).source;
  const args=sha?['scripts/unified.mjs','verify',sha]:['scripts/unified.mjs','verify-local'];
  execFileSync(process.execPath,args);
  for(const f of JSON.parse(manifest).fields){
    const bytes=read(dir+f.name),changed=bytes+' ';
    try{
      fs.writeFileSync(dir+f.name,changed);
      const bad=JSON.parse(manifest);
      Object.assign(bad.fields.find(v=>v.name===f.name),{sha256:digest(changed),bytes:Buffer.byteLength(changed)});
      fs.writeFileSync(dir+'manifest.json',JSON.stringify(bad));
      const result=spawnSync(process.execPath,args,{encoding:'utf8'});
      assert(result.status>0 && result.stderr.includes(f.name+' differs from trusted source'));
    }finally{
      fs.writeFileSync(dir+f.name,bytes);fs.writeFileSync(dir+'manifest.json',manifest);
    }
  }
  execFileSync(process.execPath,args);
  console.log('All three fields match source. Coordinated field/manifest tampering rejected.');
}
