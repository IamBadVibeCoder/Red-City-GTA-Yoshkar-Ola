import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Group, PerspectiveCamera, Vector3 } from 'three'
import { Cast, phoneProp, dropGeometry } from '../src/render/people.js'
import { eyeLens, localBody } from '../src/render/eyes.js'
import { fall, simulate } from '../src/ragdoll.js'

const library = JSON.parse(readFileSync(new URL('../public/actors-v6.json', import.meta.url)))
const hero = { x: 0, z: 0, yaw: 0, role: 'Даня', hp: 100, speed: 0 }

test('The three meshes of every actor share the same rest pose and bounded skin weights', t => {
  const cast = new Cast(library)
  const skins = Object.keys(library.facePivots)
  assert.ok(skins.length >= 7)
  const costs = [[],[],[]]
  for(const name of skins) {
    const near = cast.model(name,-1,0)
    for(let i=0;i<3;i++) {
      const {g,pivots} = cast.model(name,-1,i)
      assert.deepEqual(pivots,near.pivots)
      const a = g.attributes
      const count = a.position.count
      assert.equal(a.color.count,count)
      assert.equal(a.skinIndex.count,count)
      assert.equal(a.skinWeight.count,count)
      for (const attr of Object.values(a)) assert.ok(attr.array.every(Number.isFinite))
      for(let j=0;j<count;j++){
        const sum = a.skinWeight.getX(j)+a.skinWeight.getY(j)+a.skinWeight.getZ(j)+a.skinWeight.getW(j)
        assert.ok(Math.abs(1-sum)<.00001)
      }
      assert.ok(g.index.array.every(v=>v<count))
      assert.ok(a.skinIndex.array.every(v=>v<Object.keys(pivots).length))
      costs[i].push(g.index.count / 3)
      assert.ok(g.index.count / 3 < [36000,3600,1500][i], name+'.'+i)
    }
  }
  for(const set of costs) t.diagnostic(Math.min(...set)+'–'+Math.max(...set)+' треугольников')
})

test('Background pedestrians switch detail with hysteresis while retaining their skeleton and props', () => {
  const cast = new Cast(library)
  const player = cast.create(hero)
  const n = {x:23,z:0,yaw:1,variant:1,weapon:1}
  const group = cast.create(n), b=group.userData.bones
  const scene=new Group()
  scene.add(group)
  for(const [x,level] of [[23,2],[16,2],[14,1],[9,1],[4,0],[5.4,0],[6.4,1],[16.4,1],[17.4,2]]){
    n.x=x
    cast.pose(group,n,1,1/60)
    assert.equal(group.userData.lod,level)
    assert.equal(group.userData.bones,b)
    assert.equal(group.userData.item.parent,b.handR)
    assert.equal(group.userData.rig.geometry,cast.model('coat',1,level,'gun').g)
  }
  n.weapon=0
  cast.pose(group,n,1,1/60)
  assert.equal(group.userData.item.parent,null)
  cast.dispose(group)
  assert.equal(scene.children.length,0)
  cast.dispose(player)
})

test('Gait across walking, running and sprint cycles keeps feet above the road and arms finite',()=>{
  const cast=new Cast(library),n={...hero}
  const group=cast.create(n),bones=group.userData.bones
  group.userData.seed=.6
  const v=new Vector3()
  for(const speed of [0,.5,1.3,1.6,3.85,6.25]){
    n.speed=speed
    let raised=0,steps=0
    for(let frame=0;frame<144;frame++){
      cast.pose(group,n,frame/60,1/60)
      group.updateMatrixWorld()
      const h=['footL','footR'].map(name=>Math.min(...[-.176,.062].map(z=>
        v.set(0,-.106,z).applyMatrix4(bones[name].matrixWorld).y)))
      assert.ok(Math.min(...h)>-.014, 'Foot through ground at '+speed)
      if(speed<2)assert.ok(Math.min(...h)<.055)
      if(Math.min(...h)<.037)steps++
      raised=Math.max(raised,...h)
      for(const name of ['head','handR','handL']) assert.ok(bones[name].matrixWorld.elements.every(Number.isFinite))
    }
    assert.ok(steps>24)
    if(speed>=1.3)assert.ok(raised>.076)
    if(speed>4)assert.ok(raised>.198)
  }
  cast.dispose(group)
})

test('Blinking, speech, the companion glance and the phone pose work independently',()=>{
  const cast=new Cast(library),n={...hero}
  const group=cast.create(n),b=group.userData.bones
  group.userData.seed=0
  cast.pose(group,n,.062,0)
  assert.ok(b.lid.scale.y<.1)
  const old=b.jaw.position.y
  cast.pose(group,n,1.04,0)
  assert.equal(b.lid.scale.y,1)
  const forward=b.head.rotation.y
  cast.pose(group,n,1.04,0,phoneProp)
  const yaw=b.head.rotation.y
  assert.ok(yaw<forward&&b.head.rotation.x<-.14)
  n.speaking=true
  n.glance=.43
  cast.pose(group,n,1.04,0,phoneProp)
  assert.ok(b.jaw.position.y<old)
  assert.ok(Math.abs(b.head.rotation.y-yaw+.43)<1e-8)
  assert.equal(group.userData.item.parent,b.handR)
  n.hp=0
  cast.pose(group,n,2,.35)
  assert.equal(group.userData.rig.rotation.x,-Math.PI/2)
  assert.equal(group.userData.item.parent,null)
  cast.dispose(group)
})

test('A handset swaps in a bent grip and remains aligned with the fingers in each detail tier',()=>{
  const cast=new Cast(library),n={...hero}
  const group=cast.create(n), {bones:b,rig}=group.userData
  const rest=rig.geometry
  const v=new Vector3()
  for(const name of Object.keys(library.facePivots))for(const lod of [0,1,2]){
    const phone=cast.model(name,-1,lod,'phone'), plain=cast.model(name,-1,lod)
    assert.deepEqual(phone.pivots,plain.pivots)
    assert.notEqual(phone.g.attributes.position.count,plain.g.attributes.position.count)
    const item=lod?cast.distantPhone:cast.props[phoneProp]
    assert.ok((item.index.count+phone.g.index.count)/3<[36000,3600,1500][lod])
  }
  for(const gesture of ['call','idle']){
    n.gesture=gesture
    cast.pose(group,n,.8,.016,phoneProp)
    group.updateMatrixWorld()
    const item=group.userData.item
    assert.notEqual(rig.geometry,rest)
    assert.equal(item.parent,b.handR)
    const pos=item.getWorldPosition(new Vector3())
    const head=b.head.getWorldPosition(new Vector3())
    if(gesture==='call'){
      assert.ok(pos.distanceTo(head)<.174)
    }else{
      const look=v.set(0,0,1).transformDirection(item.matrixWorld)
      assert.ok(look.dot(head.clone().add(new Vector3(0,.1,-.09)).sub(pos).normalize())>.89)
    }
    const a=rig.geometry.attributes
    const fingerBands=new Set()
    const joint=rig.skeleton.bones.indexOf(b.handR)
    for(let i=0;i<a.position.count;i++){
      if(a.skinIndex.getX(i)!==joint)continue
      v.fromBufferAttribute(a.position,i)
      rig.applyBoneTransform(i,v)
      v.applyMatrix4(rig.matrixWorld)
      item.worldToLocal(v)
      if(Math.abs(v.x)>.027||v.z>-.005||v.z<-.023)continue
      for(const h of [-.051,-.032,-.012,.013]){
        if(Math.abs(v.y-h)<.007)fingerBands.add(h)
      }
    }
    assert.equal(fingerBands.size,4)
  }
  cast.pose(group,n,.88,.016)
  assert.equal(rig.geometry,rest)
  cast.dispose(group)
})

test('Physics joints drive the visible rig and release cleanly through the get-up', t=>{
  const cast=new Cast(library)
  const world={blocked(){return false}},life={time:0,cars:[]}
  const p=new Vector3(),last=new Vector3()
  let trials=0,lowest=0
  for(const role of ['Даня','Лида','Грач','Соня'])for(const angle of [0,1.2,Math.PI,-1.47]){
    const n={...hero,role,x:2,z:5,yaw:.33}
    const group=cast.create(n),{rig,bones:b}=group.userData
    group.userData.seed=.74
    cast.pose(group,n,1,1/60)
    fall(n,Math.sin(angle),Math.cos(angle),10,'car')
    let down=false,braced=false
    for(let i=1;i<=128;i++){
      life.time=i/60
      simulate(n,1/60,world,life)
      cast.pose(group,n,1+life.time,1/60)
      group.updateMatrixWorld()
      for(const bone of rig.skeleton.bones){
        assert.ok(bone.matrixWorld.elements.every(Number.isFinite))
        assert.ok(Math.abs(bone.quaternion.length()-1)<1e-5)
      }
      if(n.ragdoll?.weight===1){
        const hip=b.torso.getWorldPosition(p)
        assert.ok(hip.distanceTo(n.ragdoll.points.pelvis)<.115)
        if(hip.y<.34)down=true
      }
      if(n.ragdoll?.recovering&&n.ragdoll.u>.49&&n.ragdoll.u<.7){
        assert.ok(b.shinL.quaternion.angleTo(b.shinR.quaternion)>.001)
        braced=true
      }
      for(const foot of [b.footL,b.footR]){
        for(const z of [-.17,.064]){
          lowest=Math.min(lowest,p.set(0,-.106,z).applyMatrix4(foot.matrixWorld).y)
        }
      }
      const current=b.head.getWorldPosition(p)
      if(i>1)assert.ok(last.distanceTo(current)<.25)
      last.copy(current)
    }
    assert.ok(down&&braced)
    assert.equal(n.ragdoll,null)
    assert.equal(b.torso.position.z,0)
    // An idle stance has a slight toe-out. Compare with the actor's
    // uninjured pose at the same time and heading after the solver releases.
    const reference=cast.create(n)
    reference.userData.seed=group.userData.seed
    reference.userData.phase=group.userData.phase
    cast.pose(reference,n,1+life.time,0)
    for(const name of ['thighL','thighR','shinL','shinR','footL','footR']){
      const rest=reference.userData.bones[name]
      assert.ok(b[name].quaternion.angleTo(rest.quaternion)<.003,'Residual twist in '+name)
    }
    for(const foot of [b.footL,b.footR]){
      const sole=p.set(0,-.106,-.031).applyMatrix4(foot.matrixWorld)
      assert.ok(sole.y>-.005&&sole.y<.03)
    }
    cast.dispose(reference)
    cast.dispose(group)
    trials++
  }
  assert.ok(lowest>-.045)
  t.diagnostic('Вставаний '+trials+', нижняя точка подошв '+lowest.toFixed(3)+' м')
})

test('Guard, alternating punches, hook, dodge and kick have distinct contact positions',()=>{
  const cast=new Cast(library),n={...hero}
  const group=cast.create(n),{bones:b}=group.userData
  group.userData.seed=.6
  function pose(changes={}){
    cast.pose(group,{...n,...changes},1,1/60)
    return Object.fromEntries(['head','handR','handL','footL','footR'].map(name=>
      [name,b[name].getWorldPosition(new Vector3())]))
  }
  const stand=pose(),guard=pose({blocking:true})
  for(const name of ['handL','handR'])assert.ok(guard[name].y>stand[name].y+.42)
  for(const [strike,duration] of Object.entries({jab:.29,cross:.34,hook:.41,kick:.51})){
    const atContact=pose({strike,punch:duration*.57})
    if(strike==='kick'){
      assert.ok(atContact.footR.y>.9&&atContact.footR.z<-.72)
      assert.ok(atContact.footL.y<.15)
    }else{
      const k=strike==='cross'?'handR':'handL'
      assert.ok(atContact[k].z<-.5)
      assert.ok(atContact[k].y>1.3)
      if(strike==='hook')assert.ok(atContact.handL.x>.06)
    }
    const start=pose({strike,punch:duration})
    assert.ok(atContact.handR.distanceTo(start.handR)+atContact.handL.distanceTo(start.handL)+atContact.footR.distanceTo(start.footR)>.15)
  }
  const left=pose({dodge:.5,dodgeSide:-1})
  const right=pose({dodge:.5,dodgeSide:1})
  assert.ok(right.head.x-left.head.x>.26)
  const low=pose({crouch:1})
  assert.ok(low.head.y<stand.head.y-.26)
  assert.ok(low.footR.y<.155&&low.footL.y<.155)
  const impact=pose({hitReaction:.23})
  assert.ok(impact.head.z>stand.head.z+.09)
  assert.ok(b.lid.scale.y<.1)
  cast.dispose(group)
})

test('All six firearms track aim, muzzle, recoil and the moving reload hand',()=>{
  const cast=new Cast(library),n={...hero,focus:true}
  const group=cast.create(n),data=group.userData,v=new Vector3()
  data.seed=.61
  assert.equal(cast.muzzle(group),null)
  for(const id of [1,2,3,6,7,8]){
    for(let i=0;i<36;i++)cast.pose(group,n,1,1/60,id)
    assert.equal(data.item.parent,data.bones.handR)
    assert.equal(data.clip.parent,data.item)
    assert.equal(cast.muzzle(group,v),v)
    const aimed=v.clone()
    assert.ok(aimed.z<-.75&&aimed.y>1.45&&aimed.y<1.7)
    const hold=data.bones.handL.getWorldPosition(new Vector3())
    cast.pose(group,{...n,trigger:.134},1,1/60,id)
    const shot=cast.muzzle(group)
    assert.ok(shot.y>aimed.y+.045&&shot.z>aimed.z)
    cast.pose(group,{...n,aimPitch:.24},1,1/60,id)
    assert.ok(cast.muzzle(group).y<aimed.y-.11)
    let moved=0,slide=0
    for(let i=0;i<=40;i++){
      cast.pose(group,{...n,reloading:true,loadProgress:i/40},1,1/60,id)
      moved=Math.max(moved,data.bones.handL.getWorldPosition(v).distanceTo(hold))
      slide=Math.max(slide,-data.clip.position.y)
      assert.ok(cast.muzzle(group).toArray().every(Number.isFinite))
    }
    assert.ok(moved>.18&&slide>.045)
    const drawCount=[data.item,data.clip,data.rig].reduce((sum,m)=>sum+m.geometry.index.count/3,0)
    assert.ok(drawCount<36000)
  }
  cast.pose(group,n,1,.03,phoneProp)
  assert.equal(cast.muzzle(group),null)
  cast.dispose(group)
})

test('Dropped equipment shares centred coloured meshes, and leaves each hand model untouched',()=>{
  const cast=new Cast(library)
  const size=new Vector3()
  for(const id of [0,phoneProp,-1,1.5,NaN])assert.equal(dropGeometry(id),null)
  for(let id=1;id<=9;id++){
    const g=dropGeometry(id)
    assert.equal(g,dropGeometry(id))
    assert.notEqual(g,cast.props[id])
    assert.ok(g.boundingBox.getCenter(size).length()<1e-6)
    g.boundingBox.getSize(size)
    assert.ok(size.z>size.y&&size.z>size.x&&size.x<.1)
    assert.ok(g.index.count>cast.distantWeapons[id].index.count)
    assert.ok(g.index.count/3<1800)
    for(const key of ['position','normal','color']){
      const a=g.getAttribute(key)
      assert.equal(a.count,g.attributes.position.count)
      assert.ok(a.array.every(Number.isFinite))
    }
  }
})

test('The knife and bat reach on contact and never turn into the handset or a firearm',()=>{
  const cast=new Cast(library),n={...hero,poseSeed:.61}
  const actor=cast.create(n),data=actor.userData
  for(const [id,duration,tip,reach] of [[4,.34,.253,1.05],[5,.6,.707,1.5]]){
    function at(t){
      cast.pose(actor,{...n,weapon:id,strike:'cross',swingDuration:duration,punch:duration*(1-t)},1,1/60)
      assert.equal(data.item.parent,data.bones.handR)
      assert.equal(data.item.geometry,cast.props[id])
      assert.equal(data.clip,null)
      assert.equal(cast.muzzle(actor),null)
      return data.item.localToWorld(new Vector3(0,tip,0))
    }
    const wind=at(.14),hit=at(.43),after=at(.61)
    assert.ok(wind.y>hit.y+.15&&wind.z>hit.z+.58)
    assert.ok(Math.abs(hit.x)<.08&&Math.abs(hit.z+reach)<.08&&hit.y>1.24&&hit.y<1.48)
    if(id===5)assert.ok(after.x<-.33)
    cast.pose(actor,{...n,gesture:'call'},1,1/60)
    assert.equal(data.weapon,phoneProp)
    assert.equal(data.item.geometry,cast.props[phoneProp])
  }
  cast.dispose(actor)
})

test('A grenade leaves the palm on release and returns for the next throw',()=>{
  const cast=new Cast(library),n={...hero,weapon:9},actor=cast.create(n)
  const data=actor.userData
  cast.pose(actor,n,1,1/60)
  const rest=data.item.getWorldPosition(new Vector3())
  for(const trigger of [.35,.26,.12]){
    cast.pose(actor,{...n,trigger},1,1/60)
    assert.equal(data.item.visible,false)
    assert.equal(cast.muzzle(actor),null)
    if(trigger===.26)assert.ok(data.item.getWorldPosition(new Vector3()).z<rest.z-.24)
  }
  for(const loadProgress of [.39,.73]){
    cast.pose(actor,{...n,reloading:true,loadProgress},1,1/60)
    assert.equal(data.item.visible,loadProgress>.55)
  }
  cast.pose(actor,{...n,hp:0},1,1/60)
  assert.equal(data.item.parent,null)
  cast.dispose(actor)
})

test('The first-person scope keeps a clear view, shadow and muzzle as the camera tilts',()=>{
  const cast=new Cast(library,true),n={...hero,eyes:true,focus:true}
  const actor=cast.create(n),data=actor.userData
  const camera=new PerspectiveCamera(65,1.78,.04,600)
  for(const pitch of [0,.5,-.5]){
    for(const [weapon,aiming,fov] of [[8,true,19],[8,false,68],[7,true,53.6]]){
      eyeLens({},{player:n,weapon,aiming,cameraYaw:0,pitch,t:1},camera,1)
      assert.equal(camera.fov,fov)
      cast.pose(actor,{...n,aimPitch:pitch},1,.12,weapon)
      const scoped=weapon===8&&aiming
      localBody(data,true,scoped)
      assert.equal(data.item.visible,!scoped)
      assert.equal(data.rig.geometry.drawRange.count===0,scoped)
      assert.ok(data.rig.geometry.userData.depthRange.count>0)
      assert.ok(cast.muzzle(actor).toArray().every(Number.isFinite))
    }
  }
  cast.dispose(actor)
})

test('Pedestrians keep eight silhouettes, three outfits each and separate response uniforms', t=>{
  const cast=new Cast(library),player=cast.create(hero)
  const silhouettes=new Set(),outfits=new Set()
  for(let variant=0;variant<24;variant++){
    const n={variant,x:4,z:0,yaw:.33,hp:100,speed:1.3}
    const actor=cast.create(n),data=actor.userData
    cast.pose(actor,n,1,1/60)
    silhouettes.add(data.skin)
    outfits.add(data.rig.geometry)
    assert.equal(data.lod,0)
    assert.ok(data.rig.geometry.attributes.color.array.every(Number.isFinite))
    assert.equal(['guide','student','coat','town'].includes(data.skin),variant%2===1)
    cast.dispose(actor)
  }
  assert.equal(silhouettes.size,8)
  assert.equal(outfits.size,24)
  const counts=[0,0,0]
  for(const [unit,name] of [['beat','officer'],['patrol','officer'],['dps','dps'],['special','special']]){
    const n={x:22,z:0,yaw:.18,police:true,unit,weapon:0}
    const actor=cast.create(n),data=actor.userData
    assert.equal(data.skin,name)
    for(const x of [22,13,4,8,19]){
      n.x=x
      for(const weapon of [0,1,2,3,6,7,8,0]){
        n.weapon=weapon
        cast.pose(actor,n,.4,.02)
        const {lod}=data
        const parts=[data.rig]
        if(weapon)parts.push(data.item)
        if(weapon&&lod===0)parts.push(data.clip)
        const total=parts.reduce((sum,m)=>sum+m.geometry.index.count/3,0)
        counts[lod]=Math.max(counts[lod],total)
        assert.ok(total<[36000,3600,1500][lod])
        assert.equal(!!cast.muzzle(actor),!!weapon)
      }
    }
    cast.dispose(actor)
  }
  cast.dispose(player)
  t.diagnostic('Максимум у полицейских с оружием по уровням детализации '+counts.join(' / '))
})

test('Street gait keeps the support foot near the same point during a stride',t=>{
  const cast=new Cast(library)
  const v=new Vector3()
  let maxSkate=0
  for(const role of ['Даня','Лида','Тоня','Грач']){
    const n={...hero,role},group=cast.create(n),bones=group.userData.bones
    group.userData.seed=.6
    for(const speed of [1.3,1.6,2.1,3.8,4.7,6.25]){
      n.speed=speed
      const last=[null,null]
      let sum=0,count=0
      for(let frame=0;frame<202;frame++){
        n.z-=speed/60
        cast.pose(group,n,frame/60,1/60)
        if(frame<22)continue
        group.updateMatrixWorld()
        for(const [i,foot] of [bones.footL,bones.footR].entries()){
          v.set(0,-.106,-.031).applyMatrix4(foot.matrixWorld)
          if(v.y<.036&&last[i]!==null){
            sum+=Math.abs(v.z-last[i])*60
            count++
          }
          last[i]=v.y<.036?v.z:null
        }
      }
      assert.ok(count>4)
      maxSkate=Math.max(maxSkate,sum/count)
    }
    cast.dispose(group)
  }
  t.diagnostic('Максимальная средняя продольная скорость опорной ноги '+maxSkate.toFixed(3)+' м/с')
  assert.ok(maxSkate<.17)
})

test('Elevated ground is additive to standing actors, jumps, equipment and falls', () => {
  const cast = new Cast(library)
  for(const height of [0,.45]){
    const n={...hero,y:height}
    const group=cast.create(n)
    cast.pose(group,n,.4,.016,2)
    const muzzle=cast.muzzle(group)
    n.ground=2.84
    cast.pose(group,n,.4,0,2)
    assert.ok(Math.abs(group.position.y-height-.014-2.84)<1e-6)
    assert.ok(Math.abs(cast.muzzle(group).y-muzzle.y-2.84)<1e-6)
    cast.dispose(group)
  }
  const bones=[]
  for(const ground of [0,5]){
    const n={...hero,ground},g=cast.create(n)
    fall(n,0,1,7)
    for(let i=0;i<36;i++){
      simulate(n,1/60,{blocked:()=>false},{time:i/60,cars:[]})
      cast.pose(g,n,i/60,1/60)
    }
    const pelvis=g.userData.bones.torso.getWorldPosition(new Vector3())
    bones.push(pelvis.y-ground)
    cast.dispose(g)
  }
  assert.ok(Math.abs(bones[0]-bones[1])<.17)
})

test('Indoor staff visibly raise both hands and keep them clear of the head',()=>{
  const cast=new Cast(library)
  for(const variant of [0,1,8,9,16,17]){
    const actor={variant,clerkName:'Администратор',x:0,z:0,yaw:0,speed:0}
    const group=cast.create(actor),b=group.userData.bones
    assert.equal(group.userData.skin,variant%2?'guide':'groom')
    cast.pose(group,actor,1,.05)
    const position=bone=>bone.getWorldPosition(new Vector3())
    const rest=[position(b.handL),position(b.handR)]
    actor.handsUp=1
    cast.pose(group,actor,1.35,.05)
    const raised=[position(b.handL),position(b.handR)]
    for(let i=0;i<2;i++){
      assert.ok(raised[i].y-rest[i].y>.56)
      assert.ok(raised[i].distanceTo(position(b.head))>.25)
    }
    assert.ok(raised[1].x-raised[0].x>.53)
    cast.dispose(group)
  }
})

test('Near shoes roll from heel to toe without sideways skating while the torso sways',t=>{
  const cast=new Cast(library),v=new Vector3()
  let maxSkate=0
  for(const speed of [1.3,1.6,2.1,3.8,4.7,6.25]){
    const actor={...hero,speed,yaw:.52}
    const group=cast.create(actor),b=group.userData.bones
    group.userData.seed=.6
    const dt=1/60,last=[null,null]
    let slip=0,samples=0,sway=0
    for(let i=0;i<420;i++){
      actor.z-=speed*dt*Math.cos(actor.yaw)
      actor.x+=speed*dt*Math.sin(actor.yaw)
      cast.pose(group,actor,i*dt,dt)
      group.updateMatrixWorld()
      sway=Math.max(sway,Math.abs(b.torso.position.x))
      for(const [j,foot] of [b.footL,b.footR].entries()){
        for(const z of [-.176,.062]){
          assert.ok(v.set(0,-.106,z).applyMatrix4(foot.matrixWorld).y>-.01)
        }
        v.set(0,-.106,-.031).applyMatrix4(foot.matrixWorld)
        if(last[j]&&v.y<.036){
          slip+=Math.hypot(v.x-last[j].x,v.z-last[j].z)/dt
          samples++
        }
        last[j]=v.y<.036?v.clone():null
      }
    }
    assert.ok(samples>45&&sway>.01)
    maxSkate=Math.max(maxSkate,slip/samples)
    cast.dispose(group)
  }
  t.diagnostic('Максимум средней горизонтальной скорости опорной ноги Дани '+maxSkate.toFixed(3)+' м/с')
  assert.ok(maxSkate<.055)
})

test('All four strikes transfer weight onto the planted foot and return the guard to rest',()=>{
  const cast=new Cast(library)
  for(const [strike,duration] of Object.entries({jab:.29,cross:.34,hook:.41,kick:.51})){
    const actor={...hero,strike},group=cast.create(actor),b=group.userData.bones
    group.userData.seed=.6
    const pos=name=>b[name].getWorldPosition(new Vector3())
    cast.pose(group,actor,0,1/60)
    const start=pos('footL'),rest=pos('handL')
    let peak=0,shift=0,previous=null
    for(let i=0;i<=Math.ceil((duration+.3)*60);i++){
      actor.punch=Math.max(0,duration-i/60)
      cast.pose(group,actor,i/60,1/60)
      const hand=pos('handL')
      if(actor.punch){
        assert.ok(start.distanceTo(pos('footL'))<.012)
        shift=Math.max(shift,start.distanceTo(pos('footR')))
        peak=Math.max(peak,hand.y)
      }else if(previous){
        assert.ok(hand.distanceTo(previous)<.18)
      }
      previous=hand
    }
    assert.ok(peak>rest.y+.4&&shift>.27)
    assert.ok(previous.distanceTo(rest)<.095)
    cast.dispose(group)
  }
})

test('The ascending knee leads the jump and the legs absorb the landing on raised ground',()=>{
  const cast=new Cast(library)
  const actor={...hero,y:0,vy:0,ground:2.84},group=cast.create(actor),b=group.userData.bones
  const rel=bone=>bone.getWorldPosition(new Vector3()).y-actor.ground-actor.y
  cast.pose(group,actor,0,1/60)
  const standing=rel(b.torso)
  actor.vy=5
  let flight=0,low=standing
  for(let i=1;i<72;i++){
    actor.vy-=15/60
    actor.y=Math.max(0,actor.y+actor.vy/60)
    cast.pose(group,actor,i/60,1/60)
    if(actor.y>.55)flight=Math.max(flight,rel(b.shinR)-rel(b.shinL))
    if(actor.y===0){
      low=Math.min(low,rel(b.torso))
      for(const foot of [b.footL,b.footR])assert.ok(rel(foot)>.09&&rel(foot)<.14)
    }
  }
  assert.ok(flight>.16)
  assert.ok(standing-low>.08&&Math.abs(rel(b.torso)-standing)<.01)
  cast.dispose(group)
})

test('Seated travellers rest boots on the floor, face forward and get up without stale folds',t=>{
  const cast=new Cast(library),player=cast.create(hero),v=new Vector3()
  let poses=0
  for(const variant of [0,1,2,3,4,5,6,7,9,23]){
    const actor={x:2,z:0,yaw:.76,variant,ground:1.75,hp:100}
    const group=cast.create(actor),b=group.userData.bones
    group.userData.seed=variant*.24
    for(const x of [2,10,24])for(const seated of [.38,.44,.51]){
      Object.assign(actor,{x,seated})
      cast.pose(group,actor,2,1/60)
      group.updateMatrixWorld()
      for(const side of ['L','R']){
        const foot=b['foot'+side],knee=b['shin'+side],hip=b['thigh'+side]
        const sole=v.set(0,-.106,-.031).applyMatrix4(foot.matrixWorld)
        assert.ok(Math.abs(sole.y-actor.ground)<.019)
        const p=hip.getWorldPosition(v)
        assert.ok(p.y-actor.ground>seated+.043&&p.y-actor.ground<seated+.13)
        const local=group.worldToLocal(knee.getWorldPosition(v))
        assert.ok(local.z<-.24)
      }
      poses++
    }
    actor.x=3
    cast.pose(group,actor,2,1/60,phoneProp)
    assert.equal(group.userData.item.parent,b.handR)
    const seatedHead=b.head.getWorldPosition(v).y
    actor.seated=0
    cast.pose(group,actor,2,1/60)
    assert.ok(b.head.getWorldPosition(v).y>seatedHead+.21)
    assert.equal(group.userData.rig.geometry,cast.model(group.userData.skin,variant,0).g)
    cast.dispose(group)
  }
  t.diagnostic('Проверено '+poses+' посадок при трёх уровнях детализации')
  cast.dispose(player)
})

test('Aiming sideways keeps both feet turning with the step and the knees clear',t=>{
  const cast=new Cast(library),v=new Vector3()
  let maxSkate=0,minGap=1
  for(const direction of [Math.PI/2,-Math.PI/2,Math.PI,.55]){
    const actor={...hero,speed:2.44,weapon:1,focus:true}
    const group=cast.create(actor),b=group.userData.bones,last=[null,null]
    group.userData.seed=.6
    let slip=0,samples=0
    for(let i=0;i<330;i++){
      actor.x+=Math.sin(direction)*actor.speed/60
      actor.z-=Math.cos(direction)*actor.speed/60
      cast.pose(group,actor,i/60,1/60)
      if(i<30)continue
      group.updateMatrixWorld()
      minGap=Math.min(minGap,b.shinL.getWorldPosition(v).distanceTo(b.shinR.getWorldPosition(new Vector3())))
      for(const [j,foot] of [b.footL,b.footR].entries()){
        v.set(0,-.106,-.031).applyMatrix4(foot.matrixWorld)
        if(last[j]&&v.y<.036){
          slip+=Math.hypot(v.x-last[j].x,v.z-last[j].z)*60
          samples++
        }
        last[j]=v.y<.036?v.clone():null
      }
    }
    assert.ok(samples>45)
    maxSkate=Math.max(maxSkate,slip/samples)
    cast.dispose(group)
  }
  t.diagnostic('Шаг с прицелом, скорость опорной ноги до '+maxSkate.toFixed(3)+' м/с, дистанция между коленями от '+minGap.toFixed(3)+' м')
  assert.ok(maxSkate<.095&&minGap>.133)
})

test('The hook bends at the elbow, a jab extends, and a stagger brings a forearm up',()=>{
  const cast=new Cast(library)
  const actor={...hero},group=cast.create(actor),b=group.userData.bones
  group.userData.seed=.6
  const p=bone=>bone.getWorldPosition(new Vector3())
  for(const strike of ['jab','hook']){
    const duration=strike==='jab'?.29:.41
    cast.pose(group,{...actor,strike,punch:duration*.57},1,.05)
    const elbow=p(b.foreL)
    const bend=p(b.armL).sub(elbow).angleTo(p(b.handL).sub(elbow))
    assert.ok(strike==='jab'?bend>2.73:bend>1.3&&bend<2.1)
  }
  cast.pose(group,actor,1,.25)
  const rest=Math.max(p(b.handL).y,p(b.handR).y)
  cast.pose(group,{...actor,hitReaction:.115},1.1,.05)
  const peak=Math.max(p(b.handL).y,p(b.handR).y)
  assert.ok(peak>rest+.15)
  cast.pose(group,actor,1.3,.05)
  assert.ok(Math.max(p(b.handL).y,p(b.handR).y)<rest+.03)
  cast.dispose(group)
})

test('Actual tread geometry clears the pavement through walking and sprint take-off',t=>{
  const cast=new Cast(library),v=new Vector3()
  let maxWalkingGap=0
  for(const speed of [0,1.3,6.25]){
    const actor={...hero,speed,ground:.783}
    const group=cast.create(actor),{rig,bones:b}=group.userData
    group.userData.seed=.6
    const a=rig.geometry.attributes
    const soles=[b.footL,b.footR].map(foot=>{
      const index=rig.skeleton.bones.indexOf(foot),points=[]
      for(let i=0;i<a.position.count;i++){
        if(a.skinIndex.getX(i)!==index)continue
        const local=new Vector3().fromBufferAttribute(a.position,i).applyMatrix4(rig.skeleton.boneInverses[index])
        if(local.y<-.073)points.push(local)
      }
      assert.ok(points.length>32)
      return {foot,points}
    })
    let contacts=0
    for(let i=0;i<180;i++){
      actor.z-=speed/60
      cast.pose(group,actor,i/60,1/60)
      group.updateMatrixWorld()
      let gap=1
      for(const {foot,points} of soles)for(const p of points){
        gap=Math.min(gap,v.copy(p).applyMatrix4(foot.matrixWorld).y-actor.ground)
      }
      assert.ok(gap>-.002)
      if(speed<=1.3)maxWalkingGap=Math.max(maxWalkingGap,gap)
      if(gap<.012)contacts++
    }
    assert.ok(contacts>54)
    cast.dispose(group)
  }
  assert.ok(maxWalkingGap<.012)
  t.diagnostic('Максимальный отрыв опорного протектора на шаге '+Math.round(maxWalkingGap*1000)+' мм')
})
