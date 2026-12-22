import {mezzanine} from './mezzanine.js'
import {shoppingGlass} from './mall-glass.js'
import {store} from './mall-display.js'
import {board} from './food-supermarket-front.js'
import {print,text} from './press.js'

const sides=[-1,1],wine=0x8c164f,ivory=0xe5ddd0,metal=0xa7adb1,black=0x302d2e
const stair={x:-2.434,width:2.067,start:5.384,end:-2.907,rise:4.021,count:25}
const rise=stair.rise

function handrail(k,{ax,az,dx,dz,y,h,d,length,yaw,rake}){
  const n=Math.ceil(d/1.26),x=ax+dx*.5,z=az+dz*.5,mid=y+h*.5
  k.box(black,x,mid+1.013,z,length,.071,.089,yaw,rake)
  for(const a of [.24,.49,.73])k.box(metal,x,mid+a,z,length,.028,.022,yaw,rake)
  for(let i=0;i<=n;i++)k.rod(metal,ax+dx*i/n,y+h*i/n+.486,az+dz*i/n,.045,.969,.045)
}

function deck(r){
  const k=r.kit
  return mezzanine(r,{
    ...stair,
    // A solid tiled floor, except for the actual stairwell.
    rail:e=>handrail(k,e),
    tread(x,z,h,w,stride,up,j){
      k.box(j%2?0xc0b29e:0xc9beac,x,h/2,z,w,h,stride+.001)
      k.box(0x6a6661,x,h-.019,z+stride*.495,w,.037,.032)
      k.box(0x977347,x,h-.002,z+stride*.316,w,.011,.036)
    },
    slabTrim(a,b,c,d,h){
      const size=.613
      k.box(0xd8cdbb,(a+b)*.5,h+.002,(c+d)*.5,b-a,.004,d-c)
      for(let j=Math.ceil(a/size);j*size<b-.01;j++)
        k.box(0xaaa090,size*j,h+.006,(c+d)*.5,.008,.004,d-c)
      for(let j=Math.ceil(c/size);j*size<d-.01;j++)
        k.box(0xaba191,(a+b)*.5,h+.005,size*j,b-a,.004,.008)
    }
  })
}

function fronts(r,y){
  const {width:w,depth:d,profile:{hall},kit:k}=r
  const list=r.directory.filter(a=>(a.tenant.level===2)===!!y)
  const near=['Галамарт','Smart','Мисс Флорист','Бристоль']
  const order=y?['ХозмагиЯ','Еду в тур','Все для рыбалки','М. Стиль']:near
  const by=u=>order.includes(u.tenant.name)?order.indexOf(u.tenant.name):order.length
  list.sort((a,b)=>by(a)-by(b))
  const span=Math.min(5.861,(d-4.58)/Math.ceil(list.length/2))
  const bulk=w/2-hall
  for(const s of sides){
    const row=list.filter((v,i)=>i%2===+(s>0))
    const cap=(d-row.length*span)/2
    const limit=y?r.balcony:r
    limit.block(s*(hall+bulk*.5),0,bulk+.104,d)
    k.box(ivory,s*(hall+1.779),y+rise/2,0,.202,rise,d)
    for(const a of sides){
      const z=a*(d-cap)/2
      k.box(ivory,s*(hall+.067),y+rise/2,z,.2,rise,cap)
      k.box(0x88796b,s*(hall-.05),y+.096,z,.054,.192,cap)
      if(cap>4.5){
        const x=s*(hall-.041),width=Math.min(cap-1.397,4.163)
        k.box(0xd3c2a8,x,y+1.76,z,.043,1.749,width+.143)
        k.box(0xfaf4e5,x-.025*s,y+1.76,z,.043,1.623,width)
        board(r,y?'2 этаж    •    Торговая галерея':'1 этаж    •    Супермаркет',x-.053*s,y+1.77,z,width-.121,.597,wine,-s*Math.PI/2,'#fff')
      }
    }
    for(const [j,u] of row.entries()){
      const z=((row.length-1)*.5-j)*span
      store(r,s,z,span,u,j+s+4,y)
    }
    k.box(0xe4dbc7,s*(hall+.11),y+3.578,0,.245,.89,d)
    k.box(0xb3a38b,s*(hall-.021),y+3.187,0,.071,.046,d)
    for(const x of [hall-.28,hall-.58])k.box(0xa3937f,s*x,y+.014,0,.086,.011,d-.106)
  }
}

function wayfinding(r,y){
  const {kit:k}=r
  const x=stair.x,z=y?stair.end-1.93:stair.start+1.497
  const top=rise+y-.375
  const face=y?Math.PI:0
  k.box(wine,x,top-.666,z,2.184,.468,.096)
  for(const a of sides)k.box(metal,x+.793*a,top-.196,z,.016,.511,.016)
  board(r,y?'1 этаж     •     Выход':'↖     2 этаж',x,top-.667,z+(y?-.051:.051),2.162,.446,wine,face,'#fff',true)
  board(r,y?'←    5    ХозмагиЯ   •    6    Рыбалка':'Выход   ↑',x,top-.667,z+(y?.051:-.051),2.162,.446,wine,face+Math.PI,'#fff',true)
  const band=r.depth/2-.157
  const items=r.directory.filter(u=>(u.tenant.level===2)===!!y)
  const count=items.length
  const height=Math.min(1.913,.408+count*.123)
  const u=y?-.032:-4.24,v=-band
  k.box(0xc2b39e,u,y+1.643,v,2.235,height+.047,.054)
  print(r,'fresh-level-'+y,358,272,(g,W,H)=>{
    g.fillStyle='#efe8d8';g.fillRect(0,0,W,H)
    g.fillStyle='#92194f';g.fillRect(0,0,W,45)
    text(g,(y?'2':'1')+' ЭТАЖ',66,23,92,'bold 24px sans-serif','#fff')
    text(g,'O`fresh',290,22,106,'bold 23px sans-serif','#fff')
    const step=(H-51)/count
    for(const [j,unit] of items.entries()){
      const cy=48+step*j
      if(j%2){g.fillStyle='#ded6c9';g.fillRect(0,cy,W,step)}
      g.fillStyle='#601435';g.fillRect(1,cy,31,step-1)
      text(g,'•',16,cy+step*.5,22,'bold 17px sans-serif','#fff')
      text(g,unit.tenant.name,38,cy+step*.51,W-43,'bold '+Math.floor(step*.65)+'px sans-serif','#3d322c','left')
    }
  },u,y+1.643,v+.034,2.168,height)
}

function ceiling(r,y){
  const k=r.kit,top=y? r.height-.291:rise-.284
  const {hall}=r.profile
  // The lights under the second floor stop at both sides of the cut-out.
  for(const x of [-4.47,-1.03,1.76,4.472]){
    k.box(0xb6aea1,x,top-.027,0,.121,.046,r.depth-.23)
    for(let i=-5;i<=5;i++)
      k.lamp(0xfff9eb,x,top-.058,i*2.479,.083,.061,2.317)
  }
  for(let i=-11;i<=11;i++){
    const z=i*1.231
    if(!y&&z>=stair.end&&z<=stair.start){
      const a=stair.x-stair.width*.5,b=stair.x+stair.width*.5
      k.box(metal,(a-hall)*.5,top-.009,z,hall+a,.018,.021)
      k.box(metal,(b+hall)*.5,top-.009,z,hall-b,.018,.021)
    }else k.box(metal,0,top-.009,z,hall*2,.018,.021)
  }
}

export function freshHall53(r){
  const b=deck(r)
  b.upstairs={x:0,z:-r.depth/2+1.422,ground:b.rise}
  r.portals.push({...b.upstairs,title:'Список заведений',r:1.291})
  for(const y of [0,b.rise]){
    fronts(r,y)
    wayfinding(r,y)
    ceiling(r,y)
  }
  shoppingGlass(r)
}
