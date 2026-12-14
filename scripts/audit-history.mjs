// Bounded, read-only check of reachable Git history. Never print matching values or paths.
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const git=(args,opts={})=>execFileSync('git',args,{maxBuffer:32*1024*1024,...opts});
assert.equal(git(['rev-parse','--is-shallow-repository'],{encoding:'utf8'}).trim(),'false','Full history required');
const objects=git(['rev-list','--objects','HEAD'],{encoding:'utf8'}).trim().split('\n').map(x=>x.split(' ')[0]);
const info=git(['cat-file','--batch-check=%(objectname) %(objecttype) %(objectsize)'],{input:objects.join('\n')+'\n',encoding:'utf8'}).trim().split('\n');
const patterns=[
 ['github-token',/\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{50,})\b/],
 ['private-key',/-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----/],
 ['aws-access-id',/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
 ['google-api-key',/\bAIza[A-Za-z0-9_-]{35}\b/],
 ['slack-token',/\bxox[baprs]-[0-9A-Za-z-]{20,}\b/],
 ['stripe-live-key',/\b(?:sk|rk)_live_[A-Za-z0-9]{20,}\b/]
];
let scanned=0,binary=0,oversize=0,totalBytes=0,findings=0;
for(const row of info){
 const [sha,kind,sizeText]=row.split(' '),size=Number(sizeText);
 if(kind!=='blob')continue;
 if(size>2_000_000){oversize++;continue;}
 totalBytes+=size;
 assert(totalBytes<=100_000_000,'History scan byte budget exceeded; manual review needed');
 const bytes=git(['cat-file','blob',sha]);
 if(bytes.includes(0)){binary++;continue;}
 scanned++;
 const text=bytes.toString('utf8');
 for(const [kind,re] of patterns){
  // Ignore exact pattern definitions: they do not contain valid credential values.
  if(re.test(text)){findings++;console.log('Potential credential format: '+kind+'; object '+sha.slice(0,12)+' (value redacted)');}
 }
}
console.log('Reachable history scan: '+scanned+' text blobs; '+binary+' binary and '+oversize+' large blobs skipped; '+findings+' format matches.');
assert.equal(findings,0,'Potential credential detected: review privately and rotate/revoke if real. Never print the secret.');
