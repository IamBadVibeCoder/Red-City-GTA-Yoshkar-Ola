import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Cast} from '../src/render/people.js'
import {deliveryMood} from '../src/story/mood.js'
import controls from '../src/render/face-controls.json' with {type:'json'}
import library from '../public/actors-v6.json' with {type:'json'}
import {driverBeats} from '../src/story/driver.js'
const field={x:0,z:0,yaw:0,speed:0,hp:100,seatLOD:0}
const beat=id=>driverBeats.find(d=>d.id===id)
test('The twenty Blender heads have independent corner controls, normalized jaw weights and six directed poses',()=>{
  const cast=new Cast(library)
  assert.deepEqual(Object.keys(controls.heads),Object.keys(library.facePivots))
  const model=cast.create(field)
  const joints=model.userData.rig.skeleton.bones.map(b=>b.name)
  cast.dispose(model)
  for(const name in controls.heads){
    const {g,pivots}=cast.model(name,-1,0)
    const {skinIndex:i,skinWeight:w}=g.attributes
    const base=Object.keys(pivots)
    assert.ok(pivots.archR.x>0&&pivots.archL.x<0)
    const seen={lipL:0,lipR:0,chinL:0,chinR:0,archL:0,archR:0}
    assert.equal(joints.length,base.length)
    for(let n=0;n<i.count;n++){
      if(w.getZ(n)||w.getW(n)){
        assert.ok(Math.abs(w.getZ(n)+w.getX(n)+w.getY(n)+w.getW(n)-1)<1e-6)
      }
      for(let j=1;j<=3;j++){
        const key=joints[i.array[4*n+j]]
        if(key in seen&&w.array[4*n+j])seen[key]++
      }
    }
    for(const k in seen)assert.ok(seen[k]>16,name+' '+k+' '+seen[k])
  }
})
test('In the cab the passenger reacts without sounding the driver’s syllables and settles between phrases',()=>{
  const cast=new Cast(library)
  const n={...field,appearance:'Соня',inConversation:true,seated:.45,speaking:false}
  const group=cast.create(n),{bones:b,leg}=group.userData
  const scene=beat('d03-l2')
  cast.delivery=deliveryMood(scene)
  cast.voiceMotion={clip:scene.voice,stress:.87,round:.5,open:.96}
  cast.pose(group,n,1,1/30)
  assert.equal(b.jaw.position.y,leg.jaw)
  const first=b.lipL.position.y
  for(let i=1;i<=16;i++)cast.pose(group,n,1+i/30,1/30)
  assert.ok(b.lipL.position.y<first&&first<0)
  assert.ok(b.archL.rotation.z>0&&b.archR.rotation.z<0)
  n.speaking=true
  n.speechClip=beat('d03-l3').voice
  cast.voiceMotion.clip=n.speechClip
  cast.delivery=deliveryMood(beat('d03-l3'))
  for(let i=1;i<=20;i++)cast.pose(group,n,2+i/30,1/30)
  assert.ok(leg.jaw-b.jaw.position.y>.008)
  assert.ok(b.lipL.position.y>-.0002&&b.lipR.position.y>-.0002)
  n.speaking=false;n.inConversation=false
  cast.delivery=null
  cast.pose(group,n,3,1/60)
  assert.equal(b.jaw.position.y,leg.jaw)
  for(let i=1;i<=50;i++)cast.pose(group,n,3+i/30,1/30)
  assert.ok(Math.abs(b.lipL.position.y)<.00001)
  cast.dispose(group)
})
test('Mouth and brow motion keeps the same mesh at every fixed detail level and follows the audio clock',()=>{
  const cast=new Cast(library)
  for(const fps of [15,30,60])for(const key of [{role:'Даня'},{appearance:'Соня'},{variant:31},{variant:17,attendant:{}}]){
    const n={...field,...key,seated:.47,speaking:true,speechClip:'a'}
    const group=cast.create(n),{bones:b,rig}=group.userData
    for(const level of [0,1]){
      n.seatLOD=level
      cast.pose(group,n,.1,1/fps)
      const geometry=rig.geometry
      for(const mood of Object.keys(controls.shapes)){
        n.expression=mood
        cast.voiceMotion={clip:'a',open:.86,round:.61,stress:.74}
        for(let i=0;i<fps;i++)cast.pose(group,n,i/fps,1/fps)
        assert.equal(geometry,rig.geometry)
        assert.ok(Math.abs(b.lipL.position.y)<.009)
        assert.ok(Math.abs(b.archR.rotation.z)<.126)
        assert.ok(b.lid.scale.y>0&&b.lid.scale.y<1.17)
        assert.ok(Math.abs(b.chinL.position.y-b.lipL.position.y)<1e-6)
      }
    }
    cast.dispose(group)
  }
})
