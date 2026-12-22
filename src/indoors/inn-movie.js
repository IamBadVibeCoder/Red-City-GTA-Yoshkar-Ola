import {Mesh,PlaneGeometry,ShaderMaterial} from 'three'
import {desk,display} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {cushion} from './inn-fabric.js'
import {both,ink,ivory} from './inn-fit.js'
import {sign} from './finish.js'
import {cityPassage,filmTitles} from './inn-movie-art.js'

// An original, silent animated loop for the cinema. The projector is one
// ordinary surface. There is no video decoder, offscreen render or web fetch.
function projection(room){
  const elapsed={value:0},titleStrip=filmTitles()
  const material=new ShaderMaterial({
    uniforms:{elapsed,titleStrip:{value:titleStrip}},
    vertexShader:`
    varying vec2 sceneUv;
    void main(){sceneUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
    varying vec2 sceneUv;
    uniform float elapsed;
    float box(vec2 p,vec2 c,vec2 size){
      vec2 d=abs(p-c)-size;
      return 1.-smoothstep(-.0014,.0014,max(d.x,d.y));
    }
    float disc(vec2 p,vec2 c,float r){return 1.-smoothstep(r-.002,r+.002,length(p-c));}
    float rnd(vec2 p){
      vec3 v=fract(p.xyx*vec3(.1031,.103,.09731));
      v+=dot(v,v.yzx+33.33);
      return fract((v.x+v.y)*v.z);
    }
    ${cityPassage}
    void main(){
      vec2 p=sceneUv*vec2(1.95,1.);
      float t=elapsed;
      if(t>=8.&&t<23.){
        float fade=smoothstep(8.,8.39,t)*(1.-smoothstep(22.65,23.,t));
        gl_FragColor=vec4(passage(p,t-8.)*fade,1.);
        #include <colorspace_fragment>
        return;
      }
      float morning=smoothstep(23.,31.,t);
      float zoom=mix(.841,1.,smoothstep(22.5,31.,t));
      p=mix(vec2(.73,.41),p,zoom);
      float sun=.534+.082*sin(t*.193)+morning*.302;
      float rip=sin(187.*p.y+4.*t+sin(7.*p.x))*sin(19.*p.x-3.*t);
      float water=1.-step(.32,p.y);
      vec2 q=vec2(p.x+water*.015*rip,.32+abs(p.y-.32)+water*.006*rip);
      vec3 deep=vec3(.009,.013,.047);
      vec3 sky=mix(vec3(.977,.352,.142),vec3(.063,.075,.217),smoothstep(.341,1.,q.y));
      sky=mix(sky,vec3(.259,.576,.981),morning*smoothstep(.534,.96,q.y));
      float circle=length(q-vec2(1.284,sun));
      sky+=vec3(.39,.17,.036)*max(0.,1.02-2.4*circle);
      sky=mix(sky,vec3(1.,.817,.49),1.-smoothstep(.141,.146,circle));
      vec3 color=sky;
      vec2 b=q*vec2(12.,17.);
      float building=floor(b.x);
      float top=.404+.134*rnd(vec2(building,.238))+.11*(1.-2.*abs(fract(b.x)-.5));
      if(q.y<top){
        color=mix(vec3(.236,.065,.09),deep,.23+.716*rnd(vec2(building,43.)));
        vec2 light=q*vec2(48.,27.);
        color+=vec3(.964,.435,.194)*step(q.y,top-.074)*step(.553,rnd(floor(light)))*
          box(fract(light),vec2(.5),vec2(.21,.291));
      }
      vec2 a=vec2(q.x-.48,q.y);
      float tower=.764-.228*abs(a.x)*11.;
      if(abs(a.x)<.106&&q.y<max(.632,tower)){
        color=deep;
        color+=vec3(.79,.361,.099)*box(fract(a*vec2(23.,17.)),vec2(.5),vec2(.18,.37))*step(q.y,.581);
        color+=vec3(.99,.713,.293)*disc(a,vec2(0.,.623),.026);
      }
      float support=abs(fract(q.x*2.85)-.5);
      if(q.y<.386&&(q.y>.367||q.y>.369-.128*support*support*4.))color=deep;
      for(int i=0;i<2;i++){
        float side=i==0?1.:-1.;
        vec2 r=vec2((q.x-.975)*side+.975,q.y);
        r.x-=mod((t>=23.?t-23.:t)*(.19+.067*float(i))+float(i)*.81,2.25)-.15;
        if(abs(r.x)<.074){
          float car=box(r,vec2(0.,.411),vec2(.062,.014));
          car=max(car,box(r,vec2(-.008,.431),vec2(.032,.01)));
          color=mix(color,i==0?vec3(.56,.031,.023):vec3(.037,.062,.105),car);
          color+=vec3(.38,.244,.114)*box(r,vec2(-.005,.431),vec2(.024,.007));
          color=mix(color,deep,max(disc(r,vec2(.036,.395),.011),disc(r,vec2(-.036,.395),.011)));
          color+=vec3(1.,.71,.411)*disc(r,vec2(.056,.416),.006);
        }
      }
      float pole=abs(fract(q.x*3.1)-.5);
      if(pole<.006&&q.y<.487)color=deep;
      color+=vec3(1.,.7,.32)*disc(vec2(pole*.32,q.y),vec2(0.,.488),.008);
      color=mix(color,deep,water*(.286+.176*rip));
      float bank=1.-smoothstep(.017,.027,p.y);
      color=mix(color,deep,bank);
      if(t>24.)for(int i=0;i<5;i++){
        float a=float(i);
        vec2 bird=p-vec2((t-24.)*.213-.091*a,.714+.077*cos(t*.618+a*.533)+.028*a);
        bird.x=abs(bird.x);
        color=mix(color,deep,stroke(bird,vec2(0.),vec2(.041,.032*cos(a+t*4.303)),.005));
      }
      float fade=1.-smoothstep(7.68,8.,t)+smoothstep(23.,23.46,t);
      color*=fade*.827*(1.-.56*smoothstep(31.3,33.,t));
      float titles=smoothstep(31.6,33.23,t)*(1.-smoothstep(35.426,36.,t));
      if(titles>.001){
        vec2 coords=(sceneUv-.5)*vec2(1.423,2.918)+.5;
        color=mix(color,vec3(.977,.836,.614),texture2D(titleStrip,coords).a*titles);
      }
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }
    `
  })
  if(titleStrip)material.addEventListener('dispose',()=>titleStrip.dispose())
  const panel=new Mesh(new PlaneGeometry(5.96,3.057),material)
  panel.name='Короткометражный фильм «Утренняя смена»'
  panel.position.set(0,3.603,-room.depth/2+.198)
  room.scene.add(panel)
  room.extra.push(panel)
  const screen=room.screen={
    title:'Утренняя смена',duration:36,
    playing:false,
    camera:{x:0,y:1.757,z:2.61},target:{x:0,y:3.603,z:panel.position.z},fov:22.8,
    seat:{x:1.71,z:1.986,seated:.507,yaw:0,ground:.469},
    get remaining(){return Math.max(0,this.duration-elapsed.value)},
    play(){elapsed.value=0;this.playing=true},
    stop(){this.playing=false}
  }
  room.projection=dt=>{
    const time=elapsed.value+Math.max(0,dt)
    elapsed.value=screen.playing?Math.min(time,screen.duration):time%screen.duration
  }
}

function recliner(room,x,z,y,n){
  const k=display(room,x,z,Math.PI),m=room.fabric
  const upholstery=0xa96040,edge=0x8c4f34
  k.box(0x211d1e,0,y+.224,0,.731,.413,.664)
  cushion(m,k,upholstery,0,y+.436,.011,.791,.236,.699)
  cushion(m,k,edge,0,y+.889,-.321,.882,1.076,.277,-.176)
  for(const s of both){
    cushion(m,k,upholstery,s*.301,y+.931,-.203,.239,.81,.19,-.141)
    cushion(m,k,upholstery,s*.444,y+.458,0,.18,.515,.786)
    k.rod(ink,s*.443,y+.716,.218,.099,.009,.099)
    k.rod(0x503b30,s*.443,y+.722,.218,.079,.004,.079)
  }
  cushion(m,k,upholstery,0,y+.876,-.142,.422,.556,.142,-.179)
  cushion(m,k,upholstery,0,y+1.271,-.232,.627,.304,.251,-.036)
  // Two occupied seats and one reserved for the player.
  const unfolded=n!==1&&n!==9&&n!==7
  if(unfolded){
    for(const s of both)k.box(ink,.224*s,y+.228,.48,.034,.046,.563)
    cushion(m,k,upholstery,0,y+.323,.618,.769,.159,.629,.369)
  }else{
    cushion(m,k,edge,0,y+.22,.319,.758,.377,.113)
    if(n!==7)room.waiting.push({x,z:z-.047,ground:y,yaw:0,variant:n===1?1:24,speed:0,phase:n,seated:.507})
  }
}

export function cinema(room){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  const wall=-d/2
  room.fabric=surface(room,'Мягкие кресла кинозала')
  room.waiting=[]
  desk(room,0x231e21,0x35312d,2.332)
  sign(room,0,.51,z+.387,1.92,.403,0,ink,'КиноКомпас','Утренняя смена')
  k.box(0x101419,0,3.6,wall+.084,6.167,3.224,.168)
  projection(room)
  let number=0
  for(const s of both){
    for(let i=0;i<3;i++){
      const x=s*(1.71+1.157*i)
      for(let j=0;j<2;j++)recliner(room,x,-.89+2.923*j,.036+.433*j,number++)
    }
    for(let j=0;j<2;j++){
      const x=s*2.867,y=.036+.433*j,v=-1.108+2.923*j
      k.box(0x342c28,x,y/2,v,3.562,y,2.914)
      k.lamp(0xe4c6a9,x,y-.016,v-1.459,3.496,.019,.016)
      room.block(x,v,3.559,2.914)
    }
    const a=display(room,s*w/2,0,-s*Math.PI/2)
    for(let i=-1;i<=1;i++){
      for(let j=0;j<6;j++){
        const u=(j-2.5)*(d-.21)/6
        a.box(j%2?0x29272b:0x262428,u,2.796+i*1.791,.137,(d-.33)/6,1.744,.198)
      }
    }
    for(const i of [-4.427,-1.28,1.799,4.687]){
      a.box(ink,i,3.193,.288,.427,.537,.168)
      a.lamp(0xd8d0b8,i,2.881,.316,.046,.917,.034)
      a.rod(0x393337,i,3.171,.381,.264,.039,.266,0,0,Math.PI/2)
    }
    k.box(ink,s*3.932,3.487,wall+.14,.877,2.826,.257)
    for(let i=-1;i<=1;i++){
      k.rod(0x24262a,s*3.932,3.487+.77*i,wall+.307,.646,.139,.646,0,0,Math.PI/2)
      k.rod(ink,s*3.932,3.487+.77*i,wall+.382,.413,.059,.413,0,0,Math.PI/2)
    }
    for(const x of [1.667,3.339])k.lamp(ivory,s*x,h-.062,0,.041,.046,d-.476)
    k.box(0x252326,s*.498,1.18,d*.5-.132,.979,2.352,.176)
    k.rod(0xb0936a,s*.14,1.108,d*.5-.259,.027,.529,.027)
  }
  room.fabric.finish()
}
