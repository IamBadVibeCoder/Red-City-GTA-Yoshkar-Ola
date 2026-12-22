import {random} from '../src/render/mesh.js'

// Four strips. The first three hold branch sprays and bark. The last
// carries loose leaves for the ground. All colours are sRGB.
export function draw(){
  const target=document.createElement('canvas'),canvas=document.createElement('canvas')
  target.width=target.height=1536
  canvas.width=canvas.height=3072
  const p=canvas.getContext('2d')
  const rng=random(0xeacd1),turn=Math.PI*2
  const pal=[
    [[202,183,68],[218,183,69],[186,174,64],[222,199,82],[142,159,61],[174,163,75]],
    [[207,104,30],[202,92,28],[224,154,44],[192,79,31],[237,168,61],[217,118,36]],
    [[121,145,54],[114,134,60],[132,159,57],[168,162,69],[147,156,66],[102,130,44]]]
  const tint=(a,k=1)=>'rgb('+a.map(v=>Math.max(1,Math.min(255,Math.round(v*k)))).join(',')+')'
  const colors=['#493628','#3f2d1f','#3c3521']
  const lens=(x,y,w,h,ang,c)=>{
    p.beginPath()
    p.ellipse(x,y,w,h,ang,0,turn)
    p.fillStyle=c
    p.fill()
  }
  function leaf(x,y,angle,h,w,kind,k){
    const c=pal[kind][Math.floor(rng()*6)]
    p.save()
    p.translate(x,y)
    p.scale(1,1)
    p.rotate(angle)
    p.scale(w,h)
    const shape=kind===1?[[0,.54],[-.38,.29],[-.93,.36],[-.76,.08],[-1,-.28],[-.44,-.24],[-.54,-.74],[-.28,-.64],[0,-1.16],[.27,-.67],[.52,-.72],[.43,-.27],[.98,-.33],[.77,-.06],[.94,.26],[.55,.24],[.39,.53]]:
      [[0,.82],[-.55,.71],[-.92,.36],[-.98,.14],[-.91,-.28],[-.67,-.48],[-.23,-.81],[0,-1.19],[.32,-.71],[.79,-.56],[.97,-.21],[.91,.37],[.61,.71]]
    p.fillStyle=tint(c,k*.84)
    p.beginPath()
    for(const a of shape)p.lineTo(...a)
    p.closePath()
    p.fill()
    p.fillStyle=tint(c,k*1.14)
    p.beginPath()
    for(const a of shape.slice(0,Math.ceil(shape.length*.5)))p.lineTo(...a)
    p.fill()
    p.fillStyle=tint(c,k*1.29)
    p.fillRect(-.03,-.74,.06,1.67)
    p.restore()
  }
  function bark(i){
    const base=i===0?[181,172,154]:i===1?[95,75,60]:[82,76,65]
    p.fillStyle=tint(base)
    p.fillRect(0,0,512,512)
    for(let n=0;n<8240;n++){
      const x=rng()*512,y=rng()*512
      const wide=n<350?5+15*rng():.45+rng()*1.95
      const long=(n<350?52:5)+rng()*(n<350?123:39)
      const k=.48+rng()*.91
      const a=i===0?rng()*.06-.03:Math.sin(x*.31)*.17
      p.globalAlpha=.12+.41*rng()
      for(const d of [0,512,-512]){
        lens(x+.9,y+d,wide,long,a,tint(base,k*1.29))
        lens(x,y+d,wide*.72,long,a,tint(base,k*.69))
      }
    }
    p.globalAlpha=1
    if(i===0){
      for(let j=0;j<390;j++){
        const x=512*rng(),y=512*rng()
        const len=.9+rng()**4*19
        lens(x,y,len,.5+len*.095,.07,colors[i])
        if(j%8===1)lens(x+len*.5,y+3,len*.56,.9,.13,'#504237')
      }
      for(let j=0;j<27;j++){
        const x=512*rng(),y=512*rng(),r=1+rng()**2*8
        for(let l=0;l<18;l++)lens(x+(rng()-.5)*r*3,y+(rng()-.5)*r*4,r*rng(),r*rng(),0,'#342c25')
      }
    }
  }
  function crown(kind,index){
    const group=[]
    const broad=kind===1
    for(let i=0;i<17;i++){
      const a=(i*.382+.019*rng())*turn
      const r=31+154*Math.sqrt(rng())
      const x=256+r*Math.sin(a),y=256+r*Math.cos(a)
      const from=kind===0?[256,63]:[256,435]
      p.strokeStyle=colors[kind]
      p.lineWidth=1.1+rng()*1.76
      p.beginPath()
      p.moveTo(...from)
      p.quadraticCurveTo(x+(rng()-.5)*88,256+(rng()-.5)*79,x,y)
      p.stroke()
      group.push([x,y,.69+.38*rng()])
    }
    for(let layer=0;layer<3;layer++){
      for(const [x,y,a] of group){
        for(let n=0;n<(kind===0?37:21);n++){
          const r=Math.sqrt(rng())*(83-layer*13)
          const b=rng()*turn
          const X=x+Math.sin(b)*r,Y=y+Math.cos(b)*r
          if(X<26||Y<30||X>486||Y>484||Math.hypot(X-256,Y-256)>218+rng()*15)continue
          const h=(broad?12:kind===0?7:9)*(1+rng()*.78)
          const k=a*(.54+.248*layer+rng()*.29)*(1.08-.00036*Y)*(1-.075*index)
          const ang=kind===0?Math.PI+(rng()-.5)*1.6:b
          leaf(X,Y,ang,h,h*(.42+.44*rng()),kind,k)
        }
      }
    }
  }
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    p.save()
    p.scale(1.5,1.5)
    p.translate(j*512,i*512)
    p.beginPath();p.rect(0,0,512,512);p.clip()
    if(i===3){
      const count=[69,48,33,23][j]
      for(let n=0;n<count;n++){
        const a=turn*rng(),r=Math.sqrt(rng())*207
        const x=256+Math.cos(a)*r,y=256+Math.sin(a)*r
        const angle=turn*rng(),size=7+16*rng()
        lens(x-2,y+2,size*.81,size*1.04,angle,'rgba(39,23,10,.63)')
        leaf(x,y,angle,size,size*.89,n%3,.64+.51*rng())
      }
    }else if(j===3)bark(i)
    else crown(i,j)
    p.restore()
  }
  target.getContext('2d').drawImage(canvas,0,0,1536,1536)
  return target.toDataURL('image/webp',.83)
}

// Spruce fans, fissured bark and a matching distant silhouette. Leave
// gutters around all four tiles so the mip chain cannot leak dark bark.
export function fir(){
  const target=document.createElement('canvas'),canvas=document.createElement('canvas')
  target.width=target.height=1024
  canvas.width=canvas.height=2048
  const p=canvas.getContext('2d')
  p.scale(2,2)
  p.lineCap='round'
  const rnd=random(140919),turn=2*Math.PI
  const tone=(k,c=[84,113,74])=>'rgb('+c.map(v=>Math.round(v*k)).join(',')+')'
  const line=(x,y,u,v,w,c)=>{
    p.strokeStyle=c;p.lineWidth=w
    p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()
  }
  function frond(x,y,a,l,k,close){
    const c=Math.sin(a),s=-Math.cos(a)
    const w=close?3.8:2.9
    line(x,y,x+c*l,y+s*l,w,tone(k*.74))
    const n=close?Math.ceil(l):Math.ceil(l*.6)
    for(let i=0;i<n;i++){
      const t=rnd(),h=(.39+rnd()*.82)*(1-t*.58)*w*2.15
      const u=x+c*t*l,v=y+s*t*l
      for(const sign of [-1,1]){
        const b=a+sign*(.39+rnd()*.94)
        const hue=rnd()<.42?[102,136,107]:[101,122,56]
        line(u,v,u+Math.sin(b)*h,v-Math.cos(b)*h,.8+rnd()*1.38,tone(k*(.62+rnd()*.56),hue))
      }
    }
  }
  function fan(index){
    const angle=(index-1)*.067
    line(128,244,128+200*Math.sin(angle),23,3.8,'#594031')
    for(let i=0;i<18;i++){
      const u=i/18,x=128+Math.sin(angle)*186*u,y=233-185*u
      for(const side of [-1,1]){
        const a=angle+side*(1.145-u*.53+rnd()*.19)
        const length=(90-58*u)*(.81+rnd()*.27)
        const c=Math.sin(a),s=-Math.cos(a)
        line(x,y,x+c*length,y+s*length,2.1,'#563c22')
        for(let j=0;j<7;j++){
          const t=j/7
          frond(x+c*t*length,y+s*t*length,a+(j%2?1:-1)*(.35+rnd()*.78),15+rnd()*16,.52+rnd()*.65+u*.16,true)
        }
        frond(x,y,a,length+1,.94+rnd()*.37,true)
      }
    }
    frond(128+Math.sin(angle)*173,63,angle,48,1.22,true)
  }
  function clip(x,y,w,h,paint){
    p.save()
    p.translate(x,y)
    p.beginPath();p.rect(4,4,w-8,h-8);p.clip()
    paint();p.restore()
  }
  for(let i=0;i<3;i++)clip(i*256,0,256,256,()=>fan(i))
  p.fillStyle='#594837'
  p.fillRect(768,0,256,256)
  for(let i=0;i<7100;i++){
    const x=768+256*rnd(),y=256*rnd()
    const c=tone(.52+rnd()*.81,[112,87,68])
    line(x,y,x+2*rnd(),y+rnd()*16,1+3.4*rnd(),c)
  }
  clip(0,256,512,768,()=>{
    line(256,761,256,103,17,'#584134')
    line(256,744,256,51,7,'#705a41')
    line(256,71,256,18,3,'#57412d')
    for(let j=0;j<88;j++){
      const h=j/88,x=256+4*Math.sin(h*18),y=631-h*591
      const radius=216*(1-h**1.3)*(.726+.274*rnd())+6
      for(let i=0;i<4;i++){
        const w=i<2?radius:rnd()*radius*.7,side=i%2?1:-1
        const rise=w*(rnd()-.43)*.49
        const shade=.4+.34*h+.32*rnd()
        for(let k=0;k<37;k++){
          const f=k/37
          const v=y+rise*f+23*Math.sin(Math.PI*f)
          const u=x+w*f*side
          const a=Math.PI+(rnd()-.5)*1.02-side*(.7+f*.245)
          const length=(.69+.67*rnd())*(46-15*f)*(1-.52*h)
          frond(u,v,a,length,shade*(.69+rnd()*.82),false)
        }
        frond(x,y,side*1.41,Math.max(14,w*.87),shade*1.17,false)
      }
    }
    frond(256,47,0,39,1.12,false)
  })
  target.getContext('2d').drawImage(canvas,0,0,1024,1024)
  return target.toDataURL('image/webp',.86)
}
