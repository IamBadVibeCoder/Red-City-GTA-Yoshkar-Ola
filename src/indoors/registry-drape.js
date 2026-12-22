const pi=Math.PI,tau=2*pi
const gold=0xc58a42,brass=0xe0b65f
const ochre=[0xbb7928,0xe4b464,0x855020]
const velvet=[0x40363c,0x5c4d48,0x29262e]
const lavender=[0xb871a1,0xd7b5d7,0x8c5389]
const satin=[0xe8a7b6,0xffd9d4,0xa5759d]
// A soft luminous background carries the lace. The pleated, gathered side
// curtains in front are 3D surfaces, with vertex colour in the deep folds.
function lace(c,w,h,ceremony){
  const g=c.createLinearGradient(0,0,0,h)
  const hues=ceremony?['#c4cfe4','#f7faff','#b5c3cb','#f9f8f2']:['#e3cce4','#fff4ed','#e3dee5','#efe4e8']
  hues.forEach((v,i)=>g.addColorStop(i/3,v))
  c.fillStyle=g;c.fillRect(0,0,w,h)
  if(ceremony){
    c.fillStyle='#b2bdca72'
    c.fillRect(w*.475,0,w*.04,h)
    c.fillRect(0,h*.275,w,h*.031)
    c.fillRect(0,h*.66,w,h*.031)
    for(let i=0;i<42;i++){
      const x=w*((i*41)%73)/73,y=h*(.41+.36*Math.cos(i*.91))
      c.fillStyle='#6389870a';c.beginPath();c.arc(x,y,w*.119,0,tau);c.fill()
    }
  }
  for(let i=0;i<12;i++){
    const x=i*w/12
    c.fillStyle='rgba(113,108,151,.21)'
    c.fillRect(x,0,w/24,h)
    c.fillStyle='#ffffff41'
    c.fillRect(x+w/28,0,w/29,h)
    for(let j=0;j<20;j++){
      const y=h-j*h*.057
      c.strokeStyle=j%3?'#ffffff66':'#ffffffae';c.lineWidth=1.7
      c.beginPath();c.moveTo(x,y)
      c.bezierCurveTo(x+w*.01,y+11,x+w*.07,y+13,x+w*.083,y-1);c.stroke()
    }
  }
}
function gather(m,k,x,y,z,w,h,side,tone){
  const [main,lit,dark]=tone
  let row
  for(const [t,pos,size] of [[0,.454,.31],[.068,.465,.271],[.232,.482,.121],
    [.253,.469,.108],[.376,.397,.242],[.771,.346,.321],[1,.312,.382]]){
    const verts=[]
    for(let i=0;i<=26;i++){
      const u=i/26,fold=Math.cos(u*pi*12+.6*t)
      const radius=.041*(.45+size*2.7)
      const off=.086*(1-(u-.5)**2*4)+.034*Math.cos(t*2.7)
      const a=x+side*w*(pos+size*(u-.5))
      const b=y+t*h+(t===0?.025*(1-fold):0)
      const d=z+off+fold*radius
      verts.push(m.point(fold<-.4?dark:fold>.44?lit:main,...k.point(a,b,d)))
    }
    if(row)for(let i=0;i<26;i++)m.quad(row[i],verts[i],verts[i+1],row[i+1])
    row=verts
  }
  k.ball(tone===ochre?0x927038:0xb54670,x+side*w*.472,y+h*.242,z+.081,.322,.103,.261,0,-side*.13)
}
function swag(m,k,x,y,z,w,h,tone,a,b,sag,shift,fringe){
  const [main,lit,dark]=tone
  let prev
  for(let n=0;n<=10;n++){
    const row=[]
    for(let i=0;i<=19;i++){
      const u=i/19,curve=4*u*(1-u),t=n/10
      const lift=h*(.044+(.171*t+sag)*Math.sqrt(curve)+(1-u)*a[1]+u*b[1])
      const depth=z+shift+.048*Math.sin(pi*u)+.022*t+(n%2?.02:-.016)
      const px=x+w*(a[0]*(1-u)+b[0]*u)
      row.push(m.point(n%2?lit:n%4?main:dark,...k.point(px,y+h-lift,depth)))
      if(n===10&&fringe)k.ball(brass,px,y+h-lift-.034,depth,.028,.067,.028)
    }
    if(prev)for(let i=0;i<19;i++)m.quad(prev[i],row[i],row[i+1],prev[i+1])
    prev=row
  }
}
export function curtain(m,k,x,y,z,w,h,ceremony){
  k.box(0xebe4d7,x,y+h*.5,z,w,h,.101)
  k.label('lace'+ceremony,168,240,(c,W,H)=>lace(c,W,H,ceremony),x,y+h*.5,z+.074,w-.032,h-.019,false)
  k.rod(ceremony?gold:0x9f7396,x,y+h,z+.123,.035,w*1.164,.036,0,pi/2)
  for(const s of [-1,1]){
    gather(m,k,x,y,z+.092,w,h,s,ceremony?ochre:lavender)
    swag(m,k,x,y,z,w,h,ceremony?velvet:lavender,[s*.528,.016],[s*.036,.013],-.048,.242,ceremony)
  }
  swag(m,k,x,y,z,w,h,ceremony?ochre:satin,[-.302,-.039],[.302,-.039],-.041,.298,true)
}
function ring(m,k,x,y,z,lean){
  let row
  for(let i=0;i<=32;i++){
    const a=pi*i/16,rv=[]
    for(let j=0;j<6;j++){
      const b=pi*j/3
      const radius=.165+.021*Math.cos(b)
      const dx=Math.cos(a)*radius
      rv.push(m.point([0xffdb63,0xe2991b,0xffecbd,0x956225,0xb07427,0xd39315][j],
        ...k.point(x+Math.cos(lean)*dx,y+Math.sin(a)*radius,z+Math.sin(lean)*dx+.021*Math.sin(b))))
    }
    if(row)m.strip(row,rv)
    row=rv
  }
}
function pendantBloom(m,k,u,y,z,h,seed){
  const shades=[0xf1dbf1,0x865189,0xf6e8df,0xb668a0]
  const color=shades[seed%4]
  const n=8+seed%5
  let x=u
  for(let i=0;i<n;i++){
    const t=i/n,b=y-h*t
    const radius=.07-.034*t
    x+=.013*Math.sin(i+seed)
    const hub=m.point(0x60366e,...k.point(x,b+.024,z))
    for(let j=0;j<5;j++){
      const a=tau*j/5+i
      const petals=(angle,r,dy,c)=>m.point(c,...k.point(x+Math.cos(angle)*r,b+dy,z+Math.sin(angle)*r))
      const outer=petals(a,radius,-.061,color)
      m.quad(hub,petals(a-.71,radius*.612,-.036,0xe7d2ef),outer,petals(a+.71,radius*.716,-.043,color))
    }
  }
}
export function canopy(m,k){
  curtain(m,k,0,.001,0,3.073,2.629,false)
  ring(m,k,-.093,2.183,.534,-.318)
  ring(m,k,.093,2.186,.541,.287)
  for(let j=-9;j<=9;j++){
    const x=j*.128,top=2.055-Math.abs(j)*.042
    k.ball(j%3?0x435f32:0x71924b,x,top,.482,.275,.151,.199,0,j*.461)
    k.ball(j%2?0xdda6bc:0xf0e3c1,x,top+.018,.568,.116,.129,.117)
    if(j%2)pendantBloom(m,k,x,top-.041,.523,.291+.223*(1+Math.cos(j*2.93)),j+9)
  }
  for(const s of [-1,1]){
    let prev
    for(let i=0;i<=12;i++){
      const t=i/12,a=s*(.721+.894*t),b=2.102-1.621*t+.176*Math.sin(t*pi)
      const line=[]
      for(let j=0;j<=8;j++){
        const dy=(j-4)*.034
        line.push(m.point(j%2?0xe5b2ca:0xb77bad,...k.point(a+dy,b,.566+.014*(j%2))))
      }
      if(prev)for(let j=0;j<8;j++)m.quad(prev[j],line[j],line[j+1],prev[j+1])
      prev=line
    }
    for(let i=0;i<5;i++){
      const a=2.3*i
      k.ball(i%2?0x994c75:0xd9a363,s*1.49+Math.sin(a)*.091,.592+Math.cos(a)*.102,.593,.147,.14,.123)
    }
  }
  k.block(0,.27,3.628,.849)
}
