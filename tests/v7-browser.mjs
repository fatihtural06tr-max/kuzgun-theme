import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
const J=readFileSync('dist/theme-v6.js','utf8'), C=readFileSync('dist/theme-v6.css','utf8');
const a=J.indexOf('function wrapSource(ed,open,close)'),b=J.indexOf('  function route(name, params)',a);
assert(a>=0&&b>a);
const p=J.indexOf('function cardBounds(rect, viewport, height)'),q=J.indexOf('function pruneTimes(map,now,ttl,limit)',p);assert(p>=0&&q>p);const helper=J.slice(a,b)+'\n'+J.slice(p,q);
const dir=mkdtempSync(join(tmpdir(),'kuzgun-browser-'));
try {
 let markup='<div id="app" class="App"><section class="CommentPost"><div class="Post-main"><div class="Post-body"><pre><code>'+('0123456789'.repeat(30))+'</code></pre><p>Technical notes</p></div></div></section><div class="TagSelectionModal"><div class="Modal-body"><div class="TagsInput FormControl"><span class="TagsInput-selected"><span class="TagsInput-tag"><span class="TagLabel">Ağ güvenliği</span></span></span><input class="FormControl"></div></div></div><div class="TextEditor kz-v7-editor-layout"><div class="TextEditor-editorContainer"><textarea class="TextEditor-editor Composer-flexible"></textarea></div><ul class="TextEditor-controls"><li>Toolbar</li></ul></div></div>';
 markup += '<div id="fixture-profile" class="UserCard Hero UserHero"><div class="darkenBackground"><div class="container"><div class="UserCard-profile"><a href="#profile"><div class="UserCard-avatar"><span class="Avatar">K</span></div></a><div class="UserCard-content"><h1 class="UserCard-identity">UzunKullanıcıAdıKuzgunTeknikAraştırma</h1><section class="kz-profile-insignia"><h3>Rütbeler ve birimler</h3><div class="kz-rank-stage"><div class="kz-rank-stage-head"><strong>Akıncı</strong><span>Üyelik rütbesi 3 / 7</span></div><div class="kz-rank-stage-steps">'+('<span></span>'.repeat(7))+'</div></div></section><a class="kz-achievement-summary" href="#badges"><span class="kz-achievement-icon">M</span><span class="kz-achievement-text"><strong>Madalya ve başarımlar</strong><span>5 kazanılmış madalya</span></span></a></div></div><div class="UserCard-controls"><button class="Button">Ayarlar</button></div></div></div></div><div class="UserBadgesPage"><div class="UserBadgesPage-grid"><article class="BadgeCard" tabindex="0"><span class="BadgeCard-icon">M</span><div class="BadgeCard-content"><div class="BadgeCard-name">Teknik araştırma başarımı</div><div class="BadgeCard-description">Açıklama</div></div></article></div></div>';
 markup += '<nav class="kz-quick-filters" aria-label="Konu sıralaması"><button class="kz-quick-filter active" aria-pressed="true">Son mesajlar</button><button class="kz-quick-filter">Yeni konular</button><button class="kz-quick-filter">En çok yanıt</button><button class="kz-quick-filter">En eskiler</button></nav>';
 markup += '<section class="MessagesPage"><div class="DialogSection"><div class="DialogSection-header"><span class="Avatar">K</span><div class="DialogSection-header-info"><h2 class="DialogSection-header-info-title">UzunKullanıcıAdıKuzgunTeknikAraştırmaBirimi</h2></div><div class="DialogSection-header-actions" style="display:flex"><button class="Button">Geri</button><button class="Button">•••</button></div></div><div class="MessageStream"><div class="MessageStream-log"><p>Örnek konuşma</p></div></div></div></section><section class="ChatPage"><div class="ChatMessage-body"><div class="ChatMessage-content"><pre>'+('abcdefghij'.repeat(30))+'</pre></div></div><div class="ChatComposer"><div class="ChatComposer-shell"><textarea class="ChatComposer-input"></textarea><button class="ChatComposer-send" disabled>Gönder</button></div></div></section>';
 markup += '<section class="kz-prefix-panel"><h3 class="kz-prefix-title">Konu türleri</h3><div class="kz-prefix-links"><a class="kz-prefix-link active" href="#all">Tümü</a><a class="kz-prefix-link kz-prefix-guide" href="#guide">Rehber</a><a class="kz-prefix-link kz-prefix-question" href="#q">Soru-Cevap</a><a class="kz-prefix-link kz-prefix-solved" href="#solved">Çözüldü</a><a class="kz-prefix-link kz-prefix-resource" href="#resources">Kaynak Önerisi</a></div></section><article class="CommentPost Post--flagged"><div class="Post-flagged" style="display:flex"><div class="Post-flagged-flags">Onay bekleyen gönderi</div><div class="Post-flagged-actions" style="display:flex"><button class="Button">Onayla</button><button class="Button">İncele</button></div></div></article>';
 markup += '<div class="kz-rank-animation"><picture class="kz-rank-motion"><img class="kz-rank-image" alt="PARS"></picture><img class="kz-rank-poster" alt="PARS"><span class="kz-rank-static">PARS RED TEAM</span></div><div class="kg-v4"><span class="kg-v4-energy"></span></div>';
 markup += '<div class="kz-member-card" id="fixture-member-card" style="height:360px"><button>Kapat</button><div style="height:500px">Örnek üye kartı</div></div><div class="kz-v7-title-hint"><span>En az 15 karakter önerilir.</span><span class="kz-v7-title-count">10 / 120</span></div>';
 const assets=JSON.parse(readFileSync('assets/optimized/manifest.json','utf8')).items.map(x=>({width:x.width,height:x.height,path:x.derived,data:readFileSync('assets/optimized/'+x.derived).toString('base64')}));
 const preload='<div id="asset-preload" style="display:none">'+assets.map(a=>'<img src="data:image/webp;base64,'+a.data+'">').join('')+'</div>';
 const cssLiteral=JSON.stringify(C).replace(/</g,'\\u003c');
 const html='<!doctype html><html class="kz-v5 kz-obsidian"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; frame-src \'self\' about:; img-src data:"></head><body data-result="PENDING"><pre id="result"></pre>'+preload+'<script>'+helper+'\n'+
 'const CSS='+cssLiteral+';const MARKUP='+JSON.stringify(markup)+';const ASSETS='+JSON.stringify(assets.map(({data,...rest})=>rest))+';\n'+
 '('+function(){
   const result=document.getElementById('result');
   let count=0;
   const check=(name,ok)=>{if(!ok)throw Error(name);count++;result.textContent+='PASS '+name+'\n';};
   async function run(){
     const field=document.createElement('textarea');document.body.append(field);
     let edits=0;
     // Real browser textarea; adapter matches the documented Flarum 2 API (no getValue method).
     const ed={el:field,getSelectionRange:()=>[field.selectionStart,field.selectionEnd],insertBetween:(s,e,v)=>{edits++;field.setRangeText(v,s,e,'end');},setSelectionRange:(s,e)=>field.setSelectionRange(s,e)};
     field.value='abc DEF xyz';field.setSelectionRange(4,7);
     check('reply wrap returns success',wrapSource(ed,'[reply]','[/reply]')===true);
     check('reply preserves selected text',field.value==='abc [reply]DEF[/reply] xyz');
     check('selection restored',field.value.slice(field.selectionStart,field.selectionEnd)==='DEF');
     field.value='abc';field.setSelectionRange(1,1);
     check('collapsed like insertion',wrapSource(ed,'[like]','[/like]')&&field.value==='a[like][/like]bc'&&field.selectionStart===7&&field.selectionEnd===7);
     field.value='Türkçe 🚀';field.setSelectionRange(7,9);
     check('Unicode selection',wrapSource(ed,'[u]','[/u]')&&field.value==='Türkçe [u]🚀[/u]');
     field.disabled=true;const previous=field.value,n=edits;
     check('disabled editor unchanged',!wrapSource(ed,'[reply]','[/reply]')&&edits===n&&field.value===previous);
     field.disabled=false;field.readOnly=true;
     check('readonly editor unchanged',!wrapSource(ed,'[like]','[/like]')&&edits===n);
     field.readOnly=false;field.remove();
     check('detached editor unchanged',!wrapSource(ed,'[u]','[/u]')&&edits===n);
     const imgs=[...document.querySelectorAll('#asset-preload img')];
     for(const [i,asset] of ASSETS.entries()){const im=imgs[i],cv=document.createElement('canvas');cv.width=asset.width;cv.height=asset.height;const ctx=cv.getContext('2d');ctx.drawImage(im,0,0);const pixels=ctx.getImageData(0,0,cv.width,cv.height).data;let visible=false;for(let j=3;j<pixels.length;j+=4){if(pixels[j]>0){visible=true;break;}}check('optimized image decoded '+asset.path,im.naturalWidth===asset.width&&im.naturalHeight===asset.height&&visible);}
     document.querySelector('#asset-preload').remove();
     for(const width of [320,390,768,1280]){
       const iframe=document.createElement('iframe');iframe.style.cssText='width:'+width+'px;height:550px;border:0;display:block';
       const loaded=new Promise(resolve=>iframe.onload=resolve);
       iframe.srcdoc='<!doctype html><html class="kz-v5 kz-obsidian"><head><meta charset="utf-8"><style>html,body{margin:0}*{box-sizing:border-box}#app{width:100%;padding:8px}.Post-main,.Post-body{width:100%} .TextEditor-controls{margin:0;padding:0;list-style:none}'+CSS+'</style></head><body>'+MARKUP+'</body></html>';
       document.body.append(iframe);await loaded;
       const d=iframe.contentDocument, w=iframe.contentWindow;
       const pre=d.querySelector('pre'), post=d.querySelector('.Post-body'), toolbar=d.querySelector('.TextEditor-controls'), editor=d.querySelector('.TextEditor-editorContainer');
       check(width+'px code block bounded',pre.getBoundingClientRect().right<=post.getBoundingClientRect().right+1);
       check(width+'px long code horizontally scrollable',pre.scrollWidth>pre.clientWidth&&['auto','scroll'].includes(w.getComputedStyle(pre).overflowX));
       check(width+'px toolbar is before text area',toolbar.getBoundingClientRect().bottom<=editor.getBoundingClientRect().top+1);
       const tags=d.querySelector('.TagsInput'),input=tags.querySelector('input');
       check(width+'px tag input stays inside picker',input.getBoundingClientRect().right<=tags.getBoundingClientRect().right+1);
       const profile=d.querySelector('#fixture-profile'),content=d.querySelector('.UserCard-content'),avatar=d.querySelector('.UserCard-profile>a'),summary=d.querySelector('.kz-achievement-summary');
       check(width+'px native profile root styled',w.getComputedStyle(profile).borderTopStyle==='solid'&&parseFloat(w.getComputedStyle(profile).borderTopWidth)>=1);
       check(width+'px native avatar and content separate',avatar.getBoundingClientRect().right<=content.getBoundingClientRect().left+1);
       check(width+'px achievement summary inside profile',summary.getBoundingClientRect().right<=profile.getBoundingClientRect().right+1);
       const stage=d.querySelector('.kz-rank-stage-steps');
       check(width+'px rank stages fit',stage.children.length===7&&stage.lastElementChild.getBoundingClientRect().right<=stage.getBoundingClientRect().right+1);
       const badge=d.querySelector('.BadgeCard'),grid=d.querySelector('.UserBadgesPage-grid');
       check(width+'px badge card fits collection',badge.getBoundingClientRect().right<=grid.getBoundingClientRect().right+1);
       const filters=d.querySelector('.kz-quick-filters'),chips=[...filters.querySelectorAll('button')];
       check(width+'px sorting controls fit',chips.every(chip=>chip.getBoundingClientRect().right<=filters.getBoundingClientRect().right+1&&chip.getBoundingClientRect().left>=filters.getBoundingClientRect().left-1));
       check(width+'px sorting buttons have minimum touch area',chips.every(chip=>chip.getBoundingClientRect().height>=(width<768?40:37)));
       const dialog=d.querySelector('.DialogSection'),header=dialog.querySelector('.DialogSection-header'),actions=header.querySelector('.DialogSection-header-actions');
       check(width+'px message header inside dialog',header.getBoundingClientRect().right<=dialog.getBoundingClientRect().right+1&&actions.getBoundingClientRect().right<=header.getBoundingClientRect().right+1);
       const stream=dialog.querySelector('.MessageStream');
       check(width+'px message stream inside dialog',stream.getBoundingClientRect().right<=dialog.getBoundingClientRect().right+1);
       const chat=d.querySelector('.ChatMessage-content'),chatCode=chat.querySelector('pre');
       check(width+'px chat long code contained and scrollable',chatCode.getBoundingClientRect().right<=chat.getBoundingClientRect().right+1&&chatCode.scrollWidth>chatCode.clientWidth&&w.getComputedStyle(chatCode).overflowX==='auto');
       const send=d.querySelector('.ChatComposer-send');
       check(width+'px disabled chat send remains disabled',send.disabled&&w.getComputedStyle(send).cursor==='not-allowed');
       const prefixes=d.querySelector('.kz-prefix-panel'),prefixLinks=[...prefixes.querySelectorAll('a')];
       check(width+'px prefix links stay in panel',prefixLinks.every(a=>a.getBoundingClientRect().right<=prefixes.getBoundingClientRect().right+1&&a.getBoundingClientRect().height>=(width<768?40:34)));
       const flagged=d.querySelector('.Post-flagged'),flagActions=flagged.querySelector('.Post-flagged-actions');
       check(width+'px moderation buttons remain visible and contained',flagActions.getBoundingClientRect().right<=flagged.getBoundingClientRect().right+1&&[...flagActions.querySelectorAll('button')].every(b=>b.getBoundingClientRect().height>=(width<768?40:36)));
       const rankMotion=d.querySelector('.kz-rank-motion'),poster=d.querySelector('.kz-rank-poster'),fallback=d.querySelector('.kz-rank-static');
       check(width+'px animated rank defaults to artwork',w.getComputedStyle(rankMotion).display!=='none'&&w.getComputedStyle(poster).display==='none');
       d.documentElement.classList.add('kz-motion-paused');
       check(width+'px manual pause displays static poster',w.getComputedStyle(rankMotion).display==='none'&&w.getComputedStyle(poster).display!=='none');
       check(width+'px banner motion paused',w.getComputedStyle(d.querySelector('.kg-v4-energy')).animationPlayState==='paused');
       poster.hidden=true;
       check(width+'px failed poster has readable rank fallback',w.getComputedStyle(fallback).display!=='none');
       const pop=d.querySelector('#fixture-member-card'),vp={left:0,top:0,width:d.documentElement.clientWidth,height:260};
       const b=cardBounds({left:vp.width-20,top:225,bottom:245},vp,360);
       Object.assign(pop.style,{left:b.left+'px',top:b.top+'px',width:b.width+'px',maxHeight:b.maxHeight+'px',animation:'none'});
       const br=pop.getBoundingClientRect();
       check(width+'px member card fits reduced visual viewport ('+[br.left,br.top,br.right,br.bottom,vp.width].join(',')+')',br.left>=7&&br.right<=vp.width-7&&br.top>=7&&br.bottom<=253);
       check(width+'px member card scrolls with long content',pop.scrollHeight>pop.clientHeight&&w.getComputedStyle(pop).overflowY==='auto');
       iframe.remove();
     }
     result.textContent+=count+' browser fixture checks passed.';
     document.body.dataset.result='PASS';
   }
   window.addEventListener('load',()=>run().catch(e=>{result.textContent+='FAIL '+e.message;document.body.dataset.result='FAIL';}),{once:true});
 }.toString()+')();</script></body></html>';
 const file=join(dir,'test.html');writeFileSync(file,html);
 const chrome=process.env.CHROME_BIN||'google-chrome';
 const run=spawnSync(chrome,['--headless','--disable-gpu','--disable-background-networking','--no-first-run','--no-default-browser-check','--user-data-dir='+join(dir,'profile'),'--virtual-time-budget=20000','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:60000,maxBuffer:12*1024*1024});
 if(run.error)throw run.error;
 if(run.status!==0)throw Error('Browser failed to start or finish: '+String(run.stderr).slice(-1500));
 const report=run.stdout.match(/<pre id="result">([\s\S]*?)<\/pre>/)?.[1]||'No result';
 console.log(report);
 assert(run.stdout.includes('data-result="PASS"'),'Browser fixture failed or timed out');
}finally{rmSync(dir,{recursive:true,force:true});}
