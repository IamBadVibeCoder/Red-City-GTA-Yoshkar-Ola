import {kyrliHall} from './kyrli-halls71.js'
import {coliseumHall62} from './coliseum62.js'
import {centuryHall61} from './century61.js'
import {pushkinHall60} from './pushkin60.js'
import {torgHall} from './torg58.js'
import {medCentresHall} from './med-centres57.js'
import {serviceHalls55} from './service-halls55.js'
import {freshHall53} from './fresh53.js'
import {ananasHall} from './ananas46.js'
import {store} from './mall-display.js'
import {westHall} from './west-hall46.js'
import {shoppingGlass} from './mall-glass.js'
import {planetary} from './mall-planet.js'
import {board} from './food-supermarket-front.js'
import {greens} from './branches.js'

const both=[-1,1]
const cream=0xf5ebdd,steel=0x9ca4a5,slate=0x474948,coal=0x202327,oak=0xb4845c
function bay(r,list,ground=0){
  const {kit:k,width:w,depth:d,profile:{hall,code}}=r
  const planet=code==='planet',inset=Math.min(.91,d*.048)
  const length=d-2*inset
  const n=Math.min(Math.max(1,Math.floor(length/2.611)),Math.ceil(list.length/2))
  const span=Math.min(6.7,length/n)
  // End walls and lintel close off the stockroom mass behind each row.
  const ceiling=planet?3.749:r.height
  const depth=w/2-hall
  const limit=ground?r.balcony:r
  for(const s of both){
    limit.block(s*(hall+depth/2-.055),0,depth+.111,d)
    const cap=(d-n*span)*.5
    k.box(0xe1dfd9,s*(hall+1.746),ground+ceiling/2,0,.186,ceiling,d)
    // Keep the windows three-dimensional between wall and shutters.
    for(const a of both){
      const z=a*(d-cap)*.5
      k.box(0xe6e1d8,s*(hall+.058),ground+ceiling/2,z,.176,ceiling,cap+.008)
      k.box(0xa6a09b,s*(hall-.032),ground+.095,z,.042,.191,cap)
      if(cap>3.32){
        const y=ground+1.452
        const title=a>0?r.scene.name:'←  К выходу'
        const width=Math.min(3.479,cap-.309)
        k.box(r.accent,s*(hall-.091),y,z,.088,1.286,width)
        board(r,title,s*(hall-.143),y,z,width-.078,1.133,r.accent,-s*Math.PI/2)
      }
    }
    if(ceiling>3.182)k.box(cream,s*(hall+.172),ground+3.156+(ceiling-3.156)/2,0,.37,ceiling-3.148,d)
    for(let i=0;i<n;i++){
      const index=i*2+(s===1?1:0)
      const z=((n-1)*.5-i)*span
      store(r,s,z,span,list[index],index+(ground?10:0),ground)
    }
    for(const off of [.143,.283]){
      k.box(0x887e76,s*(hall-off),ground+.018,0,.051,.011,d)
    }
  }
}

function upperTrim(r){
  const {kit:k,height:h,depth:d,profile:p}=r
  const rows=Math.max(2,Math.round(d/3))
  const columns=p.hall>=6?5:3
  for(let i=0;i<rows;i++){
    const z=d*((i+.5)/rows-.5)
    for(let j=0;j<columns;j++){
      const x=(j-(columns-1)/2)*p.hall*1.72/columns
      k.box(0x9ba2a3,x,h-.039,z,.673,.082,.66)
      k.lamp(0xfafefa,x,h-.091,z,.624,.029,.609)
    }
  }
  if(p.code==='plaza'||p.code==='zelen')for(const s of both){
    k.box(coal,s*(p.hall-1.339),h-.059,0,.083,.086,d)
    k.lamp(0xffe6c6,s*(p.hall-1.339),h-.116,0,.037,.039,d-.132)
  }
}
function seat(r,x,z,side,variant,y=0){
  const k=r.kit
  k.box(slate,x,.239+y,z,.49,.478,1.793)
  k.box(oak,x,.403+y,z,.597,.115,1.923)
  k.box(0x926340,x+side*.276,.661+y,z,.117,.544,1.919)
  for(const a of both){
    k.box(slate,x+side*.275,.579+y,z+a*.773,.153,.796,.068)
    k.box(0x756558,x,.583+y,z+a*.946,.615,.061,.082)
    k.box(0xded7c9,x,.234+y,z+a*1.249,.577,.468,.553)
    greens(k,x,.459+y,z+a*1.249,1.269)
  }
  const layer=y?r.balcony:r
  layer.block(x,z,.661,3.051)
  if(variant>=0){
    const waiting=r.waiting??=[]
    waiting.push({x:x-.042*side,z:z+.226,variant,speed:0,yaw:-side*1.538,
      phone:side>0,phase:variant*.677,seated:.467,ground:y})
  }
}
function coffee(r,u){
  const k=r.kit,x=2.957,z=1.07
  k.box(oak,x,.522,z,2.978,1.044,1.982)
  k.box(coal,x,.596,z+.992,3.01,.883,.125)
  k.box(coal,x-1.479,.59,z,.092,.89,2.014)
  k.box(coal,x,1.087,z,3.016,.138,2.111)
  k.box(coal,x,1.623,z-.826,2.993,1.155,.171)
  for(let i=0;i<5;i++)k.box(oak,x,1.221+i*.191,z-.72,2.958,.113,.05)
  for(const s of both){
    k.lamp(0xffdfb8,x+s*.652,2.167,z-.695,1.077,.027,.063)
    board(r,'COFFEE LIKE',x,.612,z+1.062*s,1.367,.305,coal,s===1?0:Math.PI,'#fff',true)
  }
  board(r,'COFFEE LIKE',x-1.53,.61,z,1.237,.282,coal,-Math.PI/2,'#fff',true)
  k.box(0x454645,x-.484,1.44,z+.341,1.028,.621,.69)
  k.box(steel,x-.484,1.485,z+.701,.944,.213,.061)
  k.box(coal,x-.484,1.226,z+.705,.946,.044,.094)
  for(let i=0;i<4;i++){
    const u=x-.8+.207*i
    k.rod(coal,u,1.387,z+.744,.069,.094,.069)
    k.flare(cream,u,1.814,z+.48,.147,.175,.146,0,Math.PI)
  }
  for(let i=0;i<6;i++)k.rod(i%2?0xa8663c:0x7d4744,x+.373+i*.144,1.382,z-.501,.114,.45,.114)
  k.box(coal,x+.528,1.234,z+.542,.165,.226,.149)
  k.box(coal,x+.528,1.419,z+.59,.497,.267,.082)
  k.lamp(0xdac6a0,x+.528,1.419,z+.644,.438,.23,.033)
  r.block(x,z,3.053,2.124)
  r.portals.push({...u,x:x-.346,z:z+1.761,r:1.518,ground:0})
}
function phones(r,u){
  const k=r.kit,x=3.595,z=2.669
  k.box(0xece9e7,x,.587,z,4.145,1.174,1.87)
  k.box(0x8e918f,x,.234,z+.967,4.12,.402,.075)
  for(const s of both){
    k.box(0x4c4947,x+1.073*s,.701,z+.986,1.582,.755,.062)
    for(let i=0;i<5;i++){
      k.box(0xbab9b6,x+1.073*s+(i-2)*.272,.653,z+1.036,.227,.332,.07)
      k.lamp(i%2?0x9ac4ce:0x708896,x+1.073*s+(i-2)*.272,.669,z+1.081,.19,.276,.028)
    }
    for(let i=0;i<4;i++){
      const u=x+1.022*s+(i-1.5)*.371
      k.box(steel,u,1.274,z+.562,.163,.241,.124)
      k.box(coal,u,1.405,z+.623,.169,.31,.069)
      k.lamp(i%2?0x6a7892:0xb26b72,u,1.405,z+.67,.121,.241,.027)
    }
    k.box(steel,x+2.036*s,1.601,z-.861,.075,1.063,.075)
  }
  k.box(0x8f312d,x,2.053,z-.813,4.157,.664,.171)
  board(r,u.tenant.name,x,2.051,z-.717,3.91,.56,0x8f312d,0,'#fff',true)
  k.box(0xed762d,x,.742,z+1.023,.609,.661,.084)
  board(r,'MI',x,.737,z+1.072,.53,.416,0xed762d,0,'#fff',true)
  r.block(x,z,4.17,2.143)
  r.portals.push({...u,x,z:z+1.759,r:1.774,ground:0})
}

function coinMachine(r,x,z,name,style){
  const k=r.kit,c=[0x243766,0xd18c1c,0x222626][style]
  k.box(c,x,.946,z,.784,1.892,.819)
  k.box(0x454649,x,.063,z,.818,.126,.838)
  k.box(coal,x,.757,z+.422,.696,1.188,.044)
  k.lamp(0x70adb7,x,1.189,z+.453,.484,.337,.033)
  k.box(steel,x,.652,z+.484,.426,.094,.104)
  k.box(coal,x,.661,z+.545,.318,.04,.022)
  board(r,name,x,1.617,z+.421,.739,.26,c,0,'#fff',true)
  r.block(x,z+.075,.849,.973)
  if(style===2){
    const o={x,z:z+1.184,ground:0,station:'screen',menu:'machine',seller:r.tenant,
      prompt:'Кофейный автомат',read(g){g.ui.counter(this);return ''}}
    ;(r.objects??=[]).push(o)
  }
}
function fronts(r){
  const all=r.directory.slice()
  const extract=fn=>{
    const i=all.findIndex(u=>fn(u.tenant))
    return i<0?null:all.splice(i,1)[0]
  }
  const p=r.profile
  if(p.code==='planet'){
    const deck=planetary(r,extract(t=>t.level>2))
    const lower=['Линии Любви','М.Видео','Билайн','36,6','Простая еда','МТС','Магнит','Наше Золото','S Parfum&Cosmetics','Сернурский сырзавод']
    const ground=lower.map(name=>extract(t=>t.name===name)).filter(Boolean)
    bay(r,ground)
    bay(r,all,deck.rise)
    seat(r,4.388,4.527,1,1)
    seat(r,4.388,-4.98,1,4)
    seat(r,-4.827,-7.277,-1,2)
    seat(r,6.49,3.031,1,7,deck.rise)
    return
  }
  upperTrim(r)
  if(p.code==='plaza'){
    const u=extract(t=>t.name==='Coffee Like')
    if(u)coffee(r,u)
  }else if(p.code==='zelen'){
    const u=extract(t=>t.name==='Яблоко')
    if(u)phones(r,u)
  }
  bay(r,all)
  if(p.code==='aurora'){
    coinMachine(r,2.656,1.064,'КОФЕ',2)
    greens(r.kit,-1.876,0,.33,2.416)
    r.block(-1.876,.33,.798,.798)
  }else if(p.code==='ananas'){
    for(let i=0;i<3;i++)coinMachine(r,1.413+.837*i,2.423,i===2?'КОФЕ':'ПЛАТЕЖИ',i)
  }else if(p.hall>5.33&&r.depth>14.86){
    const x=Math.min(p.hall-2.886,4.049)
    const looks=[0,1,4,3,8,9,12,11,16,17,20,19,24,25,26,27,30,29]
    seat(r,-x,-.556,-1,looks[r.door.id%looks.length])
    if(r.depth>22.951&&p.code!=='plaza'&&p.code!=='zelen')seat(r,x,.376,1,looks[(r.door.id+7)%looks.length])
  }
}

export function mallRoom(r){
  r.windows=[]
  if(r.door.b.kyrliHall||r.profile.code==='begemot77')return kyrliHall(r)
  if(r.tenant.coliseum62)return coliseumHall62(r)
  if(r.tenant.century61)return centuryHall61(r)
  if(r.tenant.pushkin60)return pushkinHall60(r)
  if(r.tenant.torg58)return torgHall(r)
  if(r.tenant.medCentres57)return medCentresHall(r)
  if(r.tenant.service55)return serviceHalls55(r)
  if(r.profile.code==='fresh53')return freshHall53(r)
  if(r.profile.code==='west46')return westHall(r)
  if(r.door.b.chavayna46&&r.profile.code==='ananas')return ananasHall(r,coinMachine)
  fronts(r)
  shoppingGlass(r)
  const {kit:k,depth:d,profile:p}=r
  // Solid bands of floor light, side end caps and waiting posts are one
  // instanced batch. Only directory members take the player into a shop.
  const xw=Math.min(p.hall-1.3,4.591)
  for(const s of both){
    if(p.hall>5.535){
      greens(k,s*xw,0,-d/2+1.381,1.961)
      r.block(s*xw,-d/2+1.381,.792,.735)
    }
    const trim=p.hall-.76
    k.box(0x8d827c,s*trim,.02,0,.173,.015,d-.136)
    k.box(0x9d8b72,s*(trim-.214),.022,0,.052,.015,d-.131)
  }
  if(d>15.556){
    const planet=p.code==='planet'
    const z=d/2-(p.code==='ter22'?5.889:3.384)
    const cap=planet?3.79:r.height-.091
    const y=cap-.448
    k.box(slate,0,y,z,4.136,.698,.123)
    for(const s of both)k.box(steel,1.614*s,cap-.085,z,.027,.268,.026)
    const subtitle=planet?'←  2 этаж     ↑  Информация':'Схема ТЦ  →     ↑  Информация'
    board(r,subtitle,0,y,z+.069,4.039,.602,slate,0,'#fff',true)
    board(r,'Выход   ↑',0,y,z-.069,4.039,.602,slate,Math.PI,'#fff',true)
  }
}
