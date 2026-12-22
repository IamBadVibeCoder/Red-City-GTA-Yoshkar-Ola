import {BoxGeometry,BufferGeometry,Color,DynamicDrawUsage,Float32BufferAttribute,Mesh,MeshLambertMaterial} from 'three'
import {display} from './retail-fixtures.js'
import {shade} from './light.js'
import {text} from './press.js'

const sides=[-1,1],pi=Math.PI
const black=0x252327,brass=0xc09753,ivory=0xf6f2e7,chrome=0x99a3ae
const melodies=[
  ['Вечерний рейс',[0,4,7,9,7,4,2]],
  ['За рекой',[9,7,4,2,4,7,0]],
  ['Пересадка',[4,5,7,12,11,7,4]],
  ['Листопад',[12,9,7,5,4,2,0]]
]
const offsets=[0,.198,.409,.697,.853,1.083,1.379]

// Real 88-note keyboard from A0 to C8. The keyboard is one mesh with a few
// vertex rows changing height. Keys, note names and sound use the same MIDI
// numbering, where note 60 means piano(0) in the game's Soundscape.
function keyboard(room,f){
  const unit=new BoxGeometry(),attributes=unit.attributes,positions=[],colors=[],normals=[],indices=[]
  const color=new Color(),anchors=new Map()
  const step=.0236
  let whites=0
  for(let note=21;note<=108;note++){
    const dark=[1,3,6,8,10].includes(note%12),start=positions.length,base=start/3
    color.set(dark?0x28272b:ivory)
    const u=(whites-(dark?26:25.5))*step
    if(!dark)whites++
    for(let i=0;i<attributes.position.count;i++){
      const x=attributes.position.getX(i),y=attributes.position.getY(i),z=attributes.position.getZ(i)
      // Local +v faces out towards the player, world -x on the right wall.
      positions.push(...f.point(u+(dark?.013:.0226)*x,(dark?.827:.803)+.031*y,(dark?.439:.476)+(dark?.109:.185)*z))
      normals.push(-attributes.normal.getZ(i),attributes.normal.getY(i),attributes.normal.getX(i))
      colors.push(color.r,color.g,color.b)
    }
    for(const i of unit.index.array)indices.push(i+base)
    if(note>=60&&note<=72)anchors.set(note-60,start)
  }
  unit.dispose()
  const attr=new Float32BufferAttribute(positions,3).setUsage(DynamicDrawUsage)
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',attr)
  geometry.setAttribute('normal',new Float32BufferAttribute(normals,3))
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  const mesh=new Mesh(geometry,shade(new MeshLambertMaterial({vertexColors:true}),room.lighting))
  mesh.name='Клавиатура фортепиано'
  room.scene.add(mesh)
  room.extra.push(mesh)
  let down=-1
  function move(note,height){
    const i=anchors.get(note)
    if(i===undefined)return
    for(let j=i+1;j<i+72;j+=3)attr.array[j]=positions[j]-height
    attr.addUpdateRange(i,72)
  }
  return (key=-1)=>{
    if(key===down)return
    move(down,0)
    move(key,.012)
    down=key
    mesh.userData.key=key
    attr.needsUpdate=true
  }
}

// Only run while the public room is active. No audio context or timer is
// created here. Closing the room, muting or hiding the tab releases the key.
export function etudes(room,f){
  const press=keyboard(room,f)
  const [x,,z]=f.point(0,0,1.929)
  let current=room.seed%melodies.length,game=null,t=0,cursor=0
  const stop=()=>{
    if(!game)return
    game=null
    press()
    globalThis.document?.removeEventListener('visibilitychange',hidden)
  }
  const hidden=()=>{if(globalThis.document?.hidden)stop()}
  const advance=dt=>{
    if(!game)return
    if(globalThis.document?.hidden||game.settings?.audio===false)return stop()
    t+=dt
    if(t>1.782)return stop()
    if(t>=offsets[cursor]){
      const key=melodies[current][1][cursor++]
      press(key)
      game.sound?.piano?.(key)
    }else if(t>offsets[cursor-1]+.144)press()
  }
  const object={x,z,ground:0,prompt:'Сыграть этюд',get caption(){return '«'+melodies[current][0]+'»'},read(g){
    if(game)return this.caption
    if(g?.settings?.audio===false||globalThis.document?.hidden)return 'Звук выключен'
    current=(current+1)%melodies.length
    if(g){
      game=g;t=0;cursor=0
      globalThis.document?.addEventListener('visibilitychange',hidden)
      advance(0)
    }
    return this.caption
  }}
  room.keyboard={advance,stop}
  room.objects.push(object)
}

function score(c,W,H,wide=false){
  c.fillStyle=wide?'#f7efdc':'#f3ead4'
  c.fillRect(0,0,W,H)
  const pitch=wide?10:4
  const lines=wide?2:5
  c.fillStyle='#252229'
  for(let j=0;j<lines;j++){
    const y=(wide?34:27)+j*(wide?79:31)
    for(let i=0;i<5;i++)c.fillRect(10,y+i*pitch,W-20,1)
    for(let i=0;i<14;i++){
      const x=17+(i+.36)*(W-30)/14,v=y+pitch*(2+.5*((i*5+j*3)%7-3))
      c.beginPath();c.ellipse(x,v,pitch*.68,pitch*.51,-.548,0,2*pi);c.fill()
      c.fillRect(x+pitch*.52,v-2.813*pitch,1,2.77*pitch)
    }
  }
  if(!wide)text(c,'ОСЕНЬ',W/2,11,W*.77,'bold 10px Georgia',black)
}

export function upright(room){
  const {width:w,depth:d,profile:p}=room
  const f=display(room,w/2-.078,-d/2+2.996,-pi/2)
  f.box(black,0,.653,.181,1.453,1.238,.331)
  f.box(0x342f31,0,1.017,.347,1.401,.394,.033)
  f.box(0x343032,0,.368,.35,1.396,.534,.03)
  f.box(black,0,1.276,.207,1.496,.054,.416)
  f.box(black,0,.698,.462,1.478,.165,.271)
  f.box(brass,0,.779,.581,1.428,.005,.006)
  f.box(brass,0,1.242,.377,1.426,.009,.006)
  f.box(black,0,.847,.393,.707,.029,.087)
  for(const s of sides){
    f.box(black,.681*s,.811,.478,.123,.052,.23)
    f.box(black,.687*s,.362,.537,.064,.628,.073)
    f.rod(brass,.687*s,.046,.541,.067,.078,.073)
    f.box(ivory,.114*s,1.026,.381,.224,.329,.021,0,0,-.139)
    f.label('piano-book',136,178,(c,W,H)=>score(c,W,H),.114*s,1.026,.393,.212,.313,true,-.139)
  }
  for(const i of [-1,0,1])f.box(brass,i*.067,.085,.419,.038,.019,.181,0,0,-.192)
  f.box(black,0,.413,.959,.642,.077,.367)
  f.box(0x392c2b,0,.491,.959,.658,.102,.382)
  for(const s of sides)for(const a of sides)f.box(black,.262*s,.202,.961+.131*a,.047,.397,.051)
  f.block(0,.307,1.503,.637)
  f.block(0,.971,.689,.442)
  etudes(room,f)
  const wall=display(room,w/2,.295,-pi/2)
  wall.box(oak,0,1.961,.066,2.412,1.069,.072)
  wall.label('piano-score',426,177,(c,W,H)=>score(c,W,H,true),0,1.961,.106,2.327,.996,true)
  const a=display(room,w/2-.8,d/2-1.397,-pi/2)
  if(p.code==='drums'){
    for(let i=-1;i<=1;i++){
      const x=.461*i,y=i?.764:.346,z=i?.173:-.135
      const r=i?.426:.677,axis=i?-.109:pi/2,h=i?.288:.488
      a.rod(0x932a26,x,y,z,r,h,r,0,0,axis)
      for(const s of sides)a.rod(chrome,x,y+s*h*.497*Math.cos(axis),z+s*h*.497*Math.sin(axis),r+.028,.023,r+.028,0,0,axis)
      a.rod(black,x,y+(h*.5+.023)*Math.cos(axis),z+(h*.5+.023)*Math.sin(axis),r*.94,.016,r*.94,0,0,axis)
      if(i){
        a.rod(chrome,x,.378,z,.031,.738,.031)
        a.rod(chrome,x*1.27,.684,z-.269,.027,1.362,.027)
        a.rod(brass,x*1.27,1.289,z-.269,.571,.016,.571,0,.212*i)
      }
    }
    a.block(0,0,1.813,.981)
  }else if(['vocal','acting','concert'].includes(p.code)){
    for(const u of [-.564,.54]){
      a.rod(black,u,.031,0,.453,.053,.453)
      a.rod(black,u,.798,0,.022,1.523,.022)
      a.rod(chrome,u,1.496,.067,.045,.211,.045,0,0,1.788)
      a.ball(black,u,1.512,.175,.094,.1,.097)
      a.block(u,0,.453,.453)
    }
  }
}
const oak=0xb07c4a
