import {closedAt} from '../geo/opening-hours.js'
import {display,desk} from './retail-fixtures.js'
import {board} from './food-supermarket-front.js'
import {displayCase,closeGlass,scale} from './food-cases.js'
import {shelfRows} from './food-merchandise.js'

const ivory=0xe6e1d6,mustard=0xe0ae4f,turn=Math.PI*.5
const brown=0x6a4838,steel=0xa7aaa2,black=0x413934

// The side counters have separate opening hours and a shared aisle.
// Placing the interaction point in front of each case allows both paths
// through the room and a direct visit via the shop directory.
function sellerAt(r,seller,menu,s,z,x){
  const spot={seller,menu,station:'screen',x:s*(x-1.024),z,ground:0,yaw:s*turn,prompt:seller.name,
    read(g){
      const info=closedAt(g,r.door,seller)
      if(info)return seller.name+' · '+info.label
      g.ui.counter(this)
      return ''
    }}
  r.objects.push(spot)
  r.hosts.push({x:s*(x+1.018),z,yaw:-s*turn,ground:0,variant:s>0?z>0?11:8:z>0?10:9,
    apron:true,speed:0,phase:.735,seller,job:'outlet',clerkName:'Продавец'})
}

function produce(r,x,z,angle){
  const f=display(r,x,z,angle)
  f.block(0,.01,2.902,.93)
  f.box(brown,0,.341,0,2.853,.681,.851)
  f.box(0x9bba64,0,.541,.429,2.854,.183,.022)
  const shades=[0xc9ae49,0x82ad3e,0xcf4836,0x65934a,0xe29d3c,0x4c8732]
  for(let i=0;i<6;i++){
    const u=(i%3-1)*.924,d=i<3?.212:-.209,y=i<3?.703:.902
    f.box(0x5e803e,u,y-.094,d,.887,.28,.385)
    for(let j=0;j<12;j++){
      const v=d-.094+(Math.floor(j/6)*.162)
      f.ball(shades[i],u+(j%6-2.5)*.136,y+.069+.025*(j%3),v,.126,.136,.134)
    }
    f.box(ivory,u,y+.014,d+.203,.183,.083,.012)
  }
}
function counter(r,shop,menu,x,z,s,offer){
  if(!shop)return
  const y=-s*turn,u=x*s
  const base=display(r,s*(r.width*.5-.088),z,y)
  const fruit=offer==='fruit',milk=offer==='milk',bird=offer==='chicken'
  if(fruit)produce(r,u,z,y)
  else{
    displayCase(r,u,z-s*.72,1.425,y,offer,ivory,3)
    displayCase(r,u,z+s*.72,1.425,y,milk?'cheese':offer,ivory,6)
  }
  const tone=fruit?0x789244:milk?0x8e6e44:bird?0x639a46:0x916337
  const names=fruit?['nuts','cans','juice','juice']:milk?['goat','tub','goat','tub']:
    bird?['meat','meat','meat','cans']:['cans','cookies','bread','cola']
  shelfRows(base,2.97,names,{height:2.136,frame:brown,trim:steel,labels:true})
  base.block(0,.197,3.012,.471)
  board(r,bird?'МЯСО ПТИЦЫ':shop.name.toUpperCase(),s*(x+.341),2.421,z,2.617,.39,tone,y)
  for(const a of [-1,1])r.kit.rod(black,s*(x+.341),2.941,z+a*1.095,.014,.696,.014)
  sellerAt(r,shop,menu,s,z,x)
}

export function festivalHall(r){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=r
  const [,milk,market,poultry,vegetables]=r.door.tenants
  r.objects=[]
  r.hosts=[]
  for(let i=0;i<13;i++)k.box(steel,(i-6)*.682,h-.018,0,.016,.027,d)
  for(let j=0;j<21;j++)k.box(steel,0,h-.021,(j-10)*.609,w,.028,.017)
  for(const x of [-2.046,0,2.046])for(const a of [-4.566,-2.131,.305,2.741,5.177]){
    k.box(ivory,x,h-.049,a,.648,.061,.589)
    k.lamp(0xfffdf7,x,h-.084,a,.608,.016,.547)
  }
  k.box(mustard,0,h/2,-d*.5+.042,w,h,.067)
  const f=display(r,0,-d*.5+.099)
  shelfRows(f,w-.5,['cans','meat','meat','bread','juice'],{height:2.263,frame:brown,trim:steel,labels:true})
  f.block(0,.234,w-.5,.49)
  board(r,'ЙОЛА-МАРКЕТ',0,2.583,-d*.5+.249,3.17,.449,0x852c25)
  desk(r,0xa8593a,ivory,1.628)
  displayCase(r,-1.991,z,2.183,0,'cuts',ivory,3)
  displayCase(r,1.991,z,2.183,0,'sausage',ivory,6)
  scale(k,.471,1.008,z-.046)
  const x=2.224
  counter(r,milk,'cheese',x,-1.198,1,'milk')
  counter(r,poultry,'fresh',x,-1.198,-1,'chicken')
  counter(r,market,'market',x,1.933,1,'pastry')
  counter(r,vegetables,'stall',x,1.933,-1,'fruit')
  closeGlass(r)
  for(const s of [-1,1]){
    const f=display(r,s*3.48,4.489,-s*turn)
    f.block(0,.028,1.744,1.03)
    f.box(s<0?0x921f28:ivory,0,.416,0,1.684,.772,.984)
    f.box(0xf6f5e8,0,.824,0,1.765,.077,.998)
    for(const a of [-1,1])f.box(0x98b1c2,a*.425,.873,0,.797,.025,.832)
    f.box(black,0,.257,.494,1.536,.206,.019)
    f.box(0xd0cdc4,0,.319,.526,.341,.158,.029)
  }
}
