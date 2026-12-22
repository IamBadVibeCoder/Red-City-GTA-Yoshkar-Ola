import {BoxGeometry,InstancedMesh,MeshBasicMaterial,Color,Object3D} from 'three'
import {print,text} from './press.js'
import {sign} from './finish.js'
import {poster} from './exhibit.js'
import {stationLife} from './station-life.js'
import {both,steel,coal,railRed,warm,white,row,baggage,tea,easel} from './station-props.js'

const pi=Math.PI,paint=0x45675b,gold=0xaa8051,wood=0x735844

// Six reel spokes, an amber indicator and a kraft-paper cover hiding the
// empty exhibit form one small animated batch, updated only during playback.
function deck(r,x,z,artX,artZ){
  const k=r.kit,y=1.133
  k.box(0x201e1c,x,y,z,.827,.41,.237)
  k.box(wood,x,y,z+.001,.833,.369,.247)
  k.box(0x444440,x,y,z+.089,.796,.354,.092)
  k.box(warm,x,y+.095,z+.139,.754,.06,.022)
  k.box(coal,x,y+.098,z+.155,.742,.051,.016)
  for(let i=0;i<33;i++)k.box(i===21?railRed:warm,x-.336+.021*i,y+.098,z+.166,.005,i%5?.016:.041,.009)
  k.box(0x111514,x,y-.061,z+.145,.259,.177,.019)
  k.box(0xd8cfa3,x,y-.064,z+.161,.197,.127,.013)
  k.box(railRed,x,y-.021,z+.17,.197,.021,.01)
  for(const a of both){
    k.box(coal,x+a*.334,y+.254,z,.019,.193,.022)
    k.rod(steel,x+a*.061,y-.07,z+.172,.058,.018,.058,0,0,pi/2)
    k.rod(coal,x+a*.061,y-.07,z+.181,.047,.012,.047,0,0,pi/2)
    k.rod(0x232524,x+a*.259,y-.055,z+.153,.205,.037,.205,0,0,pi/2)
    for(let i=-6;i<=6;i++)
      k.box(0x595950,x+a*.259,y-.055+.014*i,z+.175,2*Math.sqrt(.01-(i*.014)**2),.006,.009)
  }
  k.box(coal,x,y+.351,z,.677,.022,.03)
  for(let i=-2;i<=2;i++)k.box(i===2?railRed:white,x+.067*i,y+.215,z+.044,.055,.028,.083)
  const mesh=new InstancedMesh(new BoxGeometry(),new MeshBasicMaterial(),8)
  const pose=new Object3D(),color=new Color()
  let stamp=0,playing=0,frame=0,cover=true
  function move(i,u,v,w,b,h,d,angle,tint){
    pose.position.set(u,v,w)
    pose.rotation.z=angle
    pose.scale.set(b,h,d)
    pose.updateMatrix()
    mesh.setMatrixAt(i,pose.matrix)
    mesh.setColorAt(i,color.set(tint))
  }
  function draw(){
    for(let i=0;i<6;i++)move(i,x+(i<3?-.061:.061),y-.07,z+.189,
      .041,.005,.005,pi*i/3-stamp*(i<3?6.73:7.13),0xd6c48f)
    move(6,x+.363,y+.024,z+.145,.017,.018,.018,0,playing?0xff5322:0x612521)
    move(7,artX,1.411,artZ+.135,1.017,.893,.018,0,0xbfaa89)
    mesh.count=cover?8:7
    mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
  }
  draw()
  mesh.name='Последний рейс'
  r.extra.push(mesh)
  r.scene.add(mesh)
  const stop=()=>{playing=0;draw()}
  r.demonstration={stop,advance(dt){
    if(!playing)return
    playing=Math.max(0,playing-dt)
    stamp+=dt
    frame+=dt
    if(!playing||frame>.056){frame=0;draw()}
  }}
  return {play(){playing=5.841;draw()},show(on){cover=!on;draw()}}
}

function souvenirs(r,x,z){
  const k=r.kit
  k.box(wood,x,.447,z,1.754,.89,.928)
  k.box(gold,x,.902,z,1.791,.048,.952)
  k.box(0x635343,x,.516,z+.472,1.71,.681,.03)
  for(let i=0;i<3;i++){
    k.box(wood,x,.283+.225*i,z+.49,1.628,.211,.024)
    k.box(gold,x,.283+.225*i,z+.507,.156,.036,.027)
  }
  r.block(x,z,1.789,1.017)
  tea(r,x-.627,.926,z-.079)
  const artX=x+1.533,artZ=z-.287
  easel(r,artX,artZ)
  const head=deck(r,x+.076,z,artX,artZ)
  k.box(0x974737,x-.156,1.061,z-.315,.318,.286,.041)
  k.box(0x749289,x+.599,.962,z+.192,.344,.068,.228,.16)
  k.box(warm,x+.588,.989,z+.194,.331,.031,.239,.16)
  k.box(gold,x-.583,2.482,z-.835,2.673,.517,.078)
  sign(r,x-.583,2.482,z-.794,2.62,.467,0,paint,'«Последний рейс»')
  for(const a of both)k.rod(0x665747,x-.583+a*1.135,(2.741+r.height)*.5,z-.835,.023,r.height-2.741,.023)
  return {...head,x,z:z+1.1,pov:[x+.426,1.363,z+1.876,x+.779,1.283,z,40],
    keeper:[-.617,1.616,r.zCounter+1.11,.22,1.585,r.zCounter-.85,34]}
}
function boards(r){
  const k=r.kit
  const lines=['Казань','Звенигово','Козьмодемьянск','Волжск','Сернур','Морки','Юрино']
  const z=-r.depth/2+.03
  for(const s of both){
    const x=s*4.201
    k.box(wood,x,2.071,z+.024,3.271,2.055,.087)
    print(r,'old-time',448,284,(c,w,h)=>{
      c.fillStyle='#49655e';c.fillRect(0,0,w,h)
      text(c,'ЙОШКАР-ОЛА',w*.5,32,368,'bold 32px Arial','#f0dec1')
      lines.forEach((v,i)=>{
        const y=58+i*31
        c.fillStyle=i%2?'#c5b798':'#cabea3'
        c.fillRect(8,y,w-16,29)
        text(c,v,28,y+15,244,'bold 19px Arial','#3c403c','left')
        text(c,'—   —   —',355,y+15,104,'18px Arial','#3c403c')
      })
      for(let j=0;j<340;j++){
        c.fillStyle='#e2d6c411'
        c.fillRect(j*97%w,j*53%h,3+j%19,2+j%11)
      }
    },x,2.071,z+.071,3.177,1.981)
  }
}

export function oldHall(r){
  const {width:w,depth:d,kit:k,zCounter:z}=r
  for(const a of both){
    k.box(0x809684,a*(w*.5-.027),.812,0,.053,1.624,d)
    k.box(paint,a*(w*.5-.052),1.656,0,.099,.098,d)
    k.box(0xb7b199,a*(w*.5-.079),.52,0,.123,.032,d)
    for(let i=0;i<155;i++){
      const u=(i*71)%137/137*d-d*.5
      const y=.058+.981*(i%47/47)**2
      k.box(i%3?0x7b927f:0xb1aa8f,a*(w*.5-.053),y,u,.009,.012+.009*(i%9),.022+.013*(i%5),.09,0,i)
    }
    const x=a*1.663
    k.box(wood,x,1.18,z,1.164,2.348,.077)
    for(let i=0;i<11;i++)k.box(0x879697,x,1.093+i*.103,z+.058,1.087,.098,.029)
    sign(r,x,1.576,z+.081,.998,.312,0,0x754331,'Касса закрыта')
  }
  boards(r)
  k.box(wood,0,.467,z,4.52,.934,.796)
  k.box(0x997040,0,.951,z,4.638,.088,.891)
  k.box(paint,0,2.481,z,4.628,.512,.273)
  sign(r,0,2.481,z+.147,4.431,.41,0,paint,'Выставка «Два вокзала»')
  for(const s of both)k.box(0x865b3a,s*1.066,1.671,z,.075,1.343,.189)
  sign(r,0,.473,z+.417,2.22,.672,0,0x81382f,'Билеты и посадка','Ленинский проспект, 4А')
  for(let i=0;i<5;i++){
    k.box(i%2?paint:0xc9a377,-.73+.017*i,1.018+.046*i,z,.353,.045,.268,.124*i)
    k.box(white,-.748+.017*i,1.024+.046*i,z,.35,.024,.271,.124*i)
  }
  tea(r,.625,1,z)
  r.block(0,z,4.64,.901)
  row(r,4.239,2.414,5,1,0x9d704c,true)
  baggage(r,2.194,2.506,0x855640,true)
  const radio=souvenirs(r,-4.54,.148)
  const x=4.114,wall=-1.426
  poster(r,x,1.66,wall,'Сними поезд на перроне')
  // Only the photograph for Katya belongs here, even if the player
  // has taken another picture since. Keep it separate from room.showPhoto.
  const frame={x,z:wall+1.24,pov:[x,1.62,wall+2.644,x,1.582,wall,42],show:r.showPhoto}
  delete r.showPhoto
  stationLife(r,{radio,frame})
}
