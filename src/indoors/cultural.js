import {BufferGeometry,CanvasTexture,Float32BufferAttribute,Mesh,MeshLambertMaterial,RepeatWrapping,SRGBColorSpace} from 'three'
import {shade} from './light.js'
import {mezzanine} from './mezzanine.js'
import {gallery} from './gallery.js'
import {registry} from './registry.js'
import {contacts} from './contacts.js'

const pi=Math.PI,tau=2*pi
function parquet(c){
  c.fillStyle='#dbc59f'
  c.fillRect(0,0,512,512)
  // Two inlaid squares in each direction. Rotate the oak grain within each
  // group of boards so that seams line up at the edges of the texture.
  for(let i=0;i<4;i++){
    c.save()
    c.translate(i%2*256,Math.floor(i/2)*256)
    for(const [w,col] of [[250,'#764628'],[238,'#e1ba7c'],[231,'#6e391c'],[227,'#c79158']]){
      c.fillStyle=col
      c.fillRect((256-w)/2,(256-w)/2,w,w)
    }
    for(const x of [3,248]){
      c.fillStyle='#c08753'; c.fillRect(x,3,5,247)
      c.fillStyle='#462e21'; c.fillRect(x,21,5,214)
    }
    if(i===1||i===2){c.translate(256,0);c.rotate(pi/2)}
    for(let b=0;b<6;b++){
      const x=15+b*37.7
      c.fillStyle=['#bd814c','#c68c51','#cb9258','#c68952','#c58b54','#c9935c'][(i*3+b)%6]
      c.fillRect(x,15,37.7,226)
      c.strokeStyle='#7d4c3066'
      c.lineWidth=.85
      c.strokeRect(x,15,37.7,226)
      for(let j=0;j<20;j++){
        const u=x+2+j*1.72,k=Math.sin(i*12+b*4+j*.44)
        c.strokeStyle=k>0?'#87472d29':'#fadb9b35'
        c.lineWidth=1+.64*k
        c.beginPath();c.moveTo(u,15)
        c.bezierCurveTo(u+k*17,70,u-k*9,155,u+2,241)
        c.stroke()
      }
    }
    c.restore()
  }
}
function rosettes(c){
  const g=c.createLinearGradient(0,0,488,377)
  for(const [t,col] of [[0,'#e2cbac'],[.32,'#d7b79a'],[.67,'#e8cdb2'],[1,'#e1c0a3']])g.addColorStop(t,col)
  c.fillStyle=g
  c.fillRect(0,0,512,512)
  c.lineWidth=1.2
  for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){
    c.strokeStyle='#987359'
    c.strokeRect(128*i,128*j,128,128)
    c.strokeStyle='#f0d7b0'
    c.strokeRect(128*i+2,128*j+2,125,125)
  }
  c.save()
  c.translate(256,256)
  for(const [w,col] of [[255,'#8e5c4d'],[251,'#ebc899'],[247,'#a4674e'],[229,'#ebcba4'],[222,'#934b31']]){
    c.fillStyle=col
    c.fillRect(-w/2,-w/2,w,w)
  }
  function round(x,y,r,col){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()
  }
  for(const [r,col] of [[135,'#edc691'],[131,'#8e4a31'],[123,'#efdbc2']]){
    c.beginPath()
    for(let i=0;i<8;i++)c.lineTo(r*Math.cos((i+.5)*pi/4),r*Math.sin((i+.5)*pi/4))
    c.fillStyle=col;c.fill()
  }
  for(let i=0;i<4;i++){
    c.rotate(pi/2)
    for(let j=0;j<3;j++){
      round(88+j*8,107-j*8,5.6,'#ffe8cd')
      round(88+j*8,107-j*8,3.8,'#895135')
    }
    round(106,106,4,'#eed0a6')
  }
  for(const [r,col] of [[59,'#a8694c'],[54,'#efe0b3'],[51,'#c18854'],[48,'#995334'],[33,'#f8e9da']])round(0,0,r,col)
  for(let i=0;i<32;i++){
    c.rotate(pi/16)
    round(0,41,3.1,'#e3bf77')
    round(0,76,1.8,'#c78059')
    if(i%2)continue
    for(const s of [-1,1]){
      c.strokeStyle='#c99a71'
      c.beginPath();c.moveTo(0,59);c.bezierCurveTo(23*s,68,-7*s,85,0,101);c.stroke()
    }
    c.fillStyle='#bd7446'
    c.beginPath();c.ellipse(0,19,3.1,10,0,0,tau);c.fill()
  }
  round(0,0,8,'#c2864a')
  c.restore()
}
// Both levels use the same metre grid. The upper floor is cut by the same
// rectangles as the collision model, leaving the stair opening unobstructed.
function floors(room,museum){
  const p=[],uv=[],idx=[],sx=museum?1.914:2.908
  const slabTrim=(a,b,c,d,h)=>{
    const start=p.length/3
    for(const [x,z] of [[a,d],[b,d],[b,c],[a,c]]){
      p.push(x,h+.005,z)
      uv.push(x/sx+.5,-z/sx+.5)
    }
    idx.push(start,start+1,start+2,start+2,start+3,start)
  }
  slabTrim(-room.width/2,room.width/2,-room.depth/2,room.depth/2,0)
  function finish(){
    let map=null
    if(typeof document!=='undefined'){
      const c=document.createElement('canvas')
      c.width=c.height=512
      const ctx=c.getContext('2d',{alpha:false})
      if(museum)parquet(ctx)
      else rosettes(ctx)
      map=new CanvasTexture(c)
      map.wrapS=map.wrapT=RepeatWrapping
      map.colorSpace=SRGBColorSpace
      map.anisotropy=4
    }
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new Float32BufferAttribute(p,3))
    geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
    geometry.setIndex(idx)
    geometry.computeVertexNormals()
    const mesh=new Mesh(geometry,shade(new MeshLambertMaterial({map}),room.lighting))
    mesh.name=museum?'Паркет с инкрустацией':'Каменные розетки'
    room.scene.add(mesh)
    room.extra.push(mesh)
  }
  return {slabTrim,finish}
}

function stair(room,museum,floor){
  const k=room.kit
  function rail({ax,az,dx,dz,y,h,d,length,yaw,rake}){
    const steel=museum?0x917143:0x9aaab0
    const cap=museum?0x62402a:0x78838a
    const dark=museum?0x6e5136:0x6e7c86
    const cx=ax+dx/2,cz=az+dz/2,cy=y+h/2
    k.rod(cap,cx,cy+1.049,cz,.089,length,.089,yaw,rake-pi/2)
    k.box(museum?0xa98d5e:0xd9edf5,cx,cy+1.089,cz,length,.012,.027,yaw,rake)
    for(const a of [.197,.455,.713])k.box(steel,cx,cy+a,cz,length,.032,.037,yaw,rake)
    if(!h)k.box(dark,cx,y-.043,cz,length,.114,.065,yaw)
    const n=Math.ceil(d/.89)
    for(let i=0;i<=n;i++){
      const x=ax+dx*i/n,z=az+dz*i/n,b=y+h*i/n
      k.rod(steel,x,b+.479,z,.054,1.133,.054)
      k.rod(dark,x,b+.043,z,.127,.067,.127)
      k.rod(steel,x,b+.957,z,.078,.073,.078)
      k.box(0xdfe9ed,x+.025,b+.431,z,.007,.804,.016)
    }
  }
  function tread(x,z,h,w,step,up,i){
    if(museum){
      k.box(i%2?0xc2afa1:0xd5c4bc,x,h*.5,z,w,h,step)
      k.box(0x8c7663,x,h-.025,z+step*.5,w,.052,.041)
      k.box(0xe4cc9d,x,h-.007,z+step*.389,w,.022,.041)
    }else{
      k.box(0xe3c7a6,x,h-.047,z,w,.094,step+.018)
      k.box(0xb49982,x,h-.056,z+step*.5,w,.038,.045)
      k.box(0x998e81,x,h-.117,z-.03,w*.286,.114,step)
      for(const s of [-1,1])k.box(0x98958c,x+s*w*.455,h-.103,z,.13,.114,step+.01)
    }
  }
  const plan=museum?{x:-9.45,width:3.34,start:4.81,end:-2.655,rise:3.72,count:24,
    left:-6.66,right:4.56,near:4.25,far:-2.56}:
    {x:-4.89,width:2.24,start:3.68,end:-1.42,rise:3.01,count:18,
      left:-3.51,right:-1.54,near:3.68,far:-1.35}
  const level=mezzanine(room,{...plan,slabTrim:floor.slabTrim,rail,tread})
  level.downstairs={x:plan.x,z:plan.end-.74,ground:plan.rise}
  return level
}
export function culturalRoom(room){
  const museum=room.profile.code==='len24'
  const fill=room.lights[0]
  fill.position.y=2.258
  fill.distance=2.61
  fill.intensity=2.218
  room.contacts=contacts(room)
  const floor=floors(room,museum)
  const level=stair(room,museum,floor)
  floor.finish()
  const {x,z,labels,prompt,pages}=museum?gallery(room,level):registry(room,level)
  room.contacts.finish()
  let page=0
  level.labels=labels
  level.upstairs={x,z,ground:level.rise}
  level.object={...level.upstairs,prompt,get caption(){
    const line=pages[page]
    page=(page+1)%pages.length
    return line
  }}
}
