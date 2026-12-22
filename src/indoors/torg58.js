import {deck,stairGalleries} from './museum-stairs.js'
import {store} from './mall-display.js'
import {shoppingGlass} from './mall-glass.js'
import {marker} from './essen-displays54.js'

const ivory=0xe7ddcf,white=0xf0f0ea,gold=0x9c8060,blue=0x233d79,red=0xb33330,steel=0x827d73
const turn=Math.PI/2,both=[-1,1]
const first=['Часы','Сити Классик','Рукодельница','Восточные тайны','Симфония цвета','Тюли шторы','Kari','Slavia','Галамарт']
const upper=['DNS Technopoint','Лайк Парк','М.Видео','Большой Мебельный']

function row(r,s,n,units){
  const {kit:k,dy:y,block}=deck(r,n)
  const {width:w,depth:d,profile:{hall}}=r
  const side=w*.5-hall,h=r.balcony.rise-.242
  const span=Math.min(n?9.72:4.599,(d-4.412)/units.length)
  const cap=(d-span*units.length)/2
  block(s*(hall+side*.5),0,side+.12,d)
  const x=s*hall
  k.box(0xd3cabb,x+s*1.715,h/2,0,.235,h,d)
  k.box(0xeeeae0,x+s*.752,(h+3.217)*.5,0,1.581,h-3.211,d)
  for(const a of both){
    const z=a*(d-cap)/2
    k.box(ivory,x+s*.112,h*.5,z,.253,h,cap+.018)
    k.box(steel,x-s*.028,.125,z,.063,.247,cap)
    if(cap>5.47){
      const label=a<0?'ТЕХНИКА   ·   МЕБЕЛЬ':'ПАРК   ·   ПУНКТ ВЫДАЧИ'
      k.box(0x928979,x-s*.043,1.563,z,.127,1.114,4.958)
      marker(r,label,x-s*.126,y+1.556,z,4.855,1.073,-s*turn,blue)
    }
  }
  for(const [j,unit] of units.entries()){
    const z=((units.length-1)*.5-j)*span
    store(r,s,z,span,unit,j+5*n+Number(s>0),y)
  }
}

function tiles(r,n){
  const {kit:k}=deck(r,n),d=r.depth,h=r.balcony.rise-.241
  const b=r.balcony.flights[0]
  // Keep the entire upper flight open through both the floor and light grid.
  for(let i=-5;i<=5;i++)for(let j=-22;j<=22;j++){
    const x=i*.952,z=j*1.004
    if(Math.abs(x-b.x)<b.width*.5+.56&&z>b.end-.7&&z<b.start+.7)continue
    k.box((i+j)%2?0xd4aba0:0xe9ddd2,x,.005,z,.944,.009,.996)
  }
  for(let i=-2;i<=2;i++)for(let j=-8;j<=8;j++){
    const x=i*2.013,z=d*j/17.7
    if(!n&&Math.abs(x-b.x)<b.width*.5+.62&&z>b.end-.64&&z<b.start+.64)continue
    k.box(steel,x,h-.035,z,.704,.058,.704)
    k.lamp(0xfff8ea,x,h-.074,z,.635,.024,.635)
  }
}
export function torgHall(r){
  const b=stairGalleries(r,{
    levels:2,width:2.238,offset:1.877,start:3.935,end:-3.461,steps:24,
    pale:0xd9cbb7,iron:0x858484,bronze:gold,accent:blue,step:0xc2b7aa,slab:0xead8ce,ceiling:0xefeee8,
    titles:['Дом торговли','2 этаж   ·   DNS Technopoint'],down:['','На первый этаж'],
    labels:['Дом торговли','2 этаж   ·   DNS Technopoint'],focus(){}
  })
  const select=name=>r.directory.find(e=>e.tenant.name===name)
  for(const n of [0,1]){
    const list=r.directory.filter(a=>(a.tenant.level===2)===!!n),order=n?upper:first
    const index=u=>order.includes(u.tenant.name)?order.indexOf(u.tenant.name):order.length
    list.sort((a,b)=>index(a)-index(b))
    for(const s of both)row(r,s,n,list.filter((u,j)=>j%2===Number(s>0)))
    tiles(r,n)
    const z=-r.depth*.5+.28,y=n*b.rise
    const label=n?'2 ЭТАЖ     ·     ЛАЙК ПАРК     ·     DNS':'ДОМ ТОРГОВЛИ'
    marker(r,label,0,y+2.598,z,5.791,.737,0,n?red:blue)
    if(n)marker(r,'ПЕРВОМАЙСКАЯ   ·   113',0,y+1.542,-z,4.8,.756,Math.PI,blue)
    else marker(r,'←  Подъём    ·    2 ЭТАЖ',2.677,2.139,4.176,3.586,.556,0,blue)
  }
  const dns=select('DNS Technopoint')
  b.upstairs=r.portals.find(p=>p.tenant===dns?.tenant)
  shoppingGlass(r)
}
