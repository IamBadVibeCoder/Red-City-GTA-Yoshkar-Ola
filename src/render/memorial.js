import * as T from 'three'
import {avenue,parkPoint,displays,plaques,bollards,lanterns,memoryWalls} from '../geo/park.js'
import {Wall,oval,lathe,tube,turn} from './masonry.js'

const granite=0x5a5755,ivory=0xd4cab8,dark=0x393b3b,gold=0xd2a74e,iron=0x343737
const cast=0x4b4945,bronze=0x564f45,patina=0x434844

function cenotaph(b,detail){
  // Facing the square, the drapery spreads out toward the park.
  const w=new Wall(b,avenue.x,avenue.z,avenue.angle+Math.PI/2)
  w.box(0x736e67,0,.074,0,9.87,.17,9.87)
  w.box(0x8e8782,0,.219,0,9.38,.141,9.38)
  w.box(granite,0,.463,0,2.95,.36,2.95)
  w.box(0x4e4b47,0,10.31,0,1.317,19.37,1.33)
  if(detail){
    for(let i=0;i<18;i++)w.box(0x4b4945,0,.747+i*1.075,0,1.321,.019,1.337)
    w.box(0x6e6c65,0,1.138,0,1.399,1.17,1.414)
  }
  const stroke=(c,a,q,r,t=r,n=detail?8:4)=>tube(b,c,w.point(...a),w.point(...q),r,t,n)
  // Monumental six metre figure, measured from its leading foot to the tip.
  const head=[0,23.41,.335]
  stroke(patina,[0,20.72,.23],[-.045,22.72,.184],.601,.79)
  stroke(bronze,[-.04,22.68,.22],head,.66,.285)
  oval(w,bronze,...head,.338,.432,.352,detail?9:5)
  lathe(w,cast,.017,23.46,.267,[[0,.437,.481],[.116,.43,.475],[.347,.276,.332],[.414,0]],detail?10:5)
  for(const k of [-1,1]){
    const hip=[k*.293,21.06,.22]
    const knee=[k*.393,k<0?20.49:20.13,k<0?1.062:.296]
    const heel=[k*.341,k<0?19.14:19.39,k<0?.921:-.699]
    stroke(cast,hip,knee,.43,.397)
    stroke(bronze,knee,heel,.347,.194)
    stroke(iron,heel,[heel[0],heel[1]-.073,heel[2]+.536],.205,.161)
  }
  const elbow=[-.772,23.53,.252],hand=[-.755,24.343,.334]
  stroke(cast,[-.563,22.64,.261],elbow,.382,.207)
  stroke(bronze,elbow,hand,.23,.162)
  oval(w,cast,...hand,.23,.23,.273,6)
  stroke(iron,[-.766,23.194,.118],[-.77,25.298,.334],.084,.063)
  w.cylinder(dark,-.77,25.168,.328,.134,.277,.133,8)
  stroke(patina,[.54,22.74,.23],[1.23,22.05,.69],.36,.282)
  stroke(iron,[1.23,22.05,.69],[.653,21.66,.974],.235,.196)
  for(let i=0;i<(detail?9:3);i++){
    const t=i/(detail?8:2)
    const a=1.095*Math.sin(t*2.15),x=.76+a,z=-.37-Math.sin(t*3.1)
    stroke(i%2?cast:patina,[.397+t*.16,22.87-t*.73,.18],[x,22.132-1.947*t,z],.41,.16)
    stroke(i%2?patina:cast,[x,22.132-1.947*t,z],[.29,20.02,-.481],.166,.35)
  }
  if(!detail)return
  w.box(0x736b59,-.001,23.377,.669,.096,.117,.123)
  for(let i=0;i<2;i++)w.box(0x333733,(i-.5)*.24,23.47,.656,.134,.06,.044)
  w.cylinder(iron,-.77,25.428,.335,.043,.418,.027,6)
  w.box(cast,.024,21.322,.207,1.427,.161,1.173)
  w.box(0x726651,-.06,21.32,.81,.221,.143,.098)
}
function exhibit(b,u,d,wheeled){
  const q=parkPoint(u,d)
  display(b,{x:q.x,z:q.z,angle:avenue.angle},wheeled)
}
export function display(b,q,wheeled){
  const w=new Wall(b,q.x,q.z,q.angle)
  const olive=0x4e5844,top=0x586550,tyre=0x242928,track=0x353934
  w.box(0x8e8a82,0,.079,0,7.88,.184,3.83)
  w.box(granite,0,.222,0,7.51,.125,3.46)
  const hull=wheeled?6.31:6.16
  const side=wheeled?1.12:1.168
  const rings=wheeled?4:6,r=wheeled?.529:.367
  for(const k of [-1,1]){
    const z=side*k
    if(!wheeled){
      w.box(track,-.06,.35,z,4.963,.122,.401)
      w.box(track,-.04,1.137,z,5.691,.086,.416)
    }
    for(let j=0;j<rings;j++){
      const x=wheeled?[-2.216,-.93,.77,2.135][j]:(j-2.5)*.818
      tube(b,tyre,w.point(x,.297+r,z-.17*k),w.point(x,.297+r,z+.17*k),r,r,10)
      w.ring(olive,x,.297+r,z+.177*k,r*.637,0,8)
      w.ring(0x42503a,x,.297+r,z+.182*k,r*.255,0,7)
    }
    w.box(olive,.066,1.361,z,hull,.113,.629)
  }
  w.box(olive,.2,1.392,0,hull-.75,.619,2.11)
  w.box(0x30332c,.031,.984,0,hull-.852,.431,1.971)
  w.box(olive,hull*.5-.154,1.492,0,.231,.528,2.485)
  for(const k of [-1,1]){
    w.box(0x352e26,hull*.5,1.38,k*.83,.143,.198,.361)
    w.box(0xb55337,hull*.5+.074,1.38,k*.83,.049,.128,.236)
    w.box(olive,-hull*.46,1.48,k*1.304,.382,.206,.479)
    w.ring(0x5c664f,-.41,1.63,k*1.128,.162,0,9)
    tube(b,iron,w.point(-hull*.484,1.552,k*1.197),w.point(-hull*.54,1.559,k*1.197),.136,.122)
    tube(b,0x928e79,w.point(-hull*.541,1.559,k*1.197),w.point(-hull*.551,1.559,k*1.197),.118,.113)
  }
  for(let i=0;i<5;i++){
    const z=(i-2)*.404
    w.box(0x202c2b,-hull*.5+.881,1.703,z,.196,.137,.293)
  }
  for(let i=0;i<7;i++)w.box(0x384335,hull*.5-.606,1.996,(i-3)*.153,.516,.069,.083)
  const upper=wheeled?1.94:1.754
  for(const side of [-1,1]){
    const y=upper,z=1.264*side
    b.quad(olive,w.point(-hull/2,1.369,z),w.point(hull/2,1.369,z),
      w.point(hull/2-.23,y,.81*side),w.point(-hull/2+1.153,y,.81*side))
  }
  b.quad(top,w.point(-hull/2,1.369,-1.264),w.point(-hull/2,1.369,1.264),
    w.point(-hull/2+1.153,upper,.81),w.point(-hull/2+1.153,upper,-.81))
  w.box(top,.452,upper,0,hull-1.349,.08,1.632)
  w.cylinder(olive,.111,upper,0,.804,.482,.478,10)
  w.cylinder(top,.112,upper+.477,0,.346,.106,.346,9)
  w.bar(olive,[-.194,upper+.247,0],[wheeled?-2.37:-3.86,upper+.537,0],wheeled?.054:.083,6)
}
export function soldier(b){
  cenotaph(b,true)
  for(const a of displays)exhibit(b,...a)
}
soldier.bronze=true
export function distantSoldier(b){cenotaph(b,false)}

function wall(b,ring){
  for(let j=0;j<5;j++){
    const a=parkPoint(...ring[j]),q=parkPoint(...ring[j+1])
    const dx=q.x-a.x,dz=q.z-a.z,h=j===2?3.58:2.87
    const width=Math.hypot(dx,dz)
    const w=new Wall(b,(a.x+q.x)/2,(a.z+q.z)/2,Math.atan2(dz,dx))
    w.box(ivory,0,h*.5,0,width+.29,h,.866)
    w.box(0x836757,0,.231,0,width+.308,.495,.914)
    w.box(0xe4ddca,0,h,0,width+.372,.143,.969)
    const s=ring===memoryWalls[0]?-1:1
    for(let i=0;i<4;i++)w.rect(0xb9ae9d,0,.86+.53*i,s*.438,width+.164,.016)
    const count=Math.floor(width/.86)
    for(let i=1;i<count;i++)w.rect(0xb9ae9d,width*(i/count-.5),h*.5,s*.436,.014,h-.125)
    if(j===2){
      for(let i=0;i<3;i++)w.box(0xcbbca8,0,.086+i*.132,s*(1.171-i*.198),width+.23,.141,.87)
      w.rect(0x86867f,0,2.101,s*.45,1.492,1.306)
      w.ring(0xb3a38a,0,2.16,s*.455,.534,.43,11)
      for(let i=0;i<5;i++){
        const a=i*turn/5
        w.bar(0xa6a090,[0,2.16,s*.48],[.576*Math.sin(a),2.16+.576*Math.cos(a),s*.48],.132,4)
      }
      continue
    }
    const names=ring===memoryWalls[1]
    w.box(0x514f48,0,1.695,s*.452,width-.77,names?1.21:.343,.047)
    if(!names)continue
    for(let i=-4;i<=4;i++){
      const x=i*(width-.77)/9
      w.rect(0x89887d,x,1.68,s*.48,.187,.901)
      w.rect(0xb7af9a,x,2.12,s*.485,.296,.057)
    }
  }
}

function avenueLamps(b,w){
  const globe=0xece7cc
  for(const [u,d] of lanterns){
    w.cylinder(iron,u,-.027,d,.097,3.736,.052,4)
    w.cylinder(iron,u,-.021,d,.151,.575,.094,4)
    w.box(iron,u,3.275,d,.667,.048,.057)
    for(const k of [-1,1]){
      w.cylinder(iron,u+k*.32,3.075,d,.074,.209,.029,4)
      lathe(w,globe,u+k*.32,3.003,d,[[-.209,0],[-.074,.159],[.087,.151],[.207,0]],5)
    }
  }
  for(const [u,d] of plaques){
    w.box(0x8c8173,u,.158,d,1.62,.293,.928)
    w.box(0x484441,u,.34,d,1.416,.101,.896)
    const k=Math.sign(d)
    const face=(x,y)=>w.point(u+x,.398+y*.35,d+k*(y-.494))
    b.quad(0x454746,face(-.636,0),face(.636,0),face(.636,.799),face(-.636,.799))
    for(const x of [-.635,.635])b.quad(granite,face(x,0),face(x,.799),w.point(u+x,.398,d+.305*k),face(x,0))
    for(let j=0;j<3;j++){
      const r=j===1?.376:.265
      const line=(x,y)=>w.point(u+x,.408+y*.35,d+k*(y-.494))
      b.quad(0xbaad8b,line(-r,j*.148+.23),line(r,j*.148+.23),line(r,j*.148+.265),line(-r,j*.148+.265))
    }
  }
}
function chains(w){
  for(const [u,d,x,v] of bollards){
    const gap=(v-d)/2
    for(let j=0;j<3;j++){
      w.cylinder(iron,u,.001,d+gap*j,.061,.792,.044,6)
      w.cylinder(iron,u,.018,d+gap*j,.098,.138,.071,7)
      if(j===2)break
      const pt=t=>[u,.739-Math.sin(t*Math.PI)*.29,d+(j+t)*gap]
      for(let i=0;i<7;i++)w.bar(iron,pt(i/7),pt((i+1)/7),.018,4)
    }
  }
}
// A small camera-facing plume animated in place. Two scales of noise
// travel upward while the base remains anchored to the rim of the burner.
export function plume(group,point){
  const material=new T.ShaderMaterial({
    uniforms:{uTime:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      varying vec2 vUV;
      void main(){
        vUV=uv;
        vec4 pt=modelViewMatrix*vec4(0.,0.,0.,1.);
        gl_Position=projectionMatrix*(pt+vec4(position.xy,0.,0.));
      }
    `,
    fragmentShader:`
      uniform float uTime;
      varying vec2 vUV;
      float random2(vec2 uv) {
        vec3 p=fract(vec3(uv.xyx)*.1031);
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float valueNoise(vec2 p){
        vec2 i=floor(p),u=fract(p);
        u=u*u*(3.-2.*u);
        return mix(mix(random2(i),random2(i+vec2(1.,0.)),u.x),
                   mix(random2(i+vec2(0.,1.)),random2(i+1.),u.x),u.y);
      }
      void main(){
        vec2 p=vec2((vUV.x-.5)*1.32,vUV.y);
        float h=p.y,t=uTime*1.72;
        p.x+=h*(.152*sin(t*1.41-h*5.)+.13*cos(h*7.9-t*1.628));
        vec2 fr=p*5.96-vec2(0.,t*3.1);
        float smoke=(valueNoise(fr)*.6+valueNoise(fr*2.15)*.29+valueNoise(fr*4.)*.11);
        float edge=length(vec2(p.x*3.7,h*1.3));
        float hot=1.-edge+(smoke-.5)*(1.12+h*.61)-.05;
        float alpha=smoothstep(-.05,.42,hot)*smoothstep(0.,.04,h)*(1.-smoothstep(.72,1.,h));
        vec3 c=mix(vec3(1.,.139,.019),vec3(1.,.638,.079),smoothstep(.04,.53,hot));
        c=mix(c,vec3(1.,.99,.749),smoothstep(.44,.846,hot));
        if(alpha<.014)discard;
        gl_FragColor=vec4(c,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
  const m=new T.Mesh(new T.PlaneGeometry(1.33,1.061),material)
  m.userData.ownMaterial=true
  m.name='Вечный огонь'
  m.position.set(...point)
  group.add(m)
  return (_,t=0)=>{material.uniforms.uTime.value=t%4096}
}
function fire(b,w,group){
  const a=avenue.len
  const corner=(i,y)=>w.point(a+Math.cos(i*turn/10)*(i%2?.83:1.861),y,Math.sin(i*turn/10)*(i%2?.83:1.861))
  for(let i=0;i<10;i++){
    const p=w.point(a,.495,0)
    const mid=j=>{
      const q=corner(j,.137)
      return q.map((v,k)=>p[k]+(v-p[k])*(j%2?.52:.32))
    }
    b.quad(i%2?0x997436:0xd9ae59,corner(i,.137),corner(i+1,.137),mid(i+1),mid(i))
    b.quad(i%2?0x5b4835:0x806747,mid(i),mid(i+1),p,p)
    b.quad(gold,corner(i,.056),corner(i+1,.056),corner(i+1,.137),corner(i,.137))
    const star=w.point(a,.061,0)
    b.quad(0x8c6032,corner(i,.056),corner(i+1,.056),star,star)
  }
  w.cylinder(gold,a,.412,0,.136,.092,.32,16)
  w.cylinder(iron,a,.493,0,.328,.089,.336,16)
  return plume(group,w.point(a,1.081,0))
}
export function memorial(b,world,group){
  const w=new Wall(b,avenue.x,avenue.z,avenue.angle)
  for(const ring of memoryWalls)wall(b,ring)
  avenueLamps(b,w)
  chains(w)
  return fire(b,w,group)
}
memorial.bronze=true
