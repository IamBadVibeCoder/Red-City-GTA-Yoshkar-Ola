import {entryFrame} from './arrival-parts.js'
import {caption,doors,steps} from './venue-parts.js'
import {glazing} from './suburb-venues41.js'
import {edge} from '../geo/blocks.js'
import {tileUV} from './district-textures.js'

const white=0xefe9dc,ink=0x2d3034,glass=0xa9bbc0
const titles={
  butcher1:['#b12026','ЙОЛА • МАРКЕТ'],ozon1:['#3e2e38','OZON','#ebecfa'],
  avocado:['#dfd387','Авокадо','#34533e'],vita1:['#485449','ВИТА','#cfff75'],
  pint1:['#2a2a27','ПОЛТОРАШКА','#edcf72'],market1v:['#c4222d','МАГНИТ'],
  flowers1:['#543944','Цветы Делюкс','#f4dddd'],eng16:['#932928','АНГЛ&Я'],
  beer16:['#e4ce53','МЕДВЕДЕВСКОЕ','#292318'],kb17:['#b71e26','Красное&Белое'],
  flower17:['#a2464b','7цветик','#f0e2d9'],meat17:['#92252d','ЙОЛА • МАРКЕТ'],
  rolls17:['#3b4141','Суши у Дома'],bake17:['#88452b','СДОБНОВО','#ffefc0'],
  lunch17:['#b54229','Славно'],pipes17:['#633c34','СантехХозСтрой'],
  drive17:['#363839','ДЖЕК12','#f3cf53'],pet24:['#36665a','ТОМАС'],
  vape24:['#25262a','Tasty Cloud','#d8e6e9'],wb24:['#97277d','WILDBERRIES'],
  fish24:['#2c627b','РЫБА'],agent24:['#e6e8df','Самолет плюс','#2462a6'],
  hair2:['#ad4348','СтрижкаХит'],ozon2:['#354a6c','OZON'],
  green19:['#372d29','Зелёный мир','#cce89b'],ym19:['#e6ca4e','Яндекс Маркет','#25262a'],
  ozon19:['#393034','OZON'],salon15:['#24242a','ЛАЙТНЕСС'],
  ozon15:['#3e3030','OZON'],pint15:['#302d2a','ПИНТА ХАУС','#e9c65e']
}
const colors={
  23426:[0x825a50,0x483e3b,0x493932],29861:[0x7d6159,0x933c37,0x50443d],
  30193:[0x9a6a57,0x613e37,0x65443e],30583:[0x565654,0xdedbc3,0x403f3c],
  30580:[0x594642,0x5d4944,0x494240],30192:[0x91695d,0x63433e,0x734e41],
  29976:[0xab7867,0x543933,0x553832]
}
const projection=(e,p)=>(p.x-e.x)*e.nz-(p.z-e.z)*e.nx
const aligned=(e,p)=>e.nx*p.nx+e.nz*p.nz>.97&&Math.abs((p.x-e.x)*e.nx+(p.z-e.z)*e.nz)<.17
export function span(e,d){
  const u=projection(e,d),key=d.semShop?.key
  const spread=d.poleShop?.spread??(key==='market1v'?8.41:key==='pint1'?5.11:d.b.id===30583?6.248:4.246)
  let left=Math.min(u-.068,spread),right=Math.min(e.length-u-.068,spread)
  for(const other of d.b.doors){
    if(d===other)continue
    const site=other.porch||other
    if(!aligned(e,site))continue
    const dx=projection(e,site)-u
    const margin=other.semShop||other.poleShop?Math.abs(dx)*.5-.032:Math.abs(dx)-2.36
    if(dx<0)left=Math.min(left,margin)
    else right=Math.min(right,margin)
  }
  return {u,left,right}
}

// Suppress only the ground-floor window bays occupied by a measured shop
// or the raised parcel entrance. Do not mask the apartments above them.
export function shopBands(b,e,i){
  if(!b.poleGround&&!colors[b.id]&&b.id!==1815&&b.id!==29908)return
  const bands=[]
  for(const d of b.doors){
    if(d.semShop?.i===i||d.poleShop?.i===i){
      const {u,left,right}=span(e,d)
      bands.push([u-left,u+right])
    }else if((d.semUnit==='parcel3'||d.tenants.some(t=>t.semUnit==='housing9'))&&aligned(e,d)){
      const u=projection(e,d)
      bands.push([u-2.339,u+2.339])
    }
  }
  return bands.length?bands:undefined
}

function brick(w,x,y,d,width,h,tone){
  const a=x-width*.5,b=x+width*.5
  w.g.use('district').quad(tone,w.point(a,y-h*.5,d),w.point(b,y-h*.5,d),
    w.point(b,y+h*.5,d),w.point(a,y+h*.5,d),tileUV(0),.877)
}
function frontage(w,key,left,right,y){
  const id=w.b.id,[body,trim,base]=colors[id]
  const stone=id===30583||id===30580
  const charcoal=id===29861||key==='pint1'
  const tall=id===23426||id===29861||key==='ozon2'
  const floor=y+(tall?.327:.65),top=y+(tall?2.16:2.021),x=(right-left)*.5,W=left+right
  if(stone){
    w.rect(body,x,1.591,.083,W,3.187)
    for(let i=1;i<W/1.49;i++)w.rect(0x443f3a,i*1.49-left,1.537,.099,.022,3.041)
  }else{
    const n=Math.max(1,Math.round(W/3.496))
    for(let i=0;i<n;++i)brick(w,(i+.5)*W/n-left,1.532,.085,W/n,3.074,body)
  }
  w.rect(base,x,.21,.122,W,.428)
  w.rect(trim,x,2.994,.119,W,.557)
  w.box(id===30583?white:base,x,3.304,.159,W,.099,.327)
  const frame=charcoal||key==='avocado'?ink:white
  if(key==='vape24'||key==='pipes17'||key==='pint1'){
    const c=key==='vape24'?0x323336:0x493932
    w.rect(c,0,1.399,.143,2.908,2.57)
    for(const dir of [-1,1])w.box(c,1.469*dir,1.409,.255,.168,2.79,.462)
  }
  for(const sign of [-1,1]){
    const length=(sign===1?right:left)-1.293
    if(length<.815)continue
    const n=Math.max(1,Math.round(length/(tall?2.63:3.039)))
    for(let j=0;j<n;j++){
      const u=sign*(1.021+length*(j+.5)/n)
      const width=tall?length/n-.224:Math.min(length/n-.305,2.117)
      if(key==='pint1'||key==='vape24'||key==='pipes17'||width<.77)continue
      glazing(w,u,(top+floor)*.5,.153,width,top-floor,width>1.361?3:2,frame,glass,8+j%4)
      if(key==='market1v'||key==='wb24'||key==='avocado'){
        w.rect(key==='market1v'?0xb8292e:key==='wb24'?0x9a3a87:0x75814d,u,floor+.242,.202,width,.343)
      }
    }
  }
}

export function semShopEntry(g,d){
  const {key,i,n}=d.semShop,w=entryFrame(g,d,true),b=d.b
  const {left,right}=span(edge(b.p,i),d),y=d.stairs?.height||0
  if(d.stairs)steps(w,0,d.stairs,n>=3)
  frontage(w,key,left,right,y)
  const [bg,text,light='#f9f5eb']=titles[key]
  const dark=key==='eng16'||key==='beer16'||key==='green19'||key==='pint1'
  const cap=key==='pipes17'||key==='rolls17'||key==='pint1'||key==='pint15'||key==='market1v'||key==='eng16'
  const mask=Number.parseInt(bg.slice(1),16)
  const W=Math.min(2*Math.min(left,right)-.146,Math.max(3.35,.299*text.length+1.191))
  const h=cap?.682:.532,v=cap?1.073:.431,center=cap?2.978:2.966
  doors(w,0,y,.181,dark?1.601:1.817,2.074,dark?ink:white,glass)
  w.box(mask,0,center,v*.5+.039,W+.132,h+.081,v)
  if(key==='avocado'){
    caption(w,-W*.25,center,v+.063,W*.494,h,text,bg,light)
    caption(w,W*.25,center,v+.063,W*.494,h,'КИНГ СМОК','#252329','#eeede1')
  }else caption(w,0,center,v+.063,key==='eng16'?W-1.304:W,h,text,bg,light)
  if(key==='eng16'){
    for(const s of [-1,1]){
      const x=s*(W*.5-.321)
      w.rect(0x354570,x,center,v+.078,.488,.357)
      for(const q of [-1,1])w.bar(white,[x-.221,center+q*.134,v+.089],[x+.221,center-q*.134,v+.089],.041)
      w.rect(white,x,center,v+.094,.102,.369)
      w.rect(white,x,center,v+.098,.49,.09)
      w.rect(0xd23b36,x,center,v+.102,.064,.369)
      w.rect(0xd23b36,x,center,v+.106,.49,.057)
    }
  }
  if(key==='pint15'||key==='pint1'){
    w.rect(0xc9a049,0,center-h*.5+.027,v+.073,W-.088,.029)
    w.rect(0xc9a049,0,center+h*.5-.027,v+.073,W-.088,.029)
  }
  if(key.startsWith('ozon')||key==='wb24'){
    w.rect(key==='wb24'?0xa42e95:0x4168c1,-.433,y+1.401,.261,.38,.38)
    w.rect(key==='wb24'?0xf181f3:0xf0557a,-.433,y+1.401,.271,.38,.098)
  }
}
