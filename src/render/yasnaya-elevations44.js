import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'

const white=0xf5f2e7,cream=0xece9df,bronze=0xad7551,ochre=0xc78252
const violet=0x794997,green=0x87a65c,saffron=0xe7a545,grey=0xa9a89f

// The two storeys of the kindergarten use large panels in green and
// yellow. The crosses upstairs repeat every pair of glazed stacks.
function panel(seven,nine,k,j){
  if(seven){
    if(k<2)return grey
    const a=j%6
    if(a===2||a===3)return k>2&&k<9?0xcc9068:0xe2ddd1
    return cream
  }
  if(nine){
    if(k<2)return 0x846856
    const a=j%6
    return a===2||a===3?0xe0aa74:a===5?0xcabda6:white
  }
  return !k?0xb7b8b6:j%5===1?bronze:j%5===3&&k%3!==1?ochre:cream
}

function portal(w,u,c,width,entry,school){
  const half=width*.5
  if(school){
    w.rect(0x443832,u,1.33,.115,1.44,2.38)
    w.rect(0x33231e,u,1.33,.124,1.21,2.21)
    w.box(0x92725a,u+.419,1.25,.167,.044,.229,.059)
    w.box(0x797677,u,.085,.625,width-.63,.184,1.28)
    w.box(0xafa7a1,u,.038,1.416,width-.673,.088,.311)
  }
  for(const s of [-1,1])w.box(c,u+s*(half-.19),1.655,.392,.38,3.31,.799)
  w.box(c,u,3.237,.393,width,.319,.8)
  if(entry)w.rect(0xf0edde,u,3.242,.801,1.403,.205)
}

function serviceRoom(s,L,top,detail){
  const start=.6,end=L-.7,x=(start+end)*.5
  // The grey plant room and the three flues at the west end of 9A.
  s.box(0x686966,x,1.504,1.77,end-start,3.01,3.54)
  s.box(0x999b9b,x,3.044,1.841,end-start+.21,.146,3.697)
  for(const k of [-1,0,1]){
    const u=L*.5+1.24*k
    s.cylinder(0xaaaeb1,u,5.02,.344,.212,top-4.39,.207,detail?8:5)
    s.bar(0x9ea1a6,[u,5.13,.345],[u,3.041,2.096],.211,6)
    if(detail)for(let y=5.14;y<top+.14;y+=4.5)s.cylinder(0x707575,u,y,.345,.251,.126,.249,7)
  }
  if(!detail)return
  for(let n=0;n<6;n++){
    const u=start+1.55+1.96*n
    s.rect(0xbbbdbb,u,1.941,3.558,1.698,.897)
    s.rect(0x323d40,u,1.941,3.579,1.549,.746)
    s.rect(0xc0c1bf,u,1.941,3.593,.065,.746)
  }
  for(const side of [-1,1]){
    const u=side<0?start-.019:end+.019
    s.box(0xb7b7b4,u,1.96,1.865,.034,.807,2.515)
    s.box(0x384043,u+side*.021,1.96,1.865,.025,.707,2.416)
    for(const z of [1.32,2.35])s.box(0xc5c6c1,u+side*.048,1.96,z,.035,.751,.053)
  }
}

function endFace(w,s,b,L,i,seven,nine,face,detail){
  const h=b.h
  const bottom=seven?6.62:6.4
  const tint=nine?0x866652:0x88867a
  face(w,2,tint,L/2,bottom/2,0,L,bottom)
  face(w,2,white,L/2,(bottom+h)/2,0,L,h-bottom)
  if(L>7){
    const inset=Math.min(.99,L*.058)
    for(const k of [-1,1]){
      const x=L/2+k*L*.241
      face(w,2,ochre,x,(h+bottom+.25)*.5,.014,L*.427-inset,h-bottom-.71)
    }
    const a=L*.5
    s.rect(0xd0cec1,a,(h+bottom)*.5,.025,.491,h-bottom)
    if(detail){
      for(let y=bottom+3;y<h-.2;y+=3.07)s.rect(0xba956f,a,y,.021,L-.72,.036)
      for(const u of [.248,L-.248])s.box(0x989893,u,h*.5,.121,.113,h,.144)
    }
  }
  if(nine&&i===5)serviceRoom(s,L,h,detail)
}

export function yasnayaElevation(g,b,e,i,detail,face){
  const seven=b.id===23767&&b.medvedevoHome&&b.addr==='улица Дмитрия Средина, 7А'
  const nine=b.id===29814&&b.suburbHome==='yasnaya44'
  const corner=b.id===29812&&b.levels===14&&b.suburbHome==='edge43'
  if(!seven&&!nine&&!corner)return false
  const {length:L,x,z,angle,nx,nz}=e
  const w=new Wall(g.use('district'),x,z,angle)
  const s=new Wall(g.use(detail?'details':'plain'),x,z,angle)
  if(seven&&(i===1||i===3)||nine&&(i===1||i===3||i===5)){
    endFace(w,s,b,L,i,seven,nine,face,detail)
    return true
  }
  const school=seven&&i===0
  const door=[]
  for(const d of b.doors){
    const p=d.porch||d,dx=p.x-x,dz=p.z-z
    if(p.nx*nx+p.nz*nz<.93||Math.abs(dx*nx+dz*nz)>.28)continue
    const u=dx*nz-dz*nx
    if(u< -.14||u>L+.14)continue
    door.push({u,entry:d.porch})
  }
  if(school)for(const u of [12.93,52.19,91.46])door.push({u,school:true})
  const base=seven?.437:.635,levels=b.levels,step=(b.h-base)/levels
  const n=seven?36:nine?i===0?36:i===4?42:6:Math.max(2,Math.round(L/3.29))
  const span=L/n
  face(w,7,0x684940,L*.5,base*.5,0,L,base,.674)
  const glass=seven?0xbcbeb6:nine?0xa9aca5:0x5c82a8
  for(let j=0;j<n;j++){
    const a=j%6,u=(j+.5)*span
    const axis=seven||nine?a===0||a===5:j%5===0||j%5===4
    const reserved=corner&&b.saturn64&&(i===0||i===5)||door.some(d=>Math.abs(u-d.u)<(d.entry||d.school?1.949:2.324))
    const lower=seven?2:1
    if(axis){
      const start=base+step*lower
      if(detail)for(const dir of [-1,1])s.box(cream,u+dir*(span-.123)*.5,(start+b.h)*.5,.162,.13,b.h-start,.33)
      else s.rect(0xd5d4ce,u,(start+b.h)*.5,.082,span-.02,b.h-start)
    }
    for(let k=0;k<levels;k++){
      const y=base+k*step,h=y+step*.5
      const seed=residenceSeed(b.id,i,j,k)
      const tint=panel(seven,nine,k,j)
      face(w,2,tint,u,h,0,span,step,k===0?.85:1)
      if(seven&&k<2){
        s.rect(grey,u,h,.009,span,step)
        const motif=j%4
        const hue=j%12>=3&&j%12<=5?green:motif===1||motif===2?saffron:null
        if(hue){
          s.rect(hue,u,k?h-.292:h+.267,.026,span,step-.57)
          if(k)s.rect(hue,u,base+step,.032,span,.956)
        }
      }else if(seven&&a>=1&&a<=4&&(k===4||k===7)){
        s.rect(ochre,u,h,.028,span,step-.12)
      }
      if(!k&&reserved)continue
      const loggia=axis&&k>=lower
      const width=loggia?span-.295:Math.min(1.626,span*.594)
      const height=loggia?step*.756:step*(k<2?.551:.513)
      const d=loggia?.252:.063
      const center=y+step*(loggia?.559:.543)
      if(loggia){
        s.rect(glass,u,h,.224,span-.12,step)
        s.rect(0xe7e6dd,u,y+.066,.259,span-.09,.132)
      }
      face(w,(loggia?30:20)+seed%10,0xfcf9f1,u,center,d,width,height,1,seed)
      if(detail){
        if(loggia){
          for(let m=1;m<=2;m++)s.rect(0xe5e5e3,u+width*(m/3-.5),center,.293,.051,height+.066)
        }else if(k<3){
          s.rect(white,u,center-height*.5-.064,.117,width+.127,.094)
          s.rect(0xbeb9b1,u,center-height*.5-.144,.086,width+.172,.058)
        }
      }
    }
  }
  if(nine&&(i===0||i===4)){
    for(let j=0;j<n;j+=6){
      const u=(j+3)*span,baseY=base+2*step,top=b.h+.776,w=span*2+.549
      for(const k of [-1,1])s.box(0xf1ecdf,u+k*w*.5,(baseY+top)*.5,.102,.41,top-baseY,.273)
      s.box(0xf1ecdf,u,top-.493,.11,w+.407,.986,.291)
      s.box(0xe4dbce,u,baseY,.098,w+.4,.446,.306)
      if(detail)for(let k=4;k<levels;k+=2)s.rect(0xe8e4da,u,base+k*step,.057,w,.615)
    }
  }
  if(corner){
    // Stop fascia before a tenant sign crossing the party-wall joint.
    let lo=0,hi=L
    for(const d of door)if(!d.entry){
      if(d.u<L*.5)lo=Math.min(L,d.u+2.55)
      else hi=Math.max(0,d.u-2.55)
    }
    if(hi>lo)s.box(0xd34b1e,(hi+lo)*.5,3.432,.152,hi-lo,.465,.318)
    if(!b.party?.[i])for(const d of door){
      if(!d.entry)continue
      for(const k of [-1,1]){
        const u=d.u+1.521*k
        if(u>.15&&u<L-.15)s.box(0xd04d22,u,1.647,.231,.296,3.308,.473)
      }
    }
  }
  if(detail){
    if(seven)for(const d of door)portal(s,d.u,violet,d.school?3.616:4.096,!!d.entry,d.school)
    if(nine)for(const d of door)portal(s,d.u,i===4?0xb55027:0x674335,3.546,true,false)
    if(seven){
      for(let k=1;k<11;k++)s.rect(0x8c887f,L*.5,base+k*step/5,.045,L,.022)
      const ticks=Math.round(L/.724)
      for(let k=1;k<ticks;k++)s.rect(0x9c9487,L*k/ticks,base+step,.046,.021,step*2)
    }
    s.rect(0xe3ded3,L*.5,b.h-.09,.091,L,.159)
  }
  return true
}

// Painted shelters stand along the southern fence, with the open side
// and benches facing the play areas. Their slope mirrors the clearance.
export function veranda(w,p,detail){
  const X=p.width*.5,Z=p.depth*.5
  const side=[0xbf3831,0x529e51,0xe6be38,0xc35349],post=0x5d4935
  const col=j=>side[(j+p.style)%4]
  const u=X+.154,v=Z+.158
  const corner=(x,z,h)=>w.point(x,h-.079*z,z)
  const roof=(x,z)=>corner(x,z,2.665)
  const rim=(x,z)=>corner(x,z,2.547)
  w.batch.quad(p.house===8941?0x9c4635:0xa6a7a4,roof(-u,-v),roof(-u,v),roof(u,v),roof(u,-v))
  w.batch.quad(0x5b5750,rim(-u,-v),rim(u,-v),rim(u,v),rim(-u,v))
  for(const k of [-1,1]){
    w.batch.quad(0x797876,roof(k*u,-v),roof(k*u,v),rim(k*u,v),rim(k*u,-v))
    w.batch.quad(0x747269,roof(-u,k*v),roof(u,k*v),rim(u,k*v),rim(-u,k*v))
    for(const z of [-Z+.091,0,Z-.095]){
      const h=2.553-z*.079
      w.box(post,k*(X-.077),h*.5,z,.127,h,.127)
    }
    w.box(post,k*1.117,1.368,-Z+.091,.105,2.736,.105)
    for(let i=0;i<3;i++)for(const d of [-1,1])
      w.box(col(i+(d>0?1:0)),k*(X-.069),.277+i*.456,Z*.5*d,.076,.461,Z-.09)
    w.batch.quad(0xd2a630,corner(k*(X-.074),-Z,2.547),corner(k*(X-.074),Z,2.547),
      w.point(k*(X-.074),2.254,Z),w.point(k*(X-.074),2.254,-Z))
  }
  w.box(0x8c6b3b,0,.065,0,p.width,.147,p.depth)
  for(let i=0;i<5;i++){
    for(let j=0;j<3;j++)w.rect(col(i+j),(j-1)*p.width/3,.285+i*.464,Z-.078,p.width/3,.468)
  }
  w.box(0x6a4830,0,.416,Z-.46,p.width-.647,.122,.436)
  if(detail){
    for(const x of [-2.84,-1.03,1.03,2.84])w.box(post,x,.259,Z-.447,.138,.427,.291)
    for(let j=0;j<13;j++)w.rect(0x624f39,(j-6)*p.width/13,1.223,Z-.049,.018,2.302)
    for(let j=-7;j<=7;j++){
      const x=j*u/8
      w.bar(0x8b8b82,[x,2.669+v*.079,-v],[x,2.669-v*.079,v],.019,4)
    }
  }
}
