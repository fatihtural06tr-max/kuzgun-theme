/* KUZGUN 6 editor: source-mode BBCode, real rich commands only when available. */
(function(){
'use strict';
var KZ=window.KUZGUN_V5;if(!KZ||!KZ.add||KZ.mod_editor6)return;KZ.mod_editor6=true;
KZ.add([function editor(){
var H=KZ.h,C=H.C,TE=H.R('common/components/TextEditor'),Basic=H.R('common/utils/BasicEditorDriver');
if(!TE||!C.Dropdown||!Basic)return;
var palette=[['Beyaz','#E6EDF4'],['Mavi','#64C7EF'],['Kırmızı','#FF7777'],['Yeşil','#73D6A0'],['Sarı','#F2D47A'],['Mor','#C8A8FF']];
function driver(te){return te.attrs&&te.attrs.composer&&te.attrs.composer.editor;}
function runSource(te,open,close){
var ed=driver(te);if(!(ed instanceof Basic)||!ed.getSelectionRange||!ed.insertAt)return;
var r=ed.getSelectionRange();if(!r||r.length!==2||!r.every(Number.isFinite))return;
var s=Math.min(r[0],r[1]),e=Math.max(r[0],r[1]);
ed.insertAt(e,close,false);ed.insertAt(s,open,false);
if(typeof ed.setSelectionRange==='function')ed.setSelectionRange(s+open.length,e+open.length);
else ed.moveCursorTo(e+open.length);
ed.focus();
}
function runRich(te,name){var ed=driver(te),tt=te.tiptapEditor||(ed&&ed.editor);if(!tt||!tt.commands||typeof tt.commands[name]!=='function'||typeof tt.chain!=='function')return;
var chain=tt.chain().focus();if(typeof chain[name]==='function')chain[name]().run();
}
H.E(TE.prototype,'toolbarItems',function(items){
var te=this,ed=driver(te);if(!ed||items.has('kzEditor6'))return;
var source=ed instanceof Basic,list=[];
function b(label,ic,fn){return m(C.Button,{className:'Button Button--link kz-format-action',type:'button',icon:ic,onclick:function(e){e.preventDefault();H.safe('editor6',fn);}},label);}
if(source){
list.push(m('span.kz-format-note','BBCode • kaynak metin'));
[['Altı çizili','fas fa-underline','[u]','[/u]'],['Sola hizala','fas fa-align-left','[left]','[/left]'],['Ortala','fas fa-align-center','[center]','[/center]'],['Sağa hizala','fas fa-align-right','[right]','[/right]'],['Üst simge','fas fa-superscript','[sup]','[/sup]'],['Alt simge','fas fa-subscript','[sub]','[/sub]']].forEach(function(x){list.push(b(x[0],x[1],function(){runSource(te,x[2],x[3]);}));});
palette.forEach(function(x){list.push(b('Renk: '+x[0],'fas fa-palette',function(){runSource(te,'[color='+x[1]+']','[/color]');}));});
[12,16,20,24].forEach(function(n){list.push(b('Boyut: '+n,'fas fa-text-height',function(){runSource(te,'[size='+n+']','[/size]');}));});
['Arial','Georgia','Verdana','Courier New'].forEach(function(n){list.push(b('Yazı tipi: '+n,'fas fa-font',function(){runSource(te,'[font='+n+']','[/font]');}));});
}else{
var tt=te.tiptapEditor||(ed&&ed.editor);
if(!tt||!tt.commands)return;
[['Geri al','fas fa-undo','undo'],['Yinele','fas fa-redo','redo'],['Altı çizili','fas fa-underline','toggleUnderline']].forEach(function(x){if(typeof tt.commands[x[2]]==='function')list.push(b(x[0],x[1],function(){runRich(te,x[2]);}));});
}
if(!list.length)return;
items.add('kzEditor6',m(C.Dropdown,{className:'kz-format-dropdown',buttonClassName:'Button Button--icon Button--link',menuClassName:'kz-format-menu',icon:'fas fa-palette',accessibleToggleLabel:'Gelişmiş biçimlendirme'},list),-20);
});
}]);
})();
