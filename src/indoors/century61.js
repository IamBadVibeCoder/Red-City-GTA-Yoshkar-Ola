import {deck,stairGalleries} from './museum-stairs.js'
import {store} from './mall-display.js'
import {marker} from './essen-displays54.js'
import {shoppingGlass} from './mall-glass.js'
import {shoppingLifts} from './century-lift61.js'
import {print,text} from './press.js'

const wall=0xece7df,blue=0x1e6fa6,lights=0xfff9e9,steel=0x929ca6,beige=0xd4c0ac
const both=[-1,1],shaft=3.726
const level=t=>t.level<0?-1:t.level-1

function clothingWing(r,n,s,items,tone){
  const {kit:k,block,dy}=deck(r,n)
  const {profile:{hall},depth:d,width:w}=r
  const side=w*.5-hall,h=r.balcony.rise-.24,x=s*hall
  const start=-d/2+shaft,finish=d/2,run=finish-start,m=(finish+start)/2
  block(s*(hall+side*.5),m,side+.098,run)
  const width=Math.min(6.719,(run-2.341)/Math.max(1,items.length))
  const cap=(run-width*items.length)*.5
  k.box(wall,x+s*1.795,h*.5,m,.154,h,run)
  k.box(wall,x+s*.718,(h+3.095)/2,m,1.599,h-3.088,run)
  for(const a of both){
    const z=m+a*(run-cap)/2
    k.box(wall,x+s*.098,h*.5,z,.197,h,cap+.016)
    k.box(0x736858,x-s*.035,.11,z,.067,.219,cap)
    if(cap>3.548){
      const size=Math.min(4.434,cap-.626)
      k.box(tone,x-s*.071,1.152,z,.098,.061,cap-.037)
      k.box(steel,x-s*.048,1.979,z,.121,1.347,size)
      k.box(0x9caab3,x-s*.114,1.981,z,.043,1.244,size-.15)
      for(let j=-1;j<=1;j++)k.box(wall,x-s*.147,1.987,z+j*size*.237,.034,1.294,.037)
      k.box(wall,x-s*.146,2.214,z,.051,.056,size-.091)
    }
  }
  for(const [j,unit] of items.entries()){
    const z=m+width*((items.length-1)/2-j)
    store(r,s,z,width,unit,(n+1)*5+j+Number(s>0),dy)
  }
}
function corridor(r,n,tone,titles){
  const {kit:k,block,dy:y}=deck(r,n)
  const {profile:{hall},depth:d,balcony:b}=r
  const h=b.rise-.251,start=-d/2+shaft,run=d-shaft
  // Suspended ceiling rails stop at the edge of the current stairwell.
  const up=b.flights.find(f=>f.from===y)
  const rail=(x,z,a,c)=>k.box(0xbcbab3,x,h-.007,z,a,.013,c)
  for(let i=0;i<20;i++){
    const x=(i-9.5)*hall/10
    if(!up||Math.abs(x-up.x)>up.width*.5)rail(x,shaft*.5,.014,run)
    else{
      rail(x,(start+up.end)*.5,.014,up.end-start)
      rail(x,(d*.5+up.start)*.5,.014,d*.5-up.start)
    }
  }
  for(let i=0;i<50;i++){
    const z=start+run*(i+.5)/50
    if(!up||z<up.end||z>up.start)rail(0,z,hall*2,.014)
    else for(const s of both){
      const x=up.x+s*up.width*.5
      rail((s*hall+x)*.5,z,hall-s*x,.014)
    }
  }
  for(const u of [-4.723,0,4.723])for(let j=0;j<10;j++){
    const z=start+run*(j+.5)/10
    k.box(steel,u,h-.047,z,.678,.092,.66)
    k.lamp(lights,u,h-.1,z,.619,.026,.598)
  }
  for(const s of both){
    k.box(beige,s*4.449,.012,shaft*.5,.563,.019,run)
    k.box(tone,s*4.846,.013,shaft*.5,.093,.019,run)
    for(const z of [-8.319,8.319]){
      k.box(wall,s*3.989,h/2,z,.444,h,.447)
      block(s*3.989,z,.485,.485)
      k.box(steel,s*3.989,.182,z,.465,.362,.465)
      k.box(tone,s*3.989,2.365,z,.477,.444,.477)
    }
  }
  if(n)marker(r,titles[n+1],0,y+1.822,d*.5-.082,5.75,.829,Math.PI,tone)
}
export function centuryHall61(r){
  const titles=['Цоколь','21 Век · Первый этаж','2 этаж','3 этаж','4 этаж','5 этаж']
  const top=4,base=-1
  const b=stairGalleries(r,{
    levels:top+1,basement:base<0,shaftLength:shaft,width:2.245,offset:2.243,start:3.294,end:-2.941,steps:20,
    pale:0xd9d3c8,iron:0x626461,bronze:steel,accent:blue,step:0xc2b7aa,slab:0xe9ded2,ceiling:0xf7f6f1,
    titles:titles.slice(1),down:['В цоколь','К выходу','На второй этаж','На третий этаж','На четвёртый этаж'],
    labels:[titles[1],titles[2]],
    focus(p){
      const n=Math.round((p.ground||0)/this.rise)
      if(!n)return
      this.labels[1]=titles[n+1]
      this.upstairs=r.portals.find(q=>q.tenant&&q.ground===n*this.rise)||this.upstairs
    }
  })
  for(let n=base;n<=top;n++){
    const {kit:k}=deck(r,n),d=r.depth
    const list=r.directory.filter(a=>level(a.tenant)===n)
    const tone=[0x4c755b,blue,0x714037,0x406587,0x85482a,0x416579][n+1]
    if(n===base){
      k.box(wall,0,-.116,0,r.width,.232,d)
      if(n<0)for(const a of both)k.box(0xdcd4c9,0,b.rise*.5,a*(d-.18)*.5,r.width,b.rise,.18)
    }
    for(const s of both)clothingWing(r,n,s,list.filter((u,j)=>j%2===Number(s>0)),tone)
    corridor(r,n,tone,titles)
  }
  // The information counter faces the main entrance with a clear route
  // on each side to the lift lobby.
  const k=r.kit,x=0,z=-7.52
  r.retailDesk={x,z}
  k.box(0x484441,x,.578,z,2.231,1.158,.792)
  k.box(0xebe9e6,x,1.173,z,2.317,.087,.887)
  marker(r,'АДМИНИСТРАТОР',x,.816,z+.403,2.011,.293,0,0x46443d)
  k.box(0x393834,x+.406,1.427,z,.056,.431,.129)
  k.box(0x373738,x+.406,1.633,z,.574,.362,.069)
  // Vertical screen mounted on the column above the administrator.
  k.box(wall,x+1.017,1.641,z,.386,3.257,.622)
  k.box(0x262537,x+1.016,2.158,z+.348,.665,1.365,.086)
  print(r,'century-directory',122,249,(c,W,H)=>{
    c.fillStyle='#321e4d'
    c.fillRect(0,0,W,H)
    text(c,'21 ВЕК',W/2,33,W*.86,'bold 26px sans-serif','#efbbfb')
    const rows=['5   Одежда','4   Мода','3   Сервисы','2   Спорт','1   Буфет','−1   Фитнес']
    rows.forEach((s,i)=>text(c,s,10,78+i*28,W*.87,'bold 17px sans-serif','#f6eafa','left'))
  },x+1.016,2.158,z+.395,.591,1.278,0,false)
  r.block(x+.096,z,2.504,.885)
  shoppingLifts(r,{top,base,depth:shaft})
  shoppingGlass(r)
  b.focus({ground:b.rise})
}
