import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {makeRoom,venue} from '../src/indoors/index.js'
import {decorPlan} from '../src/indoors/decor-profile.js'
import {Cast} from '../src/render/people.js'
import {Vector3} from 'three'
import people from '../public/actors-v6.json' with {type:'json'}
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive)
const all=world.doors.flatMap(d=>d.tenants.filter(t=>venue(t).category==='furniture').map(t=>({t,d})))

function walk(r,a,b,radius=.41){
  const n=Math.max(1,Math.ceil(dist(a,b)/.092))
  for(let i=0;i<=n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
    assert.ok(!r.blocked(x,z,radius),r.door.id+' '+r.scene.name+' at '+x+', '+z)
  }
}
test('Детали спальни по галерее на Комсомольской, примеры торгового комплекса и образцы других филиалов разделены',()=>{
  const offices=[[1774,'matras','part'],[1370,'ormatek','chain'],[1362,'pinsk','building'],
    [31,'silk14','goods'],[7537,'silk120','goods'],[1432,'verona','goods'],[1082,'kitchen','analogue']]
  for(const [id,code,evidence] of offices){
    const d=world.doors[id]
    const t=d.tenants.find(t=>venue(t).category==='furniture')
    assert.ok(t)
    const p=decorPlan(d,t)
    assert.equal(p.code,code)
    assert.equal(p.evidence,evidence)
    assert.equal(decorPlan(d,{...t,addr:'Другой адрес'}).evidence,'analogue')
    if(id===1362){
      assert.ok(p.windowRise>3)
      assert.equal(p.w*p.d,350)
    }
  }
})

test('Текстиль и мебель. Подходы, смена цветов выставочного предмета и общего образца без пересборки модели',t=>{
  const modes=new Set()
  let max=0,seats=0
  for(const {t:tenant,d} of all){
    const r=makeRoom(d,tenant)
    try{
      assert.equal(r.profile.family,'decor')
      modes.add(r.profile.mode)
      walk(r,r.exit,r.counter,.48)
      assert.ok(!r.blocked(r.clerk.x,r.clerk.z,.344))
      const [o]=r.objects
      assert.ok(dist(r.start,o)>1.55&&dist(r.exit,o)>1.55&&dist(r.counter,o)>1.82,d.id+' '+tenant.name)
      walk(r,{x:0,z:o.z},o)
      const sample=r.scene.getObjectByName('Сменный образец')
      const mesh=r.scene.getObjectByName('Экспозиция тканей и мебели')
      assert.ok(mesh&&sample&&mesh.userData.swatch>=4)
      const attr=mesh.geometry.attributes.color
      const old=attr.array.slice(),words=new Set(),hues=new Set()
      const version=attr.version
      for(let j=0;j<4;j++){
        words.add(o.read())
        hues.add(sample.material.color.getHex())
        assert.equal(attr.version,version+1+j)
        if(j===0){
          let changed=0
          for(let offset=0;offset<old.length;offset+=3)if(old[offset]!==attr.array[offset]||old[offset+1]!==attr.array[offset+1]||old[offset+2]!==attr.array[offset+2])changed++
          assert.equal(changed,mesh.userData.swatch)
        }
      }
      assert.equal(words.size,4)
      assert.equal(hues.size,4)
      assert.deepEqual(old,attr.array)
      assert.equal(mesh,r.scene.getObjectByName('Экспозиция тканей и мебели'))
      seats+=r.waiting.length
      for(const n of r.waiting){
        assert.ok(n.seated>.4&&n.seated<.53)
        assert.ok(r.blocked(n.x,n.z,.01))
        assert.ok(dist(n,r.start)>1.45)
      }
      let total=0,batches=0
      for(const child of r.scene.children)if(child.isMesh){
        total+=(child.count||1)*(child.geometry.index?.count||child.geometry.attributes.position.count)/3
        assert.ok(child.geometry.attributes.position.array.every(Number.isFinite))
        if(child.isInstancedMesh){
          batches++
          assert.ok(child.instanceMatrix.array.every(Number.isFinite),d.id+' '+tenant.name)
        }
      }
      assert.ok(total<=58000&&batches<=6,d.id+' '+total+' '+batches)
      max=Math.max(max,total)
    }finally{r.dispose()}
  }
  assert.ok(modes.size>=14&&all.length>=49&&seats>=19)
  t.diagnostic(all.length+' залов, '+modes.size+' видов, '+seats+' человек на диванах, до '+max+' треугольников')
})

test('На выставочных диванах голени и обувь опущены перед краем подушки и защищены от прохода сквозь ноги',()=>{
  const cast=new Cast(people,true),v=new Vector3()
  let count=0
  for(const {t,d} of all){
    const r=makeRoom(d,t)
    try{
      for(const n of r.waiting){
        const actor=cast.create(n)
        try{
          cast.pose(actor,n,2.38,1/30)
          actor.updateMatrixWorld(true)
          for(const name of ['shinL','shinR','footL','footR']){
            const b=actor.userData.bones[name]
            b.getWorldPosition(v)
            const forward=(v.x-n.x)*Math.sin(n.yaw)-(v.z-n.z)*Math.cos(n.yaw)
            assert.ok(forward>.293,d.id+' '+name+' '+forward)
            assert.ok(r.blocked(v.x,v.z,.024),d.id+' '+name)
            count++
          }
        }finally{cast.dispose(actor)}
      }
    }finally{r.dispose()}
  }
  assert.ok(count>=76)
})
