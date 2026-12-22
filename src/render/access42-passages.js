import {edge} from '../geo/blocks.js'
import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'

// In the common wall the lintel belongs to each half of the passage.
// Only the two walls on the ground have shifted. The block above still
// follows the original ring from corner to corner.
function passage(g,b,detail,face){
  const {index,half}=b.zarubina
  const wing=b.groundWings[0],{p,base}=b.upperVias[0],e=edge(wing.p,index)
  const wall=new Wall(g.use('district'),e.x,e.z,e.angle)
  const L=e.length,sections=Math.ceil(L/2.76)
  for(let n=0;n<sections;n++){
    const c=n===0||n===sections-1?0x966347:0x735044
    face(wall,0,c,(n+.5)*L/sections,base*.5,0,L/sections,base,.63)
  }
  const ceiling=g.use('plain'),v=i=>[p[i],base,p[i+1]]
  ceiling.quad(0x70685e,v(6),v(4),v(2),v(0),undefined,.62)
  if(!detail)return
  const w=new Wall(g.use('details'),e.x,e.z,e.angle)
  w.rect(0x473b38,L*.5,.204,.016,L,.408)
  w.rect(0x4e4540,L*.5,base-.12,.023,L,.237)
  for(const end of [.135,L-.135]){
    w.box(0x794635,end,base*.5,.034,.264,base,.063)
    w.box(0xb7a58d,end,base-.102,half*.5,.268,.203,half)
  }
  // Diffusers on opposite sides in the covered part, above head height.
  const at=L*.34
  w.box(0x484644,at,base-.054,.583,.842,.106,.183)
  w.box(0xffefd7,at,base-.119,.583,.747,.031,.141)
}

function flats(g,b,i,detail,face){
  const e=edge(b.p,i),L=e.length,base=b.groundWings[0].h
  const wall=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const floors=b.levels-1,high=b.h-base,H=high/floors
  const bays=Math.max(1,Math.round(L/3.38)),W=L/bays
  const street=e.nx*-.787+e.nz*.617>.91
  const blank=!street&&L<16.75
  for(let j=0;j<bays;j++){
    const u=W*(j+.5)
    // Count bays from the shared portal outwards on the two street faces.
    const fromPassage=street&&b.id===12150?bays-1-j:j
    const balcony=!blank&&L>24&&fromPassage%5===2
    const ochre=fromPassage%5===1||fromPassage%5===3
    const tint=balcony?0xe0d4c3:ochre?0xe5b86a:0xc96246
    const tile=balcony?1:0
    for(let k=0;k<floors;k++){
      const y=base+k*H,light=residenceSeed(b.id,i,j,k+1),n=(17*j+k*3+i*7)%10
      const color=ochre&&k===floors-1?0xffdea1:tint
      if(!detail||blank){
        face(wall,blank?tile:40+n,color,u,y+H*.5,0,W,H,.92,blank?0:light)
        continue
      }
      face(wall,tile,color,u,y+H*.5,0,W,H,.9)
      if(!balcony){
        const width=ochre?1.46:1.88
        s.rect(0x714338,u,y+H*.53,.018,width+.16,1.807)
        face(wall,20+n,0xfffcf6,u,y+H*.53,.042,width,1.661,1,light)
        s.rect(0xe4d8c6,u,y+H*.53-.86,.073,width+.15,.082)
      }else{
        // Projecting glazed bays, with actual chamfer returns.
        const Y=y+H*.645
        const pane=W*.71
        face(wall,1,0xe6dace,u,y+.536,.779,pane,1.072,.79)
        face(wall,30+n,0xfff9f1,u,Y,.779,pane,1.817,1,light)
        s.rect(0xf8f2e8,u,y+H-.093,.779,pane,.194)
        for(const sign of [-1,1]){
          const a=u+sign*pane*.5,d=u+sign*W*.491
          const side=(c,y0,y1)=>s.batch.quad(c,
            s.point(sign<0?d:a,y0,sign<0?0:.779),s.point(sign<0?a:d,y0,sign<0?.779:0),
            s.point(sign<0?a:d,y1,sign<0?.779:0),s.point(sign<0?d:a,y1,sign<0?0:.779))
          side(0xdacdb7,y,y+1.072)
          side(0x586371,y+1.072,y+H-.19)
          side(0xfff5e1,y+H-.19,y+H)
          s.rect(0xf4eee3,a,Y,.796,.083,1.83)
        }
      }
    }
    if(!detail)continue
    if(balcony)s.box(0xcbbba7,u,base+.089,.371,W*.963,.181,.819)
    if(ochre){
      for(const sign of [-1,1])s.rect(0xf4e4cb,u+sign*(W*.5-.057),base+high*.5,.085,.115,high)
      if(fromPassage%5===3&&street)s.cylinder(0xeee7d9,u-W*.5,base,.156,.064,high,.064,7)
    }
  }
  s.rect(0xd6c6b1,L*.5,base+.096,.067,L,.192)
  s.rect(0xf0dfc0,L*.5,b.h-.133,.123,L,.266)
}

export function zarubinaBlock(g,b,profile,detail,elevation,face){
  const wing=b.groundWings[0]
  const lower={...b,...wing,levels:1}
  const brick={...profile,tile:0,tint:0xd9a66c,stone:0x925c45,trim:0x905637,
    strong:0xcc965c,foundation:1.04,soffit:0xe9dcc3}
  for(let i=0;i<b.p.length/2;i++){
    if(i===b.zarubina.index){
      passage(g,b,detail,face)
      continue
    }
    elevation(g,lower,edge(wing.p,i),brick,i,detail)
    flats(g,b,i,detail,face)
  }
  const entrance=detail&&b.doors.find(d=>d.id===1431)
  const second=entrance&&entrance.tenants.find(t=>t.name==='Сайт покупок')
  if(second){
    const {x,z,nx,nz}=entrance
    const panel=new Wall(g.use('details'),x,z,Math.atan2(-nx,nz))
    panel.box(0x302a2b,-3.17,3.221,.218,3.455,.528,.143)
    const [X,Y,Z]=panel.point(-3.17,3.221,.31)
    g.sign(second.name,X,Y,Z,nx,nz,3.365,.475,'#353233','#ffd280')
  }
}
