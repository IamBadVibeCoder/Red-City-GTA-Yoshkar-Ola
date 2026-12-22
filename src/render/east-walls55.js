import {zoyaFacade} from './zoya-walls54.js'
import {venueWall,steps,caption,doors} from './venue-parts.js'
import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'
import {course} from './grade-bands52.js'

const ivory=0xefe9d9,brown=0x563832,steel=0x827d73

// The two upper windows look out over a glazed entrance and grey double
// garage. The gable on the brick section is narrower than the main roof.
function tyulenina(g,b,e,i,near,face){
  if(i!==2)return false
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(near?'details':'plain'),e.x,e.z,e.angle)
  const L=e.length,top=b.h,breakAt=8.126,u=10.151
  for(let k=0;k<2;k++){
    const y=top*(k+.5)*.5
    face(w,1,0xeee7d7,breakAt*.5,y,0,breakAt,top*.5)
    face(w,0,0xcc774e,(L+breakAt)*.5,y,0,L-breakAt,top*.5)
  }
  course(face,w,7,0x705855,L,.27,.021,.54)
  const point=(x,y,d)=>s.point(x,y,d)
  const quad=(tone,a,c,d,f)=>s.batch.quad(tone,point(...a),point(...c),point(...d),point(...f))
  const apex=top+1.09
  const faceFront=.464
  s.box(0xb3623c,u,4.417,.157,3.719,3.445,.54)
  quad(0xb3623c,[u-1.865,top-.084,faceFront],[u+1.865,top-.084,faceFront],[u,apex,faceFront],[u,apex,faceFront])
  for(const a of [-1,1]){
    const x=u+2.01*a
    quad(0x514039,[u,apex+.087,.643],[x,top-.106,.643],[x,top-.106,-2.962],[u,apex+.087,-2.962])
    s.bar(brown,[u,apex+.087,.645],[x,top-.106,.645],.084)
  }
  const glass=(u,y,width,d,j)=>{
    s.rect(brown,u,y,d-.009,width+.207,1.832)
    face(w,20+j%10,ivory,u,y,d,width,1.673,.98,residenceSeed(b.id,i,j,1))
    if(near)s.box(0xc9beae,u,y-.895,d+.05,width+.231,.064,.174)
  }
  glass(u,4.697,1.654,.498,0)
  glass(13.688,4.761,1.614,.082,1)
  for(const x of [1.894,5.697]){
    s.arch(0xb2a58d,x,3.425,.042,2.214,2.082,.908)
    s.arch(0x454239,x,3.466,.058,1.909,1.889,.805)
    s.rect(0xf0ebdc,x,4.116,.078,1.894,.076)
    for(const a of [-.437,.437])s.rect(0xebe6d9,x+a,4.242,.082,.071,1.466)
    glass(x,1.71,1.502,.092,x<2?2:3)
  }
  const center=13.237
  s.box(0xc2bdb2,center,1.325,.17,5.522,2.65,.38)
  s.box(0x60615c,center,1.341,.376,5.258,2.543,.083)
  for(const x of [center-1.26,center+1.26]){
    s.rect(0xafb0aa,x,1.333,.427,2.482,2.43)
    if(near)for(let j=0;j<10;j++)s.rect(0x94948b,x-1.1+j*.245,1.336,.447,.016,2.371)
  }
  s.rect(0x594537,9.282,1.17,.476,1.78,2.342)
  s.rect(0x745044,9.278,1.556,.503,1.614,1.406)
  s.rect(0x2d3531,9.278,1.689,.528,1.49,.738)
  quad(0x7d7770,[7.876,2.624,1.305],[L,2.624,1.305],[L,3.177,-.018],[7.876,3.177,-.018])
  s.box(0x504340,(7.876+L)*.5,2.599,1.305,L-7.876,.118,.116)
  if(near){
    for(let i=0;i<8;i++){
      const x=7.989+i*1.12
      s.bar(0x503b36,[x,2.669,1.306],[x,3.206,.011],.023)
    }
    for(const x of [12,14.4])s.box(0x453e31,x,1.193,.477,.047,.293,.059)
    const leaves=g.use('shrubs')
    s.bar(brown,[6.009,0,1.083],[6.009,2.447,1.127],.036)
    s.bar(brown,[3.481,2.333,1.119],[8.49,2.295,1.218],.029)
    // A trained vine climbs the iron post and spills over the gate.
    // Two overlapping cutouts hide the steel trellis from both sides.
    for(let j=0;j<20;j++){
      const x=3.676+j*.325,h=2.276+.118*Math.sin(j*1.168),z=1.167+.013*j
      const y=j<13?Math.max(.127,h-.44-.259*Math.sin(2*j)-1.667*Math.exp(-((j-7)**2)*.195)):h-.439
      const lean=.119*Math.cos(j)
      s.bar(0x53432a,[x,h+.044,z],[x+lean,y,z+.035],.016)
      for(const dir of [-1,1]){
        const v=z+.056+dir*.062,u=.47+.117*Math.cos(2*j),top=h+.338,base=y-.074
        leaves.quad(dir>0?0x77a86d:0x618b5e,
          point(x+lean-u,base,v-.237*dir),point(x+lean+u,base,v+.237*dir),
          point(x+u,top,v+.24*dir),point(x-u,top,v-.24*dir),
          [.754,.024,.999,.024,.999,.987,.754,.987],.68)
      }
    }
  }
  return true
}

function village(w,s,b,i,L,near,face){
  const annex=b.id===2664&&i===1
  const h=b.h
  course(face,w,1,b.id===2664?0xe1d7bc:0xc2a381,L,h*.5,.002,h)
  course(face,w,7,0x746657,L,.202,.013,.404)
  const left=annex?8.57:0,n=Math.round((L-left)/3.49)
  for(let m=0;m<n;m++){
    const u=left+(m+.5)*(L-left)/n
    if(b.porches.some(p=>p.i===i&&Math.abs(u-p.u)<2.13))continue
    s.rect(brown,u,1.628,.063,1.222,1.606)
    face(w,20+m%6,ivory,u,1.644,.075,.995,1.449,.98,residenceSeed(b.id,i,m,0))
    if(near){
      s.box(0x766353,u,2.426,.106,1.442,.103,.179)
      s.box(0xe4dec3,u,.863,.128,1.412,.102,.194)
    }
  }
  if(i===1){
    const u=annex?7.3:10.22
    s.box(annex?0x9e573b:0xc8b486,u,h+.543,-1.69,.67,2.25,.592)
    s.box(0x52483e,u,h+1.661,-1.69,.833,.109,.771)
  }
  if(annex){
    s.box(0xac573e,4.29,1.497,1.329,8.46,3.012,2.658)
    face(w,0,0xb8513c,4.29,1.48,2.674,8.46,2.96)
    for(const y of [.48,2.361,2.813])s.rect(0xe1c7aa,4.29,y,2.688,8.46,.133)
    s.box(0x473c35,4.29,3.009,1.391,8.671,.124,2.983)
    s.rect(0x493027,2.695,1.03,2.701,4.499,2.066)
    for(const x of [1.587,3.803]){
      s.rect(0x883b30,x,1.024,2.715,2.174,2.016)
      if(near)for(const y of [.321,1.698])s.box(0x3e3027,x+(x<2?-1:1),y,2.735,.214,.087,.089)
    }
    s.box(0x594034,6.796,1.042,2.707,1.167,2.089,.052)
    s.rect(0x6a4235,6.796,1.047,2.742,1.033,1.949)
    if(near)s.box(steel,6.435,.96,2.79,.139,.047,.09)
  }
  return true
}

function cellar(s){
  const p=(u,y,v)=>s.point(u,y,v)
  s.box(0xad6e42,9,.236,.368,3.836,.652,.736)
  s.batch.quad(0x8c5340,p(7.044,.57,.765),p(10.965,.57,.765),p(10.965,.816,.012),p(7.044,.816,.012))
  for(let j=0;j<=4;j++){
    const x=7.044+j*.98
    s.bar(brown,[x,.593,.763],[x,.83,.002],.023)
  }
}

export function schoolEntry55(g,d){
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  const p=d.stairs
  steps(w,0,p,true,0xb6aea1)
  doors(w,0,p.height,.18,2.294,2.204,0x51483e,0x789192,2)
  w.box(0xbfb9a6,0,4.07,2,6.9,.22,4)
  w.box(0x4e524e,0,4.185,2.013,7.004,.095,4.14)
  for(const x of [-p.half,p.half])for(const v of [.137,3.704])
    w.box(0x80776e,x,(3.96+p.height)*.5,v,.182,3.96-p.height,.182)
  caption(w,0,3.59,.204,3.632,.533,'ШКОЛА № 17','#923b30','#ebe4d2')
}

export function eastElevation(g,b,e,i,near,face){
  if(b.id===2583)return tyulenina(g,b,e,i,near,face)
  const s=new Wall(g.use(near?'details':'plain'),e.x,e.z,e.angle)
  if(b.id===1279||b.id===1277){
    if(b.id===1279&&i===3)cellar(s)
    return zoyaFacade(g,b,e,i,near,face)
  }
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  if(b.school55){
    const L=e.length,rise=b.h/b.levels,n=Math.round(L/3.03)
    for(let k=0;k<b.levels;k++){
      course(face,w,0,0xc0ad8e,L,(k+.5)*rise,0,rise)
      for(let j=0;j<n;j++){
        const u=(j+.5)*L/n
        if((i===13&&!k&&Math.abs(u-13.31)<4)||L<5.4)continue
        face(w,24,ivory,u,(k+.56)*rise,.027,Math.min(2.248,L/n-.32),1.811)
      }
    }
    course(face,w,7,0x726051,L,.431,.012,.862)
    return true
  }
  return village(w,s,b,i,e.length,near,face)
}
