import {desk,display} from './retail-fixtures.js'
import {aisleStop,board} from './food-supermarket-front.js'
import {shelfRows} from './food-merchandise.js'
import {glass,closeGlass} from './food-cases.js'
import {localMenu} from './refreshment.js'
import {print,text} from './press.js'

const gold=0xffc530,cream=0xffefcd,brown=0x5b3928,red=0xb41b2d,pearl=0xfff9ea

export function sweetsPlan(t,layout){
  if(t.poleUnit==='cake'&&t.name==='Сдобново')
    return {...layout,width:7.632,depth:8.432,height:3.33,profile:{
      code:'sdoba19',family:'food',confectionery:true,menu:'sweet',evidence:'chain',linear:true,hyper:true,
      color:0xeee1d0,tiles:0xe9dfd0,ceiling:0xf8f2e5,rib:0xbab5a8,grid:.61,accent:0xb14b1d}}
  const code=t.name==='Акконд'?'akkond':t.name==='Алёнка'?'alenka':/^сладкий мир$/iu.test(t.name)?'mir':''
  // At the corner of the long Medvedevo shop row, the shared tenant
  // estimate leaves no room for both side aisles and the low candy bins.
  if(t.saturn64==='candy'&&code==='mir')layout={...layout,width:7.454,depth:8.076}
  if(!code||layout.width<7.15)return null
  return {...layout,width:Math.min(layout.width,9.441),depth:Math.min(layout.depth,10.48),height:Math.min(layout.height,3.664),
    profile:{code,family:'food',confectionery:true,menu:'sweet',evidence:code==='mir'?'analogue':'chain',linear:true,hyper:true,
      color:code==='alenka'?0xf1d893:pearl,tiles:code==='akkond'?0xd5cfbc:0xf2e5d4,
      ceiling:code==='alenka'?0x3c3128:0xfffaeb,rib:code==='alenka'?0x494138:0xbab5a8,
      grid:code==='alenka'?.212:.61,accent:code==='alenka'?gold:code==='akkond'?red:0xa22356}}
}

// Shallow self-service bins with three tiers of individually wrapped sweets.
function candyBins(r,x,z,paint,items){
  const k=r.kit,wrap=[0x287562,0xcd921f,0x9b2364,0xc53331,0x5a3023,0x415c88]
  k.box(paint,x,.351,z,1.66,.688,1.099)
  k.box(brown,x,.068,z,1.73,.124,1.132)
  for(let j=0;j<3;j++){
    const v=z+.368-j*.368,y=.689+j*.134
    k.box(cream,x,y-.118,v,1.756,.244,.367)
    k.box(brown,x,y+.019,v+.182,1.758,.083,.012)
    for(let i=0;i<5;i++){
      const u=x+(i-2)*.347,c=wrap[(i+j*2)%wrap.length]
      const item=items[(2*i+j+(x>0?1:0))%items.length]
      k.box(pearl,u,y+.021,v+.195,.19,.076,.01)
      if(item)print(r,'bar-ticket'+item.id,108,46,(g,W,H)=>{
        g.fillStyle='#fffaeb';g.fillRect(0,0,W,H)
        text(g,item.title,W*.5,12,101,'bold 15px sans-serif','#3d271e')
        text(g,item.price+' ₽',W*.5,31,96,'bold 20px sans-serif','#831f26')
      },u,y+.021,v+.202,.189,.076)
      k.box(cream,u-.169,y+.061,v,.014,.101,.368)
      for(let m=0;m<4;m++){
        const a=u+(m%2-.5)*.136,b=v+(Math.floor(m/2)-.5)*.145
        const turn=.278*Math.sin(16*m+17*i+2*j)
        k.box(c,a,y+.049,b,.123,.082,.104,turn,turn*.385)
        k.box(m%3?cream:gold,a,y+.093,b,.092,.008,.038,turn)
      }
    }
  }
  if(paint===red){
    const edge=(q,level)=>[x+q*.891,.716+level*.618,z+.553-level*.638]
    glass(r,[edge(-1,0),edge(1,0),edge(1,1),edge(-1,1)])
    glass(r,[edge(-1,1),edge(1,1),[x+.891,1.334,z-.527],[x-.891,1.334,z-.527]])
    for(const s of [-1,1]){
      k.box(pearl,x+.889*s,1.022,z+.234,.032,.894,.032,0,0,-.8)
      k.box(pearl,x+.89*s,1.329,z-.304,.034,.023,.47)
    }
    k.box(pearl,x,1.34,z-.071,1.822,.048,.042)
  }else{
    const rail=paint===gold?brown:0xc2a675
    for(let i=0;i<17;i++)k.box(rail,x+.098*(i-8),.374,z+.557,.037,.578,.021)
    for(const s of [-1,1]){
      glass(r,[[x+s*.88,.663,z+.563],[x+s*.88,.663,z-.56],
        [x+s*.88,1.211,z-.56],[x+s*.88,.923,z+.563]])
      k.box(cream,x+s*.88,1.068,z,.02,.02,1.167,0,0,.255)
    }
    glass(r,[[x-.88,.665,z+.564],[x+.88,.665,z+.564],[x+.88,.926,z+.564],[x-.88,.926,z+.564]])
  }
  r.block(x,z,1.762,1.18)
}

// Display cakes on round boards under a glazed hood.
function cakeStand(r,x,z,side){
  const k=r.kit
  k.box(brown,x,.374,z,1.713,.743,1.114)
  k.box(cream,x,.721,z,1.736,.079,1.128)
  k.box(cream,x,.396,z+.556,1.649,.532,.035)
  for(const s of [-1,0,1]){
    const u=x+s*.512
    const glaze=s<0?0xf9dfed:s?0xf5ebcc:0xf6f2e6
    k.rod(0xc08d50,u,.772,z,.454,.022,.454)
    k.rod(glaze,u,.874,z,.412,.186,.412)
    if(!s&&side<0)k.rod(glaze,u,1.014,z,.236,.13,.236)
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9
      k.ball(i%3===0?0xe4969f:pearl,u+.152*Math.cos(a),.978,z+.152*Math.sin(a),.036,.025,.036)
    }
  }
  for(const s of [-1,1]){
    k.box(brown,x+s*.833,.981,z+.551,.041,.506,.053)
    glass(r,[[x+s*.833,.746,z+.551],[x+s*.833,.746,z-.551],
      [x+s*.833,1.224,z-.551],[x+s*.833,1.224,z+.551]])
  }
  k.box(cream,x,1.222,z+.545,1.731,.036,.065)
  glass(r,[[x-.838,.751,z+.551],[x+.838,.751,z+.551],[x+.838,1.222,z+.551],[x-.838,1.222,z+.551]])
  glass(r,[[x-.838,1.22,z+.551],[x+.838,1.22,z+.551],[x+.838,1.22,z-.551],[x-.838,1.22,z-.551]])
  r.block(x,z,1.734,1.142)
}

export function sweetShop(r){
  const {width:w,depth:d,height:h,zCounter:z,accent:a,profile:p,kit:k}=r
  const sunny=p.code==='alenka',dark=p.code==='akkond',wall=sunny?brown:dark?red:0xeee1d0
  const items=localMenu({room:r,tenant:r.tenant}).filter(a=>a.section==='Сладости')
  const top=sunny?0xf5c996:dark?cream:0xfee08f
  const ink=sunny?'#5e2a1c':'#fff'
  desk(r,sunny?a:top,sunny?top:pearl,2.528)
  if(sunny)for(let j=-10;j<=10;j++)k.box(brown,j*.117,.409,z+.381,.042,.624,.026)
  else for(const s of [-1,1])k.box(dark?a:cream,0,.505+s*.203,z+.381,2.355,.075,.026)
  k.box(a,0,.495,z+.415,1.15,.297,.044)
  board(r,'КАССА',0,.495,z+.447,1.099,.248,a,0,ink)
  const back=display(r,0,-d/2+.088)
  shelfRows(back,w-1.42,['cookies','candy','candy','cookies','candy'],{frame:wall,trim:top,labels:true,rail:false})
  k.box(a,0,2.446,-d/2+.238,w,.671,.421)
  board(r,r.tenant.name,0,2.428,-d/2+.465,3.228,.578,a,0,ink,true)
  const u=w/2-1.509,front=d/2-(d>7.5?1.99:1.034),run=d-1.846
  for(const s of [-1,1]){
    const face=-s*Math.PI/2,f=display(r,s*(w/2-.105),.128,face)
    shelfRows(f,run,s<0?['candy','candy','cookies','candy','candy','cookies']:['cookies','bread','candy','cookies','bread'],
      {frame:wall,trim:a,cold:!dark&&s>0,labels:true,rail:false,height:2.178})
    f.block(0,.255,run,.702)
    f.box(a,0,2.44,.264,run,.38,.54)
    board(r,s<0?'ШОКОЛАД  •  КОНФЕТЫ':'К ЧАЮ',s*(w/2-.662),2.444,.128,3.204,.356,a,face,ink)
    const v=d>7.5?.598:.407
    aisleStop(r,s*u,v,s<0?'Сладости':'Десерты',[s<0?'Сладости':'Десерты'])
    if(p.code==='sdoba19')cakeStand(r,s*(w/2-1.852),front,s)
    else candyBins(r,s*(w/2-1.852),front,a,items)
    const x=s*1.72
    for(const offset of [-1,1]){
      const zz=offset*d*.234
      if(sunny){
        k.box(brown,x,h-.13,zz,.175,.1,d*.363)
        k.lamp(0xffefcf,x,h-.187,zz,.166,.019,d*.351)
      }else if(dark){
        k.box(cream,x,h-.105,zz,.624,.173,.619)
        k.lamp(0xfff6e8,x,h-.198,zz,.556,.026,.556)
      }else{
        for(let i=0;i<22;i++){
          const theta=i*Math.PI/11
          k.lamp(0xffefd7,x+.572*Math.sin(theta),h-.318,zz+.572*Math.cos(theta),.169,.059,.059,theta)
          if(!(i%11))k.rod(a,x,h-.16,zz+.572*Math.cos(theta),.022,.32,.022)
        }
      }
    }
  }
  closeGlass(r)
}
