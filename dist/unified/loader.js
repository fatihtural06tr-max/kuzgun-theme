/* KUZGUN Unified Steel — single-tag installer, pinned staging build. */
(()=>{
'use strict';
const base="https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@c41da2c0678dd625093a1addea9b6d7004997ec6/dist/unified/";
const header="<div id=\"kz-brand\" class=\"kg-v4\" role=\"banner\">\n  <a href=\"/\" aria-label=\"KUZGUN Türk Siber Teşkilatı ana sayfası\">\n    <img width=\"76\" height=\"76\" alt=\"\" referrerpolicy=\"no-referrer\" src=\"https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@d827fd1b59e6a508db714a530bb9ce02d5370eff/assets/optimized/logos/emblem.webp\">\n    <span class=\"kz-wordmark\"><span><strong>KUZGUN</strong><small>TÜRK SİBER<br>TEŞKİLATI</small></span>\n      <span class=\"kz-lines\">\n        <span>Ya devlet başa, ya kuzgun leşe.</span>\n        <span>Bir avuç vatanseverin kurduğu teşkilat.</span>\n        <span>Ne şahsi menfaat ne de şöhret.</span>\n        <span>Türk milleti var olsun.</span>\n      </span>\n    </span>\n  </a>\n  <button type=\"button\" hidden aria-label=\"Hareketi duraklat\"></button>\n</div>\n";
const footer="<footer id=\"kz-end\" aria-label=\"KUZGUN altbilgi\">\n  <div class=\"kz-map\">\n    <a href=\"/\"><img loading=\"lazy\" width=\"240\" height=\"80\" alt=\"KUZGUN Türk Siber Teşkilatı\" referrerpolicy=\"no-referrer\" src=\"https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@d827fd1b59e6a508db714a530bb9ce02d5370eff/assets/optimized/logos/banner.webp\"></a>\n    <section><h3>Forum</h3><a href=\"/\">Ana Sayfa</a><a href=\"/tags\">Kategoriler</a><a href=\"/all\">Tüm Konular</a></section>\n    <section><h3>Hızlı erişim</h3><a href=\"/all?sort=latest\">Yeni Mesajlar</a><a href=\"/all?sort=newest\">Yeni Konular</a><a href=\"#kz-brand\">Yukarı Dön ↑</a></section>\n    <section><h3>Sosyal medya</h3><a href=\"https://www.instagram.com/siberkuzgun/\" target=\"_blank\" rel=\"noopener noreferrer\">Instagram</a></section>\n  </div>\n  <p>5651 sayılı Kanun'un 4. maddesi uyarınca üyeler yayımladıkları içeriklerden sorumludur. Yönetimin kanuni yükümlülükleri saklıdır.</p>\n  <p>© 2026 KUZGUN | Tüm hakları saklıdır. <em>Türk milleti var olsun.</em></p>\n</footer>\n<div id=\"kz-mobile\"></div>\n";
function start(){
  if(document.getElementById('kz-steel-loader') || ['kz-brand','kz-end','kz-mobile'].some(id=>document.getElementById(id))) return;
  const app=document.querySelector('body > #app');
  if(!app){console.warn('KUZGUN: #app bulunamadı.');return;}
  const style=document.createElement('link');
  style.id='kz-steel-loader';
  style.rel='stylesheet';
  style.href=base+'forum.css';
  style.crossOrigin='anonymous';
  style.referrerPolicy='no-referrer';
  style.addEventListener('load',()=>{
    const nodes=[];
    const insert=(html,before)=>{
      const parsed=new DOMParser().parseFromString(html,'text/html');
      for(const el of Array.from(parsed.body.children)){
        const node=document.importNode(el,true);
        document.body.insertBefore(node,before);
        nodes.push(node);
      }
    };
    insert(header,app);
    insert(footer,app.nextSibling);
    const script=document.createElement('script');
    script.src=base+'forum.js';
    script.crossOrigin='anonymous';
    script.referrerPolicy='no-referrer';
    script.addEventListener('error',()=>{
      for(const node of nodes)node.remove();
      style.remove();script.remove();
      console.warn('KUZGUN: tema JavaScript yüklenemedi.');
    },{once:true});
    document.body.appendChild(script);
  },{once:true});
  style.addEventListener('error',()=>{style.remove();console.warn('KUZGUN: tema CSS yüklenemedi.');},{once:true});
  document.head.appendChild(style);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
