import {citySeats} from './city-bus-seats.js'
import * as T from 'three'
import {Batch,canvasTexture} from '../render/mesh.js'
import {trolleyDoors,slideDoors} from './fleet.js'

const steel=0x9ba6ac,rubber=0x20262c,amber=0xe7a542,blue=0x18446e
const blueSeat=0x254972
function board(){
  if(!globalThis.document)return null
  return canvasTexture(1024,512,(c,w,h)=>{
    c.fillStyle='#eeeeef';c.fillRect(0,0,w,h)
    c.fillStyle='#145285';c.fillRect(0,134,512,89)
    c.fillStyle='#f0f3f6';c.textAlign='center'
    c.font='700 54px Arial,sans-serif'
    c.fillText('ЙОШКАР-ОЛА',256,198)
    c.fillStyle='#183857'
    c.font='700 37px Arial,sans-serif'
    c.fillText('ГОРОДСКОЙ ТРАНСПОРТ',256,268)
    c.font='700 122px Arial,sans-serif';c.fillText('40 ₽',256,388)
    c.font='700 38px Arial,sans-serif';c.fillText('ЗА ОДНУ ПОЕЗДКУ',256,441)
    c.fillStyle='#f2a13f';c.fillRect(0,472,512,20)
    c.fillStyle='#172c33';c.fillRect(512,128,512,384)
    c.fillStyle='#a7f3b3';c.font='700 57px Arial,sans-serif'
    c.fillText('ПРИЛОЖИТЕ',768,198);c.fillText('КАРТУ',768,266)
    c.strokeStyle='#c8face';c.lineWidth=7
    for(let i=0;i<4;i++){
      c.beginPath();c.arc(700,391,45+22*i,-.98,.98);c.stroke()
    }
  },false)
}
function updateBoard(c,car,minutes){
  const route=car.routeNumber||''
  const stop=car.seized?'ВНЕ МАРШРУТА':(car.doorsOpen?car.stopName:car.next?.name)||car.next?.name||'Йошкар-Ола'
  const time=String(Math.floor(minutes/60)%24).padStart(2,'0')+':'+String(Math.floor(minutes)%60).padStart(2,'0')
  c.fillStyle='#0c161b';c.fillRect(0,0,1024,132)
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='#edb454';c.font='bold 80px Arial,sans-serif';c.fillText(route,95,67,168)
  c.fillStyle='#f1c268';c.font='bold 60px Arial,sans-serif';c.fillText(stop.toUpperCase(),496,82,590)
  c.fillStyle='#65a5b2';c.font='bold 27px Arial,sans-serif'
  c.fillText(car.seized?'ПОСАДКИ НЕТ':car.doorsOpen?'ОСТАНОВКА':'СЛЕДУЮЩАЯ ОСТАНОВКА',496,25,590)
  c.fillStyle='#f0e2c1';c.font='bold 61px Arial,sans-serif';c.fillText(time,910,70,201)
  c.fillStyle='rgba(0,0,0,.19)'
  for(let i=0;i<128;i+=4)c.fillRect(0,i,1024,1)
  c.fillStyle='#465756';c.fillRect(190,12,4,103);c.fillRect(798,12,4,103)
}

export function ridingSeat(root,data,car,mount,mat){
  if(car.bus)return citySeats(root,data,car,mount,mat,board,updateBoard,trolleyDoors,slideDoors)
  const body=new Batch(),lit=new Batch(),print=new Batch()
  // The trolley shell has open wheel cutouts below its window belt.
  // Attach the liners, moulded covers and grooved rubber tops to the
  // cabin batch so they follow the suspension without extra draws.
  const {span,wheel}=data.spec
  for(const s of [-1,1])for(const axis of [-1,1]){
    const z=axis*span*.5,x=s*(data.width-.312)
    const length=wheel*2+.154,top=wheel*2+.042
    body.box(0x48535e,s*(data.width-.092),.94,z,.066,.46,length+.337)
    body.box(0x303a44,x,(.741+top)*.5,z,.515,top-.741,length)
    body.box(0x727d86,x,top-.009,z,.522,.022,length+.009)
    body.box(0x252c34,x,top+.011,z,.51,.018,length-.012)
    for(let i=-3;i<=3;i++)body.box(0x414951,x+i*.055,top+.022,z,.022,.005,length-.046)
  }
  const interior=trolleyDoors(true)
  interior.mesh=new T.Mesh(interior.geometry,mat)
  data.doors.mesh.visible=false
  root.add(interior.mesh)
  const sheet=(x,y,z,w,h,uv)=>{
    print.quad(0xffffff,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],uv)
  }
  // The door mesh slides with the same phase as the exterior one.
  // Three lit fare validators face riders approaching from the aisle.
  for(const z of [-3.88,-.67,4.168]){
    const x=z===4.168?-.528:.528
    body.box(amber,x,1.581,z+.082,.188,.332,.122)
    body.box(rubber,x,1.591,z+.144,.163,.264,.017)
    body.box(0x333943,x,1.541,z+.155,.122,.103,.015)
    sheet(x,1.658,z+.155,.144,.118,[.502,.005,.998,.005,.998,.747,.502,.747])
    for(const s of [-1,1])lit.box(0x64ca87,x+s*.026,1.524,z+.165,.032,.011,.003)
    body.box(steel,x,1.435,z+.145,.121,.023,.013)
  }
  // Forward-facing back panel of the driver's compartment.
  body.box(0x333b43,-.587,1.315,-4.756,.784,1.113,.095)
  body.box(0x65727c,-.587,1.386,-4.705,.698,.691,.024)
  sheet(-.587,1.389,-4.689,.584,.526,[0,.004,.499,.004,.499,.74,0,.74])
  for(const x of [-.928,-.249])body.cylinder(steel,x,1.472,-4.694,.022,1.408,.022,12)
  for(let i=0;i<5;i++)body.box(0x172327,-.598,.834+i*.034,-4.701,.578,.014,.025)
  body.box(steel,-.587,1.886,-4.754,.797,.047,.118)
  body.box(0x2d353d,.008,2.239,-3.908,.884,.14,.118)
  body.box(0x0d1218,.008,2.238,-3.844,.861,.124,.019)
  sheet(.008,2.238,-3.833,.814,.108,[0,.752,1,.752,1,.997,0,.997])
  // Partition rails with rubber ferrules and destination call buttons.
  for(const s of [-1,1]){
    body.box(0x3e474f,.172*s,1.154,-5.474,.214,.286,.601)
    body.box(0x1e2931,.172*s,1.297,-5.579,.213,.076,.253)
    body.box(0x3a4046,s*.327,2.47,-3.912,.029,.348,.069)
    for(const z of [-3.88,-1.941,-.67,1.12,2.902,4.168]){
      const x=s*.537
      if(s>0&&z>3.9)continue
      body.cylinder(amber,x,1.69,z,.0238,1.838,.0238,12)
      for(const h of [.803,2.366,2.581])body.cylinder(steel,x,h,z,.029,.08,.029,10)
      body.box(amber,s*.736,1.554,z+.193,.441,.037,.039)
      body.box(amber,x,1.553,z+.098,.032,.03,.214)
      body.box(0x243b53,s*.945,1.271,z+.229,.423,.498,.027)
      body.box(blueSeat,s*.945,1.275,z+.243,.384,.444,.019)
      body.box(blue,s*.945,1.088,z,.418,.061,.291)
      for(let j=0;j<4;j++)body.box(0x192f44,s*.945,1.291+j*.031,z+.253,.234,.011,.005)
      if(s<0||z>=1){
        body.box(rubber,x,1.449,z+.014,.073,.15,.064)
        lit.box(0xc7452c,x,1.456,z+.049,.047,.07,.023)
      }
    }
    for(let n=0;n<6;n++){
      const z=-4.665+n*1.83
      const x=s*.566
      body.box(steel,x,2.586,z,.142,.054,1.644)
      body.box(0x30363c,s*1.009,2.57,z,.16,.03,1.664)
      for(let j=0;j<4;j++)body.box(0x15181c,s*(.971+.024*j),2.55,z,.01,.025,1.641)
      body.box(0xf6a82f,s*.459,2.463,z,.024,.193,.026)
      body.box(0x2b3134,s*.459,2.317,z,.026,.173,.042)
      body.box(0x2b3134,s*.459,2.233,z,.035,.034,.146)
    }
    body.box(0x969da0,s*.439,.762,0,.035,.013,10.96)
    body.box(0xf8c857,s*.461,.763,0,.015,.014,10.96)
  }
  for(const z of [-1.745,1.78,4.802]){
    body.box(0x505963,0,.76,z,.773,.016,.757)
    body.box(0x272d34,0,.772,z,.711,.012,.692)
    body.box(0x3e454c,0,.779,z,.682,.011,.667)
  }
  body.build(mat,root,false,true)
  const emissive=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false})
  lit.build(emissive,root,false,false)
  const display=new T.MeshBasicMaterial({map:board(),side:T.DoubleSide,toneMapped:false})
  print.build(display,root,false,false)
  let previous
  function update(car,t,night,minutes){
    const state=[car.routeNumber,car.doorsOpen,car.stopName,car.next?.name,Math.floor(minutes)].join('/')
    if(display.map&&state!==previous){
      previous=state
      updateBoard(display.map.image.getContext('2d'),car,minutes)
      display.map.needsUpdate=true
    }
    slideDoors(interior,car.doorsOpen,0,data.doors.value||0)
    emissive.color.setScalar(car.hp>0?.76+.26*night:.22)
    display.color.setScalar(car.hp>0?.79:.19)
    mat.emissive.setRGB(.026*night,.036*night,.038*night)
  }
  return {update,display,busDoors:interior}
}
