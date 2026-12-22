import {sign} from './finish.js'
import {desk,display} from './retail-fixtures.js'
import {css,text} from './press.js'

const pi=Math.PI,sides=[-1,1]
export const ink=0x202328,graphite=0x3e454d,aluminium=0xc4c6c8,white=0xf5f2ee
export function bouquet(k,x,y,z,h=.46){
  const scale=h/.46
  k.rod(0xe4ddca,x,y+.095*scale,z,.143*scale,.19*scale,.143*scale)
  for(let i=0;i<11;i++){
    const a=pi*.763*i,d=scale*(i%3)*.039
    const u=d*Math.sin(a),v=d*Math.cos(a),e=(.438-.02*(i%4))*scale
    k.box(0x405636,x+u/2,y+e*.5,z+v/2,.01*scale,e,.01*scale,a,0,.138)
    k.box(0x59744b,x+u,y+.289*scale,z+v,.039*scale,.13*scale,.017*scale,a,0,.61)
    k.rod(i%3?white:0x9b3631,x+u,y+e,z+v,.048*scale,.064*scale,.048*scale,a,0,.21)
  }
}
export function armchair(r,f,x,z,seat=0xc8ad85,person=-1){
  f.block(x,z,.949,.894)
  f.box(ink,x,.117,z,.809,.115,.728)
  f.box(seat,x,.288,z,.912,.283,.786)
  f.box(seat,x,.414,z+.043,.643,.118,.63)
  f.box(seat,x,.653,z-.363,.892,.565,.165,0,0,-.074)
  f.box(seat,x,.663,z-.249,.657,.545,.112,0,0,-.171)
  for(const s of sides)f.box(seat,x+s*.409,.469,z+.024,.198,.452,.815)
  if(person<0)return
  const [px,,pz]=f.point(x,0,z+.073)
  ;(r.waiting??=[]).push({x:px,z:pz,yaw:pi-f.yaw,variant:person,speed:0,seated:.475,phone:true,phase:.712})
}
export function lounge(r,f,x,z,seat,person=19){
  for(const i of sides)armchair(r,f,x+i*1.019,z,seat,i===1?person:-1)
  f.block(x,z+.416,.848,.613)
  for(const i of sides)for(const j of sides)f.rod(graphite,x+i*.363,.212,z+.416+j*.252,.033,.422,.033)
  f.box(graphite,x,.426,z+.416,.831,.026,.594)
  f.box(0xafc2c2,x,.451,z+.416,.869,.025,.62)
  for(let i=0;i<3;i++){
    const a=.132*i
    f.box(white,x+.174,.48+i*.016,z+.44,.197,.014,.286,a)
    f.box(i%2?graphite:r.accent,x+.174,.487+i*.016,z+.44,.188,.003,.271,a)
  }
  bouquet(f,x-.192,.471,z+.397,.365)
}

// Printed city campaign. The winding river, trees, skyline and fictional
// models are drawn into the same atlas as the counter labels.
export function panorama(r,f,x,y,z,w,v){
  const c=v.shape.color
  f.box(ink,x,y,z,w+.077,w*.507+.073,.092)
  f.label('motor-banners-'+v.key,472,236,(g,W,H)=>{
    const sunset=v.price>15500
    const gradient=g.createLinearGradient(0,0,0,H)
    gradient.addColorStop(0,sunset?'#2a294b':'#354c65')
    gradient.addColorStop(.58,sunset?'#eba978':'#95b8c5')
    gradient.addColorStop(.61,sunset?'#a6958e':'#c7dadb')
    gradient.addColorStop(1,sunset?'#eabb82':'#354a58')
    g.fillStyle=gradient;g.fillRect(0,0,W,H)
    function dot(x,y,r,c){g.fillStyle=css(c);g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()}
    dot(390,85,32,0xffe6a3)
    const shape=(c,...p)=>{
      g.fillStyle=css(c);g.beginPath();g.moveTo(p[0],p[1])
      for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
      g.closePath();g.fill()
    }
    for(let i=0;i<31;i++){
      const x=-7+i*16,h=109+(i*961%29),c=i%3?0x3e3745:0x564653
      g.fillStyle=css(c);g.fillRect(x,h,17,144-h)
      shape(c,x,h,x+8,h-12,x+16,h)
      g.fillStyle='#ffcb74'
      for(let j=0;j<2;j++)g.fillRect(x+5+j*7,h+5,3,7)
    }
    for(const x of [271,303,375]){
      g.fillStyle='#493849';g.fillRect(x,82,16,66)
      shape(0x413342,x-2,84,x+8,45,x+18,84)
      dot(x+8,95,5,0xffcf82)
    }
    shape(0x212635,0,184,W,168,W,H,0,H)
    shape(c,77,197,72,162,100,150,149,113,251,109,312,145,388,159,402,191,360,198,120,204)
    shape(0x1e292f,118,149,156,120,248,116,298,145)
    shape(0xe4f6ff,315,150,389,163,397,176,363,174)
    shape(0xd0d1d1,287,145,343,151,269,150,94,157)
    shape(0x20212a,198,117,199,151,194,151,190,117)
    for(const x of [143,329]){dot(x,192,27,0x15151a);dot(x,192,15,0x99a3ad);dot(x,192,6,0x4e5057)}
    text(g,v.name,24,41,292,'italic 900 39px Arial',white,'left')
    text(g,'ОСЕНЬ  •  ЙОШКАР-ОЛА',27,77,243,'bold 16px Arial',0xffda98,'left')
  },x,y,z+.053,w,w*.5,false)
}

export function reception(r,subtitle,wood=false,max=4.02){
  const {kit:k,zCounter:z,width:w,height:h,depth:d,accent:c}=r
  const width=Math.min(w*.41,max)
  desk(r,wood?0x946852:graphite,wood?0x39393f:white,width)
  if(wood)for(let i=-Math.floor(width/.26);i<=Math.floor(width/.26);i++)
    k.box(i%3?0x8e5e45:0x724934,i*.126,.378,z+.379,.1,.547,.037)
  else k.box(c,0,.394,z+.386,width-.075,.415,.029)
  k.lamp(0xffeddb,0,.739,z+.53,width-.089,.047,.021)
  bouquet(k,width*.347,1.016,z-.02)
  const frame=Math.min(w-.451,Math.max(3.21,width*1.315)),y=Math.min(h-.656,2.573)
  k.box(c,0,y,-d/2+.116,frame,.943,.174)
  sign(r,0,y,-d/2+.208,frame-.097,.868,0,c,r.scene.name,subtitle)
  for(const i of sides){
    k.box(0x949799,i*(frame*.5-.026),.98,-d/2+.048,.052,1.96,.07)
    k.box(c,i*(width*.5-.036),.508,z+.408,.094,.92,.162)
  }
}

export function coffeeStand(r,f,x,z){
  f.block(x,z,.852,.713)
  f.box(ink,x,.857,z,.824,1.71,.676)
  f.box(graphite,x,.888,z+.346,.771,1.597,.042)
  f.box(ink,x,.829,z+.372,.531,.545,.061)
  f.box(0xb9bec1,x,.549,z+.423,.531,.064,.209)
  f.rod(white,x,.662,z+.451,.094,.143,.094)
  for(let i=-2;i<=2;i++){
    f.rod(i%2?0xd4b982:0xa5c7d6,x+i*.123,1.254,z+.392,.056,.031,.056,0,0,pi/2)
  }
  f.lamp(0xfceecc,x,1.34,z+.388,.619,.073,.031)
  sign(r,...f.point(x,1.513,z+.381),.663,.194,f.yaw,ink,'Кофе')
  f.box(ink,x,.975,z+.434,.115,.178,.085)
}
export function posterWall(r,x,z,angle,v,w=2.8){
  panorama(r,display(r,x,z,angle),0,1.95,.065,w,v)
}
