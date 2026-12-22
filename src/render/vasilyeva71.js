import {vasilyevaUnits72} from './vasilyeva72.js'
import {Wall,tube} from './masonry.js'
import {bays,course} from './grade-bands52.js'
import {tileUV} from './district-textures.js'
import {residenceSeed} from './home-lights.js'
import {venueWall,caption,steps} from './venue-parts.js'
import {intercom,notice} from './porch.js'

// No. 4A has red piers, deep recessed landings, and continuous bands of
// glazed balconies on the garden side. The two low wings face the same yard.
const red=0xb65a3c,cream=0xe0d5bd,brick=0xd88b65,ochre=0xe2c37c,iron=0x5c534d
const frames=[0xe9e9df,0xe1e0d7,0x896957,0xcec4af,0xe5e2d9,0x6e4b38]

function compressor(s,u,y,d){
  s.box(0xdad7ca,u,y,d+.181,.884,.617,.338)
  s.ring(0x877e71,u-.096,y,d+.358,.234,0,12)
  for(let k=-2;k<=2;k++)s.rect(0xc0beb2,u-.096,y+.079*k,d+.363,.365,.018)
  for(const a of [-.357,.357])s.bar(iron,[u+a,y-.332,d+.315],[u+a,y-.604,d],.025)
}
function gutter(s,u,H,d){
  s.cylinder(0xafa99d,u,.384,d,.066,H-.536,.066,7)
  s.bar(0xaaa79d,[u,.423,d],[u,.25,d+.193],.064)
  for(let y=.598;y<H;y+=3.082)s.cylinder(0x7d786e,u,y,d,.078,.062,.078,7)
}

export function vasilyevaWall71(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const L=e.length,H=b.h
  function pane(u,y,width,h,d,seed,tint=0xf5f2e8){
    face(w,(width>2.21?30:20)+seed%9,tint,u,y,d,width,h,.964,seed)
    if(detail)s.rect(0xe2ddd1,u,y-h*.5-.026,d+.017,width+.086,.074)
  }
  if(b.schoolWing71){
    lowWing(g,b,e,i,detail,face,pane,s,w)
    return
  }
  const floor=.617,unit=(H-.36-floor)/6
  const side=i===1||i===3
  // Keep the brick pattern at the scale of a storey, including at the
  // return wall on the corner of the shops.
  for(let k=0;k<6;k++)course(face,w,side?1:0,side?cream:red,L,H*(k+.5)/6,0,H/6)
  course(face,w,7,0x68524c,L,.339,.016,.69)
  s.box(0x8c8173,L*.5,H-.136,.039,L,.202,.269)
  if(b.vasilyeva72&&(i===1||i===2))vasilyevaUnits72(g,b,e,i,detail,face,w,pane)
  if(side){
    for(const u of [.763,L-.763])for(let k=0;k<6;k++)face(w,0,red,u,H*(k+.5)/6,.022,1.525,H/6)
    for(const y of [3.277,5.044,H-1.153])course(face,w,0,red,L,y,.026,.577)
    if(detail){
      for(let j=0;j<21;j++)s.rect(0xb2a792,1.681+j*(L-3.362)/20,(H+3.031)/2,.017,.023,H-3.404)
      if(i===1){
        const v=venueWall(g,b,detail,e)
        caption(v,3.821,3.722,.067,1.359,.411,'ВАСИЛЬЕВА','#164573','#f5edde')
        caption(v,5.038,3.722,.067,.672,.411,'4А','#164573','#f5edde')
      }
    }
    return
  }

  function stack(a,z,j){
    const len=z-a,u=(a+z)*.5
    const n=Math.max(2,Math.round(len/2.009))
    const retail=i===2&&a<26.78
    for(let k=retail?1:0;k<6;k++){
      const y=floor+k*unit,seed=residenceSeed(b.id,i,j,k)
      const c=frames[seed%frames.length],d=.138
      const glazed=seed%18!==3
      if(glazed){
        if(seed%4===0)s.rect(c,u,y+.534,.067,len,1.052)
        for(let l=0;l<n;l++){
          const x=a+len*(l+.5)/n
          pane(x,y+1.864,len/n-.04,1.639,d,residenceSeed(b.id,i,j*5+l,k),c)
          if(detail){
            s.rect(c,x,y+1.864,d+.015,.059,1.633)
            if(k===0&&j%3===0)for(let f=-4;f<=4;f++)
              s.rect(0x605755,x+len*f/(n*10),y+1.864,d+.048,.023,1.666)
          }
        }
      }else{
        s.rect(0x664238,u,y+1.859,.05,len,1.732)
        pane(u+.14,y+1.902,2.127,1.451,.071,seed)
      }
      s.box(0xc8b393,u,y+2.812,.092,len+.036,.132,.231)
      if(detail&&k&&seed%10===3)compressor(s,u-.41,y+.535,.082)
    }
    for(const x of [a,z])s.box(red,x,H*.5,.135,.199,H-.12,.296)
  }
  if(i===0){
    // Staircase walls use the same local centres as the game doors.
    // The last group, near No. 36B, has an extra window bay.
    let last=.295,group=0
    const stairs=b.porches.filter(p=>p.i===i).sort((a,b)=>a.u-b.u)
    for(const p of stairs){
      const u=p.u,end=u-1.735
      partition(last,end)
      for(let k=1;k<6;k++){
        const seed=residenceSeed(b.id,i,p.stairNo,k),y=floor+k*unit
        face(w,1,cream,u,y+1.369,.014,3.156,unit)
        pane(u+.205,y+.97,1.518,1.48,.064,seed)
      }
      for(const x of [end+.107,u+1.627]){
        for(let k=0;k<6;k++)face(w,0,red,x,(k+.5)*H/6,.309,.414,H/6)
      }
      if(detail)gutter(s,end-.209,H,.358)
      last=u+1.735
    }
    partition(last,L-.24)
    if(detail){
      s.box(0xd1ae64,L*.5,3.212,.431,L,.076,.072)
      for(let u=1.002;u<L;u+=2.9)s.box(0x8a6e43,u,3.189,.292,.051,.131,.309)
    }
    function partition(a,z){
      const n=Math.max(1,Math.round((z-a)/4.59))
      for(let j=0;j<n;j++)
        stack(a+(z-a)*j/n+.119,a+(z-a)*(j+1)/n-.119,++group)
    }
  }else{
    // Reserve the first two street-level bays for the shopfronts.
    const n=6,pitch=L/n
    for(let j=0;j<n;j++){
      const u=(j+.5)*pitch
      stack(u-2.368,u+2.368,j+41)
      for(const a of [-5.612,-3.641,3.641,5.612])for(let k=j<2?1:0;k<6;k++){
        const seed=residenceSeed(b.id,i,j*4+Math.round(a+6),k)
        pane(u+a,floor+unit*(k+.55),1.445,1.494,.061,seed)
      }
      if(detail)gutter(s,u-7.248,H,.162)
    }
  }
}

export function vasilyevaPorch71(g,p){
  const v=venueWall(g,null,true,{x:p.x,z:p.z,angle:Math.atan2(-p.nx,p.nz)})
  const stair=g.world.steps(p.x+.95*p.nx,p.z+.95*p.nz),h=stair.height
  steps(v,0,stair,false,0xb5b0a7)
  v.box(0x413731,0,h+1.094,.082,1.711,2.207,.159)
  for(const [x,width]of [[-.484,.62],[.325,.941]]){
    v.rect(p.stairNo===5?0x464340:0x573f39,x,h+1.104,.171,width,2.092)
    v.rect(0x382e2b,x,h+.19,.18,width,.124)
  }
  v.bar(0xb3af9d,[-.032,h+.916,.205],[-.032,h+1.383,.205],.033)
  intercom(v,-.319,1.463,.194,true)
  notice(v,-1.207,1.556,.082)
  caption(v,.172,h+1.881,.19,.441,.197,'№ '+p.stairNo,'#204267','#f3e8cd')
  // Folded sheet roof fixed back to the pier above the door.
  const extent=1.597
  for(const x of [-1.208,1.208])
    v.bar(iron,[x,2.378,.241],[x,2.842,1.235],.036)
  v.batch.quad(0x723e31,v.point(-1.442,3.146,.035),v.point(1.442,3.146,.035),
    v.point(1.442,2.811,extent),v.point(-1.442,2.811,extent))
  for(let x=-1.42;x<=1.43;x+=.151)
    v.bar(0x915b4a,[x,3.161,.035],[x,2.825,extent],.024,4)
  v.box(0x774938,0,2.761,extent,2.916,.137,.093)
}

function lowWing(g,b,e,i,detail,face,pane,s,w){
  const L=e.length,H=b.h
  const main=b.id===12787,front=main&&i===8,entry=main&&i===7
  const v=venueWall(g,b,detail,e)
  course(face,w,0,brick,L,H*.5,0,H)
  course(face,w,7,0x563832,L,.367,.017,.737)
  const extension=main&&b.vasilyeva72&&(i===4||i===5)
  if(extension){
    vasilyevaUnits72(g,b,e,i,detail,face,w,pane)
    if(i===4)return
  }
  const door=entry&&b.doors.find(d=>d.vasilyeva71)
  // Stop the metal sill at the door jambs, also in the distant view.
  function ledge(a,z){
    bays(z-a,(x,width)=>s.box(0x986c59,a+x,.752,.071,width,.068,.181))
  }
  if(door){
    ledge(0,door.vasilyeva71.u-.628)
    ledge(door.vasilyeva71.u+.628,L)
  }else if(extension){
    ledge(0,25.965)
    ledge(39.455,L)
  }else ledge(0,L)
  if(extension){
    for(const [a,z]of [[0,25.974],[39.409,L]])s.box(0xc9baa1,.5*(a+z),H-.086,.084,z-a,.151,.302)
  }else s.box(0xc9baa1,L*.5,H-.086,.084,L,.151,.302)
  if(entry){
    course(face,w,1,ochre,L,H-.353,.019,.711)
    const u=door.vasilyeva71.u
    const stair=door.stairs
    for(const x of [u-2.116,u+2.071]){
      pane(x,1.746,1.616,1.783,.091,1)
      if(detail)for(let f=-5;f<=5;f++)s.rect(0xe4cfbe,x+.145*f,1.741,.135,.022,1.824)
    }
    const mid=L*.5
    pane(mid,3.985,2.569,.635,.056,1)
    steps(v,u,stair,false,0xb7b2a7)
    const h=stair.height
    v.box(0x352c2a,u,h+1.106,.054,1.219,2.221,.121)
    v.rect(0x573f34,u,h+1.084,.122,1.128,2.101)
    v.box(0xb7ac94,u+.437,h+1.154,.17,.028,.347,.072)
    if(detail){
      v.rect(0xe9dbbc,u+.103,h+1.789,.13,.286,.203)
      caption(v,u-1.071,h+1.216,.099,.636,.289,'СЖУК-М','#d2a463','#513622')
      caption(v,u-.978,h+1.537,.099,.438,.25,'4В','#235187','#fff1d2')
    }
    const roof=0x5c4238
    for(const dir of [-1,1]){
      const x=u+dir*1.234
      v.box(0x777574,u+dir*1.034,1.309,1.217,.073,2.618,.073)
      v.batch.quad(roof,v.point(x,2.664,.012),v.point(x,2.664,1.452),
        v.point(u,3.221,1.452),v.point(u,3.221,.012))
      v.bar(0x3c3937,[x,2.664,1.452],[u,3.221,1.452],.043)
      if(detail)for(let j=0;j<8;j++){
        const d=.094+.172*j
        v.bar(0x805642,[x,2.668,d],[u,3.237,d],.021,4)
      }
    }
    const apex=v.point(u,3.191,1.438)
    v.batch.quad(0xd5c4ba,v.point(u-1.174,2.662,1.438),v.point(u+1.174,2.662,1.438),apex,apex)
    return
  }
  const pitch=front?L/7:L/Math.max(1,Math.round(L/7))
  for(let j=0;j<Math.round(L/pitch);j++){
    const u=pitch*(j+.5),n=pitch<5.83?1:2
    if(extension&&u>23.726&&u<42.776)continue
    if(front&&j%3!==0||!front&&j%4===2||L<8.601)
      bays(pitch*.714,(x,l)=>face(w,1,ochre,u+x-pitch*.357,2.178,.026,l,2.828))
    for(let k=0;k<n;k++){
      const x=u+(k+.5-n*.5)*2.823
      pane(x,2.221,1.902,1.493,.056,2+j%3)
    }
    if(!detail)continue
    if(j%2===1)gutter(s,u,H,.178)
    if(j%3===2&&u-pitch*.5>1.82)compressor(s,u-pitch*.435,2.578,.076)
  }
  if(front){
    caption(v,2.68,1.357,.156,2.893,.739,'Nail Master','#23252b','#fcf1ec')
    caption(v,8.234,3.189,.127,2.436,.454,'СОЛЯРИЙ','#93b546','#8c3525')
  }
}

// The low buildings turn twice around an open court. Join roof planes at
// the re-entrant corners instead of capping the entire footprint with a box.
export function vasilyevaRoof71(g,b,p,detail){
  const {cap,peak,roofTile}=p,base=b.h,uv=tileUV(roofTile)
  const bat=g.use('district')
  const corners=Array.from({length:b.p.length/2},(_,i)=>[b.p[2*i],base,b.p[2*i+1]])
  const origin=b.id===12787?8:0
  const a=corners[origin],z=corners[origin+1]
  const s=new Wall(g.use(detail?'details':'plain'),a[0],a[2],Math.atan2(z[2]-a[2],z[0]-a[0]))
  const ridge=(x,d)=>s.point(x,base+peak,d)
  // Traverse each outer edge with its adjacent ridge endpoints. A hip
  // has just one ridge endpoint, a valley has one shared corner.
  function side(i,end,start=end,gable=false){
    const l=corners[i],r=corners[(i+1)%corners.length]
    bat.quad(gable?ochre:cap,l,r,end,start,gable?tileUV(1):uv)
  }
  function capRidge(points){
    if(detail)for(let i=1;i<points.length;i++)tube(s.batch,0x6e4537,points[i-1],points[i],.069,.069,5)
  }
  if(b.id===12787){
    const A=[(corners[7][0]+a[0])*.5,base+peak,(corners[7][2]+a[2])*.5]
    const B=ridge(52.624,-7.743),C=ridge(52.467,-29.129)
    const E=ridge(63.527,-29.129),gable=b.vasilyeva72
    const wall=(i,t,height)=>{
      const a=corners[i],z=corners[i+1],f=Math.hypot(z[0]-a[0],z[2]-a[2])
      return [a[0]+(z[0]-a[0])/f*t,height,a[2]+(z[2]-a[2])/f*t]
    }
    const D=gable?wall(4,7.5,base+peak):ridge(52.467,-56.209)
    capRidge([A,B,C,D])
    capRidge([C,E])
    side(0,E,C)
    side(1,E)
    side(2,C,E)
    side(3,D,C)
    side(4,D,D,gable)
    if(gable){
      // A third short gable projects over the two courtyard doors.
      const l=wall(5,25.974,base),r=wall(5,39.409,base),m=wall(5,33.138,base+peak)
      bat.quad(cap,corners[5],l,C,D,uv)
      bat.quad(ochre,l,r,m,m,tileUV(1))
      bat.quad(cap,l,m,C,C,uv)
      bat.quad(cap,m,r,C,C,uv)
      bat.quad(cap,r,corners[6],C,C,uv)
      capRidge([m,C])
    }else side(5,C,D)
    side(6,A,B)
    side(7,A,A,true)
    side(8,B,A)
    side(9,B)
    bat.quad(cap,corners[0],C,B,B,uv)
    bat.quad(cap,corners[6],B,C,C,uv)
    if(detail){
      for(const x of [11.297,32.671,49.12]){
        s.box(0x8c5841,x,base+peak+.166,-7.291,.669,.974,.616)
        s.box(0x736356,x,base+peak+.668,-7.291,.844,.107,.812)
      }
    }
  }else{
    const A=ridge(10.429,-11.255),B=ridge(32.418,-14.549),C=ridge(33.127,-30.104)
    capRidge([A,B,C])
    side(0,A)
    side(1,A)
    side(2,B,A)
    side(3,C,B)
    side(4,C)
    side(5,B,C)
    side(6,A,B)
    side(7,A)
  }
}
