import {DoubleSide,Euler,Mesh,MeshStandardMaterial,Quaternion,Vector3} from 'three'
import {Batch,shade} from './mesh.js'

// An empty canvas shopper, a bag filled with groceries, or a paper sack.
// Seam, handles, side pleats and contents share a single draw call.
const variants=[
  null,[0xd3c2a0,0x854d4b,0x723032],[0x437569,0xdee0c0,0x205048],[0xc99661,0x763a28,0x814f2e],
]
const fabric=new MeshStandardMaterial({vertexColors:true,side:DoubleSide,roughness:.89})
const cache=new Map()

function grocery(b,kind,lod){
  const c=kind===2?0xa94435:0x437e80
  // Folded carton, a long loaf and a few leaves.
  if(lod<2){
    b.box(0xebe1bd,.018,-.179,.053,.079,.153,.078)
    b.box(c,.018,-.157,.053,.08,.048,.079)
    b.quad(c,[-.021,-.102,.015],[.057,-.102,.015],[.057,-.082,.054],[-.021,-.082,.054])
    b.quad(0xbcb995,[.057,-.102,.091],[-.021,-.102,.091],[-.021,-.082,.054],[.057,-.082,.054])
    b.box(c,.018,-.079,.054,.078,.008,.004)
  }
  function slice(f,a,r){
    return [-.028+r*Math.cos(a),-.212+f*.245,-.11-f*.073+r*Math.sin(a)]
  }
  const rings=lod>=2?[.029,.026,0]:[.033,.035,.034,.032,.03,.021,0]
  const n=lod?4:8
  for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++){
    const u=(i-1)/(rings.length-1),v=i/(rings.length-1)
    const a=2*Math.PI*j/n,d=2*Math.PI*(j+1)/n
    const crust=j>=n/2?0xca873e:0xae6628
    b.quad(crust,slice(u,d,rings[i-1]),slice(u,a,rings[i-1]),slice(v,a,rings[i]),slice(v,d,rings[i]))
  }
  if(!lod)for(const y of [.23,.435,.64]){
    for(let i=0;i<5;i++){
      const a=i*.483+2.42,d=a+.483,h=y+i*.017
      const r=.0365-(y-.2)*.005
      b.quad(0xe7bd74,slice(h,a,r),slice(h+.017,d,r),slice(h+.064,d,r),slice(h+.047,a,r))
    }
  }
  if(lod<2)for(let j=0;j<7;j++){
    const x=-.04+.054*Math.sin(j),h=-.101-(j%3)*.035,z=.175+.029*Math.cos(j)
    b.quad([0x4f833e,0x88a948,0x336334][j%3],
      [-.046,-.258,.112],[x-.03,-.161,.136],[x,h,z],[x+.026,-.175,.147])
  }
}

function geometry(kind,lod){
  const key=kind*3+lod
  if(cache.has(key))return cache.get(key)
  const b=new Batch(),[body,detail,strap]=variants[kind]
  const filled=kind>1,w=filled?.084:.039,d=.159
  const bottom=filled?-.489:-.452
  const crest=filled?-.198:-.177
  const edge=(x,z,h)=>{
    const f=(h-bottom)/(crest-bottom)
    const fold=kind===3?0:Math.sin(7.46*z+x*2.9)*.004
    const width=w*(.945+.041*f)+fold*f
    return [width*x,h+.006*f*f*(2*z*z-1),z*(.129+.03*f)]
  }
  for(const s of [-1,1]){
    const across=lod===0?8:lod===1?4:2
    const band=lod===2?[bottom,crest]:[bottom,bottom+.047,crest-.017,crest]
    for(let i=1;i<band.length;i++)for(let j=1;j<=across;j++){
      const a=s*(1-2*(j-1)/across),z=s*(1-2*j/across)
      const l=band[i-1],r=band[i]
      const c=i===1&&kind!==3&&lod!==2?detail:i===band.length-1&&lod!==2?strap:body
      b.quad(shade(c,j%3===0?.955:1),edge(s,a,l),edge(s,z,l),edge(s,z,r),edge(s,a,r),undefined,.84)
    }
    const p0=edge(-s,s,bottom),p1=edge(s,s,bottom),h0=edge(-s,s,crest),h1=edge(s,s,crest)
    const mid=[0,crest,s*(d-.032)]
    b.quad(shade(body,.82),p0,p1,h1,mid)
    b.quad(shade(body,.69),p0,mid,h0,h0)
    // Each loop meets the same grip under the fingers.
    for(const dir of [-1,1]){
      const x=s*w*.941,z=dir*.078
      const top=dir*.034
      b.quad(strap,[x,crest,z-.012],[x,crest,z+.012],[s*.008,-.008,top+.011],[s*.008,-.008,top-.011])
      b.quad(shade(strap,.82),[x-.005,crest,z],[x+.005,crest,z],[s*.008+.005,-.008,top],[s*.008-.005,-.008,top])
      if(lod===0){
        const point=edge(s,dir*.5,crest-.012)
        b.box(strap,point[0]+s*.005,crest-.033,z,.004,.058,.021)
        b.box(detail,point[0]+s*.008,crest-.049,z,.002,.006,.02)
      }
    }
    if(!lod){
      // Embroidered angular leaf on the two broad sides.
      const x=s*(w+.006)
      for(const dir of [-1,1]){
        const v=dir*.062
        b.quad(detail,[x,-.35,0],[x,-.332,v*.74],[x,-.281,v],[x,-.306,v*.33])
      }
      b.box(detail,x,-.348,0,.002,.034,.004)
    }
  }
  b.box(strap,0,0,0,.024,.021,.078)
  b.box(shade(body,.41),0,filled?-.226:bottom,.002,w*1.865,.004,filled?.269:.254)
  if(filled)grocery(b,kind,lod)
  const g=b.geometry()
  cache.set(key,g)
  return g
}

const hand=new Quaternion(),tilt=new Quaternion(),rotation=new Euler()
const target=new Vector3(),palm=new Vector3(.016,-.078,-.007),offset=new Vector3()

export function marketBag(data,n,t,solveLimb){
  const {bones:b,lod,phase,seed}=data
  let prop=data.market
  if(!n.shopping||n.hp<=0||n.ragdoll||n.gesture==='down'||n.umbrella||
    n.ride?.progress>0||n.seated||n.scooter||n.bench||n.swimming||n.handsUp||n.weapon||
    n.board?.enter&&Math.hypot(n.board.enter.x-n.x,n.board.enter.z-n.z)<.47){
    if(prop)prop.visible=false
    return
  }
  const g=geometry(n.shopping,lod)
  if(!prop){
    prop=data.market=new Mesh(g,fabric)
    prop.userData.shared=true
    prop.receiveShadow=true
    prop.position.copy(palm)
    b.handL.add(prop)
    data.lastLook=null
  }else if(prop.geometry!==g)prop.geometry=g
  // Dampen the arm swing under load. The bag lags behind the hand and
  // swings outside the left knee even when the owner breaks into a run.
  const pace=Math.min(1,data.speed*.72)
  const hurry=Math.min(1,Math.max(0,(data.speed-1.6)*.527))
  const a=phase*(2*Math.PI),swing=Math.sin(a)*pace
  const heft=n.shopping===1?1:.7
  const roll=Math.sin(t*1.83+seed),breath=Math.sin(t*2.12+seed)
  const y=b.torso.position.y+b.armL.position.y
  hand.setFromEuler(rotation.set(.12+.28*swing*heft,.11,-.14,'YXZ'))
  target.set((n.shopping===1?-.309:-.354)-.039*hurry+.006*roll,y-.598+.021*swing*swing+.057*hurry+.004*breath,
    -.064-.173*swing*heft-.072*hurry).sub(offset.copy(palm).applyQuaternion(hand))
  solveLimb(b.torso,b.armL,b.foreL,b.handL,target,hand,-.31,-.15,.94)
  tilt.setFromEuler(rotation.set(.176*heft*Math.sin(a-.51)*pace-.083*hurry+.032*roll,
    .034*roll+.057*swing,-.045+.029*breath-.027*hurry,'ZXY'))
  prop.quaternion.copy(hand).invert().multiply(tilt)
  prop.castShadow=lod<2
  prop.visible=true
}
