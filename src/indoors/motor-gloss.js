import {PlaneGeometry,ShaderMaterial,Vector4} from 'three'
import {display} from './retail-fixtures.js'
import {scorecard,prop} from './sport-trial.js'
import {nearby} from './refreshment.js'
import {ink,graphite,aluminium} from './motor-fit.js'
import {sign} from './finish.js'

export const glossToken='Жетон «Блеск»'
const shampoo='Автошампунь'
const names=['Пена','Смыв','Полировка'],moves=['Нанести пену','Смыть пену','Натереть воском']
const targets=[.532,.324,.687],tolerance=[.154,.139,.129],period=[2.6,2.184,2.037]

// One shaped metal panel, with the foam and dirt evaluated on its own UVs.
// No scene capture and no animation texture. The paint never touches cars.
function sample(r,f){
  const g=new PlaneGeometry(1.832,.891,48,20)
  const {position:p}=g.attributes
  for(let i=0;i<p.count;i++){
    const u=p.getX(i)/.916,v=p.getY(i)/.446
    const chamfer=1-.104*(1-v)
    const crease=Math.exp(-((Math.abs(u)-.667)**2)*96)
    p.setXYZ(i,p.getX(i)*chamfer,p.getY(i),.112-.083*u*u-.051*v*v+.027*crease)
  }
  g.computeVertexNormals()
  const guide=new Vector4(0,0,0,0),coat=new Vector4(0,0,0,0)
  const material=new ShaderMaterial({
    uniforms:{guide:{value:guide},coat:{value:coat}},
    vertexShader:`
      varying vec2 at;
      varying vec3 dir,n;
      void main(){
        at=uv;
        vec4 pt=modelViewMatrix*vec4(position,1.);
        dir=pt.xyz;
        n=normalMatrix*normal;
        gl_Position=projectionMatrix*pt;
      }`,
    fragmentShader:`
      uniform vec4 guide,coat;
      varying vec2 at;
      varying vec3 dir,n;
      float hash(vec2 p){
        vec3 n=fract(vec3(p.x,p.y,p.x)*.1031);
        n+=dot(n,n.yzx+33.33);
        return fract((n.x+n.y)*n.z);
      }
      float spot(vec2 uv){
        vec2 v=fract(uv)-.5;
        float d=hash(floor(uv));
        v.x+=.38*(d-.5);
        v.y+=.34*(fract(7.*d)-.5);
        return 1.-smoothstep(.064,.31,length(v)-d*.281);
      }
      void main(){
        float pass=coat.x;
        float moving=coat.y;
        float tick=coat.z;
        float front=mix(at.x,1.-at.x,step(.5,pass)*(1.-step(1.5,pass)));
        float snake=.071*sin(at.y*17.+tick*9.4)+.04*cos(at.y*23.);
        float next=1.-smoothstep(moving-.08,moving+.046,front+snake);
        float layer=pass+next;
        vec3 light=reflect(normalize(dir),normalize(n));
        float bar=1.-smoothstep(.019,.074,abs(abs(light.x)-.623));
        float roof=1.-smoothstep(.038,.169,abs(abs(light.y+.32)-.706));
        vec3 sky=vec3(.243,.522,.73)*(.45+.44*light.y);
        vec3 base=vec3(.013,.072,.237)+sky*.179+vec3(.86,.95,1.)*(bar*.64+roof*.67);
        float finish=smoothstep(2.,2.83,layer);
        float gloss=1.-smoothstep(.03,.16,abs(light.x+light.y*.31+.94*sin(tick*1.873)));
        vec3 clean=base*(.723+.555*finish)+gloss*finish*.67;
        vec2 drops=vec2(16.,8.)*at;
        drops+=.241*sin(drops.yx*3.47)+.682*cos(drops.yx*.88);
        float beads=spot(drops*.94)*.591+spot(drops*2.35)*.385+hash(floor(at*243.))*.183;
        float dirt=.324*pow(1.-at.y,2.)+spot(drops*.591)*.281+beads*.676+spot(drops*4.74)*.213;
        vec3 mud=mix(base,vec3(.279,.155,.091),smoothstep(.294,.851,dirt));
        vec3 foam=vec3(.864,.933,1.)*(.532+.523*beads);
        vec3 color=mix(mud,foam,smoothstep(.023,.759,layer));
        color=mix(color,clean,smoothstep(1.208,1.88,layer));
        color+=.213*beads*smoothstep(1.73,2.,layer)*(1.-smoothstep(2.,2.274,layer));
        if(guide.w>.5){
          float width=abs(guide.y-at.x);
          float lamp=abs(guide.x-at.x);
          color=mix(color,vec3(.02,.6,.35),.739*(1.-smoothstep(guide.z-.008,guide.z,width)));
          float cap=1.-smoothstep(.013,.023,abs(at.y-.5)-.395);
          float border=1.-smoothstep(.002,.006,abs(guide.z-width));
          color=mix(color,vec3(.36,1.,.51),max(border,step(abs(width),guide.z)*(1.-cap)));
          color*=.61+.39*smoothstep(.009,.027,lamp);
          color=mix(color,vec3(1.),1.-smoothstep(.006,.011,lamp));
        }else if(moving>0.){
          float s=abs(front+snake-moving+.012);
          color=mix(color,vec3(.012,.43,.854),1.-smoothstep(.018,.035,s));
          color+=vec3(.421,.458,.73)*(1.-smoothstep(.001,.016,s));
        }
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  })
  const panel=prop(r,'Блеск · капот',g,material)
  panel.position.set(...f.point(0,1.182,.203))
  panel.rotation.set(-.164,f.yaw,0,'YXZ')
  return {coat,guide}
}

function stand(r,f){
  for(let i=-2;i<=2;i++)f.block(i*.401,.053,.415,.769)
  f.box(ink,0,.048,0,2.013,.094,.757)
  f.box(graphite,0,.431,0,1.733,.722,.618)
  f.box(aluminium,0,.649,.308,1.698,.049,.043)
  f.box(ink,0,1.173,.096,1.961,.985,.074,0,0,-.164)
  f.box(ink,0,.576,.196,1.827,.491,.377)
  for(let i=-6;i<=6;i++){
    f.box(graphite,i*.068,.537,.395,.035,.337,.064,0,0,.216)
    f.box(aluminium,i*.068,.535,.428,.016,.337,.015,0,0,.216)
  }
  f.rod(aluminium,0,.507,.462,.137,.049,.137,0,0,Math.PI/2)
  f.rod(ink,0,.511,.492,.088,.031,.088,0,0,Math.PI/2)
  for(const s of [-1,1]){
    f.box(aluminium,s*.671,.705,.337,.438,.189,.168)
    f.lamp(0xbde9ff,s*.678,.719,.431,.421,.077,.015)
    for(let i=0;i<3;i++)f.lamp(0xffaf34,s*(.725+i*.058),.644,.431,.046,.048,.015)
    for(let i=0;i<3;i++)f.box(graphite,s*.702,.511-i*.041,.392,.359,.027,.02)
    f.box(aluminium,s*.682,1.352,-.143,.107,1.947,.11)
  }
  sign(r,...f.point(0,.223,.326),.619,.158,f.yaw,ink,'БЛЕСК 12')
  const board=scorecard(r,f,'Стенд  •  Блеск',0,2.014,.082,1.784)
  const {guide,coat}=sample(r,f)
  return {board,coat,guide}
}

// Accuracy is checked against the exact marker on the material in the last
// simulation frame. A touch during a sweep cannot also count as a second hit.
export function gloss(r,x,z,animate){
  const f=display(r,x,z,-.661),{board,guide,coat}=stand(r,f)
  const [u,,v]=f.point(0,0,1.556)
  let mode='ready',hold=0,t=0,phase=0,score=0,game,room,time=0
  const stop=()=>{
    game=room=null
    score=t=phase=hold=0
    mode='ready'
    guide.set(0,0,0,0)
    coat.set(0,0,0,0)
    board('ИГРА','Три попадания подряд')
  }
  const tone=n=>{if(game?.settings?.audio&&!globalThis.document?.hidden)game.sound?.piano?.(n)}
  const aim=()=>{
    mode='aim'
    hold=0
    guide.set(phase===1?.95:.05,targets[phase],tolerance[phase],1)
    coat.set(phase,-.27,t,0)
    board(names[phase],(phase+1)+' / 3  ·  белая на зелёной')
  }
  function finish(){
    mode='final'
    hold=0
    const prize=score===3&&!game.inventory[glossToken]
    if(prize){
      game.inventory[glossToken]=1
      game.inventory[shampoo]=(game.inventory[shampoo]||0)+1
      game.save()
    }
    game.hint?.(prize?'Ваши награды · Автошампунь и '+glossToken:score===3?'Без промаха!':'Попаданий · '+score+'/3',3910)
    board(score+' из 3',prize?'Приз  •  Автошампунь':score===3?'Отлично!':'Ещё одна попытка?',score===3?0xb7ffd9:0xffdfb1)
    tone(score===3?9:5)
  }
  const marker={x:u,z:v,ground:0,station:'gloss',get prompt(){
    return mode==='aim'?moves[phase]:mode==='wipe'?'Работает стенд':mode==='final'?'Сыграть ещё':'Сыграть в «Блеск»'
  },read(g){
    if(!nearby(g,g.room,marker)||g.room.objects!==r.objects||g.interaction?.[2]!==marker)return 'Стенд недоступен'
    if(mode==='wipe')return 'Идёт обработка'
    if(mode==='aim'){
      const hit=Math.abs(guide.x-guide.y)<=guide.z
      score+=Number(hit)
      guide.w=0
      mode='wipe'
      hold=0
      board(hit?'Точно!':'Мимо',names[phase]+'  ·  '+score+' из 3',hit?0x8effbb:0xffbd9b)
      tone(hit?4+phase:1)
      return hit?'Есть попадание!':'Мимо · Ждите следующую полосу'
    }
    stop()
    game=g
    room=g.room
    aim()
    return g.inventory[glossToken]?'Совместите белую полосу с зелёной':'Три попадания подряд · автошампунь в подарок'
  }}
  r.objects=[marker]
  r.demonstration={stop,advance(dt){
    if(!(dt>0))return
    time+=dt
    animate?.(time)
    if(!game)return
    if(!nearby(game,room,marker)||game.interaction?.[2]!==marker||game.player.hitReaction||
      globalThis.document?.hidden||(t+=dt)>42)return stop()
    hold+=dt
    if(mode==='aim'){
      const k=(phase===1?-1:1)*Math.cos(hold*Math.PI*2/period[phase])
      guide.x=.5-.45*k
    }else if(mode==='wipe'){
      if(hold>=.957){
        phase++
        coat.x=phase
        coat.y=-.27
        if(phase<3)aim()
        else finish()
      }else coat.y=-.27+1.54*hold/.957
    }else if(hold>5.04)return stop()
    coat.z=t
  }}
  r.drill=(c,p)=>{
    if(!game||room?.alarm||p.ragdoll||p.speed>1.17)return false
    c.position.set(...f.point(.016,1.463,3.376))
    c.lookAt(...f.point(0,1.393,.145))
    c.fov=2*Math.atan(Math.max(.376,.543/c.aspect))*180/Math.PI
    return true
  }
  stop()
}
