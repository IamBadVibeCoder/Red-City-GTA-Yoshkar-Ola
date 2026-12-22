import {cascadeRims,cascadeLevel} from './fountains.js'
import {Wall,lathe,oval,tube} from './masonry.js'
import {caption} from './venue-parts.js'
import {boulevard as f,writer,cascade,roundBasin,strips,bedIds} from '../geo/chavayn.js'

const iron=0x282e2e,grey=0x8e8477,concrete=0xdbd1be,rose=0xad7763,pink=0xb5604c
const bronze=0x545e58,coat=0x363e3a,slate=0x2d3536,patina=0x807756
const cap=0xb08777
const make=(g,p,angle=f.angle)=>new Wall(g.use('venue'),p.x,p.z,angle)

// Static sculpture in the posture of the memorial at the centre of the
// boulevard. Plinth and paving are independent of the bronze casting.
function poet(g,detail){
  const w=make(g,writer,writer.angle)
  Object.assign(w,{g,detail})
  for(const k of [-1,0,1])w.box(k?0xa86b5d:0xaa6958,1.596*k,.069,0,1.588,.158,3.892)
  w.box(0x743c34,0,.187,0,1.811,.098,1.815)
  w.box(0x9b5545,0,1.178,0,1.781,1.901,1.789)
  w.box(0x75463b,0,2.095,0,1.791,.076,1.802)
  w.box(coat,0,2.153,0,1.548,.062,1.562)
  w.box(bronze,0,2.259,0,1.489,.154,1.494)
  if(detail){
    for(const k of [-1,1])w.rect(0xe4be9e,0,.541+k*.094,.896,1.779,.019)
    for(let i=-5;i<=5;i++){
      const u=i*.147,r=.066
      for(const k of [-1,1])for(const a of [-1,1]){
        const v=w.point(u,.541+k*r,.897),z=w.point(u+a*r,.541,.897)
        w.batch.quad(0xd7b18b,v,z,w.point(u+a*(r-.031),.541,.898),w.point(u,.541+k*(r-.031),.898))
      }
    }
    caption(w,0,.541,.906,.62,.18,'1888–1937','#8d4737','#f2cea7')
    caption(w,0,1.486,.897,1.061,.165,'ЧАВАЙН','#814435','#c89f7c')
    caption(w,0,1.274,.897,1.254,.099,'Сергей Григорьевич','#814435','#c99679')
  }
  const n=detail?10:6
  const blob=(color,x,y,z,r,h,d)=>oval(w,color,x,y,z,r,h,d,n)
  const limb=(color,p,q,r,t)=>tube(w.batch,color,w.point(...p),w.point(...q),r,t,n)
  const plate=(c,...points)=>w.batch.quad(c,...points.map(a=>w.point(...a)))
  // Seat, draped coat, two differently planted shoes and trouser cuffs.
  lathe(w,slate,0,2.321,-.271,[[0,.547,.424],[.118,.529,.383],
    [.699,.427,.388],[.937,.461,.396],[1.028,.408,.35]],8)
  for(const k of [-1,1]){
    const x=k*.243,d=k>0?.571:.291,ankle=[x,2.461,d],knee=[x*1.184,3.214,.497]
    limb(coat,[x,3.279,-.273],knee,.216,.182)
    limb(bronze,knee,ankle,.167,.128)
    blob(bronze,...knee,.178,.182,.194)
    blob(slate,x,2.432,d+.059,.119,.124,.234)
    blob(coat,x,2.373,d+.084,.136,.047,.232)
    if(detail){
      limb(coat,[x,2.486,d],[x,2.615,d+.022],.154,.13)
      limb(patina,[x-.051,2.63,d+.114],[x-.048,3.17,.587],.015,.009)
      plate(0x45473c,[x-.159,3.014,.476],[x+.151,3.042,.493],
        [x+.126,2.968,.525],[x-.102,2.946,.497])
    }
  }
  lathe(w,bronze,0,3.217,-.241,[[0,.429,.354],[.28,.378,.285],[.572,.423,.318,.029],
    [.846,.464,.27,.03,-.034],[.972,.38,.246,.027,-.03],[1.063,.193,.154,.019]],n)
  lathe(w,coat,0,3.346,-.394,[[-.929,.474,.261],[-.273,.493,.259],
    [.325,.453,.242],[.662,.517,.268],[.881,.438,.223]],n)
  for(const k of [-1,1]){
    const elbow=[k*.512,3.656,k>0?-.221:-.076],hand=k>0?[.615,3.005,-.054]:[-.312,3.424,.353]
    limb(coat,[k*.424,4.118,-.255],elbow,.156,.121)
    limb(bronze,elbow,hand,.137,.099)
    blob(coat,...elbow,.129,.135,.143)
    blob(patina,...hand,.094,k>0?.166:.092,k>0?.09:.19)
    if(detail){
      const [x,y,z]=hand
      for(let j=0;j<4;j++)limb(bronze,[x+(j-1.6)*.034,y,z+.064],
        [x+(j-1.4)*.03,y-(k>0?.131:.108),z+(k>0?.057:.156)],.018,.015)
      plate(coat,[.051,3.708,.082],[k*.307,4.049,-.038],[k*.211,4.231,-.123],[.034,4.053,.086])
    }
  }
  // Fold over the right shoulder and turned head.
  plate(bronze,[-.65,3.817,-.408],[-.606,4.019,-.176],[-.436,4.273,-.194],[-.17,4.314,-.434])
  plate(coat,[-.648,3.814,-.407],[-.606,4.019,-.176],[-.221,4.201,-.047],[-.492,4.077,-.273])
  limb(bronze,[-.019,4.096,-.192],[.028,4.399,-.199],.13,.144)
  const [x,,z]=w.point(.023,0,-.224),h=new Wall(w.batch,x,z,w.angle+.368)
  lathe(h,0x53544a,0,4.522,0,[[-.207,.069,.073,0,.086],[-.154,.126,.112,0,.053],
    [-.049,.164,.177,0,.02],[.052,.168,.188],[.19,.139,.166],[.231,0]],n)
  oval(h,slate,0,4.657,-.066,.188,.161,.163,n)
  if(detail){
    oval(h,coat,0,4.721,.03,.165,.099,.149,n)
    oval(h,patina,0,4.526,.189,.031,.083,.047,7)
    for(const k of [-1,1]){
      oval(h,bronze,k*.16,4.504,.011,.035,.063,.043,6)
      h.bar(patina,[k*.02,4.592,.197],[k*.122,4.574,.143],.024,6)
      h.bar(slate,[k*.033,4.553,.188],[k*.11,4.545,.151],.013,5)
      w.bar(patina,[k*.205,4.203,-.062],[.032,3.726,.066],.021,5)
      w.bar(coat,[k*.248,3.381,.022],[k*.256,3.589,-.032],.039,6)
    }
    h.bar(slate,[-.053,4.445,.171],[.053,4.445,.171],.011,5)
    w.rect(patina,0,3.644,.075,.026,.356)
    for(const y of [3.523,3.669,3.815])w.ring(coat,0,y,.098,.024,0,6)
  }
}

function circular(g,detail){
  const w=make(g,roundBasin),r=roundBasin.r,n=detail?40:18
  // Shallow drained bowl and central distributor for the October scene.
  lathe(w,0x8b5647,0,0,0,[[-.02,r-.011],[.099,r],[.667,r-.017],[.702,r+.063],
    [.772,r+.045],[.773,r-.327],[.259,r-.342]],n)
  w.cylinder(0x94897c,0,.236,0,r-.34,.034,r-.341,n)
  lathe(w,cap,0,0,0,[[.651,r],[.687,r+.073],[.775,r+.074],[.785,r-.325]],n)
  w.cylinder(0xaa693f,0,.229,0,1.012,.745,1.079,18)
  w.cylinder(0x593e32,0,.973,0,1.09,.062,1.13,18)
  if(!detail)return
  let prev
  for(let i=0;i<=28;i++){
    const a=2*Math.PI*i/28,x=Math.cos(a),z=Math.sin(a)
    const p=(s,h)=>[x*s,h,z*s]
    w.bar(0xc69678,p(r+.007,.128),p(r,.631),.019,4)
    if(i%2===0)w.cylinder(iron,2.437*x,.323,2.437*z,.078,.199,.037,5)
    const current=p(2.437,.357)
    if(prev)w.bar(0x494549,prev,current,.044,5)
    prev=current
  }
  for(const [x,z] of [[0,0],[.317,0],[-.317,0],[0,.31],[0,-.31]])w.cylinder(iron,x,1.001,z,.066,.099,.037,6)
}

function longFountain(g,detail){
  const w=make(g,cascade,cascade.angle)
  const bounds=cascadeRims
  for(let i=0;i<4;i++){
    const h=cascadeLevel(i),l=bounds[i],r=bounds[i+1],x=.5*(l+r)
    w.box(0x8e695c,x,.5*h-.024,0,r-l,h+.047,5.761)
    w.box(grey,x,h+.013,0,r-l,.027,5.306)
    for(const k of [-1,1]){
      w.box(0x946752,x,h+.108,k*2.761,r-l,.418,.337)
      w.box(cap,x,h+.281,k*2.761,r-l+.068,.087,.397)
    }
    w.box(0x916451,l+.066,h+.096,0,.327,.33,5.402)
    if(!detail)continue
    for(let n=0;n<7;n++)w.box(0x996c55,l-.121,h*.472,(n-3)*.755,.074,h*.897,.739)
    w.box(cap,l+.014,h+.235,0,.423,.127,5.483)
    for(let n=0;n<3;n++)w.cylinder(iron,l+(r-l)*(n+.5)/3,h+.012,0,.098,.237,.056,6)
    w.box(0x474440,x,h+.068,0,r-l-.129,.126,.141)
    for(const k of [-1,1]){
      for(let j=0;j<5;j++)w.rect(0x815e52,l+(j+.53)*(r-l)/5,.461*h,k*2.891,(r-l)*.19,h*.835)
    }
  }
  w.box(0x9f7156,14.43,.314,0,.328,.315,5.472)
  w.cylinder(0x855140,-11.51,.754,0,2.193,.395,2.239,16)
  w.cylinder(cap,-11.51,1.144,0,2.267,.097,2.317,16)
  w.cylinder(iron,-11.51,1.202,0,.103,.119,.072,6)
}

function lamp(g,p,detail){
  const w=make(g,p)
  w.cylinder(iron,0,-.012,0,.105,4.204,.059,6)
  if(detail){
    w.cylinder(0x44413b,0,0,0,.162,.484,.133,6)
    w.cylinder(iron,0,.472,0,.129,.162,.074,6)
    w.cylinder(0x6a5941,0,4.169,0,.127,.225,.02,6)
  }
  for(const k of [-1,1]){
    const x=k*.465
    if(detail){
      w.bar(iron,[0,3.717,0],[.217*k,3.997,0],.025,4)
      w.bar(iron,[0,4.106,0],[x,4.106,0],.031,4)
      w.bar(iron,[x,4.106,0],[x,3.855,0],.022,4)
      w.cylinder(iron,x,3.884,0,.13,.087,.052,6)
    }else w.bar(iron,[0,4.138,0],[x,3.93,0],.038,4)
    lathe(w,0xf6e8cc,x,3.712,0,[[-.226,0],[-.082,.193],[.113,.181],[.218,.023]],detail?7:4)
  }
}
function urn(g,p,detail){
  const w=make(g,p)
  w.box(0x59473a,0,.33,0,.483,.669,.481)
  w.box(concrete,0,.326,0,.493,.566,.492)
  w.box(iron,0,.64,0,.503,.046,.503)
  if(detail)for(const k of [-1,1]){
    w.box(0xccc0a5,0,.659,k*.22,.536,.08,.063)
    w.box(concrete,k*.221,.659,0,.066,.092,.524)
  }
}

// A narrow concrete edging follows each OSM outline. The zig-zag path
// really crosses one of the larger beds and must stay open in the middle.
function garden(g,a,detail){
  const p=a.p,n=p.length
  g.use('lawn').horizontal(0xbfb65a,a,.044,2.053)
  const points=[]
  for(let i=0;i<n;i+=2){
    const j=(i+2)%n,x=p[i],z=p[i+1],u=p[j],v=p[j+1]
    const len=Math.hypot(u-x,v-z)
    const w=new Wall(g.use('venue'),.5*(x+u),.5*(z+v),Math.atan2(v-z,u-x))
    const dx=(u-x)/len,dz=(v-z)/len,sign=(a.z-z)*dx>(a.x-x)*dz?1:-1
    w.box(0xcebea7,0,.053,0,len+.035,.113,.113)
    if(!detail)continue
    for(let s=.38;s<len-.28;s+=.485)points.push([w,s-len*.5,sign*.282])
  }
  if(a.id===2294){
    for(let i=92906;i<=92912;i++){
      const s=g.world.segments[i]
      g.use('paving').strip(0xe4cbbb,s.a.x,s.a.z,s.b.x,s.b.z,1.52,.087+(i-92906)*.0005,2.715,.302)
    }
    return
  }
  if(!detail)return
  let j=0
  for(const [w,u,d] of points){
    const top=.267+.081*Math.sin(++j*6.79)
    const color=(j%36)<16?0xffbe29:j%36<26?0xffe6c1:0xd64731
    w.batch.quad(0x5d7129,w.point(u-.145,.031,d),w.point(u+.114,.031,d),w.point(u+.23,top,d),w.point(u-.24,top,d))
    w.batch.quad(0x728032,w.point(u,.04,d-.106),w.point(u,.04,d+.174),w.point(u,top,d+.239),w.point(u,top,d-.243))
    w.batch.quad(color,w.point(u-.17,top-.013,d),w.point(u,top+.033,d+.126),w.point(u+.171,top-.01,d),w.point(u,top+.029,d-.101))
    w.rect(color,u,top+.011,d,.169,.065)
  }
}

function paving(g,s){
  const paved=g.use('paving'),{l,r,v,width}=s
  const p=f.at(l,v),q=f.at(r,v)
  // Two walks with terracotta strips surrounding the flower beds.
  paved.strip(0xd99c84,p.x,p.z,q.x,q.z,width,-.004,2.89)
  for(const k of [-1,1]){
    const slide=k*6.233
    paved.strip(0xdfd5c3,p.x,p.z,q.x,q.z,4.717,-.001,2.93,0,slide)
    paved.strip(0xc5977b,p.x,p.z,q.x,q.z,.185,.002,2.94,0,slide+k*2.176)
  }
}
function cycle(g,s){
  const {a,b}=s,paving=g.use('paving')
  paving.strip(0xd29971,a.x,a.z,b.x,b.z,1.494,.009,2.56,.136)
  for(const k of [-1,1])paving.strip(0xe2c69f,a.x,a.z,b.x,b.z,.086,.011,2.56,.024,.671*k)
}

export function chavaynAlley(g,x,z,within,detail){
  const w=g.world,site=w.sites?.chavaynAlley
  if(!site||x<90||x>714||z< -327||z>119)return
  for(const s of strips)if(within(s.x,s.z))paving(g,s)
  for(const id of bedIds){
    const a=w.areas[id]
    if(a?.type==='grass'&&within(a.x,a.z))garden(g,a,detail)
  }
  for(const s of site.cycle)if(within((s.a.x+s.b.x)*.5,(s.a.z+s.b.z)*.5))cycle(g,s)
  for(const p of site.lights)if(within(p.x,p.z))lamp(g,p,detail)
  for(const p of site.bins)if(within(p.x,p.z))urn(g,p,detail)
  if(within(writer.x,writer.z))poet(g,detail)
  if(within(roundBasin.x,roundBasin.z))circular(g,detail)
  if(within(cascade.x,cascade.z))longFountain(g,detail)
}
