import {BufferGeometry,Color,Float32BufferAttribute,InstancedMesh,MeshBasicMaterial,MeshLambertMaterial,
  Object3D,PlaneGeometry,Vector4} from 'three'
import {divingPlatform,teachingPool} from './pool45.js'
import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {prop,scorecard,trial} from './sport-trial.js'
import {arc,segment,blue,chrome,gray,ink,pi,red,white,sides} from './sport-floor.js'

// Opaque tile and pool reflections in a single draw. The apparent tile depth
// follows the eye direction. No depth, reflection or refraction render target.
function water(room,left,width,length,count,deep,label='Чаша бассейна'){
  const mat=new MeshBasicMaterial()
  const t={value:0},dims={value:new Vector4(left,width,length,count)}
  const jade={value:deep?1:0}
  const wake={value:new Vector4(-500,-500,-500,0)}
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{bathTime:t,bathSize:dims,emerald:jade,race:wake})
    shader.vertexShader='varying vec3 basin;\n'+shader.vertexShader.replace('#include <project_vertex>',
      'basin=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>')
    shader.fragmentShader='varying vec3 basin; uniform float bathTime, emerald; uniform vec4 bathSize,race;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`
        vec2 p=basin.xz-vec2(bathSize.x,0.);
        float d=bathSize.z*.5-abs(p.y),W=bathSize.y/bathSize.w;
        vec3 eye=normalize(cameraPosition-basin);
        vec2 tilt=vec2(sin(dot(p,vec2(11.25,4.14))+bathTime*1.74),
          cos(dot(p,vec2(5.3,-9.6))+bathTime*1.68));
        float a=sin(dot(p,vec2(3.43,5.57))-bathTime*1.41+tilt.x*.45);
        float b=cos(dot(p,vec2(-7.12,3.98))+bathTime*1.47+tilt.y*.21);
        vec2 wave=tilt*.46+vec2(a,b)*.77;
        vec2 bed=p-.54*eye.xz+wave*.023;
        float lane=abs(fract(bed.x/W)-.5)*W;
        float endLine=bathSize.z*.5-abs(bed.y);
        vec2 grout=abs(fract(bed*vec2(4.,4.))-.5);
        float grid=smoothstep(.448,.496,max(grout.x,grout.y));
        float caustic=pow(abs(a*b),4.);
        vec3 tile=mix(vec3(.061,.441,.61),vec3(.034,.169,.145),emerald);
        float stripe=(1.-smoothstep(.082,.146,lane))*step(1.13,endLine);
        stripe=max(stripe,(1.-smoothstep(.064,.112,abs(endLine-1.189)))*step(lane,.561));
        vec3 c=mix(tile,vec3(.013,.072,.16),.923*stripe);
        c*=.98-.19*grid+.07*a+.024*b+.44*caustic;
        float edge=min(min(p.x,bathSize.y-p.x),d);
        c*=mix(.53,1.,smoothstep(.02,.581,edge));
        vec2 high=p-eye.xz*6.8/max(.18,eye.y)+wave*.392;
        vec2 light=abs(fract(high*vec2(.201,.261))-.5);
        float lit=min(1.,.017/(.011+dot(light*vec2(.88,1.49),light*vec2(.88,1.49))));
        float glass=step(.16,fract(high.y*.31))*smoothstep(.0,5.,high.x-bathSize.y);
        vec3 top=vec3(.088,.209,.266)+vec3(.526,.523,.507)*(lit*.91+glass*.67);
        c=mix(c,top,.157+.621*pow(max(0.,1.-eye.y+.038*a),3.));
        float swim=0.;
        for(int i=0;i<3;i++){
          vec2 offset=vec2(p.x-(float(i)+.5)*W,p.y-race[i]);
          float foam=abs(offset.x)-.108-.277*offset.y;
          float ripple=1.-smoothstep(.023,.096,abs(foam-.015*a));
          swim+=ripple*step(.01,offset.y)*(1.-smoothstep(.18,1.744,offset.y));
        }
        diffuseColor.rgb=c+vec3(.09,.16,.17)*swim*(.178+race.w);
      `)
  }
  mat.customProgramCacheKey=()=> 'hall-pool-v1'
  const mesh=prop(room,label,new PlaneGeometry(width,length),mat)
  mesh.rotation.x=-pi/2
  mesh.position.set(left+width/2,.017,0)
  return {t,wake:wake.value}
}

function divider(room,x,length,c,edge){
  const f=display(room,x,0)
  const n=Math.floor(length/.149)
  const size=length/n
  // Gather the long coloured sections into common cylinders. Close to the
  // gallery individual floats and their gaps silhouette against the water.
  const group=edge?5:12
  for(let i=0;i<n;i+=group){
    const len=Math.min(n-i,group)*size
    const z=-length*.5+i*size+.5*len
    const color=Math.abs(z)>length*.5-3.117?red:c
    f.box(color,0,.073,z,.112,.103,len-.012)
    f.box(i%4===0?white:color,0,.127,z,.072,.021,len-.019)
  }
}
function podium(room,x,z,i,deep,s){
  const f=display(room,x,z,s===1?pi:0)
  const h=deep?.311:.605
  f.block(0,.044,.723,.682)
  f.box(deep?0xcebc9d:chrome,0,h*.477,0,.432,h,.309,0,0,.214)
  f.box(deep?ink:blue,0,h,.046,.592,.092,.571,0,0,.079)
  f.box(white,0,h*.395,.041,.574,.054,.507)
  plaque(f,0,h*.703,.234,.234,.159,String(i+1),ink)
  for(const a of sides)f.rod(chrome,a*.249,h*.66,.297,.036,.311,.034,0,0,.62)
  f.rod(chrome,0,h*.623,.349,.042,.499,.039,0,pi/2)
}
function ladder(f,u){
  for(const s of sides){
    let x=.05,y=.04
    for(let i=1;i<=9;i++){
      const a=pi*(i-1)/7
      const x1=.05+.371*(1-Math.cos(a)),y1=.311+.387*Math.sin(a)
      segment(f,chrome,x,y,u+.263*s,x1,y1,u+.263*s,.048)
      x=x1;y=y1
    }
    segment(f,chrome,x,y,u+.263*s,.773,.04,u+.263*s,.052)
  }
  f.block(.401,u,.861,.681)
}

function deck(room,left,right,length,count,deep){
  const w=right-left,L=length/2,k=room.kit,span=w/count
  room.block((left+right)*.5,0,w+.341,length+.383)
  for(const s of sides){
    const x=(s<0?left:right)+.091*s
    k.box(white,x,.054,0,.177,.084,length+.241)
    k.box(white,(left+right)*.5,.054,s*(L+.078),w+.391,.087,.164)
    for(let i=0;i<4;i++){
      k.box(0x899592,x+(i-1.5)*.041,.101,0,.012,.008,length+.101)
      k.box(0x899592,(left+right)*.5,.1,s*(L+.039*i),w+.39,.009,.012)
    }
    for(let j=0;j<count;j++)if(!deep||s>0)podium(room,left+(j+.5)*span,s*(L+.478),j,deep,s)
    const z=s*(L-4.794)
    for(const a of [left-.214,right+.193])k.rod(0x9ca5a7,a,1.278,z,.053,2.573,.054)
    k.box(ink,(left+right)/2,2.462,z,w+.435,.012,.021)
    for(let i=0;i<=w/.307;i++){
      const x=left+i*.307
      const color=deep?(i%2?white:0x84b0b6):(i%2?red:white)
      k.flare(color,x,2.321,z,.261,.271,.019,0,pi)
    }
  }
  const ropes=deep?[red,white,red]:[red,0x2483bf,0xde9923,0x279161,0x285abb,0xd23939]
  for(let j=1;j<count;j++)divider(room,left+j*span,length,ropes[(j-1)%ropes.length],j<3)
  const f=display(room,left-.574,0)
  for(const s of sides)ladder(f,s*(L-1.753))
  // Spectator rail along the gallery, set back from the starting blocks.
  const z1=L-2.95
  for(let i=0;i<2*z1;i+=2.142){
    f.box(chrome,0,.469,-z1+i,.052,.936,.044)
  }
  for(const y of [.267,.865])f.box(chrome,0,y,0,.067,.048,2*z1)
  f.block(0,0,.076,2*z1+.175)
}

function ducks(){
  const positions=[],colors=[],indices=[]
  function part(x,y,z,a,b,c,shade,tilt=0){
    const n=10,m=7,color=new Color(shade),i0=positions.length/3
    for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
      const lat=(j/m-.5)*pi,lon=2*pi*i/n
      const u=Math.sin(lon)*Math.cos(lat),v=Math.cos(lon)*Math.cos(lat)
      positions.push(x+u*a,y+Math.sin(lat)*b+v*c*tilt,z+v*c)
      colors.push(color.r,color.g,color.b)
      if(j>0){
        const left=i0+n*(j-1)+i,right=i0+n*(j-1)+(i+1)%n
        indices.push(left,right,left+n,right,right+n,left+n)
      }
    }
  }
  part(0,.068,.074,.181,.155,.257,white)
  part(0,.239,-.107,.145,.154,.146,white)
  part(0,.028,.272,.091,.073,.12,0xffdac7,.911)
  for(const s of sides){
    part(s*.131,.261,-.157,.016,.026,.034,0x161a21)
    part(s*.173,.095,.082,.043,.073,.146,0xf8d9c4,.155)
  }
  part(0,.219,-.251,.088,.042,.094,0xff5023)
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function race(room,left,span,water){
  const f=display(room,left-.768,-1.47,-pi/2)
  const point={x:left-1.837,z:-.627}
  const show=scorecard(room,f,'Кубок уточек',0,1.527,.12,1.724)
  for(const s of sides)f.box(gray,s*.619,.722,.111,.066,1.332,.079)
  f.block(0,.119,1.809,.123)
  const flock=new InstancedMesh(ducks(),new MeshLambertMaterial({vertexColors:true}),3)
  flock.name='Три гонщика'
  flock.frustumCulled=false
  const transform=new Object3D()
  const state=flock.userData,pace=[0,0,0]
  flock.setColorAt(0,new Color(0xffcc30));flock.setColorAt(1,new Color(0x58acf4));flock.setColorAt(2,new Color(0xff7651))
  room.scene.add(flock)
  room.extra.push(flock)
  let time=0,result=0,energy=0,ready=0,record=0,sounded=false,tries=0
  const lane=9.18
  function move(t){
    for(let i=0;i<3;i++){
      const x=left+(i+.5)*span+.089*Math.sin(i+t)
      const z=4.391-pace[i]*lane
      transform.position.set(x,.064+.023*Math.sin(4.236*t+i*2),z)
      transform.rotation.set(.077*Math.cos(t*2.7+i)+(!i?.094*energy:0),.121*Math.sin(t*5.9+i),.08*Math.sin(t*5.14+i))
      transform.updateMatrix()
      flock.setMatrixAt(i,transform.matrix)
      water.wake.setComponent(i,z)
    }
    water.wake.w=state.phase==='run'?.85:0
    flock.instanceMatrix.needsUpdate=true
  }
  function reset(){
    pace.fill(0);state.strokes=0
    ready=0;energy=0;time=0;result=0;move(0)
    show(record?'Лучшее  '+record.toFixed(2)+' с':'Старт','Ваша уточка жёлтая')
  }
  arc(room.kit,0xd9a01d,point.x,point.z,.37,0,2*pi,.047,.021)
  trial(room,point,state,{
    reset,
    prompt(){
      return state.phase==='run'?ready>0?'Подожди…':'Греби!':
        state.phase==='finish'?'Новый заезд':'Кубок уточек'
    },
    press(cue){
      if(state.phase!=='run'){
        reset();tries++;state.phase='run';sounded=true
        show('ЗАПЛЫВ','Греби по подсказке')
        cue.note(19)
        return 'Твоя уточка жёлтая. Нажимай действие на сигнал «Греби!» Дай ей время для нового гребка.'
      }
      if(ready>.001){
        return 'Подожди сигнала. Сделано гребков · '+state.strokes
      }
      state.strokes++
      energy=1;ready=.615;sounded=false
      cue.note(17)
      show('Гребок  '+state.strokes,'До финиша  '+(lane-pace[0]*lane).toFixed(1)+' м')
      return 'Дистанция · '+Math.round(100*pace[0])+' %'
    },
    step(dt,cue){
      if(state.phase==='finish')return
      time+=dt
      ready=Math.max(0,ready-dt)
      if(ready===0&&!sounded){
        sounded=true
        cue.note(7);show('Греби!','Гребков  '+state.strokes,0x84ffb3)
      }
      // Exact integral of a short exponential paddle impulse. A low frame
      // rate never changes the distance travelled per stroke.
      const after=energy*Math.exp(-dt*2.71)
      pace[0]+=dt*.044+(energy-after)*.091
      energy=after
      pace[1]+=dt*(.112+.015*Math.sin(time*3+tries))
      pace[2]+=dt*(.104+.019*Math.cos(time*2.7-tries))
      if(Math.max(...pace)>=1){
        state.phase='finish'
        result=pace[0]>=Math.max(1,pace[1],pace[2])?1:pace[0]>=Math.min(pace[1],pace[2])?2:3
        state.place=result
        if(result===1)record=record?Math.min(record,time):time
        state.record=record
        const title=result===1?'Победа!':result+' место'
        show(title,'Заплыв  '+time.toFixed(2)+' с',result===1?0x84ffb3:0xffae72)
        cue.note(result===1?24:5)
        cue.result(result===1)
        cue.hint(title+' Длительность заплыва · '+time.toFixed(2)+' с. '+(record?'Личное лучшее · '+record.toFixed(2)+' с.':''),4200)
      }
      move(time)
    }
  })
}

export function aquatic(room){
  const {width:w,depth:d,height:h,profile:p}=room
  const deep=p.code==='delfin',palace=['water','aqua'].includes(p.code),count=deep?4:palace?10:8
  const left=2.363,right=w/2-1.457
  const width=right-left,length=d-5.8
  const sheet=water(room,left,width,length,count,deep)
  deck(room,left,right,length,count,deep)
  const f=display(room,w/2,0,-pi/2)
  const n=Math.floor(d/4.276)
  for(let j=0;j<n;j++){
    const u=d*((j+.5)/n-.5)
    f.box(deep?0x213f5b:0xc79531,u,.432,.071,d/n,.859,.125)
    f.box(white,u,h*.465,.121,.121,h*.93,.166)
    if(j%2===0)f.lamp(0xfafbe8,u,2.259,.236,.146,2.46,.083)
  }
  const rear=display(room,0,-d/2)
  if(deep){
    rear.box(0x234358,left+width/2,2.272,.119,width,4.389,.166)
    divingPlatform(room,rear,left+width/2)
  }else{
    plaque(rear,left+width/2,4.036,.233,5.497,1.526,'ЙОШКАР-ОЛА',0x25559a,'РЕСПУБЛИКА МАРИЙ ЭЛ')
    for(let i=0;i<14;i++){
      const u=-w*.5+4.429+i*.96
      rear.box(i%3?blue:0xd9aa47,u,1.017,.347,.919,1.984,.585)
      rear.box(white,u,1.736,.659,.162,.083,.012)
      rear.box(ink,u+.267,.933,.659,.099,.058,.021)
    }
    rear.block(-w/2+10.641,.343,13.42,.755)
  }
  // Mirrored seating on the public side, clear of the main entrance aisle.
  for(const s of sides){
    const fence=display(room,-w*.16,s*d*.285,pi/2)
    for(let i=0;i<6;i++){
      const u=(i-2.5)*.89
      const c=i%3?0x35668a:0xdfb13a
      fence.box(c,u,.383,.162,.866,.106,.445)
      fence.box(c,u,.669,-.026,.866,.518,.064)
      fence.box(gray,u,.206,.219,.096,.406,.095)
    }
    fence.block(0,.127,5.446,.706)
  }
  const small=palace?teachingPool(room,water):null
  race(room,left,width/count,sheet)
  const advance=room.demonstration.advance
  room.demonstration.advance=(dt,player)=>{
    sheet.t.value=(sheet.t.value+dt)%328
    if(small)small.t.value=sheet.t.value
    advance(dt,player)
  }
}
