import {BoxGeometry,Matrix4,InstancedMesh,MeshBasicMaterial,MeshLambertMaterial,Color} from 'three'
import {sign} from './finish.js'
import {print} from './press.js'
import {shade} from './light.js'

const wall=0x9b958c,iron=0x3c4041,chrome=0xb4b7b2
const x0=1.775,gate=3.149,back=5.357,z0=-.378,half=1.282
const width=1.56,wing=width*.5
const codes=[0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7d,0x07,0x7f,0x6f]
const scale=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)))
const smooth=v=>v*v*(3-2*v)

function mobile(room,mat,n){
  const mesh=new InstancedMesh(new BoxGeometry(),mat,n)
  mesh.frustumCulled=false
  room.extra.push(mesh)
  room.scene.add(mesh)
  return mesh
}
function steelDoors(room,home){
  const mat=shade(new MeshLambertMaterial(),room.lighting)
  const moving=mobile(room,mat,6)
  const leds=mobile(room,new MeshBasicMaterial(),28)
  const M=new Matrix4()
  const color=new Color()
  let displayed=0,slide=-1
  const digits=level=>{
    if(level===displayed)return
    displayed=level
    let j=0
    // Current level inside the cabin and on the landing. Both use a
    // seven-segment readout visible while the doors are in motion.
    for(const k of [-1,1])for(const i of [0,1]){
      const number=i?level%10:Math.floor(level/10), mask=!i&&number===0?0:codes[number]
      for(let d=0;d<7;d++){
        const horizon=[0,3,6].includes(d),u=d===1||d===2?1:d===4||d===5?-1:0
        const v=d===0?2:d===3?-2:d===6?0:d===1||d===5?1:-1
        const x=gate+k*.136,y=2.511+v*.039,z=z0-k*((i-.5)*.148+u*.049)
        M.makeScale(.014,horizon?.019:.069,horizon?.092:.021).setPosition(x,y,z)
        leds.setMatrixAt(j,M)
        leds.setColorAt(j++,color.set(mask&(1<<d)?0xffc252:0x432d24))
      }
    }
    leds.instanceMatrix.needsUpdate=leds.instanceColor.needsUpdate=true
  }
  digits(home.level)
  const set=f=>{
    if(f===slide)return
    slide=f
    let i=0
    for(const s of [-1,1]){
      const z=z0+s*(wing*.5+.011+f*.79)
      for(const [x,w,h,tone] of [[gate,.099,wing,0x838684],[gate-.053,.012,.025,chrome],[gate+.055,.014,.021,chrome]]){
        M.makeScale(w,2.246,h).setPosition(x,1.138,z+(x===gate?0:-s*(wing*.5-.014)))
        moving.setMatrixAt(i,M)
        moving.setColorAt(i++,color.set(tone))
      }
    }
    moving.instanceMatrix.needsUpdate=moving.instanceColor.needsUpdate=true
  }
  set(0)
  return {set,digits}
}

function marble(context,W,H){
  let seed=2173
  const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
  const tones=['#766963','#685d54','#64554e','#786964','#897a72']
  for(let i=0;i<5;i++){
    const y=i*H/5,h=H/5
    context.fillStyle=tones[i]
    context.fillRect(0,y,W,h)
    for(let n=0;n<11;n++){
      context.lineWidth=random()*3+.32
      context.strokeStyle='rgba(245,224,202,'+(.037+random()*.23)+')'
      context.beginPath()
      let v=y+random()*h
      context.moveTo(0,v)
      for(let j=1;j<=6;j++){
        v+=(random()-.5)*h*.43
        context.lineTo(j*W/6,v)
      }
      context.stroke()
    }
    context.fillStyle='#b9ac9c'
    context.fillRect(0,y,W,1.1)
  }
}
function liftCab(room,home){
  const {kit:k}=room
  const depth=back-gate,X=(back+gate)/2
  k.box(0x47443f,X,.019,z0,depth,.041,half*2)
  k.box(wall,X,2.703,z0,depth,.138,half*2)
  for(const s of [-1,1]){
    k.box(iron,X,2.65,z0+s*.609,1.837,.068,.852)
    k.lamp(0xfff8ea,X,2.606,z0+s*.609,1.746,.038,.798)
    for(let i=0;i<9;i++)k.box(0x8c877f,X+(i-4)*.189,2.579,z0+s*.609,.018,.018,.794)
    for(let i=0;i<4;i++)k.box(0xb8b3a5,X,2.59,z0+s*.609+(i-1.5)*.182,1.735,.02,.018)
    for(let i=0;i<4;i++){
      k.box(i%2?0xa9a8a4:0xa7a6a0,gate+(i+.5)*depth/4,1.313,z0+s*(half-.048),depth/4-.014,2.606,.055)
    }
    k.box(iron,X,.093,z0+s*(half-.086),depth,.158,.061)
    k.box(chrome,X,2.537,z0+s*(half-.068),depth,.116,.112)
  }
  const tone=home.mirny?0x9c9b99:0xb4b5b5
  for(let i=0;i<5;i++){
    k.box(tone,back-.087,1.333,z0+(i-2)*.478,.124,2.604,.467)
  }
  k.rod(chrome,back-.216,1.029,z0,.059,1.918,.059,0,0,Math.PI/2)
  for(const k1 of [-1,1])k.rod(iron,back-.166,1.026,z0+k1*.827,.039,.159,.039,0,Math.PI/2)
  const px=gate+.521,pz=z0+half-.107
  k.box(0x646665,px,1.292,pz,.317,1.432,.068)
  const columns=Math.max(2,Math.ceil(home.levels/10))
  for(let i=0;i<home.levels;i++){
    const x=px+((i%columns)-(columns-1)*.5)*.259/columns
    const y=.809+.107*Math.floor(i/columns)
    k.rod(iron,x,y,pz-.04,.081,.013,.081,0,0,Math.PI/2)
    k.rod(i+1===home.level?0xf9bb56:chrome,x,y,pz-.052,.061,.018,.061,0,0,Math.PI/2)
  }
  for(const k1 of [-1,1])k.box(0x818584,gate+.046,1.193,z0+k1*(wing+.211),.121,2.386,.423)
  k.box(iron,gate,2.484,z0,.232,.404,1.642)
  for(let i=0;i<6;i++)k.box(i%2?iron:chrome,gate-.159+i*.057,.039,z0,.048,.042,width+.026)
}

export function lift(room,home){
  const {kit:k,height:h}=room
  for(const s of [-1,1]){
    const x=(back+x0)*.5,z=z0+s*half
    k.box(home.lining,x,h*.5,z,back-x0,h,.143)
    k.box(0x776a5c,x,.102,z-s*.079,back-x0,.192,.088)
    room.block(x,z,back-x0,.146)
  }
  for(const s of [-1,1]){
    const z=z0+s*(half+wing)*.5
    k.box(home.marble?0x726656:0x74746b,gate-.132,h*.5,z,.216,h,half-wing)
    room.block(gate-.094,z,.313,half-wing+.016)
    if(home.marble)print(room,'lift-stone',111,552,marble,gate-.245,h*.5,z,half-wing-.01,h-.022,-Math.PI/2)
    k.box(iron,gate-.148,1.13,z0+s*(wing+.019),.136,2.316,.064)
    k.box(chrome,gate-.237,1.125,z0+s*(wing+.033),.044,2.312,.029)
  }
  k.box(home.lining,gate-.119,2.941,z0,.244,.635,width+.028)
  k.box(iron,gate-.27,1.215,z0-.997,.073,.301,.157)
  k.lamp(0xefaa3b,gate-.314,1.218,z0-.997,.035,.067,.067)
  k.box(home.lining,back+.015,h*.5,z0,.212,h,2*half)
  room.block(back-.058,z0,.243,2*half)
  sign(room,gate-.257,2.567,z0-.998,.387,.154,-Math.PI/2,0x444749,'ЛИФТ')
  liftCab(room,home)
  const view=steelDoors(room,home)
  const cab=p=>p.x>gate+.389&&p.x<back&&Math.abs(p.z-z0)<half-.183
  const state={x:gate,z:z0,center:(back+gate)*.5,phase:'closed',fraction:0,level:home.level,t:0,target:0,cab}
  state.inside=(x,z)=>x>x0+.15&&z>z0-half&&z<z0+half
  state.blocked=(x,z,r)=>state.fraction<1&&Math.abs(x-gate)<.096+r&&Math.abs(z-z0)<half&&
    Math.abs(z-z0)+r>state.fraction*wing
  state.near=p=>p.x>1.45&&p.x<gate&&Math.abs(p.z-z0)<1.164
  state.call=()=>{
    if(state.phase!=='closed')return false
    state.phase='opening';state.t=0
    return true
  }
  state.select=(index,p)=>{
    if(!cab(p)||state.phase!=='open'||index===home.level||index<1||index>home.levels||!Number.isInteger(index))return false
    state.target=index
    state.phase='closing';state.t=0
    return true
  }
  state.update=(dt,player)=>{
    state.t+=dt
    if(state.phase==='opening'){
      state.fraction=smooth(scale(state.t,.16,.92));view.set(state.fraction)
      if(state.fraction===1){state.phase='open';state.t=0}
    }else if(state.phase==='open'){
      if(state.t>5.7&&!(state.inside(player.x,player.z)&&player.x>gate-.808)){
        state.phase='closing';state.t=0
      }
    }else if(state.phase==='closing'){
      // Reopen if somebody approaches the moving door from the landing.
      if(!state.target&&state.inside(player.x,player.z)&&player.x>gate-.538){
        state.phase='opening';state.t=.16+Math.max(0,.76-state.t)
        return
      }
      state.fraction=1-smooth(scale(state.t,0,.76));view.set(state.fraction)
      if(state.fraction<=0){
        state.phase=state.target?'riding':'closed';state.t=0
      }
    }else if(state.phase==='riding'){
      const delta=state.target-state.level,t=smooth(scale(state.t,.136,.66+.225*Math.abs(delta)))
      view.digits(state.level+Math.round(delta*t))
      if(t>=1)return state.target
    }
    return 0
  }
  return state
}
