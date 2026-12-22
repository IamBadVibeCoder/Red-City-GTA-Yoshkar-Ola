import {AdditiveBlending,BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,DoubleSide} from 'three'
import {evidenceAt} from '../story/evidence.js'

const ivory=0xfff0cc,dark=0x18202d,brass=0xc89b57,steel=0xc8d4d7

// Seven-segment stencil on enamel, paper and the edge of a brass ticket.
// Keep the strokes slightly proud of their substrate to prevent flicker.
function stencil(k,x,y,z,text,s,color){
  const pattern={0:'abcedf',1:'bc',2:'abged',3:'abcgd',4:'fgbc'}
  const strokes={a:[0,-2],b:[1,-1],c:[1,1],d:[0,2],e:[-1,1],f:[-1,-1],g:[0,0]}
  for(let i=0;i<text.length;i++)for(const key of pattern[text[i]]){
    const [dx,dz]=strokes[key]
    k.box(color,x+s*(dx+(i-(text.length-1)/2)*3),y,z+dz*s,(dx?.44:1.88)*s,.003,(dx?1.82:.42)*s)
  }
}

function sale(k){
  k.box(0xb2895a,0,.117,0,.609,.228,.424)
  k.box(0xd0a367,0,.24,0,.628,.038,.431)
  k.box(0x926746,0,.261,0,.012,.008,.428)
  for(const side of [-1,1]){
    k.box(0xf3cb90,side*.244,.263,0,.057,.009,.43)
    k.box(0xf3cb90,side*.244,.12,.213,.057,.236,.006)
  }
  k.box(ivory,0,.125,.218,.236,.103,.005)
  for(let i=0;i<18;i++)k.box(dark,(i-8.5)*.009,.12,.222,i%3?.004:.006,.076,.003)
  // Two sales photographs, same car and puddle. The leaf is on the
  // same side as the reflection in both images.
  for(const side of [-1,1]){
    const x=side*.144
    k.box(ivory,x,.274,0,.24,.009,.321)
    k.box(0x44647a,x,.28,-.027,.221,.006,.22)
    k.box(0x9ab3bb,x,.286,.031,.176,.004,.059)
    k.box(0x96283a,x,.289,-.05,.174,.008,.039)
    k.box(0x96283a,x-.01,.289,-.079,.088,.008,.049)
    k.box(0x3e5364,x-.012,.295,-.083,.076,.004,.028)
    for(const i of [-1,1])k.rod(dark,x+i*.054,.295,-.031,.034,.007,.034)
    k.ball(0xebbc47,x+.05,.296,.026,.023,.013,.036,.69)
    stencil(k,x-.036,.283,.119,'12',.012,dark)
    k.box(0x9d1c26,x+.054,.284,.118,.074,.006,.012)
  }
  return .307
}

function punch(k){
  // The missing mechanical punch sits in the open suitcase. Rounded
  // moving lever, rubber tip, toothed die, guide rail and roll of stubs.
  k.box(0x744837,0,.062,.015,.529,.117,.398)
  k.box(dark,0,.122,.015,.504,.023,.376)
  k.box(0x754533,0,.243,-.231,.522,.311,.048,0,0,-.31)
  k.box(0x283140,0,.244,-.206,.49,.28,.011,0,0,-.31)
  for(const i of [-1,1]){
    k.box(brass,i*.187,.098,.219,.054,.048,.014)
    k.rod(steel,i*.153,.135,-.18,.023,.06,.023,0,1.57)
  }
  k.box(0x361f1d,0,.064,.253,.171,.029,.026)
  k.box(0xe4c584,.089,.147,.024,.219,.024,.304)
  for(let j=0;j<4;j++)k.box(0x9b3c23,.089,.162,-.081+.065*j,.17,.004,.01)
  k.rod(0xe5ce94,.089,.189,-.112,.105,.209,.105,0,1.571)
  k.ball(0x86523c,.196,.19,-.112,.009,.054,.054)
  k.box(0xe5bd50,-.119,.158,.029,.127,.046,.258)
  k.box(steel,-.119,.181,.076,.101,.016,.097)
  k.box(0xe9aa2f,-.119,.211,-.074,.12,.099,.063)
  k.box(0xe4b040,-.119,.262,.011,.133,.036,.249,0,0,-.28)
  k.rod(steel,-.119,.239,-.067,.049,.156,.049,0,1.571)
  k.box(dark,-.119,.29,.118,.155,.049,.078,0,0,-.28)
  for(const s of [-1,0,1])k.rod(steel,-.119+s*.031,.222,.056,.016,.054,.016)
  stencil(k,.092,.166,.142,'0',.009,dark)
  return .392
}

function tag(k){
  k.box(0x732f34,0,.028,0,.37,.036,.263,.124)
  k.box(0x315645,0,.052,0,.31,.027,.221,-.08)
  k.rod(0x997130,.021,.076,.032,.175,.023,.155)
  k.rod(brass,.021,.09,.032,.157,.007,.137)
  k.rod(0x5d4520,.021,.097,-.012,.025,.004,.023)
  stencil(k,.021,.098,.043,'3',.014,dark)
  for(let i=0;i<11;i++)k.ball(brass,.021-.103*i/10,.095,-.012-.116*i/10,.018,.019,.018)
  for(const s of [-1,1])k.rod(steel,-.081,.067,-.136+s*.004,.067,.007,.067)
  k.rod(0x315645,-.081,.074,-.136,.044,.009,.044)
  return .129
}

function finalPlate(k){
  k.box(0x45535b,0,.024,0,.463,.041,.308)
  k.box(0xe4d6bc,0,.048,0,.444,.009,.289)
  k.box(0x2d4556,0,.056,0,.422,.009,.268)
  k.box(0xe3d3b8,-.113,.062,0,.124,.006,.207)
  stencil(k,-.113,.068,0,'0',.031,0x243849)
  stencil(k,.074,.066,0,'40',.034,ivory)
  for(const i of [-1,1])for(const j of [-1,1])k.rod(steel,i*.193,.068,j*.116,.016,.009,.016)
  return .088
}

function buds(k){
  for(const s of [-1,1]){
    const x=s*.127,z=s*.026-.054
    k.rod(0x356142,x*.5,.06,z+.075,.012,.208,.012,0,0,1.58)
    k.ball(0x448558,x*1.14,.056,z+.073,.042,.026,.102,.41*s)
    const c=s<0?0xefaa82:0xf7dec2
    for(let i=0;i<8;i++){
      const a=i*Math.PI*.25
      k.ball(i%2?c:0xec8d83,x+.038*Math.cos(a),.067,z+.041*Math.sin(a),.057,.069,.059,a)
    }
    k.ball(c,x,.098,z,.067,.041,.067)
  }
  k.box(0xd54753,0,.095,.073,.193,.014,.028,.231)
}

function chips(k){
  for(let i=0;i<5;i++){
    const x=(i-2)*.059,z=i%2?.037:-.035,y=.029+i*.014
    for(let j=0;j<7;j++){
      const a=2*Math.PI*j/7
      k.box(ivory,x+.022*Math.sin(a),y,z+.022*Math.cos(a),.004,.003,.008,a)
    }
    for(const s of [-1,0,1])k.box(dark,x+s*.006,y+.001,z,.002,.002,.014)
  }
}

export function evidenceProp(k,id){
  switch(id){
    case 'd08-g1':return sale(k)
    case 'd13-g3':return punch(k)
    case 'd46-g3':return tag(k)
    case 'd57-g4':return finalPlate(k)
    case 'd04-g3':
      k.box(ivory,-.07,.064,.021,.161,.006,.096)
      stencil(k,-.07,.071,.02,'12',.017,0x9c2121)
      return .084
    case 'd10-g3':
      for(let i=0;i<5;i++)k.rod(dark,.044+i*.05,.039,.037,.014,.006,.014)
      return .181
    case 'd36-g3':
      buds(k)
      k.rod(brass,.14,.054,.106,.066,.01,.066)
      k.rod(0x4c3a2a,.14,.06,.106,.036,.006,.036)
      k.box(brass,.14,.054,.032,.024,.014,.126)
      k.box(brass,.156,.054,-.02,.049,.014,.021)
      return .153
    case 'd56-g3':
      for(let i=0;i<8;i++)k.rod(steel,.057+i*.018,.047,.067,.059,.009,.059,0,1.571)
      k.box(0xf0dda8,.137,.055,-.095,.177,.019,.118)
      stencil(k,.137,.073,-.095,'40',.021,dark)
      return .174
    case 'd42-g4':chips(k);return .119
    case 'd18-g1':return .149
    default:return 0
  }
}

// A glint at the item's surface instead of another screen label. Its colour
// follows the relevant handset. The mesh belongs to this one clue only.
export function glint(group,id,height){
  const pair=evidenceAt(id)
  if(!pair)return
  const geometry=new BufferGeometry()
  const vertices=[]
  for(let j=0;j<8;j++){
    vertices.push(0,0,0)
    for(let i=j;i<=j+1;i++){
      const radius=i%2?.162:1
      vertices.push(Math.cos(i*.25*Math.PI)*radius,Math.sin(i*.25*Math.PI)*radius,0)
    }
  }
  geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
  const material=new MeshBasicMaterial({color:pair.tint,side:DoubleSide,transparent:true,
    depthWrite:false,blending:AdditiveBlending})
  const spot=new Mesh(geometry,material)
  spot.scale.setScalar(.063)
  spot.name='Улика · '+pair.title
  spot.position.set(.079,height+.062,.01)
  group.add(spot)
  group.userData.update=(t,camera,distance)=>{
    spot.visible=distance<20
    if(!spot.visible)return
    const light=Math.max(0,Math.sin(t*4.85))**5
    spot.quaternion.copy(group.quaternion).invert().multiply(camera.quaternion)
    spot.rotateZ(.18+.41*light)
    spot.scale.setScalar(Math.min(height+.052,.063+.103*light))
    spot.material.opacity=.35+.64*light
  }
  return ()=>{spot.removeFromParent();geometry.dispose();material.dispose();delete group.userData.update}
}

// A manual search gives a brief close-up of the actual mesh on the ground.
// No extra wait, modal, or camera lock when something interrupts the action.
export function evidenceLens(g,cam){
  const q=g.goal,p=g.player
  if(!g.searching||!q?.duration||!g.evidence||!evidenceAt(q.id)||g.photo||g.room||
    g.dialogue||p.car||p.scooter||p.ragdoll||p.swimming||p.y>.13||
    g.enemies.length||g.life.wanted||g.life.pending||g.life.inspection)return false
  if(g.life.people.some(n=>(n.x-q.x)**2+(n.z-q.z)**2<.59**2))return false
  if(g.life.cars.some(c=>(c.x-q.x)**2+(c.z-q.z)**2<2.1**2))return false
  const t=1-g.searching/q.duration
  const large=q.id==='d08-g1'||q.id==='d13-g3'
  const ground=Math.max(0,g.world.floor(q.x,q.z,0)||0)
  const yaw=.55-.095*t
  const back=large?.525:.346
  const offset=q.id==='d08-g1'?.268:q.id==='d13-g3'?.141:.052
  const x=q.x+back*Math.sin(yaw),z=q.z+back*Math.cos(yaw)
  if(g.world.blocked(x,z,.11,ground))return false
  cam.position.set(x,ground+offset+(large?1.063:.773)-.039*t,z)
  cam.lookAt(q.x,ground+offset,q.z)
  cam.fov=q.id==='d13-g3'?46:q.id==='d42-g4'?28:q.id==='d36-g3'?41:large?39:36
  return true
}
