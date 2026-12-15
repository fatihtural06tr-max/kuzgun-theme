// Only the current visitor's forum list. Never a public feed or a second store.
const tabs = [
  ['Yeni Mesajlar','-lastPostedAt'], ['Yeni Konular','-createdAt'],
  ['Popüler','-commentCount'], ['Yanıtsız','commentCount']
];
function rows(doc, index) {
  if (!Array.isArray(doc?.data)) throw Error('format');
  const related = new Map((Array.isArray(doc.included)?doc.included:[]).filter(r=>r && typeof r.type==='string' && typeof r.id==='string').map(r=>[r.type+'/'+r.id,r.attributes]));
  const seen=new Set();
  const list = [];
  for (const record of doc.data.slice(0,20)) {
    if(!record || typeof record!=='object')continue;
    const {attributes:a,id,type,relationships:rel} = record;
    if (type !== 'discussions' || typeof id!=='string' || !/^[1-9]\d{0,14}$/.test(id) || typeof a?.title !== 'string' ||
        a.isPrivate || a.isHidden || a.isApproved === false || a.hiddenAt || a.deletedAt) continue;
    if(seen.has(id))continue;
    seen.add(id);
    const count = a.commentCount;
    if (index===3 && count!==1) continue;
    const author = rel?.[index===1?'user':'lastPostedUser']?.data;
    const tag = rel?.tags?.data?.[0];
    const date = new Date(index===1 ? a.createdAt : a.lastPostedAt);
    const meta = [related.get('tags/'+tag?.id)?.name,related.get('users/'+author?.id)?.displayName,
      Number.isFinite(+date) ? date.toLocaleDateString('tr-TR',{day:'numeric',month:'short'}) : null,
      Number.isSafeInteger(count) && count>=1 ? (count-1)+'\u00a0yanıt' : null];
    list.push({id:String(id),title:a.title.slice(0,500),meta:meta.filter(v=>typeof v==='string').join(' · ')});
    if (list.length===5) break;
  }
  return list;
}
let nextRequest=0;
function activity() {
  let controller, wake, alive=true, index=0, status='', list=[], waiting=false;
  const actor=actorKey();
  function current() {
    return alive && actor===actorKey() && home();
  }
  function stop() {
    clearTimeout(wake);
    controller?.abort();
    controller=null;
    list=[];
    waiting=false;
  }
  async function load(i) {
    stop();
    index=i;
    if (!current()) return;
    if (Date.now()<nextRequest) {
      status='Yenileme için lütfen bekleyin.';
      wake=setTimeout(()=>{if(current()) load(i)},Math.min(300000,nextRequest-Date.now()+10));
      m.redraw();
      return;
    }
    if (!navigator.onLine) {status='Çevrimdışısınız.';m.redraw();return}
    nextRequest=Date.now()+1200;
    const call=controller=new AbortController();
    const timer=setTimeout(()=>call.abort(),8500);
    waiting=true;status='Yükleniyor…';m.redraw();
    try {
      const url=new URL(app.forum.attribute('apiUrl')+'/discussions',location.origin);
      if (url.origin!==location.origin || url.pathname!=='/api/discussions') throw Error('route');
      url.search=new URLSearchParams({sort:tabs[i][1],'page[limit]':i===3?'20':'8',include:'user,lastPostedUser,tags'});
      const response=await fetch(url,{credentials:'same-origin',redirect:'error',cache:'no-store',
        headers:{Accept:'application/vnd.api+json'},signal:call.signal});
      if (response.status===429) {
        const retry=response.headers.get('Retry-After');
        const delay=retry && /^\d+$/.test(retry) ? Number(retry)*1000 : Date.parse(retry)-Date.now();
        nextRequest=Date.now()+Math.min(3600000,Math.max(30000,Number.isFinite(delay)?delay:0));
      }
      if (!response.ok) throw Error('list');
      const doc=await response.json();
      if (controller!==call || !current()) return;
      list=rows(doc,i);
      status=list.length?'':'Bu görünümde konu bulunamadı.';
    } catch {
      if (controller===call && current()) status='Liste alınamadı. Forum akışından devam edebilirsiniz.';
    } finally {
      clearTimeout(timer);
      if (controller===call && current()) {waiting=false;controller=null;m.redraw()}
    }
  }
  function leave(){stop();status='Listeyi yenileyebilirsiniz.';m.redraw()}
  function restore(e){if(e.persisted && current())load(index)}
  return {
    oncreate(){window.addEventListener('pagehide',leave);window.addEventListener('offline',leave);window.addEventListener('pageshow',restore);load(0)},
    onremove(){alive=false;stop();window.removeEventListener('pagehide',leave);window.removeEventListener('offline',leave);window.removeEventListener('pageshow',restore)},
    view(){
      if (!current()) return null;
      return m('section.kz-feed',{'aria-label':'Son Aktiviteler'},[
        m('header',[m('h2','Son Aktiviteler'),m('button',{type:'button','aria-label':'Listeyi yenile',disabled:waiting,onclick:()=>load(index)},icon('sync-alt'))]),
        m('nav',{'aria-label':'Etkinlik sıralaması'},tabs.map(([label],i)=>m('button',{type:'button','aria-pressed':String(i===index),
          title:i===2?'En fazla yanıt alanlar':label,onclick:()=>load(i)},label))),
        m('div',{'aria-live':'polite','aria-busy':String(waiting)},status?m('p',[status,' ',!waiting && m(Link,{href:app.route('index')},'Tüm Konular')]):
          list.map(item=>m(Link,{className:'kz-row',href:app.route('discussion',{id:item.id})},[m('strong',item.title),m('span',item.meta)])))
      ]);
    }
  };
}
