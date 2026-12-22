// Original repeating road materials. The columns represent a two-wheel
// track, a broader earth road, gravel and a narrow footpath. Alpha encodes
// both a ragged outer edge and the depressions that collect rain.
import {random} from '../src/render/mesh.js'

const W=384,H=768,TAU=Math.PI*2
const sat=v=>Math.min(1,Math.max(0,v))
const mix=(a,b,t)=>a+(b-a)*t
const smooth=(a,b,x)=>{
  const t=sat((x-a)/(b-a))
  return t*t*(3-2*t)
}
const bell=(n,t)=>Math.exp(-n*n/(t*t))
function grid(rng,n,m){
  const values=Float32Array.from({length:n*m},()=>rng()*2-1)
  return (x,y)=>{
    x*=n;y*=m
    const ix=Math.floor(x),iy=Math.floor(y),l=ix%n,r=(ix+1)%n
    const a=iy%m*n,b=(iy+1)%m*n,u=smooth(0,1,x-ix),v=smooth(0,1,y-iy)
    return mix(mix(values[a+l],values[a+r],u),mix(values[b+l],values[b+r],u),v)
  }
}
function drawStrip(c,id){
  const rut=id===0,gravel=id===2,path=id===3
  const rng=random(8264+id*759)
  const [big,medium,small,grain,tuft,trail,wave,side]=
    [[6,13],[15,38],[43,99],[132,287],[131,48],[76,12],[5,4],[12,21]].map(([x,y])=>grid(rng,x,y))
  const pic=c.createImageData(W,H),pix=pic.data
  for(let j=0;j<H;j++){
    const v=j/H
    const bend=.017*Math.sin(TAU*v)+.009*Math.sin(TAU*3*v+.7)+.004*wave(.21,v)
    const gap=.223+wave(.88,v)*.017
    const tread=Math.sin(v*TAU*87)
    for(let i=0;i<W;i++){
      const u=i/W
      const mass=big(u,v),mid=medium(u,v),fleck=small(u,v),mineral=grain(u,v)
      const glint=(rng()+rng()-.976),fibre=tuft(u,v),depth=trail(u,v)
      const scatter=fleck*.37+mineral*.19+mid*.48+glint*.21
      const x=u-.5-bend
      const off=side(u,v)*.022+scatter*.012
      const distance=Math.min(u,1-u)+off+Math.abs(bend)*.31
      const edge=path?.071:rut?.04:.036
      const visible=distance>edge-.021
      const rim=1-smooth(edge-.016,edge+.106,distance)
      const line=rut?Math.abs(x)-gap:path?x:Math.abs(Math.abs(x)-.234)-.116
      const width=rut?.072:path?.233:.045
      const wheel=bell(line+fleck*.007+mass*.008,width)
      const dirt=rut?smooth(.103,.203,Math.abs(line)+mass*.06+scatter*.076):path?rim*.63:0
      const grass=sat(dirt*(.71+.28*mass+.22*fibre)+rim*(rut||path?.65:.27))
      const shoulder=rut?bell(Math.abs(line)-.073,.022):rim*.24
      const pattern=rut&&Math.abs(line)<.052&&depth>.19?Math.sin(v*TAU*87+Math.abs(line)*23):0
      const shade=mass*12+mid*8+fleck*9+mineral*10+glint*(gravel?57:32)+fibre*4
      const scrape=wheel*(7*depth+5*tread+pattern*12)+shoulder*13
      const moss=grass*(fibre*16+glint*30+mass*6)
      const pool=smooth(.03,.81,.45*mass-.29*mid+.32*fleck+.41*depth+wheel*.65-.11)
      const puddle=pool*pool*sat(wheel+.19)*(gravel?.44:1)
      const tone=shade+scrape+moss-16*puddle-11*rim
      let r=gravel?157:path?161:154,g=gravel?145:path?132:126,b=gravel?124:path?98:94
      if(rut){
        r-=29*wheel;g-=25*wheel;b-=19*wheel
      }
      const p=4*(j*W+i)
      pix[p]=mix(r,100,grass)+tone
      pix[p+1]=mix(g,99,grass)+tone
      pix[p+2]=mix(b,57,grass)+tone*.91
      pix[p+3]=visible?132+Math.round(15*puddle)*8:0
    }
  }
  c.putImageData(pic,id*W,0)
  c.save()
  c.translate(id*W,0)
  c.beginPath();c.rect(0,0,W,H);c.clip()
  c.globalCompositeOperation='source-atop'
  const spot=(x,y,r,d,ang,ink)=>{
    c.beginPath()
    c.ellipse(x,y,r,d,ang,0,TAU)
    c.fillStyle=ink
    c.fill()
  }
  // Aggregate in three scales. Pair highlights with their own contact shadows.
  const count=gravel?22410:path?2060:3500
  for(let n=0;n<count;n++){
    const x=rng()*W,y=rng()*H
    const scale=.43+rng()**4*(gravel?2.16:1.75)
    const ang=rng()*Math.PI
    const tone=93+Math.floor(rng()*117)
    const a=gravel?.73:.51
    const col='rgba('+tone+','+(tone-8)+','+(tone-24)+','+a+')'
    spot(x+.21,y+.57,scale,scale*.76,ang,'#29201278')
    spot(x,y-.07,scale,scale*.635,ang,col)
  }
  // Isolated leaves and broken twigs collect near the shoulder.
  for(let n=0;n<(path?376:159);n++){
    const x=.5*W+(rng()<.5?-1:1)*(.49-.22*rng()**2)*W
    const y=rng()*H
    const scale=.73+rng()*2.38,angle=rng()*TAU
    spot(x+.73,y+.8,scale*1.14,scale*.47,angle,'#34230f88')
    spot(x,y,scale,scale*.47,angle,['#ae5925','#dea333','#f4be56','#865126'][n%4])
    spot(x,y,scale,.17,angle,'#674217')
  }
  c.restore()
}
export function draw(){
  const canvas=document.createElement('canvas')
  canvas.width=W*4
  canvas.height=H
  const c=canvas.getContext('2d',{willReadFrequently:true})
  for(let n=0;n<4;n++)drawStrip(c,n)
  return canvas.toDataURL('image/webp',.795)
}
