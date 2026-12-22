import {edge} from '../geo/blocks.js'
import {approachPath} from '../geo/walk.js'
import {Wall} from './masonry.js'
import {tileUV} from './district-textures.js'
import {roofs,roofFrame} from './district-roofs.js'
import {residenceSeed} from './home-lights.js'
import {random,shade} from './mesh.js'

// Timber houses with different construction, roof lines and condition.
const ash=0x9b9383,sun=0xc39c62,caramel=0x855b36,ivory=0xfffbec,stone=0xb9ab93
const places={
  6274:{edge:1,body:0xb6b8bf,trim:0xaca89e,cornice:0x5b4839,cap:0x505054,foot:0x716253,log:true},
  8019:{edge:1,body:ivory,trim:0xfff9eb,cornice:0xddd4c2,cap:0xbcbfba,foot:0x6a6b69,museum:true},
  8873:{edge:3,body:0xd9aa67,trim:0xf1dfc1,cornice:0x764d2a,cap:0x80776a,foot:0x686058}
}
const film=(w,tile,c,x,y,v,width,h,ao=.916,light=0)=>{
  const at=(a,b)=>w.point(x+width*a*.5,y+h*b*.5,v)
  w.tex.quad(c,at(-1,-1),at(1,-1),at(1,1),at(-1,1),tileUV(tile,light),ao)
}
function carved(w,x,y,d,width,n,trim,base,chains=false){
  const step=width/n
  w.rect(base,x,y,d,width,.152)
  for(let i=0;i<n;i++){
    const u=x-width*.5+(i+.5)*step
    const a=step*.363
    w.batch.quad(trim,w.point(u-a,y,d+.019),w.point(u,y-.074,d+.019),w.point(u+a,y,d+.019),w.point(u,y+.076,d+.019))
    if(chains){
      w.rect(trim,u,y-.072,d+.026,a*.484,.141)
      w.rect(base,u,y,d+.029,a*.75,.043)
    }
  }
}

function sash(w,x,y,width,h,index,floor,boards=false){
  const {spec:s,detail}=w
  const trim=s.trim,a=width/2,b=h/2,t=y+b,l=y-b
  const seed=residenceSeed(w.id,w.i,index,floor)
  w.rect(0x463c32,x,y,.054,width+.174,h+.162)
  if(boards){
    film(w,5,shade(0xe4b481,.847+.17*((index+1)*13%5)/4),x,y,.07,width,h,.967)
    if(detail){
      for(const d of [-1,1])w.box(0x886544,x+d*width*.36,y,.101,.079,h,.058)
      w.bar(0x967854,[x-a+.051,l+.199,.151],[x+a-.051,t-.092,.151],.049,4)
    }
  }else{
    film(w,20+(index*3+floor*7+w.i*3)%10,0xccc6bc,x,y,.066,width,h,.996,seed)
    w.rect(trim,x,y+h*.181,.098,width,.072)
    w.rect(trim,x,y-h*.148,.096,.049,h*.651)
  }
  if(!detail)return
  const surround=s.log?.118:.143
  for(const sign of [-1,1]){
    const u=x+sign*(a+.061)
    w.box(trim,u,y,.117,surround,h+.223,.169)
    w.rect(s.cornice,u+sign*.046,y,.204,.016,h+.157)
    w.rect(shade(trim,.68),u,y,.208,.027,h*.74)
    w.rect(0x716650,u,l-.128,.146,.119,.172)
    w.rect(trim,u,l-.109,.163,.086,.164)
  }
  w.box(0x8c8171,x,l-.088,.122,width+.462,.131,.206)
  w.rect(trim,x,l-.067,.237,width+.419,.086)
  w.rect(shade(s.cornice,.791),x,t+.147,.128,width+.353,.191)
  w.box(trim,x,t+.217,.159,width+.454,.099,.176)
  if(s.museum){
    carved(w,x,t+.112,.157,width+.256,10,trim,0x9e9584)
  }else{
    const pt=(a,b)=>w.point(x+a,t+b,.199)
    w.batch.quad(trim,pt(-a-.25,.246),pt(a+.25,.246),pt(.084,.394),pt(-.084,.394))
    w.rect(shade(trim,.791),x,t+.28,.203,width*.845,.043)
    w.rect(trim,x,t+.143,.218,.173,.166)
    for(const sign of [-1,1])w.rect(trim,x+sign*.258,t+.119,.215,width*.31,.072)
  }
}

function body(w,height,base=0){
  const {spec:s,span,detail}=w
  const levels=height>5?2:1,each=(height-base)/levels
  const n=Math.max(2,Math.round(span/3.3))
  for(let y=0;y<levels;y++)for(let i=0;i<n;i++){
    const c=shade(s.body,(.975+.028*Math.sin((i+2)*(w.i+1))) * (s.log&&i%3===0?.87:1))
    film(w,s.log?4:5,c,(i+.5)*span/n,base+each*(y+.5),.01,span/n+.007,each+.003,y?.93:.765)
  }
  if(!base){
    w.box(s.foot,span*.5,.243,.027,span+.11,.487,.133)
    w.box(shade(s.foot,1.15),span*.5,.487,.079,span+.221,.068,.186)
    if(detail)for(let k=1;k<=n;k++){
      const u=(k-.5)*span/n
      w.rect(0x4c4845,u,.262,.111,.431,.184)
      w.rect(0x686462,u,.252,.117,.376,.111)
    }
  }
  for(const u of [.11,span-.11]){
    w.box(s.log?ash:s.body,u,(height+base)/2,.083,.301,height-base,.221)
    if(!detail)continue
    for(const i of [-1,0,1]){
      w.rect(s.cornice,u+i*.087,(height+base)*.5,.201,.015,height-base)
      w.rect(s.trim,u+i*.087+.018,(height+base)*.5,.202,.019,height-base)
    }
    for(const y of [height-.358,base+.601])w.box(s.trim,u,y,.132,.404,.119,.246)
  }
  if(s.log){
    if(detail){
      const crack=random(3837+w.i*471)
      for(let j=2;j<28;j++){
        const step=height/28
        for(let l=0;l<3;l++){
          const x=span*crack(),width=Math.min(.175+crack()*1.36,x*2,2*(span-x))
          const y=step*(j+.21+crack()*.51)
          w.rect(0x736458,x,y,.022,width,.012)
          w.rect(0xa6a198,x+width*.091,y-.015,.023,width*.78,.011)
        }
      }
    }
    for(const z of [3.324,3.717])w.box(s.cornice,span*.5,z,.081,span+.067,.111,.173)
    for(const u of [span*.366,span*.701])w.box(0x948674,u,height*.52,.107,.232,height*.96,.175)
    for(let i=0;i<25&&detail;i++)for(const u of [.072,span-.072]){
      const y=(i+2.5)*height/28
      w.ring(i%2?0x918374:0x75695c,u,y,.224,.102,0,7)
      w.ring(0x988875,u,y,.228,.056,.043,7)
    }
  }
  w.box(s.cornice,span*.5,height-.035,.115,span+.302,.147,.311)
  w.box(s.trim,span*.5,height-.208,.077,span+.238,.084,.269)
  if(detail){
    w.rect(0x5e4d3e,span*.5,height-.336,.034,span,.132)
    if(s.museum)carved(w,span*.5,height-.344,.056,span-.186,Math.ceil(span/.206),ivory,stone,true)
    else for(let j=0;j<span/.215;j++)w.rect(s.trim,.111+j*.215,height-.334,.059,.13,.105)
  }
}
function pediment(w,x,base,span,peak,d,cap){
  const s=w.spec,l=span*.5,t=base+peak
  const P=(u,y,v)=>w.point(x+u,y,v)
  const uv=tileUV(5)
  w.tex.quad(s.body,P(-l,base,d),P(l,base,d),P(0,t,d),P(0,t,d),uv)
  for(const sign of [-1,1]){
    w.bar(cap,[x+sign*(l+.243),base-.106,d+.021],[x,t+.069,d+.021],.104,5)
    w.bar(s.cornice,[x+sign*(l+.141),base-.092,d+.055],[x,t-.056,d+.055],.079,4)
    if(w.detail)w.bar(s.trim,[x+sign*(l+.097),base-.128,d+.089],[x,t-.154,d+.089],.041,4)
  }
}
function mezzanine(g,b,w,base,depth){
  const {spec:s,detail}=w
  const span=s.museum?8.151:10.899,x=w.span*.5,top=b.parts[0].h+.316,peak=s.museum?1.612:2.191
  for(const front of [true,false]){
    const a=front?x-span/2:x+span/2
    const [u,,v]=w.point(a,0,front?.061:-depth-.061)
    const r=new Wall(w.batch,u,v,w.angle+(front?0:Math.PI))
    Object.assign(r,{span,spec:s,tex:w.tex,i:front?1:3,id:w.id,detail})
    body(r,top,base)
    const n=s.museum?3:4
    for(let j=0;j<n;j++){
      const a=s.museum?(j-1)*1.759:(j-1.5)*2.34
      sash(r,span*.5+a,base+1.314,s.museum?1.173:1.291,1.498,j,1)
    }
    pediment(r,span*.5,top,span,peak,.091,s.cap)
    if(!s.museum&&detail){
      r.box(caramel,span*.5,top+.684,.15,.917,1.099,.089)
      film(r,5,sun,span*.5,top+.692,.204,.787,.972)
    }
  }
  for(const side of [-1,1]){
    const a=x+side*span/2,outer=a+side*.36
    const sheet=(u,h)=>[w.point(u,h,.314),w.point(u,h,-depth-.324)]
    const p=sheet(outer,top-.106),q=sheet(x,top+peak+.069)
    w.tex.quad(s.cap,p[0],p[1],q[1],q[0],tileUV(10))
    const [u,,v]=w.point(a,0,side>0?0:-depth)
    const r=new Wall(w.batch,u,v,w.angle-side*Math.PI*.5)
    r.tex=w.tex
    for(let j=0;j<3;j++)film(r,5,s.body,depth*(j+.5)/3,(base+top)/2,.018,depth/3+.015,top-base)
    r.box(s.cornice,depth*.5,top-.112,.145,depth+.621,.219,.354)
  }
}
function porch(g,w,door,x){
  const {spec:s,detail}=w
  const base=s.museum?.19:.246,trim=s.museum?ivory:0xbc9765
  w.box(0x41332a,x,1.314,.129,1.782,2.573,.209)
  film(w,15,s.museum?0xdfd7bd:0xc19671,x,base+1.069,.242,1.469,2.135,.737)
  for(const sign of [-1,1])w.box(trim,x+sign*.822,1.318,.219,.156,2.463,.193)
  w.box(0x5a4a39,x,base+1.1,.324,.083,2.26,.104)
  if(detail){
    w.box(0x947656,x-.141,base+1.034,.389,.038,.292,.077)
    for(let i=0;i<2;i++)w.box(i?0x8e7c68:stone,x,base*(i+1)*.25,.78-i*.21,2.365,base*(i+1)*.5,1.62-i*.42)
    const plate=(text,u,y,width,h,color)=>{
      const [a,,b]=w.point(u,y,.292)
      g.sign(text,a,y,b,-w.sin,w.cos,width,h,color)
    }
    if(s.museum){
      w.box(0x705543,x+1.4,1.765,.114,.77,.936,.241)
      plate('МУЗЕЙ',x+1.4,2.01,.73,.279,'#773d2d')
      plate('НАРОДНОГО',x+1.4,1.778,.703,.147,'#773d2d')
      plate('ИСКУССТВА',x+1.4,1.571,.702,.138,'#773d2d')
      plate('23',x-1.383,2.371,.46,.329,'#2c506a')
    }else{
      plate('6',x-1.948,2.07,.359,.311,'#264778')
      plate('ПУШКИНА',x-1.948,2.38,.824,.188,'#264778')
    }
    let previous=door,distance=0
    for(const to of approachPath(g.world,door)?.path||[]){
      distance+=Math.hypot(previous.x-to.x,previous.z-to.z)
      if(distance>46)break
      g.use('paving').strip(0xe4cfb9,previous.x,previous.z,to.x,to.z,2.16,.0036,3.8,.32)
      previous=to
    }
  }
  if(s.museum){
    w.box(0x666456,x,2.711,.655,2.31,.154,1.456)
    for(const side of [-1,1])w.bar(0x645f52,[x+side*.934,2.293,.163],[x+side*.934,2.618,1.243],.043)
    return
  }
  w.box(caramel,x,2.738,.718,3.224,.203,1.58)
  for(const e of [-1,1]){
    w.box(caramel,x+e*1.387,1.456,1.302,.162,2.713,.196)
    w.box(0xad835a,x+e*1.387,.626,1.302,.315,.907,.311)
    w.box(trim,x+e*1.387,1.099,1.302,.392,.108,.381)
    for(const y of [2.431,2.581])w.box(sun,x+e*1.387,y,1.302,y-2.193,.083,y-2.193)
    w.tex.quad(s.cap,w.point(x+e*1.838,2.834,.092),w.point(x+e*1.838,2.834,1.689),
      w.point(x,3.544,1.689),w.point(x,3.544,.092),tileUV(10))
  }
  pediment(w,x,2.827,3.244,.71,1.533,s.cap)
}

export function carvedHouse(g,b,detail){
  const s=places[b.id]
  if(!s)return false
  const roof=roofFrame(b),tex=g.use('district')
  roofs(g,b,{frame:roof,chimney:s.log,peak:s.log?2.387:s.museum?1.716:1.324,hip:true,cap:s.cap,tint:s.body,tile:s.log?4:5,roofTile:10,soffit:s.cornice},detail)
  for(let i=0;i<4;i++){
    const e=edge(b.p,i),span=e.length,front=i===s.edge
    const w=new Wall(g.use('plain'),e.x,e.z,e.angle)
    Object.assign(w,{id:b.id,i,tex,spec:s,span,detail})
    body(w,b.h)
    if(front&&!s.log)mezzanine(g,b,w,b.h,roof.span)
    if(s.log){
      const n=span>11?5:3
      for(let j=0;j<n;j++){
        const x=(j+.5)*span/n
        for(let z=0;z<2;z++){
          if(!z&&front&&j===n-1)continue
          sash(w,x,1.778+3.216*z,1.043,1.685,j,z,!z||i===0&&j===1)
        }
      }
      if(front){
        const x=span-1.421
        w.box(0x644933,x,1.458,.082,1.828,2.91,.176)
        film(w,5,0xa5825f,x,1.423,.187,1.468,2.653,.71)
        w.box(0x474137,x,2.941,.499,1.935,.098,1.064)
        if(detail){
          const [a,,c]=w.point(x-1.32,2.441,.284)
          g.sign('25',a,2.441,c,e.nx,e.nz,.489,.313,'#354f5a')
        }
      }
      continue
    }
    const d=b.doors[0],entry=d&&e.nx*d.nx+e.nz*d.nz>.993
    const u=entry?(d.x-e.x)*e.nz-(d.z-e.z)*e.nx:null
    const n=span>20?s.museum?10:9:4
    for(let j=0;j<n;j++){
      const gap=s.museum&&span>20?.207:0
      const x=(j+.5)*span/n+gap*(j%2?-.5:.5)
      if(entry&&Math.abs(x-u)<2.241)continue
      sash(w,x,1.927,s.museum?1.143:1.109,1.655,j,0)
    }
    if(entry)porch(g,w,d,u)
    if(s.museum&&front){
      for(const x of [span*.231,span*.769]){
        w.box(ivory,x,b.h*.52,.112,.419,b.h-.324,.259)
        w.rect(0xb9b5a4,x,1.846,.249,.12,2.263)
        w.box(0xdedbc8,x,b.h-.498,.113,.568,.173,.341)
      }
      w.box(0x645c51,span*.5,b.h+.099,.191,8.29,.109,.791)
      w.box(ivory,span*.5,b.h,.348,8.316,.133,.617)
    }
    if(detail){
      const rng=random(2733+b.id*17+i)
      const u=span-.415
      w.cylinder(s.museum?0xb7b9ae:0x786048,u,.351,.249,.062,b.h-.371)
      for(let k=0;k<4;k++)w.cylinder(0x807d72,u,.72+k*.883,.245,.083,.05)
      for(let j=0;j<span/1.76;j++){
        const x=.721+rng()*(span-1.441)
        if(entry&&Math.abs(x-(d.x-e.x)*e.nz+(d.z-e.z)*e.nx)<2)continue
        w.rect(shade(s.foot,.77),x,.232,.111,.038,.341)
      }
    }
  }
  return true
}
