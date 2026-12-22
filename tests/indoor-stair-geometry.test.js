import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {World} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
for(const [id,code] of [[1946,'festival71'],[1373,'furniture71'],[1723,'relab'],[479,'konstantinov'],[1134,'len24'],[1451,'planet'],[1462,'med50'],[1558,'archaeology'],[2047,'west46'],[2026,'fresh53'],[2040,'essen54'],[2216,'dom55'],[world.sites.service55.doors[0].id,'smena55']]){
  test(code+' · над ступенями нет видимых плит и декоративных панелей',()=>{
    const door=world.doors[id]
    const t=door.tenants.find(t=>t.type==='theatre'||t.type==='mall'||t.type==='department_store')||door.tenants[0]
    const r=makeRoom(door,t)
    try{
      assert.equal(r.profile?.code,code)
      const b=r.balcony
      assert.ok(b)
      r.scene.updateMatrixWorld(true)
      const ray=new Raycaster()
      const clear=(x,z,a,h)=>{
        ray.near=.001
        ray.far=h
        // Cast both ways. A single-sided face may be invisible from below.
        for(const dy of [1,-1]){
          ray.set(new Vector3(x,dy===1?a:a+h,z),new Vector3(0,dy,0))
          const hit=ray.intersectObject(r.scene,true)[0]
          assert.ok(!hit,'Перекрытие '+id+' x='+x+' z='+z+' y='+hit?.point.y)
        }
      }
      const flights=b.flights||[{...b,from:0,to:b.rise}]
      for(const {x,start,end,from,to} of flights){
        if(id===1558||id===2047)for(const dz of [.04,.08,.12,.16]){
          clear(x,start+dz,from+2.25,to-from-2.55)
        }
        for(let i=0;i<21;i++){
          const t=(i+.5)/21,z=start+(end-start)*t
          const ground=from+(to-from)*t
          // The collision model uses a ramp while the actual treads are discrete.
          for(const dx of [-.42,0,.42])clear(x+dx,z,ground+.23,1.66)
        }
      }
      if(id===1723)clear(4.5,0,b.rise-.36,.58)
    }finally{r.dispose()}
  })
}
