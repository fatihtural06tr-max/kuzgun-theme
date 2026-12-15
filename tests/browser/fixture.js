m.route.prefix='';
class Categories {
  contentItems(){
    const children=[m(m.route.Link,{class:'category',href:'/d/7'},'Konu')];
    return {add(_k,v){children.unshift(v)},children};
  }
  view(){return m('div.CategoriesPage',this.contentItems().children)}
}
const paths={categories:'/',index:'/all',notifications:'/notifications',user:'/u/:username',discussion:'/d/:id'};
function route(name,params={}){return paths[name].replace(':id',params.id)+(params.sort?'?sort='+params.sort:'')}
route.user=u=>'/u/'+u.slug;
window.app={routes:Object.fromEntries(Object.entries(paths).map(([name,path])=>[name,{path}])),route,
  session:{user:{slug:'deniz'}},translator:{getLocale:()=>'tr',addTranslations(){}},
  forum:{attribute:k=>({apiUrl:location.origin+'/api',canViewForum:true})[k]}};
window.flarum={reg:{
  get(ns,id){
    if(id==='common/components/Link')return m.route.Link;
    if(id==='common/extend')return {extend(proto,name,callback){
      const old=proto[name];
      proto[name]=function(...args){const out=old.apply(this,args);callback.call(this,out,...args);return out};
    }};
  },
  onLoad(ns,id,fn){if(ns==='fof-categories' && id==='forum/components/CategoriesPage')fn(Categories)}
}};
document.querySelector('.Search-input').onclick=()=>{
 const input=document.createElement('input');
 input.id='search-test';document.body.append(input);
};
m.route(document.querySelector('#content'),'/',{'/':Categories,'/d/:id':{view:()=>m('div.thread','Konu açık')}});
