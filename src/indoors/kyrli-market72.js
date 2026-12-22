import {display} from './retail-fixtures.js'
import {board,lane} from './food-supermarket-front.js'
import {locker,prizeBox,terminal} from './lieb-hall65.js'
import {autumn} from './graphics.js'

const pi=Math.PI,cream=0xe6e1d5,frame=0x9b9b93,blue=0x13467e,black=0x39383e,green=0x287449

// Ples is visible inside the vestibule. Its street threshold is retained
// as well, so saved tills and the original household store keep their IDs.
function household(r,x){
  const door=r.door.b.doors.find(d=>d.kyrli72?.key==='ples')
  if(!door)return
  const tenant=door.tenants[0]
  r.directory=[{door,tenant}]
  r.portals=[{door,tenant,x,z:r.depth/2-1.487,r:1.291,ground:0}]
  const f=display(r,x,r.depth/2,pi)
  f.box(0xd0c3a9,0,1.482,.071,5.234,2.973,.109)
  f.box(0xd4cab5,0,1.304,.141,3.876,2.563,.051)
  f.box(blue,0,2.544,.223,5.201,.623,.173)
  board(r,'ПЛЁС',x,2.558,r.depth/2-.322,2.093,.531,blue,pi)
  for(const s of [-1,1]){
    board(r,s>0?'БЫТОВАЯ ХИМИЯ':'КОСМЕТИКА',x+s*1.831,2.55,r.depth/2-.321,1.418,.296,blue,pi)
    f.box(frame,2.231*s,1.112,.294,.577,2.214,.406)
    for(let i=0;i<5;i++){
      f.box(cream,2.219*s,.273+i*.37,.483,.559,.04,.282)
      for(let j=0;j<4;j++){
        const c=[0x9da764,0xbf9684,0x6979ae,0xeccf86][(j+i)%4]
        f.rod(c,2.223*s+(j-1.5)*.136,.446+i*.37,.491,.096,.288,.11)
      }
    }
  }
  for(let i=-1;i<6;i++)for(let j=-1;j<5;j++){
    const c=[0xe8cda7,0xbfbb9c,0xa0b393,0x9b8788,0xc0c1a8][(i+j+7)%5]
    f.box(c,(i-2)*.49,.909+.208*j,.181,.479,.178,.017)
  }
  for(let i=0;i<7;i++)f.box(cream,0,.571+.208*i,.211,3.403,.026,.067)
  for(let j=0;j<9;j++)for(const s of [-1,1]){
    f.box(0x656369,j*.339-1.356,.023,.541,.026,.022,.616,pi*.25*s)
  }
  f.box(0xe4cfa8,1.536,.496,.398,.659,.986,.429)
  f.block(0,.277,5.197,.571)
}

function atm(r,x){
  const f=display(r,x,r.depth/2,pi)
  f.box(black,0,1.167,.256,.954,2.323,.472)
  f.box(0xead052,0,.538,.379,.956,1.023,.669)
  f.box(0x161b1f,0,.738,.72,.461,.057,.032)
  f.lamp(0xabb9c5,0,1.486,.5,.715,.49,.033)
  f.box(0x73736e,0,1.085,.582,.583,.074,.37)
  for(const i of [-1,0,1])for(const j of [-1,0,1])
    f.box(black,.066*i,1.131,.619+.043*j,.049,.025,.039)
  board(r,'Т-БАНК',x,2.055,r.depth/2-.52,.905,.257,0xf6d34d,pi,'#231b10')
  f.block(0,.41,.969,.793)
}

export function kyrliMarket72(r,rack){
  const d=r.depth/2,k=r.kit,main=r.door
  for(const s of [-1,1]){
    k.box(frame,s*.619,1.145,d-.061,1.241,2.303,.119)
    autumn(r,s*.619,1.181,d-.127,1.113,2.083,s)
    k.box(0xb72d27,s*.619,1.136,d-.142,1.109,.079,.014)
    k.box(black,s*.128,1.152,d-.209,.036,.377,.053)
  }
  board(r,'ВЫХОД',0,2.483,d-.076,1.689,.259,green,pi)
  k.box(black,0,.014,d-.802,2.514,.019,1.539)
  household(r,-5.057)
  locker(r,main,3.564)
  prizeBox(r,5.331,false,'ИГРУШКИ')
  terminal(r,main,'Автомат с игрушками',5.331,'goods')
  atm(r,6.693)
  lane(r,-9.186,3.713,1,true)
  lane(r,10.119,3.713,1,true)
  for(const [x,group]of [[-12.914,7],[-9.863,4],[-6.799,2],[-3.544,6],[3.544,1],[6.799,3],[9.863,5],[12.914,0]])
    rack(x,-3.38,Math.abs(x)>8?.244:1.613,group)
  for(let i=-3;i<=3;i++){
    const x=i*4.211
    k.box(0x737371,x,r.height-.171,0,.126,.184,r.depth-.271)
    k.lamp(0xfffaf0,x,r.height-.272,0,.104,.047,r.depth-.344)
  }
}

// The photographs of the discount store show suspended fluorescent
// fittings, exposed ducts and a yellow wall behind the checkout.
export function chizhik72(r){
  const k=r.kit,y=r.height-.409,z=r.zCounter
  const yellow=0xf5c618
  for(const s of [-1,1]){
    const x=s*3.144
    k.rod(0x929392,x,y,0,.313,r.depth-.112,.313,0,pi/2)
    for(let i=0;i<8;i++){
      const v=r.depth*((i+.5)/8-.5)
      k.rod(0xc3c5c1,x,y,v,.33,.06,.33,0,pi/2)
      k.box(0x5c5a54,x,y+.188,v,.053,.401,.048)
    }
    for(const n of [1.731,4.236]){
      k.rod(yellow,s*n,y+.042,0,.073,r.depth-.096,.073,0,pi/2)
      for(let j=0;j<4;j++)k.box(0x838486,s*n,y+.177,3.257*(j-1.5),.041,.318,.041)
    }
  }
  k.box(0x616664,0,.485,z+.418,3.547,.769,.036)
  k.box(yellow,0,.513,z+.448,.744,.78,.033)
  k.box(0x636360,0,.967,z+.424,3.663,.109,.119)
  k.box(0x929392,0,1.016,z+.455,3.618,.048,.095)
  k.box(yellow,0,2.707,z-1.354,4.632,.871,.143)
  board(r,'ВЫСОКОЕ КАЧЕСТВО',0,2.934,z-1.263,4.54,.369,yellow,0,'#1c1d1b')
  board(r,'НИЗКИЕ ЦЕНЫ',0,2.539,z-1.262,3.586,.473,yellow,0,'#1c1d1b')
}
