import {medVictory} from './med-park.js'
import {Wall,lathe,oval,turn,ivory,metal,gold} from './masonry.js'
import {edge} from '../geo/blocks.js'
import * as T from 'three'
import {Batch,canvasTexture,random} from './mesh.js'
import {jubilee,railwayGardens,hallPlantings} from './plazas.js'

const salmon=0xce8d78,cream=0xffeed9,trim=0xa77865,white=0xf5ebd6,iron=0x46525b,
  green=0x2d836f,roof=0x8e483b,foot=0x82483d,stone=0xaf9682
const windowTones=[0x51616a,0x596573,0x564f45,0x52575d,0x645c4d,0x91857a,0x706755]
function wall(batch,b,i) {
  const e=edge(b.p,i),m=e.point(e.length/2)
  const w=new Wall(batch,m.x,m.z,e.angle)
  w.width=e.length
  return w
}
function groundDoor(w,u,y,d,width,height) {
  w.rect(iron,u,y+height/2,d,width,height)
  for(const sign of [-1,1]) {
    const x=u+width*sign*.248
    w.rect(0x9d8b72,x,y+height/2,d+.031,width*.466,height-.083)
    w.rect(0x423e37,x,y+height/2,d+.047,width*.414,height-.192)
    w.rect(0x5d6e72,x,y+height*.608,d+.061,width*.372,height*.604)
    w.rect(0xc8bc9e,x,y+height*.684,d+.079,width*.412,.049)
    w.box(0xc7b99c,u+sign*.129,y+1.184,d+.091,.046,.362,.086)
  }
}
function pediment(w,y,d,width,high,color,top) {
  const r=width/2
  w.batch.quad(color,w.point(-r,y,d),w.point(r,y,d),w.point(.061,y+high,d),w.point(-.061,y+high,d))
  for(const sign of [-1,1]){
    w.bar(top,[r*sign,y,d],[0,y+high,d],.122,5)
    w.bar(white,[r*sign,y-.126,d+.019],[0,y+high-.126,d+.019],.099,5)
  }
}
function lamp(w,u,d) {
  w.cylinder(metal,u,.035,d,.178,.277,.161)
  w.cylinder(iron,u,.312,d,.083,3.42,.054,7)
  for(const sign of [-1,1]){
    w.bar(metal,[u,2.951,d],[u+.529*sign,3.154,d],.034,5)
    w.bar(metal,[u,3.188,d],[u+.529*sign,3.154,d],.032,5)
    w.cylinder(metal,u+.529*sign,3.132,d,.061,.126,.118)
    oval(w,0xffefd7,u+.529*sign,3.415,d,.171,.194,.171,7)
  }
  oval(w,0xffefd7,u,3.769,d,.198,.238,.198,7)
}
function railwayFront(w,coarse){
  w.rect(white,0,5.497,0,w.width,10.994)
  w.box(roof,0,10.968,.251,w.width+.416,.267,.884)
  w.box(0xe4d8c0,0,10.598,.297,w.width+.279,.284,1.016)
  pediment(w,10.841,.685,w.width*.813,1.572,white,roof)
  if(coarse)return
  for(const sign of [-1,1]){
    const x=sign*5.87
    w.box(white,x,5.215,.326,3.112,10.431,.749)
    w.box(0xb49883,x,.496,.321,3.244,.992,.905)
    for(const y of [2.478,5.518,8.631]){
      w.rect(0xb49b82,x,y,.714,1.273,2.231)
      w.rect(0x584b41,x,y,.737,1.069,2.075)
      w.rect(0x786d5e,x,y,.751,.952,1.916)
      w.rect(0x988771,x,y,.759,.044,2.08)
      w.box(0xe9dbc3,x,y-1.11,.79,1.44,.121,.383)
    }
    for(const y of [6.9,9.814,10.491])w.box(cream,x,y,.48,3.395,.187,1.008)
    for(let i=0;i<7;i++)w.box(0xddcfb4,x+(i-3)*.417,10.176,.844,.22,.337,.395)
  }
  w.arch(0xdec6a8,0,.063,.078,8.466,8.911)
  w.arch(0x665549,0,.067,.097,7.982,8.611)
  w.arch(0x4c5c60,0,.072,.118,7.471,8.331)
  for(let i=0;i<3;i++)w.ring([cream,trim,ivory][i],0,4.569,.132+i*.027,4.337-i*.214,4.184-i*.217,18,0,Math.PI)
  // The barrel vault projects beyond the recessed booking hall glazing.
  for(let j=0;j<18;j++){
    const a=Math.PI*j/18,b=Math.PI*(j+1)/18
    const roof=(angle,r,d)=>w.point(Math.cos(angle)*r,4.569+Math.sin(angle)*r,d)
    const u=j%3===0?0xd4bb92:0xc2a57a
    w.batch.quad(u,roof(a,3.718,.181),roof(b,3.718,.181),roof(b,3.813,.773),roof(a,3.813,.773))
    w.batch.quad(white,roof(a,3.813,.773),roof(b,3.813,.773),roof(b,4.278,.773),roof(a,4.278,.773))
  }
  w.ring(cream,0,4.569,.794,4.367,4.242,18,0,Math.PI)
  w.ring(0xd0bda0,0,4.569,.804,4.144,4.054,18,0,Math.PI)
  for(const k of [-1,1]){
    w.box(cream,k*4.043,2.503,.418,.455,4.071,.725)
    w.box(white,k*4.043,4.548,.466,.666,.218,.861)
  }
  for(let j=0;j<12;j++){
    const a=turn*j/24
    w.bar(0xa89576,[0,4.561,.152],[Math.cos(a)*3.735,4.561+Math.sin(a)*3.735,.152],.042,5)
  }
  w.box(cream,0,4.558,.149,7.313,.113,.18)
  w.box(foot,0,3.854,.387,7.52,.766,1.186)
  for(let j=-1;j<=1;j++){
    const x=j*2.489
    w.batch.quad(salmon,w.point(x-1.277,4.124,.835),w.point(x+1.277,4.124,.835),
      w.point(x+.053,5.21,.835),w.point(x-.053,5.21,.835))
    for(const sign of [-1,1])w.bar(cream,[x+1.226*sign,4.11,.879],[x,5.222,.879],.067,5)
    groundDoor(w,x,.17,.346,2.317,3.234)
  }
  w.box(stone,0,.082,.644,8.24,.163,1.48)
  w.ring(trim,0,9.968,.708,.945,0,20)
  w.ring(0x8e826c,0,9.968,.714,.914,.831,20)
}
function railwayWing(w,i,coarse){
  const n=Math.max(1,Math.round(w.width/3.35))
  const corner=[7,8,9,17,18,19].includes(i),h=corner?8.413:7.969
  w.rect(cream,0,h*.5,0,w.width,h)
  w.rect(salmon,0,2.113,.02,w.width,4.226)
  w.rect(foot,0,.381,.036,w.width,.762)
  w.box(roof,0,h-.093,.031,w.width+.145,.183,.458)
  if(coarse)return
  w.box(white,0,h-.299,.073,w.width+.219,.24,.395)
  w.rect(0xc08773,0,4.226,.042,w.width,.102)
  for(let j=0;j<6;j++)w.rect(0x9d695a,0,1.076+j*.576,.053,w.width,.031)
  if(w.width<4.7)return
  const step=w.width/n
  for(let j=0;j<n;j++){
    const u=(j+.5)*step-w.width/2
    const width=Math.min(step-.51,2.493)
    const color=windowTones[(j+i)%windowTones.length]
    w.bay(u,.831,.082,width,5.38,0xe5d5ba,color,true)
    w.rect(0xf1e3cc,u,3.184,.168,.088,4.156)
    for(let y=1.982;y<4.8;y+=1.102)w.rect(cream,u,y,.165,width-.411,.087)
    w.ring(trim,u,6.21-width/2,.154,width*.529,width*.495,9,0,Math.PI)
    w.ring(0xe5d4bd,u,6.21-width/2,.19,width*.601,width*.547,9,0,Math.PI)
    w.box(white,u-step*.5,h+.329,0,.564,.722,.498)
    w.box(foot,u-step*.5,h+.719,0,.692,.103,.58)
    for(let k=0;k<3;k++){
      const v=u-step*.5+(k+.5)*step/3
      for(const sign of [-1,1])w.bar(iron,[v-step*.149*sign,h+.049,0],[v+step*.149*sign,h+.616,0],.021,3)
    }
  }
  w.rect(iron,0,h+.579,.012,w.width,.055)
}

function stationBody(batch,b,coarse){
  batch.horizontal(roof,b,7.87)
  for(let i=0;i<b.p.length/2;i++) {
    const w=wall(batch,b,i)
    if(i===3||i===13)railwayFront(w,coarse)
    else railwayWing(w,i,coarse)
  }
  const front=wall(batch,b,13)
  front.box(cream,0,9.24,-9.716,14.73,2.739,19.084)
  front.box(roof,0,10.876,-9.716,14.968,.536,19.197)
  lathe(front,0xf2e5ca,0,11.072,-9.51,[[0,2.164],[.171,2.211],[.312,1.822],[3.751,1.822],[3.914,2.087],[4.155,2.053]],14)
  const [x,,z]=front.point(0,0,-9.51)
  for(let j=0;j<10;j++){
    const w=new Wall(batch,x,z,front.angle+turn*j/10,1.833)
    w.bay(0,11.734,.011,.83,2.798,white,0x435467)
  }
  front.cylinder(roof,0,15.224,-9.51,2.17,.958,.246,14)
  front.cylinder(gold,0,16.18,-9.51,.116,3.156,.027,6)
  return front
}
export function station(batch,world,group,clocks) {
  const b=world.sites.station
  if(!b)return
  const front=stationBody(batch,b,false)
  const back=wall(batch,b,3)
  railwayGardens(batch,world,lamp)
  return clocks([[front,0,9.968,.732,.826],[back,0,9.968,.732,.826]])
}
export function stationDistance(batch,world){
  if(world.sites.station)stationBody(batch,world.sites.station,true)
}

const plaster=0xb6ac94
function hallBody(batch,b,coarse){
  batch.horizontal(green,b,7.81)
  for(let i=0;i<b.p.length/2;i++) {
    const w=wall(batch,b,i)
    w.rect(plaster,0,3.911,0,w.width,7.822)
    w.box(white,0,7.636,.091,w.width+.14,.346,.396)
    w.rect(0x9d8b7b,0,.382,.036,w.width,.76)
    w.rect(0xe4dbce,0,3.911,.026,w.width,.18)
    if(i===13||w.width<4.4||coarse)continue
    const n=Math.max(1,Math.round(w.width/3.498)),step=w.width/n
    for(let j=0;j<n;j++){
      const x=(j+.5)*step-w.width/2
      if(i===12&&j===0)groundDoor(w,x,.104,.116,1.869,2.677)
      else w.bay(x,.708,.052,1.827,2.567,white,windowTones[(j+3)%7],true)
      w.rect(white,x,5.641,.037,1.826,2.01)
      w.rect(windowTones[(j+4)%7],x,5.641,.052,1.64,1.864)
      w.rect(white,x,5.641,.067,.067,1.873)
      w.rect(white,x,6.105,.075,1.61,.083)
      w.box(white,x,4.631,.072,2.074,.136,.284)
      w.box(0xe3dbc6,x,6.721,.081,2.116,.122,.292)
    }
  }
  const front=wall(batch,b,13)
  const wings=wall(batch,b,11)
  const roofPlane=(w,u,d,width,depth,high)=>{
    const a=w.point(u-width/2,7.843,d),b=w.point(u+width/2,7.843,d),
      c=w.point(u+width/2,7.843,d-depth),e=w.point(u-width/2,7.843,d-depth)
    const k=depth*.483
    const p=w.point(u-width/2+k,high,d-depth/2),q=w.point(u+width/2-k,high,d-depth/2)
    batch.quad(green,a,b,q,p)
    batch.quad(green,c,e,p,q)
    batch.quad(green,a,e,p,p)
    batch.quad(green,b,c,q,q)
  }
  roofPlane(wings,17.503,.53,65.912,16.476,10.103)
  front.box(green,0,7.971,-6.539,15.23,.271,18.75)
  front.box(cream,0,7.585,.269,15.219,.689,5.981)
  front.box(cream,0,7.994,2.812,15.73,.19,1.418)
  pediment(front,8.094,3.446,15.327,2.011,plaster,green)
  front.ring(white,0,8.862,3.466,.463,0,11)
  for(const u of [-5.64,-2.14,2.14,5.64]){
    front.cylinder(0xddd0b7,u,.318,2.19,.435,6.666,.373,9)
    front.box(cream,u,.436,2.19,1.027,.357,1.027)
    front.box(cream,u,7.057,2.19,1.112,.442,1.112)
    front.cylinder(white,u,6.683,2.19,.451,.298,.537,9)
  }
  if(!coarse){
    front.box(0xa6a094,0,.091,1.942,14.712,.183,4.283)
    front.box(0xbfb5a4,0,.233,1.807,14.491,.146,3.962)
    groundDoor(front,0,.309,.094,2.503,2.678)
    front.box(cream,0,3.082,.418,3.173,.195,1.031)
    front.ring(cream,0,5.375,.186,1.487,1.331,11,0,Math.PI)
    front.arch(0x65594f,0,3.746,.032,2.611,2.934)
    front.rect(white,0,5.102,.044,.094,2.519)
    for(const sign of [-1,1]) {
      front.bay(sign*4.204,.774,.071,1.817,2.59,white,0x596368,true)
      front.bay(sign*4.204,4.273,.071,1.817,2.59,white,0x6a645b,true)
      front.cylinder(0x675e57,sign*4.4,8,-.72,.035,3.869,.028,5)
    }
    for(let j=0;j<3;j++)
      front.rect([0xeee7d9,0x3e558b,0xb44135][j],5.577,11.712-.34*j,-.74,2.338,.344)
  }
  return front
}
function pineImage(){
  if(typeof document==='undefined')return null
  const rnd=random(22583)
  return canvasTexture(384,680,c=>{
    c.lineCap='round'
    const line=(x,y,u,v,r,color)=>{
      c.strokeStyle=color;c.lineWidth=r;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
    }
    const tones=['#3c5a43','#455f48','#37513e','#566745','#405646','#687f61','#425f52','#617855']
    for(let i=0;i<6;i++)line(189+i,676,192,11,3.8,'#5e5344')
    for(let j=0;j<364;j++){
      const y=26+rnd()*522,side=rnd()<.5?1:-1
      const length=(23+y*.267)*(.34+rnd()*.66)
      const curve=length*(rnd()-.245)*.468
      const p=192+side*length
      line(192,y,p,y+curve,2.1,'#3f4e3a')
      for(let k=0;k<37;k++){
        const d=rnd()
        const x=192+d*length*side,u=y+d*curve
        const reach=(.703+.0023*y)*(5+rnd()*20)
        const X=x+reach*side,Y=u+reach*(rnd()*2-1.11)
        line(x,u,X,Y,1.9,tones[k%8])
        for(let l=0;l<4;l++){
          const a=rnd()
          const root=x+(X-x)*a,t=u+(Y-u)*a
          line(root,t,root+side*(4+rnd()*7),t+8*rnd()-6,1+rnd()*1.34,tones[~~(8*rnd())])
        }
      }
    }
  },false)
}
function fir(w,x,d,h,trees) {
  const [u,,v]=w.point(x,0,d)
  w.cylinder(0x615044,x,0,d,.129,h*.779,.063,5)
  for(let i=0;i<4;i++){
    const f=new Wall(trees,u,v,Math.PI*i/4+.266)
    f.rect(0xffffff,0,h*.5,0,h*.565,h)
  }
}
export function hall(batch,world,group) {
  const b=world.sites.hall
  if(!b)return
  const w=hallBody(batch,b,false)
  const sculpture=new Wall(batch,-5270.3,71,w.angle)
  sculpture.box(stone,0,.101,0,1.755,.212,1.731)
  sculpture.box(0xe2d6c4,0,1.385,0,1.061,2.618,1.013)
  sculpture.box(cream,0,2.785,0,1.284,.257,1.278)
  sculpture.box(0x766150,0,2.123,.526,.634,.385,.034)
  const bronze=0x594637
  lathe(sculpture,bronze,0,2.893,0,[[0,.401,.249],[.337,.575,.252],[.567,.416,.239],[.714,.146,.136]],9)
  oval(sculpture,bronze,0,3.769,.029,.26,.349,.26,9)
  oval(sculpture,bronze,0,3.714,.243,.073,.106,.102,6)
  const trees=new Batch()
  for(const sign of [-1,1]){
    for(let i=0;i<3;i++)fir(w,sign*(9.981+i*3.768),3.955,7.101+(i%2)*2.65,trees)
    for(let i=0;i<2;i++)fir(w,sign*10.48,12.85+i*6.28,7.812+i*1.52,trees)
  }
  hallPlantings(w,sculpture)
  jubilee(batch,world,true)
  const mesh=trees.build(new T.MeshLambertMaterial({map:pineImage(),side:T.DoubleSide,alphaTest:.42}),group,true)
  mesh.userData.ownMaterial=true
  if(world.sites.medPark)return medVictory(batch,group)
}
export function hallDistance(batch,world){
  if(world.sites.hall)hallBody(batch,world.sites.hall,true)
  jubilee(batch,world,false)
  if(world.sites.medPark)medVictory(batch)
}
