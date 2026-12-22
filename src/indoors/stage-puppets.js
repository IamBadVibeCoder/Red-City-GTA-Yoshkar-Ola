import {Color,InstancedMesh,MeshLambertMaterial,Object3D,SphereGeometry} from 'three'
import {display} from './retail-fixtures.js'
import {text} from './press.js'

const pi=Math.PI,sides=[-1,1]
const chalk=0xf5ebca,shadow=0x251c28,pink=0xe9917e,honey=0xef9e36,hood=0x327ea8
const clamp=x=>Math.min(1,Math.max(0,x))
function ease(t,a,b){
  const k=clamp((t-a)/(b-a))
  return k*k*(3-2*k)
}

// A painted town behind the two puppets, with clouds of different depths.
// Ink, window light and branches are original scenery for the small stage.
function scenery(g,W,H){
  const sky=g.createLinearGradient(0,0,0,H)
  sky.addColorStop(0,'#1f355a')
  sky.addColorStop(.79,'#9679a0')
  sky.addColorStop(1,'#d3776f')
  g.fillStyle=sky;g.fillRect(0,0,W,H)
  g.fillStyle='#ffdc87';g.beginPath();g.arc(366,54,30,0,pi*2);g.fill()
  for(let i=0;i<36;i++){
    const x=(i*307)%W,y=(i*39)%103+7
    g.fillStyle='#fee8bb'
    g.fillRect(x-2,y,4,1);g.fillRect(x,y-2,1,4)
  }
  for(let i=0;i<15;i++){
    const x=34*i-4,level=i===4?71:130-16*(i%3)
    g.fillStyle=i%2?'#302849':'#38305a'
    g.fillRect(x,level,36,H-level)
    g.beginPath()
    g.moveTo(x-3,level+3);g.lineTo(x+17,level-(i===4?48:19));g.lineTo(x+40,level+3);g.fill()
    g.fillStyle='#ecba72'
    g.fillRect(x,level,34,2)
    if(i===4){
      g.beginPath();g.arc(x+17,level+19,13,0,pi*2);g.fill()
      g.fillStyle='#342e46';g.fillRect(x+16,level+9,2,12);g.fillRect(x+17,level+19,8,2)
    }
    for(let j=0;j<2;j++)for(let q=0;q<3;q++){
      const u=x+6+13*j,y=level+9+q*19
      if(i===4&&q<2)continue
      g.fillStyle=(i+2*j+q)%3?'#e08a52':'#493760'
      g.fillRect(u,y,7,12)
      g.fillStyle='#302848';g.fillRect(u,y+4,7,1)
    }
  }
  g.fillStyle='#222437';g.fillRect(0,H-48,W,48)
  g.fillStyle='#527b96'
  for(let i=0;i<12;i++){
    const x=i*42+12;g.beginPath();g.arc(x,H-7,18,pi,2*pi);g.fill()
  }
  g.fillStyle='#384864';g.fillRect(0,H-15,W,15)
  text(g,'12',462,173,22,'bold 17px Georgia','#efba71')
}


export function showUmbrella(room,{width:w,base,wall}){
  const k=display(room,wall,0,-pi/2)
  const scale=w/10
  const backdrop=room.profile.code==='znamen'?(ctx,W,H)=>{
    const fill=ctx.createLinearGradient(0,0,0,H)
    fill.addColorStop(0,'#7b608b');fill.addColorStop(.63,'#adb1d7');fill.addColorStop(1,'#618dcc')
    ctx.fillStyle=fill;ctx.fillRect(0,0,W,H)
    for(let i=0;i<48;i++){
      const x=i*W/48
      const fold=ctx.createLinearGradient(x,0,x+W/48,0)
      fold.addColorStop(0,'rgba(61,40,90,.33)')
      fold.addColorStop(.48,'rgba(255,235,255,.13)')
      fold.addColorStop(1,'rgba(61,40,90,.33)')
      ctx.fillStyle=fold;ctx.fillRect(x,0,W/48+.2,H)
    }
  }:scenery
  k.label('evening-street',500,240,backdrop,0,base+w*.242,.065,w,w*.484,false)
  const root=wall-w*.163
  const mesh=new InstancedMesh(new SphereGeometry(.5,11,7),new MeshLambertMaterial(),152)
  mesh.name='Забытый зонт · репетиция'
  mesh.frustumCulled=false
  const shape=new Object3D(),paint=new Color()
  let at=0,painted=false,last=-1,handleX=0,handleY=0
  // Local X/Y are parallel to the backcloth. Positive V faces the audience.
  // One indexed sphere batch includes the wet leaves, cords and parasol.
  function part(color,x,y,v,b,h,d,a=0){
    // Clip pieces in the two stage wings even at an oblique angle from
    // the cloakroom. Otherwise an actor reappears beyond the proscenium.
    const wing=Math.abs(x)>5.64
    shape.position.set(root-v*scale,wing?-6:base+y*scale,x*scale)
    shape.rotation.set(-a,0,0)
    shape.scale.set(d*scale,h*scale,b*scale)
    shape.updateMatrix()
    if(!painted)mesh.setColorAt(at,paint.setHex(color))
    mesh.setMatrixAt(at++,shape.matrix)
  }
  function stick(color,x,y,X,Y,v,r){
    part(color,(x+X)/2,(y+Y)/2,v,r,Math.hypot(X-x,Y-y)+r*.342,r,Math.atan2(x-X,Y-y))
  }
  function animal(rabbit,x,step,move,reach,turn,bow,time){
    const fill=rabbit?chalk:0xd9a36c,coat=rabbit?0xd64738:hood
    const direction=rabbit?-1:1
    const lift=move*.114*Math.abs(Math.sin(step))
    const y=.986+lift
    const nod=bow*.622
    const X=x+turn*.116+direction*nod*.246,Y=y+.891-nod*.962+.02*Math.sin(time*3.1)
    // Keep the side scenery clear while the puppets move behind the wings.
    const string=0x9c8b7b
    for(const s of sides)stick(string,X+s*.259,Y,X+s*.259+.077*Math.sin(time*2.7),5.583,-.127,.023)
    part(0x443336,x,.013,-.118,1.691,.043,.953)
    for(const s of sides){
      const shoe=x+s*(.197+move*.347*Math.cos(step))
      const ankle=.148+move*.277*Math.max(0,s*Math.sin(step))
      stick(fill,x+.15*s,y-.12,shoe,ankle,-.06,.269)
      part(0x4c3235,shoe+turn*.084,ankle,.055,.447,.271,.44,s*.148)
    }
    if(!rabbit){
      part(0x5e3a34,X-.09,Y,-.133,1.717,1.714,1.187)
      for(let j=0;j<20;j++){
        const a=j*pi*.1+.047*Math.sin(1+j*.871)
        const height=j%3?.458:.557
        part(j%2?0x50342b:0x805241,X-.08+Math.cos(a)*.722,Y+Math.sin(a)*.73,
          -.063,.263,height,.403,a-pi/2)
      }
    }
    part(coat,x,y,0,.996,1.259,.757,-turn*.098)
    for(const s of sides){
      const arm=s===direction?reach:0
      // Both actors grip the pole as it moves. Fade to a free swing
      // before the gust lifts it beyond the reach of the hedgehog.
      const lock=s!==direction?0:rabbit?1-ease(time,7.208,7.688):
        ease(time,14.57,15.224)*(1-ease(time,15.93,16.33))+ease(time,28.733,29.24)*(1-ease(time,35.401,35.673))
      const wrist=(1-lock)*(x+s*(.58+.461*arm+.123*move*Math.sin(step)))+lock*handleX
      const high=(1-lock)*(y-.159+arm*.888+move*.189*s*Math.cos(step))+lock*handleY
      stick(coat,x+s*.301,y+.277,wrist,high,.108,.26)
      part(fill,wrist,high,.153+lock*.138,.31,.313,.301)
    }
    for(let i=0;i<2;i++)part(0xeecc77,x,y-.292+i*.249,.378,.105,.106,.064)
    if(rabbit){
      for(const s of sides){
        const earHeight=Y+.812-nod*.293
        const lean=-s*.223-turn*.151+.157*Math.sin(time*6+s)*move
        part(chalk,X+s*.322,earHeight,.042,.335,1.146,.279,lean)
        part(pink,X+s*.322,earHeight,.122,.178,.962,.154,lean)
      }
    }
    const chin=Y-.223-nod*.277
    part(fill,X,Y,.122,rabbit?1.242:1.518,rabbit?1.19:1.237,1.046)
    for(const s of sides){
      const ax=X+s*.249+.124*turn
      const high=Y+.053-.244*nod
      const blink=Math.abs(Math.sin(time*1.117+direction))>.997
      part(0x321f26,ax,high,.604,.14,blink?.022:.217,.109)
      part(chalk,ax+.015,high+.042,.656,.049,blink?.012:.051,.029)
      part(pink,ax+s*.17,high-.182,.552,.207,.104,.051)
      part(rabbit?0xe7dcb6:0xf2d1a0,X+s*.099+.143*turn,chin,.605,.281,.237,.119)
    }
    part(rabbit?0x9e5e52:shadow,X+.162*turn,chin+.078,.702,.194,.139,.137)
    part(rabbit?0xeab53e:0xd84f46,x+.065*turn,y+.386,.298,1.016,.226,.388,bow*.119)
    // Eyes, ears and cords stay on their physical puppet during the bow.
  }
  function umbrella(x,y,a){
    const co=Math.cos(a),si=Math.sin(a)
    function piece(color,u,b,v,w,h,d,angle=0){
      part(color,x+u*co-b*si,y+u*si+b*co,v,w,h,d,angle+a)
    }
    piece(0x4d3023,0,-.911,.218,.074,2.105,.075)
    for(let j=0;j<7;j++){
      const n=pi*(j/6)
      piece(0x6a462f,-.187+.187*Math.cos(n),-1.929-.179*Math.sin(n),.218,.098,.161,.1,n)
    }
    piece(0xb86724,0,.35,-.546,.123,.36,.12)
    for(let i=-3;i<=3;i++){
      const c=i%2?0xffc33b:0xe79521
      const u=i*.439
      const height=.53-i*i*.037
      piece(c,u,height*.44-.174,-.595,.94,height+.292,1.801-i*i*.093,u*-.21)
      piece(c,u,-.223-i*i*.018,-.212,.57,.327,.726)
    }
    piece(0xffda73,-.489,.229,-.106,.371,.095,.086,.291)
  }
  room.scene.add(mesh)
  room.extra.push(mesh)
  return seconds=>{
    // Quantise only this small puppet theatre. City actors retain their own
    // interpolation and playback follows time rather than frame count.
    if(seconds!==0&&Math.abs(seconds-last)<1/31)return
    last=seconds;at=0
    const t=seconds
    const a=ease(t,4,8.5),leave=ease(t,8,10.4),back=ease(t,22,26.8)
    const peek=ease(t,10,11.3),seek=ease(t,11.8,15.2),catchUp=ease(t,26.4,29.3)
    const wind=ease(t,15.86,17.953),spin=ease(t,17.31,21.7)
    const down=ease(t,26.79,29.34),home=ease(t,30.117,31.904)
    const bow=Math.sin(ease(t,32.167,34.41)*pi)**2
    const end=ease(t,35.443,36)
    const bx=-6.791+7.86*a+5.734*leave-6.055*back+6.07*end
    const hx=-6.8+3.291*peek+2.142*seek+.42*catchUp-5.8*end
    const drop=ease(t,6.943,8.084)
    const tx=-.082+2.676*Math.sin(spin*pi*2.29)*(1-down)*wind+.079*down
    const top=2.154+1.86*wind-.926*down+.264*home
    const angle=-.218+.491*wind+2*pi*spin+.214*(1-down)*Math.sin(t*2.1)*wind-.254*down
    const ux=tx+(bx-.546)*(1-drop)+end*6,uy=top+(1-drop)*1.416+wind*(1-down)*.13*Math.sin(t*2.7)
    handleX=ux+1.663*Math.sin(angle)
    handleY=uy-1.663*Math.cos(angle)
    const moving=(x,y)=>Math.min(1,Math.max(0,4*x*(1-x)+4*y*(1-y)))
    const comeBack=moving(a,leave)+moving(back,end)
    animal(true,bx,7.815*t,comeBack,1-ease(t,7.694,8.21),1-2*back,bow,t)
    animal(false,hx,t*7.011,moving(seek,peek)+moving(catchUp,end),
      ease(t,13.379,15.3)*(1-ease(t,16,17))+down,1,bow,t+.389)
    umbrella(ux,uy,angle)
    for(let i=0;i<7;i++){
      const z=((t*(.204+i*.003)+i*.164)%1)
      part(i%2?honey:0xd86039,-5+10*z,3.376+1.104*Math.sin(z*8+i*2.615),
        -.98,.218,.088,.082,t*2+i)
    }
    const drizzle=ease(t,22.706,24.21)*(1-ease(t,31.72,33.2))
    for(let i=0;i<23;i++){
      const u=((i*.618-t*.111)%1+1)%1
      const v=(t*.98+i*.246)%1
      part(0x9fcee3,(u-.5)*9.916,4.809-v*4.68,-1.11,.032,.299*drizzle+.002,.014,-.161)
    }
    mesh.count=at
    mesh.instanceMatrix.needsUpdate=true
    if(!painted)mesh.instanceColor.needsUpdate=painted=true
  }
}
