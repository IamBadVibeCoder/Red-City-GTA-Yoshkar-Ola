import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {Cast} from '../src/render/people.js'
import {fall,simulate} from '../src/ragdoll.js'

const lib=JSON.parse(readFileSync(new URL('../public/actors-v6.json',import.meta.url)))
const base={x:0,z:0,yaw:0,speed:0,hp:100}
const position=(g,i)=>new Vector3().fromBufferAttribute(g.attributes.position,i)

test('Packed hair streams are indexed by material and used only on close shots',()=>{
  const cast=new Cast(lib)
  const hair=Object.keys(lib.palette).indexOf('hair')
  for(const name of Object.keys(lib.facePivots)){
    const piece=lib.parts[lib.skins[name+'.0'].head]
    const v=Buffer.from(piece.v,'base64')
    let count=0
    for(let i=11;i<v.length;i+=12)if(v[i]===hair)count++
    const uv=Buffer.from(piece.flow,'base64')
    assert.equal(uv.length,count*2,name)
    assert.ok(uv.some(c=>c!==0))
    const {comb,textile}=cast.model(name,-1,0).g.attributes
    assert.ok(comb.normalized)
    assert.equal(comb.itemSize,2)
    assert.equal(comb.count,textile.count)
    let roots=0,locks=0
    for(let i=0;i<comb.count;i++){
      const v=comb.getY(i)
      if(!v)continue
      assert.equal(textile.getX(i),5)
      if(v<.5)roots++
      else locks++
    }
    assert.ok(roots>50,name)
    if(['hero','guide','student'].includes(name))assert.ok(locks>650,name)
    for(const level of [1,2]){
      const packed=lib.parts[lib.skins[name+'.'+level].head]
      assert.equal(packed.flow,undefined)
      const g=cast.model(name,-1,level).g
      assert.equal(g.attributes.comb,undefined)
      assert.equal(g.attributes.textile,undefined)
    }
  }
})

test('Street, counter and stage details are exclusive, share a skeleton and use one draw',()=>{
  const cast=new Cast(lib)
  for(const stageRole of ['m','f']){
    const skin=stageRole==='m'?'groom':'guide'
    const outfit=lib.skins[skin+'.0']
    const personal=lib.parts[outfit.personal].n
    const card=lib.parts[outfit.badge].n
    assert.ok(personal&&card)
    const plain=cast.model(skin,-1,0)
    const faces=new Set(),costumes=new Set()
    for(let i=0;i<3;i++){
      const actor={...base,stageRole,variant:i,seatLOD:0}
      const group=cast.create(actor),data=group.userData
      assert.equal(data.skin,skin)
      const skeleton=data.rig.skeleton
      const g=data.rig.geometry
      assert.equal(plain.g.index.count-g.index.count,personal)
      costumes.add(g)
      for(const level of [0,1,2,1,0]){
        cast.pose(group,{...actor,seatLOD:level},.81,.016)
        assert.equal(data.lod,level)
        assert.equal(data.rig.skeleton,skeleton)
        assert.equal(group.children.filter(n=>n.isSkinnedMesh).length,1)
        assert.equal(data.rig.geometry.groups.length,0)
      }
      assert.equal(data.rig.geometry,g)
      cast.dispose(group)
      const visitor={...base,seatLOD:0,clerkName:'Консультант',variant:i*8+(stageRole==='f'?1:0)}
      const staff=cast.create(visitor)
      const staffG=staff.userData.rig.geometry
      if(!i)assert.equal(staffG.index.count-g.index.count,card)
      faces.add(staffG.index.count)
      for(const level of [0,1,2]){
        cast.pose(staff,{...visitor,seatLOD:level,handsUp:1},.46,.016)
        assert.ok(staff.userData.rig.geometry.index.count/3<[36000,3600,1500][level])
      }
      cast.dispose(staff)
    }
    assert.equal(faces.size,3)
    assert.equal(costumes.size,3)
  }
})

test('Spectator pitch is relative to the pose and disappears during a fall',()=>{
  const cast=new Cast(lib)
  const n={...base,role:'Даня',seated:.44}
  const group=cast.create(n),b=group.userData.bones
  const head=angle=>{
    cast.pose(group,{...n,headPitch:angle},.77,.016)
    return b.head.rotation.x
  }
  const rest=head(0)
  assert.ok(Math.abs(head(.21)-rest-.21)<1e-6&&b.gazeR.position.y>0)
  assert.ok(Math.abs(head(-.16)-rest+.16)<1e-6&&b.gazeR.position.y<0)
  assert.ok(head(3)-rest<.48)
  assert.equal(head(undefined),rest)
  n.seated=0
  fall(n,0,1,9)
  for(let i=0;i<20;i++)simulate(n,1/60,{blocked:()=>false},{time:i/60,cars:[]})
  assert.ok(Math.abs(head(.4)-head(0))<1e-6)
  cast.dispose(group)
})

function seamPairs(group){
  const rig=group.userData.rig,g=rig.geometry
  const {skinIndex,normal}=g.attributes
  const records=new Map(),pairs=[]
  for(let i=0;i<skinIndex.count;i++){
    const name=rig.skeleton.bones[skinIndex.getX(i)].name
    if(!/^(fore|arm|thigh|shin)/.test(name))continue
    const key=position(g,i).toArray().join(',')
    if(!records.has(key)){
      records.set(key,{i,name})
      continue
    }
    const a=records.get(key)
    if(a.name===name)continue
    const dir=new Vector3().fromBufferAttribute(normal,i)
    assert.ok(dir.distanceTo(new Vector3().fromBufferAttribute(normal,a.i))<1e-6,key)
    pairs.push([i,a.i])
  }
  return pairs
}

test('Elbow and knee loops remain closed through stepping, seated and contact poses',t=>{
  const cast=new Cast(lib)
  let count=0,worst=0
  for(const role of ['Даня','Соня','Лида','Марат','Тётя Зоя','Зубр']){
    const n={...base,role}
    const group=cast.create(n),{rig}=group.userData
    const pairs=seamPairs(group)
    assert.equal(pairs.length,56,role)
    for(const action of [{},{speed:6},{seated:.44},{blocking:true},{strike:'kick',punch:.29},{crouch:1}]){
      cast.pose(group,{...n,...action},.77,.033)
      group.updateMatrixWorld(true)
      const pose=i=>rig.applyBoneTransform(i,position(rig.geometry,i))
      for(const [a,b] of seamPairs(group)){
        worst=Math.max(worst,pose(a).distanceTo(pose(b)))
        count++
      }
    }
    cast.dispose(group)
  }
  assert.ok(worst<.00001)
  t.diagnostic('Проверено '+count+' стыков. Максимальный зазор '+(worst*1000).toFixed(4)+' мм')
})

test('Palm and four fingers share one closed surface in all four bilateral grips',()=>{
  for(const name of ['handL','handR','wheelL','wheelR','fistL','fistR','holdL','holdR']){
    const part=lib.parts[lib.skins['hero.0'][name]]
    const size=Buffer.from(part.v,'base64').length/12
    const faces=Buffer.from(part.f,'base64')
    const near=Array.from({length:size},()=>new Set())
    const edges=new Map(),idx=[]
    for(let i=0,v=0;i<faces.length;){
      const k=faces[i++]
      v=k===255?faces[i++]+faces[i++]*256:v+k-127
      idx.push(v)
    }
    for(let i=0;i<idx.length;i+=3)for(let k=0;k<3;k++){
      const a=idx[i+k],b=idx[i+(k+1)%3]
      near[a].add(b)
      near[b].add(a)
      const key=Math.min(a,b)*65536+Math.max(a,b)
      edges.set(key,(edges.get(key)||0)+1)
    }
    const seen=new Set()
    let palm=0
    for(let i=0;i<size;i++){
      if(seen.has(i))continue
      const connected=new Set([i])
      for(const v of connected){
        seen.add(v)
        for(const other of near[v])connected.add(other)
      }
      if(connected.size<500)continue
      for(const [key,n] of edges)if(connected.has(key%65536))assert.equal(n,2,name)
      palm++
    }
    assert.equal(palm,1,name)
  }
})

test('Earlier models without hair directions or extra costume slots are still accepted',()=>{
  const legacy={...lib,wrists:undefined,parts:lib.parts.map(({flow,...piece})=>piece),
    skins:Object.fromEntries(Object.entries(lib.skins).map(([k,{personal,badge,...model}])=>[k,model]))}
  const cast=new Cast(legacy)
  for(const n of [{role:'Даня'},{variant:9,clerkName:'Менеджер'},{stageRole:'m'}]){
    const actor={...base,...n,seatLOD:0}
    const group=cast.create(actor)
    cast.pose(group,actor,1,.016)
    const g=group.userData.rig.geometry
    assert.ok(!g.attributes.comb.array.some(Boolean))
    assert.ok(g.attributes.color.array.every(Number.isFinite))
    cast.dispose(group)
  }
})

test('A shared hand pattern keeps each wrist pivot in all six grips and detail levels',()=>{
  const cast=new Cast(lib)
  for(const name of ['hero','guide','student','pilotF']){
    const [x,y]=lib.wrists[name]
    const normal=cast.model(name,-1,0)
    for(const level of [0,1,2])for(const grip of [false,'wheel','rail','fist','gun','phone']){
      const {g,pivots}=cast.model(name,-1,level,grip)
      assert.ok(g.index.count/3<[36000,3600,1500][level])
      assert.equal(pivots.handL.x,-x)
      assert.equal(pivots.handR.x,x)
      assert.equal(pivots.handR.y,y)
      assert.deepEqual(pivots,normal.pivots)
    }
  }
})
