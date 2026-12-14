import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
const read = p => readFileSync(p,'utf8');
const J=read('dist/theme-v6.js'), C=read('dist/theme-v6.css');
let passed=0;
function check(name,fn){fn();passed++;console.log('PASS '+name);}
function section(a,b){const i=J.indexOf(a),j=J.indexOf(b,i+a.length);assert(i>=0&&j>i,'missing function section');return J.slice(i,j);}
const {sameOriginURL}=vm.runInNewContext(section('function sameOriginURL','function safeURL')+';({sameOriginURL})',{URL},{timeout:100});
const base='https://forum.example.invalid/',origin='https://forum.example.invalid';
check('native same-origin routes',()=>{for(const p of ['/d/15/2','/all?sort=latest',base+'u/test'])assert(sameOriginURL(p,base,origin));});
check('reject unsafe destinations',()=>{for(const p of ['https://other.example.invalid/','//other.example.invalid/','javascript:void(0)','data:text/plain,example','https://x:y@forum.example.invalid/','http://forum.example.invalid/','/a\\b','/a\nb','',null])assert.equal(sameOriginURL(p,base,origin),null);});
check('active JS parses',()=>new vm.Script(J));
check('CSS brace balance (basic structural check)',()=>assert.equal((C.match(/{/g)||[]).length,(C.match(/}/g)||[]).length));
const files=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(p=>/\.(js|mjs|css|html|json|yml|yaml|txt)$/.test(p)&&!p.startsWith('tests/')&&!p.startsWith('.github/workflows/v7-quality'));
check('tracked JavaScript parses',()=>{for(const p of files.filter(p=>p.endsWith('.js')))new vm.Script(read(p),{filename:p});});
check('no common hard-coded credential patterns in tracked text',()=>{for(const p of files){const s=read(p);assert(!/(?:gh[pousr]_[A-Za-z0-9]{25,}|github_pat_[A-Za-z0-9_]{30,}|AIza[A-Za-z0-9_-]{30,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|(?:api[_-]?key|client[_-]?secret|access[_-]?token|password)\s*[:=]\s*['"][^'"]{8,}['"])/i.test(s),'possible credential pattern in '+p);}});
check('active theme avoids known raw HTML and dynamic-code sinks',()=>assert(!/\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write|m\.trust|eval\s*\(|new Function\s*\()/g.test(J)));
check('active theme avoids browser credential storage APIs',()=>assert(!/\b(?:document\.cookie|localStorage|sessionStorage)\b/.test(J)));
check('active theme does not log raw error objects',()=>assert(!/console\.warn\([^\n]+,\s*e\s*\)/.test(J)));
check('automatic rank graphics cannot select admin or unit graphics',()=>assert(J.includes("rankOnly&&path.indexOf('ranks/member/')!==0")));
check('gated content controls require server capability at click time',()=>assert(J.includes("if(app.forum.attribute(x[0])===true)wrap(te,x[1]);")));
check('native tags remain',()=>assert(!J.includes("items.remove('tags')")));
check('native link sharing strips current query and fragment',()=>assert(J.includes("destination.search='';destination.hash='';")));
check('active external assets use immutable commit',()=>{const urls=[...J.matchAll(/https:\/\/cdn\.jsdelivr\.net\/gh\/[^'"\s]+/g)].map(x=>x[0]);assert(urls.length>0);for(const u of urls)assert(/@[a-f0-9]{40}\//.test(u));});
check('asset importer is main-only and has approved file set',()=>{const s=read('.github/workflows/import-assets.yml');assert(s.includes("github.ref == 'refs/heads/main'")&&s.includes('approved = set(')&&s.includes('is_symlink()'));});
check('asset manifest names and paths',()=>{const m=JSON.parse(read('assets/manifest.json'));const paths=[...m.graphics.map(x=>x.path),...m.logos];assert.equal(paths.length,22);assert.equal(new Set(paths).size,22);for(const p of paths)assert(/^(?:logos|ranks\/(?:admin|member)|units)\/[a-z0-9-]+\.(?:png|gif|webp)$/.test(p));});
check('final release stays pinned to previous reviewed commit',()=>{for(const p of ['install/v6/custom-header.html','install/v6/custom-footer.html'])assert(read(p).includes('@32a96d26c5b8b28f6c5a46c92606ca18d7552942/'));});

const rankData=section('var names=[["Çaylak"','KZ.add([function featRankGraphics()');
const rankRender=section('function render(user,profile){','var CP=R(\'forum/components/CommentPost\'), UC=H.C.UserCard;');
const vnode=(tag,...args)=>{const first=args[0];const isAttrs=first&&typeof first==='object'&&!Array.isArray(first)&&!('tag' in first);return {tag,attrs:isAttrs?first:{},children:isAttrs?args[1]:first};};
const renderRank=vm.runInNewContext(rankData+'\n'+rankRender+'\nrender',{URL,root:new URL(base),ready:true,m:vnode,H:{userGroups:u=>u.groups||[],userRanks:u=>u.ranks||[]}},{timeout:100});
const group=(name,id='20')=>({nameSingular:()=>name,id:()=>id}),rank=name=>({name:()=>name});
const descendants=(v)=>v==null?[]:Array.isArray(v)?v.flatMap(descendants):typeof v==='object'?[v,...descendants(v.children)]:[];
check('profile stage uses actual highest assigned member rank',()=>{const nodes=descendants(renderRank({groups:[group('Nefer'),group('Akıncı')]},true));assert(nodes.some(v=>v.tag==='span'&&v.children==='Üyelik rütbesi 3 / 7'));assert.equal(nodes.filter(v=>v.tag==='img.kz-rank-image').length,1);assert.equal(nodes.filter(v=>v.attrs?.className==='current').length,1);});
check('automatic rank cannot imitate administrative insignia or unit',()=>{const nodes=descendants(renderRank({ranks:[rank('Kurucu'),rank('PARS RED TEAM'),rank('Çaylak')]},true));assert.deepEqual(nodes.filter(v=>v.tag==='img.kz-rank-image').map(v=>v.attrs['data-kz-path']),['ranks/member/caylak.webp']);});
check('no rank stage or artwork invented for unknown rank',()=>assert.equal(renderRank({ranks:[rank('Bilinmeyen')]},true),null));
check('profile achievement summary is gated by native visibility and route',()=>{assert(J.includes("app.forum.attribute('canViewUserBadges')!==true"));assert(J.includes("app.forum.attribute('showBadgesOnUserCard')===false"));assert(J.includes("Number.isSafeInteger(count)||count<0"));assert(J.includes("H.route('user.badges',{username:u.slug()})"));});

const activity=vm.runInNewContext(section('function publicActivity(d,byobuEnabled,tagsEnabled)','function mutationTouches(record,selector)')+';publicActivity');
check('private and hidden discussions excluded from activity',()=>{for(const d of [{isHidden:()=>true},{isPrivate:()=>true},{isPrivateDiscussion:()=>true}])assert.equal(activity(d,false),false);});
check('Byobu unknown privacy status fails closed',()=>{assert.equal(activity({},true),false);assert.equal(activity({isPrivateDiscussion:()=>undefined},true),false);assert.equal(activity({isPrivateDiscussion:()=>false},true),true);});
const links=vm.runInNewContext(section('function messageLinks(user)','function publicActivity')+';messageLinks',{route:n=>({messages:'/messages',byobuPrivate:'/private'})[n]||null});
check('message links only for signed-in members and verified route names',()=>{assert.equal(links(null).length,0);assert.equal(links({}).map(x=>x.href).join(','),'/messages,/private');});
check('native sorting and search state preserved',()=>{assert(J.includes('state.changeSort(x[0])'));assert(J.includes('m(Search,{state:app.search.state})'));assert(J.includes("R('common/utils/setRouteWithForcedRefresh')"));});

const pending=[];
const session={user:{id:()=> '1'}};
const actorTest=vm.runInNewContext(section('var ACT_TTL =','function makeActivityComponent()')+';({loadActivity,syncActivityActor,actKey,cache:()=>actCache,inflight:()=>actInflight,tab:ACT_TABS[0]})',{app:{session,store:{find:()=>new Promise((resolve,reject)=>pending.push({resolve,reject}))}},KZ:{},H:{publicActivity:()=>true},hasRoute:()=>false,m:{redraw:()=>{}}});
const oldRequest=actorTest.loadActivity(actorTest.tab,false);
const duplicate=actorTest.loadActivity(actorTest.tab,false);
check('activity concurrent requests deduplicated',()=>{assert.equal(oldRequest,duplicate);assert.equal(pending.length,1);});
session.user={id:()=> '2'};
const newRequest=actorTest.loadActivity(actorTest.tab,false);
check('activity cache cleared when observed actor changes',()=>{assert.equal(Object.keys(actorTest.cache()).length,0);assert.equal(pending.length,2);});
pending[0].resolve([{id:()=> 'old',lastPostedAt:()=>1}]);
await oldRequest;
check('stale activity response cannot repopulate theme cache',()=>{assert.equal(Object.keys(actorTest.cache()).length,0);assert.equal(Object.keys(actorTest.inflight()).length,1);});
pending[1].resolve([{id:()=> 'new',lastPostedAt:()=>2}]);
await newRequest;
check('current activity response cached for current actor',()=>{assert.equal(actorTest.cache()[actorTest.actKey(actorTest.tab)].ids.join(','),'new');});
check('activity buttons expose pressed state and update status',()=>{assert(J.includes("'aria-pressed': on ? 'true' : 'false'"));assert(J.includes("m('div.kz-act-status',{role:'status'}"));});

const prefix=vm.runInNewContext(section('function topicPrefix(tag)','function moderationLink(user)')+';topicPrefix');
const tag=(name,extra={})=>({name:()=>name,slug:()=> 'test-tag',isPrimary:()=>false,isRestricted:()=>false,isHidden:()=>false,...extra});
check('prefix shortcuts only use recognised real secondary tags',()=>{assert.equal(prefix(tag('REHBER')).kind,'guide');assert.equal(prefix(tag('ÇÖZÜLDÜ')).kind,'solved');assert.equal(prefix(tag('Wireshark')),null);assert.equal(prefix(tag('Rehber',{isPrimary:()=>true})),null);});
check('hidden restricted or unknown tag status excluded',()=>{for(const t of [tag('Rehber',{isHidden:()=>true}),tag('Rehber',{isRestricted:()=>true}),tag('Rehber',{isRestricted:()=>undefined}),tag('Rehber',{slug:()=>''}),{}])assert.equal(prefix(t),null);});
const forum={allowed:false,attribute(){return this.allowed;}};
const modLink=vm.runInNewContext(section('function moderationLink(user)','function homeHref()')+';moderationLink',{app:{forum},route:n=>n==='flags'?'/flags':null});
check('moderation shortcut requires signed-in actor and native flag permission',()=>{assert.equal(modLink({}),null);forum.allowed=true;assert.equal(modLink(null),null);assert.equal(modLink({}),'/flags');});
check('pending or unknown approval excluded from activity',()=>{assert.equal(activity({isApproved:()=>false},false),false);assert.equal(activity({isApproved:()=>undefined},false),false);assert.equal(activity({isApproved:()=>true},false),true);});
check('prefix navigation does not replace native search and category filtering',()=>{assert(J.includes('if(params.q||Object.keys(params.filter||{}).length)return;'));assert(J.includes("if(current==='tag'&&!active)return;"));});

const safeAccent=vm.runInNewContext(section('function safeAccent(value)','function memberRankLabel(value)')+';safeAccent');
const memberRankLabel=vm.runInNewContext(section('function memberRankLabel(value)','function topicPrefix(tag)')+';memberRankLabel');
check('untrusted rank colors limited to hex tokens',()=>{assert.equal(safeAccent('#00A3E0'),'#00A3E0');assert.equal(safeAccent('#abc'),'#abc');for(const v of ['url(https://example.invalid)','red; color: blue','var(--x)',null,'#1234567'])assert.equal(safeAccent(v),null);});
check('automatic rank text cannot impersonate staff or units',()=>{for(const name of ['Kurucu','Admin','Baş Yönetici','PARS RED TEAM','Moderatör'])assert.equal(memberRankLabel(name),false);assert(memberRankLabel('KIDEMLİ_KUZGUN'));assert(memberRankLabel('Başbuğ'));});
check('private pending hidden share action guarded at render and click',()=>{assert(J.includes("var shareable=H.publicActivity(d,hasRoute('byobuPrivate'),hasRoute('tag'))"));assert(J.includes("if(app.session===shareSession&&app.session.user===shareUser&&H.publicActivity(d,hasRoute('byobuPrivate'),hasRoute('tag'))&&!(post.isHidden&&post.isHidden()!==false)&&!(post.isApproved&&post.isApproved()!==true))shareLink"));});
const touches=vm.runInNewContext(section('function mutationTouches(record,selector)','function safeAccent(value)')+';mutationTouches');
const node=(match=false,child=false)=>({nodeType:1,matches:()=>match,querySelector:()=>child?{}:null,closest:()=>match?{}:null});
check('observer ignores unrelated DOM changes',()=>{assert.equal(touches({type:'childList',target:node(),addedNodes:[node()],removedNodes:[]},'.Composer'),false);assert.equal(touches({type:'attributes',target:node()},'.Composer'),false);});
check('observer detects inserted and removed relevant subtrees',()=>{assert(touches({type:'childList',target:node(),addedNodes:[node(false,true)]},'.Composer'));assert(touches({type:'childList',target:node(),removedNodes:[node(true)]},'.Composer'));assert(touches({type:'attributes',target:node(true)},'.Composer'));});
const policy=JSON.parse(read('docs/v7-progression-policy.json'));
check('progression proposal has seven ranks and unique awards',()=>{assert.equal(policy.status,'proposed_not_applied');assert.equal(policy.ranks.length,7);assert.equal(policy.medals.length,26);assert.equal(new Set(policy.medals.map(x=>x.name)).size,26);});
check('progression proposal cannot assign privileged groups',()=>{for(const rule of [...policy.ranks,...policy.medals]){assert.equal(rule.assign_group_id,null);assert.equal(rule.logic,'AND');for(const c of rule.conditions){assert(['member_days','post_count','discussion_count','likes_received','best_answers_received','polls_voted','polls_created'].includes(c.metric));assert.equal(c.operator,'>=');assert(Number.isSafeInteger(c.value)&&c.value>0);}}});
check('motion preference is local and has explicit control',()=>{assert(J.includes('H.toggleMotion=function()'));assert(J.includes("document.addEventListener('visibilitychange',motionVisibility)"));assert(C.includes('kz-motion-paused'));assert(C.includes('animation-iteration-count:2!important'));});

const derivatives=JSON.parse(read('assets/optimized/manifest.json'));
check('22 verified optimized assets preserve original inventory',()=>{assert.equal(derivatives.items.length,22);assert.equal(new Set(derivatives.items.map(x=>x.original)).size,22);assert(derivatives.originalsPreserved);for(const a of derivatives.items){assert.equal(a.derived,a.original.replace(/\.[^.]+$/,'.webp'));assert(a.width<=640&&a.height<=320);const b=readFileSync('assets/optimized/'+a.derived);assert.equal(b.length,a.bytes);assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,12).toString(),'WEBP');assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),a.gitSha);assert.equal(readFileSync('assets/'+a.original).length,a.originalBytes);assert(a.bytes<a.originalBytes);}});
check('static optimized graphics total stays below 500 KB',()=>assert(derivatives.items.reduce((n,x)=>n+x.bytes,0)<500000));
check('rank static source and reduced-motion native picture are pinned',()=>{const nodes=descendants(renderRank({groups:[group('PARS RED TEAM'),group('Yavuz')]},true));assert(nodes.some(v=>v.tag==='source'&&v.attrs.media==='(prefers-reduced-motion: reduce)'&&v.attrs.srcset.includes('/assets/optimized/units/pars-red-team.webp')));assert(nodes.some(v=>v.tag==='img.kz-rank-image'&&v.attrs.src.includes('/assets/optimized/ranks/member/yavuz.webp')));assert(nodes.some(v=>v.tag==='img.kz-rank-image'&&v.attrs.src.endsWith('/units/pars-red-team.gif')));assert(!J.includes("fetch(new URL('manifest.json',root)"));});

const publicTag=(extra={})=>({isRestricted:()=>false,isHidden:()=>false,parent:()=>false,...extra});
check('showcase excludes restricted or hidden tags and parents',()=>{for(const t of [null,{},publicTag({isRestricted:()=>true}),publicTag({isHidden:()=>true}),publicTag({parent:()=>publicTag({isRestricted:()=>true})}),publicTag({parent:()=>undefined}),publicTag({isChild:()=>true})])assert.equal(activity({tags:()=>[t]},false,true),false);});
check('showcase allows explicitly public tags and public children',()=>{assert.equal(activity({tags:()=>[publicTag(),publicTag({parent:()=>publicTag(),isChild:()=>true})]},false,true),true);assert.equal(activity({tags:()=>[]},false,true),true);});
check('missing tag data excluded when tag extension active',()=>{assert.equal(activity({},false,true),false);assert.equal(activity({tags:()=>false},false,true),false);assert.equal(activity({},false,false),true);});
check('owner approved rank thresholds preserved exactly',()=>{const expected=[['Çaylak',0,0,0,0],['Nefer',7,50,10,0],['Akıncı',30,250,50,2],['Yavuz',60,600,120,5],['Kıdemli Kuzgun',120,1250,250,12],['Serdar',240,2500,500,25],['Başbuğ',365,5000,1000,50]];const actual=policy.ranks.map(r=>[r.name,...['member_days','post_count','likes_received','best_answers_received'].map(m=>r.conditions.find(c=>c.metric===m)?.value||0)]);assert.deepEqual(actual,expected);});
check('native alphabetic sort choices available only when supported',()=>{assert(J.includes("['az','A–Z'")&&J.includes("['za','Z–A'"));assert(J.includes('Object.prototype.hasOwnProperty.call(sortMap,x[0])'));});

const bootCode=section('var bootTimer=null,bootAttempts=0,bootQueued=false;','/* ---------- ortak yardimcilar');
function bootFixture(ready=false){
  const KZ={booted:false,registered:false,inited:false},calls={init:0,redraw:0,registered:0},timers=new Map();let serial=0;
  const app={initializers:{add(name,fn){calls.registered++;calls.callback=fn;}},search:{},discussions:{},composer:{},routes:{},store:{}};
  if(ready){app.forum={};app.session={user:null};}
  const m={redraw(){calls.redraw++;}},flarum={reg:{get(){return {extend(){}};}}};
  const ctx={KZ,app,m,flarum,window:{app,m,flarum},document:{body:{}},R:()=>({extend(){}}),safe:(_,fn)=>fn(),init:()=>{calls.init++;KZ.inited=true;},setTimeout:fn=>{timers.set(++serial,fn);return serial;},clearTimeout:id=>timers.delete(id)};
  const boot=vm.runInNewContext(bootCode+';({register,scheduleBoot,attempts:()=>bootAttempts})',ctx);
  return {KZ,calls,timers,app,boot,tick:async()=>{await Promise.resolve();await Promise.resolve();},timer:async()=>{const [id,fn]=timers.entries().next().value;timers.delete(id);fn();await Promise.resolve();await Promise.resolve();}};
}
const early=bootFixture();
early.boot.register();early.calls.callback();await early.tick();
check('startup waits for hydrated forum and session',()=>{assert.equal(early.calls.init,0);assert.equal(early.timers.size,1);});
early.app.forum={};early.app.session={user:null};await early.timer();
check('early startup eventually initializes exactly once',()=>{assert.equal(early.calls.init,1);assert.equal(early.calls.redraw,1);assert.equal(early.timers.size,0);});
early.boot.register();early.boot.scheduleBoot();await early.tick();
check('repeated boot calls cannot install duplicate features',()=>{assert.equal(early.calls.init,1);assert.equal(early.calls.registered,1);});
const late=bootFixture(true);late.boot.register();await late.tick();
check('already hydrated startup works without initializer registration',()=>{assert.equal(late.calls.init,1);assert.equal(late.calls.registered,0);});
const missing=bootFixture();missing.boot.register();await missing.tick();for(let i=0;i<100;i++)await missing.timer();
check('unavailable forum has bounded retry and no partial theme init',()=>{assert.equal(missing.calls.init,0);assert.equal(missing.boot.attempts(),100);assert.equal(missing.timers.size,0);});
const fallback=vm.runInNewContext(section('function activityFallback(tab)','function makeActivityComponent()')+';activityFallback',{route:(n,p)=>n==='index'?'/all?sort='+p.sort:null});
check('empty privacy-safe showcase links only to native forum list',()=>{assert.equal(fallback({key:'posts'}),'/all?sort=latest');assert.equal(fallback({key:'topics'}),'/all?sort=newest');assert.equal(fallback({key:'popular'}),'/all?sort=top');assert.equal(fallback({key:'invalid'}),null);});

let clock=100000,networkRequests=0,nextFailure=null;
const connection={onLine:false};
const network=vm.runInNewContext(section('var ACT_TTL =','function makeActivityComponent()')+';({loadActivity,tab:ACT_TABS[0],cache:()=>actCache,inflight:()=>actInflight})',{
 app:{session:{user:null},store:{find(){networkRequests++;if(nextFailure)throw nextFailure;return Promise.resolve([{id:()=> 'public',lastPostedAt:()=>1}]);}}},
 navigator:connection,Date:{now:()=>clock},KZ:{},H:{publicActivity:()=>true},hasRoute:()=>false,m:{redraw(){}}
});
const offline=await network.loadActivity(network.tab,true);
check('offline activity does not send a request or reuse stale rows',()=>{assert.equal(offline.error,'offline');assert.equal(offline.ids.length,0);assert.equal(networkRequests,0);});
connection.onLine=true;
const restored=await network.loadActivity(network.tab,true);
check('activity resumes after offline state clears',()=>{assert.equal(restored.ids.join(','),'public');assert.equal(networkRequests,1);});
nextFailure={status:429};
const limited=await network.loadActivity(network.tab,true);
check('synchronous API failure is handled and old rows removed',()=>{assert.equal(limited.error,429);assert.equal(limited.ids.length,0);assert.equal(Object.keys(network.inflight()).length,0);});
await network.loadActivity(network.tab,true);
check('rate limit retry blocked for 30 seconds',()=>{assert.equal(networkRequests,2);assert.equal(limited.retryAt,clock+30000);});
clock+=30000;nextFailure={status:403};const denied=await network.loadActivity(network.tab,true);
check('permission errors clear rows and enforce cooldown',()=>{assert.equal(denied.error,403);assert.equal(denied.ids.length,0);assert.equal(denied.retryAt,clock+5000);assert.equal(networkRequests,3);});
clock+=5000;nextFailure=null;await network.loadActivity(network.tab,true);
check('activity recovers after cooldown without request accumulation',()=>{assert.equal(networkRequests,4);assert.equal(Object.keys(network.inflight()).length,0);});
check('theme hook exceptions isolated and online listener disposed',()=>{assert(J.includes("safe('theme-hook',callback,this,Array.prototype.slice.call(arguments))"));assert(J.includes("window.removeEventListener('online',this.onNetworkReturn)"));});

const bounds=vm.runInNewContext(section('function cardBounds(rect, viewport, height)','function pruneTimes(map,now,ttl,limit)')+';cardBounds');
check('member card stays inside phone and shifted visual viewport',()=>{for(const v of [{left:0,top:0,width:320,height:250},{left:110,top:180,width:220,height:160},{left:0,top:0,width:1280,height:720}]){const b=bounds({left:v.left+v.width-5,top:v.top+v.height-30,bottom:v.top+v.height-4},v,400);assert(b.left>=v.left+8&&b.left+b.width<=v.left+v.width-8);assert(b.top>=v.top+8&&b.top+Math.min(400,b.maxHeight)<=v.top+v.height-8);}});
check('member card prefers above anchor when below would overflow',()=>{const b=bounds({left:40,top:300,bottom:340},{left:0,top:0,width:390,height:400},180);assert.equal(b.top,112);});
const prune=vm.runInNewContext(section('function pruneTimes(map,now,ttl,limit)','function mutationTouches(record,selector)')+';pruneTimes');
check('profile cache evicts expired and oldest entries',()=>{const map=Object.create(null);for(let i=0;i<300;i++)map['u'+i]=1000+i;map.old=0;map.invalid=NaN;prune(map,1400,1000,128);assert.equal(Object.keys(map).length,128);assert(!('old'in map)&&!('invalid'in map)&&!('u0'in map)&&'u299'in map);});
check('profile cache reset on actor change and request limit',()=>{assert(J.includes('card.generation++;card.fetched=Object.create(null);card.requests=Object.create(null);closeCard()'));assert(J.includes('Object.keys(card.requests).length>=6'));assert(J.includes('delete requestMap[userKey]'));assert(J.includes('card.user=null'));});
const savedSession={user:{id:()=> '1'}};
const observeSave=vm.runInNewContext(section('function observeNativeSave(original,ctx,args,onSaved)','function cardBounds(rect, viewport, height)')+';observeNativeSave',{app:{session:savedSession}});
let resolveSaved,saveCalls=0,refreshCalls=0;
const actualSave=new Promise(resolve=>{resolveSaved=resolve;});
const ctxPost={id:()=>null};
const returned=observeSave(function(data){assert.equal(this,ctxPost);assert.equal(data.content,'test');saveCalls++;return actualSave;},ctxPost,[{content:'test'}],()=>{refreshCalls++;});
check('native save called once with original context and promise identity',()=>{assert.equal(saveCalls,1);assert.equal(returned,actualSave);});
savedSession.user={id:()=> '2'};resolveSaved({});await actualSave;await new Promise(resolve=>setImmediate(resolve));
check('late save completion cannot refresh under another actor',()=>assert.equal(refreshCalls,0));
const valid=Promise.resolve({});const direct=observeSave(()=>valid,{id:()=> '3'},[{isLiked:true}],()=>{refreshCalls++;throw Error('fixture side effect');});await direct;await new Promise(resolve=>setImmediate(resolve));
check('optional refresh failure cannot reject successful native save',()=>{assert.equal(direct,valid);assert.equal(refreshCalls,1);});
const rejection=Promise.reject(Error('native failure'));const unchanged=observeSave(()=>rejection,ctxPost,[{}],()=>{refreshCalls++;});
await assert.rejects(unchanged,/native failure/);
check('native save failure preserved without refresh',()=>{assert.equal(unchanged,rejection);assert.equal(refreshCalls,1);});
check('keyboard profile links retain native behavior and search focus returns',()=>{assert(J.includes('e.defaultPrevented||e.detail===0'));assert(J.includes('searchTrigger.isConnected)searchTrigger.focus()'));assert(J.includes("'aria-expanded':label==='Ara'"));});
check('title advisory preserves existing accessibility descriptions and tag permission',()=>{assert(J.includes("input.getAttribute('aria-describedby')"));assert(J.includes('described.push(hint.id)'));assert(J.includes('tag.canAddToDiscussion()===true'));});

const ids=vm.runInNewContext(section('function safeProfileSegment(value)','function publicActivity(d,byobuEnabled,tagsEnabled)')+';({safeProfileSegment,safeRecordId})');
check('profile lookup rejects ambiguous and malformed path segments',()=>{for(const v of ['.','..','a/b','a\\b','%2e','a?b','a#b','a b','a\nb','\u0000','\u007f','\ud800','x'.repeat(161),null,{},12])assert.equal(ids.safeProfileSegment(v),null);for(const v of ['fatih','Türkçe','user-42','a.b','a_b'])assert.equal(ids.safeProfileSegment(v),encodeURIComponent(v));});
check('record identifiers accept only canonical positive decimal values',()=>{for(const v of [0,-1,NaN,Infinity,1.5,'01','1/2','1,2','1?x','__proto__','constructor',{},null,'9'.repeat(20)])assert.equal(ids.safeRecordId(v),null);assert.equal(ids.safeRecordId(1),'1');assert.equal(ids.safeRecordId('42'),'42');});
check('visibility rejects throwing models and unknown hidden/private flags',()=>{for(const d of [{isHidden:()=>undefined},{isPrivate:()=>undefined},{isHidden(){throw Error('fixture');}},{tags(){throw Error('fixture');}}])assert.equal(activity(d,false),false);});
check('profile lookup input boundary tested against deterministic malformed corpus',()=>{let seed=314159;const bad=['/','\\','%','?','#','\n','\t','\u0000',' '];for(let i=0;i<512;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const v='u'+seed.toString(36)+bad[seed%bad.length]+'test';assert.equal(ids.safeProfileSegment(v),null);}});
check('untrusted URL corpus cannot escape the forum origin',()=>{for(const v of ['//other.example.invalid','https://forum.example.invalid.other.example.invalid','https://forum.example.invalid@other.example.invalid','javascript:alert(1)','data:text/html,test','blob:https://forum.example.invalid/id','https://forum.example.invalid:444/','https://forum.example.invalid\\@other.example.invalid','\u0000https://forum.example.invalid/'])assert.equal(sameOriginURL(v,base,origin),null);});
check('sharing bound to same session and user and does not export title',()=>{assert(J.includes('app.session===shareSession&&app.session.user===shareUser'));assert(J.includes("shareLink(url, 'KUZGUN — gönderi')"));});
check('profile and post refresh use validated record identifiers',()=>{assert(J.includes("app.store.find('users',segment"));assert(J.includes('H.safeRecordId(user.id())'));assert(J.includes('H.safeRecordId(p.id())'));});
console.log(passed+' static and isolated regression checks passed. Not a penetration test.');
for(const p of ['dist/theme-v6.js','dist/theme-v6.css'])console.log(p+' sha384-'+createHash('sha384').update(readFileSync(p)).digest('base64'));
