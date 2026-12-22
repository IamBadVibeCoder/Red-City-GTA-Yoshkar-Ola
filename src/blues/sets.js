import * as T from 'three'
import {Batch,canvasTexture,random,clamp} from '../render/mesh.js'
import {bodyGeometry} from '../vehicles/body.js'
import {opening,wreck,tower,terminal,weigh} from './places.js'

const masonry=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const unlit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
function place(parent,x,y,z,yaw=0){
  const group=new T.Group()
  group.position.set(x,y,z)
  group.rotation.y=yaw
  parent.add(group)
  return group
}

function decal(group,map,x,y,z,w,h,flat=false,light=false){
  const settings={map,transparent:flat,depthWrite:!flat}
  const mat=flat||light?new T.MeshBasicMaterial(settings):new T.MeshLambertMaterial(settings)
  const plane=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  plane.position.set(x,y,z)
  if(flat)plane.rotation.x=-Math.PI*.5
  else plane.receiveShadow=true
  group.add(plane)
  return plane
}

function radial(ctx,x,y,r,center,edge='rgba(0,0,0,0)'){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,center)
  g.addColorStop(1,edge)
  ctx.fillStyle=g
  ctx.fillRect(x-r,y-r,2*r,2*r)
}

// One baked strip across the eight stalls of the existing Ruem building.
function garageMap(){
  return canvasTexture(3072,288,(ctx,w,h)=>{
    const rand=random(147),rect=(c,...p)=>{ctx.fillStyle=c;ctx.fillRect(...p)}
    rect('#736658',0,0,w,h)
    for(let i=0;i<32;i++)for(let x=-(i%2)*13;x<w;x+=26){
      const k=rand()
      rect(k<.1?'#704938':k<.32?'#905641':k<.71?'#a56b53':'#985d44',x,i*9+1,25,8)
    }
    const paints=['#686958','#59544b','#585442','#426060','#914437','#696355','#495453','#695045']
    ctx.textAlign='center'
    for(let i=0;i<8;i++){
      const n=43+i
      ctx.save()
      ctx.translate((i+.5)*384,0)
      rect('#39342e',-172,41,344,h)
      rect('#201f1d',-168,46,336,h)
      rect(paints[i],-164,50,328,h-53)
      for(let j=0;j<90;j++){
        rect('rgba(10,8,7,'+rand()*.096+')',-164+rand()*308,50,2+rand()*17,h-54)
      }
      for(let x=-160;x<=160;x+=16){
        rect('#1a100c39',x,50,3,h-55)
        rect('#faddb02e',x+3,50,2,h-55)
      }
      for(let j=0;j<35;j++){
        const x=rand()*311-159
        rect('#5b2b1566',x,50,1+rand()*5,rand()**3*95)
        rect('#431b1370',x,h,rand()*6,-66*rand()**2)
      }
      for(const x of [-159,159])for(const y of [78,244]){
        rect('#361f19',x-11,y-6,21,17)
        rect('#c7895a47',x-11,y-6,21,4)
        rect('#532915aa',x-6,y+11,7,rand()*55)
      }
      rect('#100f0ebd',-2,50,4,h)
      rect('#0f0d104c',-164,50,328,9)
      rect('#fff8df28',-6,50,3,h)
      if(n===47){
        rect('#493121',-149,21,298,44)
        rect('#151c20',-146,19,292,43)
        rect('#f4ba61',-142,22,284,37)
        ctx.fillStyle='#32241e'
        ctx.font='900 29px sans-serif'
        ctx.fillText('АВТОЭЛЕКТРИК',0,52)
        ctx.font='bold 20px sans-serif'
        ctx.fillStyle='#f0daae'
        ctx.fillText('БОКС',79,110)
        radial(ctx,0,24,197,'rgba(255,176,77,.61)','rgba(255,180,66,0)')
      }
      ctx.fillStyle=n===47?'#ffeac9':'#d7c8aa'
      ctx.font=n===47?'900 76px sans-serif':'bold 34px sans-serif'
      ctx.fillText(n,n===47?78:99,n===47?175:105)
      // Notices and small punched latch.
      if(n===47||rand()<.4){
        rect('#c5b99c',-136,129,32,41)
        rect('#7c3630',-133,132,26,6)
        for(let j=0;j<6;j++)rect('#4e493e',-132,141+j*4,rand()*19+4,2)
      }
      rect('#34231d',-21,174,42,10)
      ctx.restore()
    }
    const shade=ctx.createLinearGradient(0,0,0,h)
    for(const [a,f] of [[0,.61],[.23,0],[.64,0],[1,.65]])shade.addColorStop(a,'rgba(19,15,12,'+f+')')
    rect(shade,0,0,w,h)
    const data=ctx.getImageData(0,0,w,h)
    for(let i=0;i<data.data.length;i+=4){
      const k=(rand()-.5)*35
      for(let j=0;j<3;j++)data.data[i+j]+=k
    }
    ctx.putImageData(data,0,0)
  },false)
}

function garage(parent){
  const group=place(parent,-7974.35,0,202.35,-Math.atan2(1.7,33.9)),wall=33.96,stall=wall/8
  const b=new Batch(),lit=new Batch(),iron=0x433e38
  const doors=decal(group,garageMap(),0,1.43,.055,wall,2.86)
  doors.material.emissiveMap=doors.material.map
  doors.material.emissive.setHex(0x563618)
  b.box(0x56514a,0,2.88,.11,wall,.13,.31)
  b.box(iron,0,2.79,.215,wall,.1,.041)
  for(let i=-4;i<4;i++){
    const x=(i+.5)*stall
    for(const sign of [-1,1]){
      const px=x+sign*1.86
      b.box(iron,px,1.21,.085,.057,2.37,.077)
      for(const y of [.42,2.08])b.cylinder(0x392e24,px,y-.12,.113,.044,.23,.044,6)
    }
    b.box(0x433125,x,1.11,.105,.385,.088,.09)
    b.box(0x302a27,x,1.051,.174,.074,.11,.056)
    b.box(0xa38b6f,x,1.016,.179,.104,.083,.061)
    b.box(0x998e7c,x,i===0?2.19:2.4,.108,3.8,.051,.112)
  }
  const lamp=stall/2
  b.box(iron,lamp,2.99,.23,.28,.1,.81)
  b.box(0x323837,lamp,2.978,.6,1.34,.16,.295)
  lit.box(0xffe6af,lamp,2.89,.609,1.25,.072,.266)
  lit.box(0xffca73,lamp,2.964,.751,1.24,.041,.018)
  b.build(masonry,group,true)
  lit.build(unlit,group)
  const warm=canvasTexture(256,256,(ctx,w,h)=>{
    radial(ctx,w*.5,h*.48,122,'rgba(255,171,56,.19)','rgba(255,180,64,0)')
    radial(ctx,w*.5,h*.48,45,'rgba(255,233,187,.36)','rgba(255,216,121,0)')
  },false)
  const glow=new T.Sprite(new T.SpriteMaterial({map:warm,depthWrite:false,blending:T.AdditiveBlending}))
  glow.position.set(lamp,2.92,.8)
  glow.scale.set(4.4,1.79,1)
  group.add(glow)
  const pool=canvasTexture(256,256,(ctx,w,h)=>{
    const rand=random(52)
    radial(ctx,w*.5,97,96,'rgba(255,172,80,.34)','rgba(255,147,58,0)')
    for(let i=0;i<150;i++){
      const t=rand()+rand()-1
      ctx.fillStyle='rgba(255,208,129,'+rand()*.29+')'
      ctx.fillRect(105+t*33,78+rand()*104,rand()*33,rand()*2.2)
    }
  },false)
  decal(group,pool,lamp,.048,1.82,5.2,5.1,true)
}

// Use the same shell and wheelbase as the drivable city van. Its window
// panes and lamp inserts were lost in the fire. Deform coincident vertices
// from their local positions, so folded seams stay welded.
function burnedVan(parent){
  const group=place(parent,wreck.x,0,wreck.z,wreck.yaw)
  const shell=bodyGeometry(2,0xa99073,false)
  const {position:p,color:c,normal,uv}=shell.attributes
  const paint=new T.Color(),rust=new T.Color(0x71442b),ash=new T.Color(0x231e1c)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    uv.setXY(i,Math.abs(normal.getZ(i))>.69?(x+1.23)/2.46:(z+2.6)/5.2,
      Math.abs(normal.getY(i))>.7?(x+1.23)/2.46:y/2.2)
    const heat=clamp(.6-z*.33+y*.14+Math.cos(6*x-z*4+y*4)*.33,.16,1)
    const bend=Math.max(0,y-.74)*(.058*Math.sin(3*x+4*z)-.22*Math.exp(-((z+.65)**2)))
    p.setXYZ(x+.023*Math.sin(7*z-y*4),y-.063+bend+.026*z,z+.06*Math.cos(y*4+x*6)*heat)
    paint.fromBufferAttribute(c,i)
      .lerp(rust,.15+.34*Math.abs(Math.sin(z*26+x*5-y*62)))
      .lerp(ash,heat*.68)
    c.setXYZ(i,paint.r,paint.g,paint.b)
  }
  shell.computeVertexNormals()
  shell.computeBoundingSphere()
  shell.glass?.dispose()
  shell.glass=null
  const metal=masonry.clone()
  metal.map=canvasTexture(512,256,(ctx,w,h)=>{
    const r=random(947)
    ctx.fillStyle='#f9ede2';ctx.fillRect(0,0,w,h)
    for(let i=0;i<420;i++){
      const x=w*r(),y=h*r()**1.36
      radial(ctx,x,y,r()*26+5,i%3?'rgba(26,22,18,.52)':'rgba(144,72,30,.49)')
      ctx.fillStyle='#38261858';ctx.fillRect(x,y,1+r()*3,r()**3*71)
    }
    for(let i=0;i<12000;i++){
      ctx.fillStyle=i%2?'#36231c73':'#dcb48877'
      ctx.fillRect(r()*w,r()*h,r()*3,r()*2)
    }
  },false)
  const body=new T.Mesh(shell,metal)
  body.castShadow=body.receiveShadow=true
  group.add(body)
  const b=new Batch(),r=random(47)
  // Two scorched wheels down to the rims at the front; charred rear tyres.
  for(const z of [-1.465,1.465])for(const side of [-1,1]){
    const radius=z>0?.339:.249,y=radius
    for(const [x,rad,col] of [[.978,radius,0x211c19],[.987,.216,0x694839],[.99,.161,0x362a23],[1,.075,0x6a5246]]){
      const section=(x,i)=>[side*x,y+rad*Math.sin(i*Math.PI/8),z+rad*Math.cos(i*Math.PI/8)]
      for(let i=0;i<16;i++){
        b.quad(col,section(x,i),section(x,i+1),[side*x,y,z],[side*x,y,z])
        b.quad(col,section(x,i+1),section(x,i),section(x-.207,i),section(x-.207,i+1))
      }
    }
  }
  for(let i=0;i<74;i++){
    const x=r()+r()+r()-1.53,z=r()*4.69-2.85
    b.box(i%3===0?0x777e7a:i%2?0x4e3a32:0x282420,x*1.73,.064,z,r()*.18+.032,r()*.032+.007,r()*.075+.026,r()*5)
  }
  b.build(masonry,group,true)
  const scorch=canvasTexture(256,384,(ctx,w,h)=>{
    radial(ctx,128,168,113,'rgba(24,18,14,.91)')
    for(let i=0;i<330;i++){
      const x=128+(r()+r()-1)*119,y=187+(r()+r()-1)*181
      radial(ctx,x,y,r()*28+2,'rgba(17,13,9,.78)')
    }
  },false)
  decal(group,scorch,0,.053,0,6.1,8.6,true)
  const haze=canvasTexture(128,128,(ctx,w,h)=>{
    for(let i=0;i<50;i++)radial(ctx,37+r()*52,35+r()*56,r()*24+10,'rgba(32,29,25,.32)')
  },false)
  const smoke=Array.from({length:5},()=>{
    const s=new T.Sprite(new T.SpriteMaterial({map:haze,depthWrite:false,transparent:true}))
    group.add(s)
    return s
  })
  return time=>{
    for(let i=0;i<smoke.length;i++){
      const layer=smoke[i],t=(time*.146+i/smoke.length)%1
      layer.position.set(-.35+t*(1.9+.38*Math.cos(time*.91+i)),1.28+t*4.4,-1.89+.44*t)
      layer.scale.setScalar(1.24+2.63*t)
      layer.material.opacity=.4*Math.sin(Math.PI*t)
      layer.material.rotation=t*1.23+i
    }
  }
}

function sign(group,text,w,h,x,y,z,yaw=0,dark='#132434',color='#f6cc67'){
  const map=canvasTexture(512,96,(ctx,width,height)=>{
    ctx.fillStyle=dark
    ctx.fillRect(0,0,width,height)
    ctx.strokeStyle=color
    ctx.strokeRect(7,7,width-14,height-14)
    ctx.textAlign='center'
    ctx.fillStyle=color
    ctx.font='900 57px sans-serif'
    ctx.fillText(text,width/2,69,width-29)
  },false)
  const surface=decal(group,map,x,y,z,w,h,false,true)
  surface.rotation.y=yaw
}

function crane(b,lit){
  const orange=0xd28625,steel=0x524a42
  for(const x of [-15,-13])for(const z of [5,7]){
    b.box(orange,x,78,z,.19,16,.19)
    for(let i=0;i<8;i++){
      const y=70+i*2
      b.quad(orange,[x,y,z],[x,y+.22,z],[x, y+2.18,12-z],[x,y+1.94,12-z])
      b.quad(orange,[x,y,z],[x,y+.22,z],[-28-x,y+2.18,z],[-28-x,y+1.94,z])
    }
  }
  b.box(steel,-14,85.8,6,3,.44,3)
  b.box(orange,-12.47,87.05,6,1.66,2.1,2.46)
  b.box(0x293d48,-12.35,87.31,6,1.82,1.22,2.54)
  b.box(orange,-21.5,85.1,6,4.2,2.4,2.33)
  b.box(0x5a5a55,-21.5,85.05,6,4.26,1.76,2.41)
  b.box(orange,-14,90.23,6,.22,6.31,.22)
  b.box(orange,2.1,88.07,6,51.8,.22,.21)
  b.box(orange,2.1,86.49,6,51.8,.27,1.68)
  for(const sign of [-1,1]){
    const z=6+sign*.71
    for(let i=-23;i<28;i+=3){
      b.quad(orange,[i,86.5,z],[i+.21,86.5,z],[i+1.58,88.09,6],[i+1.37,88.09,6])
      b.quad(orange,[i+2.97,86.5,z],[i+3.18,86.5,z],[i+1.58,88.09,6],[i+1.37,88.09,6])
    }
    for(const i of [-23,1,24])b.quad(steel,[-14,93.21,6],[-14,93.35,6],[i,86.73,z],[i,86.57,z])
    b.box(steel,9.5+sign*.28,81,6,.057,11,.057)
  }
  b.box(steel,9.5,75.4,6,1,.43,.84)
  b.cylinder(steel,9.5,74.83,6,.083,.4,.083,6)
  lit.box(0xff301d,-14,93.46,6,.38,.35,.38)
  lit.box(0xff442a,27.7,88.2,6,.4,.37,.38)
}

function deckSurface(parent,b,lit){
  const top=tower.height
  const map=canvasTexture(1024,512,(ctx,w,h)=>{
    const rand=random(3002)
    ctx.fillStyle='#97938a';ctx.fillRect(0,0,w,h)
    for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=128){
      ctx.fillStyle='rgba(55,51,45,'+rand()*.16+')'
      ctx.fillRect(x+1,y+1,63,127)
      ctx.fillStyle='#35302c44';ctx.fillRect(x,y,1,128);ctx.fillRect(x,y,64,1)
    }
    ctx.lineWidth=7;ctx.strokeStyle='#c89144'
    ctx.strokeRect(22,22,w-44,h-44)
    ctx.translate(352,256)
    ctx.beginPath();ctx.arc(0,0,168,0,Math.PI*2);ctx.strokeStyle='#f6e2b9';ctx.lineWidth=14;ctx.stroke()
    ctx.fillStyle='#f2d8a899'
    for(const n of [-1,1])ctx.fillRect(n*58-15,-97,30,194)
    ctx.fillRect(-43,-14,86,28)
    ctx.resetTransform()
    radial(ctx,936,255,124,'rgba(49,39,26,.76)')
    radial(ctx,102,416,75,'rgba(33,24,17,.59)')
    for(let i=0;i<65000;i++){
      ctx.fillStyle=i%2?'#ffffff1a':'#140f0b22'
      ctx.fillRect(rand()*w,rand()*h,rand()*3+.6,rand()*3+.6)
    }
  },false)
  const deck=decal(parent,map,0,top+.012,0,34.54,18.16)
  deck.rotation.x=-Math.PI*.5
  for(const sign of [-1,1]){
    for(const y of [.44,1.1]){
      b.box(0x9b6224,0,top+y,sign*8.92,34.31,.067,.067)
      b.box(0x9b6224,sign*17.11,top+y,0,.067,.067,17.92)
    }
    b.box(0x9d8d76,0,top+.12,sign*8.92,34.4,.24,.25)
    b.box(0x9d8d76,sign*17.11,top+.12,0,.25,.24,17.78)
    for(let x=-17;x<=17;x+=2.125)b.box(0x53463c,x,top+.604,sign*8.92,.074,1.208,.074)
    for(let z=-7;z<=7;z+=2)b.box(0x53463c,sign*17.11,top+.604,z,.074,1.208,.074)
    for(const x of [-16.95,-8,0,8,16.95])lit.cylinder(0xff4532,x,top+1.12,8.92*sign,.081,.13,.081)
  }
  // Motor room and field lift. The two leaves line up with the pad axis.
  b.box(0x847b70,15.06,top+1.75,0,3.24,3.5,4.66)
  b.box(0x413b32,15.06,top+3.49,0,3.39,.14,4.84)
  b.box(0x282e2e,13.43,top+1.27,0,.06,2.54,2.46)
  for(const sign of [-1,1]){
    b.box(0x636c6e,13.395,top+1.217,.566*sign,.036,2.434,1.09)
    b.box(0xa18536,13.364,top+1.25,1.29*sign,.069,2.5,.1)
    for(let i=0;i<6;i++)b.box(0x383531,13.343,top+.19+i*.395,1.29*sign,.042,.192,.094)
  }
  lit.box(0xffe6aa,13.243,top+2.664,0,.24,.073,1.29)
  sign(parent,'ЛИФТ  •  21',2.24,.434,13.37,top+3.045,0,-Math.PI/2)
  crane(b,lit)
}

function construction(parent){
  const building=place(parent,tower.x,0,tower.z,-tower.angle)
  const b=new Batch(),lit=new Batch(),rand=random(2107),step=(tower.height-3.74)/20
  // The actual footprint and street storey stay in the city mesh.
  for(let i=0;i<=20;i++){
    const y=3.74+i*step
    b.box(i%3?0x9c9489:0x928779,0,y-.16,0,34.6,.32,18.2)
    if(i===20)break
    for(const sign of [-1,1]){
      for(let x=-16.72;x<17;x+=5.57){
        b.box(0x8e8477,x,y+1.55,sign*8.4,.52,3.1,.54)
        if(x<16&&rand()>.32+i*.036){
          b.box(0x905539,x+2.77,y+.513,sign*8.4,5.08,1.026,.31)
          b.box(0x89553a,x+2.77,y+2.78,sign*8.4,5.08,.489,.31)
          b.box(0x744c3a,x+.819,y+1.745,sign*8.4,1.12,1.58,.31)
          if(rand()>.36)b.box(0x293231,x+2.77,y+1.75,sign*8.24,4.95,1.48,.21)
        }else if(i>10&&x<16){
          b.box(0xa47738,x+2.45,y+1.05,sign*8.54,4.89,.116,.079)
          b.box(0x75614a,x+2.45,y+.49,sign*8.54,4.89,.094,.084)
        }
      }
      for(const z of [-3.23,3.23])b.box(0x958876,sign*16.72,y+1.55,z,.55,3.1,.54)
      b.box(0x8c8376,0,y+2.92,sign*8.4,34,.24,.59)
      if(i%4===0)lit.box(0xfacc81,sign*5.64,y+2.54,sign*3.86,1.54,.12,.17)
    }
  }
  b.box(0x65625b,2.73,36.64,0,8.2,66.18,7.15)
  b.box(0x6a6862,15.06,36.64,0,3.24,66.18,4.66)
  for(let x=-13;x<=12;x+=5.5)for(const z of [-3.5,3.5])
    b.box(0x625e56,x,36.64,z,.6,66.18,.54)
  // Two street-level entrances fixed to different existing walls.
  const gate=place(building,17.45,0,-2.62,Math.PI/2)
  const door=new Batch()
  door.box(0x333632,0,1.48,0,3.68,2.96,.21)
  for(const sign of [-1,1]){
    door.box(0x76706a,sign*.77,1.29,.125,1.49,2.57,.14)
    for(let i=0;i<7;i++)door.box(i%2?0xc58533:0x282d2b,sign*1.65,.21+i*.38,.159,.178,.38,.128)
  }
  door.build(masonry,gate)
  sign(gate,'ЛИФТ  •  01—21',3.3,.57,0,3.146,.15)
  b.box(0x282626,.64,1.39,9.18,6.4,2.78,.21)
  for(let i=0;i<19;i++)b.box(0x5a6260,.64,.084+i*.137,9.29,6.27,.112,.061)
  sign(building,'ПАРКИНГ   ▼ −2',4,.631,.64,3.06,9.32)
  deckSurface(building,b,lit)
  b.build(masonry,building)
  lit.build(unlit,building)
}

function loadingYard(parent){
  const g=place(parent,terminal.x,0,terminal.z,terminal.yaw)
  const b=new Batch(),lit=new Batch()
  for(let i=-4;i<4;i++)for(let j=0;j<4;j++)
    b.box((i+j)%2?0x67635a:0x716e67,i*3.86+1.93,.012,6.99+j*4,3.83,.045,3.98)
  for(let i=0;i<5;i++)b.box(0xc0a363,-13.82+5.86*i,.048,12.3,.105,.021,12)
  b.box(0x69767a,0,3.83,0,30,7.66,10)
  b.box(0x766c61,0,.43,0,30.18,.86,10.16)
  b.box(0x3e484a,0,7.79,0,30.46,.27,10.54)
  for(const z of [-1,1]){
    for(let i=0;i<100;i++){
      const x=-14.9+i*.3
      b.box(i%2?0x5b686b:0x606d73,x,4.27,z*5.018,.043,6.73,.049)
    }
    b.box(0x9e462b,0,6.85,z*5.05,30.28,1.08,.091)
    b.box(0xa6a39c,z*15.05,6.85,0,.14,1.08,10.1)
    for(const end of [-1,1])b.box(0x434a4b,z*14.94,3.88,end*5.061,.132,7.73,.117)
  }
  for(let i=0;i<4;i++){
    const x=-10.89+5.86*i
    b.box(0x343936,x,2.526,5.095,4.33,5.047,.212)
    for(let j=0;j<20;j++){
      b.box(i===2?0x985139:0x747573,x,.121+j*.234,5.216,3.77,.223,.118)
    }
    for(const s of [-1,1]){
      b.box(0x181e21,x+s*1.989,2.3,5.164,.242,4.62,.415)
      b.box(0x2a3538,x+s*.841,2.84,5.278,1.41,.54,.092)
      b.box(0x4b5757,x+s*.841,2.84,5.326,1.25,.4,.032)
      for(let j=0;j<6;j++)b.box(j%2?0xe09530:0x3d3630,x+s*2.15,.151+j*.302,5.28,.234,.302,.304)
    }
    b.box(0x383531,x,5.755,5.67,4.78,.198,1.54)
    lit.box(0xffe6a3,x,5.643,6.18,2.22,.076,.26)
    sign(g,'ДОК   0'+(i+1),1.928,.463,x,5.218,5.203)
  }
  b.box(0x333333,11.31,1.38,5.14,1.69,2.76,.17)
  b.box(0x853929,11.31,1.321,5.248,1.53,2.64,.15)
  b.box(0xc9a05f,11.88,1.08,5.368,.18,.061,.16)
  b.box(0x348089,11.31,1.968,5.344,1.02,.656,.049)
  sign(g,'ПРИЁМКА',2.45,.54,11.31,3.21,5.182)
  sign(g,'ЮЖНЫЕ ВОРОТА',8.92,1.253,.44,6.91,5.162,0,'#7c301f','#ffecc3')
  b.build(masonry,g,true)
  lit.build(unlit,g)
}

function weighStation(parent){
  const g=place(parent,weigh.x,0,weigh.z,weigh.yaw)
  const b=new Batch(),lit=new Batch()
  b.box(0x726252,0,1.49,0,4.94,2.98,2.68)
  b.box(0x3d3731,0,3.02,0,5.26,.156,3.12)
  b.box(0x3d382f,0,.245,0,4.99,.49,2.75)
  for(const z of [-1,1])for(let i=0;i<32;i++)b.box(0x877764,i*.154-2.39,1.61,z*1.345,.022,2.68,.041)
  b.box(0x41332d,1.604,1.15,1.398,1.12,2.3,.102)
  b.box(0x5d6e68,1.604,1.11,1.471,1.007,2.221,.05)
  b.box(0xb5985f,1.944,1.09,1.54,.166,.057,.044)
  b.box(0xd3c5a6,-.764,1.659,1.397,2.566,1.29,.131)
  for(const x of [-1.57,-.77,.03]){
    lit.box(0x8c704a,x,1.649,1.479,.751,1.176,.04)
    for(let i=0;i<12;i++)b.box(0x453531,x,1.15+i*.092,1.512,.762,.025,.018)
  }
  sign(g,'ВЕСОВАЯ   № 2',2.815,.49,-.78,2.638,1.412,0,'#2e4648','#dbcaac')
  // An inset steel platform can be crossed by both vehicles and actors.
  b.box(0x554d41,0,.042,6,15.2,.06,3.45)
  for(let i=0;i<30;i++)b.box(0x746e64,-7.2+i*.5,.078,6,.47,.02,3.27)
  for(const side of [-1,1])for(let i=0;i<19;i++)
    b.box(i%2?0x262524:0xc39143,-7.2+i*.8,.088,6+side*1.58,.8,.034,.18)
  b.build(masonry,g,true)
  lit.build(unlit,g)
}

function ruem(parent){
  garage(parent)
  return burnedVan(parent)
}
function diner(parent){
  const group=place(parent,-7833.6,0,403.65,-.078)
  const b=new Batch(),glass=new Batch()
  sign(group,'ПЕЛЬМЕННАЯ  •  ТРАКТ-12',5.88,.714,0,3.01,.165,0,'#74291e','#fff2c6')
  sign(group,'ТРАКТ-12',3.24,.61,-3.39,3,-2.36,-Math.PI/2,'#74291e','#fff2c6')
  b.box(0x4e3728,0,1.64,.075,5.57,1.81,.16)
  for(let i=-2;i<=2;i++){
    glass.box(0x92633e,i*1.08,1.65,.17,1.019,1.54,.034)
    b.box(0x422a20,i*1.08,2.32,.21,.019,.28,.017)
    glass.cylinder(0xffcd77,i*1.08,2.047,.232,.149,.143,.05)
    for(let j=0;j<4;j++)b.box(0x604231,i*1.08,1.02+j*.084,.206,1.03,.024,.032)
  }
  b.box(0x48322a,0,.814,.213,5.81,.113,.36)
  b.box(0x583028,0,2.58,.257,5.81,.097,.57)
  b.build(masonry,group)
  glass.build(unlit,group)
}
const cache=new WeakMap()
const scenes=[
  [opening.start,184,ruem],
  [{x:-7833,z:404},184,diner],
  [tower,920,construction],
  [terminal,362,loadingYard],
  [weigh,244,weighStation]
]
export function updateSets(graphics,g){
  let items=cache.get(graphics)
  if(!items){
    if(!g.blues)return
    items=scenes.map(([origin,distance,create])=>({origin,r2:distance**2,create}))
    cache.set(graphics,items)
  }
  for(const item of items){
    const show=!!g.blues&&!g.room&&(g.player.x-item.origin.x)**2+(g.player.z-item.origin.z)**2<item.r2
    if(show&&!item.group){
      item.group=place(graphics.scene,0,0,0)
      item.tick=item.create(item.group)
    }
    if(item.group)item.group.visible=show
    if(show)item.tick?.(g.t||0)
  }
}
