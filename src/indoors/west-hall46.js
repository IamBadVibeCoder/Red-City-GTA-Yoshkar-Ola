import {stairGalleries,deck} from './museum-stairs.js'
import {board} from './food-supermarket-front.js'
import {store} from './mall-display.js'
import {shoppingGlass} from './mall-glass.js'

const sides=[-1,1]
const chalk=0xe6e1d8,iron=0x46484c,graphite=0x222531,white=0xf5f2e9
const signs=['ЦОКОЛЬ   •   ЭКОНОМ','1   •   СУПЕРМАРКЕТ','2   •   DDX FITNESS','3   •   РАЗВЛЕЧЕНИЯ']
const colors=[0xb04836,0x972c35,0x47385b,0x214682]
const labels=['Цоколь · Эконом','ДаНада · Справочная','Второй этаж · DDX Fitness','Третий этаж · Фан Кидс']
const level=t=>t.level<0?-1:(t.level||1)-1

function ceiling(r,n){
  const k=r.kit,y=(n+1)*r.balcony.rise-.24,d=r.depth
  // The black ceiling and fluorescent battens run beside the open wells.
  // Leave the entire prism over each flight free for the follow camera.
  for(const x of [-7,-2.14,0,2.14,7]){
    const rail=x===0
    k.box(rail?0x565762:0x242731,x,y-.085,0,rail?.41:.185,.17,d-.19)
    if(!rail)for(let i=-3;i<=3;i++)
      k.lamp(0xfffaf0,x,y-.191,i*5,.096,.051,4.809)
  }
  for(const z of [-16,-12,-8,-4,0,4,8,12,16]){
    if(Math.abs(z)<5)continue
    k.box(0x454345,0,y-.038,z,17.619,.078,.147)
  }
}
function panels(r,n){
  const {kit:k,dy,block}=deck(r,n)
  const {width:w,depth:d,profile:{hall},balcony:b}=r
  const side=w*.5-hall
  if(n<0){
    k.box(0xc9bdac,0,-.116,0,w,.232,d)
    for(const s of sides)k.box(chalk,0,b.rise*.5,s*(d-.18)*.5,w,b.rise,.18)
  }
  const u=r.directory.filter(a=>level(a.tenant)===n)
  const selected=['Простая еда','Smart','Оза','М.Косметик']
  const rank=a=>selected.includes(a.tenant.name)?selected.indexOf(a.tenant.name):selected.length
  if(n===0)u.sort((a,b)=>rank(a)-rank(b))
  const full=Math.ceil(u.length/2)
  const span=Math.min(6.46,(d-2.41)/Math.max(1,full))
  for(const s of sides){
    const row=u.filter((a,j)=>j%2===(s===1?1:0))
    block(s*(hall+side*.5),0,side+.134,d)
    k.box(chalk,s*(hall+1.855),b.rise*.5,0,.236,b.rise,d)
    const cap=(d-span*row.length)/2
    for(const end of sides){
      const z=end*(d-cap)/2
      k.box(chalk,s*(hall+.063),b.rise*.5,z,.21,b.rise,cap+.009)
      k.box(0x898585,s*(hall-.055),.091,z,.072,.182,cap)
      if(cap>6.2){
        k.box(colors[n+1],s*(hall-.076),1.672,z,.079,1.951,4.695)
        board(r,signs[n+1],s*(hall-.124),dy+1.71,z,4.435,1.187,colors[n+1],-s*Math.PI/2,'#fff',true)
      }
    }
    k.box(0xa6a5a4,s*(hall+.099),3.12+(b.rise-3.12)*.5,0,.276,b.rise-3.12,d)
    for(const [j,unit] of row.entries()){
      const z=((row.length-1)*.5-j)*span
      store(r,s,z,span,unit,j+2*(n+1),dy)
    }
    for(const x of [hall-.317,hall-.58,1.176])
      k.box(0x877761,s*x,.008,0,.067,.016,d-.09)
  }
}
function pointing(r,n,x,z,text,angle=0){
  const {kit:k,dy}=deck(r,n),y=r.balcony.rise-.961
  k.box(graphite,x,y,z,4.69,.759,.104)
  board(r,text,x,dy+y,z-.059*Math.cos(angle),4.554,.644,graphite,angle+Math.PI,'#fff',true)
  for(const s of sides)k.box(iron,x+s*1.961,y+.598,z,.046,.438,.046)
  board(r,text,x,dy+y,z+.059*Math.cos(angle),4.554,.644,graphite,angle,'#fff',true)
}
function benches(r,n){
  const {kit:k,dy,block}=deck(r,n)
  const spot=4.124
  for(const s of sides){
    const x=spot*s,z=n===0?8.24:-9.912
    k.box(iron,x,.274,z,.667,.478,2.616)
    for(let i=0;i<5;i++)k.box(0xc09366,x+(i-2)*.14,.523,z,.131,.071,2.688)
    for(const edge of sides){
      k.box(0x494848,x,.604,z+1.266*edge,.696,.352,.059)
      k.box(0x8e8a82,x,.395,z+1.804*edge,.753,.79,.72)
      k.box(0x373a38,x,.757,z+1.804*edge,.693,.125,.67)
      for(let j=0;j<7;j++){
        const a=j*2.39
        k.box(j%2?0x73865a:0x4f7658,x+Math.cos(a)*.144,1.066+.062*(j%3),z+1.804*edge+Math.sin(a)*.144,.082,.72,.066,a,.38)
      }
    }
    block(x,z,.792,4.375)
    if(n===2||n===0)(r.waiting??=[]).push({x,z:z-.375,yaw:s*1.54,speed:0,phone:s===1,
      seated:.56,ground:dy,variant:n*5+(s===1?7:3),phase:n*.335+s})
  }
}
export function westHall(r){
  const b=stairGalleries(r,{
    basement:true,width:2.266,offset:4.246,start:3.942,end:-3.796,steps:24,
    pale:0xc2bbb1,step:0xc8c5c1,iron:0x434145,bronze:0xb4b6b5,accent:0x363840,
    slab:0xd9cbb4,ceiling:0x25272a,titles:signs,down:['','Цоколь · Эконом','К выходу','Второй этаж'],
    labels:[labels[1],labels[2]],
    focus(p){
      const n=Math.round((p.ground||0)/this.rise)
      if(!n)return
      this.labels[1]=labels[n+1]
      this.upstairs=r.portals.find(q=>q.tenant&&q.ground===n*this.rise)||this.upstairs
    }
  })
  for(const n of [-1,0,1,2]){
    ceiling(r,n)
    panels(r,n)
    benches(r,n)
    if(n)for(const s of sides){
      const z=s*(r.depth*.5-.155)
      const yaw=s<0?0:Math.PI,y=n*b.rise+1.937
      r.kit.box(colors[n+1],0,y,z,9.118,2.664,.17)
      board(r,signs[n+1],0,y,z-s*.094,8.527,1.43,colors[n+1],yaw,'#fff',true)
    }
  }
  pointing(r,0,0,13.16,'←   2 этаж     •     Цоколь   →')
  pointing(r,0,b.basement.x,-5.64,'Цоколь   ↓   Эконом',Math.PI)
  pointing(r,1,0,6.43,'Фан Кидс   •   Warpoint   →')
  pointing(r,2,0,-5.649,'Выход   ↓   Второй этаж',Math.PI)
  b.focus({ground:b.rise})
  shoppingGlass(r)
}
