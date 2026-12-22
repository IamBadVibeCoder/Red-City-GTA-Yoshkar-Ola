import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'
import {entryWalk} from './entry-walk45.js'
import {venueWall,caption,doors,steps} from './venue-parts.js'
import {bays} from './grade-bands52.js'

// Main wall, plinth/storefront, pitched metal roof. Four different
// elevations along the street, even on adjacent blocks of the same year.
const plaster={
  125:[0xf8d78e,0xe5d6b5,0x76504b],
  126:[0xbec5a6,0xb7af97,0x854439],
  127:[0xc1cfaa,0xbebfad,0x954435],
  130:[0xbbccac,0xeacfaa,0x85352e],
  285:[0xe8dac3,0xd3c2b1,0x765052],
  3098:[0xd1896e,0xc0ad9c,0x914033],
  779:[0xece7df,0xe7b3a5,0x746e64]
}
const school=[0xead8a9,0xc8c1ac,0x868986]
export function eshpayaStyle(b,profile){
  const [, ,cap]=plaster[b.id]||school
  const peak=b.id===19537?0:b.id===3098?1.74:b.pushkin61?2.36:1.923
  return {...profile,panel:false,hip:peak!==0,peak,cap,roofTile:10}
}

const alloy=0x5a5550,sill=0xe3ddd3
function windowBay(w,s,face,u,y,width,height,seed,near,d=.025){
  face(w,width>2.2?30+seed%10:20+seed%10,0xedece7,u,y,d,width,height,.992,seed)
  if(near){
    s.box(sill,u,y-height*.5-.024,d+.043,width+.125,.061,.142)
    s.rect(0x918b82,u,y+height*.5+.022,d-.008,width+.08,.047)
  }
}

function balcony(w,s,face,u,y,width,seed,near){
  const wood=(seed%7)<2,enclosed=wood||seed%5!==2
  const rail=[0x75939b,0x926e55,0xbcbba7,0xa9ad99,0xddd4bf,0xccb597][seed%6]
  const iron=wood?0x755441:0xd9d3c9
  const d=.847,top=y+1.013,foot=y-1.189
  s.box(0x8e8477,u,foot,d*.49,width+.13,.158,d+.16)
  s.box(rail,u,foot+.49,d*.5,width,.919,d)
  if(enclosed){
    s.box(iron,u,y+.393,d*.48,width-.055,1.346,d-.034)
    const n=width>2.41?2:1,span=(width-.086)/n
    for(let i=0;i<n;++i)face(w,20+(seed+i)%10,wood?0xd7b99d:0xe6e1d7,
      u+(i-(n-1)*.5)*span,y+.384,d+.011,span-.056,1.214,.979,seed+i)
  }else{
    windowBay(w,s,face,u,y-.037,width*.734,2.117,seed,near)
  }
  if(!near)return
  s.box(alloy,u,foot+.961,d+.012,width+.036,.055,.091)
  for(const sign of [-1,1]){
    s.rect(iron,u+sign*(width*.5-.034),foot+.507,d+.012,.05,.85)
    if(enclosed){
      s.box(iron,u+sign*(width*.5-.052),y+.416,d+.012,.068,1.22,.034)
      s.box(0x657077,u+sign*(width*.5-.025),y+.396,d*.483,.021,1.17,d*.72)
    }
  }
  if(enclosed&&seed%3===0)s.box(0x9a8b7b,u,top+.128,d*.51,width+.1,.102,d+.212)
  if(seed%4===0)for(let k=-3;k<=3;k++)s.rect(0xb3ada0,u+k*width/8,foot+.491,d+.012,.016,.823)
}

function flats(b,e,i,w,s,near,face){
  const L=e.length,schoolBlock=b.pushkin61,id=b.id,n=b.levels,H=b.h
  const short=L<8.05,old=id===125
  const [color,ground]=plaster[id]||school
  const tile=old||schoolBlock?3:id===3098?0:1,base=id===130||id===779||schoolBlock?3.29:id===125?1.27:.723
  bays(L,(u,l)=>{
    face(w,tile,ground,u,base*.5,0,l,base+.008)
    face(w,tile,color,u,(H+base)*.5,0,l,H-base+.008)
  },3.33)
  s.rect(0x72685e,L*.5,.144,.022,L,.288)
  s.rect(0xd0c1ad,L*.5,H-.192,.047,L,.233)
  if(L<2.56)return
  const rows=b.doors.map(d=>d.retailEntry?.p||d.porch||d)
    .filter(p=>p.nx*e.nx+p.nz*e.nz>.97)
    .map(p=>(p.x-e.x)*e.nz-(p.z-e.z)*e.nx)
  const isEnd=L<18.5
  const cols=schoolBlock?Math.max(1,Math.floor(L/4.44)):old&&i===6?12:
    isEnd?Math.max(1,Math.floor(L/6.4)):Math.max(2,Math.round(L/3.725))
  const width=L/cols,level=(H-.36)/n
  if(old&&i===6){
    for(const k of [1.35,6.99,7.37,10.06])s.box(sill,L*.5,k,.067,L,k===7.37?.245:.107,.15)
    for(const u of [width*3.5,width*9.5]){
      s.rect(sill,u-1.823,4.236,.051,.33,5.48)
      s.rect(sill,u+1.823,4.236,.051,.33,5.48)
      s.ring(sill,u,5.77,.061,1.979,1.661,16,0,Math.PI,.598)
    }
  }
  if(!schoolBlock&&isEnd&&!old&&!rows.length&&id!==3098)return
  for(let k=0;k<n;k++){
    const y=.42+level*(k+.53)
    if(k===0&&id===779&&i===3){
      for(const u of [45.49,49.05,52.73])windowBay(w,s,face,u,1.97,1.79,1.489,residenceSeed(id,i,3,k),near)
      continue
    }
    for(let j=0;j<cols;j++){
      const u=(j+.5)*width,seed=residenceSeed(id,i,j,k)
      if(!k&&rows.some(r=>Math.abs(u-r)<(schoolBlock?3.27:2.688)))continue
      const loggia=k>0&&!schoolBlock&&!short&&!isEnd&&(
        id===779?[1,3,6,9,11,13].includes(j):
        id===127?[1,4,7].includes(j):
        id===3098?i===2&&[0,3,5,8].includes(j):
        id===125?i===6&&[1,5,8,10].includes(j):
        [1,4,7,10,13,16].includes(j))
      if(loggia)balcony(w,s,face,u,y,Math.min(width-.47,2.792),seed,near)
      else windowBay(w,s,face,u,y,Math.min(width*.695,schoolBlock?3.13:(j%3===1?2.33:1.599)),schoolBlock?2.031:1.591,seed,near)
    }
  }
  if(near){
    const pipe=old?0xe2d6c6:0x93877b
    for(const u of (L>40?[.34,L-.349,L*.497]:[.34])){
      if(rows.every(d=>Math.abs(d-u)>1.65))s.cylinder(pipe,u,H*.513,.097,.068,H-.433,.068,6)
    }
    for(let j=0;j<cols;j+=2){
      const u=width*(j+.5)
      if(rows.every(d=>Math.abs(u-d)>2.24)&&!schoolBlock&&id!==779)s.rect(0x423e37,u,.37,.036,.574,.175)
    }
  }
}

export function eshpayaWall(g,b,e,i,near,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(near?'details':'plain'),e.x,e.z,e.angle)
  flats(b,e,i,w,s,near,face)
  if(b.id===779&&i===3){
    s.rect(0x844b3b,e.length*.5,.383,.059,e.length,.768)
    const u=39.69
    s.box(0xd4734f,29.52,3.54,.35,22.58,.246,.84)
    s.box(0x2d5590,29.52,3.215,.218,22.539,.49,.381)
    for(let k=0;k<8;k++){
      const x=u-2.27-k*2.39
      s.box(0xead6c0,x,1.884,.123,2.375,2.222,.194)
      s.rect(k%3===1?0xc46b32:0xe48235,x,1.747,.254,2.248,1.668)
      if(near){
        s.rect(0x29498b,x,2.766,.259,2.222,.363)
        for(let h=-1;h<=1;++h)s.ring([0xe5b38a,0xe4d779,0x6483b2][h+1],x+.181*h,1.69+.207*h,.278+h*.005,.414,.304)
        const pennant=venueWall(g,b,near,e)
        caption(pennant,x,2.77,.297,2.072,.281,k%2?'ТКАНИ':'ФУРНИТУРА','#243e74','#e8bd80')
      }
    }
    s.box(0xe4cdb0,u,1.741,.15,2.305,2.582,.146)
    if(near)for(const [k,l]of [...'РАДУГА'].entries()){
      caption(venueWall(g,b,near,e),u+(k-2.5)*.353,3.27,.439,.36,.404,l,
        '#254d8a',['#ef673b','#f2a63e','#ffd648','#6dbb62','#68bdd7','#e293e4'][k])
    }
  }
}

export function eshpayaDoors(g,b,near){
  for(const d of b.doors){
    if(!d.aromat61&&d.id!==397&&!b.pushkin61)continue
    const p=d.retailEntry?.p||d
    if(near)entryWalk(g,d,b,false)
    const s=venueWall(g,b,near,{...p,angle:Math.atan2(-p.nx,p.nz)})
    if(d.aromat61){
      steps(s,0,d.stairs,true,0xa99587)
      doors(s,0,d.stairs.height,.142,1.45,2.166,0x714e52,0xc0adba)
      s.box(0xeee7db,0,3.126,.434,3.886,.707,.911)
      if(!near)continue
      caption(s,0,3.119,.934,3.231,.625,'АРОМАТ','#f0eadc','#973f5e')
      const colors=[0xe776a1,0x882b46,0xca335d,0xf6a6b0,0xec99c8,0xffdbcd]
      for(let j=0;j<57;++j){
        const x=j<18?-1.053:j<39?(j-28)*.1:1.034
        const y=j<18?.536+.118*j:j<39?2.611:2.543-.118*(j-39)
        const a=x+.087*Math.sin(j*4),c=y+.076*Math.cos(j*1.6)
        s.box(0x405a40,x,y,.285,.255,.241,.287)
        s.cylinder(colors[j%6],a,c,.478,.128,.179,.104,6)
        s.cylinder(colors[(j*5+2)%6],a-.143,c-.062,.435,.086,.151,.078,5)
      }
      continue
    }
    steps(s,0,d.stairs,false)
    const school=b.pushkin61,front=d.id===1773
    doors(s,0,d.stairs.height,.281,front?2.221:school?1.312:1.798,2.293,school?0x533930:0xe5e1d1,0x899ca8)
    if(!school)continue
    s.box(0x696b5d,0,2.974,.861,front?4.827:2.084,.16,2.051)
    if(front){
      for(const sign of [-1,1])s.box(0xefe4ca,sign*1.846,1.467,.218,.44,2.934,.48)
      if(near)caption(s,-2.636,2.127,.11,.761,.408,'156','#184575','#f1f0eb')
      if(near)caption(s,0,3.19,.568,4.414,.441,'ГИМНАЗИЯ №4','#244781','#f3deab')
    }
  }
}
