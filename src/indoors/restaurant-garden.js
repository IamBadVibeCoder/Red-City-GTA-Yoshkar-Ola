import {display,desk} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {plant,kitchen} from './food-display.js'
import {board,picture} from './restaurant-art.js'
import {arcade,pebbles} from './restaurant-decor.js'
import {text} from './press.js'

const pi=Math.PI,sides=[-1,1]
const black=0x1d2121,red=0xc22c1b,steel=0x858d86

// Each hanging frond has one shaded fold. Use the same mesh as the
// upholstery. Hundreds of leaves would be expensive as separate instances.
function frond(m,x,y,z,i,scale){
  const n=3+i%5,c=Math.cos(i*2.39),s=Math.sin(i*2.39)
  const d=.084*Math.sin(i*2.73)
  for(let j=0;j<n;j++){
    const a=scale*(.056-.016*j/n)*(j%2?1:-1)
    const b=y-.067*scale*j,u=x+d*j/n
    const color=[0x92ac45,0x49842d,0x759732,0xadca61,0x397124][(i+j)%5]
    const root=m.point(color,u,b,z)
    const l=m.point(color,u+c*a+s*.029,b-.028,z+s*a-c*.029)
    const v=m.point(color,u+c*a*1.35,b-.113*scale,z+s*a*1.35)
    const r=m.point(color,u+c*a-s*.029,b-.042,z+s*a+c*.029)
    m.quad(root,l,v,r)
  }
}

function halo(r,x,y,z){
  const k=r.kit,m=r.cushions
  const rad=.769
  for(let i=0;i<32;i++){
    const a=i*pi/16
    const u=x+rad*Math.sin(a),v=z+rad*Math.cos(a)
    k.lamp(0xfffbc3,u,y,v,.156,.044,.063,a)
    if(i%8===0)k.box(black,u,(r.height+y)/2,v,.014,r.height-y,.014)
    frond(m,u,y+.012,v,i+2,.84)
    frond(m,u+.045*Math.sin(i),y+.041,v+.052*Math.cos(i),i+31,.61)
  }
}

export function musselPot(k,x,y,z){
  k.rod(red,x,y+.066,z,.209,.118,.209)
  k.rod(black,x,y+.126,z,.217,.015,.217)
  for(const s of sides)k.box(red,x+s*.108,y+.101,z,.055,.027,.059)
  for(let i=0;i<8;i++){
    const a=2.39*i
    k.ball(i%2?0x201e26:0x343038,x+.061*Math.cos(a),y+.151+.015*Math.sin(i),z+.061*Math.sin(a),.039,.094,.051,a,.4)
    if(i%2)k.ball(0xefaa53,x+.073*Math.cos(a),y+.174,z+.061*Math.sin(a),.028,.037,.021)
  }
}

function galley(r){
  const {kit:k,depth:d,zCounter:z}=r
  const back=display(r,0,-d/2),front=display(r,0,z)
  desk(r,black,black,5.48)
  pebbles(front,0,.411,.385,5.422,.599)
  for(let i=-4;i<=4;i++)front.box(black,.652*i,.417,.397,.022,.617,.031)
  for(const s of sides){
    const x=1.583*s
    back.box(steel,x,.512,.317,2.38,1.016,.624)
    back.block(x,.317,2.38,.624)
    kitchen(r,x,1.02,-d/2+.329,1.961,'lunch')
    for(let i=0;i<4;i++){
      const u=x+(i-1.5)*.381
      back.box(black,u,1.873,.369,.304,.019,.443)
      for(let j=0;j<3;j++)back.rod(red,u,1.938+.106*j,.376,.205,.101,.205)
    }
    const a=s*4.706
    back.box(black,a,1.66,.063,3.349,2.716,.101)
    board(r,back,a,1.894,.138,2.622,1.49)
    picture(back,'dish-sea',a,2.785,.15,1.818,.535,s<0?1:0,black)
    plant(back,a,0,.469,1.23)
    back.block(a,.384,.521,.744)
    for(let j=0;j<4;j++)front.rod(red,s*2.14,1.077+.11*j,.019,.191,.107,.194)
    musselPot(k,1.59*s,1.01,z+.081)
    for(const a of [s*2.68,s*.811])front.box(black,a,1.842,-.153,.076,1.663,.08)
  }
  front.box(black,0,2.773,-.159,5.592,.582,.293)
  front.label('seaLetters',552,64,(g,W,H)=>{
    g.fillStyle='#14191b';g.fillRect(0,0,W,H)
    text(g,'МИДИЙНОЕ   МЕСТО',W/2,H/2,W-16,'bold 47px Arial','#efffff')
  },0,2.779,.003,5.374,.536,false)
  front.lamp(0xffebbe,0,2.472,-.058,5.431,.029,.063)
}

export function seaside(r){
  const {kit:k,width:w,depth:d,height:h}=r
  const mesh=r.cushions=surface(r,'Подвесные сады и обивка')
  galley(r)
  for(const s of sides){
    const wall=display(r,s*w/2,0,-s*pi/2)
    for(let j=-1;j<=1;j++){
      const u=j*d/3
      arcade(wall,u,d/3-.058)
      for(const a of sides)wall.box(black,u+a*(d/6-.035),1.656,.128,.071,3.311,.121)
      wall.box(black,u,1.681,.098,.047,3.108,.047)
      wall.box(red,u+s*.847,1.685,.189,.119,3.537,.092,0,.363*s)
      for(const y of [.311,2.441,3.106])wall.box(black,u,y,.112,d/3,.064,.073)
    }
    for(let j=-1;j<=1;j++){
      const x=s*5.261,z=j*3.243+.356
      halo(r,x,3.103,z)
    }
    for(let j=0;j<4;j++){
      const x=s*1.859,z=(j-1.5)*2.471,y=2.69+(j%2)*.157
      k.box(black,x,(h+y)/2,z,.019,h-y,.019)
      k.flare(red,x,y,z,.221,.243,.221)
      k.lamp(0xffdf8d,x,y-.107,z,.15,.051,.15)
    }
    k.box(black,s*3.069,h-.163,0,.429,.186,d)
    for(let j=0;j<128;j++){
      const u=s*3.069+.251*Math.sin(j),z=d*((j+.5)/128-.5)
      frond(mesh,u,h-.236,z,j,1.009)
    }
  }
  const front=display(r,0,d/2,pi)
  for(const s of sides)for(const j of [0,1]){
    const u=s*(2.88+j*2.87)
    arcade(front,u,2.797)
    for(const a of sides)front.box(black,u+a*1.401,1.67,.105,.067,2.896,.072)
    front.box(black,u,2.611,.109,2.787,.05,.077)
  }
}
