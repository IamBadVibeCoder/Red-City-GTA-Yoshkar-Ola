import {sign} from './finish.js'
import {desk,display} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {seat,curtain} from './inn-fabric.js'
import {pot,pendant,coffeeTable,painting,settee,localMap,ink,ivory,gold,walnut,oak,lit,both} from './inn-fit.js'

const pi=Math.PI

function lift(room,s){
  const {depth:d,width:w,profile:p}=room
  const side=w*.5,origin=(side-.954)*s
  const k=display(room,origin,-d/2)
  const metal=p.code==='rubiton'?gold:0x93877a
  k.box(metal,0,1.214,.073,1.638,2.426,.143)
  k.box(ink,0,1.128,.162,1.477,2.25,.063)
  for(const a of both){
    k.box(p.code==='rubiton'?0x332c28:0x635c52,.363*a,1.109,.199,.708,2.204,.033)
    k.box(metal,a*.672,1.126,.223,.022,2.182,.016)
  }
  k.box(ink,0,2.362,.172,.434,.158,.031)
  sign(room,origin,2.362,-d/2+.198,.382,.121,0,ink,'1   •   ▲')
  k.box(ink,-s*.868,1.251,.182,.128,.362,.078)
  k.lamp(0xa6ecbe,-s*.868,1.319,.225,.053,.059,.009)
}

function hotelDesk(room,style){
  const {width:w,depth:d,height:h,profile:p,zCounter:z}=room
  const az=style==='azimut',ru=style==='rubiton',ver=style==='vernissage',wide=w>10
  const width=wide?4.119:ver?3.21:2.735
  const label=az?'AZIMUT':ru?'RUBITON':room.scene.name
  const back=display(room,0,-d/2)
  const counter=display(room,0,z)
  desk(room,ru||ver?ivory:az?0x9d6943:walnut,ru?0x23211f:ivory,width,az||ver)
  const trim=ru?ink:ver?gold:0xbc884e
  const borderColor=az?0xa67042:ru?0xe9e5dd:ver?0x582e1d:0xd9c4a4
  back.box(borderColor,0,1.644,.075,width+.21,3.261,.15)
  if(az){
    for(let i=-21;i<=21;i++){
      const c=[0xb3825b,0x966942,0xb97f4d][(i+21)%3]
      counter.box(c,i*.096,.539,.381,.073,.809,.048)
      back.box(c,i*.098,1.621,.147,.079,3.24,.058)
    }
    for(const s of both)for(let i=0;i<10;i++){
      const a=i/9*pi
      counter.box(oak,width*.5*s+.356*Math.sin(a)*s,.535,.364*Math.cos(a),.101,.803,.05,a*s)
    }
    counter.lamp(lit,0,.138,.42,width-.024,.053,.031)
    for(let i=0;i<29;i++){
      const x=(i-14)*.113,y=2.996+.102*Math.cos(i*.47)
      back.lamp(0xfff9d1,x,y,.311,.133,.04,.034)
    }
  }else if(ru){
    counter.box(ink,0,.528,.401,1.777,.694,.023)
    for(const s of both){
      const ps=[[.886,.182],[1.874,.876],[.886,.876]].map(([x,y])=>room.fabric.point(ink,...counter.point(s*x,y,.416)))
      room.fabric.tri(...ps)
      counter.box(gold,s*1.391,.528,.421,1.212,.027,.02,0,s*.608)
    }
    for(let i=0;i<11;i++){
      const x=2.13+(i%6)*.344
      for(const s of both)back.box(i%2?0xa18f6d:0xe9e1d7,s*x,1.654,.093,.341,3.282,.128)
    }
    for(const s of both)for(let j=0;j<3;j++)
      back.box(gold,s*(2.14+.438*j),1.69,.176,.04,3.431,.026,0,-.478*s)
  }else if(ver){
    for(let i=-2;i<=2;i++){
      const x=i*.611
      counter.box(0xdac6a9,x,.477,.383,.562,.697,.023)
      counter.box(ivory,x,.478,.405,.532,.672,.032)
      counter.box(gold,x,.478,.424,.186,.186,.012,0,.785)
      counter.box(ivory,x,.478,.435,.169,.169,.014,0,.785)
    }
  }else{
    for(let i=-2;i<=2;i++)counter.box(oak,i*.258,.419,.379,.219,.46,.033)
    counter.box(trim,0,.966,.401,width-.011,.021,.023)
  }
  const main=az?0x8c532f:ru?0x262524:p.accent
  const y=2.366,span=width-.149
  back.box(main,0,y,.216,span,.748,.064)
  back.lamp(lit,0,y-.388,.224,span,.026,.072)
  sign(room,0,y,-d/2+.252,span-.018,.715,0,main,label,'Размещение')
  // Bell, leaflets and a tray for returned keys at arm's reach.
  counter.rod(walnut,.393,1.038,.246,.136,.041,.136)
  counter.ball(gold,.393,1.075,.246,.133,.085,.133)
  counter.rod(gold,.393,1.128,.246,.031,.039,.031)
  counter.box(ink,.958,1.047,.118,.41,.068,.254)
  for(let i=0;i<3;i++)counter.box(i===2?ivory:trim,.868+.074*i,1.091+.007*i,.112,.156,.013,.106,i*.28)
  for(let i=0;i<8;i++)counter.box(i%2?p.accent:ivory,-1.052+.005*i,1.029+.011*i,.19,.218,.009,.241,.124*i)
  if(w>8.34){
    lift(room,-1)
    lift(room,1)
  }
  for(const s of both)pot(room,s*(w/2-.631),z+.566,!wide)
  for(const s of both){
    const edge=(width/2-.298)*s
    back.rod(walnut,edge,1.211,.244,.191,.064,.191,0,0,pi/2)
    back.rod(0xe4c397,edge,1.212,.277,.155,.026,.154,0,0,pi/2)
  }
  if(!az)for(const s of both)pendant(room.kit,s*.91,h,z,ver?'crystal':'brass',.817)
}

function waterfall(k,y){
  k.box(ink,0,y,.119,3.873,2.779,.138)
  k.label('waterfall',402,291,(c,w,h)=>{
    let state=104
    const random=()=>((state=Math.imul(state,35173)+7681>>>0)/4294967296)
    const grad=c.createLinearGradient(0,0,0,h)
    for(const [a,b] of [[0,'#1c362a'],[.47,'#315d54'],[.66,'#83bdaf'],[1,'#236770']])grad.addColorStop(a,b)
    c.fillStyle=grad;c.fillRect(0,0,w,h)
    for(let i=0;i<490;i++){
      c.fillStyle=['#486636','#233a2a','#598050','#7f9252'][i%4]
      c.beginPath();c.arc(w*random(),random()*95,4+12*random(),0,Math.PI*2);c.fill()
    }
    for(let i=0;i<267;i++){
      const start=i%3,offset=[35,142,252][start],top=[79,58,87][start]
      const x=offset+Math.sin(random()*1.572)*(start===1?101:86)
      const y=top+random()*11
      c.fillStyle=['#b5cfd557','#d5ecfb3f','#fcffe361'][i%3]
      c.fillRect(x,y,1+random()*5,180-y+random()*17)
      c.fillRect(x-9,173+random()*21,random()*24,random()*8)
    }
    for(let i=0;i<454;i++){
      c.fillStyle=['#e1f4ef53','#3662548e','#8fcfbe78'][i%3]
      c.fillRect(random()*w,182+random()*120,random()*28,random()*2.41)
    }
  },0,y,.192,3.736,2.682,false)
}

function panelled(room,x,s){
  const {depth:d,height:h,profile:p}=room
  const side=display(room,s*x,0,-s*pi/2)
  const l=d*.5-1.143
  if(p.code==='rubiton'){
    for(let i=-8;i<9;i++){
      const u=i*.761
      side.box(i%5===0?0x362e28:i%3===0?0xe5ddd4:0xcbac7d,u,h*.5,.087,.757,h-.04,.159)
      side.box(0x443f3b,u+.364,h*.5,.177,.034,h-.051,.041)
    }
    for(let i=-3;i<4;i++){
      const a=i*.753
      side.box(0xc1945f,a,1.755,.196,.13,3.411,.076,0,i%2?-.426:.426)
      const [x,y,z]=side.point(a,1.755,.239)
      room.kit.box(lit,x,y,z,.041,3.413,.023,side.yaw,i%2?-.426:.426,0,false)
    }
  }else if(p.code==='azimut'){
    const n=Math.floor(l/.131)
    side.box(0x744a33,0,h/2,.063,l*2,h-.036,.126)
    for(let i=-n;i<=n;i++)side.box(i%3?oak:0xa16e4b,i*.131,h/2,.14,.118,h-.025,.058)
    if(s===1)waterfall(side,1.942)
    else localMap(side,0,1.817,1.744,.261)
  }else if(p.code==='vernissage'){
    side.label('damask',124,146,(c,w,h)=>{
      c.fillStyle='#773b27';c.fillRect(0,0,w,h)
      c.fillStyle='#b97651';c.save();c.translate(w/2,h/2)
      for(let j=0;j<8;j++){
        c.beginPath();c.ellipse(0,31,8,22,.114,0,pi*2);c.fill()
        c.beginPath();c.ellipse(5,13,5,12,.473,0,pi*2);c.fill()
        c.rotate(pi/4)
      }
      c.restore()
    },0,1,.047,.551,.719)
    for(let i=-7;i<=7;i++)for(let j=0;j<5;j++)side.label('damask',124,146,null,i*.588,.418+j*.721,.071,.591,.724)
    painting(side,0,1.882,1.241,1.461,8,.159)
  }else{
    for(let i=0;i<2;i++)painting(side,i*2.091-1.06,1.846,.911,1.212,(room.seed+5*i+s) % 17)
  }
}

function seating(room,x,s){
  const {profile:p,depth:d,fabric:m}=room
  const az=p.code==='azimut',ru=p.code==='rubiton'
  const center=az||ru?.763:.479
  if(az){
    for(const t of both){
      const a=display(room,(x-1.129)*s,center+t*.984,-s*pi/2-t*s*.41)
      seat(m,a,t===s?0x293d53:ivory,0,0,true,.984)
      a.block(0,.02,.748,.759)
      if(t===s){
        const [u,,v]=a.point(0,0,.048)
        const guests=room.waiting??=[]
        guests.push({x:u,z:v,variant:s>0?25:4,speed:0,yaw:pi-a.yaw,
          phase:s>0?1.29:2.08,seated:.486})
      }
    }
  }else{
    const color=p.code==='vernissage'?0x51271d:ru?0xf0dcc0:p.seat
    settee(m,display(room,s*(x-.77),center,-s*pi/2),color,p.code==='vernissage')
  }
  if(x>3.78)coffeeTable(room,s*(x-(az?2.081:1.817)),center,ru)
  if(d>10.9)pot(room,(x-.72)*s,center+2.199)
  if(d>14.45){
    const a=display(room,s*(x-1.071),center+3.546,-s*pi*.61)
    seat(m,a,ru?0xe4c3a0:p.seat,0,0,true)
    a.block(0,0,.747,.795)
  }
}

export function innLobby(room){
  const {kit:k,width:w,depth:d,height:h,profile:p}=room
  const az=p.code==='azimut',ru=p.code==='rubiton'
  room.fabric=surface(room,'Мягкая мебель в фойе')
  hotelDesk(room,p.code)
  for(const s of both){
    panelled(room,w/2,s)
    seating(room,w/2,s)
    if(ru){
      for(let j=0;j<5;j++)k.box(j%2?0xb78b4a:0x332c26,s*(1.654+.272*j),.006,0,.267,.009,d-.539)
    }
    if(!az&&!ru&&w>9.421)curtain(room.fabric,display(room,0,d*.5-.38,pi),p.drape,s*(w*.5-.613),1.653,.974,3.159,true)
  }
  const rows=Math.max(2,Math.floor(d/3.3))
  for(let i=0;i<rows;i++){
    const z=(i+.5)*d/rows-d*.5
    if(az)k.box(ink,0,h-.097,z,w,.177,.123)
    for(const s of both){
      if(ru){
        k.box(ink,s*w*.191,h-.048,z,3.891,.093,.167)
        k.lamp(0xfff9ed,s*w*.191,h-.107,z,3.782,.029,.116)
      }else if(p.code==='vernissage'){
        if(s===-1)pendant(k,0,h,z,'crystal',.482)
      }else{
        k.box(ink,s*w*.255,h-.094,z,.435,.165,.391)
        k.lamp(lit,s*w*.255,h-.181,z,.358,.023,.331)
      }
    }
  }
  room.fabric.finish()
}
