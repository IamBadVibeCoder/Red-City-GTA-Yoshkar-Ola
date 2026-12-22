import {Wall,stone,ivory,dark,gold,green,turn,spire,radial,lathe,oval} from './masonry.js'
import {gate,portals} from '../geo/clock.js'

const brick=0xd1643d,reveal=0xaf4b31,deep=0x692522,glaze=0x2d3440
const stoneBase=0xc9bab1,alloy=0x392f2a,black=0x252326,halfPi=Math.PI/2

// Draw a real tunnel and the two spandrels above it. The side walls are
// independent solids so the aisle and its ceiling stay open from either end.
export function vault(w,u,r,sill,d,half,top,color,inside,n=14,rise=r){
  const p=(j,v,y)=>w.point(u+r*Math.cos(Math.PI*j/n),y??sill+rise*Math.sin(Math.PI*j/n),d+v)
  for(let i=0;i<n;i++){
    w.batch.quad(inside,p(i,half),p(i,-half),p(i+1,-half),p(i+1,half))
    for(const v of [half,-half]){
      w.batch.quad(color,p(i,v),p(i+1,v),p(i+1,v,top),p(i,v,top),undefined,.74)
    }
  }
}

function pier(w,l,r,rear,front,top){
  const u=(l+r)/2,d=(rear+front)/2
  w.box(brick,u,(top+1.22)/2,d,r-l,top-1.22,front-rear)
  // Two courses of slightly projecting, broad granite blocks at pavement level.
  w.box(0x958882,u,.543,d,r-l+.042,1.228,front-rear+.049)
  for(const [color,y,h] of [[stoneBase,.326,.661],[0xd5c7bc,.95,.563]])
    w.box(color,u,y,d,r-l+.058,h,front-rear+.064)
  w.box(0xb49b87,u,1.24,d,r-l+.081,.062,front-rear+.071)
  const n=Math.ceil((r-l)/1.874)
  for(const k of [-1,1])for(let i=1;i<n;i++){
    const x=l+(r-l)*i/n
    w.rect(0x92867e,x,.331,d+k*((front-rear)*.5+.039),.012,.636)
    w.rect(0x9d8b7b,x-.41,.95,d+k*((front-rear)*.5+.039),.012,.568)
  }
}
function portal(w,p,top,main){
  const {u,r,sill,d,half}=p
  vault(w,u,r,sill,d,half,top,brick,0x732f24,main?18:11)
  const scale=main?1:.76
  for(const k of [-1,1]){
    for(let i=0;i<3;i++){
      const radius=r+i*.141*scale,D=d+k*(half+.132-i*.046)
      w.ring([deep,reveal,0xae492e][i],u,sill,D,radius+.144*scale,radius,main?18:11,0,Math.PI)
      for(const q of [-1,1])w.rect(i?reveal:deep,u+q*(radius+.071*scale),(sill+1.253)/2,D,
        scale*.148,sill-1.25)
    }
    const D=d+k*(half+.09)
    if(main)for(let j=0;j<21;j++){
      const a=(j+.5)*Math.PI/21
      w.ring(j%2?0xa74329:0xb44832,u,sill,D,r+.632,r+.273,2,a-.073,a+.073)
    }
  }
  for(const k of [-1,1]){
    const x=u+(r-.012)*k
    // Darken the recess, with a brighter band toward the thresholds.
    const bottom=1.27
    for(const q of [-1,1]){
      const near=d+q*(half-.19),far=d
      if(main&&k===1&&q===1)continue // the real exhibition door and plate face into this side
      w.batch.quad(reveal,w.point(x,bottom,far),w.point(x,sill,far),w.point(x,sill,near),
        w.point(x,bottom,near),undefined,.36)
    }
  }
}

function nook(w,x,y,d,width,height){
  w.arch(deep,x,y,d,width,height)
  w.arch(reveal,x,y+.046,d+.012,width*.778,height-.177)
  w.arch(0x2a2425,x,y+.096,d+.021,width*.617,height-.263)
  w.rect(alloy,x,y+height*.51,d+.034,.027,height*.74)
  w.rect(alloy,x,y+height*.52,d+.038,width*.578,.032)
  w.box(reveal,x,y,d+.02,width+.119,.068,.14)
}

// Keel-shaped brick gables above the main cornice. A second, inset outline
// follows the first one instead of drawing a flat half-circle on the wall.
function keel(w,x,y,d,width,h,center=false){
  const R=width*.5
  const p=[[-1,0],[-1,.375],[-.936,.51],[-.7,.64],[-.28,.762],[0,1],[.28,.762],[.7,.64],[.936,.51],[1,.375],[1,0]]
  const vertex=(i,k,z)=>w.point(x+p[i][0]*R*k,y+p[i][1]*h*k,d+z)
  w.rect(brick,x,y+h*.152,d+.096,width*.789,h*.311)
  for(let i=0;i<10;i++){
    const a=vertex(i,1,0),b=vertex(i+1,1,0)
    w.batch.quad(brick,a,vertex(i,1,-.324),vertex(i+1,1,-.324),b)
    w.batch.quad(0xd5b98d,a,b,vertex(i+1,.939,.036),vertex(i,.939,.036))
    w.batch.quad(dark,vertex(i,.939,.033),vertex(i+1,.939,.033),vertex(i+1,.83,.079),vertex(i,.83,.079))
    w.batch.quad(brick,vertex(i,.832,.079),vertex(i+1,.832,.079),vertex(i+1,.78,.111),vertex(i,.78,.111))
    if(i&&i<9)w.batch.quad(center?0xb54a2b:0xc46341,vertex(i,.78,.111),vertex(i+1,.78,.111),vertex(i+1,0,.112),vertex(i,0,.112))
  }
  w.box(stone,x,y+h+.036,d-.08,.283,.116,.425)
  w.cylinder(ivory,x,y+h+.069,d-.07,.181,.274,.021,4)
  if(center){
    w.arch(stone,x,y+.057,d+.125,width*.746,h*.7)
    w.arch(reveal,x,y+.428,d+.138,width*.534,h*.557)
    w.arch(deep,x,y+.629,d+.154,width*.398,h*.452)
    w.arch(0x2b1615,x,y+.682,d+.18,width*.291,h*.386)
    w.rect(stone,x,y+.256,d+.2,width*.715,.385)
  }else w.rect(stone,x,y+.24,d+.13,width*.68,.48)
}

function apron(w,width,main){
  const half=width*.5
  w.box(ivory,0,15.51,.068,width+.235,.192,.45)
  w.box(0xb18a66,0,15.346,.058,width+.073,.152,.358)
  w.box(stone,0,15.604,.073,width+.258,.087,.518)
  const n=Math.round(width/.473)
  for(let i=0;i<n;i++){
    const u=width*((i+.5)/n-.5)
    w.batch.quad(stone,w.point(u-.169,15.267,.183),w.point(u+.169,15.267,.183),
      w.point(u+.036,14.864,.092),w.point(u-.036,14.864,.092))
  }
  w.box(stone,0,12.129,.047,width+.139,.199,.259)
  w.box(0x80362c,0,12.243,.017,width,.053,.217)
  const mid=-1.31*main
  for(const side of [-1,1]){
    const room=half-.568-side*mid-1.919
    for(let i=0;i<3;i++){
      const x=mid+side*(1.919+(i+.5)*room/3)
      keel(w,x,15.614,.121,room/3,2.733)
      if(i!==1){
        w.arch(deep,x,12.253,.034,.961,2.098)
        w.arch(glaze,x,12.29,.061,.705,1.781)
        w.rect(0x514f4c,x,13.512,.086,.713,.049)
      }
    }
    const x=mid+side*1.14
    w.arch(deep,x,12.286,.034,.448,1.67)
    w.arch(glaze,x,12.316,.064,.31,1.438)
  }
  w.arch(dark,mid,12.252,.06,1.649,2.612)
  w.arch(glaze,mid,12.271,.088,1.236,2.44)
  w.rect(0x1e1f1f,mid,13.43,.107,.079,2.388)
  w.rect(0x1e1f1f,mid,13.653,.108,1.23,.091)
  keel(w,mid,15.498,.266,3.874,3.998,true)
}

function battlements(w,u,d,len,n){
  const step=len/n
  w.box(reveal,u,10.556,d,len+.028,.123,.325)
  for(let i=0;i<n;i++){
    const c=u+step*(i-(n-1)/2)
    w.box(brick,c,11.081,d,step*.677,1.014,.361)
    w.arch(0x5e2e25,c,10.731,d+.196,.117,.436)
    w.box(dark,c,11.557,d,step*.719,.159,.416)
    for(const s of [-1,1]){
      const a=c+s*step*.364
      w.batch.quad(brick,w.point(c,11.579,d+.205),w.point(a,11.866,d+.205),
        w.point(a,11.556,d+.205),w.point(c,11.488,d+.205))
      w.batch.quad(brick,w.point(c,11.579,d-.205),w.point(a,11.866,d-.205),
        w.point(a,11.866,d+.205),w.point(c,11.579,d+.205))
    }
  }
}
function annex(f,s){
  const p=s===1?portals[2]:portals[0],{u,half,d,r}=p
  const l=s===1?10.768:-13.71,right=s===1?17.678:-8.145
  const mid=(l+right)/2,w=right-l
  pier(f,l,u-r,d-half,d+half,10.617)
  pier(f,u+r,right,d-half,d+half,10.617)
  portal(f,p,10.617,false)
  for(const k of [-1,1]){
    const [x,,z]=f.point(mid,0,d+half*k)
    const w1=new Wall(f.batch,x,z,f.angle+(k>0?0:Math.PI))
    w1.box(stone,0,6.607,.084,w+.049,.114,.211)
    for(const q of [-1,0,1]){
      w1.arch(stone,q*1.293,6.662,.017,.399,1.108)
      w1.arch(0x692722,q*1.293,6.659,.036,.275,.986)
    }
    battlements(w1,0,-.157,w,5)
  }
  const [x,,z]=f.point(s>0?right:l,0,d)
  const side=new Wall(f.batch,x,z,f.angle-s*halfPi)
  side.arch(deep,0,1.279,.01,3.274,3.935)
  side.arch(0xb5492a,0,1.279,.024,3.139,3.837)
  side.arch(reveal,0,1.279,.033,2.948,3.739)
  side.arch(brick,0,1.279,.045,2.791,3.621)
  side.box(stone,0,6.607,.075,half*2,.129,.229)
  for(const q of [-2.26,-.753,.753,2.26]){
    side.arch(ivory,q,6.653,.008,.412,1.189)
    side.arch(0x582822,q,6.649,.029,.264,1.021)
  }
  battlements(side,0,-.169,half*2,7)
}

function lower(b){
  const {x,z,angle}=gate,w=new Wall(b,x,z,angle)
  const p=portals[1]
  pier(w,-8.136,-p.r,-p.half,p.half,15.494)
  pier(w,p.r,10.78,-p.half,p.half,15.494)
  portal(w,p,15.494,true)
  const center=1.322
  for(const s of [1,-1]){
    annex(w,s)
    roofDeck(w,s)
    const [x,,z]=w.point(center,0,p.half*s)
    const f=new Wall(b,x,z,w.angle+(s<0?Math.PI:0))
    apron(f,18.916,s)
    for(const t of [-1,1]){
      const u=t*6.04-center*s
      for(const y of [1.476,6.169])nook(f,u,y,.053,.428,1.542)
      const j=t*8.784
      for(let i=0;i<9;i++)f.rect(0xb2472d,j,2.377+1.124*i,.021,1.258,.043)
    }
    const [a,,c]=w.point(s===1?10.78:-8.136,0,0)
    const side=new Wall(b,a,c,angle-s*halfPi)
    apron(side,2*p.half,false)
    for(const t of [-1,1]){
      for(const y of [1.461,6.957])nook(side,t*6.836,y,.043,.92,2.097)
      const u=center+s*9.091
      w.box(brick,u,16.368,t*8.63,.88,1.664,.971)
      w.box(stone,u,17.177,t*8.63,.996,.449,1.059)
      w.cylinder(green,u,17.392,t*8.63,.681,1.8,.019,4)
      w.cylinder(alloy,u,19.042,t*8.63,.023,.541,.01,5)
    }
  }
  w.box(0x97411f,center,16.129,0,18.848,1.325,17.697)
  w.box(brick,center,17.226,0,15.262,2.342,15.24)
  w.box(stone,center,18.257,0,15.393,.247,15.363)
}

function top(b,faces){
  const x=782.8,z=22.36,a=gate.angle,rot=a+Math.PI/8
  b.box(brick,x,22,z,11.75,8.65,11.75,a)
  b.box(stone,x,19.24,z,12.28,.32,12.28,a)
  b.box(0x8e361e,x,19.543,z,12.16,.155,12.16,a)
  radial(b,x,z,5.91,4,a,w=>{
    w.ring(dark,0,22.58,.032,2.276,0,28)
    w.ring(stone,0,22.58,.067,2.112,0,28)
    w.ring(0x977342,0,22.58,.088,1.931,0,28)
    w.ring(gold,0,22.58,.12,1.833,0,28)
    faces.push([w,0,22.58,.154,1.765])
    for(const k of [-1,1]){
      w.box(stone,2.16*k,21.909,.1,.152,4.818,.24)
      w.box(stone,3.646*k,23.911,.074,2.948,.53,.189)
      for(let j=0;j<6;j++)w.rect(reveal,k*(2.472+j*.419),23.912,.181,.209,.311)
      w.bar(stone,[2.16*k,23.867,.109],[0,25.739,.207],.127,4)
    }
    for(let i=-5;i<=5;i++){
      const u=i*.937
      w.box(0x733727,u,26.328,.017,.602,.551,.242)
      w.batch.quad(reveal,w.point(u-.301,26.594,.141),w.point(u+.301,26.594,.141),w.point(u,26.809,.141),w.point(u,26.809,.141))
    }
    const u=-5.67
    w.cylinder(stone,u,20.118,0,.122,.831,.649)
    w.cylinder(brick,u,20.856,0,.546,4.759,.546)
    for(const y of [20.87,25.497,25.926])w.cylinder(stone,u,y,0,.629,.265)
    w.cylinder(green,u,26.182,0,.734,2.655,0)
    w.cylinder(alloy,u,28.601,0,.024,1.297,.004)
  })
  b.cylinder(reveal,x,26.115,z,4.79,4.767,4.79,8,rot)
  b.cylinder(stone,x,30.4,z,4.879,.393,5.061,8,rot)
  b.cylinder(brick,x,30.791,z,4.51,6.24,4.51,8,rot)
  b.cylinder(stone,x,31.54,z,4.58,.15,4.63,8,rot)
  radial(b,x,z,4.457,8,a,w=>{
    for(const u of [-1.189,0,1.189]){
      w.arch(stone,u,27.008,.026,1.166,2.892)
      w.arch(0x472b26,u,27.15,.055,.792,2.467)
      w.arch(0x692b21,u,27.23,.084,.486,2.248)
    }
    w.rect(brick,0,34.38,-.261,3.477,5.134)
    w.arch(stone,0,31.824,-.221,3.177,4.829)
    w.arch(reveal,0,31.981,-.168,2.731,4.341)
    w.arch(dark,0,32.126,-.142,1.612,3.799)
    w.arch(glaze,0,32.294,-.082,1.382,3.428)
    for(const h of [33.608,35.059])w.rect(black,0,h,-.044,1.428,.084)
    w.rect(0x944326,0,32.211,-.074,1.255,.148)
    for(const k of [-1,1])w.bar(stone,[0,37.587,-.267],[1.33*k,35.746,-.234],.119,4)
    w.arch(stone,0,38.573,-.891,.78,1.382)
    w.arch(black,0,38.661,-.877,.436,.968)
  })
  spire(b,x,37,z,4.76,16.21,rot,8)
  b.cylinder(gold,x,53.617,z,.159,.581,.026,7)
  b.box(gold,x,54.127,z,.636,.321,.118,a)
}

function light(b,p){
  const w=new Wall(b,p.x,p.z,p.angle),iron=0x393435
  lathe(w,iron,0,0,0,[[-.033,.172],[.264,.178],[.294,.126],[.456,.121],[.48,.088],[3.79,.059],
    [3.87,.091],[4.036,.058],[4.815,.053],[5.075,.006]],7)
  for(let j=0;j<3;j++){
    const f=new Wall(b,p.x,p.z,p.angle+j*turn/3)
    const swing=[[0,4.65,.03],[.348,4.851,0],[.674,4.879,0],[.875,4.725,0],[.917,4.536,0]]
    for(let i=1;i<swing.length;i++)f.bar(iron,swing[i-1],swing[i],.031,4)
    f.bar(iron,[0,4.059,0],[.546,4.768,0],.024,4)
    f.cylinder(iron,.917,4.511,0,.163,.077,.068,7)
    oval(f,0xffdb9e,.917,4.346,0,.169,.185,.169,6)
  }
}

export function bells(batch,world,group,clocks){
  lower(batch)
  const faces=[]
  top(batch,faces)
  for(const p of world.sites.towerLamps||[])light(batch,p)
  return clocks(faces,true)
}

export function gateApron(g){
  const w=new Wall(g.use('paving'),gate.x,gate.z,gate.angle)
  const pad=(u,d,width,length,y,tint)=>{
    const l=u-width/2,r=u+width/2,a=d-length/2,b=d+length/2,k=.253
    w.batch.quad(tint,w.point(l,y,a),w.point(l,y,b),w.point(r,y,b),w.point(r,y,a),
      [l*k,a*k,l*k,b*k,r*k,b*k,r*k,a*k])
  }
  pad(1.54,8.287,39.51,44.383,-.007,0xefdccd)
  for(const u of [-16.31,-8.089,-4.59,4.59,10.69,18.397]){
    pad(u,8.287,.496,44.383,-.002,0xb86f50)
    pad(u+.41,8.287,.162,44.383,-.002,0xb86f50)
  }
  for(const d of [-11.891,10.814,18.83,27.084]){
    pad(1.54,d,39.51,.521,.003,0xb86f50)
    pad(1.54,d+.366,39.51,.123,.003,0xc58065)
  }
}

// Both side wings have a playable observation deck. Leave the openings
// between brick merlons visible behind the metal fall protection.
function roofDeck(w,side){
  const p=portals[side<0?0:2]
  const lo=side<0?-13.71:10.768,hi=side<0?-8.145:17.678,wall=side<0?hi:lo
  const back=p.d-p.half,front=p.d+p.half,metal=0x342c28
  w.box(0x877466,(lo+hi)/2,10.622,p.d,hi-lo-.12,.088,p.half*2-.122)
  const rows=Math.floor(p.half*4),columns=12
  for(let i=1;i<columns;i++)w.box(0x60534b,lo+i*(hi-lo)/columns,10.667,p.d,.012,.005,front-back-.1)
  for(let i=1;i<rows;i++)w.box(0x60534b,(lo+hi)*.5,10.667,back+i*(front-back)/rows,hi-lo-.1,.005,.012)
  const railing=(a,b,c,d)=>{
    const count=Math.floor(Math.hypot(a-c,b-d)/.482)
    for(const y of [10.81,11.22,11.798])w.bar(metal,[a,y,b],[c,y,d],.022,5)
    for(let i=0;i<=count;i++){
      const t=i/count
      w.cylinder(metal,a+(c-a)*t,10.667,b+(d-b)*t,.016,1.132,.016,5)
    }
  }
  const end=side<0?lo+.411:hi-.411
  railing(end,back+.49,end,front-.49)
  for(const z of [back+.49,front-.49])railing(wall+side*.044,z,end,z)
  w.box(0x5d3427,wall+.076*side,11.836,p.d,.168,2.36,1.528)
  w.box(0xbb9165,wall+.18*side,11.812,p.d,.061,2.293,1.283)
  w.box(0x516473,wall+.215*side,12.129,p.d,.041,1.412,1.08)
  w.box(0x795434,wall+.243*side,12.107,p.d,.037,.061,1.16)
  w.box(0xf3ddd1,wall+.272*side,11.79,p.d+.519*side,.059,.433,.048)
}
