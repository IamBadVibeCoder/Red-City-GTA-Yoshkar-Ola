import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Mesh,MeshPhongMaterial,Vector3} from 'three'
import {shade} from './light.js'
import {sign} from './finish.js'
import {print,text} from './press.js'
import shapes from './boats.json' with {type:'json'}

// One submission for all the boat and engine assemblies. Blender uses
// metres with Z up, the client uses millimetres in storage and Y up.
function exhibit(room){
  const pos=[],norm=[],col=[],faces=[]
  const tint=new Color(),v=new Vector3()
  function place(name,x,y,z,yaw,scale,upright=false,paint){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    for(const [color,points,indices] of shapes[name]){
      tint.set(paint?.[color]??color)
      const base=pos.length/3
      for(let i=0;i<points.length;i+=6){
        const a=points[i],b=upright?points[i+1]:points[i+2],h=upright?points[i+2]:-points[i+1]
        pos.push(x+scale*(a*c+h*s)*.001,y+scale*b*.001,z+scale*(h*c-a*s)*.001)
        const nx=points[i+3],ny=upright?points[i+4]:points[i+5],nz=upright?points[i+5]:-points[i+4]
        v.set(nx*c+nz*s,ny,nz*c-nx*s).normalize()
        norm.push(v.x,v.y,v.z)
        col.push(tint.r,tint.g,tint.b)
      }
      for(const i of indices)faces.push(i+base)
    }
  }
  function finish(){
    const geo=new BufferGeometry()
    geo.setIndex(faces)
    for(const [attr,array] of [['position',pos],['normal',norm],['color',col]])geo.setAttribute(attr,new Float32BufferAttribute(array,3))
    const material=shade(new MeshPhongMaterial({vertexColors:true,side:DoubleSide,shininess:27,specular:0x353330}),room.lighting)
    const stock=new Mesh(geo,material)
    stock.name='Лодки и подвесные моторы'
    room.extra.push(stock)
    room.scene.add(stock)
  }
  return {place,finish}
}
const metal=0x42494d,brass=0xb0a176,white=0xe6e1d3
function ticket(room,x,y,z,item,detail,angle=0){
  print(room,'marine-'+item,192,132,(ctx,w,h)=>{
    ctx.fillStyle='#efe8d8';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#214350';ctx.fillRect(0,0,w,38)
    text(ctx,'СЛОБОДА',w/2,20,w-16,'bold 24px Arial')
    text(ctx,item,w/2,64,w-15,'bold 26px Arial','#18262d')
    text(ctx,detail,w/2,102,w-12,'bold 20px Arial','#736547')
  },x,y,z,.27,.186,angle)
}
function vests(room,x,at,count){
  const k=room.kit
  k.rod(metal,x,2.035,at,.036,count*.53,.036,0,0,Math.PI/2)
  for(const s of [-1,1])k.box(metal,x-.264,2.04,at+s*count*.25,.56,.052,.044)
  for(let i=0;i<count;i++){
    const z=at+(i-(count-1)*.5)*.51,color=[0xd34a15,0xe37215,0xe44f16,0x307079][i%4]
    k.rod(0x85867c,x,1.951,z,.018,.162,.018)
    k.box(metal,x,1.74,z,.06,.36,.33)
    for(const s of [-1,1]){
      k.box(color,x+.035,1.516,z+s*.117,.157,.61,.205)
      k.box(color,x+.045,1.798,z+s*.104,.145,.16,.122,0,0,-s*.29)
      k.box(0xd0d098,x+.123,1.714,z+s*.115,.008,.063,.133)
    }
    for(const y of [1.328,1.527]){
      k.box(0x282d31,x+.114,y,z,.036,.047,.439)
      k.box(0x161b1f,x+.134,y,z,.032,.069,.083)
    }
  }
  room.block(x,at,.53,count*.53)
}
export function marine(room){
  const {width:w,depth:d,kit:k}=room
  const {place,finish}=exhibit(room)
  const edge=w/2,wall=-d/2
  // Inflatable boats are supported at the transom. Bases are against the
  // wall, showing the removable benches, oars and rub rail to the aisle.
  for(let i=0;i<5;i++){
    const at=i*1.774-3.54,scale=[.93,1.04,.97,.906,1][i]
    place('skiff',edge-.185,1.47*scale+.093,at,-Math.PI/2,scale,true,{[0x556555]:[0x37534a,0x45646f,0x858a81,0x303f37,0x576450][i]})
    k.box(metal,edge-.346,.054,at,.643,.108,1.49)
    k.box(metal,edge-.25,1.28,at,.402,.132,1.36)
    ticket(room,edge-.687,1.36,at+.24,'ПВХ · '+Math.round(296*scale),'Две банки',-Math.PI/2)
  }
  room.block(edge-.451,0,.898,8.94)
  sign(room,edge-.148,3.396,0,4,.335,-Math.PI/2,0x224658,'Надувные лодки')
  vests(room,-edge+.485,1.82,8)
  sign(room,-edge+.14,2.518,1.82,3.36,.391,Math.PI/2,0xc3541b,'Спасжилеты')
  // V bottom, trailer with roller supports, tow bar and a separate motor.
  const boat=-2.46,bow=.205
  place('alloy',boat,.484,bow,Math.PI,.97)
  k.box(metal,boat,.302,bow,.102,.127,4.59)
  k.box(metal,boat,.296,bow+2.55,.083,.086,.751)
  k.ball(brass,boat,.317,bow+2.93,.115,.115,.167)
  for(const side of [-1,1]){
    k.box(0x36434c,boat+side*.506,.423,bow,.126,.128,3.696)
    for(const at of [-1.17,.23,1.28]){
      k.box(metal,boat,.374,bow+at,1.256,.08,.096)
      k.box(0x694e37,boat+side*.522,.579,bow+at,.142,.197,.364,0,side*.138)
    }
    k.rod(0x202426,boat+side*.834,.307,bow-.42,.598,.173,.598,0,Math.PI/2)
    k.rod(0x85857e,boat+side*.929,.307,bow-.42,.367,.035,.367,0,Math.PI/2)
    k.rod(0x414442,boat+side*.95,.307,bow-.42,.165,.045,.165,0,Math.PI/2)
  }
  place('outboard',boat,.34,bow-2.283,Math.PI,1.24)
  room.block(boat,bow,2.107,5.86)
  k.rod(metal,boat,.535,bow+2.39,.039,1.052,.039)
  ticket(room,boat,1.108,bow+2.39,'Волна 430','Алюминий')
  // Four sizes hang from the same metal frame. The propellers point
  // into the aisle and remain clear of the lower cross member.
  const rack=2.482,base=1.27
  for(const sign of [-1,1]){
    const x=rack+sign*1.094
    k.box(metal,x,.703,base,.073,1.406,.066)
    k.box(metal,x,.068,base-.157,.176,.105,1.07)
  }
  for(const y of [.17,1.172])k.box(metal,rack,y,base,2.308,.086,.082)
  k.box(0x8a6c45,rack,1.204,base,2.293,.186,.121)
  room.block(rack,base-.135,2.51,1.26)
  for(let i=0;i<4;i++){
    const scale=.923+i*.14,x=rack+(i-1.5)*.541
    place('outboard',x,1.26-.747*scale,base-.141*scale,Math.PI,scale,false,{[0x913933]:[0x305683,0x973b26,0x626e76,0xae3020][i]})
    ticket(room,x,1.058,base+.113,'Мотор',[5,9.8,15,20][i]+' л. с.')
  }
  for(const s of [-1,1]){
    const x=s*3.247
    k.box(metal,x,.062,wall+1.073,1.66,.111,1.78)
    place('skiff',x,1.406,wall+.736,0,.856,true,{[0x556555]:s<0?0x747470:0x5a6957})
    room.block(x,wall+.97,1.735,1.944)
  }
  for(let i=0;i<8;i++){
    const z=-3.48+i*.34
    k.rod(brass,-edge+.321,1.245,z,.036,2.205,.036)
    k.box(i%2?0x1d343b:0xa04721,-edge+.321,.412,z,.071,.638,.179)
    k.box(metal,-edge+.321,2.371,z,.058,.052,.177)
  }
  room.block(-edge+.343,-2.27,.636,2.971)
  for(const z of [.768,1.76]){
    k.rod(metal,rack,.076,z,.108,.075,.108)
    k.box(white,rack,.09,z,1.984,.022,.05)
  }
  finish()
}
