import {Wall,lathe,turn,tube} from './masonry.js'
import {random} from './mesh.js'
import {edge} from '../geo/blocks.js'

const iron=0x323d46,cream=0xeedbc0,red=0xb43c30,stone=0x938271
function face(batch,b,i) {
  const f=edge(b.p,i),p=f.point(f.length*.5)
  return new Wall(batch,p.x,p.z,f.angle)
}
function pave(w,u,y,d,width,depth,c=0xfff5e1,scale=5.841){
  const a=u-width/2,b=u+width/2
  w.batch.quad(c,w.point(a,y,d),w.point(a,y,d+depth),w.point(b,y,d+depth),w.point(b,y,d),
    [a/scale,d/scale,a/scale,(d+depth)/scale,b/scale,(d+depth)/scale,b/scale,d/scale])
}
function text(g,w,u,y,d,t,len,h,bg) {
  const [x,,z]=w.point(u,0,d)
  g.sign(t,x,y,z,-w.sin,w.cos,len,h,bg)
}

export function civicPaving(g,b,detail){
  const pavers=g.use('plaza')
  if(b.civic==='station'){
    const forecourt=face(pavers,b,13)
    if(!g.world.sites.stationRing)pave(forecourt,0,.009,-4.025,81.224,15.912)
    const back=face(g.use('paving'),b,3)
    pave(back,2,.027,-3.106,89.83,7.618,0xd4c9bd,4.27)
    pave(back,43.468,.028,-22.46,7.77,29.174,0xb7b8b8,4.27)
    pave(back,-44.271,.028,-20.71,7.593,30.083,0xc0beb8,4.27)
    if(detail){
      text(g,forecourt,0,3.876,1.099,'Йошкар-Ола',6.144,.578,'#7f3029')
      text(g,back,0,3.876,1.099,'Йошкар-Ола',6.144,.578,'#7f3029')
      text(g,back,3.633,2.088,.798,'1928   •   2018',.887,.371,'#684937')
      for(const k of [-1,1]){
        text(g,back,k*13.15,3.376,-2.681,'Выход в город',3.682,.413,'#294052')
        text(g,back,k*18.382,2.778,3.037,'Путь  1',2.018,.583,'#223849')
      }
      text(g,forecourt,-4.912,2.741,.781,'Прикассовый зал',1.104,.367,'#7a3d30')
    }
    return
  }
  if(b.civic==='hall'){
    const w=face(pavers,b,13)
    pave(w,0,.009,-1,16.682,30.18,0xeddfc9)
    pave(w,-15.571,.012,4.576,24.876,4.301,0xeddfc9)
    pave(w,-25.239,.011,4.41,6.389,24.816,0xeddfc9)
    pave(w,-7.715,.01,23.747,47.486,6.531,0xeddfc9)
    if(detail){
      text(g,w,0,7.548,3.453,'Администрация Медведевского района',10.571,.549,'#9a805d')
      const row=face(g.use('shrubs'),b,13)
      for(const sign of [-1,1]){
        for(let i=0;i<6;i++)shrub(row,sign*8.944,10.204+i*2.355,.887,.967,1729+i*sign)
        for(let i=0;i<3;i++)shrub(row,sign*13.956,11.159+i*3.043,1.235,1.244,2811+sign*i)
      }
    }
    return
  }
  const f=g.world.sites.fountain
  if(!f)return
  const w=new Wall(pavers,f.x,f.z,-Math.PI/2-.016)
  pave(w,0,.004,-34.041,18.792,47.442,0xf5dfcc)
  const ring={p:[]}
  for(let i=0;i<42;i++){
    const a=turn*i/42
    ring.p.push(f.x+10.933*Math.cos(a),f.z+10.933*Math.sin(a))
  }
  pavers.horizontal(0xf7decd,ring,.007,4.82)
  const access=new Wall(pavers,-5307.99,81.17,Math.atan2(61.9,6.9))
  pave(access,0,-.004,0,109.12,3.579,0xe8cdbf)
  if(detail){
    const row=new Wall(g.use('shrubs'),f.x,f.z,-Math.PI*.5-.016)
    for(const k of [-1,1]){
      for(let i=0;i<6;i++)shrub(row,10.48*k,-22.76+i*2.381,1.14,1.165,2937+k*i)
      for(let i=0;i<4;i++)shrub(row,11.67*k,1.147+i*1.919,.743,1.03,i+3311+k)
    }
    const c=face(pavers,b,9)
    text(g,c,0,3.311,2.617,'Центр культуры и досуга',6.043,.441,'#9b3429')
    text(g,c,5.412,2.071,1.28,'23',.624,.361,'#214678')
  }
}

function flowers(w,x,d,bottom,r,n,seed){
  const rnd=random(seed)
  const greens=[0x648047,0x626e3d,0x64784d,0x879648]
  const buds=[0xffd7c3,0xca6236,0xdf9139,0xb86038,0xc13e31,0xc66a4d,0xe4c967]
  for(let i=0;i<n;i++){
    const a=i*turn/n,R=r*(.33+.67*rnd())
    const u=x+Math.cos(a)*R,v=d+Math.sin(a)*R,y=bottom+.14+rnd()*.113
    for(let k=0;k<2;k++){
      const dx=k?.164:0,dz=k?0:.164
      w.batch.quad(greens[(i+k)%greens.length],w.point(u-.64*dx,bottom,v-.64*dz),w.point(u+.64*dx,bottom,v+.64*dz),
        w.point(u+dx,y+.026,v+dz),w.point(u-dx,y,v-dz),undefined,.52)
    }
    for(let j=0;j<3;j++){
      const X=u+rnd()*.189-.071,Z=v+rnd()*.146-.073
      const tone=buds[(j+i*3)%buds.length]
      const a=w.point(X-.061,y,Z),b=w.point(X,y+.058,Z-.061),c=w.point(X+.064,y+.022,Z)
      w.batch.quad(tone,a,b,c,w.point(X,y+.068,Z+.061))
      w.batch.quad(tone,a,c,w.point(X+.035,y+.073,Z),w.point(X-.036,y+.073,Z))
    }
  }
}

export function railwayGardens(batch,world,light) {
  for(const p of world.sites.civicLamps){
    // Only the station's lamps have an orientation. The hotel promenade
    // supplies its own twin lanterns and shares the bulb list for halos.
    if(p.square||p.parking||p.tower||p.artLamp||!Number.isFinite(p.angle))continue
    light(new Wall(batch,p.x,p.z,p.angle),0,0)
  }
  for(const [i,p] of world.sites.stationPots.entries()){
    const w=new Wall(batch,p.x,p.z,0)
    lathe(w,cream,0,.023,0,[[0,.315],[.117,.321],[.173,.188],[.319,.277],
      [.514,.512],[.693,.608],[.749,.621],[.755,.529]],10)
    w.cylinder(0x5f4b39,0,.725,0,.547,.042,.551,10)
    flowers(w,0,0,.767,.452,13,3671+i)
  }
  const b=world.sites.station,back=face(batch,b,3)
  for(const sign of [-1,1]){
    const x=18.382*sign
    back.cylinder(iron,x,0,2.913,.049,3.122,.046,6)
    back.box(0x324352,x,2.778,2.913,2.088,.671,.181)
    back.box(0xa63727,x,3.093,2.913,2.096,.076,.218)
    back.box(0x294052,sign*13.15,3.376,-2.738,3.766,.482,.084)
    for(const u of [10.426,25.543]){
      back.cylinder(0x555753,u*sign,.072,2.694,.248,.646,.348,8)
      back.cylinder(0x282f32,u*sign,.718,2.694,.283,.039,.266,8)
      back.cylinder(0x8e5732,u*sign,.619,2.694,.342,.074,.352,8)
    }
  }
}

function marquee(w){
  const letters={
    'М':[[0,0,0,1],[0,1,.43,.273],[.43,.273,.88,1],[.88,1,.88,0]],
    'Е':[[0,0,0,1],[0,1,.76,1],[0,0,.76,0],[0,.52,.71,.52]],
    'Д':[[0,0,.28,1],[.28,1,.765,1],[.765,1,.765,0],[-.12,0,.904,0],[-.12,0,-.12,-.17],[.904,0,.904,-.17]],
    'В':[[0,0,0,1],[0,0,.66,0],[0,1,.624,1],[.624,1,.766,.87],[.766,.87,.766,.657],
      [.766,.657,.637,.518],[0,.518,.637,.518],[.637,.518,.794,.364],[.794,.364,.794,.128],[.794,.128,.66,0]],
    'О':[[.149,0,.701,0],[.149,1,.701,1],[0,.144,.149,0],[.701,0,.848,.144],[.848,.144,.848,.863],
      [.848,.863,.701,1],[.149,1,0,.863],[0,.863,0,.144]]
  }
  const text='МЕДВЕДЕВО'
  for(const x of [-6.4,-3.68,-1.56,1.56,3.68,6.4]){
    w.box(iron,x,7.7,.456,.067,2.829,.067)
    w.bar(iron,[x,6.776,-1.467],[x,8.35,.49],.036,4)
  }
  w.box(iron,0,8.26,.526,13.376,.057,.091)
  for(let i=0;i<text.length;i++){
    const x=(i-4.39)*1.273
    for(const [a,b,c,d] of letters[text[i]]){
      const p=[x+1.191*a,8.34+b*1.173,.615],q=[x+1.191*c,8.34+d*1.173,.615]
      w.bar(0xdcaf74,p,q,.108,5)
    }
  }
}

function cultureHouse(batch,b,detail){
  batch.horizontal(0x746a63,b,b.h)
  for(let i=0;i<b.p.length/2;i++){
    const l=edge(b.p,i).length
    const w=face(batch,b,i)
    w.rect(i>4&&i<14?0xd4a17d:0xc9a080,0,b.h*.5,0,l,b.h)
    w.box(0x685447,0,.288,.012,l,.576,.103)
    w.box(cream,0,b.h,.017,l+.138,.159,.229)
    if(i===9||l<3)continue
    const cols=Math.max(1,Math.floor(l/3.35))
    for(let k=0;k<cols;k++)for(const y of [1.836,5.139]){
      const x=l*((k+.5)/cols-.5)
      w.rect(0xf0ddcd,x,y,.07,1.349,1.876)
      w.rect(0x495159,x,y,.093,1.185,1.708)
      if(detail)w.rect(0xcdc0af,x,y,.119,.052,1.737)
    }
  }
  const w=face(batch,b,9)
  for(const k of [-1,1])for(const [x,d] of [[4.7,.773],[8.501,1.699],[11.314,2.61]]){
    w.box(red,k*x,3.801,d,1.023,7.611,.779)
    w.box(0x594744,k*x,.301,d,1.059,.602,.816)
    w.box(0xac352c,k*x,7.612,d,1.112,.133,.82)
  }
  w.box(red,0,6.718,-.749,1.733,1.791,1.539)
  w.rect(0x929da2,0,5.21,.171,8.373,3.268)
  for(let i=-4;i<=4;i++)for(let j=0;j<3;j++){
    const tone=j===2?0xa9bbc5:(i+j)%3===0?0x647081:0x596a76
    w.rect(tone,i*.918,4.101+j*1.051,.193,.862,1.007)
  }
  w.box(red,0,3.271,1.253,8.603,.598,2.631)
  w.box(cream,0,2.939,1.253,8.767,.089,2.731)
  w.box(0xafa59c,0,.136,1.154,8.265,.247,2.351)
  w.box(0x988779,0,.065,2.428,8.47,.112,.341)
  for(const k of [-1,1]){
    w.rect(0xf1e3d0,k*.634,1.532,.196,1.207,2.529)
    w.rect(0x627078,k*.634,1.702,.221,1.036,1.852)
    w.box(0xe4d8c6,k*.157,1.466,.268,.044,.452,.083)
    w.rect(red,k*2.661,1.77,.156,1.011,1.438)
    w.rect(0xe7bc65,k*2.661,1.798,.179,.893,1.311)
    for(let i=0;i<8;i++)w.rect(i%4?0x84614a:0xb14425,k*2.661,2.241-i*.122,.193,.686,.042)
  }
  if(detail)marquee(w)
}

function fountain(batch,p){
  const w=new Wall(batch,p.x,p.z,0)
  // The park prepares the fountain for the cold season in October.
  // Leave the dandelion-shaped spray head and a little collected rain.
  const dark=0x66524e
  w.cylinder(dark,0,.012,0,p.r,.735,p.r,48)
  w.cylinder(0x967668,0,.732,0,p.r+.053,.127,p.r+.053,48)
  w.cylinder(0x55585a,0,.852,0,p.r-.276,.019,p.r-.276,48)
  w.cylinder(0x869297,0,.856,0,.104,1.47,.069,8)
  for(let i=0;i<54;i++){
    const angle=turn*.618033988*i,a=(i+.5)/27-1
    const radius=.728*Math.sqrt(1-a*a)
    const x=Math.cos(angle)*radius,z=Math.sin(angle)*radius
    const u=w.point(x,2.31+a*.728,z)
    tube(batch,0xa8aba8,w.point(0,2.31),u,.018,.022,4)
    batch.cylinder(0x899490,...u,.048,.042,.043,5)
  }
  for(let j=0;j<32;j++){
    const a=turn*j/32
    w.cylinder(0x514342,Math.cos(a)*p.r,.053,Math.sin(a)*p.r,.016,.686,.016,3)
  }
}

function pergola(batch,p){
  const w=new Wall(batch,p.x,p.z,p.angle)
  for(const k of [-1,1]){
    const x=1.449*k
    w.box(iron,x,1.381,0,.168,2.762,.168)
    w.box(stone,x,.26,0,.311,.518,.404)
    w.box(iron,x,2.741,-.448,.175,.156,2.42)
    w.bar(iron,[x,2.044,0],[x,2.684,-.813],.072,4)
  }
  for(const z of [-1.53,.61])w.box(iron,0,2.697,z,3.786,.186,.149)
  for(let i=-9;i<=9;i++)w.box(i%2?0x754f36:0x825c43,i*.201,2.862,-.443,.132,.107,2.443)
}

function shrub(w,x,z,height,r,seed){
  const rnd=random(seed)
  for(let i=0;i<4;i++){
    const [u,,v]=w.point(x+(rnd()-.5)*r*.94,0,z+(rnd()-.5)*r*.86)
    const a=turn*rnd(),h=height*(.84+.53*rnd())
    const uv=i%2?[.263,.493]:[.002,.251]
    for(const angle of [a,a+Math.PI*.5]){
      const dx=Math.cos(angle)*r*.71,dz=Math.sin(angle)*r*.71
      w.batch.quad(i%2?0xcbd8bc:0xf0dcbd,[u-dx,-.077,v-dz],[u+dx,-.077,v+dz],
        [u+dx,h,v+dz],[u-dx,h,v-dz],[uv[0],.079,uv[1],.079,uv[1],1,uv[0],1],.52)
    }
  }
}

export function jubilee(batch,world,detail){
  if(!world.sites.culture)return
  cultureHouse(batch,world.sites.culture,detail)
  if(world.sites.medPark){
    // Close the gaps between the mapped main square and the two exhibits.
    const yard=[[ -5238.5,167.68,-5238.5,182.3],[-5205,154.6,-5205,171.3]]
    for(const [x,z,u,v] of yard){
      batch.strip(0x999187,x,z,u,v,2.214,.014,4.89,.12)
      if(detail)for(let j=0;j<17;j++){
        const d=z+(j+.125)*(v-z)/17
        batch.box(0x7d746a,x,.019,d,2.197,.011,.022)
      }
    }
  }
  if(!detail)return
  const p=world.sites.fountain
  fountain(batch,p)
  for(const canopy of world.sites.canopies)pergola(batch,canopy)
  for(const l of world.sites.civicLamps){
    if(!l.square)continue
    const w=new Wall(batch,l.x,l.z,0)
    w.cylinder(iron,0,.015,0,.211,.37,.136,7)
    w.cylinder(iron,0,.379,0,.085,3.096,.053,6)
    w.cylinder(iron,0,3.421,0,.059,.141,.231,5)
    w.cylinder(0xffe6ad,0,3.552,0,.184,.441,.251,5)
    w.cylinder(iron,0,3.982,0,.315,.249,.042,5)
  }
  const w=new Wall(batch,p.x,p.z,-Math.PI*.5-.016)
  for(const k of [1,-1]){
    w.box(0xdac6ad,k*9.39,.057,-18.796,.19,.15,18.397)
    const d=-19.12
    w.box(stone,k*8.46,.1,d,1.347,.21,11.144)
    w.box(0x66503b,k*8.46,.203,d,1.268,.065,11.045)
    for(let i=0;i<21;i++)flowers(w,k*8.46,d+(i-10)*.525,.23,.431,6,i*443)
  }
}

export function hallPlantings(w,statue){
  for(const sign of [-1,1]){
    const x=sign*5.485
    w.box(stone,x,.091,11.089,2.523,.168,8.162)
    w.box(0x675341,x,.191,11.089,2.341,.091,7.962)
    for(let i=0;i<27;i++)flowers(w,x+(i%3-1)*.753,7.693+Math.floor(i/3)*.831,.236,.315,4,i*313)
    statue.box(cream,sign*1.483,.136,0,.165,.199,3.623)
    statue.box(0x70532c,sign*1.14,.083,0,.571,.096,3.494)
    for(let i=0;i<7;i++)flowers(statue,sign*1.141,-1.49+i*.487,.165,.204,4,i*43)
  }
}
