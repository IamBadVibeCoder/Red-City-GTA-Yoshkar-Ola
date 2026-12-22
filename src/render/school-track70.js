import {canvasTexture,random} from './mesh.js'
import {schoolOval} from '../geo/school70.js'

// All markings are painted into the same rubber and grass surface.
// Several coincident 120 m strips would otherwise follow different
// chords across the hillside and hide one another at the far bend.
const {angle,x,z,length,depth,basket,field}=schoolOval
const C=Math.cos(angle),S=Math.sin(angle)
function paint(g,W,H){
  g.save()
  g.translate(W*.5,H*.5)
  g.scale(W/length,H/depth)
  function rect(color,x,y,w,h){
    g.fillStyle=color
    g.fillRect(x-w*.5,y-h*.5,w,h)
  }
  function line(color,width,x,y,u,v){
    g.beginPath()
    g.moveTo(x,y)
    g.lineTo(u,v)
    g.strokeStyle=color
    g.lineWidth=width
    g.stroke()
  }
  function arc(radius,a=0,b=2*Math.PI,x=0,y=0){
    g.beginPath()
    g.arc(x,y,radius,a,b)
    g.stroke()
  }
  const white='#e9e9d8',finish='#dfd5b9'
  rect('#67814e',0,0,length+.4,depth+.4)
  g.lineJoin='round'
  const run=37.42
  function loop(r,color,width){
    g.beginPath()
    g.moveTo(-run,-r)
    g.lineTo(run,-r)
    g.arc(run,0,r,-Math.PI/2,Math.PI/2)
    g.lineTo(-run,r)
    g.arc(-run,0,r,Math.PI/2,1.5*Math.PI)
    g.closePath()
    g.strokeStyle=color
    g.lineWidth=width
    g.stroke()
  }
  const inner=18.41,lane=1.124
  loop(inner+1.5*lane,'#b55440',3.51)
  for(let j=0;j<=3;j++)loop(inner+j*lane,finish,.074)
  for(const k of [-1,1]){
    line(white,.123,run*k,inner*k,run*k,(inner+3*lane)*k)
    for(let j=0;j<3;j++)line(white,.094,-k*(run-3.52*j),k*(inner+j*lane),-k*(run-3.52*j),k*(inner+(j+1)*lane))
  }
  g.save()
  g.translate(field,0)
  rect('#668e4d',0,0,62.88,33.66)
  for(let j=-5;j<5;j++)rect(j%2?'#68904f':'#729755',j*6+3,0,6.03,31.42)
  g.lineWidth=.123
  g.strokeStyle=white
  g.strokeRect(-30,-15.71,60,31.42)
  arc(4.55)
  line(white,.123,0,-15.71,0,15.71)
  rect(white,0,0,.26,.26)
  for(const k of [-1,1]){
    g.strokeRect(k*30,-8.17,-k*8.15,16.34)
    g.strokeRect(k*30,-5.19,-k*3.34,10.38)
    rect(white,24*k,0,.25,.25)
    const a=k>0?Math.PI:0
    arc(4.17,a-1.026,a+1.026,24*k,0)
  }
  g.restore()
  g.save()
  g.translate(basket,0)
  g.rotate(Math.PI*.5)
  rect('#98655f',0,0,28.94,15.87)
  g.lineWidth=.099
  g.strokeStyle=white
  g.strokeRect(-13.21,-7.08,26.42,14.16)
  arc(1.76)
  line(white,.099,0,-7.08,0,7.08)
  for(const k of [-1,1]){
    rect('#b5796a',k*10.36,0,5.55,4.62)
    g.strokeRect(13.21*k,-2.31,-5.61*k,4.62)
    arc(1.73,0,2*Math.PI,7.6*k)
    const a=k>0?Math.PI:0
    arc(6.32,a-1.729,a+1.729,12.16*k)
  }
  g.restore()
  g.restore()
  const pixels=g.getImageData(0,0,W,H),data=pixels.data,rng=random(1790)
  for(let k=0;k<data.length;k+=4){
    const shift=Math.round((rng()-.5)*16)
    data[k]+=shift
    data[k+1]+=shift
    data[k+2]+=shift
  }
  g.putImageData(pixels,0,0)
}
export function schoolTexture70(mat){
  if(mat.map||typeof document==='undefined')return
  mat.map=canvasTexture(1536,568,paint,false)
  mat.map.anisotropy=8
  mat.needsUpdate=true
}
export function schoolSurface70(g,area){
  // Use the surveyed four corners, retaining every original land boundary.
  // The paint is tied to the same metric frame as the physical goalposts.
  const b=g.use('schoolFloor'),p=area.p,X=31,Z=12,n=b.pos.length/3,white={r:1,g:1,b:1}
  for(let j=0;j<=Z;j++)for(let i=0;i<=X;i++){
    const u=i/X,v=j/Z
    const at=k=>v*((1-u)*p[k]+u*p[k+2])+(1-v)*(u*p[k+4]+(1-u)*p[k+6])
    const a=at(0),d=at(1)
    b.vertex(a,-.009,d,white,.5+((a-x)*C+(d-z)*S)/length,.5+((a-x)*S-(d-z)*C)/depth)
    if(i&&j){
      const q=n+j*(X+1)+i
      b.idx.push(q-X-2,q-1,q,q-X-2,q,q-X-1)
    }
  }
}
