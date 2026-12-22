import test from 'node:test'
import assert from 'node:assert/strict'
import {w,stream,walkers,open,headroom,dist} from '../tools/city41/access-core.mjs'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {directory,search} from '../src/geo/places.js'
import {businessHours,venueHours} from '../src/geo/opening-hours.js'
import {hillsideEntries,previousHillside} from '../src/geo/hillside49.js'
import {venue} from '../src/indoors/venues.js'
import {forestTile} from '../src/geo/wood.js'
import garden from '../src/geo/hillside-gardens49.json' with {type:'json'}
import courts from '../src/geo/hillside-courts49.json' with {type:'json'}

function migrate(id,x,z,name,type){
  const outside={location:{x,z}}
  assert.equal(updatedEntrance(w,outside),outside)
  const old={...outside,interior:{type,name,id,x,z}}
  const saved=updatedEntrance(w,old)
  assert.equal(saved.interior.id,id)
  assert.ok(dist(saved.interior,w.doors[id])<.002)
  assert.equal(updatedEntrance(w,saved),saved)
}

test('Девять подъездов на четырёх адресах, две диагонали и три новых номера в конце предыдущей группы',()=>{
  const {first}=w.sites.hillside49,list=directory(w)
  let current=first,count=0
  for(const [id,address,levels,,rows]of hillsideEntries){
    const b=w.buildings[id]
    assert.equal(b.addr,address)
    assert.equal(b.levels,levels)
    assert.equal(b.porches.length,rows.length)
    for(const [j,[i,u,key]]of rows.entries()){
      const d=w.doors[key??current++]
      assert.equal(d.b.id,id)
      assert.equal(d.porch.stairNo,j+1)
      assert.ok(dist(d,edge(b.p,i).point(u,.956))<.001)
      if(key!=null){
        const p=d.previousPorch
        assert.ok(p)
        if(dist(p,d)>2)migrate(d.id,p.x,p.z,'Подъезд','residential')
      }
      if(id===7870&&j!==1){
        const yaw=Math.atan2(d.nx,-d.nz)*180/Math.PI
        assert.ok(Math.abs((yaw+360)%360-(j===0?142:233))<1)
      }
      count++
    }
  }
  for(const [id,value]of [[6946,'46/30'],[6326,'48/57']]){
    const b=w.buildings[id]
    assert.ok(search(list,'Лебедева '+value,b).some(q=>q.b===b))
  }
  assert.equal(current-first,3)
  assert.equal(count,9)
})

test('Улица Героев Сталинградской Битвы. Сохранены входы и кассы, баня работает четыре дня осенью и три летом',()=>{
  for(const [id,[x,z,name,type]] of previousHillside){
    const d=w.doors[id],t=d.tenants[0]
    assert.equal(t.name,name)
    assert.ok(t.savedTill.endsWith('|'+name))
    assert.ok(w.layers.pois.at(t.x,t.z).includes(t))
    assert.ok(w.layers.doors.at(d.x,d.z).includes(d))
    migrate(id,x,z,name,type)
  }
  const d=w.doors[295],t=d.tenants[0]
  assert.equal(d.b.levels,2)
  assert.equal(d.stairs.count,3)
  assert.equal(venue(t).price,720)
  assert.ok(businessHours(t).listed)
  const open=(day,h,m=0)=>venueHours(t,{day,minutes:h*60+m}).open
  assert.ok(!open(0,12,59)&&open(0,13)&&open(0,20,59)&&!open(0,21))
  assert.ok(!open(1,9,59)&&open(1,10)&&open(2,20,59)&&!open(2,21))
  assert.ok(!open(3,14)&&!open(4,14)&&!open(5,14)&&open(6,14))
  assert.ok(!open(251,14)&&open(252,14))
})

test('Клумбы и стойки в шести дворах не перекрывают подходы к 33 входам при полной стоянке',async()=>{
  await walkers()
  let samples=0,count=0
  for(const id of [571,572,578,476,7870,672,448,463,466,511]){
    for(const d of w.buildings[id].doors){
      const path=approachPath(w,d)?.path
      assert.ok(path?.length>=2,String(d.id))
      for(let i=1;i<path.length;i++){
        const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(dist(a,b)/.135))
        for(let j=0;j<=n;j++){
          const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}
          stream(p)
          const y=w.floor(p.x,p.z),tag=d.id+' '+p.x+', '+p.z
          assert.ok(open(p,y)&&headroom(p,y,.31)>1.82,tag)
          assert.ok(!w.near(p.x,p.z,4.7,'parking').some(q=>insideCar(p,{...q,variant:2},.364)),tag)
          samples++
        }
      }
      count++
    }
  }
  assert.equal(count,33)
  assert.ok(samples>900)
})

test('Сушки, игровые зоны, ограды и посадки присутствуют в мире',()=>{
  for(const [kind,x,z] of courts.rows){
    assert.ok(w.sites.recreation.some(q=>q.kind===kind&&q.court&&q.x===x&&q.z===z))
  }
  assert.equal(courts.rows.filter(([kind])=>kind==='drying').length,4)
  for(const [ax,az,bx,bz] of courts.rails)assert.ok(Math.hypot(ax-bx,az-bz)<=2.45)
  for(const [id,x,z,h]of garden.tall){
    const tile=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    const list=h>0?tile.plants:tile.gardens
    assert.ok(list.some(q=>q.site==='planted'&&q.x===x&&q.z===z),[id,x,z].join(','))
  }
})

test('ГСБ, 11 и 13. Секции вдоль улицы не врезаются в дом, в проёмах свободный проход',()=>{
  for(const [id,count] of [[571,1],[572,2]]){
    const b=w.buildings[id],p=b.plot
    assert.equal(p.home,false,b.addr)
    stream(p)
    const c=Math.cos(p.angle),s=Math.sin(p.angle)
    const fences=w.near(p.x,p.z,10,'plotFence').filter(f=>f.angle===p.angle)
    assert.equal(fences.length,count,b.addr)
    for(const f of fences)for(let i=0;i<=24;i++){
      const u=f.width*(i/24-.5)
      assert.ok(!w.blocked(f.x+c*u,f.z+s*u,.38),b.addr)
    }
    for(let d=.65;d<=p.offset+1;d+=.1)for(const u of [-.36,-.18,0,.18,.36]){
      const q={x:p.x-s*d+c*u,z:p.z+c*d+s*u}
      assert.ok(open(q),b.addr)
    }
  }
})
