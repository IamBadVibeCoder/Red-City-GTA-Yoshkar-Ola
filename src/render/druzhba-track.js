import {arena,dugouts,fieldFence,fieldPoint,towers,screenPositions} from '../geo/druzhba.js'
import {canvasTexture,random} from './mesh.js'
import {turn,Wall} from './masonry.js'

const {x,z,angle,half:X,side:Z,run:D,radius:R,lane:L,lanes:N}=arena
const white=0xeee7d7,ink=0x333e47,red=0x9b514b,silver=0xb6b8b2
const css=value=>'#'+value.toString(16).padStart(6,'0')
function pad(c,color,u,v,U,V){
  c.fillStyle=css(color)
  c.fillRect(u,v,U-u,V-v)
}
function line(c,color,u,v,U,V,width=.113){
  c.beginPath()
  c.moveTo(u,v)
  c.lineTo(U,V)
  c.strokeStyle=css(color)
  c.lineWidth=Math.max(.107,width)
  c.stroke()
}
function curve(c,color,u,v,r,width,start,span){
  c.beginPath()
  if(!r)c.moveTo(u,v)
  c.arc(u,v,r?r+.5*width:width,start,start+span)
  if(!r){
    c.fillStyle=css(color)
    c.fill()
  }else{
    c.strokeStyle=css(color)
    c.lineWidth=Math.max(.107,width)
    c.stroke()
  }
}
const digit=['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011']
function number(w,j,u,v){
  const lines=[[0,0,1,0],[1,0,1,1],[1,1,1,2],[0,2,1,2],[0,1,0,2],[0,0,0,1],[0,1,1,1]]
  for(let i=0;i<7;i++)if(digit[j][i]==='1'){
    const [a,b,c,d]=lines[i]
    line(w,white,u+.39*b,v+.42*a,u+.39*d,v+.42*c,.082)
  }
}
// Paint once, in field coordinates. At grazing angles a white stripe
// projects to a fraction of a pixel. Mipmaps filter it into the track.
function paintTrack(c,w,h){
  c.save()
  c.translate(w*.5,h*.5)
  c.scale(w/192,h/104)
  c.lineCap='butt'
  const court=c,paint=c,edge=R+N*L
  pad(c,0x867f79,-96,-52,96,52)
  c.beginPath()
  c.arc(-D,0,edge+.68,Math.PI/2,Math.PI*1.5)
  c.arc(D,0,edge+.68,-Math.PI/2,Math.PI/2)
  c.closePath()
  c.fillStyle=css(red)
  c.fill()
  pad(court,0x914943,-64,R-.17,62,edge+.87)
  for(const k of [-1,1]){
    const a=k===1?-Math.PI/2:Math.PI/2
    for(let i=0;i<=N;i++){
      const r=R+i*L
      const w=i===0?.139:.079
      line(paint,white,k>0?-64:-D,r*k,k>0?62:D,r*k,w)
      curve(paint,white,k*D,0,r-w*.5,w,a,Math.PI)
    }
    for(let j=0;j<N;j++){
      const r=R+L*j,b=a+L*j*Math.PI/(r+.32)
      line(paint,white,k*D+Math.cos(b)*r,Math.sin(b)*r,k*D+Math.cos(b)*(r+L),Math.sin(b)*(r+L),.079)
      for(const t of [-21,18])line(paint,j%2?0x6199c9:0xe9aa58,t,k*r,t+.31,k*(r+.32),.127)
    }
  }
  for(const u of [-58,-48,52])line(paint,white,u,R,u,edge,.091)
  for(let j=0;j<N;j++)number(paint,j+1,-57.56,R+L*j+.4)
  // Long jump runways, take-off boards and sand pits.
  for(const j of [0,1]){
    const v=48.34+1.54*j
    pad(court,0xa1554a,-54,v-.68,47,v+.68)
    for(const k of [-1,1])line(paint,white,-54,v+k*.61,47,v+k*.61,.061)
    line(paint,white,42,v-.61,42,v+.61,.19)
  }
  pad(court,0xe1c490,47,47.73,55,50.57)
  for(const sign of [-1,1]){
    const u=-55
    curve(court,0x677e71,u,sign*3.5,0,17,sign===1?Math.PI*.56:Math.PI*1.04,Math.PI*.4)
    for(let j=1;j<=6;j++)
      curve(paint,0xc0ad90,u,sign*3.5,j*2.7,.065,sign===1?Math.PI*.56:Math.PI*1.04,Math.PI*.4)
  }
  // Alternate broad mowing bands in the synthetic playing surface.
  const H=X+.61,b=Z+.47
  for(let j=0;j<20;j++)pad(court,j%2?0x557638:0x63833d,-H+2*H*j/20,-b,-H+2*H*(j+1)/20,b)
  for(const k of [-1,1]){
    line(paint,white,-X,Z*k,X,Z*k)
    line(paint,white,X*k,-Z,X*k,Z)
    for(const [d,half] of [[5.5,9.16],[16.5,20.16]]){
      const u=(X-d)*k
      line(paint,white,u,-half,u,half)
      for(const q of [-1,1])line(paint,white,u,q*half,k*X,q*half)
    }
    const p=(X-11)*k,alpha=Math.acos(5.5/9.15)
    curve(paint,white,p,0,9.092,.119,(k===1?Math.PI:0)-alpha,alpha*2)
    curve(paint,white,p,0,0,.17,0,turn)
    for(const q of [-1,1]){
      const a=k>0?q>0?Math.PI:Math.PI/2:q>0?-Math.PI/2:0
      curve(paint,white,k*X,q*Z,.94,.115,a,Math.PI/2)
    }
  }
  line(paint,white,0,-Z,0,Z)
  curve(paint,white,0,0,9.09,.122,0,turn)
  curve(paint,white,0,0,0,.17,0,turn)
  const shade=c.createLinearGradient(0,-52,0,-43.1)
  shade.addColorStop(0,'rgba(11,14,30,.4)')
  shade.addColorStop(1,'rgba(11,14,30,0)')
  c.fillStyle=shade
  c.fillRect(-96,-52,192,9)
  c.restore()
  // Grain is part of the track texture and survives reloading the tile.
  const pixels=c.getImageData(0,0,w,h),rng=random(441340),data=pixels.data
  for(let i=0;i<data.length;i+=4){
    const shift=(rng()-.5)*17
    data[i]+=shift
    data[i+1]+=shift
    data[i+2]+=shift
  }
  c.putImageData(pixels,0,0)
}
export function prepareTrack(mat){
  if(!mat.map&&typeof document!=='undefined'){
    mat.map=canvasTexture(2048,1024,paintTrack,false)
    mat.map.anisotropy=8
    mat.needsUpdate=true
  }
}
function track(g){
  const w=new Wall(g.use('arenaFloor'),x,z,angle)
  function face(a,b,c,d){
    const at=([u,v])=>w.point(u,.006,v)
    const uv=[a,b,c,d].flatMap(([u,v])=>[.5+u/192,.5-v/104])
    w.batch.quad(0xffffff,at(a),at(b),at(c),at(d),uv)
  }
  face([-D,-49],[-D,52],[D,52],[D,-49])
  for(const k of [-1,1]){
    const p=(a)=>[k*(D+50.23*Math.cos(a)),49*Math.sin(a)]
    for(let i=0;i<42;i++){
      const a=i/42*Math.PI-Math.PI/2,b=a+Math.PI/42
      face([k*D,0],p(a),p(b),[k*D,0])
    }
    face([k*D,35],[k*D,52],[k*65,52],[k*65,35])
  }
  const grey=new Wall(g.use('tar'),x,z,angle)
  function base(a,b,u,v){
    grey.batch.quad(0xe4ddda,grey.point(a,-.018,b),grey.point(a,-.018,v),
      grey.point(u,-.018,v),grey.point(u,-.018,b),[a,b,a,v,u,v,u,b].map(n=>n/4.5))
  }
  base(-66,43,66,68)
  for(const k of [-1,1]){
    base(k*62,27,k*87,49)
    base(k*61,46,k*77,57)
  }
}
function technicalArea(g,w,detail){
  const shade=new Wall(g.use('fineNet'),x,z,angle)
  for(const [a,b] of dugouts){
    const u=(a+b)/2,l=b-a
    w.box(ink,u,.33,52.21,l,.087,.58)
    w.box(0x235786,u,.63,52.47,l,.541,.091)
    const n=Math.ceil(l/1.82)
    // Curved polycarbonate shelter, on six or seven white ribs.
    const rib=[[52.76,.05],[52.76,1.49],[52.52,1.934],[52.1,2.14],[50.91,2.16]]
    for(let j=1;j<rib.length;j++){
      const [v,h]=rib[j-1],[V,H]=rib[j]
      const bch=j===4?w:shade
      bch.batch.quad(j===4?white:0xb0cad4,w.point(a,h,v),w.point(b,h,v),w.point(b,H,V),w.point(a,H,V))
      for(let i=0;i<=n;i++)if(detail||!i||i===n){
        const m=a+i*l/n
        w.bar(white,[m,h,v],[m,H,V],.036,4)
      }
    }
    if(detail)for(let i=0;i<l-.3;i+=.51){
      w.box(0x417cb2,a+i+.21,.418,52.18,.46,.093,.422)
      w.box(0x3569a1,a+i+.21,.66,52.389,.46,.483,.084)
    }
  }
  for(const [a,b] of fieldFence){
    const n=Math.ceil((b-a)/2.46)
    for(let j=0;j<=n;j++)w.box(ink,a+(b-a)*j/n,.535,54.1,.07,1.11,.07)
    for(const y of [.44,1.05])w.box(ink,(a+b)/2,y,54.1,b-a,.055,.064)
  }
}
function lighting(g,detail){
  for(const [u,v] of towers){
    const a=fieldPoint(u,v)
    const ang=Math.atan2(a.x-x,z-a.z)
    const w=new Wall(g.use('plain'),a.x,a.z,ang)
    w.cylinder(ink,0,0,0,.612,31.43,.272,6)
    if(detail)for(let j=0;j<14;j++){
      const t=1-j/16
      const u=.62*t+.2,U=u-.04,y=j*2.24
      for(const k of [-1,1]){
        w.bar(silver,[k*u,y,0],[k*U,y+2.24,0],.052,4)
        w.bar(silver,[k*u,y,0],[-k*U,y+2.24,0],.041,4)
      }
    }
    w.box(ink,0,32.1,0,7.36,3.54,.48)
    for(let i=0;i<10;i++)for(let j=0;j<5;j++){
      w.rect((i*j)%3?0xd4d8cb:0xf9eed5,(i-4.5)*.721,30.77+j*.67,.251,.517,.46)
    }
    w.box(silver,0,30.29,0,7.65,.112,1.644)
  }
  for(const [u,v] of screenPositions){
    const a=fieldPoint(u,v)
    const w=new Wall(g.use('plain'),a.x,a.z,Math.atan2(a.x-x,z-a.z))
    for(const k of [-1,1])w.box(ink,k*2.47,9.41,0,.25,1.97,.31)
    w.box(0x353942,0,12.15,0,8.48,4.48,.61)
    w.rect(0x13181e,0,12.15,.312,8,4)
    if(detail){
      g.sign('ДРУЖБА',...w.point(0,12.84,.337),-w.sin,w.cos,7.89,1.82,'#151c28','#dceaf8')
      g.sign('ЙОШКАР-ОЛА',...w.point(0,11.23,.338),-w.sin,w.cos,7.89,1.207,'#151c28','#93b3ca')
    }
  }
}
export function arenaTrack(g,p,detail,w,goal){
  track(g)
  const net=new Wall(g.use('fineNet'),x,z,angle)
  for(const k of [-1,1])goal(w,net,p,k*X,k,true)
  technicalArea(g,w,detail)
  lighting(g,detail)
}
