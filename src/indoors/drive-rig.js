import {CanvasTexture,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace} from 'three'
import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {text} from './press.js'

const pi=Math.PI,body=0x1374a4,seat=0x24242c,steel=0x6a7074,trim=0x474852

function screen(c,state,value){
  c.fillStyle='#a5c9d5';c.fillRect(0,0,448,252)
  for(let i=0;i<18;i++){
    const x=27*i-18,y=42+17*Math.sin(i*1.831)
    c.fillStyle=['#a2a3a2','#a58869','#c9aa89'][i%3]
    c.fillRect(x,y,28,119)
    c.fillStyle='#e7e2bb'
    for(let j=0;j<3;j++)for(let row=0;row<5;row++)c.fillRect(x+4+j*8,y+7+12*row,5,7)
  }
  c.fillStyle='#968a4f';c.fillRect(0,103,448,149)
  c.fillStyle='#4c575c';c.beginPath();c.moveTo(132,103);c.lineTo(316,103)
  c.lineTo(512,252);c.lineTo(-64,252);c.fill()
  c.fillStyle='#ede8cb';c.fillRect(221,103,6,16);c.fillRect(217,131,12,30);c.fillRect(213,182,21,32)
  for(let i=0;i<5;i++){
    c.fillStyle='#d5a027';c.beginPath();c.arc(42+i*19,67+11*Math.sin(i*.915),37-i*4,0,2*pi);c.fill()
    c.fillStyle='#64351b';c.fillRect(39+i*19,81,5,56-i*6)
  }
  c.fillStyle='#262e30';c.fillRect(333,66,8,105);c.fillRect(298,8,78,143)
  const red=state==='wait',green=state==='go'
  for(let i=0;i<3;i++){
    const c1=red&&i===0?'#ff3e24':green&&i===2?'#21f589':state==='early'&&i===1?'#ffb234':'#484f4e'
    c.fillStyle=c1;c.beginPath();c.arc(337,33+i*46,19,0,2*pi);c.fill()
  }
  c.fillStyle='#212631';c.fillRect(0,197,448,55)
  const line=state==='ready'?'ПРОВЕРКА РЕАКЦИИ':state==='wait'?'ЖДИТЕ':state==='go'?'ЖМИТЕ!':
    state==='early'?'СЛИШКОМ РАНО':state==='late'?'ЕЩЁ РАЗ?':value+' мс'
  text(c,line,224,225,421,'bold 34px Arial',green?0x44e5aa:0xf9eedc)
}

function reaction(room,f,point){
  const canvas=typeof document!=='undefined'&&document.createElement('canvas')
  let ctx,map
  if(canvas){
    canvas.width=448;canvas.height=252
    ctx=canvas.getContext('2d',{alpha:false})
    map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace
  }
  const mesh=new Mesh(new PlaneGeometry(.831,.467),new MeshBasicMaterial({map:map||null}))
  mesh.position.set(...f.point(0,1.359,.303))
  mesh.rotation.y=f.yaw
  mesh.name='Тренажёр реакции'
  room.scene.add(mesh);room.extra.push(mesh)
  const state=mesh.userData
  let wait=0,elapsed=0,attempt=0,g=null
  function step(next){
    state.phase=next
    if(map){screen(ctx,next,state.ms);map.needsUpdate=true}
  }
  const reset=()=>{g=null;step('ready')}
  reset()
  const o={...point,ground:0,get prompt(){
    switch(state.phase){
    case 'wait':return 'Жди зелёного'
    case 'go':return 'Старт!'
    case 'ready':return 'Проверить реакцию'
    default:return 'Попробовать ещё раз'
    }
  },read(game){
    if(state.phase==='wait'){
      g=null;step('early')
      return 'Фальстарт. Пассажир уже ждёт, а светофор ещё думает.'
    }
    if(state.phase==='go'){
      state.ms=Math.max(1,Math.round(elapsed*1000))
      state.best=Math.min(state.ms,state.best??Infinity)
      step('done');g=null
      return 'Реакция · '+state.ms+' мс. Лучшее время за визит · '+state.best+' мс.'
    }
    g=game
    elapsed=0
    wait=1.637+(((room.seed+Math.imul(++attempt,157))>>>0)%223)*.008
    step('wait')
    return 'Дождись зелёного сигнала на экране и снова нажми действие.'
  }}
  ;(room.objects??=[]).push(o)
  const advance=(dt,p)=>{
    if((state.phase!=='wait'&&state.phase!=='go')||!(dt>0))return
    const player=g?.player||p
    if((player&&(Math.hypot(player.x-o.x,player.z-o.z)>1.55||player.ragdoll))||g?.room?.alarm){reset();return}
    elapsed+=dt
    if(state.phase==='wait'&&elapsed>=wait){
      elapsed=0
      step('go')
      if(g?.settings?.audio&&!globalThis.document?.hidden)g.sound?.fx?.('click')
    }else if(state.phase==='go'&&elapsed>2.65){
      step('late');g=null
    }
  }
  room.demonstration={advance,stop:reset}
}

export function drivingRig(room,small){
  const {width:w,depth:d}=room
  const side=w/2,z=small?1.478:-d/2+3.928
  const f=display(room,side,z,-pi/2)
  const L=small?1.248:1.877
  f.block(0,L*.5,1.17,L)
  f.box(body,0,.171,L*.5,1.071,.243,L)
  f.box(body,0,.758,.119,1.077,1.488,.217)
  f.box(seat,0,1.359,.25,.913,.543,.098)
  f.box(trim,0,.868,.314,.948,.181,.286)
  for(const s of [-1,1]){
    f.box(body,.513*s,.651,.356,.072,.804,.718)
    f.box(steel,.097*s,.36,.489,.119,.052,.164,0,0,.344)
    f.rod(seat,.351*s,.467,.651,.048,.367,.048,0,0,.319)
    f.ball(trim,.351*s,.639,.712,.094,.095,.096)
  }
  f.rod(trim,0,.846,.587,.067,.314,.067,0,0,pi/2)
  for(let i=0;i<18;i++){
    const a=pi*i/9
    f.box(seat,.195*Math.cos(a),.894+.193*Math.sin(a),.673-.061*Math.sin(a),.044,.076,.048,0,a,-.267)
    if(i%6===0)f.box(steel,.091*Math.cos(a),.893+.092*Math.sin(a),.671-.036*Math.sin(a),.182,.022,.037,0,a,-.211)
  }
  f.rod(seat,0,.895,.68,.119,.069,.119,0,0,1.28)
  for(const s of [-1,1]){
    f.rod(blackDial, s*.151,.967,.478,.139,.035,.139,0,0,pi/2)
    for(let i=0;i<9;i++){
      const a=i*pi/8
      f.box(0xd6e0d9,s*.151+.053*Math.cos(a),.966+.051*Math.sin(a),.498,.021,.005,.006,0,a)
    }
    f.box(0xc73527,s*.151-.013,.983,.497,.054,.008,.007,0,-.959)
  }
  if(!small){
    f.box(trim,0,.391,1.248,.433,.266,.446)
    f.box(seat,0,.546,1.242,.551,.131,.513,0,0,.15)
    f.box(seat,0,.867,1.511,.583,.749,.162,0,0,.212)
    for(const s of [-1,1]){
      f.box(trim,.251*s,.901,1.436,.096,.691,.136,0,0,.212)
      f.rod(steel,.073*s,1.218,1.589,.017,.106,.017,0,0,.212)
    }
    f.box(seat,0,1.316,1.606,.291,.156,.132)
  }
  plaque(f,-.515,.625,.742,.091,.121,'У',0xb23b21)
  const point=small?{x:side-.754,z:z-1.29}:{x:side-1.163,z:z-1.08}
  reaction(room,f,point)
}
const blackDial=0x171f25
