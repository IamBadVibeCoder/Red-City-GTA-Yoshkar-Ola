import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {Cast} from '../src/render/people.js'
import {poseClimb} from '../src/parkour.js'
import actors from '../public/actors-v6.json' with {type:'json'}

const cast=new Cast(actors)
function motion(kind,height,ground=0,yaw=.78,approach=.62){
  const u=Math.sin(yaw),v=-Math.cos(yaw),edgeX=614.8,edgeZ=-293.2
  const site=(d,y)=>({x:edgeX+d*u,z:edgeZ+d*v,ground:y,yaw})
  const from=site(-approach,ground),ledge=ground+height
  const to=site(.6,kind==='vault'?ground:ledge)
  const c={kind,phase:0,edgeX,edgeZ,ledge,yaw,from,to}
  const p={...from,role:'Макс',climb:c,hp:100,speed:0,poseSeed:.86}
  const model=cast.create(p),{bones:b,rig}=model.userData
  function pose(t){
    c.phase=t;poseClimb(p,c)
    cast.pose(model,p,t,1/100,2)
    model.updateMatrixWorld()
    assert.equal(model.userData.strike,0)
    assert.equal(model.userData.weapon,0)
  }
  function hand(id){
    const a=new Vector3(0,-.071,-.011).applyMatrix4(b['hand'+id].matrixWorld)
    return {y:a.y-ledge,d:(a.x-edgeX)*u+(a.z-edgeZ)*v}
  }
  return {model,pose,p,b,c,hand,rig}
}

test('При подъёме с машины на крышу обе ладони удерживают край в мировых координатах',()=>{
  for(const [h,base,yaw] of [[1.45,0,0],[2.12,1.56,2.967],[2.56,1.3,-1.685]]){
    const {model,p,pose,hand,b}=motion('climb',h,base,yaw)
    for(let i=30;i<=49;i++){
      pose(i/100)
      for(const id of ['L','R']){
        const {y,d}=hand(id)
        assert.ok(y>.015&&y<.056&&d>.021&&d<.054,[h,i,id,y,d])
      }
    }
    pose(.74)
    const lead=b.footR.getWorldPosition(new Vector3())
    const trailing=b.footL.getWorldPosition(new Vector3())
    assert.ok(lead.y+.04<trailing.y)
    pose(1)
    delete p.climb
    cast.pose(model,p,1.1,1/60,2)
    assert.equal(model.userData.weapon,2)
    cast.dispose(model)
  }
})

test('Упор левой ладонью и боковой перенос ног над оградой с поворотом плеч',()=>{
  const {model,pose,b,hand,c}=motion('vault',1.31,0,1.46)
  for(let i=25;i<=49;i+=2){
    pose(i/100)
    const {d,y}=hand('L')
    assert.ok(y>.016&&y<.062&&d>.01&&d<.062,[i,y,d])
  }
  pose(.5)
  assert.ok(b.torso.rotation.z>.66)
  for(const foot of [b.footL,b.footR]){
    const q=foot.getWorldPosition(new Vector3())
    const side=(q.x-c.edgeX)*Math.cos(c.yaw)+(q.z-c.edgeZ)*Math.sin(c.yaw)
    assert.ok(side>.33&&q.y>c.ledge+.19)
  }
  cast.dispose(model)
})

test('Подошвы, колени и запястья не проваливаются в капот, ограду и край крыши',()=>{
  const v=new Vector3()
  for(const [kind,h] of [['climb',.54],['climb',1.45],['climb',2.52],['vault',.68],['vault',1.22]]){
    const {pose,model,rig,b}=motion(kind,h,0,0)
    const attr=rig.geometry.attributes,tracked=[]
    for(let i=0;i<attr.position.count;i+=9){
      if(/^(foot|shin|thigh|arm|fore|hand)/.test(rig.skeleton.bones[attr.skinIndex.getX(i)].name))tracked.push(i)
    }
    const last={}
    for(let i=0;i<=100;i++){
      pose(i/100)
      for(const id of ['thighR','thighL','shinR','shinL','handL','handR']){
        const q=b[id].quaternion
        if(last[id])assert.ok(last[id].angleTo(q)<.75,[kind,h,i,id])
        last[id]=q.clone()
      }
      if(i%2)continue
      for(const id of tracked){
        rig.applyBoneTransform(id,v.fromBufferAttribute(attr.position,id)).applyMatrix4(rig.matrixWorld)
        const inside=kind==='vault'?Math.abs(v.z+293.2)<.05:v.z< -293.2
        assert.ok(v.y>=(inside?h:0)-.022,[kind,h,i,id,v.y,v.z])
      }
    }
    cast.dispose(model)
  }
})
