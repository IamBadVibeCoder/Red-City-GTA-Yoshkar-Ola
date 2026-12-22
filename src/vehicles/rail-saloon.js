import * as T from 'three'
import {Batch,canvasTexture} from '../render/mesh.js'
import {placeSeated,reactSeated} from '../render/seated.js'
import {shadePassenger} from '../render/window-light.js'
import {stowConductor,visitPassenger} from './rail-conductor.js'
import stock from './rail-seats.json' with {type:'json'}

const row=[-1.195,-.739,-.283,.72,1.18]
const chair=(i,j)=>({x:row[j],y:1.805,z:i-5.2,floor:1.333,legroom:.375,scale:.935})
const heroSeat=r=>chair(r.exit>0?10:2,r.side>0?4:0)
const pilot={x:.657,y:2.103,z:-9.338,floor:1.6,legroom:.424,scale:1}
const places=[[1,3],[6,1],[1,1],[6,4],[4,2],[8,3],[11,2],[7,0],[4,4],[9,0],[7,4],[3,0]]
const matrix=new T.Matrix4()
const trackColor=new T.Color()

function dashboard(ctx,speed,throttle,brake,dir){
  const c=ctx
  c.fillStyle='#19242d'
  c.fillRect(0,0,768,128)
  c.textAlign='center'
  const dial=(x,y,r,f,red=false)=>{
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle='#0c1016';c.fill()
    c.beginPath();c.arc(x,y,r*.865,0,Math.PI*2);c.fillStyle=red?'#fbf2da':'#c3d6c6';c.fill()
    for(let i=0;i<19;i++){
      const a=i/18*4.68+.774
      c.fillStyle=i>15?'#c32916':'#232427'
      const size=i%3?.06:.1
      c.fillRect(x+Math.sin(-a)*r*.72-1,y+Math.cos(a)*r*.72-1,r*size,r*size)
    }
    const a=4.68*f+.774
    c.strokeStyle=red?'#d32e19':'#20283d'
    c.lineWidth=r*.069
    c.beginPath();c.moveTo(x,y);c.lineTo(x-Math.sin(a)*r*.72,y+Math.cos(a)*r*.72);c.stroke()
    c.beginPath();c.arc(x,y,r*.108,0,Math.PI*2);c.fillStyle='#141618';c.fill()
  }
  const screen=(x,y,w,h)=>{
    c.fillStyle='#415468';c.fillRect(x-2,y-2,w+4,h+4)
    c.fillStyle='#060f14';c.fillRect(x,y,w,h)
  }
  screen(5,9,119,108)
  c.fillStyle='#99c6b8'
  c.font='bold 14px sans-serif';c.fillText('МЭ2   012',64,28)
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    c.fillStyle=(j+i)%2?'#253541':'#494e58'
    c.fillRect(13+17*i,39+18*j,15,14)
    c.fillStyle='#cbd1c7'
    c.font='10px sans-serif';c.fillText('1234567890АБВГСТДНАБ12ОВ'[j*6+i],20+17*i,50+18*j)
  }
  screen(134,9,288,108)
  c.fillStyle='#e2b241'
  c.font='bold 14px sans-serif';c.fillText('СКОРОСТЬ',236,28)
  c.font='bold 66px monospace';c.fillText(String(speed),231,87)
  c.font='bold 14px sans-serif';c.fillText('км/ч',239,106)
  c.fillStyle='#a5d6e0';c.font='bold 18px sans-serif';c.fillText('ПУТЬ',361,34)
  c.fillStyle='#7ed287';c.fillText(dir>0?'ЗАПАД':'ВОСТОК',361,70)
  c.fillStyle='#e0c775';c.font='bold 15px sans-serif';c.fillText('СВЯЗЬ',361,101)
  for(let i=0;i<3;i++){
    c.fillStyle=['#e6a848','#737952','#5eb4ce'][i]
    c.fillRect(436,18+34*i,38,19)
  }
  dial(534,63,53,speed/120,true)
  dial(621,33,31,brake*.77+.09)
  dial(621,95,31,.65-.11*brake,true)
  for(const [x,t,color,label] of [[661,throttle,'#69df9a','ТЯГА'],[715,brake,'#f8ae43','ТМ']]){
    c.font='bold 13px sans-serif';c.fillStyle='#d5dad6';c.fillText(label,x+21,118)
    for(let j=0;j<10;j++){c.fillStyle=j<t*10?color:'#35464a';c.fillRect(x,88-j*8.6,43,6)}
  }
}

function controls(){
  const b=new Batch()
  b.quad(0xffffff,[.083,2.073,-10.318],[1.236,2.073,-10.318],
    [1.236,2.278,-10.318],[.083,2.278,-10.318])
  b.quad(0xafb9c9,[-1.236,2.073,-10.318],[-.083,2.073,-10.318],
    [-.083,2.278,-10.318],[-1.236,2.278,-10.318])
  return b.geometry()
}

// Two halves of the same cloth swatch: patterned fabric and the
// pocket on the back of the seat. The last texel is plain for trim.
function seatUV(mesh){
  const {color,position,uv,normal}=mesh.attributes
  // In the export each upholstery triangle owns its vertices. Pick one
  // swatch for the entire triangle, including those spanning the pocket.
  for(let base=0;base<position.count;base+=3){
    const denim=color.getZ(base)>color.getX(base)*1.9&&color.getZ(base)>.071
    const rear=denim&&Math.abs(normal.getZ(base))>.76&&
      [base,base+1,base+2].every(i=>position.getZ(i)>.201&&position.getY(i)>.397)
    for(let i=base;i<base+3;i++){
      const x=position.getX(i),y=position.getY(i)
      if(!denim){uv.setXY(i,.991,.988);continue}
      uv.setXY(i,.248+x*.973+(rear?.49:0),Math.max(.011,Math.min(.988,y/1.313)))
      const dark=Math.min(1,.51+Math.max(0,y-.45)*.87)
      if(rear)color.setXYZ(i,.113*dark,.216*dark,.304*dark)
      else color.setXYZ(i,color.getX(i)*dark,color.getY(i)*dark,color.getZ(i)*dark)
    }
  }
}

function weave(){
  if(typeof document==='undefined')return null
  return canvasTexture(512,512,c=>{
    c.fillStyle='#cecfd9';c.fillRect(0,0,512,512)
    for(let i=0;i<512;i+=3){
      c.fillStyle='#58627355';c.fillRect(0,i,512,1)
      c.fillStyle='#ffffff83';c.fillRect(i,0,1,512)
    }
    for(let i=-1;i<60;i++)for(let j=0;j<20;j++){
      const x=j*26+(i%2?13:0),y=9*i
      c.fillStyle='#2e303c85';c.fillRect(x-2,y-1,4,3)
      c.fillStyle=(j+i)%3?'#ececec':'#fdf7bf';c.fillRect(x-1,y-1,3,2)
    }
    for(const x of [25,52,198,225,279,302,452,480]){
      c.fillStyle='#4b4f56cc';c.fillRect(x,0,2,512)
      c.fillStyle='#ffffffbb';c.fillRect(x+2,0,2,512)
    }
    c.fillStyle='#192734df';c.fillRect(274,227,203,98)
    c.strokeStyle='#e2e8eb8c';c.lineWidth=2
    c.beginPath()
    for(let j=274;j<468;j+=16){
      c.moveTo(j,227);c.lineTo(j+11,325)
      c.moveTo(j+11,227);c.lineTo(j,325)
    }
    for(let y=227;y<325;y+=12){c.moveTo(274,y);c.lineTo(477,y)}
    c.stroke()
    c.fillStyle='#ffffff';c.fillRect(494,0,18,18)
  },false)
}

function trim(mesh){
  if(typeof document==='undefined')return null
  const {position:p,normal:n,uv,color}=mesh.attributes
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const sx=Math.abs(n.getX(i)),sy=Math.abs(n.getY(i))
    uv.setXY(i,sx>.63?z:x,sy>.63?z:y)
    const dim=(.71+.27*Math.min(1,Math.max(0,y-1.36)))*(1-.17*Math.min(1,Math.abs(x)/1.44))
    color.setXYZ(i,color.getX(i)*dim,color.getY(i)*dim,color.getZ(i)*dim)
  }
  return canvasTexture(256,256,c=>{
    c.fillStyle='#eeefed';c.fillRect(0,0,256,256)
    for(let i=1;i<6200;i++){
      c.fillStyle=i%3?'#8584871e':'#ffffff53'
      c.fillRect((i*i*533.18)%256,(i*183.617)%256,1+i%4,1)
    }
    c.fillStyle='#54585a1f';c.fillRect(0,0,256,1)
    c.fillStyle='#fefefe90';c.fillRect(0,1,256,1)
  })
}

function signGeometry(){
  const b=new Batch()
  b.quad(0xffffff,[-.35,3.052,-6.014],[.686,3.052,-6.014],
    [.686,3.197,-6.014],[-.35,3.197,-6.014])
  return b.geometry()
}

function updateBoard(kit,t){
  const next=t.station
  const label=next?(t.hold?'':'→ ')+next.name.toUpperCase():'ЙОШКАР-ОЛА'
  if(kit.label===label||!kit.board.map)return
  const c=kit.board.map.image.getContext('2d')
  c.fillStyle='#0c1618';c.fillRect(0,0,512,72)
  c.fillStyle=t.hold?'#ffbf57':'#ffc35c';c.font='bold 54px "Roboto Condensed Variable",sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  c.shadowBlur=6;c.shadowColor='#f0984e';c.fillText(label,256,38,476)
  c.shadowBlur=0;c.fillStyle='#060b123d'
  for(let i=0;i<512;i+=5)c.fillRect(i,0,1,72)
  for(let i=0;i<72;i+=5)c.fillRect(0,i,512,1)
  kit.board.map.needsUpdate=true
  kit.label=label
}

export function saloonKit(shell,glazing){
  const panes=new Batch()
  glazing(panes)
  const ceiling=new Batch()
  for(const s of [-1,1])for(let i=0;i<9;i++){
    const x=s*.523,z=-6.894+i*1.912
    ceiling.quad(0xffefd7,[x-.077,3.211,z-.917],[x+.077,3.211,z-.917],
      [x+.077,3.211,z+.917],[x-.077,3.211,z+.917])
  }
  const seat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.91,vertexColors:true})
  const lining=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.65,metalness:.089,vertexColors:true})
  const pane=new T.MeshStandardMaterial({color:0x9caeb2,side:T.DoubleSide,metalness:.37,roughness:.21,
    transparent:true,depthWrite:false,opacity:.254,forceSinglePass:true})
  const lcd=new T.MeshBasicMaterial({toneMapped:false,vertexColors:true,side:T.DoubleSide,
    map:typeof document==='undefined'?null:canvasTexture(768,128,c=>dashboard(c,0,0,1,1),false)})
  const light=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
  const board=new T.MeshBasicMaterial({toneMapped:false,
    map:typeof document==='undefined'?null:canvasTexture(512,72,()=>{},false)})
  const meshes={interior:shell(stock.interior),seat:shell(stock.seat),low:shell(stock.low),pane:panes.geometry(),board:signGeometry(),
    lcd:controls(),light:ceiling.geometry()}
  seatUV(meshes.seat);seatUV(meshes.low)
  seat.map=weave()
  lining.map=trim(meshes.interior)
  return {meshes,lining,pane,seat,lcd,light,board,
    dispose(){
      for(const m of Object.values(meshes))m.dispose()
      lcd.map?.dispose()
      board.map?.dispose()
      seat.map?.dispose()
      lining.map?.dispose()
      for(const m of [seat,lining,pane,lcd,light,board])m.dispose()
    }}
}

export function makeSaloon(kit,body){
  const meshes=kit.meshes
  const room=new T.Group()
  const seats=new T.InstancedMesh(meshes.seat,kit.seat,60)
  for(let i=0;i<12;i++)for(let j=0;j<5;j++){
    const p=chair(i,j)
    seats.setMatrixAt(i*5+j,matrix.makeTranslation(p.x,1.332,p.z))
    const k=.74+.166*Math.abs((i+j*3)%4)/3
    seats.setColorAt(i*5+j,trackColor.setRGB(k,k+.041,k+.063))
  }
  seats.computeBoundingSphere()
  const windows=new T.Mesh(meshes.pane,kit.pane)
  const lcd=new T.Mesh(meshes.lcd,kit.lcd)
  const sign=new T.Mesh(meshes.board,kit.board)
  room.add(seats,new T.Mesh(meshes.interior,kit.lining),windows,lcd,sign,new T.Mesh(meshes.light,kit.light))
  body.add(room)
  return {room,seats,windows,lcd,sign,crew:new Map(),kit}
}

export function stowSaloon(state,dispose=false){
  if(!state)return
  state.room.visible=false
  stowConductor(state)
  for(const rec of state.crew.values())state.cast.dispose(rec.actor)
  state.crew.clear()
  if(dispose){
    state.seats.dispose()
    state.room.removeFromParent()
  }
}

function occupant(state,id,seat,npc,hero,driver,ctx){
  const {cast,train,car,player,time,dt,quality,near}=ctx
  const close=near&&Math.abs(seat.z-ctx.at)<5.4
  const level=close?(quality?0:1):2
  let rec=state.crew.get(id)
  if(rec&&rec.hero!==hero){
    cast.dispose(rec.actor)
    state.crew.delete(id)
    rec=null
  }
  if(!rec){
    const n={variant:npc??6,hp:100,x:car.x,z:car.z,yaw:0,speed:0,seated:.47,
      seatLOD:level,motorist:driver&&!hero,transportDriver:driver&&!hero}
    if(hero){n.appearance='Даня';n.barber=player.barber;n.outfit=player.outfit}
    const actor=cast.create(n)
    actor.userData.rig.castShadow=false
    state.room.add(actor)
    state.crew.set(id,rec={actor,n,hero,last:-1})
  }
  rec.current=true
  if(rec.last<time&&time-rec.last<(close?.024:.1))return
  const {actor,n}=rec
  n.seatLOD=level
  n.x=car.x;n.z=car.z
  const phase=time*.96+n.variant*11+seat.z
  n.glance=driver?Math.sin(phase)*.084:Math.sin(phase*.54)*.27+Math.sign(seat.x)*.34
  n.leanTo=.25*n.glance
  n.tension=train.brake?Math.min(.61,train.speed*.053):0
  n.distress=!hero&&train.manual
  n.speaking=!!(hero&&ctx.player.rail?.listening)
  n.speechClip=n.speaking?ctx.player.rail.responseClip:undefined
  const step=Math.min(.14,Math.max(dt,time-rec.last))
  cast.pose(actor,n,time,step)
  reactSeated(actor,n,step)
  placeSeated(actor,seat)
  shadePassenger(actor,seat.x,!driver,true)
  rec.last=time
}

export function saloon(state,car,train,night,cast,game,time,dt){
  const kit=state.kit,p=game?.player,r=p?.rail
  const mine=r?.train===train&&r.coach===car
  const inside=mine&&game.inCabin
  if(state.car!==car){
    stowSaloon(state)
    state.car=car
  }
  // From the cab the entire passenger hold is behind a steel bulkhead.
  // From the street only a silhouette through tinted windows is visible.
  state.seats.visible=!(inside&&r.driver)
  state.seats.geometry=inside?kit.meshes.seat:kit.meshes.low
  state.sign.visible=!!(inside&&!r.driver)
  if(state.sign.visible)updateBoard(kit,train)
  state.room.visible=true
  state.windows.visible=!inside
  state.lcd.visible=!!(inside&&r.driver)
  kit.lining.emissive.setRGB(.026+.121*night,.023+.099*night,.019+.075*night)
  kit.seat.emissive.setRGB(.004+night*.019,.009+night*.024,.011+night*.031)
  if(state.lcd.visible&&kit.lcd.map){
    const speed=Math.round(train.speed*3.6),traction=Math.round(train.throttle*10)*.1
    const pressure=train.speed?Math.round(train.braking*10)*.1:1
    const key=[speed,traction,pressure,train.dir].join('/')
    if(kit.key!==key){
      dashboard(kit.lcd.map.image.getContext('2d'),speed,traction,pressure,train.dir)
      kit.lcd.map.needsUpdate=true
      kit.key=key
    }
  }
  if(!cast||!p)return
  state.cast=cast
  for(const rec of state.crew.values())rec.current=false
  const hero=mine&&(r.mode==='driver'||r.mode==='passenger')
  const context={cast,train,car,player:p,time,dt,near:inside,quality:game.life.quality,
    at:inside?(r.driver?pilot.z:heroSeat(r).z):0}
  visitPassenger(state,context,r)
  if(car.front&&!(inside&&r.driver))occupant(state,'pilot',pilot,6,!!(hero&&r.driver),true,context)
  if(hero&&!r.driver&&!inside)occupant(state,'hero',heroSeat(r),0,true,false,context)
  const close=mine||Math.hypot(car.x-p.x,car.z-p.z)<31
  if(close||Math.hypot(car.x-p.x,car.z-p.z)<47){
    let used=0
    const fill=(id,person)=>{
      if(used===places.length)return
      const [i,j]=places[used++],seat=chair(i,j)
      if(inside&&(r.driver||seat.z>context.at+.61))return
      occupant(state,id,seat,person,false,false,context)
    }
    fill('guest1',car.side>0?1:4)
    fill('guest2',car.side>0?8:11)
    if(close)for(let i=0;i<train.riders.length;i++){
      const actor=train.riders[i]
      if((actor.coach??(i%2))===(car.side>0?0:1))fill(actor,actor.variant)
    }
  }
  for(const [key,rec] of state.crew)if(!rec.current){cast.dispose(rec.actor);state.crew.delete(key)}
}
