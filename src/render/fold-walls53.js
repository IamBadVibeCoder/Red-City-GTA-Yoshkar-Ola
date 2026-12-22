import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'
import {course} from './grade-bands52.js'

const ivory=0xefe9dc,cement=0x8c827a

// Bays are ordered from the left-hand corner of each facade. The low
// band and solid infill between the panes are deliberately independent.
function tint(id,k,stair,glazed,j){
  if(id===12772||id===12773){
    if(k<3)return stair?0x9d473b:0xc56c53
    return stair?0xc88048:glazed?0xddba75:0xdeaa51
  }
  if(id===13222){
    if(k===0)return 0x983f38
    if(k===1||glazed)return 0xbd745d
    return stair?0xe0c29a:0xe1aa5d
  }
  if(id===8186||id===8187)return stair?0xc66850:glazed?0xd4beb0:j%3===1?0xc7745b:0xe0dbce
  if(id===8324)return stair?0xbd9a63:glazed?0xbf8060:0xcab597
  if(id===91||id===92)return k===0||j%4===0?0xb66452:glazed?0xbe7f69:0xe9bc99
  if(id===29748)return 0xe7dcd0
  if(id===29974)return j%4===0?0xc58565:0xe9ddd0
  if(id===86)return k===4?0xdbb798:0xe4d9c5
  if(id===96)return k?0xe0d4c3:0xecd99b
  return stair?0xb7afac:glazed?0xbcc0bc:0xd9d3c7
}

function glass(w,s,face,u,y,width,height,seed,d,detail){
  face(w,20+seed%10,ivory,u,y,d,width,height,.957,seed)
  if(detail)s.box(0xdcdad4,u,y-height*.5-.056,d+.033,width+.14,.077,.135)
}

function enclosed(w,s,face,id,u,y,span,j,k,seed,detail){
  const pale=id===184,red=id===8324
  const depth=red?.295:pale?.168:.243
  const color=id===29748?(k===8?0xc06946:0xc2b7ae):
    id===29974?0xcb8060:id===91||id===92?0xc1bcb1:pale?[0xc7cbc6,0xc3b7aa,0xbcc3c5,0xc7c8c0][(seed>>>1)%4]:
    red?[0xc9a471,0x964f42,0xba7c5e,0xceb398][(k+j*3)%4]:
    id===8186||id===8187?0xc99984:id===13222?0xb37563:0xddbb72
  const width=span-.208,n=detail?Math.max(3,Math.round(width/.903)):3
  s.box(color,u,y-.955,depth*.5,width,1.062,depth)
  s.box(color,u,y+1.191,depth*.5,width,.574,depth)
  s.rect(0x5e5552,u,y+.265,depth-.024,width,1.49)
  for(let m=0;m<n;m++){
    const x=u+width*((m+.5)/n-.5)
    face(w,21+(seed+m)%5,ivory,x,y+.237,depth+.005,width/n-.033,1.401,.959,seed)
  }
  if(!detail)return
  for(const sign of [-1,1]){
    s.box(ivory,u+sign*(width*.5-.04),y+.237,depth*.528,.069,1.527,depth+.029)
    s.box(ivory,u,y+.237+sign*.729,depth+.016,width+.046,.067,.067)
  }
}

function plinth(id){
  return id===96?.66:id===184?.581:id===8324?.766:.875
}

function bay(w,s,face,b,i,detail,left,right,j,stair,loggia){
  const span=right-left,u=(right+left)*.5
  const id=b.id,base=plinth(id)
  const rise=(b.h-base)/b.levels
  for(let k=0;k<b.levels;k++){
    const y=base+(k+.5)*rise,seed=residenceSeed(id,i,j,k)
    const glazed=k>0&&loggia
    const color=tint(id,k,stair,glazed,j)
    face(w,id===96?2:id===184||id===29748||id===29974||id===86?1:0,color,u,y,0,span,rise,k?1:.945)
    if(span<1.38)continue
    if(stair&&!k){
      if(detail&&id===8324)s.rect(0x544e42,u,base+rise-.305,.066,1.339,.376)
      continue
    }
    if(stair&&id!==8324){
      const size=Math.min(span-.46,id===184?1.307:1.425)
      glass(w,s,face,u,y-.886,size,1.719,seed,.066,detail)
      if(detail)s.rect(ivory,u,y-.87,.082,size,.052)
    }else if(glazed)enclosed(w,s,face,id,u,y,span,j,k,seed,detail)
    else{
      const width=Math.min(span-.381,span>3.64&&j%3===0?2.104:1.536)
      glass(w,s,face,u,y,width,1.527,seed,.066,detail)
      if(detail&&(id===12772||id===12773||id===13222))
        s.rect(color,u,y-1.11,.037,width+.579,.212)
    }
  }
}

const yellow=new Set([12772,12773,13222])
// Short street bays at changes of depth used to be read as windowless
// end walls. The upper spans of the shop annexes stay with their own walls.
const streetBays=new Map([
  [91,new Set([5,7])],
  [92,new Set([5])],
  [1068,new Set([3])],
  [29748,new Set([1,3,5,7,9,13,15,17,21,25,27,31,35,37,41,45,47,49,51,53,55,57,59,61])],
  [29974,new Set([1,3,5,7,9,11,13,15,17,19,21,23,27])]
])
const eligible=new Set([...streetBays.keys(),86,184,8186,8187,8324,96,...yellow])
export function foldFacade(g,b,e,i,detail,face){
  const id=b.id,L=e.length
  if(!eligible.has(id)||L<2.92)return false
  const street=streetBays.get(id),index=b.outerWall?.[i]??i
  if(street&&!street.has(index))return false
  // Leave the actual shop doorway and its fascia to the retail renderer.
  if(b.doors.some(d=>d.theme!=='residential'&&d.nx*e.nx+d.nz*e.nz>.982&&
    Math.abs((d.x-e.x)*e.nx+(d.z-e.z)*e.nz)<.12))return false
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const stairs=b.porches.filter(p=>p.i===index)
    .map(p=>(p.x-e.x)*e.nz-(p.z-e.z)*e.nx).sort((a,b)=>a-b)
  const flatEnd=(id===86||id===96||id===8324)&&i%2===1
  const base=plinth(id)
  course(face,w,7,id===13222?0x903b37:id===184?0xa66957:id===96?0x584b44:cement,L,base*.5,.014,base)
  if(flatEnd){
    for(let k=0;k<b.levels;k++){
      const v=(b.h-base)/b.levels
      course(face,w,1,tint(id,k,false,false,0),L,base+v*(k+.5),.004,v)
      glass(w,s,face,L*.63,base+v*(k+.5),1.566,1.541,residenceSeed(id,i,0,k),.056,detail)
    }
    return true
  }
  const pitch=yellow.has(id)?3.391:3.64
  let left=0,j=0
  for(let a=0;a<=stairs.length;a++){
    const center=stairs[a],half=id===8324?2.575:1.376
    const right=center==null?L:center-half
    if(right>left+.002){
      const n=Math.max(Math.round((right-left)/pitch),1),step=(right-left)/n
      for(let m=0;m<n;m++){
        const loggia=step>=2.95&&(id===91||id===92?m%4===1||m%4===2:street?(n>2?m===1||n>4&&m===n-2:m===0):id===86?false:id===184?i%4===3&&(n<=3?m===1:m===0||m===2):
          id===8324?m===0||m===n-1:id===96?(j+1)%5===0:
          id===8186||id===8187?i%4===0&&m===1:(m+1)%4===0||n<=3&&m===0)
        bay(w,s,face,b,i,detail,left+m*step,left+(m+1)*step,j++,false,loggia)
      }
    }
    if(center==null)break
    const end=Math.min(L,center+half)
    bay(w,s,face,b,i,detail,Math.max(left,right),end,j++,true,id===8324)
    left=end
  }
  if(id===29748||id===86){
    const y=b.h-(id===29748?.416:.556)
    s.box(id===29748?0xc17b59:0xa36248,L*.5,y,.074,L,.442,.166)
  }
  if(detail&&yellow.has(id)&&L>8){
    for(const x of [.162,L-.162])s.box(id===13222?0xa26552:0xb26b46,x,b.h*.5,.071,.276,b.h,.165)
  }
  return true
}
