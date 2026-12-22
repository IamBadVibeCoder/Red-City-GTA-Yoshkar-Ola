import * as T from 'three'
import { Batch, canvasTexture } from '../render/mesh.js'
import { band, fadeMaterial } from '../render/visibility.js'
import { publicLines } from '../life/transit.js'
import {linesAt} from '../life/departures.js'

export function stopDetails(q) {
  const rows=new Map()
  for(const {number,next,distance} of linesAt(publicLines,q)){
    const key=number+'/'+next
    if(!rows.has(key))rows.set(key,{number,next,distance})
  }
  return [...rows.values()]
}

const w=384,h=256
const routeTint=new Map(publicLines.map(l=>[l.ref,l.shuttle?'#dfceff':l.bus?'#ffdea2':'#9ff6ed']))
function drawPlate(c,label,city,lines){
  const ink='#10243c',dark='#124486',paper='#f2f1e7'
  c.fillStyle='#203348'
  c.fillRect(0,0,w,h)
  c.fillStyle=paper
  c.fillRect(6,6,w-12,h-12)
  c.fillStyle=dark
  c.fillRect(10,10,w-20,72)
  const text=(s,x,y,px,color,max,align='center')=>{
    c.fillStyle=color
    c.font='700 '+px+'px Arial, sans-serif'
    c.textAlign=align
    c.fillText(s,x,y,max)
  }
  text(label,w/2,58,33,'#fff',w-37)
  if(lines.length>5){
    // A long list of destinations becomes a few pixels high in the
    // scene. Keep the numbers large. Both directions and their next
    // stops are available on the timetable when approaching the sign.
    const numbers=[...new Set(lines.map(q=>q.number))]
    const cols=numbers.length>9?4:3
    const rows=Math.ceil(numbers.length/cols)
    const cell=(w-34)/cols,row=154/rows
    for(let i=0;i<numbers.length;i++){
      const n=numbers[i],col=i%cols
      const x=17+(col+.5)*cell,y=89+row*Math.floor(i/cols)
      c.fillStyle=ink
      c.fillRect(x-cell*.5+3,y+3,cell-6,row-6)
      const size=Math.min(43,(row-8)*.84)
      text(n,x,y+row*.5+size*.36,size,routeTint.get(n)||paper,cell-14)
    }
  }else if(lines.length){
    text('МАРШРУТ',25,109,14,dark,108,'left')
    text('СЛЕДУЮЩАЯ ОСТАНОВКА',146,109,14,dark,211,'left')
    const row=126/lines.length
    for(let i=0;i<lines.length;i++){
      const {number,next}=lines[i], y=119+row*i
      c.fillStyle='#b7c1c5'
      c.fillRect(18,y,w-36,2)
      const mid=y+row/2
      const r=Math.min(23,row/2-2)
      const arrow=Math.min(8,row*.25),size=Math.min(26,row*.76)
      c.fillStyle=ink
      c.fillRect(26,mid-r,76,r*2)
      text(number,64,mid+r*.46,r*1.36,routeTint.get(number)||paper,62)
      c.strokeStyle=dark
      c.lineWidth=Math.min(4,row*.125)
      c.beginPath()
      c.moveTo(111,mid);c.lineTo(133,mid)
      c.moveTo(125,mid-arrow);c.lineTo(134,mid);c.lineTo(125,mid+arrow);c.stroke()
      text(next,146,mid+size*.35,size,ink,211,'left')
    }
  }else{
    text('ОСТАНОВКА',w/2,151,35,ink,w-56)
    c.fillStyle='#b7c1c5'
    c.fillRect(30,170,w-60,2)
    text(city,w/2,218,26,dark,w-44)
  }
  for(const x of [14,w-14])for(const y of [14,h-14]){
    c.fillStyle='#7a8084'
    c.beginPath();c.arc(x,y,3.8,0,Math.PI*2);c.fill()
    c.fillStyle='#d2d7d6';c.fillRect(x-2,y-2,3,3)
  }
}

function atlas(world,rows,cols){
  return canvasTexture(cols*w,Math.ceil(rows.length/cols)*h,c=>{
    rows.forEach((o,i)=>{
      const q=o.signal||o
      const routes=stopDetails(q)
      const {city,street}=world.location(q.x,q.z)
      c.save()
      c.translate(i%cols*w,Math.floor(i/cols)*h)
      drawPlate(c,q.name||street||city,city,routes)
      c.restore()
    })
  },false)
}

function face(b,o,i,cols,count) {
  const rows=Math.ceil(count/cols)
  const x=i%cols,y=Math.floor(i/cols)
  const l=(x+.005)/cols,r=(x+.995)/cols,bottom=1-(y+.995)/rows,top=1-(y+.005)/rows
  const p=(u,v,t)=>[o.x+u*o.cos-t*o.sin,v+(o.ground||0),o.z+u*o.sin+t*o.cos]
  for(const s of [-1,1]){
    const a=.498*s,depth=.089*s
    b.quad(0xffffff,p(-a,1.586,depth),p(a,1.586,depth),p(a,2.25,depth),p(-a,2.25,depth),
      [l,bottom,r,bottom,r,top,l,top])
  }
  const flat=new Array(4).fill([l+.014/cols,top-.014/rows]).flat()
  for(const y of [1.586,2.25])b.quad(0xbbbdbf,p(-.498,y,-.089),p(.498,y,-.089),p(.498,y,.089),p(-.498,y,.089),flat)
  for(const x of [-.498,.498])b.quad(0xb3b6b7,p(x,1.586,-.089),p(x,1.586,.089),p(x,2.25,.089),p(x,2.25,-.089),flat)
}

// One atlas and one draw for all visible signs. Moving a few metres does
// not cause a texture upload unless stations enter or leave the active set.
export class Stops {
  constructor(scene) { this.scene=scene }
  update(fixtures) {
    if(this.last===fixtures.focus&&this.changed===fixtures.changed)return
    this.last=fixtures.focus
    this.changed=fixtures.changed
    const rows=[]
    for(const o of fixtures.objects.values())if(o.kind==='stop'&&o.hp>0)rows.push(o)
    const key=rows.map(o=>o.id).join('|')
    if(this.key===key)return
    this.key=key
    this.dispose()
    if(!rows.length)return
    const cols=Math.ceil(Math.sqrt(rows.length))
    const b=new Batch()
    for(let i=0;i<rows.length;i++)face(b,rows[i],i,cols,rows.length)
    const map=atlas(fixtures.world,rows,cols)
    const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map})
    fadeMaterial(material,band(86,117))
    const mesh=this.mesh=new T.Mesh(b.geometry(),material)
    mesh.receiveShadow=true
    this.scene.add(mesh)
  }
  dispose(){
    if(!this.mesh)return
    this.mesh.removeFromParent()
    this.mesh.geometry.dispose()
    this.mesh.material.map.dispose()
    this.mesh.material.dispose()
    this.mesh=null
  }
}
