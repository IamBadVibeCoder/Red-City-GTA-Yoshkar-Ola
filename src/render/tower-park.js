
import {venueWall,flank,steps} from './venue-parts.js'
import {side,face} from './academic-base.js'
import {firstBar,pullUpHeight,barPost} from '../geo/pull-ups.js'
import {park,stage,stageSteps,stageStairs,deck,squareLamps,towerSeats,athletics,slides,swings,roundBench} from '../geo/water-tower.js'

const iron=0x32383b,steel=0x9ca5a5,slate=0x45464c,scarlet=0xc73342,claret=0x9f3439
const silver=0xd4d8d0,oak=0x985938,teak=0x7d4a39,honey=0xb88153

const Tau=Math.PI*2

function walls(g,b,detail,w){
  const n=b.p.length/2
  for(let i=0;i<n;++i){
    const f=side(g,b,detail,b.p,i),u=f.len*.5
    face(f,0xb46745,u,.99,.003,f.len+.015,2.047,0,.643)
    for(let j=0;j<4;j++)face(f,0xdfd7bf,u,3.555+j*3.071,.003,f.len+.014,3.078,0,j?.965:.909)
    face(f,0xe4ddca,u,18.053,.267,f.len+.112,7.23,0,.898)
    if(i===2||i===11){
      f.box(0x756b61,u,14.119,.135,.923,.189,.364)
      f.rect(0x423e38,u,13.418,.035,.843,1.187)
      f.rect(0x3a3432,u,13.418,.048,.646,.971)
      f.rect(0x998f7f,u,13.418,.054,.041,1.089)
      f.rect(0x998f7f,u,13.599,.054,.765,.044)
    }
    if(i%4===0){
      f.rect(0x433830,u,21.164,.314,.813,.621)
      f.rect(0x897d74,u,21.164,.321,.079,.591)
    }
  }
  w.cylinder(0x9c5e40,0,1.959,0,3.434,.262,3.42,n)
  for(let i=0;i<4;i++)w.cylinder(i%2?0xa9a697:0xbdb6a4,0,14.193+i*.112,0,
    3.393+i*.089,.122,3.43+i*.089,n)
  for(const y of [16.33,20.56,21.616])w.cylinder(iron,0,y,0,3.701,.077,3.681,n)
  w.cylinder(0x686059,0,21.684,0,4.173,.254,4.144,14)
  w.cylinder(0x707472,0,21.936,0,4.148,1.286,.133,14)
  if(detail){
    for(let j=0;j<14;j++){
      const a=j*Tau/14
      w.box(iron,3.767*Math.cos(a),21.547,3.767*Math.sin(a),.143,.271,.131)
    }
    w.ring(0x533428,0,1.128,3.367,.162,.003,8)
    w.ring(0x26221b,0,1.124,3.379,.092,0,8)
  }
}
function concert(g,b,detail){
  const w=venueWall(g,b,detail,stage),{half:h,height:y,depth:d}=deck
  w.box(0x675044,0,y*.5-.024,d*.5,h*2,y+.034,d)
  w.box(0x866952,0,y-.021,d*.5,h*2+.039,.062,d+.036)
  w.box(honey,0,3.377,-.071,h*2,6.671,.226)
  w.box(0x554236,0,3.142,-.18,h*2,6.129,.097)
  w.box(honey,0,6.388,.117,10.196,1.047,.661)
  w.box(0x615855,0,5.75,.338,10.171,.255,.447)
  w.box(slate,0,6.799,1.935,10.591,.371,4.739)
  w.box(honey,0,6.745,4.31,10.673,.496,.114)
  for(const k of [-1,1]){
    w.box(honey,k*4.55,3.306,.118,.854,5.817,.467)
    w.box(0x5d452f,k*4.264,3.397,.417,.108,5.223,.092)
    for(const z of [3.651,3.866])w.box(steel,k*4.785,3.811,z,.082,5.776,.084)
    for(let i=0;i<8;i++){
      const x=k*4.785,l=1+i*.674
      if(detail)w.bar(steel,[x,l,3.657],[x,l+.674,3.857],.042,4)
      w.box(silver,x,l,3.749,.118,.076,.277)
    }
  }
  if(detail){
    for(let j=0;j<48;j++){
      const x=(j-23.5)*.198
      w.rect(0x96673f,x,3.334,.048,.023,4.811)
      w.rect(0xae764b,x,6.398,.453,.022,.842)
      w.rect(0x594138,x,.459,d+.015,.021,.9)
    }
    for(let j=0;j<17;j++){
      const z=(j+.5)*d/17
      w.box(0x674936,0,y+.012,z,h*2,.011,.017)
    }
    for(let j=0;j<3;j++){
      const corner=i=>[-4.422+.337*i,6.509-.74*Math.sin(i*Math.PI/26),1.01+j*1.27]
      for(let i=0;i<26;i++){
        const [x,t,z]=corner(i)
        w.bar(iron,corner(i),corner(i+1),.012,4)
        if(i%2)w.cylinder(0xffda8b,x,t-.121,z,.055,.091,.039,5)
      }
    }
  }
  steps(venueWall(g,b,detail,stageSteps),0,stageStairs,true,0x806454)
}
function bar(w,x,d,h,shade=scarlet){
  w.cylinder(0x3f3c4a,x,0,d,.063,h+.13,.066,6)
  w.cylinder(shade,x,h-.056,d,.087,.113,.087,6)
  w.cylinder(iron,x,h+.126,d,.071,.037,.063,6)
}
function fitness(g,b,detail){
  const f=venueWall(g,b,detail,firstBar)
  for(const k of [-1,1])bar(f,k*barPost,0,pullUpHeight)
  f.bar(scarlet,[-barPost,pullUpHeight,0],[barPost,pullUpHeight,0],.019,detail?9:5)
  const w=venueWall(g,b,detail,athletics)
  for(const k of [-1,1]){
    const x=k*1.671
    for(const d of [1.521,2.478,4.751])bar(w,x,d,2.24)
    w.bar(scarlet,[x,2.244,1.521],[x,2.244,4.751],.034,5)
    for(let i=0;i<6;i++)w.bar(claret,[x,.336+i*.316,1.521],[x,.336+i*.316,2.478],.023,4)
    for(const d of [6.427,9.224])bar(w,.778*k,d,1.12)
    w.bar(scarlet,[.778*k,1.12,6.427],[.778*k,1.12,9.224],.038,5)
  }
  for(const d of [1.521,2.478,4.751])w.bar(scarlet,[-1.671,2.237,d],[1.671,2.237,d],.037,5)
  for(let i=-4;i<=4;i++)w.bar(scarlet,[i*.333,2.237,2.478],[i*.333,2.237,4.751],.028,4)
  for(const z of [-8.545,-5.916]){
    for(const u of [-1.238,1.221]){
      w.box(iron,u,.234,z,.135,.462,.621)
      if(u>0){
        w.box(iron,u,.67,z,.159,.573,.082)
        w.box(scarlet,u,.897,z,.118,.118,.616)
      }
    }
    w.box(iron,0,.447,z,2.877,.086,.649)
    if(detail)for(let i=0;i<16;i++)w.box(0x98574e,(i-7.5)*.178,.507,z,.151,.044,.588)
  }
}

function children(g,b,detail){
  for(const post of slides){
    const w=venueWall(g,b,detail,post)
    for(const k of [-1,1]){
      for(const u of [-1.535,-.434])w.box(teak,u,1.342,k*.491,.088,2.736,.081)
      w.bar(silver,[-.965,2.969,0],[-.965,2.534,k*.689],.126,6)
      w.box(0xd0bfae,-.979,1.522,k*.456,1.064,.639,.081)
      w.box(steel,-1.827,.661,k*.413,.113,1.346,.098)
      w.bar(steel,[-.414,1.311,.389*k],[1.771,.239,.39*k],.072,4)
    }
    w.box(0xd4bdab,-.995,1.192,0,1.189,.137,1.024)
    w.box(0x844c47,-.988,2.763,0,.964,.146,.871)
    for(let i=0;i<4;i++)w.box(0x835b44,-1.839,.224+i*.291,0,.264,.063,.732)
    w.batch.quad(silver,w.point(-.423,1.24,-.391),w.point(-.423,1.24,.391),
      w.point(1.772,.172,.391),w.point(1.772,.172,-.391))
    w.box(silver,1.988,.143,0,.472,.07,.87)
  }
  const f=venueWall(g,b,detail,swings)
  for(const k of [-1,1]){
    for(const j of [-1,1])f.bar(teak,[k*2.029,0,j*.916],[k*2.029,2.485,0],.062,6)
    f.box(iron,k*.938,.486,0,.539,.095,.346)
    for(const a of [-1,1])f.bar(steel,[k*.938+.252*a,.506,0],[k*.938+.252*a,2.495,0],.016,4)
  }
  f.bar(0x493a38,[-2.19,2.5,0],[2.19,2.5,0],.075,7)
}

function social(g,b,detail,w){
  const r=venueWall(g,b,detail,roundBench)
  const n=detail?96:24
  for(let i=0;i<n;i++){
    const a=Tau*i/n,u=.981*Math.PI/n,t=detail?.909:.993
    const p=(angle,rad,y)=>r.point(Math.cos(angle)*rad,y,Math.sin(angle)*rad)
    const l=a-u*t,h=a+u*t
    r.batch.quad(oak,p(l,2.019,.476),p(l,2.647,.476),p(h,2.647,.476),p(h,2.019,.476))
    r.batch.quad(teak,p(l,2.647,.37),p(h,2.647,.37),p(h,2.647,.476),p(l,2.647,.476))
    r.batch.quad(teak,p(l,2.019,.37),p(h,2.019,.37),p(h,2.019,.476),p(l,2.019,.476))
    if(i%(n/8)===0)flank(r,2.331*Math.cos(a),2.331*Math.sin(a),a)
      .box(iron,0,.18,0,.517,.396,.181)
  }
  for(const [u,z,yaw] of towerSeats){
    const f=flank(w,u,z,yaw)
    f.cylinder(iron,1.48,0,0,.242,.111,.245,6)
    f.cylinder(oak,1.48,.087,0,.238,.574,.248,8)
    f.cylinder(slate,1.48,.661,0,.274,.059,.269,8)
    f.cylinder(0x181918,1.48,.718,0,.164,.012,.163,7)
    if(detail)for(const d of [-.235,.235])f.box(iron,1.481,.397,d,.068,.625,.034)
  }
  for(const [u,d] of squareLamps){
    w.cylinder(steel,u,.007,d,.088,5.082,.054,5)
    w.cylinder(iron,u,5.06,d,.056,.117,.274,6)
    w.cylinder(0xffe6bc,u,5.171,d,.255,.146,.276,6)
    w.cylinder(slate,u,5.324,d,.339,.133,.119,6)
  }
}

function playgrounds(g){
  const ring=(x,z,a,d,n=28)=>Array.from({length:n},(_,i)=>[x+a*Math.cos(i*Tau/n),z+d*Math.sin(i*Tau/n)])
  const flat=path=>path.flatMap(([u,d])=>{const p=park.at(u,d);return [p.x,p.z]})
  function pitch(points,c,h=-.017,material='court',holes=[]){
    g.use(material).horizontal(c,{p:flat(points),holes:holes.map(flat)},h,3.019)
  }
  pitch(ring(13.71,.737,22.641,15.791),0xd6d8d1,-.027,'paving')
  pitch([[-1.854,10.867],[12.835,5.057],[24.482,.24],[34.793,-3.819],[35.391,2.1],
    [33.307,8.061],[27.71,12.835],[19.171,15.723],[9.248,16.368],[3.933,14.715]],0x899f9b,-.016)
  pitch(ring(12.41,10.914,4.923,4.315),0xbe7469,-.014)
  pitch(ring(24.603,5.398,4.323,3.527),0xb67767,-.013)
  pitch(ring(24.55,11.488,6.419,4.903),0xe5e4d7,-.012,'paving',[ring(24.55,11.488,1.839,1.839,17)])
  pitch(ring(-6.145,25.79,8.063,6.517),0xd4cab8,-.018,'paving')
  pitch([[-34.102,18.818],[-35.41,12.441],[-33.11,1.718],[-30.823,-5.921],[-26.579,-10.711],
    [-21.406,-14.969],[-14.44,-17.993],[-15.392,-8.196],[-17.649,-.967],[-20.142,6.737],
    [-24.417,11.328],[-29.118,16.448]],0x896461,-.017)
  pitch([[54.33,26.83],[54.657,22.428],[60.091,16.568],[74.737,16.379],[74.366,27.522]],0xd9c7a6,-.024,'paving')
}

export function towerScene(g,b,detail){
  const w=venueWall(g,b,detail,park)
  playgrounds(g)
  walls(g,b,detail,w)
  concert(g,b,detail)
  fitness(g,b,detail)
  children(g,b,detail)
  social(g,b,detail,w)
}
