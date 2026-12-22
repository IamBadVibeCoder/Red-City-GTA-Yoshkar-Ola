import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,stream,walkers,open,headroom,dist} from '../tools/city41/access-core.mjs'
import {libknekhtaWall} from '../src/render/libknekhta63.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {edge} from '../src/geo/blocks.js'
import {canFit,collision} from '../src/life/road-space.js'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {playPad} from '../src/geo/courts42.js'
import survey from '../src/geo/libknekhta-yard63.json' with {type:'json'}

test('Соседние дома у Пивтеки и Русалки. Узор кладки, окна и подъезды на обоих уровнях детализации',()=>{
  for(const [id,list] of [[13189,[0]],[403,[0,1]],[560,[0,1,2]],[561,[1,2,3,12,13]]]){
    const b=w.buildings[id]
    for(const detail of [true,false]){
      const whole=new District(w)
      gradedBuilding(whole,b,detail)
      let count=0
      for(const {pos} of whole.batches.values()){
        assert.ok(pos.every(Number.isFinite))
        count+=pos.length
      }
      assert.ok(count>500&&count<285000,[id,count])
      if(detail)for(const p of b.porches)
        assert.equal(whole.signs.filter(a=>a[0]==='ПОДЪЕЗД '+p.stairNo).length,1,id)
      for(const i of list){
        const e=edge(b.p,i),windows=[],cells=[]
        assert.equal(libknekhtaWall(new District(w),b,e,i,detail,(_,index,color,u,y,d,width,height,ao,lit)=>{
          assert.ok(u-width/2>=-.001&&u+width/2<=e.length+.001,[id,i,u,width])
          assert.ok(y-height/2>=-.001&&y+height/2<=b.h+.001,[id,i,y,height])
          if(lit)windows.push({u,width,y,height})
          else cells.push({color,u,y,width,height})
        }),true)
        if(id===13189){
          assert.equal(windows.length,0)
          assert.ok(cells.some(q=>q.color===0xeab965))
        }else assert.ok(windows.length>=5,[id,i])
        if(id===403){
          assert.equal(windows.filter(q=>q.width>3.25).length,i===0?10:55)
          for(const d of b.porches.filter(q=>q.i===i))
            assert.ok(windows.every(q=>q.y-q.height/2>2.65||Math.abs(q.u-d.u)>q.width/2+.63))
        }
        if(id===561&&(i===2||i===3))
          assert.ok(cells.some(c=>c.color===0xe5d5b5&&c.y>24&&c.height>5))
      }
    }
  }
})

test('Карла Либкнехта, 65. Выезд с трёх новых мест у площадки в обе стороны, проходы к шести дверям',async()=>{
  await walkers()
  const {first,count}=w.sites.libknekhtaBays
  assert.equal(first,10284)
  assert.equal(count,3)
  const vans=w.parking.slice(first,first+count).map(space=>({...space,variant:2,parked:true,speed:0}))
  const s=w.segments[23186]
  for(const p of vans){
    assert.ok(w.courtSurface(p.x,p.z)&&p.parallel)
    for(const dir of [-1,1])for(let i=0;i<=100;i++){
      const a=i*Math.PI/100,dt=-8.61*i*.01*dir,d=1.948*(1-Math.cos(a))
      const q={x:p.x+s.dx*dt-s.dz*d,z:p.z+s.dz*dt+s.dx*d}
      const yaw=p.yaw-dir*Math.atan(Math.sin(a)*Math.PI*1.948/8.61)
      stream(q)
      assert.ok(canFit(w,p,q,yaw))
      assert.ok(!vans.some(r=>p!==r&&collision(p,q,yaw,r,.08)))
      assert.ok(!fixtures.at(q.x,q.z,1.08))
    }
  }
  for(const [kind,x,z] of survey.rows){
    assert.equal(playPad(w,x,z).style,1)
    assert.ok(w.sites.recreation.some(p=>p.kind===kind&&p.x===x&&p.z===z))
    assert.ok(!w.courtSurface(x,z))
  }
  const b=w.buildings[403]
  assert.equal(b.doors.length,6)
  for(const d of b.doors){
    const {path}=approachPath(w,d)
    assert.ok(path.length>1)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],z=path[i],n=Math.ceil(dist(a,z)/.095)
      for(let j=0;j<=n;j++){
        const p={x:a.x+(z.x-a.x)*j/n,z:a.z+(z.z-a.z)*j/n}
        stream(p)
        const h=w.floor(p.x,p.z)
        assert.ok(open(p,h)&&headroom(p,h,.33)>1.82,d.id)
        assert.ok(!vans.some(r=>insideCar(p,r,.82)),d.id)
      }
    }
  }
})
