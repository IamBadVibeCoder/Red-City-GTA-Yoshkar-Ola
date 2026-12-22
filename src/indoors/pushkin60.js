import {instrument} from './collection-home.js'
import {display,desk} from './retail-fixtures.js'
import {deck,stairGalleries} from './museum-stairs.js'
import {store} from './mall-display.js'
import {marker} from './essen-displays54.js'
import {shoppingGlass} from './mall-glass.js'
import {text,print} from './press.js'

const chrome=0xb3b6b3,white=0xf4eee2,light=0xe6e1d5,slate=0x5e6369,blue=0x245381,coal=0x393339
const red=0xb6332e,green=0x4c755b,turn=Math.PI/2,both=[-1,1]
const floor=t=>t.level<0?-1:t.level-1

function board(r,x,z,y,angle,title,list,tone){
  const n=list.length
  print(r,'floor60'+title,287,226,(g,w,h)=>{
    g.fillStyle='#efe9dd';g.fillRect(0,0,w,h)
    g.fillStyle='#193e64';g.fillRect(0,0,w,38)
    text(g,title,w/2,20,w-13,'bold 18px sans-serif')
    for(let i=0;i<n;i++){
      const gap=(h-43)/n,t=list[i].tenant,at=41+i*gap
      g.fillStyle=i%2?'#ddd7ce':'#ece9e1';g.fillRect(3,at,w-6,gap-2)
      text(g,t.name,13,at+gap/2,w-38,'bold 17px sans-serif',coal,'left')
    }
  },x,y,z,2.434,1.83,angle)
  const dx=Math.sin(angle),dz=Math.cos(angle)
  r.kit.box(tone,x-dx*.053,y,z-dz*.053,2.511,1.891,.093,angle)
}

function aisle(r,n,s,units,tone){
  const {kit:k,block,dy:y}=deck(r,n)
  const {profile:{hall},depth:d,width:w}=r
  const side=w*.5-hall,h=r.balcony.rise-.24,x=s*hall
  block(s*(hall+side*.5),0,side+.124,d)
  const span=Math.min(6.183,(d-2.441)/Math.max(1,units.length))
  const cap=(d-span*units.length)*.5
  k.box(0xc9c9c4,x+s*1.791,h*.5,0,.172,h,d)
  k.box(white,x+s*.718,(h+3.095)/2,0,1.599,h-3.088,d)
  for(const a of both){
    const z=a*(d-cap)/2
    k.box(light,x+s*.094,h*.5,z,.216,h,cap+.014)
    k.box(slate,x-s*.034,.105,z,.067,.209,cap)
    if(cap>3.548){
      const size=Math.min(4.434,cap-.626)
      k.box(tone,x-s*.071,1.152,z,.098,.061,cap-.037)
      if(n>0){
        k.box(chrome,x-s*.048,1.758,z,.121,1.49,size)
        k.box(0x93afc4,x-s*.114,1.786,z,.043,1.296,size-.16)
        for(let j=-1;j<=1;j++)k.box(white,x-s*.15,1.791,z+j*size*.237,.051,1.381,.048)
        k.box(white,x-s*.146,2.159,z,.057,.061,size-.094)
      }else if(n===0&&a===1){
        marker(r,s<0?'↑   На второй этаж':'↓   Цоколь',x-s*.121,1.898,z,size,.622,-s*turn,blue)
      }
    }
  }
  for(const [j,unit] of units.entries()){
    const z=span*((units.length-1)/2-j)
    store(r,s,z,span,unit,(n+1)*5+j+Number(s>0),y)
  }
}

function trim(r,n,tone){
  const {kit:k,block}=deck(r,n)
  const {profile:{hall},depth:d,balcony:b}=r
  const h=b.rise-.25
  // Both wells stay clear through the ceiling grid, landings and floor joints.
  for(const x of [-4.181,0,4.181]){
    for(let j=-4;j<=4;j++){
      const z=j*d/9.81
      k.box(chrome,x,h-.056,z,.633,.096,.65)
      k.lamp(0xfff9ec,x,h-.113,z,.573,.026,.577)
    }
  }
  for(const s of both){
    const x=s*(hall-.739)
    for(let j=-5;j<=5;j++){
      const z=j*d/11.24
      k.box(tone,x,.009,z,.584,.01,.58,turn*.5)
    }
    for(const z of [-d*.306,d*.306]){
      k.box(0xd8d3c8,s*3.431,h/2,z,.292,h,.295)
      block(s*3.431,z,.352,.352)
      k.box(0x81796f,s*3.431,.152,z,.339,.303,.341)
      k.box(tone,s*3.431,2.197,z,.354,.267,.351)
    }
  }
  for(let j=-16;j<=16;j++)if(Math.abs(j)*.655>3.69)
    k.box(0xc0ad99,0,.006,j*.655,hall*2,.007,.012)
}
export function pushkinHall60(r){
  const first=r.tenant.pushkin60==='first'
  const titles=first?['Цоколь   ·   Орфей','Пушкинский   ·   Корпус 1','2 этаж   ·   Одежда','3 этаж   ·   Нашим детям','4 этаж   ·   Офисы']:
    ['Цоколь   ·   Мастер образа','Пушкинский   ·   Корпус 2','2 этаж   ·   Мебель','3 этаж   ·   Мастерские']
  const levels=first?4:3
  const b=stairGalleries(r,{
    levels,basement:true,width:1.942,offset:2.088,start:3.294,end:-2.941,steps:20,
    pale:0xd9d3c8,iron:0x626461,bronze:chrome,accent:first?blue:red,step:0xc2b7aa,slab:0xe9ded2,ceiling:0xf7f6f1,
    titles:titles.slice(1),down:['В цоколь','К выходу','На второй этаж','На третий этаж'],
    labels:[titles[1],titles[2]],
    focus(p){
      const n=Math.round((p.ground||0)/this.rise)
      if(!n)return
      this.labels[1]=titles[n+1]
      this.upstairs=r.portals.find(q=>q.tenant&&q.ground===n*this.rise)||this.upstairs
    }
  })
  for(let n=-1;n<levels;n++){
    const {kit:k,dy:y}=deck(r,n),d=r.depth
    const list=r.directory.filter(a=>floor(a.tenant)===n)
    const tone=[green,first?blue:red,0x714037,0x406587,slate][n+1]
    if(n===-1){
      k.box(white,0,-.116,0,r.width,.232,d)
      for(const a of both)k.box(0xdcd4c9,0,b.rise*.5,a*(d-.18)*.5,r.width,b.rise,.18)
    }
    for(const s of both)aisle(r,n,s,list.filter((u,j)=>j%2===Number(s>0)),tone)
    trim(r,n,tone)
    const z=-d*.5+.227
    board(r,n?0:-3.817,z,y+1.663,0,titles[n+1],list,tone)
    if(n)marker(r,titles[n+1],0,y+1.822,-z,4.383,.714,Math.PI,tone)
    else marker(r,'←  Подъём    ·    Цоколь  →',3.879,1.77,z,2.861,.576,0,blue)
  }
  shoppingGlass(r)
  b.focus({ground:b.rise})
}

function keyboard(f,u,y,body){
  f.box(body,u,y,.308,1.376,.116,.391)
  const ivories=36
  for(let i=0;i<ivories;i++){
    const a=u+(i-(ivories-1)/2)*.036
    f.box(white,a,y+.057,.446,.034,.021,.143)
    if(i===ivories-1||i%7===2||i%7===6)continue
    f.box(0x171717,a+.018,y+.081,.411,.013,.028,.092)
  }
  f.box(0x677e89,u,y+.063,.285,.146,.011,.086)
}
export function orfeyMusic(r){
  const {width:w,depth:d}=r
  desk(r,chrome,coal,2.218)
  marker(r,'ОРФЕЙ',0,2.326,-d/2+.116,2.526,.742,0,coal,'МУЗЫКАЛЬНЫЕ ИНСТРУМЕНТЫ')
  const guitars=[0xa76342,0xc17b2c,0x1e2526,0x922728,0x754c2d,0xe6bf68,0x35312e]
  const wall=display(r,w/2-.138,0,-turn)
  wall.block(0,.222,7.44,.543)
  for(let j=0;j<14;j++){
    const u=(j-6.5)*.514
    for(const y of [.753,1.931])instrument(wall,u,y,.127,guitars[(j+(y>1?2:0))%7],y<1)
    wall.box(white,u,2.054,.256,.108,.067,.013)
  }
  const rack=display(r,-w/2+.056,0,turn)
  rack.block(0,.251,7.432,.59)
  for(let j=-2;j<=2;j++){
    const u=j*1.453
    for(const a of both)rack.box(0xbabac3,u+a*.716,1.122,.141,.029,2.244,.053)
    for(let i=0;i<4;i++){
      const y=.281+i*.572
      rack.box(chrome,u,y-.072,.27,1.449,.044,.49)
      keyboard(rack,u,y,(i+j)%3?0x232528:white)
    }
  }
  for(const a of both){
    const show=display(r,a*1.479,1.263,-a*turn)
    show.block(0,.033,2.22,.701)
    show.box(0x6a6b69,0,.131,0,2.183,.262,.67)
    for(let j=-1;j<=1;j++)for(const s of both)
      show.box(chrome,j*1.076,.698,s*.334,.035,1.113,.036)
    for(let i=0;i<4;i++){
      const y=.273+.327*i
      show.box(0x98a39e,0,y,0,2.181,.021,.659)
      if(i===3)continue
      for(let j=-4;j<=4;j++){
        const u=.224*j
        show.box(guitars[(j+i+5)%7],u,y+.119,.081,.156,.208,.107)
        show.box(white,u,y+.135,.14,.118,.053,.014)
      }
    }
  }
}
