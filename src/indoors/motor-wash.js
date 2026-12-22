import {vehicleEntry} from '../garage.js'
import {display} from './retail-fixtures.js'
import {sign} from './finish.js'
import {autumn} from './graphics.js'
import {pivot} from './collection-kit.js'
import {parkedCars} from './motor-model.js'
import {aluminium,bouquet,coffeeStand,graphite,ink,lounge,panorama,reception,white} from './motor-fit.js'
import {gloss} from './motor-gloss.js'

const pi=Math.PI,sides=[-1,1]
const blue=0x215584,frost=0xd6e8ed,orange=0xe0631e
const standard={family:'wash',mode:'wash',code:'wash',w:13.6,d:10.85,h:4.261,
  grid:.619,rib:0xbcbeba,blind:true,tiles:0x9ca5ab,color:0xe4e2db,accent:blue,evidence:'analogue'}
const detail={code:'detail',h:4.412,tiles:0xc2b39e,accent:0x473932,
  color:0x39383a,ceiling:0x292a2c,rib:0x464649,linear:true,grid:1.123,dark:true}
const robot={code:'robot',auto:true,w:15.436,d:13.89,h:4.621,tiles:0xa8a7a5,accent:0x225181,
  rib:0x878a8b,ceiling:0x71777c,grid:.745,linear:true}

export function washPlan(d,t){
  const n=t.name||'',addr=t.addr||d.b?.addr
  const exact=addr==='улица Карла Либкнехта, 112'
  const a=/Чехова, 10$/i.test(addr)
  const template=/^f5/iu.test(n)?{...detail,code:'f5',evidence:a?'part':'analogue',w:12.492,accent:0x264f54}:
    /робо|roboprime|робопрайм/iu.test(n)?{...robot,evidence:exact?'part':'analogue',length:exact?16.77:13.9}:
    /эксперт|expert/iu.test(n)?{...robot,w:12.72,d:10.565,accent:0x972d32,code:'ultra',evidence:'chain'}:
    /лератон|leraton|шик|s7/iu.test(n)?{...detail,accent:/S7/i.test(n)?0x693c32:detail.accent,
      d:/либкнехта/iu.test(addr)?9.131:12.673}:
    /мой сам/iu.test(n)?{code:'self',w:14.273,d:13.616,accent:0x2c5e65}:
    /автобаня/iu.test(n)?{code:'dual',w:14.86,d:12.73,accent:0xa9332c}:
    /акватория|посейдон/iu.test(n)?{code:'aqua',w:13.547,d:9.307,accent:0x207aa2}:
    /мансарда/iu.test(n)?{w:13.19,d:9.546,h:3.331,accent:0x974422}:
    {w:13.756,d:10.182,accent:0x1e4f75}
  return {...standard,...template}
}

function bottle(f,u,y,v,i,size=1){
  const c=[0x336d78,white,0xe29d3f,0x2e4a54,0x53a5ac][i%5]
  f.rod(c,u,y+size*.117,v,size*.112,size*.234,size*.104)
  f.rod(ink,u,y+size*.257,v,size*.068,size*.058,size*.068)
  f.box(i%2?white:ink,u,y+size*.306,v,.117,.034,.033,0,.048)
  f.box(0xedece3,u,y+size*.104,v+.049*size,size*.083,size*.119,.009)
  f.box(i%3?blue:orange,u,y+size*.109,v+.054*size,size*.076,size*.051,.005)
}
function rack(r,f,rows=3){
  f.block(0,.222,1.776,.481)
  f.box(graphite,0,.954,.034,1.758,1.855,.065)
  for(let i=0;i<rows;i++){
    const y=.438+.441*i
    f.box(r.profile.dark?0x8e694e:aluminium,0,y,.287,1.782,.065,.431)
    for(let j=0;j<9;j++)bottle(f,(j-4)*.174,y+.045,.279,i+j%3,1.046)
  }
  for(const s of sides)f.box(ink,s*.871,.914,.254,.042,1.814,.456)
  sign(r,...f.point(0,1.78,.154),1.68,.22,f.yaw,ink,'Автошампунь · 125 ₽')
}

function grid(r,f,x,z,w,d){
  const h=r.height
  f.box(0x858889,x,.019,z,w,.035,d)
  f.box(graphite,x,.044,z,.38,.034,d)
  for(let i=-Math.floor(d/.202);i<=Math.floor(d/.202);i++)
    f.box(0x8f9494,x,.067,z+i*.099,.336,.021,.045)
  for(const s of sides){
    f.box(0xd0561a,x+s*.982,.046,z,.102,.018,d)
    f.box(ink,x+s*1.126,.067,z,.115,.062,d-.066)
    for(let i=-2;i<=2;i++){
      f.box(0xdb511e,x+s*1.192,.134,z+i*d*.167,.082,.181,.116)
      f.box(ink,x+s*1.192,.226,z+i*d*.167,.139,.017,.127)
    }
    const u=x+s*(w/2-.353)
    f.box(graphite,u,h-.451,z,.132,.294,d)
    for(let i=-2;i<=2;i++)f.box(ink,u,h-.297,z+i*d*.212,.042,.696,.056)
    f.rod(blue,u+.119,h-.506,z,.091,d,.091,0,0,pi/2)
  }
}
function carriage(r,f,x,z,w,d){
  const h=r.height-.513
  const parts=pivot(r,f,'Робомойка · портал',x,h,z,b=>{
    b.box(aluminium,0,-.091,0,w-.332,.259,.327)
    b.box(white,0,-.326,0,w-.262,.44,.356)
    b.box(blue,0,-.531,.152,w-.382,.073,.093)
    for(let i=-4;i<=4;i++)b.box(0xab2b29,i*.116,-.301,.182,.056,.177,.024,0,-.452)
    for(const s of sides){
      const u=s*(w/2-.526)
      b.box(ink,u,-.25,0,.23,.521,.448)
      b.box(graphite,u,1.99-h,0,.165,1.17,.145)
      b.rod(0x919a9f,u,1.263-h,0,.088,1.996,.088)
      b.rod(graphite,u,(2.456-h)/2,0,.11,h-2.356,.094)
      b.box(0x7d878e,u,h>3?-.438:-.661,.051,.23,.074,.059)
      for(let j=0;j<7;j++)b.box(blue,u-s*.062,.497-h+j*.261,0,.074,.056,.061)
    }
  })
  const at=t=>{
    const distance=(d*.5-1.116)*Math.sin(t*.457)
    parts.position.set(...f.point(x,h,z+distance))
  }
  at(0)
  return at
}
function lights(r){
  const {height:h,width:w,depth:d,kit:k}=r
  if(!r.profile.linear)return
  for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
    const x=i*w*.191,z=j*d*.333
    k.box(graphite,x,h-.14,z,.226,.183,d*.302)
    k.lamp(0xe6f4ff,x,h-.242,z,.174,.059,d*.298)
  }
}
function hexagon(f,x,y,z,rad){
  for(let j=0;j<6;j++){
    const a=pi*(j+.5)/3
    f.box(frost,x+.866*rad*Math.cos(a),y+.866*rad*Math.sin(a),z,rad+.013,.033,.059,0,a+pi/2,0,false)
  }
}

// A display through an observation opening in the lounge. The player's
// actual car stays in the outdoor simulation throughout a visit.
function bay(r){
  const {height:h,width:w,depth:d,kit:k,profile:p}=r
  const wall=2.176,space=w/2-wall-.14
  if(space<3.816||d<8.218)return null
  const x=-wall-space/2,z=0,c=p.dark?ink:aluminium
  const f=display(r,x,z),side=display(r,-w/2,0,pi/2)
  f.block(0,0,space+.223,d-.153)
  f.box(c,0,h*.5,-d*.5+.078,space,h,.121)
  f.box(c,0,h*.5,d*.5-.087,space,h,.121)
  f.box(p.dark?0x26282a:0xc7c8c8,-space*.5,h*.5,0,.128,h,d)
  for(let j=-Math.floor(d*3.1);j<=Math.floor(d*3.1);j++)
    f.box(p.dark?0x333536:0x949b9d,-space*.5+.069,h*.5,j*.156,.04,h,.033)
  // Soft shutter, threshold, jambs and sight panes at both ends.
  for(const s of sides){
    const zz=s*(d*.5-.159)
    const high=h-.471
    f.box(0xaaaeb1,0,high*.5,zz,space-.326,high,.043)
    for(let j=0;j<Math.floor(high/.345);j++)
      f.box(0x92979a,0,.22+j*.345,zz-s*.032,space-.387,.036,.034)
    for(let j=-1;j<=1;j++){
      f.box(graphite,j*.912,1.739,zz-s*.056,.769,.376,.044)
      f.box(0x839fa9,j*.912,1.74,zz-s*.088,.709,.306,.031)
    }
    for(const i of sides)f.box(ink,i*(space/2-.224),high*.5,zz-s*.075,.092,high,.13)
  }
  if(p.dark){
    for(let i=-2;i<=2;i++)hexagon(side,i*1.497,1.868,.324,.968)
    for(const s of sides)f.box(0xdaebef,s*.9,.018,0,.041,.018,d,0,0,0,false)
    const rear=display(r,x,2.29-d/2)
    for(const s of sides)for(let i=0;i<4;i++)bottle(rear,s*(1.056+.175*i),.063,0,i)
  }else if(p.auto)grid(r,f,0,0,space,d-.438)
  else{
    f.box(0x8e999f,0,.013,0,space,.026,d-.359)
    f.box(ink,0,.032,0,.284,.026,d-.418)
    for(const s of sides){
      f.box(0x42494e,s*(space/2-.468),h-.318,0,.134,.15,d-.196)
      for(let j=0;j<13;j++){
        const a=j*2*pi/13
        f.rod(0x203949,-space/2+.198,1.642+.388*Math.cos(a),s*2.7+.388*Math.sin(a),.048,.221,.053,0,0,pi/2+a)
      }
      f.box(0xb5b8bc,-space/2+.21,1.661,s*2.3,.142,1.826,.107,0,0,-s*.198)
    }
    for(const y of [1.046,2.66])side.lamp(0xebf9fc,0,y,.295,d-.472,.081,.074)
  }
  const car=vehicleEntry(p.dark?'importLux':p.auto?'importSedan':'liftback')
  parkedCars(r,[{x,z:.281,v:car,theta:pi,paint:p.dark?0x292628:p.auto?0x315377:0x60585a,y:p.auto?.076:.029}],'Бокс за стеклом')
  // Frame the public viewing window. Continuous narrow rails make the solid
  // collision edge readable even at small horizontal resolutions.
  const length=d-.424
  k.box(p.dark?graphite:0x9ca1a1,-wall,h*.5,length*.5-.194,.199,h,.317)
  k.box(p.dark?graphite:0xcfcecb,-wall,h*.5,1.284-d/2,.196,h,2.498)
  const n=Math.max(2,Math.round((length-2.55)/2.93))
  const span=(length-2.55)/n
  for(let i=0;i<n;i++){
    const u=2.622-length/2+span*(i+.5)
    k.box(c,-wall,.287,u,.216,.56,span)
    k.box(c,-wall,(h+2.736)*.5,u,.161,h-2.742,span)
    k.box(p.accent,-wall+.104,.524,u,.061,.14,span)
    k.box(graphite,-wall,1.424,u-span/2,.159,2.761,.086)
    k.box(graphite,-wall,2.715,u,.173,.11,span)
    k.box(aluminium,-wall+.065,2.34,u,.079,.047,span)
  }
  sign(r,-wall+.105,1.97,-d/2+1.238,1.715,.437,pi/2,p.accent,p.auto?'Робомойка':'Мойка',p.dark?'Детейлинг':'Соседний бокс')
  return p.auto?carriage(r,f,0,0,space,d-.359):null
}


function loungeWall(r){
  const {height:h,width:w,depth:d,kit:k,profile:p}=r
  const right=w*.5,back=-d*.5
  const f=display(r,right,back+2.037,-pi/2)
  if(p.dark){
    if(p.code==='f5'){
      // Folded metal and short light strips over the upholstered bench.
      for(let i=0;i<5;i++)for(let j=0;j<7;j++){
        f.box((i+j)%3?0x224d55:0x2d6872,(i-2)*.75,.39+j*.62,.049,.815,.594,.142,
          (i-j)%2*.123,(i+j)%2?.421:-.435)
      }
    }else{
      for(let i=-16;i<=16;i++)f.box(i%3?0x725441:0x875b37,.131*i,1.608,.064,
        .119,3.18,.081)
    }
    for(const s of sides)f.lamp(0xffdfb1,s*1.631,1.699,.136,.036,2.788,.044)
    panorama(r,f,0,1.895,.167,2.346,vehicleEntry('sport'))
    const s=display(r,0,back)
    s.rod(0xffe6c6,0,1.512,.021,1.819,.041,1.819,0,0,pi/2,false)
    s.rod(0x543828,0,1.512,.061,1.672,.064,1.672,0,0,pi/2)
  }else{
    f.box(0x888d90,0,h*.5,.087,3.947,h,.138)
    for(let i=-8;i<=8;i++)f.box(i%3?0xc2c5c6:0xbfc4c9,.228*i,1.686,.174,.216,3.245,.049)
    f.box(p.accent,0,.958,.247,3.911,.176,.122)
    panorama(r,f,0,2.295,.239,2.153,vehicleEntry('importExtra'))
  }
  if(right>=5.346)lounge(r,display(r,right-1.123,back+2.125,-pi/2),0,0,p.dark?0x763e28:0x354c5a,20)
  if(d>9.2&&right>6.36){
    const u=right-.595,v=.718
    coffeeStand(r,display(r,u,v,-pi/2),0,0)
    k.box(0x798188,u,.471,v+.89,.712,.943,.772)
    k.box(white,u,.946,v+.89,.738,.064,.829)
    bouquet(k,u,1.005,v+.89)
    r.block(u,v+.89,.735,.837)
  }
  if(right>5.132&&d>8.16)rack(r,display(r,right,3.241,-pi/2))
}

export function washRoom(r){
  const {kit:k,profile:p,width:w,depth:d,zCounter:z}=r
  const end=d*.5
  reception(r,'Автошампунь · 125 ₽',p.dark,3.201)
  lights(r)
  const animate=bay(r)
  loungeWall(r)
  for(const s of sides){
    const x=s*2.822
    for(let j=0;j<4;j++)bottle(k,s*(.725+j*.202),1.015,z-.056,j)
    if(s===1){
      sign(r,x+.547,2.32,-end+.066,2.834,.608,0,ink,'Мойка  •  290 ₽','Со своим средством  •  130 ₽')
      const width=w*.5-1.456
      k.box(graphite,1.33+width/2,1.569,end-.078,width,2.274,.105)
      autumn(r,1.33+width/2,1.536,end-.158,width-.173,2.011,1)
      k.box(aluminium,1.33+width/2,1.536,end-.177,.062,2.111,.047)
    }
  }
  // Standing customer looking into the adjacent bay. Keep the counter
  // approach and the stand separate even on the shortest branch layout.
  if(w>12&&d>8.2)r.hosts=[{x:-1.271,z:.607,yaw:-pi/2,variant:r.seed%2?7:2,speed:0,job:'skyline'}]
  if(w>=9.3&&d>=7.63)gloss(r,Math.min(3.133,w*.5-1.921),Math.min(1.796,end-3.092),animate)
  else if(animate){
    let time=0
    r.demonstration={advance(dt){animate(time+=dt)},stop(){}}
  }
}
