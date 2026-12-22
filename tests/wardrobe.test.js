import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera} from 'three'
import {Cast,phoneProp} from '../src/render/people.js'
import {fit,slotsFor,wardrobe} from '../src/wardrobe.js'
import {makeRoom} from '../src/indoors/index.js'

const cast=new Cast(JSON.parse(readFileSync(new URL('../public/actors-v6.json',import.meta.url))))
const hero={x:0,z:0,yaw:0,speed:0,hp:100,role:'Даня'}
const colors=g=>g.attributes.color.array

test('Save data cannot select invalid outfit indices or fields',()=>{
  const plain={coat:0,shirt:0,jeans:0,boots:0}
  assert.deepEqual(fit(),plain)
  assert.deepEqual(fit(null),plain)
  assert.deepEqual(fit({coat:2,shirt:1,jeans:1.75,boots:'4',hat:1}),{...plain,coat:2,shirt:1})
  assert.deepEqual(fit({coat:7,shirt:99,jeans:-1,boots:NaN}),plain)
  let count=1
  for(const [key,items] of Object.entries(wardrobe)){
    count*=items.length
    for(const [i,item] of items.entries()){
      assert.equal(item.price>0,i>0)
      assert.equal(fit({[key]:i})[key],i)
      for(const hue of [item.color,item.trim])assert.match(hue,/^#[a-f0-9]{6}$/)
    }
  }
  assert.equal(count,1260)
  assert.deepEqual(slotsFor({type:'sports',name:'Спортмастер'}),Object.keys(plain))
  assert.deepEqual(slotsFor({type:'shoes'}),['boots'])
  assert.deepEqual(slotsFor({type:'tailor'}),['coat','shirt','jeans'])
  assert.deepEqual(slotsFor({type:'bag'}),[])
})

test('Independent dye channels preserve original meshes across grip and seat changes',()=>{
  const n={...hero,outfit:fit()}
  const g=cast.create(n),p=cast.create(hero),{rig}=g.userData
  const base=rig.geometry,original=colors(base).slice()
  assert.equal(base,p.userData.rig.geometry)
  const touched=new Set()
  for(const key of Object.keys(wardrobe)){
    n.outfit=fit({[key]:1})
    cast.pose(g,n,0,.016)
    const rgb=colors(rig.geometry)
    assert.ok(rgb.every(Number.isFinite))
    const changed=new Set()
    rgb.forEach((v,i)=>{if(v!==original[i])changed.add(Math.floor(i/3))})
    assert.ok(changed.size>20,key)
    for(const i of changed){
      assert.ok(!touched.has(i),key)
      touched.add(i)
    }
  }
  const dyed=rig.geometry
  for(const {coat} of [{coat:1},{coat:3},{coat:5},{coat:6}]){
    n.outfit.coat=coat
    cast.pose(g,n,0,.016)
    assert.equal(rig.geometry,dyed)
    assert.ok(colors(dyed).every(Number.isFinite))
  }
  const current=colors(dyed).slice()
  for(const [seated,weapon] of [[.433,0],[.433,phoneProp],[0,1],[0,0],[.44,0],[0,0]]){
    n.seated=seated
    cast.pose(g,n,0,.016,weapon)
    assert.ok(colors(rig.geometry).every(Number.isFinite))
    assert.notEqual(rig.geometry,g.userData.pattern)
    if(!weapon)assert.deepEqual(colors(rig.geometry),current)
  }
  assert.equal(g.userData.garments.size,3)
  assert.deepEqual(colors(p.userData.rig.geometry),original)
  let releases=0
  for(const a of g.userData.garments.values())a.addEventListener('dispose',()=>releases++)
  n.outfit=fit()
  cast.pose(g,n,0,.016)
  assert.equal(rig.geometry,base)
  assert.equal(releases,0)
  cast.dispose(g)
  assert.equal(releases,3)
  cast.dispose(p)
})

test('The fitting mirror shares only the current rig and hides behind the panel and outside the room',()=>{
  const room=makeRoom({id:9,b:{p:[0,0,20,0,20,20,0,20],addr:'улица Кирова, 6'}},{type:'clothes',name:'Gloria Jeans'})
  const m=room.mirror
  const n={...hero,...m.pose},group=cast.create(n)
  const camera=new PerspectiveCamera(m.fov,2,.03,100)
  camera.position.copy(m.camera)
  camera.lookAt(m.target.x,m.target.y,m.target.z)
  camera.updateMatrixWorld()
  const {rig}=group.userData
  cast.pose(group,n,1,.016)
  m.reflect(group,camera)
  const mirror=room.scene.getObjectByName('Отражение в примерочной')
  assert.ok(mirror?.visible)
  assert.equal(mirror.skeleton,rig.skeleton)
  assert.equal(mirror.geometry,rig.geometry)
  n.outfit=fit({boots:4})
  cast.pose(group,n,1,.016)
  m.reflect(group,camera)
  assert.equal(mirror.geometry,rig.geometry)
  assert.equal(room.scene.children.filter(c=>c.isSkinnedMesh).length,1)
  group.position.z+=6
  m.reflect(group,camera)
  assert.equal(mirror.visible,false)
  group.position.z-=6
  camera.position.x=m.x+1
  m.reflect(group,camera)
  assert.equal(mirror.visible,false)
  let mat=0,geo=0
  mirror.material.addEventListener('dispose',()=>mat++)
  rig.geometry.addEventListener('dispose',()=>geo++)
  room.dispose()
  assert.equal(mirror.parent,null)
  assert.equal(mat,1)
  assert.equal(geo,0)
  cast.dispose(group)
  assert.equal(geo,1)
})
