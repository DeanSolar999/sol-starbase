import {v5} from './v5-theme.js'
import {applyScene,scene} from './achievement-theme.js'
import {mountDepth,refreshScene} from './depth.js'
import {skies,rules as R} from './config.js'
import {sample,derive,guideNames,numerals as num,quarter,stamp,day} from './model.js'
import {icon as I,badge,city} from './art.js'
const $=s=>document.querySelector(s),root=$('#root'),sheet=$('#sheet')
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const button=(action,txt,cls='')=>'<button class="'+cls+'" data-act="'+safe(action)+'">'+txt+'</button>'
const title=(l,r='')=>'<div class="row"><span>'+l+'</span><strong>'+r+'</strong></div>'
const bar=(n,g)=>'<div class="track"><i style="width:'+Math.min(100,n/Math.max(1,g)*100)+'%"></i></div>'
const img=w=>'<canvas class="sphere" data-city="'+w.city+'" data-sphere="'+w.index+'" aria-hidden="true"></canvas><img class="world" alt="" src="./art/'+w.index+'.webp">'+city(w)
const seal=w=>'<img class="seal" alt="" src="./art/'+w.key+'-seal.png">'
const art=w=>'./art/'+(w.key==='sat'?'sat-taupe':w.key)+'.jpg'
let profile,model,prefs,active,sharing=false,lastFocus,timeout,key,year
const notice=t=>{clearTimeout(timeout);const el=$('#toast');(sheet.open?sheet:document.body).append(el);el.textContent=t;timeout=setTimeout(()=>el.textContent='',3500)}
function resetToast(){const el=$('#toast');if(el)document.body.append(el)}
function use(p){
 freezeTour();tourMode=null;skyFrame=null;locked=-1;panorama=false;selectedName=""
 profile=p;model=derive(p);year=p.asOf.slice(0,4);key='sol-achievements-public-demo-v1'
 try{prefs=JSON.parse(localStorage.getItem(key))||{}}catch{prefs={}}
 prefs.plans??={};prefs.notes??=[]
 sharing=false;render()
}
function save(silent=false){
 try{localStorage.setItem(key,JSON.stringify(prefs));if(!silent)notice('已儲存於這台裝置')}catch{notice('無法寫入裝置，目前只保留到離開此頁。')}
}
function plan(){
 const t=prefs.plans[year]??profile.plan??{},start=t.date||year+'-'+String(t.start||1).padStart(2,'0')+'-01'
 return {...t,n:model.hits.filter(e=>e.date>=start&&e.date.slice(0,4)===year).length}
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const smallScreen=matchMedia('(max-width:760px)')
let locked=-1,panorama=false,previousScene=null,expanded=false,selectedName=''
let tourMode=null,tourTimer=null,tourStep=0,due=0,remaining=4200,skyFrame=null
let alignRequest=0
const gridMode=()=>sharing?smallScreen.matches:(prefs.layout?prefs.layout==='columns':smallScreen.matches)
const currentHall=()=>model.worlds[locked]?.variants.find(v=>v.name===selectedName)||model.worlds[locked]
const tool=(act,text,icon,cls='',show=false)=>'<button type="button" class="'+cls+'" title="'+text+'" aria-label="'+text+'" data-act="'+act+'">'+I(icon)+(show?'<span>'+text+'</span>':'')+'</button>'
function align(){
 const stage=$('.stage')
 if(!stage)return
 const box=stage.getBoundingClientRect(),lines=stage.querySelectorAll('.rays line')
 const center=(locked>=0&&!sharing?$('.p'+locked):$('.crest')).getBoundingClientRect()
 stage.querySelectorAll('.planet').forEach((b,i)=>{
  const v=b.getBoundingClientRect(),l=lines[i]
  l.setAttribute('x1',center.x+center.width/2-box.x);l.setAttribute('y1',center.y+center.height/2-box.y)
  l.setAttribute('x2',v.x+v.width/2-box.x);l.setAttribute('y2',v.y+v.height/2-box.y)
 })
}
function trackMotion(){
 cancelAnimationFrame(alignRequest)
 const until=performance.now()+520
 const follow=()=>{align();if(performance.now()<until&&!reduced.matches&&!prefs.paused)alignRequest=requestAnimationFrame(follow)}
 follow()
}
function skyIndex(){
 const i=skies.findIndex(s=>s.plate===prefs.sky)
 return skyFrame??(i<0?null:i)
}
function updateSky(){
 const u=$('.universe')
 if(!u||!prefs)return
 const pin=sharing?-1:locked,theme=model.worlds[pin]?.key
 const next=scene(v5,{theme,focus:pin>=0,mobile:pin>=0?smallScreen.matches:gridMode(),manual:skyIndex(),base:new URL('./art/',document.baseURI).href})
 const changed=previousScene?.phase!==next.phase||!u.querySelector('.plate.lit')
 previousScene=applyScene(u,next,previousScene)
 u.dataset.locked=String(pin>=0)
 u.dataset.open=String(expanded)
 u.dataset.panorama=String(panorama&&!sharing)
 u.dataset.paused=String(!!prefs.paused||reduced.matches||sharing)
 u.style.setProperty('--signal',model.worlds[pin]?.tone||'#87cecf')
 root.classList.toggle('grid',gridMode()&&pin<0)
 if(changed){
  u.querySelectorAll('.plate').forEach((el,i)=>{
   if(i===next.phase)el.style.backgroundImage='url("'+next.background+'")'
   el.classList.toggle('lit',i===next.phase)
  })
  u.dispatchEvent(new Event('phasechange'))
 }
 const sky=$('.timeLabel')
 if(sky)sky.innerHTML=I(next.phase<3?'sun':'moon')+'<span>'+(skyFrame!==null?'巡覽 · ':'')+next.name+'</span>'+I('down')
 const select=$('.tod select')
 if(select)select.value=prefs.sky||'auto'
 const caption=$('.skyCaption')
 if(caption)caption.textContent=next.name+' · '+next.label
 u.querySelectorAll('.starNode').forEach((el,i)=>{
  const [x,y]=next.positions[i].point
  el.style.setProperty('--px',x+'%');el.style.setProperty('--py',y+'%')
  el.setAttribute('aria-pressed',String(i===pin))
  el.classList.toggle('lockedWorld',pin===i)
  el.tabIndex=panorama?-1:0
 })
 const core=$('.core');core.inert=pin>=0||panorama
 trackMotion()
}
function freezeTour(){
 if(tourTimer!==null){clearTimeout(tourTimer);tourTimer=null;remaining=Math.max(0,due-performance.now())}
}
function resumeTour(){
 if(!tourMode||prefs.paused||reduced.matches||document.hidden||sheet.open||tourTimer!==null)return
 due=performance.now()+remaining
 tourTimer=setTimeout(()=>{
  tourTimer=null;remaining=4200
  if(tourMode==='sky'){
   if(++tourStep>=skies.length){stopTour();return}
   skyFrame=tourStep;updateSky()
  }else if(tourMode==='venue')lockHall((locked+1)%model.worlds.length)
  resumeTour()
 },remaining)
}
function labelTour(){
 const b=$('.skyTour')
 if(!b)return
 const title=tourMode?'結束巡覽':'日夜巡覽'
 b.setAttribute('aria-label',title);b.title=title;b.setAttribute('aria-pressed',String(!!tourMode))
 b.innerHTML=I(tourMode?'close':'daytour')+'<span>'+title+'</span>'
}
function stopTour(){
 freezeTour();tourMode=null;skyFrame=null;remaining=4200;labelTour();updateSky()
}
function beginTour(mode){
 if(reduced.matches)return
 if(tourMode){stopTour();return}
 if(prefs.paused){prefs.paused=false;save(true);render()}
 tourMode=mode;tourStep=0;remaining=4200
 if(mode==='sky'){skyFrame=0;updateSky()}else{panorama=false;lockHall(0)}
 labelTour();resumeTour()
}
function chooseSky(value){
 if(tourMode)stopTour()
 prefs.sky=value;save(true);updateSky()
}
function observe(on){
 panorama=on
 const b=$('.skyWindow')
 b.innerHTML=I('scan')+'<span>'+(on?'返回星圖':'觀景')+'</span>'
 b.setAttribute('aria-label',on?'返回星圖':'觀景');b.setAttribute('aria-pressed',String(on));b.title=b.getAttribute('aria-label')
 $('.systems').inert=on;$('.sectorPanel').inert=on
 updateSky();$('.universe').dispatchEvent(new Event('phasechange'))
}
function lockHall(i,name=''){
 const old=locked
 locked=i;selectedName=name;expanded=false
 if(panorama)observe(false)
 if(i<0&&old>=0)root.querySelector('.p'+old)?.focus({preventScroll:true})
 updateSky()
 const panel=$('.sectorPanel'),w=currentHall()
 panel.hidden=!w
 if(!w){panel.replaceChildren();return}
 const variants=model.worlds[i].variants
 const current=R.venue[w.level],left=current?current-w.visits:0
 panel.innerHTML='<div class="panelCap"><button data-act="expand" class="expandSheet" aria-expanded="false">'+seal(w)+'<b>'+w.name+'</b>'+I('down')+'</button>'+
 tool('prevHall','星圖上一館','previous')+tool('nextHall','星圖下一館','next')+tool('release','解除鎖定','close')+'</div>'+
 '<div class="panelBody"><div class="worldPortrait '+(w.active?'contract':'')+'" style="--deity:url('+art(w)+')"><img class="hullSkin" src="./art/hull-'+w.key+'.png" alt=""><span>'+(w.active?w.guardian+' · '+(w.awake?w.domain:'守護中'):w.civilization)+'</span></div>'+
 (variants.length>1?'<div class="variantRow">'+variants.map(v=>button('variant:'+i+':'+v.name,v.name,v.name===w.name?'selected':'')).join('')+'</div>':'')+
 '<div class="hallProgress">'+title('Lv.'+w.level+'　'+w.visits+' 場',left?'差 '+left+' 場升級':w.title)+bar(w.visits,current||52)+
 title('累積季繳',w.seasons+' 季')+title('文明建設',R.facilities[w.city-1]||'尚未建設')+'</div>'+
 '<div class="panelLinks">'+button('openNear','星球近觀'+I('scope'))+button('details','單館成就'+I('next'))+'</div><div class="historyPanel"><h3>'+w.civilization+'</h3><p>'+w.title+'　'+w.visits+' / 52 場</p>'+bar(w.visits,52)+'<p>'+w.domain+'　'+(w.awake?'已覺醒':'累積 '+w.seasons+' / 12 季')+'</p>'+bar(w.seasons,12)+'<h3>最近出席</h3>'+logs(model.hits.filter(e=>e.name===w.name).slice(-3))+'</div></div>'
 trackMotion()
}
function near(step=0){
 if(tourMode)stopTour()
 const i=locked<0?Math.max(0,model.worlds.findIndex(w=>w.name===model.hits.at(-1)?.name)):(locked+step+8)%8
 if(locked!==i)lockHall(i)
 venue(i,currentHall().name)
}
function scenes(){
 open('星圖觀景','<p>依台灣時間切換天象，或選擇喜歡的景色。</p><div class="filters">'+
 [{plate:'auto',name:'自動'},...skies].map(s=>button('sky:'+s.plate,s.name,(prefs.sky||'auto')===s.plate?'on':'')).join('')+'</div>'+
 button('layout',gridMode()?'切換環形星圖':'切換雙欄星圖','btn')+button('autoLayout','依螢幕排列','btn')+button('observe',panorama?'返回星圖':'觀景','btn')+
 (!reduced.matches?button('tourStart',tourMode?'停止巡覽':'每 4.2 秒巡覽一館','btn'):'<p>已依裝置設定減少動態，請手動選擇場館。</p>')+
 '<h3>球館近觀</h3><div class="filters">'+model.worlds.map((w,i)=>button('gotoHall:'+i,w.name,'btn')).join('')+'</div>')
}
window.addEventListener('resize',updateSky)
window.addEventListener('pageshow',updateSky)
document.addEventListener('visibilitychange',()=>{if(document.hidden)freezeTour();else{updateSky();resumeTour()}})
setInterval(()=>{if(!document.hidden)updateSky()},60000)
document.addEventListener('keydown',e=>{
 if(sheet.open||sharing||e.key!=='Escape')return
 if(tourMode)stopTour()
 if(panorama)observe(false)
 else if(locked>=0)lockHall(-1)
})
root.addEventListener('change',e=>{if(e.target.matches('.tod select'))chooseSky(e.target.value)})
root.addEventListener('click',e=>{
 if(!sharing&&locked>=0&&!e.target.closest('button,select,.sectorPanel')&&e.target.closest('.systems')){
  if(tourMode)stopTour();lockHall(-1)
 }
})
function motionControl(){
 if(reduced.matches)return ''
 const paused=!!prefs.paused
 const text=paused?'繼續動態':'暫停動態'
 return '<button class="depthToggle" data-act="motion" aria-pressed="'+paused+'" aria-label="'+text+'" title="'+text+'"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><path d="'+(paused?'M6 4 20 12 6 20Z':'M5 4h5v16H5ZM14 4h5v16h-5Z')+'"/></svg></button>'
}
reduced.addEventListener('change',()=>{if(profile){if(reduced.matches)stopTour();render()}})
function mapControls(mode){
 const title='<div class="mapTitle"><h1><button data-act="scenes" aria-label="個人成就星圖設定">'+I('map')+'<span><span class="titleLong">個人成就</span>星圖</span>'+I('down')+'</button>'+'</h1><span class="mode">'+mode+'</span>'
 if(sharing)return '<div class="mapTools toolbar">'+title+'</div></div>'
 return '<div class="mapTools toolbar">'+title+tool('observe','觀景','scan','skyWindow',true)+'</div>'+
 '<div class="mapActions">'+tool('near','星球近觀','scope','nearby',true)+
 (reduced.matches?'':tool('skyTour','日夜巡覽','daytour','skyTour',true))+
 '<label class="tod"><span class="timeLabel"></span><select aria-label="切換天象"><option value="auto">自動 · 台灣時間</option>'+skies.map(s=>'<option value="'+s.plate+'">'+s.name+' · '+s.scene+'</option>').join('')+'</select></label>'+
 motionControl()+tool('guide','星圖說明','info')+'</div></div>'
}
function bridgeStats(stats,p){
 return '<div class="topBridge"><button class="sigil" data-act="top"><img class="rose" src="./art/rose.svg" alt=""><span>曜日星艦指揮部<small>STELLAR COMMAND</small></span></button>'+
 '<div class="resources stats">'+stats.map(([text,v,u],i)=>'<div>'+button(['log','days','pilot','voyage'][i],I(['book','map','user','star'][i])+'<span>'+text+'<b>'+v+'<em>'+u+'</em></b></span>')+'</div>').join('')+'</div>'+
 '<div class="viewTools">'+(sharing?button('exit','返回','account'):tool('guardian','守護神','star','deckChooser')+tool('share','分享星圖','share','deckChooser')+tool('account','示範說明','user','account',true))+'</div></div>'
}
function navigation(){
 const nav=[['map','map','星圖','STAR MAP'],['awards','cup','成就觀測','AWARDS'],['collection','book','榮譽收藏','ARCHIVE'],['plan','plan','年度航線','PLAN'],['credit','shield','信譽紀錄','TRUST']]
 return '<div class="sideRail" role="navigation" aria-label="主選單">'+nav.map(([a,i,n,en],j)=>'<button data-act="'+a+'" '+(!j?'aria-current="page"':'')+'>'+I(i)+'<span>'+n+'<small>'+en+'</small></span></button>').join('')+'<div class="railMark" aria-hidden="true"><i></i>曜<br>日<i></i></div></div>'
}
function render(){
 freezeTour()
 const m=model,p=profile,earned=m.awards.filter(a=>a.earned)
 active=m.active.find(w=>w.name===prefs.main)||m.active.find(w=>w.awake)||m.active[0]
 const equipped=earned.find(a=>a.title&&a.id===prefs.title)?.name||earned.find(a=>a.id.startsWith('h'))?.name||guideNames[m.pilot-1]||'星艦探索者'
 const featured=(prefs.pins??earned.slice(0,3).map(a=>a.id)).map(id=>earned.find(a=>a.id===id)).filter(Boolean)
 const stats=[['累計出席',m.n,'場'],['探索星系',m.explored,' / 6'],['有效引航',m.guide,'人次'],['七曜航程',m.rank?num[m.rank]+'星':'待啟航','']]
 const paths=m.worlds.map(w=>'<line class="'+(w.active?'lit':'')+'"/>').join('')
 const worlds=m.worlds.map((w,i)=>'<button data-act="world:'+i+'" data-index="'+i+'" class="planet starNode p'+i+(w.active?' lit':'')+(w.visits?'':' dim')+' level'+w.level+'" style="--tone:'+w.tone+';--orb:'+w.tone+';--primary:'+v5.venues[i].card.primary+';--accent:'+v5.venues[i].card.accent+'"><span class="orb">'+img(w)+'</span><span class="starLabel tag">'+seal(w)+'<span><b class="planetName">'+w.name+'</b><small>'+(w.visits?w.visits+' 場':'待探索')+(w.level?' · Lv.'+w.level:'')+'</small></span></span></button>').join('')
 const t=plan(),hero=active&&prefs.projection!==false
 const mode='示範星圖'
 root.className='cosmosApp palace'+(sharing?' share':'')
 root.innerHTML=bridgeStats(stats,p)+(sharing?'':navigation())+
 '<main class="wrap"><div id="ops" class="block"><section class="atlas galactic divine universe" aria-label="個人成就星圖"><div class="sectorMap">'+
 '<div class="skyScene" aria-hidden="true">'+skies.map((s,i)=>'<div class="plate sky'+i+'"></div>').join('')+'<canvas></canvas><div class="skyShade"></div></div>'+
 mapControls(mode)+'<div class="stage systems"><div class="orbit"></div><svg class="rays" aria-hidden="true">'+paths+'</svg>'+worlds+
 '<div class="core '+(hero?'live':'')+'">'+(hero?'<button class="holo" aria-label="選擇主守護神" data-act="guardian"><img src="'+art(active)+'" alt=""><span>'+active.guardian+' · '+(active.awake?active.domain:'守護中')+'</span></button>':'')+
 '<button data-act="identity" class="identity"><div class="crest">'+badge('flight')+'</div><b>'+safe(p.name)+'</b><span>'+equipped+'</span><div class="rankStars" aria-label="'+m.rank+' 星">'+Array(m.rank).fill(badge('star')).join('')+'</div><small>'+(m.home?'常駐'+m.home+'曜'+(m.share?' '+m.share+'%':''):'尚未啟航')+'</small></button></div></div>'+
 '<div class="skyCaption" aria-live="polite"></div></div><aside class="sectorPanel" aria-label="球館資料" hidden></aside></section></div>'+
 '<div class="deck" id="ach">'+(sharing?'':button('plan','<b>年度航線</b>'+bar(t.n,t.goal||Infinity)+'<span>'+t.n+(t.goal?' / '+t.goal:'')+' 場</span>'+I('next'),'annual'))+
 '<div class="shelf"><section class="panel pins"><h2>精選徽章</h2><div>'+featured.map(a=>button('badge:'+a.id,badge(a.id)+a.name)).join('')+(!sharing&&featured.length<3?button('awards',I('edit')+'選擇徽章'):'')+'</div></section>'+
 (!sharing||m.records.length?button('collection',badge('season')+'<div>季度榮譽<b>'+m.season+' / 6</b></div>'+I('next'),'panel summary')+button('collection',badge('archive')+'<div>永久圖鑑<b>'+m.combos.length+' / 63</b></div>'+I('next'),'panel summary'):'')+'</div>'+
 '<footer>'+mode+'　·　'+p.asOf.replaceAll('-',' / ')+(sharing?'':'　'+button('help','計算說明'))+'</footer></div></main>'
 updateSky();mountDepth(root,sheet,!!prefs.paused)
 if(!sharing){
  if(locked>=0){const keep=panorama;lockHall(locked,selectedName);panorama=keep}
  if(panorama)observe(true)
  labelTour();resumeTour()
 }
}
function open(name,html){
 freezeTour()
 if(!sheet.open)lastFocus=document.activeElement?.dataset.act
 const anchor=({awards:'awards',badge:'awards',collection:'collection',plan:'plan',edit:'plan',note:'plan',credit:'credit'})[lastFocus?.split(':')[0]]||'map'
 root.querySelectorAll('.sideRail button').forEach(button=>{if(button.dataset.act===anchor)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current')})
 resetToast();sheet.innerHTML='<div class="sheethead"><h2 id="heading">'+name+'</h2>'+button('close',I('close')+'<span class="sr">關閉</span>')+'</div><article>'+html+'</article>'
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0;sheet.querySelector('button').focus();refreshScene()
}
sheet.onclose=()=>{resetToast();resumeTour();root.querySelectorAll('.sideRail button').forEach(button=>{if(button.dataset.act==='map')button.setAttribute('aria-current','page');else button.removeAttribute('aria-current')});if(lastFocus)Array.from(root.querySelectorAll('button')).find(b=>b.dataset.act===lastFocus)?.focus({preventScroll:true})}
sheet.onclick=e=>{if(e.target===sheet&&e.clientX<sheet.getBoundingClientRect().left)sheet.close()}
function venue(i,name){
 const variants=model.worlds[i].variants,w=variants.find(x=>x.name===name)||model.worlds[i],next=R.venue[w.level]
 const text=w.awake?(w.active?'神域已展開':'已覺醒，等待續約'):('還差 '+Math.max(0,52-w.visits)+' 場、'+Math.max(0,12-w.seasons)+' 季')
 open(w.name+' · Lv.'+w.level,
 '<div class="nearNavigation">'+tool('prevNear','上一館','previous')+'<span>'+w.civilization+'</span>'+tool('nextNear','下一館','next')+'</div>'+
 (variants.length===1?'':'<div class="filters">'+variants.map(v=>button('world:'+i+':'+v.name,v.name,v.name===w.name?'on':'')).join('')+'</div>')+
 '<div tabindex="0" role="slider" aria-label="左右旋轉'+w.name+'星球" aria-valuemin="0" aria-valuemax="359" aria-valuenow="0" class="closeup '+(w.active?'lit':'')+'" style="--tone:'+w.tone+';--bg:url('+art(w)+')"><span class="orb">'+img(w)+'</span><span class="dragLabel">←　左右拖曳旋轉　→</span></div>'+
 title(w.title,w.visits+' 場')+bar(w.visits,next||52)+'<p>'+(next?'距 Lv.'+(w.level+1)+' 還差 '+(next-w.visits)+' 場':'已取得「'+w.title+'」')+'</p>'+
 title('累計季繳 '+w.seasons+' 季',w.active?'當季契約生效':'當季無契約')+
 '<div class="facilities">'+R.facilities.map((label,j)=>'<span class="'+(j<w.city?'built':'')+'">'+R.civilization[j]+' 季 · '+label+'</span>').join('')+'</div>'+
 title(seal(w)+w.guardian,w.domain)+'<p>'+text+'。同館 52 場且累積 12 季即可永久覺醒，當季有契約即可顯示投影。</p>'+
 (w.active?button('main:'+w.name,'設為主守護神','primary'):'')+
 '<h3>單館出席</h3>'+logs(model.hits.filter(a=>a.name===w.name)))
}
function logs(items){
 return items.length?items.slice().reverse().map(e=>title(e.date+'　'+safe(e.name),(e.own?'已報到 ':'')+(e.guide?'引航 '+e.guide+' 人':'')+(e.ownMiss?'未報到':'')+(e.guideMiss?' 代報未報到 '+e.guideMiss+' 人':''))).join(''):'<p>目前無紀錄</p>'
}
function awards(){
 const group=(label,fn)=>'<h3>'+label+'</h3>'+model.awards.filter(fn).map(a=>button('badge:'+a.id,badge(a.id)+'<div><b>'+a.name+'</b><small>'+a.rule+'</small>'+bar(a.amount,a.goal)+'</div><span>'+(a.earned?'已取得':a.amount+' / '+a.goal)+'<small style="color:'+hues[a.rarity]+'">'+a.rarity+'</small></span>','reward '+(a.earned?'earned':''))).join('')
 open('成就觀測','<p>點選成就查看解鎖條件，或挑選最多三枚精選徽章。</p>'+group('探索與習慣',a=>['explore','sync','streak'].includes(a.id))+group('七曜航程',a=>a.id[0]==='v')+group('引航者',a=>a.id[0]==='p')+group('球館傳奇',a=>a.id[0]==='h'))
}
function pins(){return prefs.pins??model.awards.filter(a=>a.earned).slice(0,3).map(a=>a.id)}
const hues={'普通':'#efb684','進階':'#bbdcff','稀有':'#67c8ff','史詩':'#d0a5ff','傳奇':'#ffd37e','神話':'#ff9467'}
// Pointer highlights track only the medal. Page scrolling and pause remain available.
sheet.addEventListener('pointermove',e=>{
 if(!e.target.closest('.honourStage')||prefs.paused||reduced.matches||e.pointerType==='touch')return
 const el=e.target.closest('.honourStage'),r=el.getBoundingClientRect()
 el.style.setProperty('--turn',((e.clientX-r.x)/r.width-.5)*22+'deg')
 el.style.setProperty('--pitch',(.5-(e.clientY-r.y)/r.height)*18+'deg')
 el.style.setProperty('--medal-sheen',((e.clientX-r.x)/r.width)*100+'%')
})
sheet.addEventListener('pointerout',e=>{
 const el=e.target.closest('.honourStage')
 if(el&&!el.contains(e.relatedTarget))for(const p of ['--turn','--pitch','--medal-sheen'])el.style.removeProperty(p)
})
function medalStage(id,earned,rarity){
 return '<div class="honourStage'+(earned?'':' unavailable')+'" style="--medal-tone:'+hues[rarity]+'"><div class="medalDial"></div><div class="medalRelief">'+badge(id)+'</div></div>'
}
function detail(id){
 const a=model.awards.find(a=>a.id===id)
 const rate=profile.rates,count=rate?.counts[id]||0
 const rateLabel=rate?.total?(count*100/rate.total).toFixed(1)+'%（'+count+' / '+rate.total+'）':'尚無正式統計'
 open(a.name,medalStage(a.id,a.earned,a.rarity)+title(a.rarity+' · '+(a.earned?'已取得':'進行中'),a.amount+' / '+a.goal+' '+a.unit)+bar(a.amount,a.goal)+title('全團取得率',rateLabel)+
 '<p>'+a.rule+'，達 '+a.goal+' '+a.unit+' 即可解鎖。</p>'+
 (a.earned?button('pin:'+id,pins().includes(id)?'移出精選':'加入精選','primary')+(a.title?button('title:'+id,'設為主頭銜','btn'):''):'')+button('awards','查看全部成就','btn'))
}
function collection(){
 const m=model
 open('季繳收藏冊',title('季度榮譽 · '+quarter(profile.asOf),m.season+' / 6')+bar(m.season,6)+
 '<p>'+(m.records.length?'累積 '+m.records.length+' 季，共 '+m.records.reduce((s,r)=>s+r.names.length,0)+' 館次。每一季依不同曜別收藏各階紀念章。':'目前無季繳紀錄。出席與航程照常累積。')+'</p>'+
 m.records.map(r=>'<h3>'+r.k+'　'+r.ds.length+' 階</h3><p>'+r.names.join('、')+'</p><div class="orders">'+r.ds.map((d,i)=>button('order:'+r.k+':'+(i+1),badge('s'+(i+1))+num[i+1]+'星紀念章')).join('')+'</div>').join('')+
 title('永久圖鑑',m.combos.length+' / 63')+'<p>同季契約形成的所有曜別組合都會永久保留。不同季度的單曜契約不能合併。</p><div class="chips">'+m.combos.map(c=>'<span>'+c.split('').join(' ＋ ')+'</span>').join('')+'</div>')
}
function annual(){
 const t=plan(),notes=prefs.notes.filter(n=>n.date.startsWith(year))
 open(year+' 年度航線',title(safe(t.focus||'只記錄'),t.n+' 場'+(t.goal?' / '+t.goal+' 場':''))+bar(t.n,t.goal||Infinity)+
 (t.goal?'<p>'+t.start+' 月起完成 '+(100*t.n/t.goal).toFixed(1)+'%，'+(t.n>=t.goal?'年度目標已達成。':'還差 '+(t.goal-t.n)+' 場。')+'原訂 '+t.original+' 場。'+(t.updated?'上次調整於 '+t.updated:'')+'</p>':'<p>設定可打週數與每週場數，安排適合自己的打球節奏。</p>')+
 button('edit',t.goal?'調整計畫':'設定目標','primary')+button('note','新增練習紀錄','btn')+
 '<h3>每月出席</h3><div class="month">'+Array.from({length:12},(_,i)=>'<div>'+(i+1)+' 月<b>'+model.hits.filter(e=>e.date.startsWith(year+'-'+String(i+1).padStart(2,'0'))).length+'</b></div>').join('')+'</div>'+
 title('生涯最長連續出席',model.best+' 週')+'<h3>練習日誌</h3>'+
 (notes.length?notes.map(n=>title(n.date,safe(n.topic))+'<p>'+safe(n.detail)+'</p>').join(''):'<p>尚未記錄練習。練習不增加出席場數。</p>')+'<p>計畫、筆記與展示偏好只存於這台裝置的瀏覽器。</p>')
}
function form(edit){
 const t=plan(),f=prefs.notes[0]
 open(edit?'設定年度航線':'練習紀錄','<form id="'+(edit?'edit':'note')+'">'+(edit?
 '<label>今年想做到什麼？<input name="focus" required maxlength="48" value="'+safe(t.focus||'規律打球')+'"></label><label>起始月份<input name="start" type="number" required min="1" max="12" value="'+(t.start||1)+'"></label><label>可打週數（扣除休息週）<input name="weeks" type="number" min="1" max="53" required value="'+(t.weeks||Math.round((t.goal||96)/(t.weekly||2)))+'"></label><label>每週場數<input name="weekly" type="number" required min="1" max="14" value="'+(t.weekly||2)+'"></label><output></output>':
 '<label>日期<input required type="date" name="date" min="'+year+'-01-01" max="'+profile.asOf+'" value="'+profile.asOf+'"></label><label>練習項目<input name="topic" required maxlength="40" value="'+safe(f?.topic||'')+'" placeholder="例如短發球"></label><label>測試結果、感受或下一步<textarea name="detail" maxlength="400" placeholder="例如 20 球成功 16 球，下次練落點"></textarea></label>')+
 '<button class="primary">儲存</button>'+button('plan','取消','btn')+'</form>')
 if(edit){
  const el=$('form'),calc=()=>{const v=Object.fromEntries(new FormData(el));let max=0
   for(let d=stamp(year+'-'+String(v.start).padStart(2,'0')+'-01');d<=stamp(year+'-12-31');d++)if((d+3)%7===0)max++
   el.elements.weeks.max=max
   $('output').textContent='預計 '+v.weeks*v.weekly+' 場，從起始月最多可排 '+max+' 週。'}
  el.oninput=calc;calc()
 }
}
sheet.addEventListener('submit',e=>{
 e.preventDefault();const v=Object.fromEntries(new FormData(e.target))
 if(e.target.id==='edit'){
  const goal=v.weeks*v.weekly
  prefs.plans[year]={...v,start:+v.start,goal,updated:profile.asOf,original:plan().original||goal}
 }else prefs.notes.unshift(v)
 save();render();annual()
})
function showCredit(){
 open('近 180 天信譽','<p>'+day(stamp(profile.asOf)-179)+' 至 '+profile.asOf+'，本人與代報分開統計。</p>'+model.credits.map((c,i)=>'<section class="score" style="--tone:'+c.tone+'">'+title(i?'代報信譽':'本人信譽',I('shield')+c.label)+'<p>已報到 '+c.ok+'　逾時取消 '+c.late+'　未報到 '+c.miss+'</p></section>').join('')+
 '<p>開打前滿兩小時取消屬合規。逾時扣 1 次，未報到扣 3 次。每人加入 10 次基礎良好紀錄。資料待核對期間暫不顯示百分比。</p>'+
 profile.canc.filter(c=>stamp(profile.asOf)-stamp(c.date)<180&&c.verdict!=='合規').map(c=>title(c.date+(c.proxy?' 代報':' 本人'),safe(c.verdict))).join(''))
}
function guardian(){
 open('守護神全息投影','<p>每座當季季繳館都能開啟投影。主守護神駐守星圖中央，各館近觀保留自己的守護神。</p>'+
 (model.active.length?model.active.map(w=>button('main:'+w.name,seal(w)+'<span>'+w.name+' · '+w.guardian+'<small>'+(w.awake?w.domain:'已開啟投影')+'</small></span>'+I('next'),'reward earned')).join('')+button('hide',prefs.projection===false?'顯示投影':'隱藏投影','btn'):'<p>目前沒有生效中的季繳契約。</p>')+button('collection','查看契約與收藏','btn'))
}
function account(){
 open('個人成就示範版','<p>這是虛構球友小明的成就星圖。點選木曜大同，再按「星球近觀」，就能旋轉星球、查看文明建設與守護神。</p><p>這裡不需登入，也不會讀取球友資料。展示偏好和試填的練習紀錄只存於這個瀏覽器。</p>'+button('close','繼續探索','primary'))
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act]');if(!b)return
 e.preventDefault()
 const [cmd,id,name]=b.dataset.act.split(':'),m=model

 if(sharing&&cmd!=='exit')return
 switch(cmd){
 case 'motion':prefs.paused=!prefs.paused;save(true);render();$('.depthToggle')?.focus({preventScroll:true});break
 case 'map':case 'top':if(tourMode)stopTour();if(panorama)observe(false);if(locked>=0)lockHall(-1);window.scrollTo(0,0);break
 case 'scenes':scenes();break
 case 'sky':chooseSky(id);sheet.close();break
 case 'layout':prefs.layout=gridMode()?'ring':'columns';save(true);lockHall(-1);sheet.close();break
 case 'autoLayout':delete prefs.layout;save(true);lockHall(-1);sheet.close();break
 case 'tourStart':sheet.close();beginTour('venue');break
 case 'skyTour':beginTour('sky');break
 case 'observe':sheet.close();observe(!panorama);break
 case 'close':sheet.close();break
 case 'world':if(name){lockHall(+id,name);venue(+id,name);break}if(tourMode)stopTour();lockHall(locked===+id?-1:+id);break
 case 'gotoHall':if(tourMode)stopTour();sheet.close();lockHall(+id);break
 case 'variant':lockHall(+id,name);break
 case 'prevHall':case 'nextHall':if(tourMode)stopTour();lockHall((locked+(cmd==='nextHall'?1:7))%8);root.querySelector('[data-act="'+cmd+'"]')?.focus({preventScroll:true});break
 case 'release':if(tourMode)stopTour();lockHall(-1);break
 case 'expand':expanded=!expanded;$('.universe').dataset.open=String(expanded);b.setAttribute('aria-expanded',String(expanded));break
 case 'near':case 'openNear':near();break
 case 'nextNear':case 'prevNear':near(cmd==='nextNear'?1:-1);break
 case 'details':venue(locked,currentHall().name);sheet.querySelector('.facilities')?.scrollIntoView({block:'center'});break
 case 'guide':open('星圖說明','<p>點星球鎖定場館，選取的星球會移到中央。再點一次、點空白處或按 Esc 可解除鎖定。</p><p>「星球近觀」可左右拖曳旋轉，箭頭可切換館別。「觀景」暫時收起星圖，保留目前選館。</p><p>日夜巡覽依序顯示五段天象，每段 4.2 秒。結束後回到原先時段。暫停會同時凍結巡覽與自轉。</p>'+button('scenes','觀景設定','btn')+button('help','計算說明','btn'));break
 case 'identity':open('我的航程',title(safe(profile.name),m.n+' 場')+title('誕生星系',m.birth?m.birth+'曜':'尚未啟航')+title('常駐星系',m.home?m.home+'曜':'尚未啟航')+button('days','歷史分布','btn')+button('voyage','七曜航程','btn')+button('awards','頭銜與精選徽章','btn')+button('collection','季繳收藏','btn'));break
 case 'guardian':guardian();break
 case 'main':prefs.main=id;prefs.projection=true;save();render();sheet.close();break
 case 'hide':prefs.projection=prefs.projection===false;save();render();sheet.close();break
 case 'order':{
  const r=model.records.find(item=>item.k===id),n=Number(name)
  if(!r||!Number.isInteger(n)||n<1||n>r.ds.length)break
  open(num[n]+'星紀念章',medalStage('s'+n,true,'傳奇')+title('收藏季度',r.k)+title('解鎖條件','同季季繳達 '+n+' 個曜別')+'<p>'+r.names.join('、')+'</p>'+button('collection','返回季繳收藏冊','btn'))
  break
 }
 case 'awards':awards();break
 case 'badge':detail(id);break
 case 'pin':{
  const arr=pins()
  if(arr.length>=3&&!arr.includes(id)){open('替換精選徽章','<p>已選三枚，請選擇要換下的徽章。</p>'+arr.map((a,i)=>button('replace:'+id+':'+i,m.awards.find(x=>x.id===a).name,'btn')).join(''));return}
  prefs.pins=arr.includes(id)?arr.filter(x=>x!==id):[...arr,id];save();render();detail(id);break
 }
 case 'replace':prefs.pins=pins();prefs.pins[+name]=id;save();render();sheet.close();break
 case 'title':prefs.title=id;save();render();sheet.close();break
 case 'collection':collection();break
 case 'plan':annual();break
 case 'edit':case 'note':form(cmd==='edit');break
 case 'credit':showCredit();break
 case 'log':open('出席紀錄',title('有效出席 '+m.n+' 場',new Set(m.hits.map(a=>a.date)).size+' 天')+logs(profile.events.filter(a=>a.own||a.ownMiss)));break
 case 'pilot':open('有效引航',title(guideNames[m.pilot-1]||'尚未取得頭銜',m.guide+' 人次')+'<p>代報對象已報到才計入。'+(m.pilot<6?'再 '+(R.guide_draft[m.pilot]-m.guide)+' 人次取得「'+guideNames[m.pilot]+'」。':'已達最高階。')+'</p>'+logs(profile.events.filter(a=>a.guide||a.guideMiss)));break
 case 'days':open('星系分布',title('誕生星系',m.birth?m.birth+'曜':'尚未啟航')+title('常駐星系',m.home?m.home+'曜':'尚未啟航')+'<p>滿 20 場後依最近 20 場的比例決定常駐星系，並列時取最近出席者。</p>'+m.days.map(d=>title(d.d+'曜　'+d.n+' 場',Math.min(d.n,6)+' / 6')+bar(d.n,6)).join('')+title('星際共振',m.sync+' / 36'));break
 case 'voyage':open('七曜航程',title('累計 '+m.n+' 場',m.rank===7?'已達七星':'再 '+(R.voyage[m.rank]-m.n)+' 場升星')+R.voyage.map((n,i)=>title(num[i+1]+'星 · '+n+' 場',n<=m.n?'已取得':'還差 '+(n-m.n)+' 場')).join('')+'<p>航程跨年累計。每週打 2 場，一年約 104 場。</p>');break
 case 'share':open('分享星圖','<p>截圖將保留暱稱、出席、引航、季繳與精選徽章。信譽、年度計畫及練習日誌會隱藏。</p>'+button('preview','開啟截圖版','primary')+button('close','取消','btn'));break
 case 'preview':case 'exit':if(tourMode)stopTour();sheet.close();sharing=cmd==='preview';render();window.scrollTo(0,0);if(sharing)document.querySelectorAll('#root button:not([data-act="exit"])').forEach(b=>b.disabled=true);break
 case 'help':open('計算說明','<p>資料截至 '+profile.asOf+'。'+'虛構展示資料。'+'</p><p>點選星球查看單館出席、文明設施與守護神。出席累積七曜航程，探索按六個曜別計算，金曜尚未開放。</p><p>同一位球友每場只計一次。已取消、未報到及代報人次不增加本人出席。</p>');break
 case 'account':account();break
 }
})
use(sample())
