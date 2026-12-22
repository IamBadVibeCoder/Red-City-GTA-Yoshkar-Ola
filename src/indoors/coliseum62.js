import {deck,stairGalleries} from './museum-stairs.js'
import {store} from './mall-display.js'
import {marker} from './essen-displays54.js'
import {shoppingGlass} from './mall-glass.js'
import {print,text} from './press.js'

const plaster=0xe6e1d7,white=0xf5f2e9,pink=0xe2c0b9,salmon=0xc58a7f,grey=0x8e8a82,
  charcoal=0x313231,black=0x252324,green=0x317456,wine=0x91292a,both=[-1,1]

function section(r,s,n,units){
  const {kit:k,block,dy}=deck(r,n)
  const {profile:{hall},depth:d,width:w}=r
  const side=w*.5-hall,h=r.balcony.rise-.247,x=s*hall
  const width=Math.min(n?6.987:5.919,(d-2.14)/units.length)
  const cap=(d-width*units.length)*.5
  block(s*(hall+side*.5),0,side+.082,d)
  k.box(white,x+s*1.873,h*.5,0,.147,h,d)
  k.box(pink,x+s*.718,(h+3.095)/2,0,1.599,h-3.088,d)
  for(const a of both){
    const z=a*(d-cap)/2
    k.box(plaster,x+s*.098,h*.5,z,.197,h,cap+.016)
    k.box(grey,x-s*.035,.11,z,.067,.219,cap)
    if(cap>3.548){
      const size=Math.min(5.732,cap-.626)
      k.box(pink,x-s*.071,1.152,z,.098,.061,cap-.037)
      k.box(white,x-s*.048,1.979,z,.121,1.347,size)
      k.box(0x9caab3,x-s*.114,1.981,z,.043,1.244,size-.15)
      for(let j=-1;j<=1;j++)k.box(white,x-s*.147,1.987,z+j*size*.237,.034,1.294,.037)
      k.box(white,x-s*.146,2.214,z,.051,.056,size-.091)
    }
  }
  for(const [j,unit] of units.entries()){
    const z=width*((units.length-1)/2-j)
    store(r,s,z,width,unit,(n+1)*5+j+Number(s>0),dy)
  }
}
function corridor(r,n){
  const {kit:k}=deck(r,n)
  const {profile:{hall},depth:d,balcony:b}=r
  const h=b.rise-.251,up=n?null:b.flights[0]
  // Keep the entire opening clear of rails, lighting and wayfinding.
  for(let i=0;i<17;i++){
    const x=(i-8)*hall/9
    if(!up||Math.abs(x-up.x)>up.width*.5+.07)k.box(0xbcbab3,x,h,0,.014,.013,d)
    else for(const s of both){
      const end=s<0?up.end:up.start
      k.box(0xbcbab3,x,h,(s*d*.5+end)*.5,.014,.013,d*.5-Math.abs(end))
    }
  }
  for(let i=0;i<55;i++){
    const z=d*((i+.5)/55-.5)
    if(!up||z<up.end||z>up.start)k.box(0xbcbab3,0,h,z,hall*2,.013,.014)
    else for(const s of both){
      const x=up.x+s*up.width*.5
      k.box(0xbcbab3,(s*hall+x)*.5,h,z,hall-s*x,.013,.014)
    }
  }
  for(const x of [-4.08,.044,4.08])for(let i=0;i<11;i++){
    const z=d*((i+.5)/11-.5)
    k.box(grey,x,h-.047,z,.678,.092,.66)
    k.lamp(0xfffce9,x,h-.1,z,.619,.026,.598)
  }
  for(const s of both){
    k.box(pink,s*3.936,.011,0,.535,.017,d)
    k.box(salmon,s*3.581,.012,0,.092,.019,d)
    for(let i=-1;i<=1;i++)if(!n||i)k.box(pink,0,.01,i*7.224,hall*2,.017,.508)
  }
  if(n)marker(r,'ВТОРОЙ ЭТАЖ',0,b.rise+1.822,d*.5-.076,4.65,.819,Math.PI,wine)
}

function coffee(r,x,z){
  const {kit:k,block,dy}=deck(r,1)
  k.box(black,x,.952,z,.784,1.904,.812)
  k.box(0x464642,x,.073,z,.818,.131,.836)
  k.box(0x69362b,x,.677,z+.422,.696,1.095,.044)
  k.lamp(0x98babb,x,1.281,z+.453,.466,.281,.033)
  k.box(0x928982,x,.652,z+.484,.426,.094,.104)
  k.box(black,x,.661,z+.545,.318,.04,.022)
  k.box(charcoal,x,.914,z+.472,.41,.38,.032)
  k.rod(white,x,.772,z+.526,.087,.134,.087)
  marker(r,'КОФЕ',x,dy+1.652,z+.444,.689,.215,0,black)
  block(x,z+.075,.849,.973)
  const object={x,z:z+1.173,ground:dy,station:'screen',menu:'machine',seller:r.tenant,
    prompt:'Кофейный автомат',read(g){g.ui.counter(this);return ''}}
  ;(r.objects??=[]).push(object)
}
export function coliseumHall62(r){
  const b=stairGalleries(r,{
    levels:2,width:2.398,offset:2.097,start:3.74,end:-3.412,steps:22,
    pale:white,iron:0x87827d,bronze:grey,accent:wine,step:0xd9d3cc,slab:0xe9ded2,ceiling:0xf7f6f1,
    titles:['Колизей · Первый этаж','Второй этаж'],down:['На первый этаж'],
    labels:['Колизей · Лестница слева','Второй этаж'],
    focus(){this.upstairs=r.portals.find(q=>q.tenant&&q.ground===this.rise)||this.upstairs}
  })
  const units=r.directory
  const hall=(side,n,names)=>section(r,side,n,names.map(name=>units.find(u=>u.tenant.name===name)).filter(Boolean))
  hall(-1,0,['Книга+','Душечка-подушечка','МебельЕР','Сайт покупок','Стежок','Красотка','Салон копировальных услуг'])
  hall(1,0,['Дом книги','Глянец','Европейский текстиль','Богемия','Индийская лавка','Три шоколада'])
  hall(-1,1,['Ремонт часов','Дэмиан'])
  hall(1,1,['Салон обуви'])
  corridor(r,0)
  corridor(r,1)
  coffee(r,4.214,-10.045)
  const k=r.kit,z=-8.28
  r.retailDesk={x:0,z}
  k.box(0x6d5451,0,.592,z,2.347,1.177,.862)
  k.box(plaster,0,1.188,z,2.441,.067,.902)
  marker(r,'КОЛИЗЕЙ',0,.741,z+.443,2.089,.396,0,wine)
  k.box(grey,.603,1.437,z,.074,.411,.08)
  k.box(black,.603,1.674,z,.516,.308,.085)
  r.block(0,z,2.498,.952)
  // Suspended just before the flight, where the kitchen showroom is
  // advertised from the main aisle. Clearance under the board is 2.58 m.
  const x=b.x,p=b.start+2.873
  k.box(0xecc349,x,2.909,p,2.059,.658,.044)
  for(const s of both)k.rod(grey,x+s*.809,3.291,p,.019,.106,.019)
  print(r,'kitchens-coliseum',312,98,(g,W,H)=>{
    g.fillStyle='#edbd3c'
    g.fillRect(0,0,W,H)
    text(g,'КУХНИ',W/2,36,W*.858,'bold 53px sans-serif','#812c1a')
    text(g,'МЕБЕЛЬ ПОД ЗАКАЗ',W/2,78,W*.826,'bold 21px sans-serif','#7b321c')
  },x,2.909,p+.031,2.022,.628,0,false)
  for(const s of both)marker(r,s<0?'КОЛИЗЕЙ':'ДОМ КНИГИ',s*2.731,2.561,r.depth*.5-.132,3.109,.559,Math.PI,s<0?wine:green)
  shoppingGlass(r)
  b.focus()
}
