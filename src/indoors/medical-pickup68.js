import {print,text} from './press.js'
import {sign} from './finish.js'
import {greens} from './branches.js'

const white=0xf0ede5,blue=0x165ca1,walnut=0xc59865,ash=0x3d3b39,half=Math.PI/2

// The two photos facing the counter and the packing table share the
// window with the vertical blind. The stalls are on the opposite wall.
export function medicalPickup(r,booth){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=r
  const side=w*.5,back=-d*.5
  k.box(ash,0,h*.5,back+.023,w,h,.043)
  sign(r,.112,2.117,back+.052,2.178,.695,0,ash,'Ozon')
  k.box(0x2e2e2d,-side+.804,1.083,back+.057,1.174,2.167,.052)
  for(let i=0;i<12;i++)
    k.box(i%2?0x514b49:0x615955,-side+.276+i*.096,1.062,back+.096+i%2*.019,.114,2.124,.043)
  k.box(white,0,.393,z,1.968,.787,.668)
  k.box(white,.586,.901,z+.219,.796,.386,.216)
  k.box(0xe5d5ba,0,.796,z,1.99,.034,.686)
  for(let i=0;i<22;i++){
    const c=[0xb68e5f,0xcda675,0xd1a878,0xc8a272,0xc29969][i%5]
    k.box(c,-.939+i*.073,.432,z+.343,.074,.611,.031)
  }
  k.box(0x8e6e4c,-.522,.432,z+.363,.008,.61,.006)
  k.box(0x444549,.472,.92,z-.052,.461,.262,.064)
  k.box(blue,.829,1.2,z+.212,.195,.275,.032)
  sign(r,.829,1.199,z+.232,.19,.272,0,blue,'Ozon','Получение')
  k.box(0x292b33,-.591,.835,z+.069,.204,.039,.096)
  k.lamp(0x448ecc,-.591,.855,z+.069,.15,.008,.067)
  r.block(0,z,1.993,.714)
  greens(k,1.393,0,z+.199,1.39)
  r.block(1.393,z+.199,.448,.431)

  // A slatted cover beneath the window and the small cast-iron radiator
  // next to the door have separate collision volumes.
  const length=3.332,x=side-.113
  for(let j=0;j<39;j++){
    const at=back+.184+j*length/39
    k.box([0xe5dfd4,0xe8e5de,0xdcd9d0][j%3],x,1.72,at,.026,2.492,.094,.418)
  }
  k.box(white,x,2.998,back+1.794,.145,.096,length+.093)
  k.box(0x635c51,x,.244,back+1.794,.154,.415,length+.08)
  for(let i=0;i<4;i++)k.box(white,x-.087,.098+i*.124,back+1.794,.064,.071,length+.09)
  for(const a of [-1,0,1])k.box(white,x-.114,.251,back+1.794+a*1.677,.063,.501,.073)
  r.block(x,back+1.794,.255,length+.078)
  for(let i=0;i<6;i++)k.box(0xf6b52c,side-.417-i*.127,.371,d*.5-.149,.076,.586,.216)
  for(const y of [.123,.619])k.box(0xc49330,side-.765,y,d*.5-.149,.956,.066,.136)
  r.block(side-.765,d*.5-.149,.969,.288)
  const t=d*.5-1.621
  print(r,'ozmed-order',246,456,(g,W,H)=>{
    g.fillStyle='#cec9c6'
    g.fillRect(0,0,W,H)
    g.fillStyle='#c52970'
    g.beginPath()
    g.moveTo(12,0);g.lineTo(W,0);g.lineTo(W,H);g.lineTo(91,H)
    g.fill()
    g.translate(144,214)
    g.rotate(Math.PI*.5)
    text(g,'ОТКРОЙ НОВОЕ',0,0,H*.734,'bold 30px Arial')
  },side-.046,1.426,t,1.322,2.852,-half,false)
  k.box(walnut,side-.33,.913,t,.618,.038,1.18)
  for(const a of [-1,1])for(const b of [-1,1])k.rod(0x838484,side-.33+a*.248,.447,t+b*.516,.036,.892,.036)
  r.block(side-.33,t,.618,1.186)
  k.box(blue,side-.327,1.054,t-.372,.023,.255,.19)
  sign(r,side-.341,1.062,t-.375,.19,.248,-half,blue,'Ozon')
  k.box(blue,side-.036,1.55,t+.943,.059,.658,.71)
  for(let i=0;i<5;i++)k.box(white,side-.072,1.676-.279*Math.floor(i/3),t+.727+i%3*.213,.017,.244,.191)

  const start=z+1.945
  k.box(blue,-side+.024,h*.572,start+.572,.044,h*.856,1.198)
  for(let i=0;i<2;i++)booth(r,-1,start+1.109*i,true,i)
  const seat=start+2.238
  r.block(-side+.338,seat,.637,1.043)
  k.box(walnut,-side+.338,.209,seat,.635,.413,1.042)
  k.box(0x204799,-side+.338,.438,seat,.636,.062,1.043)
  sign(r,-side+.045,1.472,seat,.637,.806,half,0x252731,'Ozon','Проверка заказа')
  for(const u of [-1.144,1.144]){
    k.rod(ash,u,h-.161,-.068,.016,.319,.016)
    k.flare(white,u,h-.394,-.068,.165,.211,.165)
    k.lamp(0xfffbef,u,h-.494,-.068,.168,.026,.168)
  }
}
