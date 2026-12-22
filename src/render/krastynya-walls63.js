import {Wall} from './masonry.js'
import {bays} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'

const ivory=0xefe9dc,cement=0x87807b,tile=1
const paper=0xece7db,iron=0x4c4845
// Main brick, accent brick, ground courses and basement.
const palette={
  1148:[0xd6d2c8,0x96432f,0xb45339,0x565956],
  29704:[0xe4ddca,0xd58466,0xbe6344,0x907e73],
  12774:[0xe9e4dc,0xb14b35,0x9b4432,0x725652],
  12776:[0xe3dcc6,0xc96a48,0xb8593d,0x816959],
  1077:[0xd06746,0xecc679,0xa7a090,0x625e58]
}
export function krastynyaStyle(b,p){
  return {...p,tile:1,tint:palette[b.id][0],peak:0,cap:0x787777,hip:false,roofTile:10,panel:false}
}
function stairWindow(w,s,face,u,y,width,height,seed,near){
  face(w,20+seed%10,paper,u,y,.051,width,height,.939,seed)
  if(near)s.box(0xdcd9d4,u,y-height*.5-.045,.083,width+.157,.069,.154)
}
// The wider glazed bays are made from a solid brick upstand with separate
// windows. Keep the low parapet opaque, including on the distant batch.
function loggia(w,s,face,b,u,y,width,rise,seed,c,near){
  const first=b.id===1148,round=b.id===1077
  const depth=first?.437:round?.416:.293,light=first?0xe0d5c9:ivory
  const bottom=y-rise/2
  const h=first?1.203:1.074
  s.box(c,u,bottom+h/2,depth*.5,width,h,depth)
  face(w,tile,c,u,bottom+h/2,depth+.003,width,h)
  const slab=rise-h-1.42
  s.box(c,u,bottom+rise-slab*.5,depth*.5,width,slab,depth)
  face(w,tile,c,u,bottom+rise-slab*.5,depth+.003,width,slab)
  s.rect(0x454a52,u,bottom+h+.71,depth-.044,width,1.429)
  const n=Math.max(2,Math.round(width/(near?1.86:2.35)))
  for(let m=0;m<n;m++){
    const x=u+width*((m+.5)/n-.5)
    face(w,20+(seed+m)%10,light,x,bottom+h+.71,depth+.013,width/n-.033,1.388,.93,seed)
  }
  if(!near)return
  for(const k of [-1,1]){
    s.box(light,u+k*(width*.5-.042),bottom+h+.71,depth*.5,.087,1.446,depth+.064)
    s.box(light,u,bottom+h+.71+k*.709,depth+.026,width+.063,.066,.094)
  }
  if(seed%7===0){
    s.box(0xc9c1b6,u+width*.296,bottom+.649,depth+.173,.811,.551,.338)
    s.ring(0x666762,u+width*.296,bottom+.649,depth+.348,.22,.07,12)
  }
}
function bands(w,s,face,b,e,i,near){
  const [stone,rust,base,foot]=palette[b.id],L=e.length,H=b.h
  const old=b.id===1148,modern=b.id===1077,gable=b.id===12774&&(i===0||i===2)
  const lift=old?.605:modern?.71:.528
  const rise=(H-lift)/b.levels
  bays(L,(u,l)=>{
    face(w,tile,stone,u,(H+lift+rise)/2,0,l,H-lift-rise+.004)
    face(w,tile,base,u,lift+rise/2,0,l,rise+.004)
    face(w,3,foot,u,lift/2,0,l,lift+.018)
    s.rect(iron,u,.094,.007,l,.186)
    if(old)s.rect(0x334f79,u,.415,.012,l,.17)
    if(modern)for(let k=1;k<b.levels;k++)s.rect(rust,u,lift+k*rise,.016,l,.128)
    if(gable)s.rect(rust,u,lift+rise+.318,.015,l,.338)
  })
  s.box(cement,L*.5,H-.113,.022,L+.067,.185,.157)
  if(gable){
    for(const k of [-1,1])face(w,tile,rust,L*.5+k*.835,H*.5,.025,.507,H)
    return
  }
  const front=(b.id===29704&&i===6)||(b.id===12776&&i===5)
  const end=(b.id===29704&&(i===1||i===5))||(b.id===12776&&(i===1||i===4))
  if(end){
    face(w,tile,rust,L*.5,H*.5,.022,L*.205,H)
    return
  }
  if(L<5.8||old&&(i===0||i===7||i===12))return
  const n=Math.max(1,Math.round(L/(front?5.046:old?3.72:4.15))),span=L/n
  const entries=b.porches.filter(p=>p.i===i)
  const shops=b.doors.filter(d=>d.tenants.length&&(d.nx*e.nx+d.nz*e.nz)>.992)
    .map(d=>(d.x-e.x)*e.nz-(d.z-e.z)*e.nx)
  for(let j=0;j<n;j++){
    const u=(j+.5)*span
    const stair=entries.some(p=>Math.abs(p.u-u)<=span*.5)
    const glazed=!stair&&(old?j%4===0||j%4===3:modern?j%4===1:
      b.id===12774?j%4===2:front?j%7>=2&&j%7<6:j%5===1||j%5===2)
    if(glazed&&front&&j%7===2)s.box(rust,u-span*.5,H/2,.132,.206,H,.314)
    for(let k=0;k<b.levels;k++){
      const y=lift+(k+.5)*rise,seed=residenceSeed(b.id,i,j,k)
      if(!k&&(stair||shops.some(q=>Math.abs(q-u)<span*.5+1.94)))continue
      if(glazed){
        const c=old?stone:modern?0x938e82:!k?base:
          b.id===12774||front&&(j%7+k)%3===1?stone:rust
        loggia(w,s,face,b,u,y,span-(front?.099:.29),rise,seed,c,near)
      }else{
        const side=j%4===1?-1:1
        const ww=stair?1.189:old?1.531:Math.min(2.07,span*.522)
        if(old&&k&&!stair){
          // The paired window reveals on No. 4Б continue as a stepped
          // terracotta line around the jambs on alternating floors.
          const h=rise*.5-.171
          for(const k1 of [-1,1]){
            const u1=u+(k1===1?side:-side)*(ww*.5+.147)
            s.rect(rust,u1,y+k1*h*.5,.024,.274,h+.029)
            s.rect(rust,u,y+k1*h,.024,ww+.567,.288)
          }
        }
        stairWindow(w,s,face,u,y-(stair?.69:0),ww,stair?1.3:1.516,seed,near)
      }
    }
  }
}
// Fixed vents are part of the plinth. Their front edge stays inside
// the clearance of the wall, clear of the steps and the end footway.
function cellarDetails(w,b,e,i,detail){
  const hood=(x,a,y,c)=>{
    w.rect(iron,x,y*.43,.093,a,y*.83)
    w.batch.quad(c,w.point(x-a*.5,y,.029),w.point(x+a*.5,y,.029),
      w.point(x+a*.5,y*.474,.323),w.point(x-a*.5,y*.474,.323))
    w.box(c,x,y*.47,.318,a+.011,.059,.044)
    if(detail){
      for(const side of [-1,1])w.box(c,x+side*(a/2-.022),y*.25,.198,.044,y*.502,.233)
      for(let j=1;j<10;j++){
        const u=x+a*(j/10-.5)
        w.bar(c,[u,y,.031],[u,y*.474,.329],.012)
      }
    }
  }
  if(b.id===1077&&i===3){
    for(const x of [3.15,21.45,39.09,53.01,69.44,78.13,96.27])hood(x,1.187,.548,0xa33732)
  }
  if(b.id===12774&&i===0){
    // South end of 6A, inside the timber fence.
    w.box(0x9e4936,5.62,.779,.106,4.817,1.608,.254)
    w.box(0x674537,5.62,1.595,.196,5.021,.113,.334)
    w.rect(0x8c332d,5.626,.837,.24,2.638,.64)
    w.rect(0x4d302d,5.626,.837,.247,2.533,.514)
    if(detail){
      for(let k=0;k<8;k++)w.rect(0x933d36,5.626,.614+k*.063,.254,2.536,.033)
      w.bar(0x8a6e57,[12.927,.143,.098],[12.927,3.101,.098],.044)
      w.rect(iron,15.137,2.067,.049,.757,1.207)
      w.rect(0x846350,15.137,2.067,.053,.653,1.125)
    }
  }
  if(b.id===29704&&i===6){
    // Openings beneath the glazed bays, with narrow concrete mullions.
    const n=Math.round(e.length/5.046),width=e.length/n
    for(let j=0;j<n;j++)if(j%7>=2&&j%7<6){
      const x=(j+.5)*width
      w.rect(0x4c4442,x,.328,.016,width-.17,.363)
      w.box(cement,x-width*.5+.092,.267,.151,.183,.548,.304)
      if(j%7===5||j===n-1)w.box(cement,x+width*.5-.092,.267,.151,.183,.548,.304)
      if(detail)w.box(cement,x,.483,.172,width,.086,.297)
    }
  }
}
export function krastynyaWall(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  bands(w,s,face,b,e,i,detail)
  cellarDetails(s,b,e,i,detail)
}
