import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {meadowTile} from '../src/render/meadow.js'
import {windowPattern} from '../src/render/horizon-windows.js'
import {silhouette} from '../src/render/visibility.js'
import {Batch} from '../src/render/mesh.js'
import data from '../public/data/world.json' with {type:'json'}
const w=new World(data)
test('Второй слой детализации оставляет окна и исключает повторные стены домов бульвара',()=>{
  const walls=new Batch(),windows=windowPattern()
  const rgb=windows.image.data
  let lit=0,panes=0
  for(let i=0;i<rgb.length;i+=4){if(rgb[i+3])lit++;if(rgb[i]<63)panes++}
  assert.ok(lit>20&&panes>lit*2)
  assert.ok(w.sites.boulevard.length>=4)
  for(const b of w.sites.boulevard)silhouette(walls,b)
  assert.equal(walls.pos.length,0)
  const b=w.buildings.find(o=>o.type==='apartments'&&!o.boulevard&&o.levels>=5&&o.h>=14)
  const target=new Batch()
  silhouette(target,b)
  assert.ok(target.tex.some(x=>x<=-1))
  assert.ok(target.tex.every(Number.isFinite))
  assert.ok(target.pos.every(Number.isFinite))
  windows.dispose()
})
test('Трава не меняет положение между посещениями, оставляет свободными окна касс, тротуары и проезды',()=>{
  let count=0
  for(const [x,z] of [[2434,-482],[6089,-2257],[720,-5001],[-5341,84],[752,-26],[-524,1372],[1228,-46]]){
    const i=Math.floor(x/12),j=Math.floor(z/12)
    for(let di=-2;di<=2;di++)for(let dj=-2;dj<=2;dj++){
      const rows=meadowTile(w,i+di,j+dj)
      assert.deepEqual(rows,meadowTile(w,i+di,j+dj))
      for(const row of rows){
        assert.ok(!w.structural(row.x,row.z,.329))
        assert.ok(row.id>=0&&row.id<6&&row.h<.958&&row.h>.009)
        for(const lane of w.layers.segments.at(row.x,row.z)){
          const dx=row.x-lane.a.x,dz=row.z-lane.a.z
          const t=Math.max(0,Math.min(lane.len,dx*lane.dx+dz*lane.dz))
          assert.ok(Math.hypot(dx-lane.dx*t,dz-lane.dz*t)>lane.r.width/2+.39)
        }
        count++
      }
    }
  }
  assert.ok(count>1600)
})
test('На приподнятых газонах Брюгге листья лежат на земле и свободны проходы к входам',async()=>{
  const {quayGrass,gardenLevel,verges,vergeFront,planted,clearEntry}=await import('../src/render/quay-grass.js')
  const {elevations}=await import('../src/geo/quay.js')
  const beds=verges(w)
  const patches=[]
  for(let i=94;i<=110;i++)for(let j=-27;j<=12;j++){
    const rows=[]
    quayGrass(w,rows,i,j,12)
    for(const row of rows){
      assert.equal(Math.floor(row.x/12),i)
      assert.equal(Math.floor(row.z/12),j)
      assert.equal(row.y,gardenLevel)
      assert.ok(row.h>.04&&row.h<.22)
      assert.ok(!w.structural(row.x,row.z,.39))
      const half=row.side*.67
      const fits=elevations.some(e=>{
        const a=row.x-e.x,b=row.z-e.z
        const v=a*e.nx+b*e.nz
        if(v<0||v>8)return false
        const u=a*e.dx+b*e.dz
        return e.units.some((raw,k)=>{
          const strip=vergeFront(e,raw)
          if(!planted(e,strip))return false
          const offset=Math.abs(u-strip.u)
          return offset+half<strip.width*.5&&(!raw.theme||offset-half>clearEntry*.5)&&
            v-half>strip.front&&v+half<strip.front+beds[e.index][k]
        })
      })
      assert.ok(fits,'Нарушена граница газона при x='+row.x+' z='+row.z)
      patches.push(row)
    }
  }
  assert.ok(patches.length>3200&&patches.length<7600)
  assert.ok(patches.some(row=>row.leaves===7))
  assert.equal(new Set(patches.map(row=>row.x+'|'+row.z)).size,patches.length)
})
