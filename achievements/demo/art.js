const paths={
 scan:'M3 8V4h5M16 4h5v4M21 16v4h-5M8 20H3v-4',
 scope:'M2 11l3-1 1 4-3 1Zm3-2 13-5 3 7-13 5ZM11 15 8 22M14 14l3 8M18 3l4 9',
 sun:'M4 12H2m20 0h-2M12 4V2m0 20v-2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0',
 moon:'M20.5 13.5A9 9 0 0 1 10.5 3a9 9 0 1 0 10 10.5Z',
 info:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 11v6M12 7v.5',
 daytour:'M20 13a7 7 0 1 1-9-9 8 8 0 0 0 9 9ZM15 7h5m-2.5-2.5v5M20 2v1',
 previous:'M15 5l-7 7 7 7',
 map:'M6 18a9 7 -40 1 1 12 -12 M4 14a9 7 -40 0 0 16 -5 M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M17 5a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M3 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
 cup:'M6 3h12v6a6 6 0 0 1-12 0Z M6 5H2v2q0 5 5 5 M18 5h4v2q0 5-5 5M12 15v5M7 21h10',
 book:'M4 20V5q0-2 2-2h14v15H6a2 2 0 0 0 0 4h14M9 7h7M9 11h5',
 plan:'M12 2v10h10a10 10 0 1 1-10-10ZM16 2v6h6Q21 3 16 2Z',
 shield:'M12 2q4 3 9 3v6q0 7-9 11-9-4-9-11V5q5 0 9-3Zm-4 9 3 3 5-5',
 share:'M8 11l8-5M8 13l8 5M2 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M16 5a3 3 0 1 0 6 0a3 3 0 1 0-6 0M16 19a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
 user:'M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M3 21a9 8 0 0 1 18 0',
 close:'M5 5l14 14M5 19 19 5',down:'M6 9l6 6 6-6',next:'M9 5l7 7-7 7',
 star:'M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z',edit:'M4 16 17 3l4 4-13 13-5 1ZM14 6l4 4'}
export const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="icon"><path d="'+paths[name]+'"/></svg>'
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
export function badge(type){
 const c=type==='sync'?'#74ffef':'#ffd689'
 let art=''
 if(type==='sync')art=repeat(6,i=>'<g transform="rotate('+60*i+')"><path fill="#0e7f87" d="M0-44L10-24 0-6-10-24Z"/><path fill="#97fff1" d="M0-43L6-23 0-12Z"/></g>')
 else if(type==='explore')art=repeat(3,i=>'<ellipse rx="44" ry="18" transform="rotate('+i*60+')"/>')+repeat(6,i=>'<circle transform="rotate('+i*60+')" cy="-37" r="5" fill="'+['#ffdf89','#ff945c','#58cdff','#aae484','#ecaa57','#c8b2ff'][i]+'"/>')
 else art=repeat(2,i=>'<g transform="scale('+(i?-1:1)+' 1)">'+repeat(4,j=>'<path transform="translate('+(j*-4)+' '+j*7+')" fill="#d69a44" d="M17 -8Q35 -7 53 -23Q49 -6 19 -2Z"/>')+'</g>')+'<circle r="22"/>'
 return '<svg aria-hidden="true" viewBox="-56 -48 112 96" class="badge" fill="none" stroke="'+c+'" stroke-width="1.4">'+art+'<path fill="'+c+'" d="M0-19L4-4 16 0 4 4 0 19-4 4-16 0-4-4Z"/><circle r="4" fill="#fff"/></svg>'
}
export function city(w){
 if(!w.city)return ''
 return '<svg class="build" aria-hidden="true" viewBox="-100 -100 200 200" stroke="#ffe3a3" fill="#835627">'+
 '<ellipse rx="92" ry="24" fill="none" transform="rotate(-14)"/>'+
 repeat(w.city,i=>'<g transform="rotate(-14) translate('+[79,-73,46,-50,10,-12][i]+' '+[-12,14,21,-19,-24,24][i]+')"><path d="M-12-3H12V3H-12Z"/><circle r="5"/><path d="M0-13V9"/></g>')+
 (w.city>=4?'<ellipse rx="88" ry="25" fill="none" stroke-width="3" transform="rotate(10)"/>':'')+
 (w.city>=6?'<g transform="rotate(-9)" stroke-width=".8" fill="#164738"><ellipse cy="19" rx="76" ry="9" stroke-width="2"/>'+
 repeat(13,i=>{
   const h=[6,11,8,16,12,19,33,19,12,16,8,11,6][i]
   return '<g transform="translate('+(i*10-60)+' '+(26-(i-6)**2/6)+')"><path d="M-3 0V-'+h+'L0 -'+(h+5)+'L3 -'+h+'V0Z"/><path d="M0-3V-'+h+'" stroke="#72ffdf" stroke-dasharray="2 2"/></g>'
 })+'<path d="M-72 23Q0 49 72 23M-52 31Q0 52 52 31" fill="none"/><circle r="2" cy="-16" fill="#fff"/></g>':'')+'</svg>'
}
