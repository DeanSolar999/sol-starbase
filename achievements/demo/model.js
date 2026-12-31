import {rules as R,halls} from './config.js'
export const guideNames=['引航者','熟練引航者','資深引航者','星艦引航官','艦隊引航官','傳奇引航者']
export const numerals='零一二三四五六七'
export const day=n=>new Date(n*86400000).toISOString().slice(0,10)
export const stamp=s=>Date.parse(s+'T00:00:00Z')/86400000
export const today=()=>day(Math.floor((Date.now()+28800000)/86400000))
export const quarter=d=>d.slice(0,4)+' Q'+Math.ceil(Number(d.slice(5,7))/3)
export const tier=(thresholds,n)=>thresholds.filter(a=>n>=a).length
const count=(arr,key)=>arr.reduce((n,a)=>n+(a[key]||0),0)
const distinct=arr=>[...new Set(arr)]
export function credit(data,proxy){
 const field=proxy?'guide':'own', recent=x=>stamp(data.asOf)-stamp(x.date)<180&&x.date<=data.asOf
 const e=data.events.filter(recent), c=data.canc.filter(x=>!!x.proxy===proxy&&recent(x))
 const ok=count(e,field),miss=count(e,field+'Miss'),late=c.filter(a=>a.verdict==='逾時').length
 const pending=c.some(a=>a.verdict.startsWith('待核')),n=ok+miss+late
 const score=!n||pending?null:Math.max(0,100*(1-(late+R.no_show_weight*miss)/(n+R.base_good)))
 const ever=data.events.some(x=>x[field]||x[field+'Miss'])||data.canc.some(x=>!!x.proxy===proxy&&x.verdict==='逾時')
 const label=score!==null?score.toFixed(1)+'%':pending?'待核對':(ever?'近 180 天無':'目前無')+(proxy?'代報':'')+'紀錄'
 return {ok,miss,late,score,label,tone:score===null?'#a6bbc6':R.credit_colors_draft.find(([a])=>score>=a)[1]}
}
export function derive(data){
 const all=data.events.filter(x=>x.date<=data.asOf).sort((a,b)=>a.date.localeCompare(b.date)||(a.time||0)-(b.time||0))
 const hits=all.filter(e=>e.own),n=hits.length,guide=count(all,'guide'),rank=tier(R.voyage,n),pilot=tier(R.guide_draft,guide)
 const days=R.active_days.map(d=>({d,n:hits.filter(h=>h.name[0]===d).length}))
 const birth=hits[0]?.name[0],recent=hits.slice(-20).reverse().map(h=>h.name[0])
 const freq=k=>recent.filter(d=>k===d).length
 const home=n<20?birth:distinct(recent).sort((a,b)=>freq(b)-freq(a))[0]
 const sync=days.reduce((s,x)=>s+Math.min(6,x.n),0),explored=days.filter(d=>d.n).length
 const qs={},combos=new Set(),q=quarter(data.asOf)
 for(const {date,name} of data.contracts)if(date<=data.asOf)(qs[quarter(date)]??=new Set()).add(name)
 const records=Object.keys(qs).sort().reverse().map(k=>{
   const names=[...qs[k]],ds=R.active_days.filter(d=>names.some(a=>a[0]===d))
   for(let m=1;m<2**ds.length;m++)combos.add(ds.filter((d,i)=>m&(1<<i)).join(''))
   return {k,names,ds}
 })
 const worlds=halls.map(h=>{
   const variants=distinct([h.name,h.venue]).map(name=>{
     const visits=hits.filter(x=>x.name===name).length,seasons=records.filter(r=>r.names.includes(name)).length
     return {...h,name,visits,seasons,active:data.contracts.some(c=>c.name===name&&c.date<=data.asOf&&(c.end?c.end>=data.asOf:quarter(c.date)===q)),level:tier(R.venue,visits),city:tier(R.civilization,seasons),awake:visits>=52&&seasons>=12}
   })
   const current=variants[0],past=variants[1]
   const main=past&&!current.active&&(past.active||(!current.visits&&!current.seasons&&(past.visits||past.seasons)))?past:current
   return {...main,variants}
 })
 const allHalls=worlds.flatMap(w=>w.variants)
 const active=allHalls.filter(w=>w.active),season=distinct(active.map(w=>w.name[0])).length
 const weeks=distinct(hits.map(e=>Math.floor((stamp(e.date)+3)/7)))
 let streak=0,best=0
 weeks.forEach((w,i)=>{streak=weeks[i-1]===w-1?streak+1:1;best=Math.max(best,streak)})
 const awards=[]
 function add(id,name,amount,goal,unit,rule,rarity,title=false){
   awards.push({id,name,amount,goal,unit,rule,rarity,title,earned:amount>=goal})
 }
 add('explore','跨星系大滿貫',explored,6,'曜','六曜各出席至少一場','稀有')
 add('sync','星際共振',sync,36,'場','六曜各出席六場，每曜最多計六場','史詩')
 R.guide_draft.forEach((g,i)=>add('p'+i,guideNames[i],guide,g,'人次','代報球友已報到',['普通','進階','稀有','史詩','史詩','傳奇'][i],true))
 R.voyage.forEach((g,i)=>add('v'+i,numerals[i+1]+'星航程',n,g,'場','跨年累計本人出席',['普通','進階','稀有','稀有','史詩','傳奇','神話'][i],true))
 add('streak','連續升空',best,4,'週','每週至少打一次，連續四週','進階')
 for(const w of allHalls.filter(w=>w.name===halls[w.index].name||w.visits)){
  add('h'+w.name,w.title,w.visits,52,'場',w.name+'單館出席','傳奇',true)
 }
 return {hits,n,guide,rank,pilot,birth,home,share:n>=20?freq(home)*5:null,days,sync,explored,best,worlds,allHalls,active,season,records,combos:[...combos],awards,credits:[credit(data,false),credit(data,true)]}
}
// Fictional, deterministic tour. No member data or identifiers.
export function sample(){
 const asOf=today(),year=+asOf.slice(0,4),start=stamp(year+'-01-01'),end=stamp(asOf)
 const counts=[10,8,16,12,9,52,28,13],events=[],contracts=[]
 for(let i=0;i<148;i++){
  let k=(i*5+5)%8
  while(!counts[k])k=(k+1)%8
  counts[k]--
  events.push({name:halls[k].name,date:day(i<64?start-192+i*3:start+Math.floor((i-64)*(end-start)/83)),own:1,guide:i%13===0?1:0})
 }
 for(const [k,num] of [[5,12],[0,2],[6,4]])for(let i=0;i<num;i++){
   const t=new Date(Date.UTC(year,+asOf.slice(5,7)-1-3*i,1))
   contracts.push({date:t.toISOString().slice(0,10),name:halls[k].name})
 }
 return {name:'小明',asOf,events,contracts,canc:[],demo:true,plan:{start:1,goal:104,original:104,focus:'規律打球',weekly:2}}
}
