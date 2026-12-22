import * as T from 'three'
import { Batch } from '../render/mesh.js'
import { busModel } from '../life/transit-doors.js'
import catalog from './bus-catalog.js'

const rail=0xf4af32,gray=0x5e666b,steel=0x9ca8a9,black=0x1a232a
const sheetRoute=[0,.752,1,.752,1,.997,0,.997]
const sheetFare=[0,.004,.499,.004,.499,.74,0,.74]
const sheetTicket=[.502,.005,.998,.005,.998,.747,.502,.747]

export function citySeats(root,data,car,mount,mat,makeBoard,updateBoard,leaf,slide){
  const body=new Batch(),lit=new Batch(),print=new Batch()
  const interior=leaf(true,car)
  interior.mesh=new T.Mesh(interior.geometry,mat)
  data.doors.mesh.visible=false
  root.add(interior.mesh)
  const model=busModel(car),shape=catalog[model]
  const {half:l,side:w,doors,top}=shape
  const small=shape.rows,compact=model==='vector',blue=compact?0x2d567b:0x295075
  const floor=small?shape.floor:compact?.736:.568
  // Close the seam between the moulded seat plinth and the sill above
  // each axle. Stay inside the jamb on the short front-door bodies.
  for(const s of [-1,1])for(const axis of [-1,1]){
    const z=axis*shape.span*.5
    const half=shape.wheel+.113
    const edge=s<0?half:Math.min(half,...doors.map(([at,d])=>Math.abs(z-at)-d*.5-.012))
    body.box(0x414c56,s*(w-.094),(floor+shape.belt)*.5,z,.051,shape.belt-floor,2*edge)
  }
  const partition=-l+(small?1.819:1.414),signAt=small?partition:mount[2]-(compact?1.58:model==='vega'?1.29:1.75)
  const sheet=(x,y,z,width,height,uv)=>{
    print.quad(0xffffff,[x-width*.5,y-height*.5,z],[x+width*.5,y-height*.5,z],
      [x+width*.5,y+height*.5,z],[x-width*.5,y+height*.5,z],uv)
  }
  // Passenger side of the cab. The ticket poster hangs behind the driver.
  body.box(0x424e57,-.622,1.244,partition,.911,1.281,.086)
  body.box(0x2b333b,-.624,1.525,partition+.048,.723,.649,.037)
  sheet(-.624,1.521,partition+.069,.629,.536,sheetFare)
  for(const x of [-1.04,-.211]){
    body.cylinder(steel,x,.775,partition+.052,.024,1.143,.024,10)
    body.cylinder(rail,x,1.224,partition+.058,.027,.647,.027,10)
  }
  for(let i=0;i<6;i++)body.box(black,-.617,.971+i*.029,partition+.062,.648,.012,.023)
  body.box(steel,-.612,1.903,partition+.031,.885,.076,.114)
  if(!small)body.box(black,-.565,1.081,-l+.528,.721,.204,.295)
  body.box(gray,-.122,.873,-l+.552,.217,.227,.411)
  for(const x of [-.214,.018])body.cylinder(black,x,.916,-l+.612,.037,.347,.031,7)
  const height=small?top-.224:Math.min(top-.178,mount[1]+.367)
  body.box(0x646e75,.059,height,signAt,1.193,.218,.153)
  body.box(black,.059,height,signAt+.076,1.167,.192,.025)
  sheet(.059,height,signAt+.095,1.098,.159,sheetRoute)
  for(const x of [-.356,.455])body.box(black,x,(top+height)*.5,signAt,.046,top-height+.019,.063)
  for(const [z,d] of doors){
    const target=z-d*.5-.098
    const x=.543
    // Validator facing the nearest entrance and aisle.
    body.cylinder(rail,x,floor,target,.023,top-floor,.023,10)
    body.box(rail,x,1.507,target+.077,.201,.341,.142)
    body.box(black,x,1.526,target+.154,.179,.31,.023)
    sheet(x,1.606,target+.17,.156,.118,sheetTicket)
    body.box(gray,x,1.438,target+.173,.118,.089,.027)
    for(const s of [-1,1])lit.box(0x66cc87,x+s*.026,1.433,target+.192,.03,.012,.009)
    for(const side of [-1,1]){
      const doorZ=z+side*(d*.5+.091)
      body.cylinder(steel,w-.171,floor,doorZ,.026,top-floor,.026,10)
      body.box(rail,.849,1.282,doorZ,.563,.043,.039)
      body.box(black,.637,1.29,doorZ,.086,.129,.069)
      lit.box(0xd13732,.627,1.308,doorZ+.036,.055,.079,.014)
    }
    lit.box(0xffdf8d,w-.172,top-.084,z,.097,.042,d-.083)
    body.box(rail,w-.269,floor+.003,z,.069,.026,d-.035)
  }
  for(const s of [-1,1]){
    const x=s*.841
    // Upholstery and safety handles line up with the visible body seats.
    if(small)for(const [sx,z]of small){
      if(Math.sign(sx)!==s)continue
      body.box(0x244864,sx,1.232,z+.209,.463,.512,.041)
      for(let j=0;j<5;j++)body.box(0x487390,sx,1.119+j*.044,z+.233,.367,.01,.009)
      body.box(0x283b49,sx,1.004,z-.038,.458,.087,.367)
      body.box(0x53595c,sx,.632,z-.203,.513,.064,.741)
    }
    if(!small)for(let i=0;i<13;i++){
      const z=-l+2.274+.892*i
      if(z>=l-.467)break
      if(s>0&&doors.some(([at,d])=>Math.abs(z-at)<.43+d/2))continue
      body.box(0x283b49,x,1.234,z+.038,.547,.528,.059)
      body.box(blue,x,1.251,z+.073,.461,.46,.025)
      body.box(blue,x,1.028,z-.176,.559,.086,.416)
      body.box(black,x,.846,z-.012,.067,.416,.081)
      for(let j=0;j<5;j++)body.box(0x47769a,x,1.206+j*.041,z+.09,.38,.015,.013)
      body.cylinder(rail,x-s*.294,1.349,z,.022,.263,.022,10)
      body.box(rail,x-s*.17,1.612,z,.268,.044,.047)
      if(i%2===0){
        body.cylinder(rail,s*.506,floor,z,.021,top-floor,.021,10)
        body.box(rubber,s*.506,1.409,z,.088,.128,.071)
        lit.box(0xcd4531,s*.506,1.421,z+.039,.049,.071,.018)
      }
    }
    // Continuous aisle strip, overhead duct, reading lights and straps.
    body.box(steel,s*.443,floor+.019,0,.039,.017,length(l))
    body.box(0xe4b344,s*.465,floor+.021,0,.018,.018,length(l))
    body.box(steel,s*.433,top-.148,0,.039,.041,length(l))
    body.box(0x3c4651,s*.842,top-.037,0,.489,.137,length(l))
    for(let i=0;i<6;i++)body.box(0x1f282d,s*((small?.798:.886)+i*.028),top-.114,0,.012,.029,length(l))
    const count=Math.floor(length(l)/1.331)
    for(let i=0;i<count;i++){
      const z=-l+1.126+(length(l)-.565)*i/count
      body.box(steel,s*.644,top-.116,z,.194,.054,1.221)
      body.box(steel,s*.43,top-.088,z,.054,.143,.044)
      if(z<-l+1.85||Math.abs(z-signAt)<1.02||Math.abs(z-mount[2])<.57)continue
      body.box(black,s*.433,top-.229,z,.027,.167,.043)
      for(const sign of [-1,1])body.box(rail,s*.433,top-.331,z+.059*sign,.039,.119,.039)
      body.box(rail,s*.433,top-.394,z,.044,.038,.153)
    }
  }
  for(let z=-l+1.578;z<l-.771;z+=1.766){
    body.box(black,0,floor+.015,z,.734,.017,.493)
    body.box(0x485059,0,floor+.028,z,.698,.016,.459)
  }
  body.build(mat,root,false,true)
  const lights=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false})
  lit.build(lights,root,false,false)
  const display=new T.MeshBasicMaterial({map:makeBoard(),side:T.DoubleSide,toneMapped:false})
  print.build(display,root,false,false)
  let previous
  function update(car,t,night,minutes){
    const state=[car.routeNumber,car.doorsOpen,car.stopName,car.next?.name,Math.floor(minutes)].join('/')
    if(display.map&&state!==previous){
      previous=state
      updateBoard(display.map.image.getContext('2d'),car,minutes)
      display.map.needsUpdate=true
    }
    slide(interior,car.doorsOpen,0,data.doors.value||0)
    lights.color.setScalar(car.hp>0?.77+.29*night:.22)
    display.color.setScalar(car.hp>0?.87:.19)
    mat.emissive.setRGB(.026*night,.036*night,.038*night)
  }
  return {update,display,busDoors:interior}
}

const rubber=0x21282d
const length=l=>2*l-.574
