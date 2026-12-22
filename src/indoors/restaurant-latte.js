import {Color,InstancedMesh,MeshLambertMaterial,Object3D,SphereGeometry} from 'three'
import {display} from './retail-fixtures.js'
import {marker} from './restaurant-art.js'

const pi=Math.PI,cream=0xffefcf,blue=0x94a7ae,ink=0x2a2929
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const patterns=[
  {menu:'Нарисовать лист на кофе',name:'Лист',phrase:'Лист готов. Местный сорт, с бульвара Чавайна.',zones:[-.079,.079,0]},
  {menu:'Нарисовать сердце на кофе',name:'Сердце',phrase:'Сердце на пене. Пока горячо, успейте загадать желание.',zones:[.052,-.057,0]},
  {menu:'Нарисовать тюльпан на кофе',name:'Тюльпан',phrase:'Тюльпан из молока. И это в октябре!',zones:[0,.086,-.073]}
]

// A small practice table. Tap in the highlighted band once per layer. Pausing
// the game stops the graticule as well as the pour. Misses cost nothing.
export function foamArt(r){
  const f=display(r,-r.width/2,-.33,pi/2)
  f.box(0x87583a,0,.443,.392,1.261,.883,.78)
  f.box(0xe4c49d,0,.929,.43,1.301,.09,.86)
  f.block(0,.419,1.324,.846)
  f.box(ink,0,1.398,.157,1.07,.371,.086)
  marker(f,'РИСУНОК НА КОФЕ',0x375143,0,1.4,.202,1.015,.318)
  const Y=1.101,Z=.494
  f.rod(cream,0,.993,Z,.399,.025,.399)
  f.flare(cream,0,1.057,Z,.324,.113,.324,0,pi)
  f.rod(cream,0,1.108,Z,.325,.013,.325)
  f.rod(0x9d5524,0,Y+.016,Z,.302,.008,.302)
  f.rod(0xb3622b,0,Y+.021,Z,.29,.004,.29)
  f.rod(0x72442b,0,Y+.025,Z,.269,.004,.269)
  for(const a of [-1,1])f.box(cream,.174,1.064+a*.028,Z,.075,.015,.022)
  f.box(cream,.209,1.063,Z,.016,.072,.024)
  for(let i=0;i<3;i++){
    const u=-.451+i*.079
    f.rod(0x6f4532,u,1.042,.263,.077,.139,.076)
    f.rod(blue,u,1.124,.263,.046,.036,.046)
    f.box(cream,u,1.052,.302,.052,.072,.005)
  }
  f.rod(blue,.337,1.074,.338,.142,.206,.142)
  f.rod(cream,.337,1.178,.338,.122,.009,.122)
  f.box(blue,.416,1.083,.338,.037,.089,.027)
  for(let i=0;i<3;i++)f.box(cream,.341,.988,.61+.031*i,.167,.019,.082,.073)
  // Keep the gauge at the left of the cup. Dialogue and the tutorial occupy
  // the top and bottom; a landscape handset must still show every target.
  const bar=-.278,center=.475
  f.box(ink,bar,1.018,center,.082,.087,.329)
  for(let i=-6;i<=6;i++)f.box(cream,bar,1.065,center+i*.024,i%3?.019:.041,.009,.003)
  const [x,,z]=f.point(0,0,1.535)
  let brush,elapsed=0,strokes=0,wet=0,end=0,active=false,room,pattern=0
  const pose=new Object3D(),color=new Color()
  const guide=()=>.135*Math.sin(elapsed*(1.72+pattern*.145)-1.44)
  const ready=()=>Math.abs(guide()-patterns[pattern].zones[strokes])<.035
  function spot(j,u,y,v,w,h,d,ry=0){
    pose.position.set(...f.point(u,y,v))
    pose.rotation.set(0,pi/2+ry,0)
    if(w>0)pose.scale.set(w,h,d)
    else {pose.position.y=-1;pose.scale.setScalar(.001)}
    pose.updateMatrix()
    brush.setMatrixAt(j,pose.matrix)
  }
  function paint(){
    if(!brush){
      brush=new InstancedMesh(new SphereGeometry(.5,11,7),new MeshLambertMaterial(),31)
      brush.frustumCulled=false
      brush.name='Молочная пенка'
      for(let j=0;j<31;j++)brush.setColorAt(j,color.set(j===0?0x30dd86:j===1?0xffc625:cream))
      r.scene.add(brush)
      r.extra.push(brush)
    }
    brush.visible=true
    const reveal=wet>0?strokes-smooth(wet/.9):strokes
    const showGuide=strokes<3&&wet<=0
    spot(0,bar,1.069,center+(patterns[pattern].zones[strokes]??0),showGuide?.062:0,.014,.078)
    spot(1,bar,1.088,center+guide(),showGuide?.032:0,.031,.033)
    // Each pass adds another lobe. Final pass draws a line through them.
    let u=0,v=0
    for(let i=0;i<12;i++){
      const n=i/6,t=i/11,layer=(i%4)/3
      const radius=pattern===0?.016+.049*Math.sin((.16+t*.809)*pi):
        pattern===1?.013+.047*Math.sin(t*.73*pi):.061-.031*t+.012*Math.sin(layer*pi)
      const length=clamp((reveal-n)*6)
      const y=Y+.028+.00017*i
      for(const s of [-1,1]){
        const a=pattern===0?.674:pattern===1?.896-.85*t:.62+.328*layer
        u=radius*(pattern===1?.83:.651)*s
        v=.077-.0131*i+(pattern===2?.014*layer:0)
        spot(3+i*2+(s===1?1:0),u,y,Z+v,radius*1.96*length,.005,pattern===1?.042:.014,s*a)
      }
    }
    const finish=clamp(reveal-2)
    spot(27,0,Y+.031,Z+.096-.083*finish,.009*finish,.008,.173*finish)
    for(let i=0;i<3;i++)spot(28+i,.001,Y+.031,Z+(pattern===1?.086+.011*i:-.083-.013*i),(.032-i*.01)*finish,.008,.021)
    if(wet>0&&strokes<3){
      const offset=clamp(reveal*.5)
      u=.051*(1-.74*offset)*Math.sin(30*reveal)
      v=.075-.141*offset
    }else{u=0;v=.091-.19*finish}
    spot(2,u,1.331,Z+v,wet>0?.012:0,.433,.012)
    brush.instanceMatrix.needsUpdate=true
  }
  function stop(){
    if(active&&strokes===3&&!wet)pattern=(pattern+1)%patterns.length
    active=false
    room=null
    if(brush)brush.visible=false
  }
  const station={x,z,ground:0,station:'foam',
    get prompt(){
      if(!active)return patterns[pattern].menu
      if(strokes===3)return 'Полюбоваться и отойти'
      if(wet>0)return 'Рисунок · '+strokes+' из 3'
      return ready()?'Лить молоко':'Дождитесь метки · '+(strokes+1)+'/3'
    },
    read(g){
      if(!active){
        room=g.room
        elapsed=wet=end=strokes=0;active=true;paint()
        return 'Три раза нажмите, когда жёлтая точка окажется на зелёной метке'
      }
      if(wet>0)return ''
      if(strokes===3){const phrase=patterns[pattern].phrase;stop();return phrase}
      if(!ready())return 'Чуть мимо! Подождите следующего прохода'
      wet=.9;strokes++
      g.sound?.fx?.('click')
      paint()
      return strokes===3?patterns[pattern].name+(pattern===1?' готово!':' готов!'):strokes===1?'Первый слой есть':'Последний штрих!'
    }}
  ;(r.objects??=[]).push(station)
  r.demonstration={stop,advance(dt,p){
    if(!active)return
    if(!p||p.hp<=0||Math.hypot(p.x-x,p.z-z)>1.59||p.hitReaction||p.ragdoll||p.punch>0||p.y>.11||room?.alarm)return stop()
    if(wet>0)wet=Math.max(0,wet-dt)
    else if(strokes===3){end+=dt;if(end>4)return stop()}
    else elapsed+=dt
    paint()
  }}
  r.drill=(c,p)=>{
    if(!active)return false
    c.position.set(...f.point(0,1.728,.747))
    c.lookAt(...f.point(0,1.121,.473))
    return true
  }
}
