from pathlib import Path
import re,json,os,sys,subprocess
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
R=Path(os.environ['KUZGUN_REPLAY']).resolve()
repo=Path(__file__).resolve().parents[2]
base='https://siberkuzgun.freeflarum.com'
origin='https://forum.test'
def get(f):
 s=(R/f).read_text().replace(base,origin).replace(base.replace('/','\\/'),origin.replace('/','\\/'))
 p=json.loads(re.search('id="flarum-json-payload".*?>(.*)</script>',s)[1])
 p['session']={'userId':None,'csrfToken':'offline'}
 p['resources']=[x for x in p['resources'] if x['type'] in ['forums','groups','tags']]
 a=p['resources'][0]['attributes']
 for k in list(a):
  if re.search('token|key|Html|widget.lastUserId',k,re.I):del a[k]
 a.update(title='KUZGUN',description='Türk Siber Teşkilatı',canStartDiscussion=True)
 doc=p['apiDocument']
 doc['included']=[x for x in doc.get('included',[]) if x['type']!='discussionview']
 for x in doc['included']+(doc['data'] if type(doc['data'])==list else [doc['data']])+p['resources']:
  t=x['type'];at=x['attributes']
  if t=='users':
   x['attributes']={'username':'Deniz','displayName':'Deniz','slug':'deniz','bio':'Açık kaynak, ağ teknolojileri ve dijital arşivler.','bioHtml':'Açık kaynak, ağ teknolojileri ve dijital arşivler.','canViewBio':True,'joinTime':'2025-04-18T09:00:00Z','commentCount':68,'discussionCount':4,'bestAnswerCount':2,'points':40,'followerCount':8,'followingCount':4,'preferences':{},'isEmailConfirmed':True,'canHaveVotingNotifications':True}
   x['relationships']={'groups':{'data':[]}}
  if t=='posts':
   at.update(contentHtml='<p>Topluluğumuza hoş geldiniz. Bu başlıkta teknik yazılarınızı paylaşırken izleyebileceğiniz adımları derledik.</p><blockquote><p>Örneklerinizi kişisel verilerden arındırın ve kaynaklarını belirtin.</p></blockquote><p>Komut çıktıları için kod bloğunu kullanabilirsiniz.</p><pre><code>print("Merhaba, KUZGUN!")</code></pre>',canLike=True)
  if t=='discussions':
   at.update(title='Topluluk rehberi ve ilk paylaşımınız',slug='1-rehber',canReply=True,canViewList=False,shareUrl=None)
   for k in list(x['relationships']):
    if 'view' in k.lower():del x['relationships'][k]
 return p
docs={f:get(f) for f in ['0','all','topic','t_teskilat-duyurulari']}
u=next(x for x in docs['topic']['apiDocument']['included'] if x['type']=='users')
def setup(p,mode='new',member=True):
 requests=[]; errors=[]
 folder=repo/'install/kuzgun-unified'
 def field(name):
  if mode=='old':return (repo/'install/v7-final'/name).read_text()
  if mode in ['new','forum.css','forum.js']:return (folder/name).read_text()
  return ''
 header,footer,css=map(field,['custom-header.html','custom-footer.html','custom-css.txt'])
 def handle(route):
  r=route.request;url=urlparse(r.url);path=url.path;filename=Path(path).name
  if r.resource_type=='document' and url.hostname=='forum.test':
   f='topic' if path.startswith('/d/') else 't_teskilat-duyurulari' if path.startswith('/t/') else 'all' if path.startswith('/all') else '0'
   data=json.loads(json.dumps(docs[f]))
   if f=='0' and path!='/':data['apiDocument']=None
   if member:
    data['session']['userId']=1;data['resources'].append(u)
   html=(R/'0').read_text().replace(base,origin)
   html=re.sub(r'<div id="kzHeaderWrap".*?(?=<div id="app")',lambda _:header,html,flags=re.S)
   html=re.sub(r'<div class="kz-footer-home-only".*?(?=<div id="modal")',lambda _:footer,html,flags=re.S)
   html=re.sub(r'<noscript.*?</noscript>|<script type="application/ld\+json">.*?</script>','',html,flags=re.S)
   html=re.sub(r'(id="flarum-json-payload".*?>).*?</script>',lambda m:m[1]+json.dumps(data)+'</script>',html)
   html=html.replace('</head>','<style>'+css+'</style></head>')
   if member:html=html.replace('guest-user','logged-in')
   return route.fulfill(content_type='text/html; charset=utf-8',body=html)
  if path.startswith('/assets/') and re.fullmatch(r'[A-Za-z0-9_-]+[.](?:js|css|woff2|webp|png)',filename) and (R/filename).is_file():
   return route.fulfill(path=R/filename)
  if '/assets/' in path and 'cdn.jsdelivr.net'==url.hostname:
   file=repo/'assets'/path.split('/assets/')[1]
   if file.resolve().is_relative_to(repo/'assets') and file.is_file():return route.fulfill(path=file)
  if filename in ('forum.css','forum.js') and '/dist/unified/' in path and url.hostname=='cdn.jsdelivr.net':
   body=(repo/'dist/unified'/filename).read_bytes()
   if mode==filename:body+=b' '
   return route.fulfill(content_type='text/css' if filename.endswith('css') else 'application/javascript',headers={'access-control-allow-origin':'*'},body=body)
  if mode=='old' and filename in ['theme-v6.js','theme-v6.css']:
   return route.fulfill(content_type='text/css' if filename.endswith('css') else 'application/javascript',headers={'access-control-allow-origin':'*'},body=subprocess.check_output(['git','show','e845780:dist/'+filename],cwd=repo))
  if path.startswith('/api/'):
   requests.append((r.method,path))
   d={'data':[]}
   if path.startswith('/api/calendar/activity'):d={'data':{'days':{},'activeDays':0,'max':0,'streak':{'current':0,'longest':0},'activity':{},'counts':{},'total':0}}
   if path=='/api/tags':d=docs['0']['apiDocument']
   if path=='/api/discussions':d=docs['all']['apiDocument']
   if path.startswith('/api/discussions/'):d=docs['topic']['apiDocument']
   if path.startswith('/api/users/'):d={'data':u}
   if path=='/api/posts':d={'included':[docs['topic']['apiDocument']['data'],u],'data':[x for x in docs['topic']['apiDocument']['included'] if x['type']=='posts']}
   return route.fulfill(json=d)
  # Includes third-party CAPTCHA, never contact its servers during replay.
  route.abort()
 p.route('**/*',handle)
 p.on('pageerror',lambda _:errors.append('pageerror'))
 p.on('console',lambda m:errors.append('console') if m.type=='error' else None)
 p.set_default_timeout(16000)
 return requests,errors

def snap(p,key):
 p.wait_for_timeout(550)
 p.screenshot(path=R/(key+'.jpg'))
