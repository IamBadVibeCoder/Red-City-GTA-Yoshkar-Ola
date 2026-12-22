import {Wall} from './masonry.js'
import {edge} from '../geo/blocks.js'

// Red and white profiled steel, a higher flower window to the north,
// the red door and low display adjoining the open passenger bay.
export function kirovaFlowers(g,b,detail){
  const front=edge(b.p,2),L=front.length
  const w=new Wall(g.use('plain'),front.x,front.z,front.angle)
  const {u,end,base}=b.kirova66
  const white=0xece9df,red=0xa63829,glaze=0x594333,steel=0x8c9495,depth=3.28
  const sign=(text,x,y,d,width,height,bg,ink)=>g.sign(text,...w.point(x,y,d),
    front.nx,front.nz,width,height,bg,ink)
  w.box(white,L*.5,(base+b.h)*.5,-depth*.5,L,b.h-base,depth)
  w.box(white,end*.5,base*.5,-depth*.5,end,base,depth)
  w.box(0x958d82,(L+end)*.5,base*.5,-3.216,L-end,base,.128)
  w.box(white,L-.052,base*.5,-1.576,.104,base,3.152)
  w.box(0xc8c3b4,L*.5,b.h+.014,-1.64,L+.083,.066,3.402)
  w.rect(red,4.36,1.874,.008,8.48,2.833)
  w.rect(red,(8.57+L)*.5,2.761,.011,L-8.57,.304)
  w.rect(white,.902,1.48,.016,1.621,2.819)
  w.rect(white,4.367,.306,.022,8.498,.539)
  // Two deep glazed sections flank the single-leaf door.
  for(const [a,c,y,h,n] of [[1.87,6.11,1.591,2.077,3],[9.67,12.84,1.25,2.346,2]]){
    w.rect(white,(a+c)*.5,y,.04,c-a+.091,h+.077)
    const span=(c-a)/n
    for(let i=0;i<n;i++)w.rect(glaze,a+(i+.5)*span,y,.051,span-.049,h-.042)
    w.rect(white,(a+c)*.5,y+.323,.062,c-a,.039)
    if(a>8)w.rect(white,(a+c)*.5,.748,.064,c-a,.051)
  }
  w.rect(0x843328,u,1.212,.049,1.452,2.411)
  w.rect(red,u,1.212,.059,1.306,2.34)
  for(const [y,h] of [[.504,.714],[1.455,.956],[2.12,.194]])
    w.rect(0x323535,u,y,.068,1.128,h)
  w.box(white,u,1.139,.091,1.223,.092,.064)
  w.box(0xc4c2b9,(end+L)*.5,.426,-2.716,L-end-.902,.078,.464)
  for(const x of [end+.67,L-.68])w.box(steel,x,.204,-2.718,.083,.408,.406)
  sign('ЦВЕТЫ',1.564,2.949,.105,2.193,.556,'#943123','#fff9ec')
  sign('24 часа',3.54,2.952,.107,1.373,.513,'#f8f6df','#39783b')
  if(!detail)return
  const f=new Wall(g.use('details'),front.x,front.z,front.angle)
  f.box(0xe0dcd2,u,.044,.086,1.456,.086,.173)
  f.box(steel,u-.477,1.114,.144,.032,.346,.082)
  f.rect(white,u-.458,1.757,.082,.162,.213)
  for(let i=0;i<32;i++)f.rect(0xbcbab2,.219+i*.261,.296,.046,.014,.512)
  for(let i=0;i<11;i++)f.rect(0xbec0b4,end+.22+i*.332,1.349,-3.142,.026,2.429)
  for(const y of [.35,1.24,2.24])f.box(0x787468,(end+L)*.5,y,-3.11,L-end,.046,.048)
  for(let j=0;j<4;j++)f.box(0x996543,(end+L)*.5,.481,-2.882+j*.11,L-end-.86,.044,.089)
  // Bouquets on the sill and in the right-hand display.
  for(let i=0;i<13;i++){
    const x=i<8?2.16+i*.519:9.96+(i-8)*.614
    const base=i<8?.623:.824
    f.rect(0x547451,x,base+.101,.082,.105,.197)
    for(let j=-1;j<=1;j++){
      f.ring([0xe39c8b,0xe6a638,0xd9565d,0xc0adcf][(i+j+1)%4],
        x+j*.071,base+.203+(j===0?.064:0),.087+.002*j,.073,0,6)
    }
  }
  sign('14/1',.897,2.239,.057,.56,.248,'#1b4573','#ffffff')
}
