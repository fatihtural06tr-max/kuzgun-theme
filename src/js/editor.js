/* KUZGUN 6 editor: source-mode BBCode, real rich commands only when available. */
(function(){
'use strict';
var KZ=window.KUZGUN_V5;if(!KZ||!KZ.add||KZ.mod_editor6)return;KZ.mod_editor6=true;
KZ.add([function editor(){
var H=KZ.h,C=H.C,TE=H.R('common/components/TextEditor'),Basic=H.R('common/utils/BasicEditorDriver');
if(!TE||!C.Dropdown||typeof Basic!=='function')return;
var palette=[['Beyaz','#E6EDF4'],['Mavi','#64C7EF'],['Kırmızı','#FF7777'],['Yeşil','#73D6A0'],['Sarı','#F2D47A'],['Mor','#C8A8FF']];
function driver(te){return te.attrs&&te.attrs.composer&&te.attrs.composer.editor;}
function runSource(te,open,close){
var ed=driver(te);if(!(ed instanceof Basic)||!ed.getSelectionRange||!ed.insertAt)return;
var r=ed.getSelectionRange();if(!r||r.length!==2||!r.every(Number.isFinite))return;
var s=Math.min(r[0],r[1]),e=Math.max(r[0],r[1]);
if(typeof ed.insertBetween==='function'&&typeof ed.getValue==='function'){var value=ed.getValue();if(typeof value!=='string')return;ed.insertBetween(s,e,open+value.slice(s,e)+close,false);}else{ed.insertAt(e,close,false);ed.insertAt(s,open,false);}
if(typeof ed.setSelectionRange==='function')ed.setSelectionRange(s+open.length,e+open.length);
else if(typeof ed.moveCursorTo==='function')ed.moveCursorTo(e+open.length);
if(typeof ed.focus==='function')ed.focus();
}
function runRichEditor(tt,name,arg){if(!tt||!tt.commands||typeof tt.commands[name]!=='function'||typeof tt.chain!=='function')return;
var chain=tt.chain().focus();if(typeof chain[name]==='function')chain[name](...(arg===undefined?[]:[arg])).run();
}
function runRich(te,name,arg){var ed=driver(te);runRichEditor(te.tiptapEditor||(ed&&ed.editor),name,arg);}
/* Rich Text publicly documents this extension point. The module may be lazy loaded. */
var attachedRichMenu=null;
function attachRichMenu(){
 var ns=window.fof&&window.fof.richText;
 var Menu=ns&&ns.components&&ns.components.TiptapMenu;
 if(!Menu||!Menu.prototype||typeof Menu.prototype.items!=='function')return false;
 if(attachedRichMenu===Menu)return true;
 H.E(Menu.prototype,'items',function(items){
  var tt=this.attrs&&this.attrs.editor;
  if(!tt||!tt.commands||items.has('kzRichTools'))return;
  var entries=[];
  function tool(label,ic,cmd,arg){
   if(typeof tt.commands[cmd]!=='function')return;
   entries.push(m(C.Button,{className:'Button Button--link kz-format-action',icon:ic,type:'button',onclick:function(e){e.preventDefault();H.safe('rich editor',function(){runRichEditor(tt,cmd,arg);});}},label));
  }
  tool('Geri al','fas fa-undo','undo');
  tool('Yinele','fas fa-redo','redo');
  tool('Altı çizili','fas fa-underline','toggleUnderline');
  palette.forEach(function(x){tool('Renk: '+x[0],'fas fa-palette','setColor',x[1]);});
  [['Sola','left'],['Ortala','center'],['Sağa','right']].forEach(function(x){tool(x[0],'fas fa-align-'+x[1],'setTextAlign',x[1]);});
  [12,16,20,24].forEach(function(n){tool('Boyut: '+n,'fas fa-text-height','setFontSize',n+'px');});
  ['Arial','Georgia','Verdana'].forEach(function(n){tool(n,'fas fa-font','setFontFamily',n);});
  entries.push(m('span.kz-format-note','Eksik biçimler için kaynak metin modunu kullan.'));
  items.add('kzRichTools',m(C.Dropdown,{className:'kz-format-dropdown',buttonClassName:'Button Button--icon Button--link',menuClassName:'kz-format-menu',icon:'fas fa-palette',accessibleToggleLabel:'Gelişmiş biçimlendirme'},entries),-20);
 });
 attachedRichMenu=Menu;return true;
}
attachRichMenu();
H.E(TE.prototype,'toolbarItems',function(items){
var te=this,ed=driver(te);if(!ed||items.has('kzEditor6'))return;
var source=ed instanceof Basic,list=[];
if(!source&&attachRichMenu())return;
function b(label,ic,fn){return m(C.Button,{className:'Button Button--link kz-format-action',type:'button',icon:ic,onclick:function(e){e.preventDefault();H.safe('editor6',fn);}},label);}
if(source){
list.push(m('span.kz-format-note','BBCode • kaynak metin'));
[['Altı çizili','fas fa-underline','[u]','[/u]'],['Ortala','fas fa-align-center','[center]','[/center]']].forEach(function(x){list.push(b(x[0],x[1],function(){runSource(te,x[2],x[3]);}));});
palette.forEach(function(x){list.push(b('Renk: '+x[0],'fas fa-palette',function(){runSource(te,'[color='+x[1]+']','[/color]');}));});
[12,16,20,24].forEach(function(n){list.push(b('Boyut: '+n,'fas fa-text-height',function(){runSource(te,'[size='+n+']','[/size]');}));});

}else{
var tt=te.tiptapEditor||(ed&&ed.editor);
if(!tt||!tt.commands)return;
[['Geri al','fas fa-undo','undo'],['Yinele','fas fa-redo','redo'],['Altı çizili','fas fa-underline','toggleUnderline']].forEach(function(x){if(typeof tt.commands[x[2]]==='function')list.push(b(x[0],x[1],function(){runRich(te,x[2]);}));});
}
if(!source){
var t=te.tiptapEditor||(ed&&ed.editor);
if(t&&t.commands){
if(typeof t.commands.setColor==='function')palette.forEach(function(x){list.push(b('Renk: '+x[0],'fas fa-palette',function(){runRich(te,'setColor',x[1]);}));});
if(typeof t.commands.setTextAlign==='function')[['Sola','left'],['Ortala','center'],['Sağa','right']].forEach(function(x){list.push(b(x[0],'fas fa-align-'+x[1],function(){runRich(te,'setTextAlign',x[1]);}));});
if(typeof t.commands.setFontSize==='function')[12,16,20,24].forEach(function(n){list.push(b('Boyut: '+n,'fas fa-text-height',function(){runRich(te,'setFontSize',n+'px');}));});
if(typeof t.commands.setFontFamily==='function')['Arial','Georgia','Verdana'].forEach(function(n){list.push(b(n,'fas fa-font',function(){runRich(te,'setFontFamily',n);}));});
}
}
if(!list.length)return;
items.add('kzEditor6',m(C.Dropdown,{className:'kz-format-dropdown',buttonClassName:'Button Button--icon Button--link',menuClassName:'kz-format-menu',icon:'fas fa-palette',accessibleToggleLabel:'Gelişmiş biçimlendirme'},list),-20);
});
}]);
})();
