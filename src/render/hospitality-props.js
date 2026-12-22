import {MeshLambertMaterial, Mesh, Quaternion} from 'three'
import {Batch} from './mesh.js'

// Small, shared, vertex-coloured geometry. Changing a task swaps the geometry
// on the same actor-owned mesh and never creates per-guest textures.
const library=new Map(),paint=new MeshLambertMaterial({vertexColors:true})
const paper=0xfff5dd,ink=0x202935,coffee=0x652e16,milk=0xfff8e7,metal=0xa9bbc0,brass=0xc99041
const inverse=new Quaternion()
function create(code){
  const k=new Batch()
  if(code==='coffee'||code==='juice'){
    const hot=code==='coffee'
    const color=hot?milk:0xffbd36
    k.cylinder(color,0,-.045,0,.033,.091,.045,12)
    k.cylinder(hot?coffee:0xffdb60,0,.046,0,.038,.002,.038,12)
    k.cylinder(hot?brass:0xffe786,0,.028,0,.044,.006,.044,12)
    k.box(hot?milk:0xffe786,.064,0,0,.011,.073,.014)
    for(const s of [-1,1])k.box(hot?milk:0xffe786,.049,s*.031,0,.033,.009,.012)
    if(!hot){
      k.box(0xc8ecf1,-.027,.049,.004,.012,.007,.013,.21)
      k.box(0xfff3cf,-.037,.005,.021,.006,.066,.007)
    }
  }else if(code==='stream'){
    k.cylinder(0x69391e,0,0,0,.004,1,.007,6)
  }else if(code==='spoon'){
    // The local origin is the tip touching the lips.
    k.box(metal,.102,0,0,.151,.006,.012)
    k.box(0xe4e5e5,.026,-.002,0,.042,.006,.031)
    k.box(0xc6cece,.011,.002,0,.022,.005,.026)
    k.box(0xf3bd62,.023,.006,0,.028,.012,.027,.039)
  }else if(code==='book'||code==='paper'){
    const cover=code==='book'?0x1e514e:0xbd834b
    const width=code==='book'?.131:.092
    for(const s of [-1,1]){
      const x=s*width*.5
      k.box(cover,x,0,-.009,width+.006,.204,.016)
      k.box(paper,x,0,.004,width-.003,.195,.015)
      k.box(cover,x,.064,.013,width*.52,.012,.002)
      for(let i=0;i<4;i++)k.box(0x958477,x,.023-i*.023,.013,width*(i===3?.46:.76),.004,.003)
    }
    k.box(brass,0,0,-.013,.018,.209,.017)
  }else if(code==='phone'){
    k.box(ink,0,0,0,.079,.153,.009)
    k.box(0x9bd5dd,0,0,.006,.073,.136,.004)
    k.box(0x2d8196,0,.051,.009,.071,.016,.003)
    for(let i=0;i<3;i++)k.box(0x305167,-.009,.028-i*.023,.009,.037,.007,.002)
    k.box(0x3c4656,.021,.057,-.005,.026,.026,.005)
  }else if(code==='camera'){
    k.box(ink,0,0,0,.154,.089,.059)
    k.box(0x383c43,.059,-.004,0,.045,.099,.085)
    k.box(0x384248,0,.046,0,.058,.032,.054)
    k.box(0xbfbdba,.039,.047,-.021,.021,.016,.018)
    k.box(0x6a8c94,0,-.003,.032,.071,.048,.009)
    // Lens barrel and two rings. Start along Y then rotate the vertices
    // around X so the camera looks forward with its owner.
    const start=k.pos.length
    k.cylinder(ink,0,.022,0,.033,.093,.041,12)
    k.cylinder(0x883222,0,.089,0,.041,.013,.041,12)
    k.cylinder(0x2c4551,0,.114,0,.034,.004,.034,12)
    for(let i=start;i<k.pos.length;i+=3){
      const y=k.pos[i+1]
      k.pos[i+1]=k.pos[i+2]
      k.pos[i+2]=-y
    }
  }else if(code==='jug'){
    k.cylinder(0xcaddda,0,-.091,0,.059,.172,.051,12)
    k.cylinder(coffee,0,.082,0,.046,.006,.046,12)
    k.box(0xe9f5ef,-.053,.066,0,.032,.033,.044)
    k.box(0x415857,.079,.011,0,.016,.127,.019)
    for(const s of [-1,1])k.box(0x526265,.063,s*.051,0,.041,.016,.019)
  }else if(code==='box'||code==='product'){
    const box=code==='box',card=box?0xb58751:0x9d2625
    k.box(card,0,0,0,box?.233:.129,box?.146:.131,box?.163:.084)
    k.box(paper,0,0,-(box?.083:.044),box?.136:.104,.076,.005)
    k.box(ink,0,-.019,-(box?.086:.047),.041,.014,.003)
    if(box)k.box(brass,0,.074,0,.043,.005,.168)
    else k.box(0xd09931,0,.019,-.047,.057,.006,.003)
  }else if(code==='cloth'){
    k.box(0x91c5b2,0,0,0,.163,.012,.135,.172)
    k.box(0x68a990,0,.012,.002,.138,.016,.129,.222)
  }else if(code==='ladle'){
    k.cylinder(0x5d3925,0,-.045,0,.017,.127,.016,9)
    k.cylinder(metal,0,-.281,0,.009,.243,.009,9)
    k.cylinder(0x909a98,0,-.338,0,.041,.067,.039,10)
    k.cylinder(0xcfd4cf,0,-.333,0,.042,.012,.042,10)
  }else if(code==='strip'){
    k.box(paper,0,.053,0,.027,.206,.003)
    k.box(0x483033,0,.042,.002,.023,.019,.001)
    k.box(brass,0,.061,.002,.024,.004,.001)
    k.box(0xf4ddce,0,.129,0,.028,.052,.004)
  }else if(code==='brush'){
    k.cylinder(ink,0,-.031,0,.014,.072,.014,8)
    k.cylinder(metal,0,-.064,0,.004,.046,.004,7)
    k.cylinder(0x993449,0,-.082,0,.006,.02,.004,7)
  }else if(code==='pen'){
    k.cylinder(0x194978,0,-.08,0,.005,.166,.005,7)
    k.cylinder(brass,0,-.098,0,.001,.02,.005,7)
    k.cylinder(brass,0,.061,0,.006,.009,.006,7)
  }else if(code==='seal'){
    k.cylinder(ink,0,-.072,0,.032,.03,.032,10)
    k.cylinder(0x8e452a,0,-.047,0,.011,.083,.026,10)
    k.cylinder(brass,0,-.051,0,.031,.009,.031,10)
  }else if(code==='clipper'){
    k.box(ink,0,0,0,.043,.144,.041)
    k.box(0x9b2623,0,.017,.021,.037,.089,.009)
    k.box(brass,0,.032,.027,.014,.025,.004)
    k.box(metal,0,.078,-.007,.054,.024,.044)
    for(let i=0;i<7;i++)k.box(metal,(i-3)*.008,.096,-.021,.005,.012,.014)
  }else if(code==='tool'){
    k.cylinder(ink,0,0,0,.016,.132,.02,8)
    k.cylinder(metal,0,-.156,0,.005,.164,.005,8)
    k.cylinder(0xcc4614,0,-.017,0,.026,.025,.023,8)
  }else if(code==='card'||code==='ticket'||code==='key'){
    k.box(code==='key'?0xba3235:code==='card'?0x275f61:paper,0,0,0,.091,.003,.067)
    k.box(code==='ticket'?ink:brass,0,.002,-.018,.088,.001,.012)
    k.box(0xd8b261,-.018,.002,.009,.022,.001,.017)
  }else if(code==='ribbon'){
    k.box(0xdaa430,0,0,0,.338,.011,.002)
    for(let j=0;j<10;j++)k.box(ink,(j-4.5)*.032,.003,.002,.004,.006,.002)
  }
  const geo=k.geometry()
  geo.name=code
  library.set(code,geo)
  return geo
}

function prop(data,slot,parent,code){
  const geometry=library.get(code)||create(code)
  let mesh=data[slot]
  if(!mesh){
    mesh=data[slot]=new Mesh(geometry,paint)
    mesh.userData.shared=true
    parent.add(mesh)
  }else if(mesh.geometry!==geometry)mesh.geometry=geometry
  mesh.visible=true
  return mesh
}

// A drink is initially on the actual table. It follows a smooth path from
// the saucer to the mouth, with the gripping hand following the same centre.
export function beverage(data,juice,center,tilt,scale=1){
  const cup=prop(data,'cup',data.rig,juice?'juice':'coffee')
  cup.position.copy(center)
  cup.rotation.x=tilt
  cup.scale.setScalar(scale)
}

export function stream(data,x,y,z,length){
  if(length<=0)return
  const o=prop(data,'stream',data.rig,'stream')
  o.position.set(x,y,z)
  o.scale.y=length
}

export function hold(data,code,hand,offset,rotation,scale=1){
  const item=prop(data,'workItem',data.bones.handR,code)
  inverse.copy(hand).invert()
  item.position.copy(offset).applyQuaternion(inverse)
  item.quaternion.copy(inverse).multiply(rotation)
  item.scale.setScalar(scale)
}
