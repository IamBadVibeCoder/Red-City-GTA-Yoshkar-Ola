import {MeshBasicMaterial,PlaneGeometry,TorusGeometry} from 'three'
import {desk,display} from './retail-fixtures.js'
import {marker} from './essen-displays54.js'
import {prop,scorecard,trial} from './sport-trial.js'
import {css} from './press.js'

const pi=Math.PI,turn=pi/2,both=[-1,1]
const blue=0x1374be,sky=0x44acd9,navy=0x162650,honey=0xf5c846,white=0xf6f1e4
const pink=0xd53880,lilac=0x765ad7,green=0x229265,black=0x161b2a

export function entertainment54(t){
  if(t?.source!=='essen54')return
  const p={family:'essenGames',evidence:'part',blind:true,linear:true,grid:1.55}
  if(t.name==='VR Zone')return {...p,code:'vr54',w:8.834,d:7.744,h:4.811,tiles:0x5c5b61,
    accent:0x343381,color:0x3f4356,rib:0xbdbec8,ceiling:0x626778}
  if(t.name==='Остров Сокровищ')return {...p,code:'ostrov54',w:22.42,d:20.55,h:5.614,
    tiles:0x53a1ce,accent:0x2a88c2,color:0x9bd3e3,rib:0xaeb4b6,ceiling:0x838991}
}

function panorama(f,id,w,h){
  f.label('reef'+id,512,201,(g,W,H)=>{
    g.fillStyle='#87ccdf';g.fillRect(0,0,W,H)
    function oval(c,x,y,u,v){
      g.beginPath();g.ellipse(x,y,u,v,0,0,pi*2);g.fillStyle=css(c);g.fill()
    }
    for(let i=0;i<13;i++)oval(white,44*i,0,45,19+i%3*6)
    for(let i=0;i<8;i++){
      const x=(139*i+17*id)%W,y=(19*i+23*id)%68+44
      const color=[blue,0x9a478b,honey,pink][(i+id)%4]
      oval(color,x,y,15,7)
      oval(color,x+14,y,4,9)
      oval(white,x-8,y-1,3,3)
      oval(navy,x-9,y-1,1.8,1.8)
      oval(white,x-22,y-5,1.9,1.9)
      oval(white,x-25,y-13,2.4,2.4)
    }
    for(let i=0;i<17;i++){
      const x=34*i
      const color=[0x7488bb,0x3859a3,0x2488b7,0x9875ca][(i+id)%4]
      for(let j=0;j<3;j++)oval(color,x+j*9,H,9,38+(i*4+j*9+id)%30)
    }
    for(let i=0;i<13;i++)oval(0xefd291,44*i,H,44,12+i%3*6)
  },0,h*.5,.062,w,h,true)
}

function lattice(f,w,h){
  for(const s of both)f.box(white,s*w/2,h*.5,0,.098,h,.098)
  for(const y of [.14,h*.5,h])f.box(white,0,y,0,w,.083,.086)
  for(let i=0;i<Math.floor(w/.173);i++)f.box(0x7087aa,i*.173-w*.5,.5*h,0,.012,h,.016)
  for(let j=.24;j<h;j+=.182)f.box(0x758cac,0,j,0,w,.014,.013)
}

function chute(r,x,z,side){
  const k=r.kit,y=3.432
  const colors=side>0?[blue,navy]:[pink,honey]
  const entry=z+3.263
  // Tube ribs run along a slope. A dark inner lining and padded exit
  // cushion keep the opening distinct from the visitor aisle.
  for(let j=0;j<12;j++){
    const q=j/11,u=x+side*.584*Math.sin(pi*q),v=z+q*3.2
    const h=y-q*2.569
    k.rod(colors[Math.floor(j/3)%2],u,h,v,1.638,.522,1.638,0,0,.86)
    if(j%3===0)k.rod(white,u,h,v-.06,1.672,.037,1.672,0,0,.86)
  }
  k.rod(colors[0],x,.887,entry,1.688,.27,1.688,0,0,turn)
  k.rod(navy,x,.864,entry+.127,1.467,.098,1.467,0,0,turn)
  k.rod(0x121935,x,.924,entry+.183,1.204,.043,1.204,0,0,turn)
  k.box(lilac,x,.172,entry+.86,1.689,.344,1.36)
  k.box(0xb684cd,x,.359,entry+.86,1.632,.053,1.338)
  r.block(x+side*.247,z+2,2.34,5.789)
}

function play(r){
  const k=r.kit,w=r.width,d=r.depth,h=r.height
  const span=1.309
  for(let ix=-8;ix<=8;ix++)for(let iz=-7;iz<=7;iz++)
    k.box((ix+iz)%2?0x3b83be:0xe9ce8a,ix*span,.008,iz*span,span-.005,.014,span-.005)
  for(const s of both){
    panorama(display(r,s*w/2,0,-s*turn),s+1,d,4.62)
    for(let j=-2;j<=2;j++){
      const z=4.185*j
      k.box(0xecefe9,0,h-.291,z,w,.16,.134)
      k.lamp(0xfffaf0,4.57*s,h-.426,z,5.53,.1,.152)
      k.box(s>0?sky:blue,s*9.826,1.715,z,.286,3.43,.284)
    }
    const a=display(r,s*6.817,-6.122,-s*turn)
    lattice(a,6.91,3.43)
    a.block(0,.098,7.263,.336)
    for(let j=-3;j<=3;j++){
      for(let i=0;i<4;i++)a.ball([pink,honey,blue,green,sky][(i+j+5)%5],j*.722,.533+.21*(i%2),-.718-.558*i,.66,.656,.65)
    }
    a.box(sky,0,.281,-1.567,7.086,.558,3.108)
    a.block(0,-1.613,7.1,3.146)
    a.box(white,0,3.451,-1.561,6.817,.103,3.176)
    const b=display(r,s*8.367,-2.62)
    lattice(b,3.145,3.42)
    chute(r,s*5.193,-5.157,s)
    for(const z of [-8.15,-3.3,1.523,7.173]){
      k.box(white,s*3.086,2.509,z,.111,4.908,.124)
      k.box(blue,s*3.086,.817,z,.313,1.634,.322)
      r.block(s*3.086,z,.329,.347)
    }
  }
  // Checkerboard safety mat, inflatable castle and shallow ball pit.
  k.box(blue,-7.051,.473,4.236,6.029,.926,4.711)
  k.box(0xd84468,-7.056,.964,4.164,5.619,.158,4.298)
  for(const i of [-1,0,1])for(const s of both){
    const x=-7.038+i*2.562,z=4.236+s*1.976
    k.rod(i?sky:blue,x,2.058,z,.692,2.571,.69)
    k.ball(i?honey:sky,x,3.489,z,.902,.904,.902)
    k.box(0x226bac,x,2.913,z,2.606,.406,.437)
    k.box(0x2f926b,x,1.396,z,2.606,.354,.431)
  }
  r.block(-7.051,4.228,7.767,4.817)
  k.box(blue,6.7,.261,5.814,6.13,.53,5.427)
  for(const s of both){
    k.box(white,6.7+2.99*s,.69,5.814,.19,.57,5.501)
    k.box(white,6.7,.69,5.814+2.607*s,6.076,.57,.204)
  }
  for(let j=-7;j<=7;j++)for(let i=-6;i<=6;i++){
    const c=[0xdc3f43,green,pink,honey,sky,blue][(i*i+3*j*j+i+j+92)%6]
    k.ball(c,6.71+.379*j,.726+Math.sin(j*13+i*19)*.083,5.814+.382*i,.422,.41,.432)
  }
  r.block(6.7,5.814,6.322,5.715)
  desk(r,blue,white,3.46,true)
  const wall=-d/2
  k.box(blue,0,2.271,wall+.045,6.33,2.353,.09)
  marker(r,'ОСТРОВ СОКРОВИЩ',0,2.419,wall+.098,5.967,1.151,0,blue,'ИГРОПАРК')
  marker(r,'БУДНИ',0,.49,r.zCounter+.38,2.69,.404,0,blue,'1 час   •   700 ₽')
}

function headset(f,u,h,v){
  f.box(black,u,h,v,.342,.166,.203)
  for(const s of both){
    f.box(0x323642,u+s*.075,h,v+.107,.118,.123,.073)
    f.lamp(0x816dfb,u+s*.075,h,v+.149,.049,.028,.021)
    f.box(black,u+s*.161,h,v-.107,.031,.083,.255)
  }
  f.box(0x2b2b35,u,h+.085,v-.073,.06,.025,.27)
}

// A short original timing challenge on the demonstration panel. It is
// independent of tickets and does not change saved balances or inventory.
function challenge(r){
  const f=display(r,4.28,.473,-turn)
  f.box(black,0,1.517,-.008,2.87,2.209,.103)
  f.lamp(0x273b4d,0,1.581,.059,2.779,2.061,.042)
  f.box(black,0,.464,.264,2.857,.916,.779)
  f.block(0,.302,2.907,.827)
  const score=scorecard(r,f,'VR Zone',0,2.076,.136,1.97)
  f.lamp(0x7ad983,0,1.339,.106,.611,.379,.012)
  for(const x of [-1.12,-.576,0,.576,1.12])f.lamp(0x829dae,x,1.143,.107,.039,.159,.012)
  const cursor=prop(r,'Луч',new PlaneGeometry(.085,.621),new MeshBasicMaterial({color:0xffffff}))
  cursor.rotation.y=f.yaw
  const circle=prop(r,'Лазерный прицел',new TorusGeometry(.112,.014,5,16),new MeshBasicMaterial({color:0xffbb27}))
  circle.rotation.y=f.yaw
  const state={phase:'idle'}
  let elapsed=0,points=0,tries=0,offset=0
  function redraw(){
    offset=1.106*Math.cos((2.64+.27*points)*elapsed)
    cursor.position.set(...f.point(offset,1.36,.137))
    circle.position.set(...f.point(offset,1.36,.156))
  }
  trial(r,{x:2.17,z:.473},state,{
    reset(){
      elapsed=points=tries=0
      score('Поймай луч','ПРОБНАЯ ИГРА')
      redraw()
    },
    prompt(){return state.phase==='play'?'Поймать луч':'Пробная игра'},
    press(cue){
      if(state.phase!=='play'){
        elapsed=points=tries=0
        state.phase='play';redraw()
        score('0 из 3','ПОПАДИ В ЗЕЛЁНУЮ ЗОНУ')
        return 'Нажимайте в зелёной зоне. Три попадания за пять попыток'
      }
      const hit=Math.abs(offset)<.306
      tries++
      if(hit)points++
      cue.note(hit?7:0)
      if(points===3||tries===5){
        state.phase='result'
        const title=points===3?'Все три!':'Ещё раз?'
        score(title,points+' ИЗ 3')
        return title
      }
      elapsed=0;redraw()
      score(points+' из 3','ПОПЫТОК ОСТАЛОСЬ   '+(5-tries))
      return hit?'Попадание':'Мимо'
    },
    step(dt){if(state.phase==='play'){elapsed+=dt;redraw()}}
  })
}

function vr(r){
  const k=r.kit,z=r.zCounter
  desk(r,0x353975,white,2.52)
  headset(display(r,0,z),.651,1.104,.167)
  for(const s of both){
    const x=-2.815+s*.591
    k.box(black,x,.334,.228,1.047,.669,1.266)
    k.box(0x364373,x,.754,.144,.826,.24,.836)
    k.box(black,x,1.121,-.306,.831,1.204,.21,0,0,-.139)
    k.box(0x303454,x,1.659,-.369,.548,.426,.238)
    k.box(black,x,.839,1.018,1.074,.96,.197,0,0,.144)
    k.lamp(0x6549ff,x,1.303,1.082,1.048,.058,.176)
    k.lamp(0x6549ff,x,.388,1.113,1.012,.045,.089)
    for(const a of both){
      k.box(black,x+a*.449,.926,.229,.105,.147,.891)
      k.lamp(0x554dfb,x+a*.449,.996,.244,.079,.026,.87)
    }
    headset(display(r,x,.161),0,1.019,.203)
    k.box(black,x,2.264,-.665,1.111,.69,.1)
    k.lamp(0x4e6fb8,x,2.264,-.605,1.039,.592,.023)
    for(let i=0;i<7;i++)k.lamp(i%2?0x717bec:0x9ac4fa,x+.132*(i-3),2.19+i%3*.083,-.587,.099,.071,.018)
    k.box(black,x,1,-.675,.131,2,.106)
    k.lamp(0xfffbef,2.364*s,4.61,.12,.143,.126,6.202)
  }
  r.block(-2.817,.174,2.342,2.31)
  k.box(0x343381,0,2.72,-3.754,5.417,1.373,.1)
  marker(r,'VR Zone',0,2.739,-3.694,5.254,1.218,0,0x343381,'АТТРАКЦИОНЫ')
  k.lamp(0x5c5eff,0,.651,z+.387,2.381,.045,.061)
  challenge(r)
}

export function essenGameRoom(r){
  if(r.profile.code==='vr54')vr(r)
  else play(r)
}
