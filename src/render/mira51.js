import {miraHomes} from '../geo/mira51.js'
import {edge} from '../geo/blocks.js'
import {Wall} from './masonry.js'

const old={stone:0x684d41,door:0x634735,hood:0x716955,hoodStyle:'slab',glass:0xe9e3cf,hip:0x706459,loggias:{}}
const high={stone:0x975547,glass:0xe6e1d7,door:0x705345,hood:0x988874,hoodStyle:'slab',base:true}
const red=0xb65a43,ivory=0xe5dcc4
const homes={
  445:{...old,tint:0xad5941,stone:0x735045,hip:0x614d44,ochre:0x98482c},
  11015:{...high,tint:0xd9d3c4,loggias:{0:[1,2],2:[0,1],4:[0,1],6:[1,2]},paint46:(_,j)=>j%6===0?red:ivory},
  30776:{...high,tint:0xd9c7ab,loggias:{[-2]:[0,1,3,4],5:[0,1],7:[1,2],8:[1,2],13:[1,2]}},
  388:{...high,tint:0xe7dcbf,stone:0x955643,glass:0xf9eedc,loggias:{4:[0,1],12:[0,1],13:[2,3,4]}},
  29937:{...high,tint:0xe4ddca,stone:0x777168,glass:0xc96041,loggias:{[-1]:[0,1,3,4,6,7,9],5:[0,4,5,8,9]},
    paint46:(_,j,k)=>k===0?0xc0ad99:j%4===0&&k%3===0?0xb96345:ivory},
  2608:{...old,tint:0xdbb57d,hip:0x847055},
  444:{...old,tint:0xd7b77d,stone:0x725440,loggias:{1:[1,3,7,9]}},
  562:{...old,tint:0xddd2bb,hip:0x665c52,door:0x65594d},
  474:{...old,tint:0xdec89e,stone:0x75463b,hip:0x73655a},
  2434:{...old,tint:0xe0c991,stone:0xae9180,hip:0x827667,door:0x302a22,hood:0x494134,
    paint46:(_,j,k)=>k?0xddc69a:0xdfcec2}
}

export const miraFronts=Object.fromEntries(miraHomes.filter(([id])=>homes[id])
  .map(([id,address])=>[id,{...homes[id],address}]))

export function miraTrim(s,b,i,L,floor,port){
  const u=L*.5,H=b.h
  if(b.id===562){
    s.rect(red,u,H-.316,.048,L,.236)
    const n=Math.floor(L/.46)
    for(let j=0;j<n;j++)s.rect(0xe4ccae,(j+.5)*L/n,H-.327,.067,.175,.162)
    if(i===2&&L>24)s.box(0x836853,L*.36,H+1.236,-2.36,.897,2.64,.71)
  }else if(b.id===2434){
    s.rect(0xf0e3c9,u,floor+.29,.075,L,.122)
    for(let j=1;j<15;j++)s.rect(0xb6a37c,u,H-j*.2,.041,L,.022)
    s.box(0xece3d0,u,H-.084,.158,L,.188,.363)
    if(i===0)for(const x of port)for(const sign of [-1,1])
      s.cylinder(0x443832,x+sign*.969,.04,.994,.034,2.643,.034,6)
  }else if(b.id===30776&&L>3.1){
    s.box(0x904932,u,H-.175,.042,L,.48,.176)
    const n=Math.floor(L/.82)
    for(let j=0;j<n;j++)s.rect(0xf5ebca,(j+.5)*L/n,H-.163,.149,.438,.262)
  }else if(b.id===388&&L>7&&[4,11,12,13].includes(i)){
    for(const x of [.21,L-.21])s.rect(0x97513e,x,H*.518,.061,.303,H*.934)
  }else if(b.id===29937&&L>5){
    for(const x of [.214,L-.214])s.rect(red,x,H*.572,.068,.229,H*.843)
    if(i===7){
      s.rect(red,u,H-.476,.075,L,.814)
      s.ring(0xca6743,u,H-.913,.12,2.246,0,20,0,Math.PI,1.116)
    }
  }
}

// The low white service wing on the street side of Mira 52 already has
// its own OSM perimeter. Its painted steel gate is not the apartment door.
export function miraAnnex(g,b,detail){
  const shell=g.use('plain'),top=b.h
  shell.horizontal(0x776b64,b,top)
  for(const i of [0,2,3]){
    const e=edge(b.p,i),s=new Wall(shell,e.x,e.z,e.angle),u=e.length*.5,L=e.length
    s.rect(0xe9e5da,u,top*.5,0,L,top)
    s.rect(0xa56553,u,.21,.023,L,.425)
    s.box(0xf3ebdb,u,top-.109,.03,L,.214,.146)
    if(!detail)continue
    if(i===2){
      s.box(0x8c4f39,1.85,1.551,.063,2.568,2.337,.171)
      s.rect(0x633827,1.85,1.551,.161,.058,2.327)
      for(const x of [1.73,1.97])s.rect(0x403331,x,1.54,.18,.04,.275)
      s.rect(0x8c857a,4.647,1.811,.051,1.12,1.02)
      s.rect(0x514c43,4.647,1.811,.081,.923,.841)
      s.rect(0xf0e5d7,4.647,1.811,.092,.057,.873)
      g.sign('МИРА 52',...s.point(5.98,2.635,.069),e.nx,e.nz,1.47,.279,'#315282')
    }
    s.box(0x795b42,L-.144,top*.5,.087,.089,top,.122)
  }
}
