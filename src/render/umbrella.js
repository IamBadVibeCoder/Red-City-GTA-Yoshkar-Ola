import {DoubleSide,Euler,Float32BufferAttribute,Mesh,MeshStandardMaterial,Quaternion,Vector3} from 'three'
import {Batch,shade} from './mesh.js'

// Eight city colours, a few with contrasting gores. All parts including
// ribs, the crook and the sliding runner share a single indexed mesh.
const cloth=[
  [0x792035,0x972d46,0xd18d81],[0x22334b,0x263e5f,0x738aab],
  [0x184341,0x265453,0x88af95],[0xb46a1a,0xd09833,0xfedb8e],
  [0x1e2027,0x2d303a,0x596068],[0x50274a,0x813a60,0xe29aa9],
  [0x3e657a,0x81a8ad,0xe8cda3],[0x303240,0x4c494d,0xbc8b6a],
]
const fabric=new MeshStandardMaterial({vertexColors:true,side:DoubleSide,roughness:.41,metalness:.026})
const cache=new Map()
const tau=2*Math.PI

function canopy(colour,lod){
  const key=colour*3+lod
  if(cache.has(key))return cache.get(key)
  const b=new Batch(),[main,second,trim]=cloth[colour]
  const segments=lod===0?4:lod===1?2:1,span=tau/10
  const radii=lod===0?[.012,.186,.388,.614,.802,.934,.96,1]:lod===1?[.01,.44,.77,.94,1]:[.01,.68,1]
  function node(a,f,h=0){
    const sag=Math.sin(a*5)**2
    const r=f*(.607-.018*sag*f*f)
    return [r*Math.cos(a),.911-.204*f**2.12-.024*f*sag+h,r*Math.sin(a)]
  }
  for(let i=0;i<10;i++){
    const base=i%2?main:second
    for(let j=0;j<segments;j++){
      const a=span*(i+j/segments),d=a+span/segments
      for(let k=1;k<radii.length;k++){
        const s=radii[k-1],t=radii[k]
        const c=s===.934||lod===1&&t===1&&colour===6?trim:base
        b.quad(shade(c,1-.063*s),node(a,s),node(d,s),node(d,t),node(a,t))
      }
    }
    if(!lod)for(let k=1;k<radii.length;k++){
      const a=span*i,d=a+.009,s=radii[k-1],t=radii[k]
      b.quad(shade(main,.58),node(a,s,.002),node(d,s,.002),node(d,t,.002),node(a,t,.002))
      b.quad(0x28272d,node(a,s,-.006),node(d+.01,s,-.006),node(d+.01,t,-.006),node(a,t,-.006))
    }
    if(!lod){
      const a=span*i,l=node(a-.012,.61,-.006),r=node(a+.012,.61,-.006)
      const u=.003*Math.sin(a),v=.003*Math.cos(a)
      b.quad(0x434044,[-u,.659,v],[u,.659,-v],l,r)
      b.quad(0x28292b,[0,.656,0],[0,.663,0],l,[l[0],l[1]-.006,l[2]])
    }
  }
  const clothEnd=b.pos.length
  if(lod<2){
    b.cylinder(0x454145,0,.654,0,.017,.024,.016,7)
    b.cylinder(0x2b2626,0,.902,0,.025,.02,.018,8)
    b.cylinder(0x484143,0,.921,0,.009,.038,.007,6)
    b.cylinder(0x302a28,0,-.091,0,.017,.157,.019,7)
    b.cylinder(0xaa8464,0,.06,0,.02,.012,.02,7)
  }
  b.cylinder(0x838182,0,0,0,.009,.913,.009,lod?4:7)
  if(!lod){
    function hook(a,c){
      const r=.043+.014*Math.sin(c)
      return [.014*Math.cos(c),-.09-r*Math.sin(a),.043-r*Math.cos(a)]
    }
    for(let i=0;i<9;i++)for(let j=0;j<6;j++){
      const a=Math.PI*i/9,d=Math.PI*(i+1)/9,u=tau*j/6,v=tau*(j+1)/6
      b.quad(0x352c2a,hook(a,u),hook(a,v),hook(d,v),hook(d,u))
    }
  }
  const g=b.geometry()
  const folded=new Float32Array(b.pos)
  // Rotate cloth down along the shaft. The metal handle and the open
  // canopy share the same centre at the walker's palm throughout.
  for(let i=0;i<clothEnd;i+=3){
    const x=folded[i],z=folded[i+2],f=Math.hypot(x,z)/.607
    folded[i]*=.079
    folded[i+1]=.911-.676*f-.028*(.911-folded[i+1])
    folded[i+2]*=.079
  }
  g.morphAttributes.position=[new Float32BufferAttribute(folded,3)]
  cache.set(key,g)
  return g
}

const hand=new Quaternion(),tilt=new Quaternion(),rotation=new Euler()
const target=new Vector3(),palm=new Vector3(0,-.071,-.011),offset=new Vector3()

export function umbrellaPose(data,n,t,solveLimb){
  const {bones:b,lod,seed}=data
  let prop=data.parasol
  if(!n.umbrella||!data.grip||n.ragdoll||n.hp<=0){
    if(prop)prop.visible=false
    return
  }
  const geometry=canopy(n.shade??0,lod)
  if(!prop){
    prop=data.parasol=new Mesh(geometry,fabric)
    prop.userData.shared=true
    prop.position.copy(palm)
    b.handL.add(prop)
    data.lastLook=null
  }else if(prop.geometry!==geometry)prop.geometry=geometry
  const u=n.umbrella
  // Open the canopy at arm's length before moving it over the head.
  // Otherwise the ends of the ribs sweep through the face mid-stroke.
  const raised=Math.min(1,u/.314)
  const swing=1-raised,away=raised*Math.min(1,(1-u)/.346)
  const sway=Math.sin(t*1.83+seed),breath=Math.sin(t*2.12+seed)
  const y=b.torso.position.y+b.armL.position.y
  hand.setFromEuler(rotation.set(Math.PI*.5-.79*swing,.41,-.19*swing,'YXZ'))
  target.set(-.263-.145*swing-.304*away+.011*sway,
    y-.134-.28*swing+.224*away+.009*breath,-.274+.064*swing-.084*away)
    .sub(offset.copy(palm).applyQuaternion(hand))
  solveLimb(b.torso,b.armL,b.foreL,b.handL,target,hand,-.78,-.51,.323)
  tilt.setFromEuler(rotation.set(.186+.026*breath-.87*swing-.409*away,seed*.875,
    -.189+.028*sway+.49*swing+.64*away,'ZXY'))
  prop.quaternion.copy(hand).invert().multiply(tilt)
  prop.scale.setScalar(Math.min(1,u*5.4))
  prop.morphTargetInfluences[0]=1-Math.max(0,Math.min(1,(u-.27)/.38))
  prop.castShadow=lod<2
  prop.visible=true
}
