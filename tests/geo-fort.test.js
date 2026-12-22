import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {approachPath,clearPath} from '../src/geo/walk.js'
import {west,east,court} from '../src/geo/fort.js'
import {Fixtures} from '../src/destruction.js'
import {District,building} from '../src/render/buildings.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const pieces=w.buildings.filter(b=>b.fort)
test('Fort gates and the path around the wish tree remain open after placing stalls and exhibits',()=>{
  let inside=0
  for(const s of w.segments){
    if(s.r.drive||dist(s.a,court)>58.5)continue
    for(let d=0;d<s.len;d+=.294){
      const x=s.a.x+d*s.dx,z=s.a.z+d*s.dz
      assert.equal(w.blocked(x,z,.408),false,'footway '+s.id)
    }
    inside++
  }
  assert.ok(inside>=26)
  for(const f of [west,east])for(const u of f===east?[-5.822,0,5.822]:[0]){
    const radius=u?.593:1.689
    for(let v=-6.796;v<=6.24;v+=.241){
      const {x,z}=f.at(u,v)
      assert.ok(!w.blocked(x,z,radius))
    }
    const p=f.at(u,0),h=w.clearance(p.x,p.z,0)
    assert.ok(Math.abs(h-(u===0?5.196:2.668))<1e-5)
    assert.ok(!w.solid(p.x,h-.025,p.z))
    assert.ok(w.solid(p.x,h+.105,p.z))
  }
  assert.ok(w.blocked(court.x,court.z,.46))
  for(const u of [-3.526,3.526]){
    const p=east.at(u,0)
    assert.ok(w.blocked(p.x,p.z,.47))
    assert.ok(w.solid(p.x,2.1,p.z))
  }
})
test('All vaulted bays can be entered from the court and end in a solid brick backing',()=>{
  let count=0
  for(const b of pieces)if(b.fort.role==='gallery'){
    const {frame:f,inner,front,bays}=b.fort
    for(const a of bays){
      count++
      for(let v=inner+.621;v<front+1.064;v+=.176){
        const {x,z}=f.at(a.u,v)
        assert.ok(!w.blocked(x,z,.55),'bay at '+b.id)
      }
      const p=f.at(a.u,front-.881),q=f.at(a.u,inner-.398)
      assert.ok(w.solid(q.x,1.3,q.z))
      assert.ok(w.solid(p.x,3.413,p.z))
      assert.ok(!w.solid(p.x,2.008,p.z))
      assert.ok(Math.abs(w.clearance(p.x,p.z,0)-3.102)<1e-5)
    }
  }
  assert.equal(count,56)
})
test('Gift shop, museum, chapel and exhibition tower keep their public door slots without phantom glass',()=>{
  const fixtures=new Fixtures(w)
  for(const [id,title] of [[1558,'Музей истории и археологии'],[1785,'Марийские сувениры'],
    [1980,'Покровская часовня'],[1907,'Башня'],[1232,'Церковь Троицы Живоначальной'],[1978,'Собор Воскресения Христова']]){
    const d=w.doors[id],t=d.tenants[0]
    assert.equal(t.name,title)
    const {path}=approachPath(w,d)
    assert.ok(path.every((q,i)=>!i||clearPath(w,path[i-1],q,.369)))
    const x=d.x+1.74*d.nx,z=d.z+1.74*d.nz
    assert.ok(!w.blocked(x,z,.418))
    if(id===1785){
      assert.ok(contains(t.x,t.z,d.b)&&dist(d,t)<1.9)
      assert.ok(!w.solid(t.x,3.72,t.z))
      assert.ok(w.solid(t.x,1.54,t.z))
    }
    fixtures.refresh(d)
    const pane=[...fixtures.objects.values()].some(p=>p.kind==='glass'&&dist(d,p)<.434)
    assert.equal(pane,id===1785||id===1558)
  }
})
test('Terrain batches contain finite vertices, normals and UVs, bounded complexity and valid sign text',()=>{
  assert.equal(pieces.length,11)
  for(const detail of [false,true]){
    let all=0
    for(const b of pieces){
      const g=new District(w)
      building(g,b,detail)
      assert.ok(g.signs.every(([t,...pos])=>typeof t==='string'&&t.trim()&&pos.slice(0,7).every(Number.isFinite)))
      let tris=0
      for(const batch of g.batches.values()){
        const geom=batch.geometry()
        for(const a of Object.values(geom.attributes))assert.ok(a.array.every(Number.isFinite))
        tris+=geom.index.count/3
        geom.dispose()
      }
      assert.ok(tris>0&&tris<7100,b.id+' has '+tris+' triangles')
      all+=tris
    }
    assert.ok(all<(detail?32000:8200),all+' at detail='+detail)
  }
})
