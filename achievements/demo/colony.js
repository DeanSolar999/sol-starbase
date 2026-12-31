// Place architecture in the same coordinate space as the globe, in two passes.
// A projected circular deck, articulated solar arrays and radial building sites.
const TURN=Math.PI*2
function facet(c,vertices,fill,line,width=.006){
 c.beginPath()
 vertices.forEach(([x,y],n)=>n?c.lineTo(x,y):c.moveTo(x,y))
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
}
function dot(c,x,y,r,fill){
 c.beginPath();c.arc(x,y,r,0,TURN);c.fillStyle=fill;c.fill()
}
function satellite(c,x,y,size,lamp,number){
 c.save();c.translate(x,y);c.scale(size,size);c.rotate(-.52+number*.29)
 const gold=c.createLinearGradient(-.055,-.06,.056,.06)
 ;['#f7e7c7','#996126','#ffebaa','#8a4f28'].forEach((v,i)=>gold.addColorStop(i/3,v))
 facet(c,[[-.2,0],[.2,0]],null,'#f0bf71',.022)
 for(const sign of [-1,1]){
  c.save();c.scale(sign,1)
  facet(c,[[.061,-.053],[.234,-.053],[.234,.053],[.061,.053]],'#173c54','#ffdd91',.01)
  for(let k=1;k<5;k++)facet(c,[[.06+k*.035,-.05],[.06+k*.035,.05]],null,'#74c5d4',.006)
  facet(c,[[.06,0],[.23,0]],null,'#c8e4db',.007);c.restore()
 }
 dot(c,0,0,.082,gold);dot(c,0,0,.046,'#002633');dot(c,-.008,-.006,.028,lamp)
 facet(c,[[0,-.06],[0,-.15]],null,'#fff0bc',.01);dot(c,0,-.15,.015,'#fff')
 c.restore()
}
export function colony(c,level,index,time,front,turn){
 if(!level)return
 c.save()
 c.rotate([.22,-.22,-.16,.28,-.2,-.17,.28,.15][index])
 const glow=['#bde6ff','#e7a5ff','#ff7947','#5cbdff','#77fff9','#75ffce','#ffbc50','#ffda7e'][index]
 const plane=(a,r=1.38,h=0)=>{
  const z=Math.sin(a)*r,k=1/(1-.062*z)
  return [Math.cos(a)*r*k,(Math.sin(a)*r*.26-h)*k]
 }
 const lift=turn*TURN*.35
 const trace=(radius,height,start,end,ink,thickness)=>{
  const pts=[]
  for(let j=0;j<=60;j++)pts.push(plane(start+(end-start)*j/60,radius,height))
  facet(c,pts,null,ink,thickness)
 }
 const begin=front?0:Math.PI,end=begin+Math.PI
 trace(1.44,0,begin,end,'#fdd880b0',.009)
 if(level>=3){
  const alloy=c.createLinearGradient(-1.38,0,1.38,0)
  ;['#d6984f','#fff7bf','#845428','#d59549','#fff0a7','#7f502a','#ffedbd'].forEach((s,i)=>alloy.addColorStop(i/6,s))
  for(const [r,h,col,w] of [[1.29,-.055,'#35261e',.045],[1.29,-.04,alloy,.036],[1.29,-.017,'#165560',.018],[1.27,0,glow,.01],[1.33,.015,alloy,.013]])trace(r,h,begin,end,col,w)
  for(let i=0;i<48;i++){
   const a=i*TURN/48+time*.032
   if((Math.sin(a)>=0)!==front)continue
   facet(c,[plane(a,1.27,.012),plane(a,1.32,-.049)],null,'#ffe8b5',.012)
   if(!(i%3))dot(c,...plane(a,1.29,.008),.013,'#fff8c8')
  }
 }
 if(level>=4){
  const lots=[]
  for(let i=0;i<36;i++){
   const a=i*TURN/36+time*.025+lift
   if((Math.sin(a)>=0)!==front)continue
   if(level<6&&i%9>2)continue
   lots.push([a,i])
  }
  lots.sort(([a],[b])=>Math.sin(a)-Math.sin(b))
  for(const [a,i] of lots){
   const h=(i%9===0?.39:.075+.135*(1+Math.cos(i*7.17))*.5)
   const p=(angle,z,dist=1.25)=>plane(angle,dist,z)
   const A=p(a-.037,0),B=p(a+.037,0),C=p(a+.037,h),D=p(a-.037,h)
   facet(c,[A,B,C,D],'#07404a','#dfb36c',.008)
   facet(c,[B,p(a+.037,0,1.16),p(a+.037,h,1.16),C],'#553821','#c69253',.007)
   facet(c,[C,D,p(a-.037,h,1.16),p(a+.037,h,1.16)],'#f6c374','#ffe5a7')
   facet(c,[p(a,.02),p(a,h-.01)],null,glow,.009)
   if(i%9===0){
    facet(c,[D,p(a,h+.16,1.21),C],'#e5bd72','#fff4b9',.009)
    dot(c,...p(a,h+.16,1.21),.019,'#e2fffa')
   }
  }
 }
 for(let i=0;i<Math.min(2,level);i++){
  const a=time*.24+i*Math.PI+.48
  if((Math.sin(a)>=0)===front)satellite(c,...plane(a,1.44),.85+Math.sin(a)*.17,glow,i)
 }
 if(level>=5)for(let i=0;i<3;i++){
  const a=time*.38+i*.25+1.2
  if((Math.sin(a)>=0)!==front)continue
  const [x,y]=plane(a,1.55,.045)
  c.save();c.translate(x,y);c.rotate(Math.atan2(.26*Math.cos(a),-Math.sin(a)))
  facet(c,[[.115,0],[-.082,-.069],[-.04,0],[-.082,.069]],'#edf1c9','#94774e')
  facet(c,[[.115,0],[-.04,0],[-.082,.069]],'#247c8c')
  dot(c,-.058,0,.021,'#96fffa');c.restore()
 }
 c.restore()
}
