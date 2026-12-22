import {store} from './mall-display.js'
import {shoppingGlass} from './mall-glass.js'
import {board} from './food-supermarket-front.js'

// The address directory places units on several lines. The two freestanding
// rows leave continuous cross aisles at both ends and the centre aisle open.
export function ananasHall(r,vending){
  const {kit:k,width:w,depth:d,height:h}=r
  const side=[-1,1]
  const line=[-8.31,0,8.31],metal=0xa9a7a4,red=0xb6332c
  const inner=r.directory.filter(a=>a.door===r.door||a.tenant.name==='Магнит'||a.tenant.name==='Ермолино'||
    a.tenant.name==='МТС'||a.tenant.name==='Билайн'||a.tenant.name==='КанцПарк')
  const outer=r.directory.filter(a=>!inner.includes(a))
  for(const s of side)for(const which of [0,1]){
    const all=which?outer:inner
    const list=all.filter((u,j)=>j%2===(s===1?1:0))
    const hall=which?10.94:3.58
    const length=which?d-3.54:d-13.31
    const span=length/list.length
    const row={...r,profile:{...r.profile,hall},prints:r.prints??=new Map()}
    const thickness=which?w*.5-hall:1.946
    const x=s*(hall+thickness*.5)
    r.block(x,0,thickness+.227,which?d:length+.122)
    k.box(0xd0cbc6,s*(hall+1.797),h*.5,0,.29,h,which?d:length)
    k.box(0xe4ded7,x,3.126+(h-3.126)/2,0,thickness,h-3.126,length)
    for(const a of side){
      const size=which?(d-length)*.5:.108
      const end=a*(length+size)*.5
      k.box(0xece7df,x,h*.5,end,thickness,h,size)
      if(!which)board(r,a>0?(s>0?'3 линия':'1 линия'):'Выход',x,2.52,end+a*.06,1.641,.439,red,a>0?0:Math.PI)
    }
    for(const [j,t] of list.entries())store(row,s,((list.length-1)*.5-j)*span,span,t,j+which*8)
    if(!which){
      const back=s*(hall+thickness+.012)
      for(let j=0;j<list.length;j++){
        const z=((list.length-1)*.5-j)*span
        const title=list[j].tenant.name
        k.box(0x9a8f84,back,1.67,z,.081,1.135,span*.811)
        board(r,title,back+s*.055,1.67,z,span*.769,.982,0xe9e5d7,s*Math.PI/2,'#48382e')
      }
    }
  }
  for(const j of [0,1,2]){
    const x=line[j]
    const label=(j+1)+' линия'
    for(const s of side){
      k.box(0x907763,x+1.964*s,.012,0,.087,.023,d-.138)
      for(let a=-5;a<=5;a++){
        k.box(metal,x+1.291*s,h-.078,a*2.85,.635,.151,1.244)
        k.lamp(0xfffaf0,x+1.291*s,h-.157,a*2.85,.603,.018,1.189)
      }
    }
    for(const s of side){
      const z=s*(d*.5-5.363)
      k.box(metal,x,h-.383,z,2.736,.65,.14)
      board(r,label,x,h-.383,z+.084,2.67,.61,red)
      board(r,label,x,h-.383,z-.084,2.67,.61,red,Math.PI)
    }
  }
  for(let i=0;i<3;i++)vending(r,1.268+.889*i,10.775,i===2?'КОФЕ':'ПЛАТЕЖИ',i)
  shoppingGlass(r)
}
