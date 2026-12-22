import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {text} from './press.js'
import {metronome} from './sport-rhythm.js'
import {pi,white,ink,blue,chrome,red,sides} from './sport-floor.js'

const shell=0xd5d9d9,navy=0x284766,ash=0xc6a881
function partition(r,x,z,w,d){
  r.block(x,z,w,d)
  r.kit.box(shell,x,r.height/2,z,w,r.height,d)
  r.kit.box(navy,x,.17,z,w+.024,.34,d+.024)
}
// Eight places on either side and ten on the far wall. Crests and strips
// repeat in team colours. Every bench is a separate solid object.
function seats(f,n,color){
  const w=n*.594
  f.block(0,.348,w,.705)
  f.box(color,0,1.255,.054,w,1.665,.1)
  for(const z of [.206,.384,.562])f.box(ash,0,.473,z,w,.071,.165)
  f.box(ash,0,1.91,.182,w,.036,.32)
  for(let i=0;i<n;i++){
    const u=(i-(n-1)*.5)*.594
    f.box(white,u,1.794,.118,.165,.074,.032)
    f.box(chrome,u,1.616,.144,.032,.036,.094)
    f.box(chrome,u,1.648,.197,.025,.089,.027)
    if(i%3===1){
      f.box(0x515968,u,.62,.374,.401,.23,.297)
      f.box(ink,u,.715,.377,.041,.161,.313)
      f.box(0x939593,u,.774,.377,.043,.031,.17)
    }
    if(i%3===0)f.box(ink,u,.211,.365,.071,.438,.501)
  }
}
function changingRooms(r){
  const back=r.depth/2,step=8.28
  for(const s of sides){
    for(let i=0;i<=3;i++)partition(r,s*(3.46+i*step),(back+1.91)/2,.144,back-1.91)
    for(let i=0;i<3;i++){
      const n=s<0?3-i:i+4,x=s*(3.46+(i+.5)*step)
      const tee=(n%2?navy:0x912f30),f=display(r,x,1.94,pi)
      for(const q of sides){
        partition(r,x+q*(step+1.93)/4,1.94,(step-1.93)/2,.159)
        f.box(tee,q*1.022,1.247,.018,.131,2.494,.234)
        f.box(tee,q*2.503,1.211,.092,2.764,.059,.014)
        seats(display(r,x+q*(step/2-.078),5.113,-q*pi/2),8,tee)
      }
      f.box(shell,0,2.961,0,2.132,1.157,.159)
      plaque(f,0,2.627,.109,2.136,.459,'РАЗДЕВАЛКА  '+n,tee)
      seats(display(r,x,back,pi),10,tee)
      r.kit.box(0x849298,x,.009,5.17,step-.155,.016,6.239)
    }
  }
}

function briefing(r,vip){
  const back=-r.depth/2,x=vip?17.85:-15.54,width=vip?17:15.36
  const f=display(r,x,back),label=vip?'ГОСТЕВАЯ':'ПРЕСС-ЦЕНТР',z=-1.87
  for(const s of sides){
    partition(r,x+s*width/2,(z+back)/2,.148,z-back)
    partition(r,x+s*(width+2.18)/4,z,(width-2.18)*.5,.148)
    f.box(navy,s*(width/2-1.617),1.35,.067,2.43,2.653,.126)
  }
  f.box(shell,0,2.971,z-back,2.231,1.137,.162)
  plaque(f,0,2.646,z-back+.098,2.532,.471,label,blue)
  if(!vip){
    f.block(0,1.464,6.31,1.025)
    f.box(navy,0,.405,1.464,6.312,.803,.981)
    f.box(ash,0,.839,1.464,6.362,.065,1.036)
    for(let j=0;j<4;j++)for(let i=-4;i<=4;i++){
      const a=i*.963,y=1.136+j*.526
      f.box((i+j)%2?blue:white,a,y,.049,.961,.523,.065)
      f.box((i+j)%2?white:blue,a,y,.091,.336,.073,.028)
    }
    for(const i of [-2,0,2]){
      f.box(ink,i,.914,1.643,.112,.096,.186)
      f.box(chrome,i,1.128,1.577,.021,.452,.024,0,0,-.389)
      f.box(ink,i,1.334,1.471,.079,.084,.144)
    }
    plaque(f,0,2.105,.131,3.951,.746,'ДРУЖБА',navy,'ЙОШКАР-ОЛА')
  }else{
    f.box(0x212735,0,1.886,.086,4.067,2.026,.111)
    pitch(f,1.886,.147,3.961,1.934)
  }
  const rows=vip?5:3
  for(let j=0;j<rows;j++)for(const s of sides){
    const z=(vip?1.197:3.156)+.859*j
    f.block(s*2.963,z,3.758,.683)
    for(let i=0;i<5;i++){
      const u=s*(1.46+i*.746)
      f.box(vip?0x803635:blue,u,.437,z,.613,.126,.537)
      f.box(vip?0x803635:blue,u,.777,z+.23,.622,.691,.104,0,0,.086)
      f.box(ink,u,.183,z,.08,.374,.432)
    }
  }
}

// An original painted view through the far end of the player tunnel.
// The outdoor mesh is loaded by the normal door interaction at the sill.
function pitch(f,y,v,w,h){
  f.label('druzhba-field',512,384,(c,W,H)=>{
    c.fillStyle='#b8c5cc';c.fillRect(0,0,W,H)
    c.fillStyle='#76847c';c.fillRect(0,84,W,137)
    for(let x=0;x<W;x+=9){
      c.fillStyle=['#7b8844','#87944c','#af903f'][x%5%3]
      c.fillRect(x,64+22*Math.sin(x*5),13,94)
    }
    c.fillStyle='#8c8a83';c.fillRect(0,98,W,109)
    for(let i=0;i<19;i++)for(let j=0;j<82;j++){
      c.fillStyle=i>13?'#b84033':i>6?'#edf0e3':'#275290'
      if(j%17)c.fillRect(j*6.28,104+i*5.12,5.03,4.09)
    }
    c.fillStyle='#ac5343';c.fillRect(0,207,W,177)
    c.fillStyle='#589452';c.fillRect(0,214,W,75)
    c.fillStyle='#deded5'
    for(const i of [211,242,285,301,317,341,368])c.fillRect(0,i,W,2)
    c.fillRect(255,214,3,71)
  },0,y,v,w,h,false)
}
function tunnel(r){
  const gate=r.door.b?.doors?.find(d=>d.fieldEntrance&&d.tenants.includes(r.tenant))
  if(!gate)return
  const x=5.61,z=-r.depth/2,length=6.49,f=display(r,x,z)
  for(const s of sides){
    partition(r,x+s*1.889,z+length/2,.213,length)
    for(const y of [.387,.514,1.637])f.box(y===.514?red:blue,s*1.767,y,length/2,.043,.078,length)
    f.box(chrome,s*1.652,.962,length/2,.072,.062,length)
    for(const u of [.307,3.21,6.24])f.box(chrome,s*1.703,.869,u,.147,.19,.037)
  }
  f.box(navy,0,3.148,length/2,3.722,.717,length)
  f.box(0x61776a,0,.015,length/2,3.564,.024,length)
  for(const v of [.713,2.618,4.57,6.24])f.lamp(0xe9fafa,0,2.764,v,2.109,.064,.186)
  for(const v of [1.056,2.971,4.872])for(const s of sides)
    f.box(0xe2db8a,.186*s,.03,v,.491,.014,.086,.636*s)
  plaque(f,0,2.935,length+.08,3.724,.724,'ВЫХОД НА ПОЛЕ',navy,'↑  ИГРОКИ И ТРЕНЕРЫ')
  pitch(f,1.391,.099,3.542,2.789)
  r.canopy=(u,v)=>Math.abs(u-x)<2.023&&v<z+length+.14?2.708:r.height-.133
  r.fieldGate={x,z:z+.59,door:gate,entry:{x,z:z+2.16,yaw:pi}}
}
function lobby(r){
  // The chest-height signs are duplicated on the corridor side so that a
  // visitor returning from the field can identify the street entrance.
  const exit=display(r,0,r.depth/2,pi)
  plaque(exit,0,2.944,.115,4.73,.491,'К УЛИЦЕ МАШИНОСТРОИТЕЛЕЙ',navy)
  for(const s of sides){
    const wall=display(r,3.376*s,5.164,-s*pi/2)
    for(const y of [.44,2.581])wall.box(y<1?blue:red,0,y,.034,6.404,.075,.042)
    const u=1.62*s
    plaque(wall,u,1.975,.081,2.692,.499,s>0?'ПОЛЕ  ↑':'ПРЕСС-ЦЕНТР  ↑',navy)
    plaque(wall,u,1.418,.081,2.692,.487,s>0?'РАЗДЕВАЛКИ  4–6':'РАЗДЕВАЛКИ  1–3',blue)
    wall.box(navy,-u,1.544,.039,2.144,1.533,.076)
    wall.label('druzhba-poster'+s,362,260,(c,w,h)=>{
      c.fillStyle=s>0?'#006785':'#164780';c.fillRect(0,0,w,h)
      c.strokeStyle='#d2ede6';c.lineWidth=3
      for(let j=0;j<8;j++){
        c.beginPath()
        c.ellipse(10,195,54+23*j,28+14*j,-.29,0,Math.PI*2)
        c.stroke()
      }
      text(c,s>0?'ДРУЖБА':'ЙОШКАР-ОЛА',w*.52,39,w*.92,'bold italic 39px Arial',white)
      text(c,s>0?'12':'2026',w*.728,139,w*.492,'bold italic 96px Arial',white)
      c.fillStyle='#cc4539';c.fillRect(117,204,245,47)
      text(c,s>0?'ЛЁГКАЯ АТЛЕТИКА':'МАРИЙ ЭЛ',242,228,206,'bold 24px Arial',white)
    },-u,1.544,.081,2.073,1.467)
  }
}
export function underStand(r){
  lobby(r)
  changingRooms(r)
  briefing(r,false)
  briefing(r,true)
  tunnel(r)
  metronome(r,0)
}
