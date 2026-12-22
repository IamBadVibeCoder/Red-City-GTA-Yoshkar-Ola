import {Wall} from './masonry.js'
import {plane} from './retail-base.js'
import {venueWall,caption,steps,doors,glint} from './venue-parts.js'

const ivory=0xf1ede2,iron=0x555a5a,white=0xf7f7f4,steel=0xa9a9a7
const red=0xcc331e,rust=0xb7583e
const both=[-1,1]
function plate(w,x,y,d,width,h,title,color='#eae7e0',ink='#333532'){
  if(w.detail)caption(w,x,y,d,width,h,title,color,ink)
}
function window64(w,u,y,d,width,h,tint=0x768798,count=2){
  w.rect(ivory,u,y,d,width,h)
  glint(w,u,y,d+.017,width-.121,h-.141,tint)
  if(!w.detail)return
  for(let j=1;j<count;j++)w.rect(ivory,u+width*(j/count-.5),y,d+.028,.056,h-.13)
  if(h>1.82)w.rect(white,u,y+h*.192,d+.029,width,.057)
}

// The brick façade has broad, shallow alternating bays, each with a
// four-light window. All positions start at the southern end of the shop row.
export function zapadnaya64(g,b,e,detail,face){
  const wall=new Wall(g.use('district'),e.x,e.z,e.angle)
  const w=venueWall(g,b,detail,e)
  const {length:L}=e,base=4.18,floors=b.levels-1,step=(b.h-base)/floors
  const buff=0xe1b789,cream=0xe8c999
  const span=L/26
  for(let j=0;j<26;j++){
    const u=span*(j+.5),i=j%6,bay=i===1||i===2||i===4
    const v=bay?.326:.02
    if(bay)w.box(i===2?rust:buff,u,(base+b.h)/2,.144,span,b.h-base,.31)
    for(let k=0;k<floors;k++){
      const y=base+(k+.5)*step
      const color=bay?(k%4<2?rust:buff):i===5?0xc36449:cream
      face(wall,2,color,u,y,v,span+.007,step+.008)
      window64(w,u,y+.111,v+.021,bay?span-.353:1.591,1.576,
        [0x79919f,0x6c7479,0x917d6c,0x9ba5a5][(j+3*k)%4],bay?3:2)
      if(detail)w.rect(0x999389,u,y-.704,v+.06,bay?span-.259:1.654,.059)
    }
    if(i===0||i===5)w.box(0xb66045,u-span*.43,(base+b.h)/2,.228,.229,b.h-base,.491)
  }
  face(wall,2,0xecdbc4,L/2,base*.5,.014,L,base)
  w.rect(0x5c5050,L/2,.424,.03,L,.848)
  for(let j=0;j<18;j++){
    const u=(j+.5)*L/18
    w.rect(j%3?0xc98874:0xbd7662,u,2.127,.039,L/18-.088,2.621)
    if(b.doors.some(d=>d.saturn64&&Math.abs(d.saturn64.u-u)<2.57))continue
    window64(w,u,1.965,.051,2.223,2.225,0x736e68,3)
  }
  w.box(0xf6f2e8,L*.5,3.741,.303,L,.997,.657)
  const mag=36.727
  w.box(red,mag/2,3.74,.307,mag,.981,.688)
  for(const u of [5.46,22.07])plate(w,u,3.731,.662,5.104,.794,'МАГНИТ','#c3261d','#fff3eb')
  w.box(0x92908a,L*.5,4.234,.29,L,.067,.78)
}

const merchants={
  ples:['#dddcd8','#373357'],
  yola:['#9f1e25','#ffe4cd'],magnit:['#c93129','#fff9ec'],fast:['#e8e5de','#44372b'],
  nuts:['#39332d','#fbdf92'],one:['#1b2434','#ffd473'],red:['#c02235','#fff2e1'],
  ozon:['#063dee','#f7f9ff'],wild:['#ac216f','#ffffff'],vita:['#13748e','#fdfdfa'],
  oven:['#68605f','#faf4e1'],candy:['#f79368','#622725']
}
function medvedevoRow(g,b,i,detail){
  const w=plane(g,b,i,detail,'venue'),L=w.width
  const list=b.doors.filter(d=>d.saturn64?.i===i),n=Math.round(L/1.351)
  w.box(0x626568,0,1.651,.064,L,3.277,.153)
  w.rect(0x383b42,0,.249,.157,L,.497)
  w.box(0xd96832,0,3.14,.186,L,1.002,.277)
  for(let j=0;j<n;j++){
    const u=(j+.5)*L/n
    if(list.some(d=>Math.abs(u-d.saturn64.u)<1.359))continue
    window64(w,u-L*.5,1.581,.163,L/n,2.164,0x485261,1)
  }
  for(const d of list){
    const {key,u}=d.saturn64,x=u-L/2
    const span=['fast','nuts','one'].includes(key)?2.151:['ozon','red'].includes(key)?2.578:2.899
    const low=d.stairs.height,top=key==='nuts'?3.88:3.707
    const [bg,ink]=merchants[key]
    w.box(steel,x,top-.383,.677,span,.766,1.412)
    for(const dir of both)w.box(0xc3c2bc,x+dir*(span-.193)/2,(top+low-.756)/2,.489,.194,top-low-.744,.956)
    w.rect(iron,x,low+1.281,.188,span-.39,2.575)
    doors(w,x,low,.216,1.699,2.251,white,0x899da3)
    const second=d.tenants[1]
    plate(w,x,top-.385,1.393,span-.054,.671,d.tenants[0].name,bg,ink)
    if(second)plate(w,x,top-.996,1.038,span-.412,.394,second.name,'#272627','#fff6e3')
  }
}
function tallShop(g,b,d,detail){
  const w=venueWall(g,b,detail,{...d,angle:Math.atan2(-d.nx,d.nz)})
  const {key}=d.saturn64,y=d.stairs.height
  const med=b.id===29812
  steps(w,0,d.stairs,!med,key==='esh'?0x78605b:0x9b9690)
  if(med)return
  const esh=key==='esh',ch=key==='chern',wb=key==='berries',tap=esh||ch||key==='hop'
  const zap=b.id===14141
  const width=ch?8.417:esh?5.924:wb?4.894:key==='pickup'?3.065:3.986
  const height=zap?3.758:3.528,reach=ch?2.19:esh?1.877:1.267
  if(!zap){
    w.rect(0x694e47,0,1.627,.264,width,3.212)
    for(const dir of both){
      const fw=width*.47-.903,x=(fw*.5+.875)*dir
      window64(w,x,1.65,.296,fw,1.996,0x72797b,2)
      if(esh){
        w.box(0xecdac4,dir*(width*.5-.163),1.588,.52,.33,3.182,1.046)
        for(let i=0;i<5;i++)w.rect(0x835949,dir*(width*.5-.163),.718+i*.481,1.057,.325,.104)
      }
    }
  }
  const shade=tap?0x438554:0x74828a
  w.rect(shade,0,y+1.122,.317,2.033,2.275)
  doors(w,0,y,.344,1.723,2.18,ivory,0x728681)
  if(zap&&key==='mag')return
  const tint=wb?'#a50c80':'#efefed',ink=tap?'#087041':wb?'#fffffb':key==='more'?'#106d85':'#1458dd'
  const label=tap?'ХМЕЛЬ  ✤  СОЛОД':d.tenants[0].name
  w.box(0xc6c5c2,0,height-.178,reach/2,width,.354,reach)
  plate(w,0,height-.078,reach+.014,width-.036,.754,label,tint,ink)
  if(!detail)return
  if(tap)plate(w,.682,y+1.523,.397,.291,.296,'18+','#175d29','#ffffff')
  for(const dir of both)w.box(white,dir*.68,height-.373,reach*.627,.324,.037,.324)
}

export function saturnLandings64(g,b,detail){
  if(b.id===29812)for(const i of [0,5])medvedevoRow(g,b,i,detail)
  for(const d of b.doors)if(d.saturn64&&d.stairs)tallShop(g,b,d,detail)
}
