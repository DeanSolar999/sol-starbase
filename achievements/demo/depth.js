import {atmosphere} from './atmosphere.js'
import {renderer} from './sphere.js'
const tau = Math.PI * 2
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const fine = matchMedia('(hover:hover) and (pointer:fine)')
const clamp = (v,lo,hi)=>Math.max(lo,Math.min(hi,v))
const polar = (a,r)=>[Math.cos(a)*r,Math.sin(a)*r]
const random = i=>Math.abs(Math.sin(i*416.31+1.37)*25971)%1
const angles = Array(8).fill(0)
let elapsed=3.2
let dispose=()=>{}
let refresh=()=>{}
export function refreshScene(){refresh()}
function path(g,points,fill,stroke,width=1){
 g.beginPath()
 points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
 if(fill){g.closePath();g.fillStyle=fill;g.fill()}
 if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
}
function disk(g,x,y,r,color){
 g.fillStyle=color
 g.beginPath();g.arc(x,y,r,0,tau);g.fill()
}
function beam(g,x,y,r,color){
 const light=g.createRadialGradient(x,y,0,x,y,r)
 light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00')
 g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2)
}
function metal(g,x,y,x2,y2,colors){
 const a=g.createLinearGradient(x,y,x2,y2)
 colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c))
 return a
}
const brass=['#754324','#ffde91','#fff4c6','#a66524','#ffce73','#724125']
const enamel=['#020b15','#204456','#071823','#0a293a','#040d17']
// Raised brass compass. Bevels and enamel sit at different depths on the viewing axis.
function mint(canvas,dx,dy,t){
 const g=canvas.getContext('2d')
 if(!g)return
 const s=canvas.height/240
 g.setTransform(s,0,0,s,canvas.width/2,canvas.height/2)
 g.clearRect(-340,-120,680,240)
 const glint=18*Math.sin(t*.5)+dx*19
 g.save()
 g.translate(dx*6,dy*4)
 g.scale(1-Math.abs(dx)*.045,1-Math.abs(dy)*.055)
 for(const direction of [-1,1]){
  g.save();g.scale(direction,1)
  for(let i=5;i>=0;i--){
   const x=87-i*3,y=-33+14*i,tip=225-i*20,top=y-63+i*10
   const fill=metal(g,92,y-32,172+glint/2,y+8,brass)
   const wing=(offset,c)=>{
    g.beginPath();g.moveTo(x,y+offset);g.quadraticCurveTo(155-i*12,y-7+offset,tip,top+offset)
    g.quadraticCurveTo(tip-21,top+55-i*4+offset,x-5,y+21+offset)
    g.closePath();g.fillStyle=c;g.fill()
   }
   wing(5,'#241a14');wing(0,fill)
   g.strokeStyle='#ffe5a4';g.lineWidth=1.65;g.stroke()
   g.beginPath();g.moveTo(x,y+11);g.quadraticCurveTo(155-i*12,y-3,tip-6,top+8)
   g.strokeStyle='#6a350b';g.lineWidth=2.5;g.stroke()
  }
  g.restore()
 }
 const gold=metal(g,-95,-85,75+glint,104,brass)
 for(const [r,c,h] of [[103,'#04101c',7],[100,gold,2],[94,'#452b19',2],[91,'#ffdc8b',1],[89,metal(g,-80,-70,58,100,enamel),1],[72,gold,0],[70,'#03121e',0]])
  disk(g,0,h,r,c)
 for(let i=0;i<48;i++){
  const a=i*tau/48
  path(g,[polar(a,75),polar(a,i%3?81:87)],null,i%3?'#ca9b53':'#fff0ac',i%3?1.4:2.6)
 }
 g.translate(dx*4,dy*4)
 for(let i=0;i<8;i++){
  const a=tau*i/8,tip=polar(a,i%2?69:107),l=polar(a-.65,27),r=polar(a+.65,27)
  path(g,[l,tip,r,[0,7]],'#3d2515','#693916',4)
  path(g,[l,tip,[0,0]],metal(g,...tip,0,0,['#fff9df','#e3aa51','#fff1b6']),'#ffe79d',1.9)
  path(g,[r,tip,[0,0]],metal(g,...tip,0,0,['#e69a38','#7f4014','#ffe17e']),'#b87329',1)
 }
 disk(g,0,0,29,gold);disk(g,0,0,23,'#302518')
 for(let i=0;i<8;i++){
  const a=i*tau/8
  path(g,[polar(a,21),polar(a+tau/8,21),[-4+dx*3,-5+dy*3]],['#0b677c','#124551','#1d8d95','#6ee0cc','#c3fffa','#f2ffde','#50cbcb','#258b95'][i])
 }
 beam(g,-4,-5,19,'#8fffffcc')
 disk(g,-5,-7,3,'#fffce7')
 g.restore()
}
// A starfield with three depth planes. All moving elements stay behind labels.
function stars(canvas,x,y,rect){
 const g=canvas.getContext('2d')
 if(!g)return
 const {width:w,height:h}=rect
 g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);g.clearRect(0,0,w,h)
 for(let n=0;n<w*h/1320;n++){
  const z=random(n*3),cx=random(n*3+1)*w+x*(2+7*z),cy=random(n*3+2)*h+y*(2+7*z)
  const r=.3+1.2*z*z*z*z
  const c=n%7?'#d1ecff':'#ffe2a6'
  if(z>.96){
   beam(g,cx,cy,7,c+'66')
   path(g,[[cx-3.5,cy],[cx+3.5,cy]],null,c+'88',.75)
   path(g,[[cx,cy-4],[cx,cy+4]],null,c+'88',.75)
  }
  disk(g,cx,cy,r,c+(z>.8?'d9':'82'))
 }
}
function route(canvas,box,cx,cy,grid){
 const g=canvas.getContext('2d')
 if(!g)return
 const w=box.width,h=box.height
 g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
 g.clearRect(0,0,w,h)
 g.save();g.translate(cx,cy)
 const a=Math.min(w*.26,h*.42),b=a*.88
 for(const [d,color,l] of [[1,'#6cd7f94d',1],[.96,'#82daf342',.7],[.77,'#e0b67859',.8]]){
  g.beginPath();g.ellipse(0,0,a*d,b*d,-.18,0,tau)
  g.strokeStyle=color;g.lineWidth=l;g.stroke()
 }
 for(let i=0;i<120;i++){
  const u=tau*i/120,d=i%5?.985:.954
  path(g,[[Math.cos(u)*a*d,Math.sin(u)*b*d],[Math.cos(u)*a,Math.sin(u)*b]],null,i%5?'#7ecfea74':'#ffdf95d1',i%5?.65:1.45)
 }
 if(!grid){
  for(const tilt of [-.36,.36]){
   g.beginPath()
   g.ellipse(0,0,w*.423,h*.196,tilt,0,tau)
   g.strokeStyle='#8fccdd36';g.lineWidth=.9;g.stroke()
  }
 }
 g.restore()
}
// A small craft follows a tilted orbit. The nose follows the projected velocity.
function flight(canvas,t,box){
 const g=canvas.getContext('2d');if(!g)return
 const w=box.width,h=box.height
 g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);g.clearRect(0,0,w,h)
 const a=t*tau/30-1.78,r=w*.355,b=h*.365
 const point=u=>[w*.5+Math.cos(u)*r,h*.48+Math.sin(u)*b]
 const [x,y]=point(a)
 const scale=(1+.23*Math.sin(a))*(w<570?.66:.91)
 for(let j=0;j<28;j++){
  g.globalAlpha=(1-j/28)*.7
  path(g,[point(a-.008*j),point(a-.008*(j+1))],null,'#8bf8ff',scale*2)
 }
 g.globalAlpha=1;g.save();g.translate(x,y)
 g.rotate(Math.atan2(b*Math.cos(a),-r*Math.sin(a)));g.scale(scale,scale)
 beam(g,-11,0,17,'#51ebfff0')
 path(g,[[-21,0],[-7,-3],[-5,3]],'#b1ffff')
 for(const d of [-1,1]){
  path(g,[[17,0],[-12,d*12],[-8,0]],d<0?'#ffe091':'#986239','#fff2bf',1.1)
  path(g,[[13,0],[-9,d*6],[-6,0]],d<0?'#d6fdff':'#4ba0bb')
 }
 g.restore()
}
function makeCanvas(parent,cls){
 const el=document.createElement('canvas')
 el.className=cls;el.ariaHidden='true';parent.prepend(el)
 return el
}
function size(el,box,ratio){
 el.width=Math.round(box.width*ratio);el.height=Math.round(box.height*ratio)
}
export function mountDepth(root,sheet,paused){
 dispose()
 const stage=root.querySelector('.stage'),u=root.querySelector('.universe'),crest=root.querySelector('.crest')
 if(!stage||!crest||!window.ResizeObserver||!window.IntersectionObserver||!document.createElement('canvas').getContext('2d'))return
 const cancel=new AbortController(),on=(node,name,fn,opts={})=>node.addEventListener(name,fn,{signal:cancel.signal,...opts})
 const fixed=paused||root.classList.contains('share')
 let visible=true,raf=0,stamp=0,lastPaint=-1,front=null,focus=null,selected=null,box,skyBox
 let dx=0,dy=0,targetX=0,targetY=0,drag=null,heading=0,started=false
 const weather=atmosphere(u.querySelector('.skyScene canvas'))
 const paintWeather=()=>{weather.resize();weather.paint(elapsed,Number(u.dataset.phase))}
 on(u,'phasechange',paintWeather)
 const back=makeCanvas(u.querySelector('.sectorMap'),'skyDust'),lines=makeCanvas(stage,'dial'),fly=makeCanvas(stage,'orbitCraft')
 const coin=makeCanvas(crest,'insignia')
 coin.width=1040;coin.height=480
 const canMove=()=>!fixed&&!reduced.matches&&!document.hidden&&visible
 const globe=(canvas,large)=>{
  const index=Number(canvas.dataset.sphere)
  canvas.width=canvas.height=large?704:innerWidth<761?304:404
  try{
   const obj=renderer(canvas,index,large)
   const draw=power=>obj.draw(elapsed,power,angles[index])
   draw(large ? .74 : .32)
   return {canvas,index,draw,free:obj.free}
  }catch{return null}
 }
 const worlds=Array.from(stage.querySelectorAll('[data-sphere]'),c=>globe(c,false)).filter(Boolean)
 const renderStill=()=>{
  box=stage.getBoundingClientRect();skyBox=u.querySelector('.sectorMap').getBoundingClientRect();paintWeather()
  if(!box.width||!skyBox.width)return
  const ratio=Math.min(devicePixelRatio,1.6)
  size(back,skyBox,ratio);size(lines,box,ratio);size(fly,box,ratio)
  const c=crest.getBoundingClientRect()
  route(lines,box,c.left-box.left+c.width/2,c.top-box.top+c.height/2,root.classList.contains('grid'))
  stars(back,dx,dy,skyBox)
  mint(coin,dx,dy,elapsed)
  if(!root.classList.contains('grid'))flight(fly,elapsed,box)
 }
 const observer=new ResizeObserver(renderStill);observer.observe(stage);observer.observe(u)
 const visibility=new IntersectionObserver(([item])=>{visible=item.isIntersecting;wake()})
 visibility.observe(u)
 function tick(now){
  raf=0
  if(!canMove()||sheet.open&&!front){stamp=0;return}
  const dt=stamp?Math.min(.08,(now-stamp)/1000):0
  stamp=now;elapsed+=dt
  if(!drag)for(let i=0;i<8;i++)angles[i]=(angles[i]+dt*(i===4?-1:1)/120+1)%1
  if(!front&&now-lastPaint>33)weather.paint(elapsed,Number(u.dataset.phase))
  if(!front&&u.dataset.panorama==='true'){
   lastPaint=now-lastPaint>33?now:lastPaint
   raf=requestAnimationFrame(tick);return
  }
  if(front){
   if(now-lastPaint>40){
    front.draw(.8);lastPaint=now
    const val=String(Math.floor(angles[front.index]*360))
    if(focus.getAttribute('aria-valuenow')!==val)focus.setAttribute('aria-valuenow',val)
   }
  }else{
   const moving=Math.abs(targetX-dx)+Math.abs(targetY-dy)>.002
   if(moving){
    const k=1-Math.exp(-dt*23)
    dx+=(targetX-dx)*k;dy+=(targetY-dy)*k
    stars(back,dx,dy,skyBox)
    u.style.setProperty('--lookX',dx.toFixed(3));u.style.setProperty('--lookY',dy.toFixed(3))
   }
   if(now-lastPaint>33){
    if(moving||now-(coin.repaint||0)>100){mint(coin,dx,dy,elapsed);coin.repaint=now}
    if(!root.classList.contains('grid'))flight(fly,elapsed,box)
    lastPaint=now
   }
   let remaining=2
   for(const w of worlds.sort((a,b)=>(a.last||0)-(b.last||0))){
    const lit=w.index===selected||w.canvas.closest('.spot, .lockedWorld')
    if(now-(w.last||0)<(lit?48:130))continue
    if(!lit&&remaining--<=0)continue
    w.draw(lit ? .91 : .29)
    w.last=now
   }
  }
  raf=requestAnimationFrame(tick)
 }
 function wake(){
  if(raf)cancelAnimationFrame(raf)
  raf=0;stamp=0
  if(canMove()&&(!sheet.open||front))raf=requestAnimationFrame(tick)
 }
 function reset(){
  selected=null;targetX=targetY=0
  if(!canMove()){
   u.style.setProperty('--lookX','0');u.style.setProperty('--lookY','0');dx=dy=0
   renderStill()
  }
 }
 function watchSheet(){
  const close=sheet.open&&sheet.querySelector('.closeup')
  if(close===focus){wake();return}
  front?.free();front=null;focus=close;drag=null
  if(close){
   const node=close.querySelector('[data-sphere]')
   front=globe(node,true)
   if(!front){wake();return}
   const target=front
   close.setAttribute('aria-valuenow',String(Math.floor(((angles[target.index]%1+1)%1)*360)))
   function turn(amount){
    if(front!==target)return
    angles[target.index]=(amount%1+1)%1;target.draw(.72)
    close.setAttribute('aria-valuenow',String(Math.floor(angles[target.index]*360)))
   }
   close.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    drag={x:e.clientX,id:e.pointerId};heading=angles[target.index]
    close.setPointerCapture(e.pointerId)
   })
   close.addEventListener('pointermove',e=>{
    if(drag?.id===e.pointerId)turn(heading-(e.clientX-drag.x)/Math.max(close.clientWidth,240))
   })
   close.addEventListener('lostpointercapture',()=>{drag=null})
   close.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
     e.preventDefault();turn(e.key==='Home'?0:e.key==='End'?359/360:angles[target.index]+(e.key==='ArrowLeft'?-1:1)/24)
    }
   })
  }
  wake()
 }
 refresh=watchSheet
 on(sheet,'close',()=>{watchSheet();wake()})
 on(document,'visibilitychange',()=>{reset();wake()})
 on(reduced,'change',()=>{reset();wake()})
 on(stage,'pointermove',e=>{
  if(!canMove()||!fine.matches||e.pointerType!=='mouse')return
  selected=Number(e.target.closest('.planet')?.dataset.act.split(':')[1])
  targetX=clamp(2*(e.clientX-box.left)/box.width-1,-1,1)
  targetY=clamp(2*(e.clientY-box.top)/box.height-1,-1,1)
 })
 on(stage,'pointerleave',reset)
 on(stage,'pointerdown',e=>{
  if(e.pointerType==='mouse'||!canMove()||e.target.closest('button'))return
  started={x:e.clientX,y:e.clientY}
 })
 on(stage,'pointermove',e=>{
  if(!started||Math.abs(e.clientY-started.y)>Math.abs(e.clientX-started.x))return
  targetX=clamp((e.clientX-started.x)/95,-1,1)
 })
 for(const event of ['pointerup','pointercancel'])on(window,event,()=>{if(started){started=false;reset()}})
 renderStill()
 crest.classList.add('minted')
 watchSheet();wake()
 dispose=()=>{
  cancel.abort();observer.disconnect();visibility.disconnect();cancelAnimationFrame(raf)
  front?.free();worlds.forEach(w=>w.free())
 }
}
