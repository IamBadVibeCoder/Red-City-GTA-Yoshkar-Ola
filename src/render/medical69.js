import {Wall} from './masonry.js'
import {course} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'

const sill=0xdfddd3,stone=0xc5bca8,brick=0xac725d

// Meditsinskaya, 8. The brick bands run under and around the openings.
// Windows on the long side are grouped in pairs, without projecting bays.
export function medicalWall69(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const L=e.length,lo=.927,span=(b.h-lo-.299)/5
  course(face,w,1,stone,L,b.h*.5,0,b.h)
  course(face,w,7,0x844638,L,.398,.014,.823)
  s.box(0x9f9685,L*.5,lo-.064,.027,L,.127,.097)
  s.box(0x9e9a8b,L*.5,b.h-.104,.03,L,.189,.127)
  if(i===0){
    // The full-height bands on the end wall surround pale infill.
    // The stair landing is the only glazed bay on the upper floors.
    for(let k=0;k<5;k++){
      const y=lo+(k+.5)*span
      for(const u of [1.617,4.454,L-4.454,L-1.617]){
        face(w,1,brick,u,y,.018,2.733,2.514)
        face(w,1,stone,u,y+.143,.035,1.756,1.669,.936)
      }
      if(!k)continue
      face(w,1,brick,7.47,y,.019,3.126,2.516)
      face(w,20+residenceSeed(b.id,0,7,k)%9,0xc0caca,7.47,y-.155,.05,1.526,1.524,.923)
      if(detail)s.rect(sill,7.47,y-.935,.071,1.672,.058)
    }
    s.box(0x887d70,7.47,3.373,.862,6.812,.205,1.728)
    s.box(0x5c554b,7.47,3.497,.874,6.886,.059,1.783)
    return
  }
  if(L<3.41)return
  const end=i===2,groups=end?2:6,pitch=L/groups
  for(let k=0;k<5;k++){
    const bottom=lo+k*span,y=bottom+span*.485
    if(i===2&&!k)continue
    for(let j=0;j<groups;j++){
      const group=(j+.5)*pitch
      for(const side of [-1,1]){
        const u=group+side*(end?1.373:1.393)
        const width=end?1.738:1.982
        const r=residenceSeed(b.id,i,j*2+(side>0?1:0),k)
        if(k||end){
          face(w,1,brick,u,bottom+1.314,.019,width+.449,2.52,.977)
          face(w,1,0xbd8169,u,bottom+.409,.028,width+.038,.634,.97)
        }
        face(w,20+r%9,0xdee3e3,u,y,.043,width,1.531,.957,r)
        if(!detail)continue
        const trim=r%9?sill:0xb8ab95
        s.rect(trim,u,y-.785,.069,width+.127,.062)
        s.rect(trim,u,y+.792,.069,width+.117,.048)
        for(const sign of [-1,1]){
          s.rect(trim,u+sign*width*.5,y,.068,.054,1.612)
          s.rect(trim,u+sign*width*.171,y,.073,.03,1.48)
        }
        if(!k&&i===1&&j<2){
          for(let m=-4;m<=4;++m)s.rect(0x9b9b93,u+.204*m,y,.101,.017,1.5)
          for(const dy of [-.472,.472])s.rect(0x949695,u,y+dy,.104,width,.023)
        }
        if(!k&&side<0&&!end)s.rect(0x523e36,u,.546,.046,.314,.208)
      }
    }
  }
  if(detail&&i===1){
    s.box(0x7b5446,L*.5,lo+.021,.148,L,.036,.049)
    for(const x of [1.451,13.787,27.133,38.017])
      s.cylinder(0x7b5446,x,.67,.148,.019,.283,.019,4)
  }
}
