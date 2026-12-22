import {Vector3} from 'three'
import controls from './face-controls.json' with {type:'json'}

const names=['lipL','lipR','chinL','chinR','archL','archR']
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
function ramp(a,b,x){
  const t=clamp((x-a)/(b-a),0,1)
  return t*t*(3-2*t)
}
export function facialControls(library,skin,substitute,pivots,joints){
  const [radius,y,z,arch]=controls.heads[substitute]||controls.heads[skin]||controls.heads.hero
  const p=library.parts[library.skins[skin+'.0'].head].p
  const indices=names.map(n=>joints.indexOf(n))
  for(let i=0;i<2;i++){
    pivots[names[i]]=new Vector3(...p)
    pivots[names[i+2]]=pivots.jaw.clone()
    pivots[names[i+4]]=pivots.brows.clone()
    pivots[names[i+4]].x=(i?1:-1)*arch*.001
  }
  return {radius,y,z,indices,jaw:joints.indexOf('jaw'),brows:joints.indexOf('brows')}
}

// Split both influences, preserving the original head/jaw balance. A smile
// follows an already moving jaw without tearing the strip of lip vertices.
export function facialWeights(c,bones,weights,i,x,y,z,enamel){
  const side=x>0?1:0
  if(bones[i+1]===c.brows){
    bones[i+1]=c.indices[4+side]
    return
  }
  if(Math.abs(y-c.y)>31||z>=c.z+30||weights[i+1]&&bones[i+1]!==c.jaw)return
  if(enamel){
    weights[i+1]=Math.round(weights[i+1]*.72)
    weights[i]=255-weights[i+1]
  }
  const u=Math.abs(x)/c.radius
  const influence=ramp(.14,.94,u)*ramp(2.27,1.08,u)*ramp(31,2,Math.abs(y-c.y))*ramp(c.z+30,c.z+3,z)
  if(influence<.002)return
  bones[i+2]=c.indices[side];bones[i+3]=c.indices[side+2]
  const top=Math.round(weights[i]*influence),lower=Math.round(weights[i+1]*influence)
  weights[i]-=top;weights[i+1]-=lower
  weights[i+2]=top;weights[i+3]=lower
}

const {shapes}=controls
const squint={warm:.17,doubt:.124,resolve:.23,pain:.73,concern:-.036,shock:-.118,rest:0}
function move(side,pair,chin,arch,m,sign,open,round,stretch,bite){
  const [width,lift,depth,inner,level,oneSide]=m
  // Speech draws in the corners on rounded vowels. Lower the corners
  // slightly when the centre opens, even in a neutral expression.
  pair.position.set(side*(width*.001-.0053*round+.00072*open+.00355*stretch),
    .001*(lift+side*sign*oneSide*.32)-.00317*open,
    depth*.001-.00334*round+.00128*stretch)
  chin.position.copy(pair.position)
  chin.position.y+=.00164*bite
  chin.position.z+=.00228*bite
  const arc=Math.max(.032,Math.abs(arch.position.x))
  arch.rotation.z=-side*Math.atan(inner*.001/arc)
  arch.position.y=.001*(level+side*sign*oneSide*.5)
}
export function react(data,n,delivery,dt,hit,conflict,open,speech,talking,blink){
  const b=data.bones
  const voice=n.speaking
  const listening=delivery&&(n.inConversation||n.role)&&!voice
  const alarm=n.distress||n.gesture==='flee'||n.handsUp>.3
  const mood=n.portrait?'rest':hit>.03?'pain':alarm?'shock':conflict?'resolve':
    n.expression||(voice?delivery?.speaker:listening?delivery.listener:null)||
    (n.chat||talking&&!voice||n.gesture==='wave'||n.snapshot?'warm':'rest')
  const target=shapes[mood]||shapes.rest
  const strength=listening&&!alarm&&!conflict&&!hit?.59:1
  const force=data.mood??=new Float32Array(6)
  const rate=n.portrait||!dt?1:1-Math.exp(-dt*(alarm||hit?19:mood==='rest'?5:10))
  for(let j=0;j<6;j++)force[j]+=(target[j]*strength-force[j])*rate
  const lid=data.squint=(data.squint||0)+((squint[mood]||0)*strength-(data.squint||0))*rate
  b.lid.scale.y*=1-lid
  // Keep the eye muscles still while blinking. Avoid raising either side
  // so far that the inner brow leaves the eye socket in a close shot.
  const bias=data.seed%1>.5?1:-1
  const round=speech?.round||0,stretch=speech?.stretch||0,bite=speech?.bite||0
  move(-1,b.lipL,b.chinL,b.archL,force,bias,open,round,stretch,bite)
  move(1,b.lipR,b.chinR,b.archR,force,bias,open,round,stretch,bite)
  b.brows.position.y-=.00046*blink
}
