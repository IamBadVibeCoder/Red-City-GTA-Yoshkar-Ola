import {black,steel,plant,ivory,brass} from './food-display.js'
import {display} from './retail-fixtures.js'
import {loungeSeat,cabinet,glass,cosmetics,sideFlowers} from './salon-objects.js'
import {workstation} from './salon-hair.js'

const wall=Math.PI/2,green=0x143126,blue=0x306476

function polish(f,p){
  const c=[0x304550,0xbb7444,0xab4644,0x883050,0x643056,0xc16692,0xb6b8bf,0xe2c784]
  f.box(p.work,0,1.66,.102,2.1,1.886,.127)
  f.box(p.accent,0,1.69,.176,1.948,1.666,.039)
  for(let j=0;j<5;j++){
    const y=1.168+j*.276
    f.box(ivory,0,y,.251,1.791,.034,.172)
    f.lamp(0xffe6c6,0,y-.027,.283,1.754,.016,.018)
    for(let i=0;i<14;i++){
      const x=.117*(i-6.5)
      f.box(c[(j+(i>>1))%8],x,y+.068,.254,.072,.089,.064)
      f.box(i%2?black:steel,x,y+.151,.254,.046,.086,.049)
    }
  }
  f.block(0,.146,2.208,.286)
}
function manicures(room,x,z){
  const p=room.profile
  const f=display(room,x,z,wall)
  for(const s of [-1,1]){
    f.box(p.work,.521*s,.369,0,.226,.721,.597)
    for(let j=0;j<3;j++){
      f.box(ivory,.521*s,.152+.218*j,.298,.206,.198,.031)
      f.box(brass,.521*s,.173+.218*j,.324,.12,.016,.017)
    }
    const v=.647*s
    f.rod(black,0,.05,v,.378,.051,.378)
    f.rod(brass,0,.216,v,.058,.332,.058)
    f.rod(p.seat,0,.415,v,.433,.095,.412)
    f.box(p.seat,0,.64,v+.19*s,.414,.393,.071,0,0,.079*s)
  }
  f.box(0xf4eee2,0,.754,0,1.372,.064,.697)
  f.box(p.accent,-.053,.818,.153,.351,.061,.127)
  f.box(ivory,.296,.854,-.013,.231,.141,.197)
  f.box(0x454451,.296,.84,.092,.203,.082,.027)
  f.lamp(0x8d8edd,.296,.869,.113,.191,.009,.016)
  cosmetics(f,.474,.789,.112,2,6)
  f.rod(p.accent,-.443,.957,-.12,.025,.364,.025)
  f.box(brass,-.321,1.19,-.126,.028,.271,.028,0,-1.114)
  f.box(steel,-.207,1.25,-.097,.231,.047,.13)
  f.lamp(0xfff9ed,-.205,1.215,-.097,.203,.026,.13)
  f.block(0,0,1.391,1.947)
  const sit={speed:0,z,seated:.462}
  room.waiting=[
    {...sit,x:x-.647,yaw:wall,manicure:'stylist',phase:1.591,variant:9,clerkName:'Мастер маникюра'},
    {...sit,x:x+.647,yaw:-wall,manicure:'customer',phase:2.992,variant:room.seed&1?25:11}
  ]
}

function treatment(room,x,z){
  const {kit:k,profile:p}=room
  const ink=p.mode==='tattoo'
  const color=p.code==='love132'?0xe6d9cd:ink?0x252327:0xf9f4eb
  const metal=ink?0x303034:steel
  k.box(metal,x,.072,z,.747,.124,.914)
  k.box(metal,x,.357,z,.331,.511,.346)
  k.box(black,x,.391,z,.351,.087,.367)
  k.box(color,x,.661,z,.744,.142,.721)
  k.box(color,x,.958,z-.516,.728,.159,.721,0,0,.959)
  k.box(color,x,1.237,z-.719,.571,.214,.329,0,0,.959)
  k.box(color,x,.528,z+.681,.711,.157,.801,0,0,.368)
  k.box(metal,x,.382,z+1.07,.561,.053,.212)
  for(const i of [-1,1]){
    k.box(metal,x+i*.359,.651,z,.029,.407,.031)
    k.box(color,x+i*.392,.818,z,.163,.099,.612)
  }
  room.block(x,z+.084,.962,2.187)
  const tx=x+.826,tz=z-.684
  k.box(metal,tx,.061,tz,.421,.098,.39)
  k.rod(metal,tx,.804,tz,.062,1.394,.062)
  k.rod(metal,tx-.184,1.65,tz,.041,.521,.041,0,.853,0)
  k.rod(metal,tx-.437,1.839,tz,.066,.267,.066,0,1.308)
  const l=display(room,tx-.622,tz,.772)
  for(let i=0;i<18;i++){
    const a=2*Math.PI*i/18
    l.box(ivory,Math.sin(a)*.222,1.887+Math.cos(a)*.222,0,.09,.04,.046,0,-a)
    l.box(0xfff3da,Math.sin(a)*.222,1.887+Math.cos(a)*.222,.026,.079,.023,.013,0,-a,0,false)
  }
  room.block(tx,tz,.461,.428)
}

function machine(room,x,z){
  const f=display(room,x,z,.913)
  const cream=0xf4f0e3
  for(const a of [-1,1])for(const b of [-1,1])
    f.rod(black,.21*a,.074,.193*b,.112,.043,.112,0,0,wall)
  f.box(steel,0,.145,0,.541,.063,.515)
  f.box(cream,0,.51,0,.471,.73,.432)
  for(let i=0;i<9;i++)f.box(0x71777e,(i-4)*.042,.446,.223,.011,.259,.004)
  f.box(blue,0,.801,.224,.348,.039,.013)
  f.box(black,0,1.064,.06,.423,.291,.071,0,0,-.377)
  f.box(0x769db0,0,1.079,.099,.378,.244,.017,0,0,-.377)
  for(let j=0;j<5;j++)f.box(ivory,-.056,1.124-j*.027,.098+j*.011,.171,.011,.012,0,0,-.377)
  f.rod(cream,-.219,1.376,-.141,.053,.971,.053,0,.13)
  f.rod(cream,-.475,1.972,-.141,.054,.478,.054,0,.958)
  f.rod(cream,-.824,2.053,-.141,.055,.314,.055,0,1.908)
  f.rod(black,-1.01,1.898,-.141,.058,.334,.058,0,2.701)
  f.rod(cream,-1.094,1.642,-.141,.109,.346,.097,0,.335)
  f.block(0,0,.541,.569)
}

function curtains(room,x,z,span,color){
  const {height:h,kit:k}=room
  k.box(steel,x,h-.219,z,.031,.04,span+.103)
  for(let i=0;i<22;i++){
    const t=(i+.5)/22,u=z+span*(t-.5),y=.082+.019*Math.cos(i*2)
    k.box(i%3?color:color+0x101010,x+.041*(i%2),(h-.16+y)/2,u,.064,h-.216-y,span/18,(i%2?1:-1)*.499)
  }
  room.block(x,z,.143,span)
}

function playroom(room){
  const x=room.width*.5-1.534,z=-room.depth*.5
  const f=display(room,x,z)
  f.box(ivory,0,.283,.302,1.092,.519,.468)
  f.box(black,-.269,.283,.514,.435,.301,.067)
  f.box(steel,.279,.54,.314,.382,.029,.249)
  for(let i=0;i<4;i++)f.rod(black,-.417+.24*i,.461,.555,.057,.044,.057,0,0,wall)
  f.box(ivory,0,.821,.129,1.119,.574,.091)
  for(let j=0;j<6;j++)f.box(j%2?blue:0x9bb7c8,.052*j-.489,.802,.174,.059,.439,.085)
  for(const s of [-1,1])f.box(green,.594*s,.651,.132,.037,1.325,.047)
  for(const s of [-1,1])f.box(green,.302*s,1.498,.159,.798,.042,.044,0,-s*.673)
  const colors=[0xc63124,0x276d9e,0xffcb37,0x476841]
  for(let i=0;i<7;i++)f.box(colors[i%4],.283+.092*(i%3),.578+.081*Math.floor(i/3),.334,.081,.082,.08)
  f.block(0,.302,1.207,.604)
}

function art(room,z){
  const f=display(room,-room.width*.5,z,wall)
  for(let j=0;j<3;j++){
    f.box(black,.882*(j-1),1.896,.081,.798,.903,.111)
    f.label('portfolio'+j,180,236,(c,w,h)=>{
      c.fillStyle='#ddc4a4';c.fillRect(0,0,w,h)
      c.translate(w*.5,h*.52)
      for(let i=0;i<11;i++){
        c.rotate(2*Math.PI/11)
        c.fillStyle=i%2?'#9c3431':'#4c2221';c.strokeStyle='#221b1d';c.lineWidth=3
        c.beginPath();c.ellipse(6,47,9+j*2,36,Math.PI*.132,0,2*Math.PI);c.fill();c.stroke()
        c.beginPath();c.ellipse(4,26,12,25,.218,0,2*Math.PI);c.fill();c.stroke()
      }
    },.882*(j-1),1.893,.161,.733,.853)
  }
}

function rug(room,x,z){
  const k=room.kit
  k.box(0xc78659,x,.009,z,.932,.012,1.924)
  for(let j=0;j<2;j++)for(let row=1;row<=3;row++)
    k.rod(row===2?0xa35d37:0xb6774c,x,.016+.001*row,z+.427*(j?1:-1),.879-.19*row,.002,.879-.19*row)
}
function bodywork(room){
  const {width:w,depth:d,profile:p}=room
  const x=-w/2+1.523,z=.136
  const k=room.kit
  for(const a of [-1,1]){
    k.box(p.seat,x,.814,z+.516*a,.816,.137,1.021)
    for(const b of [-1,1]){
      k.box(black,x+b*.337,.405,z+.779*a,.029,.809,.031)
      k.box(black,x+b*.337,.288,z+.516*a,.024,.725,.027,0,0,.998*a)
    }
    k.box(black,x,.135,z+.779*a,.69,.031,.031)
  }
  k.rod(0x241815,x,.886,z-.813,.177,.011,.209)
  k.rod(0xe4c194,x,.977,z+.828,.172,.618,.186,0,wall)
  room.block(x,z,.839,2.103)
  rug(room,x-.941,z)
  const f=display(room,-w/2,z,wall)
  f.box(p.work,0,1.321,.136,1.997,.059,.274)
  for(let i=0;i<5;i++){
    const u=(i-2)*.314,h=.152+.074*(i%2)
    f.rod(0xe6ca8e,u,1.347+h*.5,.144,.097,h,.097)
    f.lamp(0xffd973,u,1.363+h,.144,.029,.067,.028)
  }
  const lamp=display(room,x-1.016,z-1.976)
  lamp.rod(brass,0,.044,0,.344,.056,.344)
  lamp.rod(brass,0,.751,0,.033,1.464,.033)
  lamp.flare(0xe7b388,0,1.494,0,.416,.284,.416)
  lamp.lamp(0xffdc92,0,1.336,0,.249,.031,.249)
  lamp.block(0,0,.424,.419)
  curtains(room,x+.692,z-.398,1.672,p.seat)
  sideFlowers(room,x,z+2.039)
}
export function studio(room){
  const {width:w,depth:d,profile:p}=room
  const e=w/2,a=d/2
  if(p.booth){
    // A public waiting room and one enclosed vertical tanning booth.
    const f=display(room,-e+1.388,-.567,wall)
    f.rod(steel,0,.088,0,1.666,.172,1.666)
    f.rod(0xeee8df,0,1.259,0,1.549,2.214,1.549)
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8
      f.box(i===2?0x303743:0xaeb1b9,.734*Math.sin(a),1.229,.734*Math.cos(a),.259,2.112,.065,a)
    }
    for(const s of [-1,1]){
      f.box(0x41545a,s*.134,1.256,.798,.228,2.041,.039)
      f.lamp(0xbde9ea,s*.193,1.332,.827,.029,1.806,.024)
      f.box(steel,s*.043,1.312,.883,.033,.456,.063)
    }
    f.rod(p.work,0,2.393,0,1.666,.163,1.666)
    f.rod(0x494852,0,2.511,0,1.538,.112,1.538)
    f.block(0,0,1.708,1.812)
    cabinet(display(room,-e,1.681,wall),p,0,0,3)
    sideFlowers(room,-e+.677,a-.731)
  }else if(p.mode==='massage')bodywork(room)
  else if(p.mode==='clinic'||p.mode==='tattoo'){
    const ink=p.mode==='tattoo'
    const x=-e+1.294
    treatment(room,x,.092)
    if(!ink){
      machine(room,x,-1.864)
      cabinet(display(room,-e,2.638,wall),p,0,0,3)
      curtains(room,x+1.469,-1.547,1.919,p.seat)
      if(p.stone)playroom(room)
      if(p.stone||p.brass)glass(display(room,-e,.09,wall),0,1.94,.063,1.369,1.392,p.accent,true)
    }else{
      art(room,0)
      curtains(room,x+1.586,-1.299,2.514,black)
      cabinet(display(room,-e,2.137,wall),p,0,0,4)
    }
  }else{
    polish(display(room,-e,-1.48,wall),p)
    manicures(room,-e+1.536,-1.434)
    if(p.mode==='brow')treatment(room,-e+1.331,1.265)
    else workstation(room,1.281,1,{full:false})
    if(p.classic){
      const f=display(room,-e,1.281,wall)
      for(const s of [-1,1]){
        f.box(brass,.979*s,2.169,.348,.04,.454,.037)
        f.rod(0xf6dfc9,.979*s,2.375,.351,.19,.276,.19)
      }
    }
    sideFlowers(room,-e+.737,a-.854)
  }
  cabinet(display(room,e,-1.317,-wall),p,0)
  if(p.stone){
    const f=display(room,e,1.731,-wall)
    for(let i=0;i<9;i++)for(let j=0;j<4;j++)
      f.box([0xd1c9bd,0xdbcdb7,0xcfc2a7,0xe5ddd7][(i+j)%4],.795*(j-1.5),.211+i*.312,.084,.783,.303,.139)
    glass(f,0,1.861,.177,1.217,1.233,black,true)
    plant(room.kit,e-.756,.019,.051,.823)
    room.block(e-.747,.051,.409,.402)
    room.kit.box(p.accent,-e+.031,1.562,-2.771,.061,3.123,3.613)
  }
  loungeSeat(room,e-.599,a-2.233)
  sideFlowers(room,e-.643,a-.799)
}
