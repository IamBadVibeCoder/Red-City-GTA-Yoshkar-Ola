import {fixture} from './fixtures.js'
import {sign} from './finish.js'
import {greens} from './branches.js'

const ivory=0xe8e5de,steel=0x757b7c,coal=0x232424,bone=0xe6e1d8,wood=0xb89062,moss=0x4c7836
const plank=0xcca16a
export function directory(layout) {
  const links=layout.portals=[]
  const units=layout.directory=[]
  for(const d of layout.door.b.doors||[]){
    for(const t of d.tenants){
      if(t===layout.tenant||t.type==='residential'||t.streetAccessOnly)continue
      units.push({door:d,tenant:t})
    }
  }
  if(!units.length||!layout.profile)return
  // A directory on both sides of the entrance supports destinations that
  // are not visible in the small playable slice of the shopping centre.
  const slim=layout.profile.narrowFront
  const n=units.length
  const noun=n%100>10&&n%100<15?'заведений':n%10===1?'заведение':n%10>1&&n%10<5?'заведения':'заведений'
  for(const s of [-1,1]){
    const x=s*(slim?1.927:3.12),z=layout.depth/2-(slim?.363:2.27),k=layout.kit
    k.box(coal,x,.103,z,.79,.206,.474)
    k.box(0x505150,x,.839,z,.633,1.598,.285)
    k.box(coal,x,1.555,z,.865,.995,.284)
    for(const face of [-1,1]){
      const angle=face===1?0:Math.PI
      sign(layout,x,1.595,z+.147*face,.792,.744,angle,0x353837,'Справочная',n+' '+noun)
      k.lamp(0xe4c484,x,1.115,z+.148*face,.79,.037,.019)
    }
    layout.block(x,z,.83,.463)
    links.push({x,z,r:1.689,title:'Список заведений'})
  }
}
function tenant(layout,name){
  return layout.directory.find(e=>e.tenant.name===name)
}
function hang(room,x,z,y,w,h,tone,title,note=''){
  const {kit:k,height:top}=room
  const gap=top-y-h/2
  for(const s of [-1,1])k.box(coal,x+w*.39*s,top-gap/2,z,.028,gap,.028)
  k.box(coal,x,y,z,w+.097,h+.081,.152)
  for(const face of [-1,1])sign(room,x,y,z+.08*face,w,h,face===1?0:Math.PI,tone,title,note)
}
export function marketBooth(room,index,x,z,w,theme){
  const k=room.kit
  k.box(0x544d42,x,1.438,z,w,2.876,.105)
  // Small jars, tea boxes and paper bags against the back of the stall.
  for(let j=0;j<2;j++){
    const y=1.167+j*.467
    k.box(plank,x,y,z+.168,w-.175,.056,.335)
    const n=14
    for(let i=0;i<n;i++){
      const left=x+w*((i+.5)/n-.5)
      const tone=[0xc9a14f,0x905837,0x85352e,0x91773e,0x687341][(j+index+Math.floor(i/4))%5]
      const h=.208+((i%3+j)%2)*.078
      k.box(tone,left,y+h*.5+.027,z+.161,.186,h,.183)
      k.box(0xe4d8bc,left,y+h*.51+.026,z+.255,.151,.078,.008)
    }
  }
  k.box(theme,x,2.502,z+.324,w,.642,.737)
  k.lamp(0xffe6c6,x,2.112,z+.59,w-.111,.053,.141)
  for(const s of [-1,1]){
    k.box(coal,x+s*w*.491,1.435,z+.552,.091,2.848,1.132)
    k.box(coal,x+s*w*.47,1.117,z+1.04,.068,2.202,.061)
  }
  const categories=['Дары леса','Выпечка','Яблоки','Овощи','Молоко','Сыры','Мёд','Ягоды','Груши','Зелень','Виноград','Фрукты']
  const label=categories[index]
  sign(room,x,2.486,z+.702,w-.06,.582,0,theme,label)
  const kind=index===1?'bakery':index===4||index===5?'dairy':index===6?'grocery':'produce'
  fixture({...room,shop:{category:kind}},x,.698+z,w-.081,index)
  k.box(coal,x,.326,z+1.173,w,.654,.048)
  const beams=24
  for(let i=0;i<beams;i++){
    k.box(i%2?plank:wood,x+w*((i+.5)/beams-.5),.331,z+1.203,w/beams*.874,.597,.031)
  }
  k.box(coal,x,.676,z+1.219,w,.051,.056)
  room.block(x,z+.588,w,1.399)
}

export function bazaar(room){
  const {kit:k,height:h}=room
  let index=0
  for(let row=0;row<3;row++){
    const z=5.8-row*6.28
    const tone=[0xc4701c,0x4f8236,0xc3781c][row]
    for(const s of [-1,1]){
      const col=s*7.352
      k.box(bone,col,h/2,z,.703,h,.703)
      for(let j=0;j<7;j++){
        for(const t of [-1,1])k.box(moss,col,.534+.519*j,z+.366,.409,.035,.038,0,t*Math.PI*.25)
      }
      room.block(col,z,.741,.741)
      marketBooth(room,index++,s*4.44,z,4.35,tone)
      marketBooth(room,index++,s*10.36,z,4.65,tone)
      hang(room,s*3.13,z+1.413,3.514,1.395,.787,tone,'Ряд '+(row+1))
      k.box(coal,s*12.39,.742,z+1.694,.271,1.484,.297)
      greens(k,s*12.39,1.489,z+1.694,1.16)
      room.block(s*12.39,z+1.694,.34,.34)
    }
  }
  const names=['Мука и фартук','Йола-маркет','Тарелка','Пятёрочка']
  for(let i=0;i<4;i++){
    const x=(i<2?-1:1)*(5.53+4.543*(i%2)),z=-12.52
    k.box(coal,x,1.453,z,4.136,2.906,.756)
    for(const s of [-1,1]){
      k.box(0xb3b6ad,x+s*.695,1.121,z+.417,1.307,2.202,.077)
      k.box(0x455b52,x+s*.695,1.163,z+.465,1.251,1.898,.034)
      k.box(0xd0cec7,x+s*.217,1.193,z+.504,.045,.505,.039)
    }
    sign(room,x,2.528,z+.395,3.786,.512,0,coal,names[i])
    room.block(x,z,4.152,1.053)
    const unit=tenant(room,names[i])
    if(unit)room.portals.push({...unit,x,z:z+1.335,r:1.754})
  }
  hang(room,0,10.02,3.69,5.483,.85,0x393e42,'1 этаж  ·  Продукты','2 этаж   Промтовары')
}
