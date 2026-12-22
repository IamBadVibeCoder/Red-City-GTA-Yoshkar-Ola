import {caseDisplay} from './glass-case.js'
import {jewelFinish,jewelBase} from './jewel-showroom.js'
import {BoxGeometry,Mesh,MeshPhongMaterial,BufferGeometry,Float32BufferAttribute,MeshStandardMaterial,DoubleSide} from 'three'
import {sign} from './finish.js'
import {lobbyStyle} from './bank-style.js'
import {bankSeat} from './bank-lobby.js'

// The playable layout is fictional. Only finishes in the public reception
// area may be based on photographs. See profile.lobby.evidence.
export function valuablesPlan(door,t){
  const seed=(door.id||0)%3,bank=['bank','financial','money_lender'].includes(t.type)
  const pawn=t.type==='pawnbroker'
  const color=pawn?(/рифор/i.test(t.name)?0x862523:0x363433):0x573648
  const lobby=bank?lobbyStyle(door,t):undefined
  const finish=pawn&&t.petrovaUnit==='pawn'&&door.b.addr==='улица Петрова, 22'?
    {color:0xf2d999,ceiling:0xe9e6d9,rib:0xb4afa3,tiles:0xc7c1af,accent:0x715235,wood:false}:{}
  return {family:'vault',code:(bank?'bank':pawn?'pawn':'jewel')+seed,evidence:'fiction',lobby,
    w:bank?[8.5,10.8,14.4][seed]:[5.72,7.2,8.5][seed],d:bank?[10.4,11.86,13.3][seed]:[7.06,8.61,9.7][seed],
    h:bank?3.65:3.26,accent:bank?lobby.accent:color,color:bank?lobby.color??0xf0f0ea:0xeee7db,wood:!bank||!!lobby?.wood,
    ceiling:bank?0xe1e8ed:0x62544c,rib:bank?0xb9c0c8:0x292124,grid:.605,...finish,...jewelFinish(door,t)}
}
function prop(r,geometry,material,x,y,z){
  const mesh=new Mesh(geometry,material)
  mesh.position.set(x,y,z)
  r.extra.push(mesh)
  r.scene.add(mesh)
  return mesh
}
const gold=0xc99747, black=0x252329, ivory=0xe7d8bd
// Open rings, necklaces and watch faces are packed into a single geometry
// per cabinet. Removing the goods doesn't remove the wooden stand.
function tray(r,x,z,side){
  const positions=[],indices=[],colors=[]
  function band(cx,cy,cz,rx,rz,rim,h,tone,tilt){
    const base=positions.length/3
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8
      for(const [w,y] of [[0,0],[0,h],[rim,h],[rim,0]]){
        const dz=(rz-w)*Math.sin(a)
        positions.push(cx+(rx-w)*Math.cos(a),cy+y+dz*tilt,cz+dz)
        colors.push(...tone)
      }
      for(let j=0;j<3;j++){
        const a=base+4*i+j,b=base+4*((i+1)%16)+j
        indices.push(a,a+1,b,b,a+1,b+1)
      }
    }
  }
  for(let i=0;i<3;i++){
    const zz=(i-1)*.405
    band(.056*side,.036,zz,.128,.145,.013,.011,[1,.56,.14],.13)
    for(let j=0;j<3;j++){
      const bz=zz+.083*(j-1)
      band(-side*.177,.018,bz,.03,.028,.007,.018,i===1?[.78,.74,.72]:[1,.49,.09],.24)
      band(-side*.073,.025,bz,.023,.023,.007,.026,[.92,.66,.28],.36)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new Float32BufferAttribute(colors,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  return prop(r,geo,new MeshStandardMaterial({vertexColors:true,metalness:.27,roughness:.36,side:DoubleSide}),x,.82,z)
}
function cabinet(r,side,index){
  const {kit:k,width:w,depth:d,zCounter:back}=r
  const display=r.profile.jewel
  const x=side*(display?Math.min(1.862,w*.5-1.618):Math.min(2.23,w*.5-.62))
  const z=back+(display?Math.min(2.5,(d-2.23)*.437)+side*(display==='may'?.26:0):Math.min(2.95,(d-2.23)*.45))
  r.block(x,z,.804,1.56)
  if(display){
    jewelBase(r,x,z,side)
    const glass=prop(r,new BoxGeometry(.777,.361,1.522),new MeshPhongMaterial({color:0xbadbe0,specular:0xffffff,
      shininess:78,opacity:.151,transparent:true,depthWrite:false}),x,1.007,z)
    const loot=tray(r,x,z,side)
    loot.position.y=.854
    caseDisplay(r,x,z,side,index,glass,loot)
    return
  }
  k.box(black,x,.08,z,.67,.16,1.41)
  k.box(r.accent,x,.46,z,.76,.61,1.5)
  k.box(gold,x,.765,z,.78,.024,1.53)
  k.box(black,x,.796,z,.78,.045,1.53)
  for(const a of [-1,1]){
    k.box(ivory,x,.845,z+a*.206,.66,.024,.021)
    for(const b of [-1,1])k.rod(gold,x+a*.365,1.026,z+b*.739,.028,.52,.028)
    k.box(gold,x+a*.365,1.281,z,.026,.031,1.51)
    k.lamp(0xffedc1,x+a*.365,1.258,z,.026,.012,1.45)
  }
  const glass=prop(r,new BoxGeometry(.766,.449,1.503),new MeshPhongMaterial({color:0xbadbe0,specular:0xffffff,
    shininess:53,opacity:.235,transparent:true,depthWrite:false}),x,1.053,z)
  const loot=tray(r,x,z,side)
  caseDisplay(r,x,z,side,index,glass,loot)
  // Illuminated wall cases with straps and chains.
  const X=(w*.5-.18)*side
  k.box(black,X,1.51,z,.25,1.94,1.82)
  k.box(ivory,X-side*.144,1.51,z,.04,1.81,1.729)
  for(let row=0;row<3;row++){
    const y=.706+row*.554
    k.box(r.accent,X-side*.161,y,z,.32,.034,1.78)
    k.lamp(0xffedc6,X-side*.24,y+.47,z,.076,.022,1.71)
    for(let j=-2;j<=2;j++){
      const Z=z+j*.326
      k.box((j+row)&1?black:0x825448,X-side*.191,y+.25,Z,.045,.381,.087,0,side*.091)
      k.rod((j+row)&1?gold:0x9ea0a7,X-side*.232,y+.25,Z,.14,.037,.14,0,Math.PI*.5)
      k.rod((j+row)&1?0x1d2129:0xe6ddce,X-side*.256,y+.25,Z,.113,.012,.113,0,Math.PI*.5)
    }
  }
}
function bank(r){
  const {width:w,depth:d,kit:k,zCounter:z,accent:a}=r
  const reach=w/2-.54
  for(const side of [-1,1]){
    const x=side*reach,at=d/2-2.22
    const length=Math.min(3.2,d*.236)
    bankSeat(r,x,at,length,side)
    r.block(x,at,.81,length)
    const atmX=side*(w/2-.59),atmZ=z+.16
    if(Math.abs(atmX)<r.desk/2+.63)continue
    k.box(a,atmX,1.06,atmZ,.856,2.1,.713)
    k.box(0xc5c9cb,atmX,1.24,atmZ+.363,.736,1.21,.091)
    k.box(black,atmX,1.44,atmZ+.419,.63,.45,.056)
    k.lamp(0x82c4d2,atmX,1.44,atmZ+.45,.555,.38,.01)
    k.box(black,atmX,.832,atmZ+.42,.474,.068,.025)
    k.box(black,atmX,1.086,atmZ+.518,.67,.055,.34)
    for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)k.box(0xa6a7a9,atmX+i*.06,1.12,atmZ+.529+j*.058,.049,.015,.045)
    sign(r,atmX,1.978,atmZ+.372,.804,.19,0,a,'Банкомат')
    r.block(atmX,atmZ+.13,.93,1.063)
  }
  const count=w>=10.3?2:1,side=r.seed&1?1:-1
  for(let i=0;i<count;i++){
    const x=(i?-1:1)*side*Math.min(2.83,w*.5-1.6)
    const target={x,z:z+Math.min(i?1.54:2.38,d-4.33),yaw:-Math.sign(x)*1.76,variant:8,voiceIndex:i,
      speed:0,hp:72,clerkName:'Охранник',security:true,phase:i*3.4,weapon:1,rounds:7,focus:false}
    r.guards.push(target)
  }
  if(w>7){
    const x=-side*(w/2-.86),Z=z+2.42
    k.box(0x3f4547,x,.54,Z,.412,1.08,.44)
    k.box(a,x,1.337,Z,.57,.53,.144,0,0,-.17)
    k.lamp(0xc6e8ed,x,1.355,Z+.108,.47,.424,.078)
    k.box(black,x,.924,Z+.226,.214,.022,.031)
    r.block(x,Z,.62,.56)
  }
}
export function valuables(r){
  r.cases=[];r.guards=[]
  if(r.shop.category==='bank')bank(r)
  else {
    cabinet(r,-1,0);cabinet(r,1,1)
    if(r.profile.jewel)return
    for(const s of [-1,1]){
      const x=s*(r.width*.5-.36)
      r.kit.box(r.accent,x,1.27,r.zCounter-.22,.35,2.5,1.87)
      for(let j=0;j<6;j++){
        const y=.46+j*.34
        r.kit.box(gold,x-s*.205,y,r.zCounter-.22,.272,.027,1.78)
        for(let i=0;i<5;i++){
          const Z=r.zCounter-.946+i*.353
          r.kit.box((i+j)%3?black:ivory,x-s*.213,y+.095,Z,.184,.146,.251)
          r.kit.lamp(0xffd985,x-s*.312,y+.118,Z,.009,.025,.089)
        }
      }
      r.block(x,r.zCounter-.22,.82,1.87)
    }
  }
}
