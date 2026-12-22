import {Wall} from './masonry.js'
import {storefronts} from './retail.js'
import {residenceSeed} from './home-lights.js'
import {shade} from './mesh.js'

// Apartments remain one building in gameplay. These paints are for the
// visible upper walls, independent of the lower shop or office entrance.
const cream=0xe6ddc9,red=0xad543b
export const wingFronts={
  29829:{tint:0xe6cfaa,stone:0x9a6857,glass:cream,ochre:0xb45a45,door:0x56352a,hoodStyle:'steel',hood:0x5c5148},
  29827:{tint:0xb75f46,stone:0x876b56,glass:0xe8e0d1,ochre:0xddbea7,ribbon:true,flatCap:0x6f5842,hoodStyle:'steel',hood:0x72594d},
  30284:{tint:0xd9c298,stone:0x985e49,glass:cream,ochre:red,door:0x723728,hoodStyle:'slab',hood:0x877761},
  30146:{tint:0xe5dfcf,stone:0x816f5d,glass:0xe0ded8,sections:3,hoodStyle:'slab',hood:0x756e62},
  30283:{tint:0xe7d9bb,stone:0x966049,door:0x7d4631,hoodStyle:'slab',hood:0x8c816f},
  30313:{tint:0xe2ba62,stone:0x9a7951,glass:cream,sections:3,hoodStyle:'steel',hood:0x796541},
  30099:{tint:0xe5decf,stone:0xad5944,glass:0xb35c42,ochre:red,ribbon:true,hoodStyle:'arc',hood:0x633f39},
  29800:{tint:0xcea25a,stone:0x753a2c,glass:0xf3eddd,ribbon:true,door:0x6c412e,hood:0x782d20,hoodStyle:'arc'},
  29904:{tint:0xd8d0b9,stone:0x9e4439,glass:0xbf694e,pipe:0xc39c43,door:0x5c3732,hoodStyle:'slab',hood:0x948572},
  29915:{tint:0xd4b468,stone:red,glass:cream,sections:4,door:0x61443a,hood:0xb6b29f,hoodStyle:'slab'}
}

const bases={
  29937:[0xcdbb96,0x76635d,0xc14338],30776:[0xe2d6c1,0x834f3d,0x71584b],
  29761:[0xe0ce96,0x985139,0xded7c0],29762:[0xc8c0ab,0x746357,0x94907d],30210:[0xded8c9,0xa54a3d,0xc4362e],
  29829:[0xe4ddca,0x823c2d,0xc0ad9a],29827:[0xd1ae75,0x604138,0xa48d6b],
  30284:[0xf2eee3,0x8e7163,0xbc342c],30146:[0xc4bfaf,0x886956,0xe6e1d7],
  30283:[0xe6d6ad,0x874728,0xc3ac88],30313:[0xd6ac60,0x996149,0xf2dfac],
  30099:[0xb66345,0x7b5444,0xeadaad],29800:[0xf4e8d5,0x743c30,0xeddfc7],
  29904:[0xd2c7af,0x96402e,0x864032],29915:[0xead68b,0x655448,0x8b7b62]
}
function ajaxSign(g,s,e,detail){
  // The main Ajax entrance is beside the right-hand return. Keep both
  // roof edges open by attaching the fascia below the lip.
  const u=e.length*.488
  s.rect(0xf4e5cf,u,3.015,.169,23.242,.935)
  s.rect(0xa0372c,u,3.508,.19,23.425,.061)
  s.rect(0xa0372c,u,2.533,.19,23.425,.05)
  if(!detail)return
  s.ring(0xb5382f,u-10.327,3.027,.192,.452,.392,14)
  s.ring(0x395b83,u-10.327,3.027,.202,.374,0,14)
  g.sign('ТОРГОВЫЙ ЦЕНТР',...s.point(u-3.624,3.032,.221),e.nx,e.nz,12.284,.64,'#eee0cc','#315685')
  g.sign('АЯКС',...s.point(u+6.236,3.031,.221),e.nx,e.nz,5.766,.819,'#eee0cc','#ab3228')
}
function archBay(s,x,width){
  const r=width*.5
  s.arch(0xf8f2e7,x,.9,.085,width+.156,1.874,r+.078,11)
  s.arch(0x485152,x,.955,.115,width,1.732,r,11)
  s.box(0xede3cd,x,.883,.138,width+.272,.118,.313)
  s.rect(0xcbac6d,x,3.006,.145,.32,.607)
  s.rect(0xd0cec2,x,1.627,.138,.047,1.397)
  s.rect(0xe6dbc4,x,1.74,.147,width,.055)
}
export function shopWing(g,b,e,p,i,detail,face){
  const L=e.length,mid=L*.5,top=b.h
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const palette=bases[b.id],front=b.outerWall[i]
  const [colour,plinth,tin]=palette||[p.tint,p.stone,p.trim]
  const bays=Math.max(1,Math.round(L/(b.id===29800?3.691:3.383))),step=L/bays
  const cherryStrip=b.id===30099&&b.doors.some(d=>d.cherry64)
  const shop=b.doors.some(d=>d.tenants.length)
  const display=detail&&shop&&storefronts(g,b,e)
  const doors=[]
  for(const d of b.doors){
    const a=d.porch||d,dx=a.x-e.x,dz=a.z-e.z
    if(a.nx*e.nx+a.nz*e.nz>.969&&Math.abs(dx*e.nx+dz*e.nz)<.175)
      doors.push(dx*e.nz-dz*e.nx)
  }
  for(let j=0;j<bays;j++){
    const u=(j+.5)*step
    face(w,b.id===30099?0:palette?6:1,colour,u,top*.5,0,step,top,.894)
    if(cherryStrip)continue
    if(step<2.21||doors.some(k=>Math.abs(k-u)<1.02+step*.405))continue
    if(b.id===30313&&front===0){
      const width=step-.343
      s.rect(0xede4ca,u,1.645,.081,width+.147,1.964)
      s.rect(0x586160,u,1.642,.125,width,1.83)
      for(const m of [-1,0,1])s.rect(0xf3eed9,u+width*m*.25,1.642,.138,.049,1.842)
      s.rect(0xeee8d8,u,1.184,.141,width,.061)
      s.rect(0xeee8d8,u,2.179,.143,width,.063)
      s.box(0xb98d57,u+step*.5,1.843,.06,.237,2.765,.193)
      continue
    }
    if(b.id===29800){
      archBay(s,u,Math.min(1.913,step*.55))
      continue
    }
    if(display&&display(s,u,step,2.723))continue
    const width=Math.min(step*(shop?.658:.479),2.176)
    const h=shop?1.836:1.482,y=shop?1.528:1.781
    s.rect(0x644d42,u,y,.041,width+.147,h+.134)
    face(w,shop?29:22+(j%5),shop?0xbfc6bf:0xeae3d5,u,y,.058,width,h)
    if(detail){
      s.box(0xded7c6,u,y-h*.5-.076,.092,width+.17,.075,.264)
      s.rect(0xdad7ca,u,y,.074,.061,h)
    }
  }
  s.rect(plinth,mid,.193,.022,L,.386)
  if(b.id===29800)s.rect(0xc8a360,mid,.562,.026,L,.341)
  if(b.id===30099)for(const y of [2.364,2.641])s.rect(0xe1ceb1,mid,y,.035,L,.145)
  s.box(tin,mid,top-.161,.052,L,.243,.192)
  if(detail){
    s.box(shade(tin,.715),mid,top-.029,.089,L,.055,.244)
    if(L>.889)s.box(0xa6a39b,mid,top+.018,-.061,L-.398,.019,.117)
  }
  if(b.id===29829&&front===5)ajaxSign(g,s,e,detail)
}

export function ajaxTower(g,b,e,i,detail,face){
  const L=e.length,low=b.party[i]||0,H=b.h-low
  const count=b.levels-(low?1:0),floor=H/count
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const bays=Math.max(1,Math.round(L/3.34)),step=L/bays
  const doors=b.doors.filter(d=>d.porch?.i===b.outerWall[i])
  for(let j=0;j<bays;j++){
    const u=(j+.5)*step,stair=doors.some(d=>Math.abs(d.porch.u-u)<step*.56+.322)
    const red=L<4.2||stair||j%4===0
    const colour=red?0xb15b46:0xe0cba6
    const glazed=!red&&step>2.42
    for(let k=0;k<count;k++){
      const y=low+(k+.5)*floor
      face(w,red?0:1,colour,u,y,0,step,floor,k||low?.98:.72)
      if(step<1.83||!k&&!low&&stair)continue
      const light=residenceSeed(b.id,i,j,k),width=glazed?step*.926:Math.min(1.175,step*.578)
      s.rect(0x715341,u,y,.032,width+.094,1.725)
      face(w,glazed?30+light%5:20+light%8,0xece7db,u,y,.055,width,1.617,.965,light)
      if(detail&&glazed){
        s.rect(cream,u,y+.846,.081,width,.082)
        s.rect(0xb09a83,u,y-.857,.078,width,.076)
        for(const m of [-1,0,1])s.rect(0xd6c9b2,u+m*width*.239,y,.073,.042,1.641)
      }
    }
  }
  s.box(cream,L*.5,b.h-.092,.071,L,.181,.227)
}
