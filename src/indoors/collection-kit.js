import {
  BoxGeometry,CylinderGeometry,Mesh,BufferGeometry,Float32BufferAttribute,
  MeshLambertMaterial,Object3D,SphereGeometry,Vector3,Color,Matrix3
} from 'three'
import {shade} from './light.js'
import {display} from './retail-fixtures.js'

export const pi=Math.PI,sides=[-1,1]
export const oak=0xae7033,walnut=0x66371f,metal=0xa7aab2,ink=0x261f20,
  cream=0xf5ebd7,claret=0x851827,gold=0xd49d60,bronze=0x935524,pine=0xd3a578

// Join the parts of each moving exhibit into a single rigid piece around
// its real axle. Updates change transforms only. Source shapes are released
// right after baking, including for headless tests.
export function pivot(room,f,label,x,y,z,draw){
  const pos=[],rgb=[],idx=[],normals=[]
  const group=new Object3D(),a=new Vector3(),color=new Color(),matrix=new Matrix3()
  const meshes={}
  const solid=(type,c,u,h,v,w,b,d,ry=0,rz=0,rx=0)=>{
    const g=meshes[type]??=(type==='box'?new BoxGeometry():
      type==='rod'?new CylinderGeometry(.5,.5,1,10):new SphereGeometry(.5,11,7))
    const {position,normal}=g.attributes,offset=pos.length/3
    group.position.set(u,h,v)
    group.rotation.set(rx,ry,rz,'YXZ')
    group.scale.set(w,b,d)
    group.updateMatrix()
    matrix.getNormalMatrix(group.matrix)
    color.set(c)
    for(let i=0;i<position.count;i++){
      a.fromBufferAttribute(position,i).applyMatrix4(group.matrix)
      pos.push(a.x,a.y,a.z)
      a.fromBufferAttribute(normal,i).applyMatrix3(matrix).normalize()
      normals.push(a.x,a.y,a.z)
      rgb.push(color.r,color.g,color.b)
    }
    for(const n of g.index.array)idx.push(offset+n)
  }
  draw({box:(...a)=>solid('box',...a),rod:(...a)=>solid('rod',...a),ball:(...a)=>solid('ball',...a)})
  for(const g of Object.values(meshes))g.dispose()
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(pos,3))
  geometry.setAttribute('normal',new Float32BufferAttribute(normals,3))
  geometry.setAttribute('color',new Float32BufferAttribute(rgb,3))
  geometry.setIndex(idx)
  const mesh=new Mesh(geometry,shade(new MeshLambertMaterial({vertexColors:true}),room.lighting))
  mesh.position.set(...f.point(x,y,z))
  mesh.rotation.set(0,f.yaw,0,'YXZ')
  mesh.name=label
  room.scene.add(mesh)
  room.extra.push(mesh)
  return mesh
}

export function link(f,c,x,y,X,Y,z,diameter){
  f.rod(c,(x+X)/2,(y+Y)/2,z,diameter,Math.hypot(X-x,Y-y),diameter,0,Math.atan2(x-X,Y-y))
}

export function cue(room,f,v,prompt,read,u=0){
  const [x,,z]=f.point(u,0,v)
  const item={x,z,ground:0,prompt,read}
  room.objects.push(item)
  return item
}

export function demo(room,f,v,prompt,lines,duration,animate,u=0){
  let run=0,time=duration
  const item=cue(room,f,v,prompt,g=>{
    if(time>=duration){
      time=0
      run++
      animate?.(0,run)
      g?.sound?.fx?.('click')
    }
    return lines[(run-1)%lines.length]
  },u)
  room.demonstration={advance(dt){
    if(time>=duration)return
    time=Math.min(duration,time+dt)
    animate?.(time/duration,run)
  },stop(){time=duration}}
  return item
}

export function rail(f,depth,length){
  const intervals=Math.ceil(length/1.524)
  for(let i=0;i<=intervals;i++){
    const u=(i/intervals-.5)*length
    f.rod(bronze,u,.477,depth,.041,.948,.044)
    f.rod(bronze,u,.038,depth,.243,.069,.243)
    f.ball(gold,u,.953,depth,.099,.098,.099)
    if(i===intervals)continue
    for(let j=0;j<7;j++){
      const a=j/7,b=(j+1)/7
      link(f,claret,u+a*length/intervals,.876-.185*Math.sin(a*pi),
        u+b*length/intervals,.876-.185*Math.sin(b*pi),depth,.039)
    }
  }
}

export function showcase(f,u,v,w,h=2.19,body=walnut){
  f.box(body,u,.329,v,w,.658,.56)
  f.box(oak,u,.671,v,w+.063,.047,.641)
  f.box(body,u,h,v,w+.043,.117,.628)
  f.lamp(0xffe6ac,u,h-.074,v+.181,w-.198,.029,.056)
  f.box(0x54272a,u,h/2+.198,v-.25,w-.086,h-.493,.069)
  for(const s of sides)for(const a of sides)
    f.rod(gold,u+s*(w/2-.039),h/2+.342,v+a*.247,.05,h-.684,.05)
  f.block(u,v,w+.069,.639)
}

export function trim(room){
  const {width:w,depth:d,height:h,profile:p,kit:k}=room
  const antique=['violin','town','tales','chime','loom'].includes(p.code)
  const frame=antique?walnut:p.accent
  for(const s of sides){
    const x=(w/2-.03)*s,z=(d/2-.03)*s
    for(const y of [.137,1.036,h-.172]){
      k.box(frame,x,y,0,.071,.085,d)
      k.box(frame,0,y,z,w,.085,.071)
    }
    for(const f of [displaySide(room,s),displayEnd(room,s)]){
      const size=f.depth
      for(let j=0;j<size/1.24;j++){
        const u=(j+.5)*size/Math.ceil(size/1.24)-size/2
        if(f.exit&&Math.abs(u)<1.76)continue
        f.box(frame,u,.589,.028,.052,.924,.074)
        f.box(frame,u,.575,.022,size/Math.ceil(size/1.24),.857,.031)
      }
    }
    const rail=s*w*.316
    k.box(antique?walnut:ink,rail,h-.102,0,.073,.071,d-.956)
    for(const u of [-.362,-.189,0,.189,.362]){
      const zz=u*d
      k.rod(ink,rail,h-.26,zz,.128,.26,.128,0,.407*s)
      k.lamp(0xffdfa4,rail+.057*s,h-.387,zz,.104,.028,.104)
    }
  }
}
function displaySide(r,s){return {...display(r,s*r.width/2,0,-s*pi/2),depth:r.depth}}
function displayEnd(r,s){return {...display(r,0,s*r.depth/2,s===1?pi:0),depth:r.width,exit:s===1}}
