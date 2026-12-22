import {print,text,css} from './press.js'
import {shade} from './light.js'
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, PlaneGeometry, MeshBasicMaterial, Mesh, MeshLambertMaterial } from 'three'

function paint(width,height) {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas.getContext('2d')
}

function material(ctx) {
  const texture = new CanvasTexture(ctx.canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function plane(room, x,y,z,w,h,rotation,surface) {
  const mesh = new Mesh(new PlaneGeometry(w,h),surface)
  mesh.rotation.set(...rotation)
  mesh.position.set(x,y,z)
  room.scene.add(mesh)
  room.extra.push(mesh)
  return mesh
}

export function sign(room,x,y,z,w,h,yaw,color,title,subtitle='') {
  const width=subtitle?576:Math.round(Math.min(384,Math.max(164,132*w)))
  const height=Math.min(270,Math.round(width*h/w))
  print(room,'notice'+title+subtitle+color,width,height,(ctx,W,H)=>{
    ctx.fillStyle=css(color)
    ctx.fillRect(0,0,W,H)
    const size=Math.round(Math.min(77,H*(subtitle?.42:.56)))
    text(ctx,title.toLocaleUpperCase('ru'),W*.5,H*(subtitle?.39:.51),W*.905,'800 '+size+'px Arial')
    if(subtitle)text(ctx,subtitle,W*.5,H*.77,W*.9,'600 '+Math.round(H*.198)+'px Arial','#faddac')
  },x,y,z,w,h,yaw,false)
}

const floors=new Map()
function sample(wood,base,checker=false){
  const ctx=paint(512,512)
  if(!ctx)return null
  ctx.fillStyle=wood?'#886146':'#a7a4a0'
  ctx.fillRect(0,0,512,512)
  let seed = 391
  const rand = () => (seed = Math.imul(seed,16807) >>> 0) / 4294967296
  if(checker==='linoleum'){
    ctx.fillStyle=css(base)
    ctx.fillRect(0,0,512,512)
    for(let i=0;i<2048;i++){
      ctx.fillStyle=rand()>.5?'#ffe9d00c':'#2f1e170b'
      ctx.fillRect(rand()*512,rand()*512,.6+3*rand(),.8+9*rand())
    }
    return ctx
  }
  const cw = wood ? 32 : 128, ch = wood ? 256 : 128
  for (let x=0;x<512;x+=cw) {
    for(let y=wood && (x/cw)%2 ? -ch/2 : 0; y<512; y+=ch) {
      const squares=checker==='squares'||checker==='bath'
      ctx.fillStyle=squares?(x/cw+y/ch)%2?'#f0d7a8':css(base):checker?'#ead292':css(base+Math.floor(rand()*10)*0x10101)
      ctx.fillRect(x+1,y+1,cw-2,ch-2)
      if(checker==='bath'){
        ctx.fillStyle=(x/cw+y/ch)%2?'#c2976d':'#764b39'
        ctx.fillRect(x+1.2,y+1.2,cw-2.4,ch-2.4)
        ctx.fillStyle='#2e171014'
        ctx.fillRect(x+4,y+4,cw-8,ch-8)
        ctx.fillStyle='#ffffff0f'
        ctx.fillRect(x+7,y+7,cw-14,ch-14)
      }else if(checker==='chevron'){
        // Alternating diagonal ceramic strips meet in a staggered chevron.
        ctx.save()
        ctx.beginPath();ctx.rect(x+1,y+1,126,126);ctx.clip()
        ctx.translate(x+64,y+64)
        ctx.rotate(((x+y)/128%2?1:-1)*Math.PI/4)
        ctx.fillStyle='#eee9da'
        ctx.fillRect(-97,-97,194,194)
        ctx.fillStyle='#958f86'
        for(let i=-5;i<=5;i++)ctx.fillRect(-97,i*22.63-5,194,10)
        ctx.restore()
      }else if(checker&&!squares){
        ctx.fillStyle='#504234'
        ctx.beginPath()
        ctx.moveTo(x+cw*.5,y+5);ctx.lineTo(x+cw-5,y+ch*.5)
        ctx.lineTo(x+cw*.5,y+ch-5);ctx.lineTo(x+5,y+ch*.5)
        ctx.fill()
      }
      if (wood) {
        ctx.fillStyle = '#7b461d12'
        for(let i=0;i<14;i++) ctx.fillRect(x+rand()*cw,y+rand()*.65*ch,1+2*rand(),.35*ch)
      }
    }
  }
  for (let i=0;i<8500;i++) {
    ctx.fillStyle = rand()>.5 ? '#ffffff12' : '#1f171112'
    ctx.fillRect(rand()*512,rand()*512,1+rand()*1.5,1+rand()*1.5)
  }
  return ctx
}

export function floor(room) {
  const { width, depth, kit:k, wood } = room
  const own=room.profile
  const base = own?.tiles??(own?.checker?0x504234:wood ? 0xc49970 : own?.family==='bus'?0x885749:own?.family==='essen'?0xd9d3c7:own?0xc6beb0:0xb9b5b0)
  const key=base+':'+Number(!!wood)+':'+(own?.checker||0)
  if(!floors.has(key))floors.set(key,sample(wood,base,own?.checker))
  const ctx=floors.get(key)
  if(!ctx)return k.box(base,0,-.05,0,width,.1,depth)
  const map = material(ctx)
  map.wrapS = map.wrapT = RepeatWrapping
  const span=own?.tileSpan??(own?.checker?1.573:own?.family==='parcel'&&!wood?1.64:own?.family==='bus'?2:3)
  map.repeat.set(width/span,depth/span)
  if(own?.code==='matras'||own?.code==='hall62'||own?.code==='oz62'||own?.code==='ozSurok'){
    const x=width*Math.SQRT1_2/span,y=depth*Math.SQRT1_2/span
    map.matrixAutoUpdate=false
    map.matrix.set(x,-y,0,x,y,0,0,0,1)
  }
  room.tiledFloor=plane(room,0,0,0,width,depth,[-Math.PI/2,0,0],shade(new MeshLambertMaterial({map}),room.lighting))
}

// A single diffuse mask grounds static furniture without real-time shadow maps.
// The plane faces upwards, so negative local Z corresponds to the top of the canvas.
export function shadows({width:w,depth:d,obstacles,extra,scene}) {
  const size=512
  const ctx=paint(size,size)
  if(!ctx)return
  ctx.fillStyle='#27180f'
  const px=size/w,pz=size/d
  for(let i=0;i<8;i++){
    const dx=.042*i*px, dz=.042*i*pz
    ctx.globalAlpha=.089
    ctx.fillRect(0,0,size,dz)
    ctx.fillRect(0,size-dz,size,dz)
    ctx.fillRect(0,0,dx,size)
    ctx.fillRect(size-dx,0,dx,size)
    ctx.globalAlpha=.069
    for(const o of obstacles) {
      const x=size/2+(o.x-o.halfX)*px-dx
      const z=size/2+(o.z-o.halfZ)*pz-dz
      ctx.fillRect(x,z,2*o.halfX*px+2*dx,2*o.halfZ*pz+2*dz)
    }
  }
  plane({extra,scene},0,.015,0,w,d,[-Math.PI/2,0,0],
    new MeshBasicMaterial({map:material(ctx),transparent:true,depthWrite:false}))
}
