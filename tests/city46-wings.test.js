import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,open,stream,walkers} from '../tools/city41/access-core.mjs'
import layout from '../src/geo/wing-layout46.json' with {type:'json'}
import {installWings} from '../src/geo/wings46.js'
import {edge} from '../src/geo/blocks.js'
import {contains} from '../src/geo/index.js'
import {wingAddresses,previousWings} from '../src/geo/wing-entries46.js'
import {District,building} from '../src/render/buildings.js'
import {styleFor} from '../src/render/district.js'
import {roofAt,climbGeometry} from '../src/geo/climb-geometry.js'
import {directory} from '../src/geo/places.js'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'

const selected=layout.map(row=>w.buildings[row[0]])
const exterior=selected.flatMap(b=>b.doors)
const doors=w.doors.filter(d=>d.porch?.suburb==='wing46')
function area(p){
  let a=0
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)a+=p[i]*p[j+1]-p[j]*p[i+1]
  return a/2
}

test('Внешний контур каждого корпуса, все стены, нормали и точное примыкание этажей',()=>{
  let parts=0,annexes=0,shared=0
  for(const b of selected){
    assert.equal(b.volumes?.length,b.parts.length,b.id)
    assert.equal(Math.max(...b.volumes.map(v=>v.h)),b.h)
    assert.equal(Math.min(...b.volumes.map(v=>v.h)),b.wingHeights)
    assert.ok(Math.abs(b.volumes.reduce((a,v)=>a+area(v.p),0)-area(b.p))<.002,b.id)
    const remaining=Array.from({length:b.p.length/2},(_,i)=>edge(b.p,i).length)
    for(const [k,v] of b.volumes.entries()){
      parts++
      if(v.levels===1)annexes++
      assert.ok(area(v.p)>10)
      assert.equal(v.outerWall.length*2,v.p.length)
      assert.equal(styleFor(v).peak,0,b.id)
      for(const [i,index] of v.outerWall.entries()){
        const e=edge(v.p,i),mid=e.length*.5
        const a=e.point(mid,-.021),r=e.point(mid,.021)
        assert.ok(contains(a.x,a.z,v)&&!contains(r.x,r.z,v),[b.id,k,i].join('/'))
        if(index<0){
          shared++
          const n=b.volumes[-1-index]
          assert.ok(contains(r.x,r.z,n))
          assert.equal(v.party[i],n.h)
          assert.ok(n.outerWall.some((id,j)=>{
            if(id!==-1-k)return false
            const t=edge(n.p,j)
            return dist(t,e.point(e.length))<.001&&dist(e,t.point(t.length))<.001&&e.nx*t.nx+e.nz*t.nz<-.99999
          }))
        }else{
          const parent=edge(b.p,index)
          assert.ok(e.nx*parent.nx+e.nz*parent.nz>.99999)
          assert.ok(contains(a.x,a.z,b)&&!contains(r.x,r.z,b))
          remaining[index]-=e.length
        }
      }
    }
    assert.ok(remaining.every(x=>Math.abs(x)<.002),b.id)
    for(const d of b.doors){
      assert.equal(d.b,b)
      assert.equal(b.volumes.filter(v=>v.doors.includes(d)).length,1,d.id)
    }
  }
  assert.equal(selected.length,61)
  assert.equal(parts,132)
  assert.equal(annexes,56)
  assert.ok(shared>450)
})

test('У нового листа номер корпуса может меняться. При смене контура или этажа профиль не применяется',()=>{
  const row=layout.find(r=>r[0]===29829),original=w.buildings[row[0]]
  const clone={...original,id:564321,wingHeights:undefined,volumes:undefined}
  const box=()=>({})
  assert.ok(installWings(clone,box,row))
  assert.equal(clone.volumes[0].id,clone.id)
  assert.ok(!installWings(clone,box,row))
  for(const changes of [{h:12},{p:[...original.p.slice(0,4),9,...original.p.slice(5)]}]){
    const stale={...clone,volumes:null,...changes}
    assert.equal(installWings(stale,box,row),false)
    assert.equal(stale.volumes,null)
  }
})

test('Порог, номер подъезда и сторона дома. Квартирные входы отделены от низких витрин',async()=>{
  await walkers()
  assert.equal(doors.length,28)
  assert.equal(previousWings.length,8)
  const {first,count}=w.sites.wingEntries
  let next=first,steps=0
  const names=new Set(directory(w).map(p=>p.door))
  const lot=w.parking.filter(p=>doors.some(d=>dist(d,p)<72))
    .map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0}))
  for(const [id,address,levels,height,entries] of wingAddresses){
    const b=w.buildings[id]
    assert.equal(b.addr,address)
    assert.equal(b.levels,levels)
    for(const [j,[wall,u,key,n=height]] of entries.entries()){
      const d=w.doors[key??next++],s=w.steps(d.x,d.z)
      const part=b.volumes.find(v=>v.doors.includes(d)),q=approachPath(w,d)
      assert.ok(d.b===b&&part.levels>1&&part.porches.includes(d.porch),d.id)
      assert.ok(dist(d,edge(b.p,wall).point(u,.956))<.001)
      assert.equal(d.porch.stairNo,j+1)
      assert.equal(s?.count,n,d.id)
      assert.ok(names.has(d))
      assert.ok(q?.road&&dist(q.path[0],d)<.04,String(d.id))
      assert.ok(!w.blocked(d.x+d.nx*2,d.z+d.nz*2,.5),d.id)
      assert.ok(!b.doors.some(o=>o!==d&&dist(d,o)<1.9),d.id)
      let a=d
      for(const c of q.path){
        const m=Math.max(2,Math.ceil(dist(a,c)/.09))
        for(let i=0;i<=m;i++){
          const p={x:a.x+(c.x-a.x)*i/m,z:a.z+(c.z-a.z)*i/m}
          stream(p)
          assert.ok(open(p,w.floor(p.x,p.z)),d.id)
          assert.ok(!lot.some(car=>insideCar(p,car,.435)),d.id)
          steps++
        }
        a=c
      }
      for(const v of [0,s.depth/2,s.depth])for(const u of [-s.half,0,s.half]){
        const p=s.at(u,v),hit=w.nearest(p.x,p.z,10,s=>s.r.drive)
        if(hit)assert.ok(hit.d>hit.s.r.width*.5+.35,[d.id,hit.s.id,p.x,p.z,hit.d].join(' '))
      }
    }
  }
  assert.ok(steps>1800)
  assert.equal(next,first+count)
  assert.equal(count,5)
  for(const key of [2829,2836]){
    assert.equal(w.doors[key].previousPorch,undefined)
    assert.equal(w.doors[key].porch.stairNo,undefined)
  }
})

test('Кровля каждого объёма отсекает лучи ровно до своей высоты. Выше магазина камера видит стену башни',()=>{
  let samples=0
  for(const b of selected)for(const [k,v] of b.volumes.entries()){
    let visits=0
    for(let i=0;i<v.p.length/2;i++){
      const e=edge(v.p,i)
      if(e.length<.5)continue
      const {x,z}=e.point(e.length/2,-.12)
      if(!contains(x,z,v))continue
      const label=[b.id,k,i].join('/')
      assert.ok(w.blocked(x,z,.025),label)
      for(const y of [v.h-.035,v.h+.166]){
        assert.equal(w.solid(x,y,z),y<=v.h,label)
        assert.equal(w.blocked(x,z,.022,0,false,y),y<=v.h,label)
      }
      if(v.levels===1){
        const deck=roofAt({world:w},x,z)
        assert.equal(deck?.id,'roof_'+b.id+'_'+k,label)
        assert.equal(deck.top,v.h+.012)
        const hit=deck.edge(x,z)
        assert.ok(e.nx*hit.nx+e.nz*hit.nz>.99999,label)
        assert.ok(climbGeometry({world:w},x,z,.5).includes(deck))
      }
      samples++;visits++
    }
    assert.ok(visits>2,b.id)
  }
  assert.ok(samples>900)
})

test('Оба уровня детализации строят ровные крыши и конечную геометрию, все вывески остаются при входах',()=>{
  const signs=[]
  for(const b of selected)for(const detail of [true,false]){
    const g=new District(w)
    building(g,b,detail)
    const roof=g.batches.get(b.arrival==='tower'?'venue':'plain')?.pos||[]
    for(const v of b.volumes)assert.ok(roof.some((x,i)=>i%3===1&&Math.abs(x-v.h-.012)<.001),b.id)
    for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite),b.id)
    for(const sign of g.signs){
      assert.ok(sign[0]&&!String(sign[0]).includes('undefined'),b.id)
      signs.push(sign[0])
    }
  }
  assert.ok(signs.includes('АЯКС'))
  assert.ok(exterior.length>=255)
})

test('От каждого входа составных домов можно дойти до дороги при всех занятых соседних парковках',async()=>{
  await walkers()
  const list=selected.flatMap(b=>b.doors)
  const cars=w.parking.filter(p=>list.some(d=>dist(d,p)<72))
    .map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0}))
  let count=0
  for(const d of list){
    const path=approachPath(w,d)
    assert.ok(path?.road&&path.path.length>1,d.id)
    for(let i=1;i<path.path.length;i++){
      const a=path.path[i-1],b=path.path[i],n=Math.max(2,Math.ceil(dist(a,b)/.09))
      for(let j=0;j<=n;j++){
        const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}
        stream(p)
        if(!open(p,w.floor(p.x,p.z))||cars.some(c=>insideCar(p,c,.435)))
          assert.fail(d.id+' '+d.b.addr+' '+[p.x,p.z].join(' '))
        count++
      }
    }
  }
  assert.ok(list.length>=272&&count>16000)
})
