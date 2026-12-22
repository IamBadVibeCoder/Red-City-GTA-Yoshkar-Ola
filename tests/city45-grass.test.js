import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {approachPath} from '../src/geo/walk.js'
import {meadowTile} from '../src/render/meadow.js'
import {entryWalk,nearbyWalks,overWalk} from '../src/render/entry-walk45.js'
import data from '../public/data/world.json' with {type:'json'}
const w=new World(data)

test('На плитке подступов нет травы при первом подходе и повторной загрузке квартала',()=>{
  let scanned=0,remaining=0,fronts=0
  for(const id of [19666,1024,209,62,1322,13314,168,29707]){
    const b=w.buildings[id]
    for(const d of b.doors)if(d.porch){
      const draws=[]
      const g={world:w,use:()=>({strip:(color,x,z,u,v,width)=>draws.push({x,z,u,v,width})})}
      entryWalk(g,d.porch,b,true)
      assert.ok(draws.length)
      fronts++
      for(const {x,z,u,v,width}of draws){
        const dx=u-x,dz=v-z,L=dx*dx+dz*dz
        assert.equal(width,1.54)
        const i=Math.floor((x+u)/24),j=Math.floor((z+v)/24),s=meadowTile(w,i,j)
        remaining+=s.length
        const seen=nearbyWalks(w,12*i+6,12*j+6,6)
        assert.ok(overWalk(seen,(x+u)*.5,(z+v)*.5))
        assert.deepEqual(meadowTile(w,i,j),s)
        for(const a of s){
          const t=Math.max(0,Math.min(1,((a.x-x)*dx+(a.z-z)*dz)/L))
          assert.ok(Math.hypot(a.x-x-dx*t,a.z-z-dz*t)>width/2+.24,'дверь '+d.id)
          scanned++
        }
      }
    }
  }
  assert.ok(fronts>24&&scanned>1500&&remaining>1500)
})

test('Уличная плитка заканчивается у порога дорожки, расчёт совпадает с доступным путём',()=>{
  for(const d of [w.doors[4459],w.doors[4476],w.doors[3042]]){
    const graph=approachPath(w,d),lines=[]
    entryWalk({world:w,use:()=>({strip:(_t,x,z,u,v)=>lines.push([x,z,u,v])})},d.porch,d.b,true)
    let p=d.porch
    const expected=[]
    for(const a of graph.path){
      if(a.x!==p.x||a.z!==p.z)expected.push([p.x,p.z,a.x,a.z])
      p=a
    }
    assert.deepEqual(lines,expected)
  }
})
