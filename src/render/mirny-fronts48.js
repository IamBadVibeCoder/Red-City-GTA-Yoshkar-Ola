import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'

const iron=0x343b3e, reveal=0x504843, bronze=0x795b41, buff=0xc4a374, vanilla=0xead8a2
const lowBrick=0x75543f, highBrick=0xb68e6a, gas=0xe6b14b

// Wall indices follow the four separate surveyed footprints. The short
// returns between the glazed wings at 4А are masonry, not extra bays.
function endWall(w,s,face,L,h,tower,detail,gasRiser){
  const courses=tower?[.088,.305,.625,.821,.993]:[.121,.974]
  // The atlas represents a few metres of masonry per tile. A single
  // quad across a fourteen-storey gable turns bricks into large blocks.
  const masonry=(n,c,u,y,width,height,offset,ao=1)=>{
    const nx=Math.max(1,Math.round(width/3.62)),ny=Math.max(1,Math.round(height/3.21))
    const dx=width/nx,dy=height/ny
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
      face(w,n,c,u+dx*(i-(nx-1)*.5),y+dy*(j-(ny-1)*.5),offset,dx,dy,ao)
    }
  }
  masonry(1,tower?vanilla:highBrick,L*.5,h*.5,L,h,0)
  const width=tower?[.18,.38,.18]:[.215,.218,.215]
  for(let n=0;n<3;n++){
    const u=L*(n===1?.5:n===0?.178:.822)
    for(let i=1;i<courses.length;i++){
      const lo=courses[i-1]*h+.413,hi=courses[i]*h-.324
      const color=tower?[0,0x806455,0xab7053,0xba956d,0xc0ad8e][i]:0x62544b
      masonry(0,color,u,(lo+hi)*.5,L*width[n],hi-lo,.032,.9)
    }
  }
  face(w,7,tower?0x755743:0x715341,L*.5,.577,.046,L,1.154)
  if(tower){
    s.rect(bronze,L/2,2.211,.035,L,3.588)
    if(detail){
      s.box(iron,L*.32,2.052,.136,L*.46,2.505,.254)
      for(let j=0;j<4;j++)s.rect(0x5d554b,L*(.144+.116*j),2.057,.288,L*.105,2.337)
      s.box(0xc3b89f,L*.319,3.47,.338,L*.499,.269,.766)
      s.box(reveal,L*.793,1.481,.107,L*.169,2.715,.194)
    }
  }else if(detail&&gasRiser){
    const u=L*.688
    s.box(gas,L/2,3.411,.149,L,.077,.081)
    s.box(gas,u,2.44,.151,.078,1.937,.078)
    s.box(gas,u+.6,1.49,.151,1.28,.074,.078)
    s.box(gas,u+1.204,1.082,.151,.074,.872,.078)
    s.box(gas,(u+L+1.2)/2,.658,.151,L-u-1.2,.074,.078)
    s.box(iron,2.074,2.888,.41,3.916,.485,.808)
  }
}

function bay(tower,i,j,id,n){
  if(tower){
    if(id===30138&&[10,16].includes(i))return j>0&&j<n-1
    if(id===30138&&[12,14,18].includes(i))return (i===14?j===3:j===2)
    return j%8===1||j%8===2||j%8===6
  }
  if(id===29870&&i===4)return ![2,5,8,11].includes(j)
  if(id===29870&&i===5||id===29872&&i===6)return j%4===0||j%4===1
  return j%5===1||j%5===2
}

export function mirnyElevation(g,b,e,i,detail,face){
  const id=b.id,a=id===29870,c=id===29872,f=id===30138,tower=f||id===30166
  if(!a&&!c&&!tower)return false
  if(a||f?b.suburbHome!=='address47':b.suburbHome!=='uraeva48')return false
  const {x,z,angle,length:L}=e,h=b.h
  const w=new Wall(g.use('district'),x,z,angle)
  const s=new Wall(g.use(detail?'details':'plain'),x,z,angle)
  if(a&&(i===0||i===3)||c&&(i===4||i===7)||f&&i===1){
    endWall(w,s,face,L,h,tower,detail,c&&i===4)
    return true
  }
  const plinth=tower?.47:.79,step=(h-plinth-.328)/b.levels
  const filled=L<9.5||(f&&i===5)
  const n=Math.max(Math.round(L/(tower?3.163:3.707)),1)
  const dx=L/n
  const entries=b.doors.map(d=>d.porch).filter(p=>p?.i===i)
  face(w,7,tower?0x664737:0x6a4940,L*.5,plinth*.5,0,L,plinth)
  face(w,0,tower?vanilla:highBrick,L*.5,h-.164,0,L,.328)
  for(let j=0;j<n;j++){
    const u=(j+.5)*dx
    const glass=!filled&&bay(tower,i,j,id,n)
    const port=entries.some(p=>Math.abs(p.u-u)<dx*.5+1.1)
    const shade=(j+i)%6===1?0xa57e58:(j+i)%7===2?buff:highBrick
    for(let k=0;k<b.levels;k++){
      const y=plinth+k*step,Y=y+step*.5
      const tint=tower?(k===0?lowBrick:k<=3?0x806355:k<=8?0xb37e5c:k<=11?0xc0a580:vanilla):shade
      const brick=tower&&j%5===4&&!filled?vanilla:tint
      face(w,0,brick,u,Y,0,dx,step)
      if(filled||k===0&&port)continue
      const seed=residenceSeed(id,i,j,k),glazed=glass&&(!tower||k>0)
      const width=glazed?dx-.352:Math.min(1.784,dx*.578),height=glazed?step*.77:step*.542
      const d=glazed?.199:.072
      const center=y+step*(glazed?.517:.535)
      const pane=glazed?(tower?0x9ca9af:0x8e9da5):tower?0xb5b6b5:0xadb1ad
      if(glazed)s.rect(iron,u,center,d-.035,width+.212,height+.211)
      face(w,(glazed?30:20)+seed%10,pane,u,center,d,width,height,1,seed)
      if(!detail){
        if(glazed)s.rect(iron,u,center,.233,.057,height+.063)
        continue
      }
      if(glazed){
        // Dark aluminium, alternating openings and a deep sill reflect
        // the adjacent court. Each flat retains its own evening schedule.
        for(let l=1;l<4;l++)s.rect(iron,u+width*(l*.25-.5),center,.233,.057,height+.063)
        s.rect(iron,u,center+height*.297,.235,width+.09,.052)
        s.rect(reveal,u,center-height*.5-.089,.232,width+.27,.084)
      }else if(k<4){
        s.rect(iron,u,center-.5*height-.051,.104,width+.103,.093)
        if(seed%15===4&&u+width*.5+.802<dx*(j+1)){
          s.box(0xaeaca1,u+width*.5+.437,Y,.202,.659,.49,.383)
          s.rect(0x767c7b,u+width*.5+.381,Y,.399,.399,.393)
        }
      }
    }
    if(tower&&j&&j%5===0)s.rect(vanilla,u-dx*.5,h*.53,.043,.527,h*.938)
  }
  if(tower)for(const k of [1,4,9,12])s.rect(vanilla,L*.5,plinth+step*k,.047,L,.277)
  s.rect(tower?lowBrick:bronze,L*.5,plinth,.062,L,.104)
  s.rect(iron,L*.5,h-.064,.056,L,.112)
  return true
}
