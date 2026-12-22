import {CanvasTexture,Mesh,PlaneGeometry,MeshBasicMaterial,SRGBColorSpace} from 'three'
import {print,text} from './press.js'
import {sign} from './finish.js'

const wood=0x9b5931,steel=0x363133,paper=0xfffaeb
const ink=['#132930','#b14524','#f1b945','#275365','#79262e','#e3dac2','#101629']
const works=['После ливня','Первый рейс','Длинная тень','Над водой','До конца смены','Круг']
const side=Math.PI*.5

// Original linocut-style prints, composed with coloured paper shapes.
function panel(ctx,w,h,i){
  const c=n=>ink[(n+i)%ink.length]
  ctx.fillStyle=c(2);ctx.fillRect(0,0,w,h)
  const circle=(x,y,r,k)=>{ctx.beginPath();ctx.arc(w*x,h*y,w*r,0,2*Math.PI);ctx.fillStyle=c(k);ctx.fill()}
  const shape=(k,...points)=>{
    ctx.beginPath();ctx.fillStyle=c(k)
    for(let n=0;n<points.length;n+=2)ctx.lineTo(w*points[n],h*points[n+1])
    ctx.closePath();ctx.fill()
  }
  circle(i%2?.32:.65,.29,.238,5)
  if(i===2||i===5){
    for(let j=0;j<14;j++){
      const a=j*.45,x=.5+.61*Math.cos(a),y=.5+.45*Math.sin(a)
      shape(j%3,.53,.49,x,y,x-.112,y+.091)
    }
    for(let j=0;j<6;j++)circle(.49,.48,.358-.053*j,j+2)
    shape(0,.485,.32,.5,.5,.78,.61,.536,.474)
  }else{
    for(let j=0;j<8;j++){
      const x=j*.144-.047,y=.496+.135*Math.sin(j*17+i)
      shape(4+j%3,x,.83,x,y,x+.084,y-.133,x+.144,y,x+.144,.83)
      for(let f=0;f<3;f++)for(let n=0;n<2;n++){
        const a=x+.023+n*.063,b=y+.028+.052*f
        shape(3*j+n+f,a,b,a+.031,b-.016,a+.033,b+.032,a,b+.039)
      }
    }
    shape(3,-.1,.81,1.1,.643,1,1,0,1)
    for(let j=0;j<25;j++){
      const a=.5+.42*Math.cos(j*16),b=.788+.009*j
      shape(j%6,a-.14,b+.023,a+.3,b-.016,a,b+.017)
    }
  }
  for(let n=0;n<1050;n++){
    ctx.fillStyle=n%4?'#00000022':'#ffffef69'
    ctx.fillRect((n*3847)%w,(n*587+n*n*.532)%h,1+(n%3),.95)
  }
}

function frame(r,s,z,i){
  const k=r.kit,x=s*(r.width*.5-.133),a=-s*side
  const w=i%3===2?1.174:1.04,h=1.38
  k.box(0x302a24,x,1.714,z,w+.096,h+.096,.077,a)
  k.box(paper,x-s*.043,1.714,z,w,h,.015,a)
  k.box(paper,x-s*.012,.848,z+.183,.497,.151,.02,a)
  sign(r,x-s*.026,.848,z+.183,.491,.143,a,0x3e3a34,works[i])
  for(const d of [-1,1])k.rod(0x92867d,x,2.964,z+d*.394,.007,1.03,.007)
  print(r,'paper'+i,174,223,(c,w,h)=>panel(c,w,h,i),x-s*.065,1.714,z,w-.129,h-.134,a)
}
function easel(r,x,z,paint){
  const k=r.kit
  for(const s of [-1,1]){
    k.box(steel,x+s*.292,.75,z,.031,1.57,.026,0,-s*.241,-.158)
    k.box(steel,x+s*.125,.86,z-.307,.026,1.682,.029,0,s*.112,.247)
  }
  k.box(steel,x,1.678,z-.134,.043,.724,.022)
  k.box(wood,x,1.31,z+.042,.684,.878,.034,0,0,-.116)
  k.box(steel,x,1.75,z+.024,.183,.076,.053)
  k.box(0x553326,x,.872,z+.098,.802,.049,.109)
  print(r,'sketch'+paint,176,224,(c,w,h)=>panel(c,w,h,paint),x,1.31,z+.071,.626,.818,0,true,-.116)
  r.block(x,z-.149,.94,.832)
}
export function poster(r,x,y,z,invitation='Сделай фото с площадки'){
  const k=r.kit,w=2.527,h=1.423
  k.box(steel,x,y,z,w+.168,h+.21,.16)
  k.box(0x516063,x,y,z+.087,w+.036,h+.054,.024)
  for(const dx of [-.61,.61]){
    k.rod(steel,x+dx,.65,z-.032,.058,1.3,.058)
    k.box(steel,x+dx,.063,z,.278,.087,.667)
  }
  r.block(x,z,w+.162,.72)
  sign(r,x,y-h/2-.186,z+.019,2.226,.191,0,0x352f32,'УЛИЦА   /   СНИМКИ ГОРОЖАН')
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=672;canvas.height=378
  const g=canvas.getContext('2d')
  g.fillStyle='#192e36';g.fillRect(0,0,672,378)
  for(const [x,y,t] of [[145,110,'#ec7541'],[219,182,'#dca54b'],[332,200,'#879b88']]){
    g.strokeStyle=t;g.lineWidth=28;g.beginPath();g.arc(x,y,118,0,2*Math.PI);g.stroke()
  }
  text(g,'ТВОЙ ГОРОД',388,164,472,'900 68px sans-serif')
  text(g,invitation,388,242,421,'bold 31px sans-serif')
  const map=new CanvasTexture(canvas)
  map.colorSpace=SRGBColorSpace
  const mesh=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({map}))
  mesh.name='Фотовыставка горожан'
  mesh.position.set(x,y,z+.104)
  r.scene.add(mesh);r.extra.push(mesh)
  // Only game screenshots captured by this local save can appear here.
  // Never request a URL from a save or send a photo to a remote gallery.
  let version=0
  r.showPhoto=entry=>{
    if(!/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(entry?.pic)||entry.pic.length>340000)return
    const img=new Image(),requested=++version
    img.onload=()=>{
      if(!mesh.parent||requested!==version)return
      const scale=Math.min(672/img.width,378/img.height)
      g.fillStyle='#0c1619';g.fillRect(0,0,672,378)
      g.drawImage(img,(672-img.width*scale)*.5,(378-img.height*scale)*.5,img.width*scale,img.height*scale)
      g.fillStyle='#142630d9';g.fillRect(0,315,672,63)
      text(g,'Даня   /   '+String(entry.label||'Йошкар-Ола'),32,346,595,'bold 25px sans-serif',paper,'left')
      map.needsUpdate=true
    }
    img.src=entry.pic
  }
}
function chair(r,x,z){
  const k=r.kit
  for(const a of [-1,1])for(const b of [-1,1])
    k.rod(wood,x+a*.211,.224,z+b*.21,.04,.48,.04,0,a*.056,-b*.1)
  k.box(0xbb8354,x,.477,z,.509,.073,.505)
  for(let j=-3;j<=3;j++)k.rod(wood,x+.073*j,.751,z-.226,.019,.516,.019,0,0,-.098)
  k.box(wood,x,.997,z-.25,.56,.136,.06)
  r.block(x,z,.538,.52)
}
export function exhibit(r){
  const {kit:k,width:w,depth:d,height:h}=r
  const rear=d*.5
  const dark=0x2d2726
  // The unplastered end return has a narrow high window and solid jambs.
  k.box(0xb99274,-w*.5+.019,1.82,0,.048,3.64,d)
  const n=25
  const palette=[0xbb683b,0xb85d32,0xc96d39,0xc97540,0xb9653a,0xd78d5a]
  for(let j=0;j<31;j++)for(let t=0;t<=n;t++){
    const z=-rear+(t+(j%2?.5:0))*d/n
    const dz=Math.min(d/n,d-2*Math.abs(z))
    if(dz<.02)continue
    k.box(palette[(j*31+t*17+t*j)%6],-w*.5+.047,.058+j*.116,z,.047,.106,dz-.01)
  }
  for(const s of [-1,1]){
    const x=s*(w*.5-.207)
    k.box(0xe9e5d7,x,h-.14,0,.068,.084,d-.38)
    const z=.1
    k.box(dark,x,1.23,z,.195,2.46,1.49)
    k.box(0xdac6a0,x-s*.113,1.18,z,.055,2.36,1.301)
    k.box(0x647687,x-s*.155,1.501,z,.053,1.45,1.036)
    k.box(wood,x-s*.191,1.514,z,.034,.051,1.02)
    k.box(steel,x-s*.195,1.16,z+s*.55,.045,.434,.038)
    sign(r,x-s*.112,2.716,z,1.824,.298,-s*side,0x463f39,'Смотровая   /   '+(s<0?'01':'02'))
    r.block(x,z,.52,1.51)
    for(let i=0;i<3;i++)frame(r,s,[-4.718,-2.61,4.561][i],s<0?i:i+3)
    const u=s*(w*.5-1.482)
    k.box(0xdddbd3,u,h-.398,0,.067,.065,d-1.8)
    for(const z of [-4.7,-2.61,.13,2.81,4.563]){
      k.rod(0xd5d4ce,u,h-.209,z,.02,.395,.02)
      k.rod(0xe9e8e4,u,h-.506,z,.092,.211,.092)
      k.rod(0xfffbf1,u+.11*s,h-.674,z,.143,.236,.143,0,.77*s)
      k.rod(0xfffdda,u+.203*s,h-.769,z,.12,.02,.12,0,.77*s,0,false)
    }
    if(s<0){
      const zz=2.449
      k.box(dark,x,1.826,zz,.2,2.46,.799)
      k.lamp(0xb1ccce,x+.112,1.826,zz,.012,2.33,.68)
      for(const y of [1.32,2.5])k.box(dark,x+.137,y,zz,.038,.06,.697)
      k.box(0xdec8b3,x+.092,.592,zz,.412,.066,1.04)
      r.block(x,zz,.44,1.04)
    }
    k.box(0xedece4,s*2.7,1.777,-rear+.019,.492,3.548,.085)
  }
  for(let i=0;i<3;i++)chair(r,3.01+.664*i,-3.734)
  sign(r,3.669,2.304,-rear+.028,2.665,.935,0,0x324d58,'Лекторий','ПЯТНИЦА   /   18.00')
  poster(r,3.474,1.698,2.28)
  easel(r,-2.982,1.687,2)
  easel(r,-2.481,-1.59,3)
  for(const s of [-1,1]){
    k.box(0xf4eee2,(s<0?-2.434:4.26),.373,4.072,1.237,.746,.624)
    k.box(wood,(s<0?-2.434:4.26),.774,4.072,1.304,.073,.679)
    for(let j=0;j<6;j++)k.box(j%2?0xa64a2c:0x203640,(s<0?-2.434:4.26),.861+j*.139,4.072,.611,.126,.302,j*.7+s)
    r.block((s<0?-2.434:4.26),4.072,1.278,.648)
  }
  r.terraces=[-1,1].map(side=>({x:(w*.5-1)*side,z:.1,side}))
}
