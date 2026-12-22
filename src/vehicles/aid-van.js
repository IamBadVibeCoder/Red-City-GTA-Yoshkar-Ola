import * as T from 'three'
import {Batch} from '../render/mesh.js'

// Equipment for the ordinary cab-over van. Keep one shared decal and two
// interleaved strobes for all vehicles, including a borrowed one after load.
const ink=0x163b6b,orange=0xe86818,steel=0xc3c9c6
let kit
function panel(){
  if(!globalThis.document)return null
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=128
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#153865'
  ctx.fillRect(0,0,1024,128)
  ctx.fillStyle='#f4781b'
  ctx.fillRect(0,0,275,128)
  for(const z of [0,119])ctx.fillRect(275,z,749,9)
  ctx.textBaseline='middle'
  ctx.textAlign='center'
  ctx.fillStyle='#faf9e3'
  ctx.font='900 123px Arial, sans-serif'
  ctx.fillText('112',132,72,247)
  ctx.font='bold 81px Arial, sans-serif'
  ctx.fillText('СЛУЖБА ПОМОЩИ',646,70,705)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
function equipment(){
  const shell=new Batch(),sticker=new Batch()
  const lenses=[]
  shell.box(0x161b22,0,2.218,-1.013,1.321,.048,.253)
  shell.box(steel,0,2.363,-1.013,1.284,.031,.217)
  shell.box(0xf5ebca,0,2.29,-1.013,.32,.115,.211)
  for(const side of [-1,1]){
    shell.box(0x23262b,.464*side,2.164,-1.013,.085,.086,.206)
    const b=new Batch()
    for(const i of [0,1,2]){
      const x=side*(.244+i*.158)
      b.box(0x929fdf,x,2.29,-1.013,.15,.112,.219)
      for(const led of [-1,0,1]){
        b.box(0xffffff,x+.043*led,2.29,-1.013,.031,.059,.223)
      }
      if(i<2)shell.box(0x2a3649,x+side*.079,2.29,-1.013,.011,.115,.224)
    }
    lenses.push(b.geometry())
    // The paint stays off the driver's door, both wheel arches, lights
    // and lock. Flip the UV direction to keep both sides legible.
    const x=side*.985
    sticker.quad(0xffffff,[x,.793,-.209],[x,.793,2.119],[x,1.064,2.119],[x,1.064,-.209],
      side===1?[1,0,0,0,0,1,1,1]:[0,0,1,0,1,1,0,1])
    for(const z of [-.038,.226,.491,.756,1.021]){
      const u=z*.79
      shell.quad(orange,[x,.491,u],[x,.491,u+.146],[x,.749,u+.31],[x,.749,u+.164])
    }
    for(const i of [0,1,2,3,4]){
      const a=i*.102+.056, c=i*.102+.146
      shell.quad(i%2?0xf9cf55:orange,[a*side,.731,2.468],[c*side,.731,2.468],
        [(c+.114)*side,1.098,2.468],[(a+.114)*side,1.098,2.468])
    }
    shell.box(ink,.55*side,1.049,-2.467,.252,.069,.012)
    shell.box(steel,.63*side,2.297,-1.013,.024,.094,.126)
    shell.box(0x243b51,.468*side,.384,-2.495,.177,.054,.037)
    shell.box(0x1b4777,.468*side,.391,-2.515,.099,.022,.005)
    shell.box(orange,.326*side,1.049,-2.467,.162,.069,.012)
  }
  return {shell:shell.geometry(),sticker:sticker.geometry(),lenses,
    base:new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.43}),
    text:new T.MeshStandardMaterial({map:panel(),side:T.DoubleSide,roughness:.47}),
    bright:new T.MeshBasicMaterial({color:new T.Color(.446,1.19,3.7),vertexColors:true,toneMapped:false}),
    dim:new T.MeshStandardMaterial({color:0x2b62bb,vertexColors:true,metalness:.27,roughness:.24})}
}

function attach(parent,g,m){
  const mesh=new T.Mesh(g,m)
  mesh.userData.shared=true
  parent.add(mesh)
  return mesh
}

export function aidVan(group){
  const k=kit??=equipment(),node=new T.Group()
  group.add(node)
  attach(node,k.shell,k.base)
  const text=attach(node,k.sticker,k.text)
  return {node,text,blue:k.lenses.map(g=>attach(node,g,k.dim))}
}
export function flashAid(data,c,t){
  const {node,blue,text}=data.aid
  // At distance the ordinary LOD has a different profile and no roll.
  const level=data.lod.getCurrentLevel()
  node.visible=level<2
  if(!node.visible)return
  if(!level){
    node.rotation.copy(data.body.rotation)
    node.position.copy(data.body.position)
  }else{
    node.rotation.set(0,0,0)
    node.position.set(0,0,0)
  }
  text.visible=c.hp>=38&&!c.fire
  const on=c.hp>0&&(c.beacons||c.siren)
  const tick=Math.floor(t*13)%8
  blue[0].material=on&&(tick===0||tick===2)?kit.bright:kit.dim
  blue[1].material=on&&(tick===4||tick===6)?kit.bright:kit.dim
}
