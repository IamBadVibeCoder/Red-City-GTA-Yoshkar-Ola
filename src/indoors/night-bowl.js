import {
  Color,Float32BufferAttribute,InstancedMesh,LatheGeometry,MeshPhongMaterial,
  Object3D,SphereGeometry,Vector2
} from 'three'
import {display} from './retail-fixtures.js'
import {prop,scorecard} from './sport-trial.js'
import {bowlingLane,rack,foul,line,active} from './night-lane.js'

const pi=Math.PI
const clamp=x=>Math.min(1,Math.max(0,x))
function setColors(g,f){
  const pos=g.attributes.position,rgb=[],c=new Color()
  for(let i=0;i<pos.count;i++){
    const [x,y,z]=[pos.getX(i),pos.getY(i),pos.getZ(i)]
    c.set(f(x,y,z))
    rgb.push(c.r,c.g,c.b)
  }
  g.setAttribute('color',new Float32BufferAttribute(rgb,3))
}
function alleys(room,pins){
  // Identical 38 cm pin silhouettes on the six alleys share a single
  // instance buffer. Only the ten on the active lane change their pose.
  const shape=new LatheGeometry([
    [0,0],[.03,0],[.042,.016],[.057,.069],[.061,.12],[.054,.16],[.029,.225],
    [.025,.241],[.024,.255],[.024,.264],[.024,.28],[.024,.291],[.029,.317],
    [.032,.338],[.029,.361],[.022,.373],[0,.381],
  ].map(p=>new Vector2(...p)),10)
  setColors(shape,(_,y)=>y>.238&&y<.258||y>.277&&y<.295?0xe83142:0xfff8ea)
  const batch=new InstancedMesh(shape,new MeshPhongMaterial({vertexColors:true,shininess:47}),60)
  batch.name='Боулинг · 6 дорожек'
  const transform=new Object3D()
  function pose(i){
    for(let n=0;n<10;n++){
      const p=pins[n]
      transform.position.set(p.x,p.out?-1:.027+.049*Math.sin(p.fall),line(i)+p.z)
      transform.rotation.set(p.fall,p.direction,0,'YXZ')
      transform.updateMatrix()
      batch.setMatrixAt(i*10+n,transform.matrix)
    }
    batch.instanceMatrix.needsUpdate=true
  }
  for(let j=0;j<6;j++)pose(j)
  batch.computeBoundingSphere()
  batch.boundingSphere.radius+=1.24
  room.extra.push(batch);room.scene.add(batch)
  return ()=>pose(3)
}
function ball(room){
  const geometry=new SphereGeometry(.109,32,24)
  setColors(geometry,(x,y,z)=>{
    if(y>.064&&((Math.abs(x)-.025)**2+(z-.026)**2<.00023||x*x+(z+.045)**2<.00029))return 0x170f20
    const stripe=.16*x+.77*y+.4*z+.023*Math.sin(52*x+11*z)
    return Math.abs(stripe)<.016?0xffab2e:stripe>.012?0xbb2233:0xf8472e
  })
  return prop(room,'Боулинг · шар',geometry,new MeshPhongMaterial({vertexColors:true,shininess:44,specular:0x90796c}))
}

export function game(room){
  const lane=bowlingLane(),model=ball(room),pose=alleys(room,lane.pins)
  const f=display(room,4.943,active,-pi*.5)
  const board=scorecard(room,f,'Дорожка 4',0,2.528,0,1.467)
  const b=lane.ball
  let g,phase='idle',clock=0,aim=0,target=.05,best=0,prior=0,linger=0,hit=0,thrown=false
  const gap=()=>Math.abs(aim-target)
  function fx(type,total){
    if(g?.settings?.audio&&!globalThis.document?.hidden)g.sound?.fx?.(type,total)
  }
  function stop(){
    phase='idle'
    g=null
    prior=linger=0
    thrown=false
    lane.ready()
    pose()
    model.visible=false
    board('БОУЛИНГ',best?'РЕКОРД  '+best+' / 10':'ДВА БРОСКА')
  }
  function place(){
    model.visible=!b.out
    model.position.set(b.x,b.gutter?.084:.137,active+b.z)
    model.rotation.set(0,0,-b.spin)
  }
  function showResult(){
    const total=lane.down
    const complete=thrown||total===10
    const label=total===10?thrown?'Спэр!':'Страйк!':total>prior?'Сбито '+(total-prior):b.gutter?'Жёлоб':'Мимо'
    const title=complete?label:label+'  ·  Второй бросок'
    if(complete){
      best=Math.max(best,total)
      if(total>=7)for(const n of g.room.visitors)if(n.job==='coach'){n.outcome=1;n.respond=1.81}
    }
    g.hint?.(title+'  ·  '+total+' из 10',3500)
    board(total+' / 10',title,total===10?0x97ffcf:0xffd564)
    phase=complete?'done':'spare'
    linger=2.19
  }
  function follow(){
    if(!thrown)return .05
    let x=0,n=0
    for(const p of lane.pins)if(!p.out){x+=p.z;n++}
    return x/n
  }
  function roll(dt){
    // Brief slow motion near the headpin, returning to normal speed
    // as the ball clears the rack. Physics itself always uses 144 Hz.
    const real=dt*(b.x>rack-.461&&b.x<rack+.9&&!b.gutter?.445:1)
    const done=lane.roll(real)
    if(b.x>rack-.27){
      pose()
      const fallen=lane.down-prior
      if(fallen&&hit>=0){
        hit+=dt
        if(hit>.079){fx('pins',fallen);hit=-1}
      }
    }
    place()
    if(done)showResult()
  }
  function advance(dt,p){
    if(!(dt>0)||phase==='idle')return
    if(g?.room?.alarm||g?.raid||p.ragdoll||g.weapon||globalThis.document?.hidden||
      Math.hypot(p.x-o.x,p.z-o.z)>1.55)return stop()
    if(phase==='aim'){
      clock+=dt
      aim=.718*Math.sin(clock*1.549-pi*.5)
      b.z=aim*.63
      place()
    }else if(phase==='roll')roll(dt)
    else linger=Math.max(0,linger-dt)
  }
  const o={x:1.591,z:active,ground:0,get prompt(){
    if(phase==='aim')return gap()<=.074?'Бросай!':'Бросить шар'
    if(phase==='roll')return 'Кегли · '+lane.down+' / 10'
    if(phase==='spare')return 'Второй бросок'
    return best?'Снова · '+best+' из 10':'Играть в боулинг'
  },read(game){
    if(game.room.alarm||game.raid)return 'Игра прервана'
    if(game.weapon)return 'Сначала уберите оружие'
    if(phase==='roll')return 'Шар катится по дорожке'
    g=game
    if(phase==='aim'){
      lane.launch(aim)
      fx('bowl')
      hit=0
      phase='roll'
      board('БРОСОК',thrown?'2 / 2':'1 / 2')
      return 'Смотрим за шаром!'
    }
    thrown=phase==='spare'
    lane.ready(thrown);pose()
    prior=lane.down
    target=follow()
    phase='aim'
    clock=linger=0
    aim=-.718
    b.z=aim*.63
    place()
    board(thrown?'ВТОРОЙ':'ПЕРВЫЙ',thrown?'ОСТАЛОСЬ  '+(10-prior):'БРОСОК ИЗ ДВУХ')
    return 'Направьте шар в кегли. Нажмите ещё раз для броска.'
  }}
  room.drill=(camera,p)=>{
    if(!g||g.room.alarm||p.ragdoll||Math.abs(p.speed||0)>.79)return false
    const moving=phase==='roll'
    if(phase!=='aim'&&!moving&&linger<=0)return false
    const t=moving?clamp((b.x-foul)/2.69):0
    const finish=clamp((b.x-rack+3.356)/4.21)
    const x=moving?Math.min(rack-1.487,b.x-2.523):-1.173
    camera.position.set(x,(moving?1.149:1.257)-t*.55+t*finish*.085,active+(moving?b.z*.32:0))
    camera.lookAt(x+4,(moving?.617:.811)-t*.311,active)
    camera.fov=(47.8-14.75*t+5.4*t*finish)*Math.max(1,1.593/camera.aspect)
    return true
  }
  room.objects=[o]
  room.demonstration={advance,stop}
  stop()
}
