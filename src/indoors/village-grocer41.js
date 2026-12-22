import {board} from './food-supermarket-front.js'
import {print,text} from './press.js'

const steel=0x9ca5a5,black=0x212324,both=[-1,1]
const yellow=0xf4ca19

function bird(r,right){
  const {kit:k,height:h,zCounter:z}=r
  // The posts sit entirely inside the end of each shelving run. They
  // introduce no collision proxies in the open space between the shelves.
  const front=r.depth/2-5.62,span=5.506
  const vz=front-1.144
  for(const s of both){
    const u=s*span/2
    k.box(yellow,u,h*.5,vz,.861,h,.709)
    k.box(steel,u,.393,vz,.883,.786,.721)
    k.box(black,u,2.351,vz+.371,.619,.737,.049)
    board(r,s>0?'АКЦИЯ':'ЧИЖИК',u,2.344,vz+.399,.574,.269,yellow,0,black)
  }
  const y=h-.287
  k.box(black,0,y,vz,span+.872,.318,.138)
  for(const s of both)
    board(r,'НОВИНКИ!     НОВИНКИ!     КАЖДЫЙ ЧЕТВЕРГ!',0,y,vz+s*.073,span-.933,.269,0xe75099,s>0?0:Math.PI,0x292234)
  const x=right?1.272:-1.272
  k.box(black,0,.532,z+.425,3.54,.746,.028)
  k.box(yellow,0,.36,z+.462,3.519,.401,.038)
  k.box(black,x,1.127,z+.244,.204,.171,.227,0,0,-.414)
  k.lamp(0xf6d459,x,1.228,z+.28,.166,.024,.123,0,0,-.417)
  for(let i=0;i<4;i++)k.box(steel,x-.069+i*.047,1.175,z+.354,.03,.021,.022,0,0,-.414)
  print(r,'bird-price',216,175,(g,W,H)=>{
    g.fillStyle='#ffcd12';g.fillRect(0,0,W,H)
    const words=right?['НИЗКИЕ','ЦЕНЫ','ВЫСОКОЕ','КАЧЕСТВО']:['СЛЕДИТЕ','ЗА НОВЫМИ','ЦЕНАМИ']
    words.forEach((v,i)=>text(g,v,16,27+36*i,W-27,'900 30px Arial',black,'left'))
  },-x,1.747,z-1.433,.924,.819,0)
}

function register(r){
  const {kit:k,zCounter:z}=r
  k.box(0xc1342c,0,.485,z+.418,3.536,.796,.045)
  k.box(steel,0,.897,z+.449,3.611,.109,.052)
  k.box(black,1.083,1.202,z,.539,.381,.137,0,0,-.181)
  k.lamp(0xb9c5e1,1.081,1.225,z+.071,.472,.291,.009,0,0,-.181)
  // Small red basket at the foot of the counter, within its collision box.
  k.box(0xc42e29,-1.15,1.041,z+.058,.505,.037,.348)
  for(const sign of both){
    for(let i=0;i<10;i++)
      k.box(0xc42e29,-1.371+i*.049,1.133,z+.058+sign*.17,.023,.174,.02)
    k.box(0xc42e29,-1.15,1.22,z+.058+sign*.17,.511,.034,.027)
    k.box(0xbf221f,-1.15+sign*.249,1.128,z+.058,.022,.205,.356)
  }
}

function farmer(r){
  const k=r.kit
  // Self-check screen and barcode reader, on the same counter as payment.
  const z=r.zCounter
  k.box(black,-1.211,1.366,z,.509,.639,.13)
  k.lamp(0xd4dedb,-1.211,1.398,z+.068,.461,.509,.014)
  k.box(0xc62927,-1.211,1.564,z+.083,.429,.106,.017)
  k.box(black,-1.211,1.077,z+.137,.381,.065,.197)
}

export function villageGrocer(r){
  const unit=r.profile.unit
  if(unit==='birdS'||unit==='birdZ')bird(r,unit==='birdS')
  else if(unit==='five')register(r)
  else if(unit==='magnet')farmer(r)
}
