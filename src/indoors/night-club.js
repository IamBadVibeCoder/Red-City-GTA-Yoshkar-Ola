import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {curtain} from './inn-fabric.js'
import {both,gold,ink,ivory,lit} from './inn-fit.js'
import {pillar} from './night-wall.js'
import {dance} from './night-dance.js'

const pi=Math.PI,cyan=0x40d8dd
function cassette(k,x,y){
  k.box(0x261d2a,x,y,.177,1.278,.833,.061)
  for(const s of both){
    k.lamp(0xf5c644,x,y+s*.388,.21,1.197,.028,.026)
    k.lamp(0xf5c644,x+s*.591,y,.21,.03,.797,.026)
    k.lamp(0xfa8556,x,y+s*.154,.21,.677,.022,.026)
    for(let i=0;i<16;i++){
      const a=i*pi/8
      k.box(0xffc33a,x+s*.296+.158*Math.cos(a),y+.158*Math.sin(a),.219,.027,.077,.022,0,a,0,false)
    }
  }
}
function radio(k,x,y){
  k.box(0xcd773b,x,y,.324,.548,.319,.203)
  for(const s of both){
    k.rod(ink,x+s*.147,y,.433,.171,.033,.171,0,0,pi/2)
    k.rod(0x6a463c,x+s*.147,y,.462,.119,.025,.119,0,0,pi/2)
    k.box(0x272326,x+s*.224,y+.19,.32,.022,.128,.021)
  }
  k.box(ink,x,y+.237,.32,.484,.035,.021)
}
function lights(k,h,p){
  const stone=p.code==='stone'
  const color=p.accent,blue=stone?0xcf52eb:p.code==='moon'?0xbd7fff:cyan
  k.rod(ink,0,h-.291,1.34,.056,6.628,.056,0,pi/2)
  k.rod(ink,0,h-.595,1.34,.053,6.628,.053,0,pi/2)
  for(let i=-9;i<=9;i++)k.rod(ink,.347*i,h-.445,1.34,.025,.464,.025,0,i%2?.791:-.791)
  for(let i=-2;i<=2;i++){
    if(!i)continue
    const u=i*1.41
    k.rod(ink,u,h-.69,1.34,.037,.239,.037)
    k.rod(0x362936,u,h-.797,1.34,.268,.414,.268,0,0,-.653)
    k.rod(i%2?color:blue,u,h-.962,1.467,.234,.035,.234,0,0,-.653)
    k.lamp(i%2?color:blue,u,h-.975,1.473,.169,.045,.161)
  }
  // Facets are individually tinted; no reflection map or extra light.
  const y=h-.961,x=-1.98
  k.rod(ink,x,h-.326,3.718,.014,.657,.014)
  k.ball(0x948ba6,x,y,3.718,.693,.693,.693)
  const shades=[0xf7deee,0x403f67,0x9888be,0xddd2e5,blue]
  for(let i=-4;i<=4;i++){
    const b=i*.29,r=.337*Math.cos(b),n=Math.max(5,Math.round(23*Math.cos(b)))
    for(let j=0;j<n;j++){
      const a=j*2*pi/n
      k.box(shades[(j*31+17*(i+4))%5],x+r*Math.sin(a),y+.337*Math.sin(b),3.718+r*Math.cos(a),
        .083,.087,.011,a,0,-b)
    }
  }
}
function speaker(k,x,y){
  k.box(0x17141c,x,y,.61,.759,1.576,.639)
  for(const s of both){
    const high=y+s*.375
    k.rod(0x403644,x,high,.948,.629,.041,.629,0,0,pi/2)
    k.rod(0x160f21,x,high,.972,.589,.044,.589,0,0,pi/2)
    k.rod(0x362646,x,high,1.004,.446,.029,.446,0,0,pi/2)
    k.ball(0x1e1b21,x,high,1.059,.172,.163,.147)
  }
}

export function club(room){
  const p=room.profile,stone=p.code==='stone',moon=p.code==='moon',loft=p.code==='loft'
  const h=room.height,w=room.width,d=room.depth
  const k=display(room,w*.5,0,-pi/2)
  const bright=stone?0xecd289:p.accent
  k.box(0x241c29,0,h*.5,.034,d,h,.067)
  k.box(0x49384a,0,.114,.781,7.597,.227,1.518)
  k.box(0x211c2c,0,.241,.782,7.62,.038,1.552)
  k.lamp(bright,0,.184,1.544,7.525,.022,.018)
  k.block(0,.768,7.604,1.569)
  for(let i=-6;i<=6;i++){
    for(let j=0;j<7;j++){
      const a=Math.sin(i*12.3+j*57.17)
      const c=stone?a>.45?0x734766:0x493853:moon?a>.61?0x554458:0x443353:a>.46?0x414758:0x312d4c
      k.box(c,i*.54,.004,1.813+.539*j,.526,.01,.524)
    }
  }
  for(const s of both){
    const x=s*2.519
    speaker(k,x,1.039)
    if(stone||moon){
      curtain(room.fabric,k,stone?0x9b2827:0x742439,s*3.569,.23,1.349,h-.433,true)
      k.rod(gold,s*3.569,2.139,.311,.773,.08,.431)
    }
    if(stone){
      pillar(room,w*.5-2.85,s*4.04)
      if(s<0)for(let j=0;j<7;j++){
        const u=(j-3)*.875
        k.rod(0xcb9250,u,h-.417,.256,1.194,.118,1.025,0,0,pi/2)
        k.rod(0x891f33,u,h-.347,.333,1.181,.119,1.074,0,0,pi/2)
      }
    }else if(moon){
      cassette(k,x,2.676)
      radio(k,s*1.518,.518)
    }else if(loft){
      k.rod(0x42596d,s*3.412,h-.29,3.328,.295,6.611,.295,0,0,pi*.5)
      k.lamp(cyan,s*3.414,h-.441,3.278,.055,.038,6.327)
    }
    k.lamp(bright,s*1.926,2.274,.186,.039,1.874,.04)
    if(!stone){
      k.rod(ink,s*3.379,1.714,.398,.165,2.962,.165)
      k.lamp(0xd677ed,s*3.379,1.735,.511,.054,2.977,.054)
    }
    // Warm seats on one side, dance floor on the other. The central
    // corridor stays clear from the stage all the way to the entrance.
    k.lamp(bright,s*3.521,.024,3.486,.017,.024,3.783)
    k.box(0x241827,s*4.854,1.744,.061,1.605,3.277,.149)
    for(let i=0;i<13;i++)k.box(i%2?0x704d42:0x49353b,s*(4.121+i*.118),1.745,.182,.047,3.219,.038)
    plaque(k,s*4.843,2.084,.247,1.376,.857,moon?'КАССЕТЫ':stone?'СЦЕНА':loft?'ГОЛОС':'ТАНЦЫ',0x2a2330,p.bpm+' BPM')
  }
  lights(k,h,p)
  k.box(0x37283b,0,.739,.882,3.49,.973,.769)
  for(let i=-13;i<=13;i++){
    const count=Math.floor(3.2+4*Math.sin(i*.569)**2)
    for(let j=0;j<count;j++)k.lamp(j>5?0xff648e:j>3?0xffc44a:stone?0x9756ed:0x49cdbd,i*.121,.375+j*.105,1.286,.097,.068,.015)
    k.box(0x534c52,i*.112,1.253,.883,.028,.093,.088)
  }
  for(const s of both){
    k.rod(ink,s*.916,1.24,1.061,.537,.033,.537)
    k.rod(0x3c353b,s*.916,1.26,1.061,.502,.029,.502)
    k.rod(ivory,s*.916,1.281,1.061,.126,.019,.126)
  }
  k.rod(ink,.11,1.42,.97,.019,.44,.019)
  k.rod(ink,.11,1.662,.91,.041,.171,.041,0,0,1.409)
  k.ball(0xaba2a3,.11,1.69,.815,.072,.077,.077)
  dance(room,k)
}
