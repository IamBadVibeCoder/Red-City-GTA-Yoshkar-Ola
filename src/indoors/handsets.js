import * as T from 'three'
import {shortDate} from '../calendar.js'
import handset from './handset.json' with {type:'json'}
import {random} from '../render/mesh.js'

function panel(ctx,photo,incoming,minutes,day){
  ctx.fillStyle='#13202a';ctx.fillRect(0,0,256,544)
  const glow=ctx.createLinearGradient(0,0,256,515)
  glow.addColorStop(0,'#506676');glow.addColorStop(.31,'#151d25')
  glow.addColorStop(.82,'#202632');glow.addColorStop(1,'#0b1115')
  ctx.fillStyle=glow;ctx.fillRect(0,0,256,544)
  if(photo){
    const w=389,h=w*photo.height/photo.width
    ctx.drawImage(photo,128-w*.5,275-h*.5,w,h)
    const fade=ctx.createLinearGradient(0,275-h*.5,0,275+h*.5)
    fade.addColorStop(0,'#18212aff');fade.addColorStop(.31,'#19212b10')
    fade.addColorStop(.65,'#1c243000');fade.addColorStop(1,'#1f2531ff')
    ctx.fillStyle=fade;ctx.fillRect(0,274-h*.5,256,h+2)
  }
  ctx.textAlign='center'
  ctx.fillStyle='#f8fdff'
  ctx.font='bold 14px sans-serif';ctx.fillText('12',29,28)
  ctx.fillRect(198,18,26,10);ctx.fillRect(226,21,3,4)
  for(let i=0;i<4;i++)ctx.fillRect(173+i*5,25-i*3,3,3+i*3)
  ctx.fillStyle='#14171c';ctx.beginPath();ctx.arc(128,18,7,0,Math.PI*2);ctx.fill()
  ctx.fillStyle='white'
  ctx.font=incoming?'600 27px sans-serif':'500 60px sans-serif'
  const time=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
  ctx.fillText(incoming?'Нет номера':time,128,107)
  ctx.font='500 17px sans-serif';ctx.fillText(incoming?'Входящий вызов':shortDate(day),128,143)
  if(incoming)for(const d of [-1,1]){
    ctx.save();ctx.translate(128+62*d,441)
    ctx.fillStyle=d<0?'#e83a43':'#20bb64'
    ctx.beginPath();ctx.arc(0,0,31,0,Math.PI*2);ctx.fill()
    ctx.rotate(d<0?2.36:.049)
    ctx.beginPath();ctx.arc(10,-10,21,1.54,Math.PI)
    ctx.lineWidth=7;ctx.lineCap='round';ctx.strokeStyle='white';ctx.stroke()
    ctx.fillStyle='white';ctx.fillRect(-15,-13,11,8);ctx.fillRect(5,5,8,11)
    ctx.restore()
  }
  ctx.fillStyle='#e3ebfa';ctx.fillRect(91,518,74,4)
  const shine=ctx.createLinearGradient(0,85,242,480)
  shine.addColorStop(0,'#d7e4f921');shine.addColorStop(.425,'#b4d2ec22')
  shine.addColorStop(.432,'#e5e9f800');shine.addColorStop(.88,'#b4c0db10')
  ctx.fillStyle=shine;ctx.fillRect(0,0,256,544)
  const rnd=random(7471)
  for(let i=0;i<96;i++){
    const x=rnd()*256,y=rnd()*544,r=1.05+rnd()**3*5
    ctx.lineWidth=.54+r*.17;ctx.strokeStyle='#01091c5f'
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke()
    ctx.strokeStyle='#f4faffaa';ctx.beginPath();ctx.arc(x,y,r,.74,2.1);ctx.stroke()
  }
}

function texture(incoming){
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=256;canvas.height=544
  const ctx=canvas.getContext('2d')
  let minutes=1026,day=0
  panel(ctx,null,incoming,minutes,day)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const pic=new Image()
  function repaint(){
    panel(ctx,pic.naturalWidth?pic:null,incoming,minutes,day)
    map.needsUpdate=true
  }
  map.userData.clock=(m,d)=>{
    if(Math.floor(m)===minutes&&d===day)return
    minutes=Math.floor(m)
    day=d
    repaint()
  }
  pic.onload=repaint
  map.addEventListener('dispose',()=>{pic.onload=null})
  pic.src='./call-12.jpg'
  return map
}
function glass(){
  // Rounded active area and explicit UVs in the plane of the glass.
  const points=[0,.01364,0],uv=[.5,.5],idx=[]
  const n=24,w=.0369,d=.0773,r=.00652
  for(let j=0;j<n;j++){
    const q=Math.floor(j/6),a=(q+(j%6)/5)*Math.PI*.5
    const x=(q===0||q===3?1:-1)*(w-r)+r*Math.cos(a)
    const z=(q<2?1:-1)*(d-r)+r*Math.sin(a)
    points.push(x,.01364,z);uv.push(.5+.5*x/w,.5-.5*z/d)
    idx.push(0,1+(j+1)%n,1+j)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx)
  return geo
}
function caseGeometry(){
  const {p,f,colors}=handset
  const xyz=[],rgb=[],tint=[],index=[]
  const tones=colors.map(c=>new T.Color(c))
  for(let i=0;i<f.length;i+=4){
    const c=tones[f[i]]
    for(let j=1;j<=3;j++){
      const n=f[i+j]*3
      if(!f[i])tint.push(index.length)
      index.push(index.length)
      xyz.push(.0001*p[n],.0001*p[n+1],.0001*p[n+2])
      rgb.push(c.r,c.g,c.b)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(index);geo.computeVertexNormals()
  return {geo,tint}
}

// Centimetre-scale grit is only needed for this insert. Fade into the
// existing ground before the edge of the shot, then release with the prop.
function roadside(){
  if(typeof document==='undefined')return null
  const g=document.createElement('canvas'),rnd=random(1217)
  g.width=g.height=768
  const ctx=g.getContext('2d')
  for(let i=0;i<19000;i++){
    const x=rnd()*768,y=rnd()*768,s=.22+rnd()**6*3.1,r=rnd()*Math.PI
    ctx.beginPath();ctx.ellipse(x,y,s,.55*s,r,0,Math.PI*2)
    ctx.fillStyle=rnd()<.46?'#d1b89464':'#1b140c91';ctx.fill()
    if(s>2.4){
      ctx.beginPath();ctx.ellipse(x+.2,y-.7,s*.82,.41*s,r,0,Math.PI*2)
      ctx.fillStyle=rnd()<.5?'#b9a48996':'#654e36aa';ctx.fill()
    }
  }
  for(const [x,y,a,l] of [[311,182,.47,1],[453,540,2.4,.84],[269,533,-.69,.55],[524,300,-.37,.76],[152,418,1.31,1.2]]){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(l,l)
    ctx.shadowColor='#080700aa';ctx.shadowBlur=3;ctx.shadowOffsetY=3
    ctx.fillStyle=l<.8?'#765231':'#a76c19'
    ctx.beginPath();ctx.moveTo(-26,0)
    for(const side of [-1,1]){
      for(let j=1;j<=13;j++){
        const w=Math.sin(j*Math.PI/13)
        ctx.lineTo((26-j*4)*side-rnd()*1.7,-side*w*(9+rnd()*3))
      }
    }
    ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.shadowColor='transparent'
    ctx.strokeStyle='#e2b856bb';ctx.lineWidth=1.3
    ctx.beginPath();ctx.moveTo(-34,1);ctx.quadraticCurveTo(-3,-1,22,0);ctx.stroke()
    ctx.lineWidth=.6
    for(let i=0;i<7;i++){
      ctx.beginPath();ctx.moveTo(-20+5*i,0);ctx.lineTo(-12+i*5,(i%2?-1:1)*(9-i*.33));ctx.stroke()
    }
    ctx.restore()
  }
  ctx.globalCompositeOperation='destination-in'
  const f=ctx.createRadialGradient(384,384,215,384,384,377)
  f.addColorStop(0,'black');f.addColorStop(1,'#0000')
  ctx.fillStyle=f;ctx.fillRect(0,0,768,768)
  const map=new T.CanvasTexture(g)
  map.colorSpace=T.SRGBColorSpace
  const dirt=new T.Mesh(new T.PlaneGeometry(1.13,1.13).rotateX(-Math.PI*.5),
    new T.MeshBasicMaterial({map,transparent:true,opacity:.81,depthWrite:false}))
  dirt.position.y=.019
  dirt.renderOrder=-2
  return dirt
}

export function scatteredPhones(root){
  const {geo,tint}=caseGeometry()
  const lit=new T.MeshBasicMaterial({map:texture(true),toneMapped:false})
  const idle=new T.MeshBasicMaterial({map:texture(false),color:0xbcbec1,toneMapped:false})
  const housing=new T.MeshPhongMaterial({vertexColors:true,specular:0x594d46,shininess:47})
  const shadow=new T.MeshBasicMaterial({transparent:true,opacity:.57,color:0x080604,depthWrite:false})
  const shade=new T.PlaneGeometry(.089,.17).rotateX(-Math.PI*.5)
  const screen=glass()
  const devices=[
    [-.19,.044,1.816,0xef6848],[-.112,-.205,2.261,0xf1b33c],
    [.069,.155,1.634,0xed8cb0],[-.016,-.025,2.515,0x66c399],
  ]
  const grit=roadside()
  if(grit)root.add(grit)
  let live
  for(const [i,[x,z,r,c]] of devices.entries()){
    const color=new T.Color(c),shell=geo.clone(),front=new T.Mesh(screen,i===1?lit:idle)
    for(const n of tint)shell.attributes.color.setXYZ(n,color.r,color.g,color.b)
    shell.userData.case=i
    const phone=new T.Mesh(shell,housing)
    phone.rotation.y=r
    phone.position.set(x,.023,z)
    if(i===1)live=phone
    phone.name='Телефон '+(i+1)
    phone.castShadow=phone.receiveShadow=true
    phone.add(front)
    const contact=new T.Mesh(shade,shadow)
    contact.position.set(x+.001,.0217,z+.002)
    contact.rotation.y=r
    root.add(contact,phone)
  }
  geo.dispose()
  root.userData.update=(t,camera,distance,scene)=>{
    if(distance>24){root.visible=false;return}
    root.visible=true
    if(grit)grit.visible=distance<12
    if(scene)idle.map?.userData.clock(scene.minutes,scene.day)
    const pulse=Math.max(0,Math.sin(t*5.2))**2
    lit.color.setScalar(.896+pulse*.54)
    live.position.x=devices[1][0]+Math.sin(t*97)*.00153*pulse
  }
  root.userData.dispose=()=>{
    root.removeFromParent()
    for(const m of root.children)if(m.geometry!==shade)m.geometry.dispose()
    if(grit){grit.material.map.dispose();grit.material.dispose()}
    root.clear()
    for(const m of [lit,idle,shadow,housing]){m.map?.dispose();m.dispose()}
    screen.dispose();shade.dispose()
  }
}
