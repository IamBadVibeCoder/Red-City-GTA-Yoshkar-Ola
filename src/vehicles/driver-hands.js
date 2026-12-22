import * as T from 'three'
import {Batch,shade} from '../render/mesh.js'
import {clamp} from '../life/math.js'

const axis=new T.Vector3(0,1,0),look=new T.Vector3(0,0,1)
const leather=0x49332b,hide=0x382823,rubber=0x201c1a,joint=0x302723
const pi=Math.PI
// A tapered sweep forms each curved finger, including the knuckle and
// the last joint wrapped around the back of the steering-wheel rim.
function tube(b,c,points,n=8){
  let ring,reference
  for(let j=0;j<points.length;j++){
    const [x,y,z,w,h=w]=points[j],u=new T.Vector3(x,y,z)
    const a=points[Math.max(0,j-1)],d=points[Math.min(points.length-1,j+1)]
    const t=new T.Vector3(d[0]-a[0],d[1]-a[1],d[2]-a[2]).normalize()
    reference??=Math.abs(look.dot(t))>.89?axis:look
    const l=new T.Vector3().crossVectors(t,reference).normalize()
    const f=new T.Vector3().crossVectors(l,t).normalize()
    reference=f
    const row=[]
    for(let i=0;i<n;i++){
      const a=i*2*pi/n
      row.push(u.clone().addScaledVector(l,Math.cos(a)*w).addScaledVector(f,Math.sin(a)*h).toArray())
    }
    if(ring)for(let i=0;i<n;i++){
      const k=(i+1)%n
      b.quad(c,ring[i],ring[k],row[k],row[i],undefined,.92)
    }
    ring=row
  }
}

function rounded(batch,mat){
  const g=batch.geometry()
  const p=g.attributes.position,n=g.attributes.normal
  const normals=new Map(),vertices=[]
  const v=new T.Vector3()
  for(let i=0;i<p.count;i++){
    const k=Math.round(p.getX(i)*1e5)+','+Math.round(p.getY(i)*1e5)+','+Math.round(p.getZ(i)*1e5)
    let avg=normals.get(k)
    if(!avg){avg=new T.Vector3();normals.set(k,avg)}
    avg.add(v.fromBufferAttribute(n,i))
    vertices.push(avg)
  }
  for(const a of normals.values())a.normalize()
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(n,i).lerp(vertices[i],.82).normalize()
    n.setXYZ(i,v.x,v.y,v.z)
  }
  return new T.Mesh(g,mat)
}

function glove(s,mat){
  const b=new Batch()
  const at=(x,y,z,r,h=r)=>[s*x,y,z,r,h]
  tube(b,hide,[
    at(.205,-.085,.103,.034,.029),at(.203,-.062,.083,.037,.029),
    at(.194,-.04,.061,.038,.027),at(.187,-.019,.044,.043,.027),
    at(.186,.01,.036,.044,.024),at(.186,.031,.029,.035,.02),
    at(.185,.043,.026,.016,.012),at(.184,.046,.023,0),
  ],12)
  for(let i=0;i<4;i++){
    const y=.035-.022*i
    const x=.179-(i===0?.004:i===3?.002:0)
    const size=[.0108,.0118,.0115,.0096][i]
    tube(b,i%2?hide:0x402c25,[
      at(x+.007,y-.005,.033,size),
      at(x+.021,y,.025,size*1.12),
      at(x+.029,y+.002,.009,size),
      at(x+.027,y+.001,-.012,size*.93),
      at(x+.014,y-.001,-.025,size*.91),
      at(x-.002,y-.003,-.026,size*.82),
      at(x-.013,y-.006,-.018,size*.74),
      at(x-.017,y-.006,-.012,0),
    ],7)
  }
  tube(b,leather,[
    at(.178,-.039,.051,.022),at(.159,-.024,.04,.019),
    at(.148,-.007,.03,.016),at(.146,.016,.021,.014),
    at(.147,.027,.012,.013),at(.149,.031,.003,.011),
    at(.15,.03,-.004,.003),
  ],10)
  // Narrow piping on the back of the glove and dark ribbed cuff.
  for(let i=0;i<3;i++){
    const x=.173+.014*i
    tube(b,0x684d3c,[at(x+.017,-.048,.091,.0018),at(x+.006,-.024,.078,.0017),
      at(x,.001,.063,.0016),at(x,.021,.051,.0012)],5)
  }
  tube(b,rubber,[at(.202,-.054,.073,.04,.033),at(.205,-.071,.093,.041,.035),
    at(.208,-.085,.114,.044,.036)],11)
  const hand=rounded(b,mat)
  const wrist=new T.Vector3(s*.207,-.078,.101)
  return {hand,wrist}
}

// Jacket sleeve is built on a unit axis from the elbow towards
// the wrist. Its length is then solved from the wheel's live hand pose.
function sleeve(s,mat){
  const b=new Batch(),ribs=[
    [0,.086,0x3c3029],[.14,.083,0x4e3f36],[.225,.074,0x342c28],
    [.316,.078,0x514236],[.45,.071,0x594738],[.48,.065,0x3f332d],
    [.518,.072,0x665144],[.72,.064,0x554539],[.805,.055,0x3e322b],
    [.849,.061,0x55463c],[.895,.057,0x675044],[.905,.056,joint],
    [.958,.055,0x56493d],[.987,.051,0x4f4139],[1,.041,rubber],
  ]
  const at=(j,i)=>{
    const [d,r]=ribs[j],a=pi*i/7
    const fold=d>.9?0:.013*Math.sin(a*3+j*.57)
    return [Math.sin(a)*r,d+fold,Math.cos(a)*r*.926]
  }
  for(let j=1;j<ribs.length;j++)for(let i=0;i<14;i++){
    b.quad(shade(ribs[j][2],i===3?.8:1),at(j-1,i),at(j-1,i+1),at(j,i+1),at(j,i),undefined,.87)
  }
  const mesh=rounded(b,mat)
  const elbow=new T.Vector3((s===1?.248:.152)*s,-.443,.197)
  mesh.position.copy(elbow)
  return {mesh,elbow}
}
export function armature(base,mat){
  const hands=[]
  const temp=new T.Vector3()
  for(const s of [-1,1]){
    const {hand,wrist}=glove(s,mat)
    const {mesh,elbow}=sleeve(s,mat)
    base.add(hand,mesh)
    hands.push({hand,wrist,mesh,elbow,s})
  }
  let upper
  function follow({hand,mesh,wrist}){
    temp.copy(wrist).applyQuaternion(hand.quaternion).add(hand.position).sub(mesh.position)
    mesh.scale.y=temp.length()
    mesh.quaternion.setFromUnitVectors(axis,temp.normalize())
  }
  function pose(angle){
    if(upper)upper.visible=false
    // Feed the wheel through the lower hand at full lock. The wrists
    // keep their side of the wheel and the forearms never cross.
    const delta=clamp(angle,-.729,.729)
    for(const pair of hands){
      const {hand,s}=pair
      hand.position.set(0,0,0)
      pair.mesh.position.copy(pair.elbow)
      hand.rotation.set(0,0,delta+s*(.247+s*.017))
      follow(pair)
    }
  }
  const grip=new T.Vector3(-.174,.038,.014),a=new T.Vector3(),b=new T.Vector3()
  const tilt=new T.Quaternion().setFromEuler(new T.Euler(.34,.11,1.12))
  // Retain the right glove on the rim while the left clears the
  // steering column and approaches the open side window.
  pose.glove=hands[0].hand
  pose.sleeve=hands[0].mesh
  pose.present=(contact,amount,out)=>{
    const pair=hands[0],{hand}=pair
    a.copy(grip).applyQuaternion(hand.quaternion)
    b.copy(contact)
    base.worldToLocal(b)
    a.lerp(b,amount)
    const lift=Math.sin(pi*amount)
    a.y+=.163*lift
    a.z+=.118*lift
    const extend=Math.min(1,amount*1.74)
    const k=extend*extend*(3-2*extend)
    pair.mesh.position.copy(pair.elbow)
    pair.mesh.position.x+=.091*k
    pair.mesh.position.y+=.508*k
    pair.mesh.position.z+=.122*k
    // Once the elbow lifts into view, continue the sleeve towards the
    // shoulder behind the camera. Hide the extra piece on ordinary runs.
    if(!upper){
      upper=new T.Mesh(pair.mesh.geometry.clone(),mat)
      base.add(upper)
    }
    upper.visible=k>.015
    if(upper.visible){
      upper.position.copy(pair.mesh.position)
      temp.set(-.121,-.197,.678).sub(upper.position)
      upper.scale.set(1.087,temp.length(),1.087)
      upper.quaternion.setFromUnitVectors(axis,temp.normalize())
      upper.position.addScaledVector(temp,-.034)
    }
    hand.quaternion.slerp(tilt,amount)
    hand.position.copy(a).sub(b.copy(grip).applyQuaternion(hand.quaternion))
    follow(pair)
    return base.localToWorld(out.copy(a))
  }
  return pose
}
