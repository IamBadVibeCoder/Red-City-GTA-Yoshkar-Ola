import {PlaneGeometry,MeshBasicMaterial,Mesh,RingGeometry,DoubleSide} from 'three'
import {board} from './food-supermarket-front.js'
import {desk} from './retail-fixtures.js'
import {text,css,print} from './press.js'

const pi=Math.PI,turn=pi/2,both=[-1,1]
const navy=0x20243d,plum=0x403153,ink=0x191920,lemon=0xffce27,aqua=0x43fada
const neon=[0x29edff,0xfb4590,lemon,0x9dfa4c,0x9078ff,0xff7847]
const lanes=[[-2.513,2.489],[.114,2.489],[2.748,2.489],[-2.513,-.163],[.114,-.163],
  [2.748,-.163],[-2.513,-2.841],[.114,-2.841],[2.748,-2.841]]
const paths=[[2,4,0,3,7,5],[0,4,2,5,7,3],[1,3,0,4,8,7]]
const arrows=['↑','↗','→','↘','↓','↙','←','↖']
export const wowPlan={code:'wow',family:'play',evidence:'part',accent:plum,blind:true,
  w:14.81,d:15.736,h:3.72,route:'table',linear:true,color:0x151938,tiles:0x293147,
  ceiling:0x131521,rib:0x36374a,grid:1.168}

// The wall art is original. The soft cubes, dark rooms, bright lines and
// coloured projections are based on the Polzunova Street venue gallery.
function mural(g,w,h,side){
  const bg=g.createLinearGradient(0,0,w,h)
  for(const [at,color] of [[0,'#1b3286'],[.46,'#9b35cb'],[.68,'#ed5579'],[1,'#ffb142']])bg.addColorStop(at,color)
  g.fillStyle=bg;g.fillRect(0,0,w,h)
  function ball(x,y,r,c){g.fillStyle=css(c);g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()}
  for(let i=0;i<60;i++)ball((i*129)%w,(i*73)%h,i%5===1?1.69:.92,'#fffc')
  const x=w*(side>0?.681:.324),y=h*.41
  for(let i=0;i<64;i++){
    const a=pi*.194*i
    const u=x+w*.374*Math.sin(i*.27),v=y+h*.345*Math.cos(i*.47)
    g.save()
    g.translate(u,v);g.rotate(a)
    g.strokeStyle=i%2?'#ffffff30':'#fff79f5e'
    g.lineWidth=2.1
    g.strokeRect(-8-i%8,-8-i%8,16+2*(i%8),16+2*(i%8))
    g.restore()
  }
  ball(x,y,54,0x483784);ball(x-5,y-8,43,0x48bfce)
  ball(x-17,y-18,15,'#99ffe063')
  g.save();g.translate(x,y);g.rotate(.26*side)
  g.strokeStyle='#ffdc67';g.lineWidth=7
  g.beginPath();g.ellipse(0,0,89,13,0,0,pi*2);g.stroke()
  g.restore()
  for(let i=0;i<14;i++){
    const q=(i*41)%w,height=23+67*(1+Math.cos(i*1.516+side))/2
    g.fillStyle=i%2?'#25285b':'#343283'
    g.fillRect(q,h-height,46,height)
    for(let n=0;n<12;n++)if(!(n%3===0&&i%2===0)&&n*6<height-5){
      g.fillStyle=i%2?'#faacde':'#8de6ed';g.fillRect(q+9,h-height+4+n*6,7,3)
    }
  }
  text(g,'WOW LAND',w*.505,h*.798,w*.741,'900 italic 53px Arial','#fff5dc')
}

function walls(r){
  const {kit:k,width:w,depth:d,height:h}=r
  for(const s of both){
    const x=(w/2-.133)*s
    k.box(ink,x,1.804,-.19,.143,3.124,7.899)
    print(r,'play'+s,512,201,(g,W,H)=>mural(g,W,H,s),x-.08*s,1.806,-.19,7.618,2.984,-s*turn,false)
    const tones=s<0?[0x3f1e87,0x85184f,0x333589]:[0x0e878f,0x311a8f,0x154a9f]
    for(let i=0;i<6;i++){
      const u=x-s*1.055,z=.618+(i-3)*1.026
      k.box(tones[i%3],u,.074,z,1.836,.145,1.012)
      k.lamp(neon[(i+2)%6],u-s*.918,.103,z,.031,.064,.877)
    }
    const u=x-s*1.12
    for(let j=0;j<2;j++)for(let i=0;i<6;i++){
      const z=4.78+.421*(i%3)
      const tone=neon[(j*3+i+(s>0?1:0))%6]
      k.lamp(tone,u+Math.floor(i/3)*.463,.236+.47*j,z,.429,.435,.414)
      k.box(0x5d637b,u+Math.floor(i/3)*.463,.451+.47*j,z,.446,.016,.421)
    }
    r.block(u+.226,5.25,1.021,1.437)
    r.block(u,.095,1.981,6.23)
    // Light gates with separate beams on alternating heights. The play
    // path is confined to the open central floor between the gates.
    for(const a of both){
      k.box(navy,u,1.641,a*3.072,.517,3.28,.473)
      k.lamp(0x8bff6f,u-.257*s,1.741,a*3.072,.027,2.923,.093)
    }
    for(let i=0;i<6;i++){
      const delta=.117*Math.sin(i*1.57)
      k.box(i%2?aqua:0x65fe53,u,1.212+.253*i,.004,.018,.018,6.161,0,0,delta,false)
    }
    for(let i=0;i<8;i++){
      const z=(i-3.5)*1.572
      k.box(ink,s*3.87,h-.109,z,.826,.221,.371)
      k.lamp(neon[i%6],s*3.87,h-.224,z,.747,.026,.29)
    }
    k.box(navy,s*2.159,.591,-d/2+.239,1.789,1.182,.282)
    for(let i=0;i<3;i++)k.lamp(neon[(i+(s>0?3:0))%6],
      s*2.151+(i-1)*.434,1.446,-d/2+.257,.401,.402,.419)
    r.block(s*2.159,-d/2+.211,1.816,.478)
  }
  desk(r,plum,navy,3.221)
  k.box(navy,0,2.389,-d/2+.121,4.527,1.417,.141)
  board(r,'WOW LAND',0,2.388,-d/2+.216,4.358,1.08,plum,0,'#ffdf69',true)
  board(r,'Световой пол',0,.484,r.zCounter+.402,2.293,.361,plum,0,'#76fbfc',true)
}

function rings(r){
  const {kit:k}=r
  for(let i=0;i<lanes.length;i++){
    const [x,z]=lanes[i]
    k.box((i&1)?0x193b64:0x47245c,x,.019,z,2.577,.03,2.574)
    for(const s of both){
      k.lamp(0x436893,x+s*1.11,.042,z,.026,.017,2.239)
      k.lamp(0x436893,x,.042,z+s*1.11,2.249,.017,.026)
    }
  }
  const moving=(name,geometry,color)=>{
    const mesh=new Mesh(geometry,new MeshBasicMaterial({color,side:DoubleSide}))
    mesh.name=name
    r.scene.add(mesh)
    r.extra.push(mesh)
    return mesh
  }
  const floor=moving('Световой пол',new PlaneGeometry(2.216,2.216),aqua)
  const circle=moving('Кольцо цели',new RingGeometry(.632,.785,28),lemon)
  const touch=moving('Попадание',new RingGeometry(.732,.831,24),aqua)
  for(const item of [floor,circle,touch])item.rotation.x=-turn
  touch.visible=false
  const sequence=lanes.map(([x,z])=>({x,z}))
  let seconds=0,state=null,pass=0,flash=0
  const origin={x:.097,z:4.744}
  const station={...origin,ground:0,
    get prompt(){return state?'Закончить игру':'Играть · Световой пол'},
    get target(){return state&&sequence[state.line[state.n]]},
    get remaining(){return state?Math.max(0,23-(seconds-state.start)):0},
    get hits(){return state?.n||0},
    read(g){
      if(state){stop();return 'Игра завершена'}
      if(!g?.room||g.room.scene!==r.scene||g.room.alarm||g.raid||g.player?.hp<=0)return ''
      state={g,start:seconds,n:0,line:paths[pass++%paths.length],nextTip:seconds+3}
      draw()
      tone(g,0)
      return 'Наступите на 6 светящихся квадратов за 23 секунды'
    }
  }
  function tone(g,index){
    if(g.settings?.audio&&!globalThis.document?.hidden)g.sound?.piano?.([0,2,4,5,7,9,11][index])
  }
  function stop(){
    state=null;draw()
  }
  // Match the eight camera-relative stick/key directions. Redisplay only if
  // the player has been searching for the next square for several seconds.
  function point(g,p){
    const q=station.target
    const yaw=Math.atan2(q.x-p.x,p.z-q.z)-(g.cameraYaw||0)
    const arrow=arrows[Math.round(yaw*4/pi)&7]
    g.hint(arrow+'   '+state.n+' из 6 · '+Math.ceil(station.remaining)+' с',910)
    state.nextTip=seconds+3
  }
  function draw(){
    const target=station.target||origin
    const pulse=.5+.5*Math.cos(seconds*6.8),index=station.hits
    floor.position.set(target.x,.057,target.z)
    floor.scale.setScalar(state?.96:.578)
    floor.material.color.set(state?neon[index%neon.length]:0x315985)
    circle.position.set(target.x,.063,target.z)
    circle.scale.setScalar(state?.921+pulse*.26:.542+pulse*.14)
    circle.material.color.set(state?0xfffedd:0x8ffef8)
    if(touch.visible)touch.scale.setScalar(1.364-flash*2.17)
  }
  function advance(dt,p){
    seconds+=dt
    flash-=dt;touch.visible=flash>0
    if(state){
      const {g}=state
      if(g.room?.scene!==r.scene||g.room.alarm||g.raid||g.photo||g.dialogue||p.hp<=0||p.ragdoll)return stop()
      if(station.remaining<=0){
        g.hint('Время вышло · '+state.n+' из 6')
        return stop()
      }
      const target=station.target
      if(Math.max(Math.abs(p.x-target.x),Math.abs(p.z-target.z))<=1.053&&!(p.y>.13)){
        flash=.381
        touch.visible=true;touch.position.set(target.x,.066,target.z)
        const score=++state.n
        tone(g,score)
        if(score===6){
          const recovered=Math.min(100-p.hp,12)
          p.hp+=recovered
          g.hint('Световой пол · 6 из 6'+(recovered>0?' · +'+Math.round(recovered)+' здоровья':''))
          if(recovered>0)g.save?.()
          return stop()
        }
        point(g,p)
      }else if(seconds>=state.nextTip)point(g,p)
    }
    draw()
  }
  draw()
  ;(r.objects??=[]).push(station)
  r.demonstration={advance,stop}
}
export function playRoom(r){
  walls(r)
  rings(r)
}
