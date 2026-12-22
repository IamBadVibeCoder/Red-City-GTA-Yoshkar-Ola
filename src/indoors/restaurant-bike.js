import {display} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {nearby} from './refreshment.js'

const pi=Math.PI,sides=[-1,1]
const rubber=0x292321,leather=0x241d19,black=0x171719,chassis=0x413730,
  steel=0x969da4,shine=0xe9f3ff,blue=0x325379,pearl=0xffeed9,trim=0xdbc0a0,gold=0xd29645

// Both mudguards and the tyres use a swept cross-section. The decorative
// cruiser is fixed to a floor stand; it has no drivetrain or physics body.
function sweep(m,f,x,y,v,start,end,count,profile){
  let row
  for(let i=0;i<=count;i++){
    const a=start+(end-start)*i/count,c=Math.cos(a),s=Math.sin(a)
    const next=profile.map(([radius,z,color])=>m.point(color,...f.point(x+c*radius,y+s*radius,v+z)))
    if(row)for(let j=1;j<row.length;j++)m.quad(row[j-1],row[j],next[j],next[j-1])
    row=next
  }
}

function link(f,c,x,y,X,Y,z,diameter){
  f.rod(c,(x+X)/2,(y+Y)/2,z,diameter,Math.hypot(X-x,Y-y),diameter,0,Math.atan2(x-X,Y-y))
}
function wheel(m,f,x,y,v,front){
  const fillet=front?.068:.084
  sweep(m,f,x,y,v,0,2*pi,32,[[.207,-.047,chassis],[.235,-fillet,rubber],[.274,-fillet,black],
    [.298,-.048,rubber],[.312,-.022,rubber],[.312,.022,rubber],[.298,.048,rubber],
    [.272,fillet,black],[.239,fillet,rubber],[.204,.048,black],[.207,-.047,chassis]])
  sweep(m,f,x,y,v,0,2*pi,28,[[.223,-.045,steel],[.221,.056,steel],[.209,.057,shine],
    [.198,.047,steel],[.198,-.044,steel],[.223,-.045,shine]])
  sweep(m,f,x,y,v,front?.469:.21,front?3.194:3.26,23,
    [[.324,-.084,chassis],[.386,-.086,trim],[.402,-.047,pearl],[.403,.044,pearl],[.392,.083,trim],
      [.371,.101,pearl],[.363,.106,front?blue:pearl],[.329,.104,front?blue:rubber],[.319,.072,rubber],[.324,-.084,black]])
  f.rod(steel,x,y,v,.198,.187,.198,0,0,pi/2)
  f.rod(black,x,y,v+.109,.169,.028,.169,0,0,pi/2)
  f.rod(shine,x,y,v+.134,.082,.054,.082,0,0,pi/2)
  f.rod(chassis,x,y,v+.156,.046,.026,.046,0,0,pi/2)
  for(let i=0;i<18;i++){
    const a=i*pi/9,b=a+(i%2?.294:-.294)
    link(f,i%2?steel:shine,x+.085*Math.cos(a),y+.085*Math.sin(a),x+.206*Math.cos(b),y+.206*Math.sin(b),v+.017,.006)
    if(i%2===0)f.rod(0x5d5851,x+.071*Math.cos(a),y+.071*Math.sin(a),v+.13,.016,.027,.016,0,0,pi/2)
  }
  if(front){
    sweep(m,f,x,y,v+.065,0,2*pi,25,[[.137,-.009,steel],[.137,.01,shine],[.092,.01,steel],[.092,-.008,chassis]])
    for(let i=0;i<17;i++){
      const a=i*pi*2/17
      f.rod(chassis,x+.116*Math.cos(a),y+.116*Math.sin(a),v+.078,.013,.012,.013,0,0,pi/2)
    }
  }
}

function tank(m,f,v,profile,center){
  let previous
  for(const [x,y,a,b] of profile){
    const row=[]
    for(let j=0;j<20;j++){
      const n=j*pi*.1
      const color=center?(j===4||j===6?blue:j<4||j>16?pearl:trim):
        j===5||j===16?0x764527:j<4||j>16?0x4c3b2e:leather
      row.push(m.point(color,...f.point(x,y+a*Math.cos(n),v+b*Math.sin(n))))
    }
    if(previous)m.strip(previous,row)
    previous=row
  }
}
export function cruiser(m,f){
  const v=.717
  for(const s of sides)wheel(m,f,s*.792,.386,v,s===1)
  for(const u of [-.792,.792]){
    f.box(black,u,.088,v,.109,.029,.126)
    f.box(chassis,u,.127,v,.087,.033,.12)
  }
  for(const s of sides){
    const z=v+.119*s
    link(f,black,-.796,.376,.071,.203,z,.053)
    link(f,black,-.747,.392,-.246,.676,z,.039)
    link(f,steel,-.476,.311,-.587,.633,z,.061)
    for(let i=0;i<9;i++)link(f,shine,-.543-i*.004,.506+i*.012,-.547-i*.004,.511+i*.012,z,.079)
    link(f,black,-.363,.663,.44,.764,z,.056)
    link(f,black,.417,.212,.482,.832,z,.041)
    link(f,black,.373,.192,-.217,.226,z,.056)
    link(f,steel,.793,.356,.403,1.048,z,.033)
    link(f,steel,.794,.365,.617,.683,z,.064)
    link(f,shine,.772,.406,.659,.602,z+.028,.016)
    link(f,chassis,.459,.886,.375,1.081,z,.056)
    link(f,steel,.383,1.069,.307,1.206,z,.034)
    link(f,shine,.306,1.206,.173,1.246,z,.03)
    link(f,rubber,.22,1.233,.096,1.248,z,.046)
    link(f,steel,.145,1.244,.086,1.342,z,.012)
    f.ball(steel,.077,1.367,z,.076,.081,.043)
    f.box(shine,.075,1.375,z+.022,.053,.039,.017,0,.151)
    const u=.084+s*.112
    const a=-s*.443
    f.box(black,u,.488,v,.203,.341,.227,0,a)
    for(let j=-4;j<=4;j++){
      f.box(j%2?steel:chassis,u-.031*j*Math.sin(a),.489+.031*j*Math.cos(a),v+.103,.196,.013,.044,0,a)
    }
    f.box(steel,u-.153*Math.sin(a),.489+.153*Math.cos(a),v,.189,.044,.276,0,a)
    f.rod(steel,u,.329,v+.041,.147,.275,.147,0,0,pi/2)
  }
  for(const [radius,depth,c] of [[.244,.126,steel],[.206,.149,rubber],[.174,.165,shine],[.142,.18,steel],[.057,.196,black]]){
    f.rod(c,.109,.522,v+depth,radius,.045,radius,0,0,pi/2)
  }
  for(const s of sides){
    const y=.229+s*.048,z=v+.188+s*.041
    link(f,steel,s>0?-.99:-.667,y,.044,y,z,.075)
    link(f,shine,s>0?-.99:-.667,y+.017,.044,y+.017,z+.033,.012)
    link(f,steel,.044,y,.314,y+.129,z,.056)
    link(f,black,.265,.321,.269,.268,z+.058,.035)
    f.box(rubber,.317,.244,z+.054,.134,.027,.07)
  }
  f.box(pearl,-.259,.443,v,.239,.278,.222,0,.131)
  f.box(blue,-.259,.427,v+.114,.159,.033,.021,0,.157)
  f.box(shine,-.413,.614,v,.15,.046,.256,0,-.418)
  f.box(0xc42819,-1.147,.489,v,.103,.124,.119,0,-.426)
  f.rod(steel,.572,.884,v,.176,.173,.176,0,pi/2)
  f.rod(shine,.654,.884,v,.151,.02,.151,0,pi/2)
  f.ball(0xffe69f,.67,.887,v,.041,.134,.134)
  f.ball(0xff8234,.644,.733,v+.137,.057,.049,.044)
  f.rod(steel,.273,.988,v,.064,.043,.064)
  tank(m,f,v,[
    [-.153,.735,.008,.01],[-.103,.754,.067,.067],[-.011,.777,.103,.118],
    [.177,.814,.142,.159],[.291,.838,.132,.157],[.397,.836,.096,.105],[.437,.812,.025,.023]],true)
  tank(m,f,v,[
    [-.917,.841,.004,.014],[-.892,.846,.057,.119],[-.639,.839,.067,.148],[-.564,.821,.051,.157],
    [-.479,.753,.072,.16],[-.358,.706,.082,.142],[-.286,.705,.069,.139],[-.175,.729,.052,.1],[-.139,.736,.009,.021]],false)
}


const marquee={
  B:['1110','1001','1001','1110','1001','1001','1110'],
  I:['111','010','010','010','010','010','111'],
  G:['0111','1000','1000','1011','1001','1001','0111'],
  C:['0111','1000','1000','1000','1000','1000','0111'],
  H:['1001','1001','1001','1111','1001','1001','1001'],
  A:['0110','1001','1001','1111','1001','1001','1001'],
  O:['0110','1001','1001','1001','1001','1001','0110'],
}
function neon(f){
  // Bulbs drawn once into the sign atlas. No dynamic point lights.
  f.label('chicago-broadway',692,154,(g,w,h)=>{
    g.fillStyle='#78482c';g.fillRect(0,0,w,h)
    let u=17
    for(const c of 'BIG CHICAGO'){
      if(c===' '){u+=23;continue}
      const rows=marquee[c]
      for(let j=0;j<7;j++)for(let i=0;i<rows[j].length;i++){
        if(rows[j][i]==='0')continue
        const x=u+7+i*13.4,y=20+j*19
        g.fillStyle='#d99549';g.fillRect(x-7,y-10,15,20)
        const light=g.createRadialGradient(x,y,2,x,y,10)
        light.addColorStop(0,'#ffffee')
        light.addColorStop(.52,'#fff6b8')
        light.addColorStop(1,'#e99e3b')
        g.fillStyle=light
        g.beginPath();g.arc(x,y,7.5,0,2*pi);g.fill()
      }
      u+=(rows[0].length+1)*13.4
    }
  },0,2.123,.192,3.66,.657,false)
}
function wall(r,f){
  const h=r.height
  f.box(0xd29964,0,h*.5,.02,r.depth,h,.035)
  for(let i=0;i<24;i++){
    const y=.089+.168*i
    for(let j=-13;j<=13;j++){
      const u=j*.461+(i%2?.227:0)
      if(Math.abs(u)<2.64&&(u<.157+.249*Math.sin(i*.566)||y<1.17+.401*Math.sin(j)))continue
      f.box([0x8c4a2d,0x79391e,0x593120,0x9c5e38][(j+16+i+(j*i&3))%4],u,y,.047,.442,.152,.025)
    }
  }
  for(const s of sides){
    for(let i=0;i<10;i++)f.box(rubber,s*(i+.5)*.266,h*.5,.09,.017,h,.021)
    for(let i=0;i<3;i++){
      const x=s*(2.791+1.236*i)
      f.box(black,x,1.656,.112,.851,1.184,.093)
      f.box(0x501e14,x,1.656,.17,.784,1.112,.037)
      f.rod(gold,x,1.679,.202,.701,.018,.701,0,0,pi/2)
      f.rod(rubber,x,1.685,.214,.669,.02,.669,0,0,pi/2)
      f.rod(gold,x,1.688,.227,.303,.021,.303,0,0,pi/2)
      f.box(gold,x,1.194,.197,.473,.083,.01)
    }
  }
  for(let i=0;i<5;i++)f.box(rubber,0,.116+i*.806,.092,5.251,.027,.039)
  for(let i=0;i<11;i++){
    const u=(i-5)*.354,y=2.776+.215*Math.cos(i*2.347)
    f.rod(rubber,u,(h+y)/2,.341,.012,h-y,.012)
    f.rod(black,u,y,.341,.069,.081,.069)
    f.lamp(0xffcd6b,u,y-.083,.341,.05,.101,.051)
  }
  f.box(0x472510,0,2.123,.127,3.736,.731,.105)
  neon(f)
  f.box(chassis,0,.037,.657,2.89,.073,1.021)
  f.lamp(0xffc467,0,.036,1.176,2.866,.017,.024)
  f.block(0,.582,2.911,1.206)
}

// The player remains at the interaction spot. The portrait uses one short-
// lived actor with the same outfit. Capture the scene alone without the HUD.
function booth(r,f){
  const [x,,z]=f.point(0,0,2.046)
  const waiting=r.waiting??=[]
  const lamp=r.lights.find(l=>l.isPointLight)
  const previous=lamp&&{pos:lamp.position.clone(),strength:lamp.intensity,color:lamp.color.clone()}
  let pose,time=0,ordinal=0
  function stop(){
    if(!pose)return
    const n=waiting.indexOf(pose.actor)
    if(n>=0)waiting.splice(n,1)
    if(lamp){
      lamp.position.copy(previous.pos)
      lamp.intensity=previous.strength
      lamp.color.copy(previous.color)
    }
    delete pose.room.photoSpot
    pose=null
  }
  const station={x,z,ground:0,station:'cruiser',
    get prompt(){return pose?'Сохранить фото в альбом':'Позировать у мотоцикла'},
    read(g){
      const room=g.room
      if(!nearby(g,room,station)||!room.objects.includes(station)||(pose&&room!==pose.room))return ''
      if(!pose){
        const [u,,v]=f.point(-1.804,0,1.139)
        const actor={x:u,z:v,yaw:ordinal%2?.807:.976,speed:0,appearance:'Даня',portrait:true,
          outfit:g.player.outfit,barber:g.player.barber,diningDani:true,hp:100,seatLOD:0,
          variant:0,phase:.457,task:{kind:'listen',weight:0,phase:0},snapshot:ordinal%2?0:1}
        waiting.unshift(actor)
        if(lamp){
          lamp.position.set(...f.point(-.868,2.167,3.126))
          lamp.color.set(0xfff0da)
          lamp.intensity=9.249
        }
        pose={g,actor,room,px:g.player.x,pz:g.player.z,angle:ordinal++%2}
        room.photoSpot=station
        time=0
        return ''
      }
      try{
        let pic
        try{pic=g.snapshot?.(false)}catch{return 'Снимок не сохранился'}
        if(!pic||!Array.isArray(g.photos))return 'Снимок не сохранился'
        g.photos.unshift({pic,label:'Большое Чикаго · Мотоцикл',at:g.minutes})
        g.photos.length=Math.min(8,g.photos.length)
        g.sound?.fx?.('shutter')
        g.save()
        return 'Снимок у мотоцикла добавлен в альбом'
      }finally{stop()}
    }}
  ;(r.objects??=[]).push(station)
  r.demonstration={stop,advance(dt,p){
    if(!pose)return
    time+=dt
    const {g,room,px,pz}=pose
    if(time>18||!p||g.room!==room||room.alarm||p.hp<=0||p.hitReaction||p.punch>0||p.y>.08||
      Math.hypot(p.x-px,p.z-pz)>.16||p.ragdoll||g.raid||g.photo||g.dialogue||g.cinema)stop()
  }}
  r.drill=c=>{
    if(!pose)return false
    const a=pose.angle
    c.position.set(...f.point(.438+.846*a,1.361-.638*a,3.854+.072*a))
    c.lookAt(...f.point(-.255,1.164,.596))
    c.fov=2*Math.atan(Math.max(.453,.811/c.aspect))*180/pi
    return true
  }
}

export function photoBike(r,f){
  const cover=r.cushions??=surface(r,'Фотозона и обивка')
  wall(r,f)
  cruiser(cover,f)
  booth(r,f)
}
