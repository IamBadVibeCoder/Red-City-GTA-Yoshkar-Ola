import {Wall} from './masonry.js'
import {course,bays} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'

const ivory=0xefe9dc,putty=0xc9bdab,iron=0x574e4d,cream=0xead8b2
const corner={tint:0xe9c1b6,stone:0x653f33,glass:ivory,door:0x604639,hip:0x78554a}
export const chavaynaFronts={
  719:{address:'бульвар Чавайна, 41',tint:0xe5e2ce,stone:0x805847,glass:ivory,door:0x5d4c40,hip:0x777e81},
  721:{address:'бульвар Чавайна, 34',...corner},
  7911:{address:'Советская улица, 127',...corner},
  830:{address:'бульвар Чавайна, 35',tint:cream,stone:0x824e35,glass:ivory,door:0x573b29,hip:0x7d685d},
  7912:{address:'бульвар Чавайна, 44',tint:0xe7dcb6,stone:0x964a39,glass:ivory,door:0x686763,hip:0x838585},
  7914:{address:'улица Волкова, 134',tint:0x91837a,stone:0x656056,door:0x7f4532,glass:ivory,gable:true,roof:0x837c6a},
  8022:{address:'бульвар Чавайна, 45А',tint:0xe0b363,stone:0xa5564a,door:0x69412a,glass:ivory,gable:true,roof:0x5a7058}
}

function window(face,w,b,i,j,k,u,y,width,h,d){
  face(w,20+Math.abs(j*17+k*13+b.id)%9,0xf6f2df,u,y,d,width,h,.96,residenceSeed(b.id,i,j,k))
}
function balustrade(s,u,y,white,detail){
  const c=white?ivory:iron
  s.box(0x958576,u,y-.15,.37,2.25,.25,.78)
  if(white)s.box(0xdcd9cf,u,y+.437,.701,2.16,.896,.062)
  else{
    s.box(c,u,y+.477,.692,2.081,.107,.052)
    for(let k=-5;k<=5;k+=detail?1:5)s.box(c,u+k*.203,y+.456,.688,.039,.954,.045)
  }
  s.box(c,u,y+.926,.688,2.19,.069,.089)
  for(const sign of [-1,1]){
    s.box(c,u+sign*1.038,y+.916,.342,.071,.074,.689)
    s.box(c,u+sign*1.038,y+.451,.342,.053,.91,white?.677:.059)
    if(detail)s.box(0x8e8072,u+sign*.713,y-.377,.188,.18,.27,.39)
  }
}

// The pink corner returns along Sovetskaya. The contemporary shops retain
// their individual thresholds and signs, only the masonry repeats across them.
function boulevard(b,e,i,w,s,detail,face){
  const at41=b.id===719,at35=b.id===830,at44=b.id===7912
  const L=e.length,H=b.h,n=Math.round(L/(at44?3.556:at35?3.312:3.933))
  const step=L/n,base=3.698,rise=(H-base-.397)/2
  course(face,w,1,chavaynaFronts[b.id].tint,L,H*.5,0,H)
  course(face,w,3,at41?putty:at35?0xe2c79b:at44?0xdecca7:0xead3ca,L,base*.5,.014,base)
  course(face,w,7,at44?0x9a5142:at35?0x704734:0x61473e,L,.209,.029,.418)
  bays(L,(u,l)=>{
    s.box(at41?0x867c77:ivory,u,base-.163,.076,l,at41?.297:.177,.216)
    s.box(ivory,u,base,.104,l,.081,.249)
    s.box(putty,u,H-.296,.074,l,.174,.196)
    s.box(ivory,u,H-.117,.146,l,.184,.324)
    if(at35&&detail)for(let k=0;k<8;k++)s.rect(0xa58c75,u,.566+.365*k,.038,l,.024)
  })
  for(let j=0;j<n;j++){
    const u=step*(j+.5),p=e.point(u)
    if(!b.doors.some(d=>Math.hypot(p.x-d.x,p.z-d.z)<2.388)){
      if(at35||at44){
        const width=at44?1.647:1.482
        s.rect(ivory,u,1.918,.05,width+.196,2.205)
        window(face,w,b,i,j,0,u,1.918,width,1.991,.067)
        s.box(ivory,u,.823,.096,width+.255,.129,.19)
      }else{
        const frame=at41?0xe9dcc9:0x85645a,bar=at41?ivory:iron
        s.arch(frame,u,.376,.051,2.69,2.863,1.116)
        s.arch(0x35404a,u,.433,.076,2.406,2.622,.997)
        s.box(bar,u,2.065,.104,2.416,.093,.092)
        if(detail)for(const d of [-1,1])s.rect(bar,u+d*.394,1.627,.093,.073,2.398)
        s.box(0x816154,u,.4,.107,2.733,.103,.179)
      }
    }
    for(const k of [1,2]){
      const lo=base+(k-1)*rise
      const balcony=at41?(k===2?j%4===0:j%4===2):at44?j%6===2:!at35&&j%4===1&&k===1
      window(face,w,b,i,j,k,u,lo+(balcony?1.329:1.564),1.582,balcony?2.287:1.714,.056)
      if(balcony)balustrade(s,u,lo+.199,at41,detail)
      else if(detail)s.box(ivory,u,lo+.704,.076,1.742,.098,.165)
    }
  }
  if(at44){
    const u=27.78
    s.rect(0xece7da,u,1.793,.049,4.528,3.456)
    s.box(ivory,u,3.288,.122,4.86,.313,.311)
    for(const side of [-1,1]){
      s.box(0xede7dc,u+side*2.15,1.616,.091,.337,3.18,.235)
      s.rect(0x9f4334,u+side*1.61,1.797,.084,.524,.614)
    }
  }
}

function volkova(b,e,i,w,s,detail,face){
  const L=e.length,H=b.h
  course(face,w,0,0x89796f,L,H*.5,0,H)
  course(face,w,3,0xc3cfb4,L,1.761,.023,3.522)
  course(face,w,7,0x777566,L,.239,.045,.477)
  bays(L,(u,l)=>{
    s.box(0xe7e1ca,u,3.458,.113,l,.193,.279)
    s.box(0xc9c6af,u,H-.129,.126,l,.208,.291)
  })
  const n=Math.round(L/2.83)
  for(let j=0;j<n;j++){
    const u=L*(j+.5)/n
    for(const k of [0,1]){
      if(!k&&b.porches.some(q=>q.i===i&&Math.abs(q.u-u)<1.76))continue
      const y=2.106+3.021*k
      s.rect(k?0xb7b2a1:0xd9dcc3,u,y,.045,1.725,1.912)
      window(face,w,b,i,j,k,u,y,1.401,1.561,.067)
      if(detail)s.box(0xd3cabb,u,y-.814,.112,1.697,.147,.206)
    }
  }
}

function endWall(b,e,i,w,s,face){
  const L=e.length,H=b.h
  course(face,w,0,0xdda95b,L,H*.5,0,H)
  for(const k of [0,2,4])course(face,w,0,0xbc6042,L,1.61+3.151*k,.018,3.149)
  course(face,w,7,0x975340,L,.38,.034,.76)
  for(const u of [L*.238,L*.762]){
    for(let k=0;k<5;k++)face(w,0,0xf2e5cf,u,1.609+k*3.202,.048,2.306,3.203)
  }
  for(let k=1;k<5;k++){
    const u=L*.5,y=1.859+k*3.147
    window(face,w,b,i,0,k,u,y,1.767,1.637,.081)
    s.box(ivory,u,y-.842,.096,2.062,.083,.194)
  }
}

export function chavaynaElevation61(g,b,e,i,detail,face){
  const frontage=b.id===719&&i===4||b.id===830&&i===3||b.id===7912&&i===7||
    b.id===721&&i===3||b.id===7911&&i===2
  const short=b.id===8022&&(i===0||i===2)
  if(!frontage&&!short&&b.id!==7914)return false
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  if(frontage)boulevard(b,e,i,w,s,detail,face)
  else if(short)endWall(b,e,i,w,s,face)
  else volkova(b,e,i,w,s,detail,face)
  return true
}
