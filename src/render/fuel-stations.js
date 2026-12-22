import {nolkaCanopy77,nolkaShop77,nolkaColumn77} from './nolka-walls77.js'
import {medgaz} from './medgaz.js'
import {contains} from "../geo/index.js"
import {venueWall,flank,doors,caption} from './venue-parts.js'
import {panel} from './retail-base.js'
import {side,face} from './academic-base.js'

const metal=0x5b6468,casing=0xd6dcd8,shade=0x3c474b,slate=0x1e2529
const white=0xeeeae0,black=0x172125,lemon=0xf5c444,red=0xc7262c
const hex=c=>'#'+c.toString(16).padStart(6,'0')
const liveries={
  Татнефть:[0x086144,0xd63131,0xecf1eb,0x263839],
  Лукойл:[0xc72031,0xb82333,0xf2eeea,0x575958],
  Бекар:[0x275484,0xe4722a,0xe5eaee,0x33557e],
  Ирбис:[0x277543,0x69aa42,0xe4e5e3,0x343b40],
  Эксперт:[0x145180,0xd53b25,0xe0e5e7,0x283952],
  Teboil:[0x1762a1,0xfb902a,0xf5f2ee,0x1c3455],
  Медгаз:[0x225788,0x62a6d8,0xe3ebef,0x294969],
  Октан:[0x256b61,0x75af38,0xe6e8df,0x3d5d56],
  'Volga Resurs':[0x084586,0x179ba1,0xe5e8ec,0x2d3f51]
}
const scheme=name=>liveries[name]||liveries[{Expert:'Эксперт',МедГаз:'Медгаз'}[name]]||
  [0x883926,0xd48c28,0xe5e3d9,0x383232]
const whiteUV=[.632,.24,.638,.24,.638,.233,.632,.233]

function flat(w,x,z,y,width,len,tone,lit=false){
  const u=x-width/2,v=z-len/2
  ;(lit?w.retail:w.batch).quad(tone,w.point(u,y,v),w.point(u+width,y,v),
    w.point(u+width,y,v+len),w.point(u,y,v+len),lit?whiteUV:undefined)
}
function sheet(w,a,b,c,d,width,col,y=.026,tile='stripes'){
  const [x,,z]=w.point(a,0,b),[u,,v]=w.point(c,0,d)
  w.g.use(tile).strip(col,x,z,u,v,width,y,5.591,0)
}
function signboard(w,u,y,d,width,h,text,col,ink='#fffbe7'){
  w.box(col,u,y,d-.102,width+.084,h+.079,.184)
  caption(w,u,y,d+.011,width,h,text,hex(col),ink)
}
function fuelShop(g,b,d,name,detail,c){
  const small=b.h<4.2||b.type==='kiosk'
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i),L=w.len
    const front=(d.x-w.x)*w.cos+(d.z-w.z)*w.sin
    const entry=Math.abs((d.x-w.x)*w.sin-(d.z-w.z)*w.cos)<.088&&front>0&&front<L
    const h=b.h
    const count=Math.max(1,Math.ceil(L/4.7))
    for(let i=0;i<count;i++){
      const u=(i+.5)*L/count,width=L/count
      face(w,c[2],u,h*.5-.034,0,width+.009,h+.097,small?11:12)
      if((entry||L>9)&&width>1.63){
        const garage=u>16.774&&b.id===13197
        if(garage)face(w,c[0],u,1.93,.032,width-.324,3.813,5)
        else{
          const height=Math.min(2.495,h-1.17)
          const base=height/2+.306
          w.rect(shade,u,base,.018,width+.002,height)
          const n=Math.max(1,Math.round(width/1.76))
          for(let j=0;j<n;j++){
            const x=u+((j+.5)/n-.5)*width
            panel(w,entry?(i+j)%3===1?19:16:10+i%6,x,base,.045,width/n-.07,height-.119,0xb8c5c6)
            if(entry&&detail)w.rect(metal,x,height*.764+.316,.075,width/n-.034,.062)
          }
        }
      }
      if(!small&&width>1.84&&h>5){
        panel(w,10+i%4,u,h-1.761,.024,width-.245,1.286)
        w.rect(slate,u,h-1.761,.051,.056,1.286)
      }
    }
    w.rect(c[3],L*.5,.135,.064,L,.297)
    w.box(c[0],L*.5,h-.319,.045,L+.098,.638,.187)
    w.rect(c[1],L*.5,h-.573,.169,L+.056,.079)
    if(entry||L>10.982&&i%2===0){
      signboard(w,L/2,h-.295,.239,Math.min(L-.044,Math.max(3.43,name.length*.438)),.39,name,c[0])
    }
    if(entry&&detail)w.box(silver,L*.5,.064,.186,L+.032,.163,.414)
  }
  g.use('plain').horizontal(shade,b,b.h+.006)
  const w=venueWall(g,b,detail,{...d,angle:Math.atan2(-d.nx,d.nz)})
  w.box(casing,0,1.233,.166,2.104,2.474,.167)
  doors(w,0,.022,.261,1.959,2.328,metal)
  if(detail){
    w.box(metal,0,2.454,.441,2.438,.133,.893)
    caption(w,0,2.457,.899,1.234,.137,'КАССА',hex(c[3]))
    w.rect(white,.535,1.577,.347,.483,.388)
    w.rect(c[0],.535,1.718,.363,.452,.074)
    w.rect(metal,.535,1.61,.364,.326,.047)
    w.rect(metal,.535,1.511,.364,.316,.044)
  }
  sheet(w,0,0,0,3.047,4.383,0xbcb7a9,-.002,'paving')
}
const silver=0x9ca5a5
function dispenser(w,u,z,c,numbers,labels){
  // The collision capsule hugs this narrow concrete island. The two
  // recessed cabinet faces are 415 mm either side of the centreline.
  w.box(shade,u,.108,z,1.11,.223,3.725)
  w.box(silver,u,.197,z,1.045,.108,3.714)
  for(const k of [-1,1]){
    w.cylinder(shade,u,-.034,z+k*1.83,.56,.264,.56,8)
    w.cylinder(silver,u,.19,z+k*1.83,.527,.064,.527,8)
    w.box(c[3],u,2.41,z+k*1.52,.392,4.774,.387)
    w.box(c[2],u,4.456,z+k*1.52,.754,.365,.786)
    w.box(lemon,u,.53,z+k*2.08,.487,.532,.132)
    if(w.detail){
      w.box(slate,u,.594,z+k*2.086,.49,.108,.142)
      for(const h of [.583,.981])w.box(c[1],u,h,z+k*1.52,.402,.163,.405)
    }
  }
  w.box(white,u,1.243,z,.763,2.04,2.252)
  w.box(c[0],u,2.117,z,.79,.326,2.297)
  w.box(c[3],u,.55,z,.797,.603,2.314)
  w.box(metal,u,2.329,z,.831,.135,2.363)
  for(const k of [-1,1]){
    const v=flank(w,u+k*.382,z,-k*Math.PI/2)
    v.rect(slate,0,1.41,.023,2.146,1.044)
    if(!w.detail)continue
    for(const j of [-1,1]){
      const x=j*1.516
      const number=numbers[k]
      v.box(c[0],x,3.079,-.182,.856,.862,.422)
      if(number)caption(v,x,3.103,.091,.714,.681,String(number),hex(c[0]))
    }
    v.rect(silver,.084,1.478,.025,.889,.933)
    v.rect(black,.084,1.589,.028,.716,.53)
    v.rect(0xbde2bd,.084,1.689,.037,.637,.09)
    v.rect(0xc0e2bd,.084,1.529,.039,.637,.09)
    for(let i=0;i<labels.length;i++){
      const a=i-.5*(labels.length-1)
      const x=a*.314+Math.sign(a)*.363
      const [tag,col]=labels[i]
      caption(v,x,2.139,.058,.296,.203,tag,hex(col))
      v.rect(col,x,1.379,.034,.153,.391)
      v.rect(silver,x,1.429,.04,.08,.172)
      v.rect(black,x,1.126,.04,.082,.246)
      if(labels.length>1){
        const t=x+Math.sign(x)*.084
        v.bar(black,[x,1.12,.032],[t,.608,.057],.024,4)
        v.bar(black,[t,.608,.057],[x,.49,.059],.024,4)
      }
    }
    // A brass socket for the live hose. Its position also feeds Run.
    v.ring(0xe4bd7d,0,1.287,.033,.072,.036,8)
  }
}
function canopy(g,b,detail,r,name,c){
  const {cap}=r
  g.use('plain').horizontal(0xb3b4ac,cap,cap.base)
  g.use('plain').horizontal(0x91968e,cap,cap.h)
  const p=[]
  let area=0
  for(let i=0,j=cap.p.length-2;i<cap.p.length;j=i,i+=2)area+=cap.p[j]*cap.p[i+1]-cap.p[j+1]*cap.p[i]
  for(let i=0;i<cap.p.length;i+=2){
    const j=area>0?cap.p.length-i-2:i
    p.push(cap.p[j],cap.p[j+1])
  }
  for(let i=0;i<p.length/2;i++){
    const w=side(g,b,detail,p,i),L=w.len
    if(r.doorId===873){
      nolkaCanopy77(w,L)
      continue
    }
    w.rect(c[2],L/2,5.144,0,L+.006,1.011)
    w.rect(c[0],L/2,5.314,.026,L+.017,.571)
    w.rect(c[1],L/2,4.851,.036,L+.016,.118)
    w.rect(c[3],L/2,4.685,.038,L+.017,.094)
    if(detail)w.box(silver,L*.5,5.633,.019,L+.096,.079,.112)
    if(L>6.36){
      const size=Math.max(3.387,Math.min(L-.191,name.length*.498))
      signboard(w,L*.5,5.314,.219,size,.539,name,c[0])
    }
  }
}

export function fillingStation(g,b,detail){
  const r=b.filling,d=b.doors.find(d=>d.id===r.doorId)
  const t=d.tenants.find(t=>t.type==='fuel')
  const name=t.name,c=scheme(name)
  if(d.id===873)nolkaShop77(g,b,d,detail)
  else if(!b.wash&&d.id!==1897)fuelShop(g,b,d,name,detail,c)
  const w=venueWall(g,b,detail,r)
  const {near,far,rear,left,right}=r
  const mid=(left+right)*.5
  sheet(w,mid,near,mid,far,right-left,0xe0e1e1,-.016,'tar')
  g.use('tar').strip(0xe7e8e7,r.x,r.z,rear.x,rear.z,r.width,-.01,5.327,.624)
  if(d.id===1897)return medgaz(g,b,d,r,detail,w)
  const labels=/газ/i.test(name)?[['ГАЗ',0x1b639a]]:
    [['92',0x288ebb],['95',0x319c6d],[d.id===873?'100':'98',0xd34239],['ДТ',0x3c4047]]
  canopy(g,b,detail,r,name,c)
  let next=0
  for(let i=0;i<r.islands.length;i++){
    const [u,v,k]=r.islands[i]
    const sides=k?[k]:[-1,1],numbers={}
    for(const side of sides)numbers[side]=d.fuelPumps[next++].number
    if(d.id===873)nolkaColumn77(w,u,v,numbers,labels,i===3)
    else dispenser(w,u,v,c,numbers,labels)
    for(const j of sides){
      const x=u+j*2.833
      if(detail){
        // Narrow or offset mapped canopies sometimes end over the wheel
        // tracks. Keep the lamp on the soffit, not beyond the roof edge.
        for(const offset of [2.833,2.04,1.31,.799]){
          const a=u+j*offset
          if(![-1.733,0,1.733].every(z=>{
            const [px,,pz]=w.point(a+j*.14,0,v+z)
            return contains(px,pz,r.cap)
          }))continue
          flat(w,a,v,4.632,.268,3.427,0xfffcf4,true)
          break
        }
        sheet(w,x+j*1.817,v-4.9,x+j*1.817,v+4.9,.105,white)
        for(const z of [-4.6,4.6])sheet(w,x+j*1.876,v+z,x+j*.73,v+z,.144,white)
      }
      sheet(w,u+j*.886,v-2.861,u+j*.886,v+2.861,.147,lemon)
    }
  }
}
