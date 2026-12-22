import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,Vector3} from 'three'
import {Cast} from '../src/render/people.js'
import {visitPassenger,stowConductor} from '../src/vehicles/rail-conductor.js'
import {ticketTalk} from '../src/story/train-ticket.js'

const library=JSON.parse(readFileSync(new URL('../public/actors-v6.json',import.meta.url)))
const clip=ticketTalk.kuyar[0].voice

test('Проводница остаётся в проходе и освобождает скелет вне сцены. Движение челюсти следует голосу',t=>{
  const cast=new Cast(library,true)
  const state={cast,room:new Group()}
  let people=0
  const costs=[]
  for(const quality of [0,1])for(const at of [-3.2,4.8])for(const side of [-1,1]){
    const context={near:true,cast,at,quality,time:0,dt:1/30,train:{speed:19}}
    const r={mode:'passenger',visit:0,listening:false,retiring:false,speaking:false,side}
    visitPassenger(state,context,r)
    assert.equal(state.room.children.length,0)
    for(let i=1;i<=30;i++){
      context.time+=context.dt
      r.visit=i/30
      visitPassenger(state,context,r)
      const {rig,n}=state.conductor
      assert.equal(state.room.children.length,1)
      assert.ok(n.x>.18&&n.x<.256&&n.z>-6.2&&n.z<6.2)
      assert.ok(rig.position.y>1.3&&rig.position.y<1.38)
      const data=rig.userData
      assert.equal(data.skin,'pilotF')
      assert.equal(data.lod,quality?0:1)
      assert.equal(data.grip,false)
    }
    const {rig}=state.conductor
    const position=new Vector3()
    rig.userData.bones.head.getWorldPosition(position)
    assert.ok(position.y>2.6&&position.y<3.19)
    const data=rig.userData
    const body=data.rig.geometry
    costs[quality]=Math.min(body.index.count,body.drawRange.count)/3
    assert.ok(costs[quality]<(quality?36000:3600))
    let released=0
    data.rig.skeleton.computeBoneTexture()
    data.rig.skeleton.boneTexture.addEventListener('dispose',()=>released++)
    r.speaking=true;r.speechClip=clip
    cast.voiceMotion={clip,open:1,stress:.4,stretch:.1,bite:.1,round:.2}
    visitPassenger(state,context,r)
    const spoken=data.bones.jaw.position.y
    cast.voiceMotion.clip='voice-of-the-player'
    visitPassenger(state,context,r)
    assert.ok(data.bones.jaw.position.y-spoken>.008)
    if(quality)r.mode='driver'
    else context.near=false
    visitPassenger(state,context,r)
    stowConductor(state)
    assert.equal(released,1)
    assert.equal(state.room.children.length,0)
    assert.ok(!state.conductor)
    people++
  }
  t.diagnostic('Проверено '+people+' ракурсов, треугольников '+costs.join(' / '))
})

test('Проводница держит билет между большим и указательным пальцами при смене места и качества',t=>{
  const cast=new Cast(library),state={cast,room:new Group()}
  const context={near:true,cast,at:4.8,quality:0,time:0,dt:1/30,train:{speed:7}}
  const r={mode:'passenger',visit:1,card:1,speaking:true,side:1}
  let largestGap=0,poses=0
  for(const at of [-3.2,4.8])for(const side of [-1,1])for(const quality of [0,1]){
    context.at=at
    context.quality=quality
    r.side=side
    for(let i=0;i<8;i++){
      context.time+=.319
      visitPassenger(state,context,r)
      state.room.updateMatrixWorld(true)
      const actor=state.conductor
      const {bones:b,rig}=actor.rig.userData,slip=actor.ticket
      const hand=side>0?b.handR:b.handL
      assert.equal(slip.parent,hand)
      assert.ok(slip.visible&&slip.geometry.index.count<=240)
      const idx=rig.skeleton.bones.indexOf(hand),attr=rig.geometry.attributes
      let min=0,max=0,thumb=Infinity,index=Infinity
      const p=new Vector3(),local=new Vector3()
      for(let k=0;k<attr.position.count;k++){
        if(attr.skinIndex.getX(k)!==idx)continue
        rig.localToWorld(rig.getVertexPosition(k,p))
        hand.worldToLocal(local.copy(p))
        slip.worldToLocal(p)
        // Sample only the printed rectangle. A contact on the infinite
        // plane outside the edge would mean the paper is floating.
        if(p.z<-.067||p.z>.019||p.y<-.170||p.y>.014)continue
        if(local.x*side<-.016&&local.y>-.105){
          thumb=Math.min(thumb,Math.abs(p.x))
          min=Math.min(min,p.x)
        }else{
          index=Math.min(index,Math.abs(p.x))
          max=Math.max(max,p.x)
        }
      }
      largestGap=Math.max(largestGap,thumb,index)
      assert.ok(thumb<.001&&index<.001&&min<-.006&&max>.006)
      const card=slip.localToWorld(p.set(0,-.078,-.027))
      assert.ok(card.y>2.626&&card.y<2.77)
      const elbow=(side>0?b.foreR:b.foreL).getWorldPosition(local)
      assert.ok(elbow.x>-.01&&elbow.x<.45)
      poses++
    }
  }
  const slip=state.conductor.ticket
  let released=0
  for(const asset of [slip.geometry,slip.material])asset.addEventListener('dispose',()=>released++)
  r.card=0
  visitPassenger(state,context,r)
  assert.ok(!slip.visible)
  stowConductor(state)
  stowConductor(state)
  assert.equal(released,2)
  assert.equal(slip.parent,null)
  t.diagnostic(poses+' поз. Наибольшее расстояние до плоскости билета '+(largestGap*1000).toFixed(3)+' мм')
})
