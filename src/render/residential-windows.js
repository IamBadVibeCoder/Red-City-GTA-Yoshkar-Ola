import {residenceSeed} from './home-lights.js'
import * as T from 'three'
import {Batch,canvasTexture,random} from './mesh.js'

// Thirty-two small views behind the frames. The lower rows are longer
// loggias. Drapes, reflections and individual sashes are drawn from scratch.
function panes(){
  if(typeof document==='undefined')return null
  const rnd=random(6009)
  return canvasTexture(1024,1024,(ctx,w,h)=>{
    const fill=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
    const grad=(a,b)=>{
      const g=ctx.createLinearGradient(0,0,0,128)
      g.addColorStop(0,a);g.addColorStop(1,b)
      return g
    }
    const fabrics=['#d9c2a8','#d18968','#efce9e','#bfc4bd','#864849','#8b98a5','#bdd7d3']
    const frame=['#eae6dc','#bec3c5','#fdf7e7','#f6f0de','#dfdcc8','#fff5e0','#987356']
    for(let i=0;i<32;++i){
      const large=i>=16,bars=large?4+Math.floor(rnd()*3):2
      const x=i%4*256,y=Math.floor(i/4)*128
      const light=i%9===4
      const tint=frame[Math.floor(rnd()*frame.length)]
      ctx.save()
      ctx.translate(x,y)
      ctx.beginPath();ctx.rect(0,0,256,128);ctx.clip()
      fill(tint,0,0,256,128)
      const width=244/bars
      for(let j=0;j<bars;j++){
        const a=6+j*width,b=width-(large?4:8)
        fill('#544e49',a,4,b+3,119)
        fill(grad(light?'#cf9763':'#191f2c',light?'#f8d7a3':'#544a42'),a+2,6,b,114)
        ctx.save()
        ctx.beginPath();ctx.rect(a+2,6,b,114);ctx.clip()
        if(rnd()<.42){
          fill('#f2deba85',a,88,b,7)
          for(let k=0;k<6;k++)fill('#483729a1',a+rnd()*b,78+rnd()*6,3+rnd()*5,10)
        }
        // Curtains and blinds
        if(rnd()<.61){
          const n=rnd()*.82+.16,shift=j%2?1-n:0
          const color=fabrics[Math.floor(rnd()*fabrics.length)]
          fill(color,a+b*shift,5,b*n,115)
          for(let k=0;k<b*n;k+=large?2.5:6){
            fill('rgba(33,22,18,'+(.074+rnd()*.26)+')',a+shift*b+k,4,large?1:3.1,120)
          }
        }
        if(rnd()<.29){
          const h=14+rnd()*87
          fill('#d2c4ae',a,4,b+3,h)
          for(let k=7;k<h+1;k+=4)fill('#52473566',a,k,b+3,1.3)
          fill('#302a2470',a,h+4,b+3,2)
        }
        if(rnd()<.25) {
          const y=104+rnd()*5
          fill('#9c664d',a+b*.35,y,b*.27,118-y)
          for(let k=0;k<11;k++) {
            ctx.fillStyle=k%2?'#576035':'#445d31'
            ctx.beginPath();ctx.ellipse(a+b*(.32+.34*rnd()),y-rnd()*14,3,7,rnd()*3,0,Math.PI*2);ctx.fill()
          }
        }
        // A translucent skyline over the interior and a pale sky at the top.
        fill(grad('#93bfd587','#8297a00d'),a,0,b+2,120)
        if(rnd()<.78) {
          const y=59+22*rnd()
          fill(i%2?'#ba66436a':'#d5a2615b',a,y,b+2,100)
          for(let v=y+5;v<120;v+=15)for(let k=a-7;k<a+b;k+=large?14:34)
            fill('#45546465',k,v,large?8:16,9)
        }
        fill(grad('#10141d61','#49577103'),a,0,b+2,26)
        ctx.restore()
        if(rnd()<.27){
          fill(tint,a,26,b+2,4);fill('#746b6055',a,30,b+2,1.5)
        }
      }
      fill(grad('#362d2b63','#a9967d00'),0,0,256,9)
      fill('#6d655e',0,125,256,3)
      fill('#ffffff98',0,122,256,3)
      ctx.restore()
    }
  },false)
}

export class ApartmentWindows {
  batch=new Batch()
  rnd=random(352)
  draw(w,u,y,d,width=1.48,height=1.63){
    const wide=width>2.25
    const n=(wide?16:0)+Math.floor(this.rnd()*16)
    const seed=residenceSeed(Math.round(w.x),Math.round(w.z),Math.round(u*2),Math.round(y))
    const v=1-((n>>2)+1)/8+.001,t=seed+n%4/4+.00096
    const r=width/2,h=height/2
    const point=(x,z)=>w.point(u+x,y+z,d)
    this.batch.quad(0xffffff,point(-r,-h),point(r,-h),point(r,h),point(-r,h),
      [t,v,t+.248,v,t+.248,v+.123,t,v+.123])
  }
  finish(group){
    if(!this.batch.pos.length)return
    const map=panes()
    const mat=new T.MeshPhongMaterial({map,side:T.DoubleSide,specular:0x646565,shininess:27})
    mat.userData.apartments=true
    const mesh=this.batch.build(mat,group,false)
    mesh.userData.ownMaterial=true
  }
}
