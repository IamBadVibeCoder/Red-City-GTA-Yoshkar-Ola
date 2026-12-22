import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w} from '../tools/city41/access-core.mjs'
import {contains,dist} from '../src/geo/index.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {businessHours,venueHours} from '../src/geo/opening-hours.js'
import {District,building} from '../src/render/buildings.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'

const {pub,door,other}=w.sites.libknekhtaShops62
const cheese=w.doors[7493],snack=w.doors[2315]
test('Пристрой у Либкнехта, 100. Угловой магазин и продольная стена имеют отдельные двери и маркеры',()=>{
  const all=directory(w)
  assert.equal(cheese.b,pub.b)
  assert.ok(Math.abs(cheese.nx*pub.nx+cheese.nz*pub.nz)<.04)
  assert.deepEqual([pub.id,door.id,other.id],[9231,9232,9233])
  assert.equal(snack.b,door.b)
  assert.equal(other.retailEntry.door,door)
  assert.equal(other.retailEntry.tenant,door.tenants[0])
  assert.equal(other.tenants.length,0)
  assert.ok(Math.abs(dist(door,other.retailEntry.p)-7.6)<.01)
  for(const [d,name,n]of [[cheese,'Сернурский сырзавод','100'],[snack,'Шаурма','67В'],
    [pub,'Пивтека','100'],[door,'Русалка','67В']]){
    const a='улица Карла Либкнехта, '+n,t=d.tenants.find(v=>v.name===name)
    assert.equal(d.b.addr,a)
    assert.ok(contains(t.x,t.z,d.b),name)
    const mark=search(all,a+' '+name,d).find(r=>r.door===d)
    assert.ok(mark,name)
    const dest=targetFor(w,mark,d)
    assert.ok(dist(dest,d)<2.78)
    assert.ok(!w.blocked(dest.x,dest.z,.34),name)
    assert.ok(approachPath(w,d)?.path.length>=2)
  }
})
test('По обе стороны улицы проверяются время работы и все три крыльца',()=>{
  const p=pub.tenants[0],r=door.tenants[0]
  assert.ok(businessHours(r).listed&&businessHours(p).listed)
  let early=0
  for(let day=0;day<7;day++){
    const check=minutes=>venueHours(p,{day,minutes}).open
    if(check(720))early++
    assert.ok(!check(719)&&check(840)&&check(1319)&&!check(1320))
    assert.ok([0,47,719,1320,1439].every(minutes=>venueHours(r,{day,minutes}).open))
  }
  assert.equal(early,2)
  for(const d of [pub,door,other]){
    const s=d.stairs
    for(const offset of [-.35,0,.35]){
      let h=0
      for(let j=49;j>=0;j--){
        const q=s.at(offset,.53+j*.066)
        const y=w.floor(q.x,q.z,h)
        assert.ok(y>=h-.001&&y<h+.145,[d.id,j,h,y])
        assert.ok(!w.blocked(q.x,q.z,.28,y),[d.id,j])
        h=y
      }
      assert.ok(Math.abs(h-s.height)<.001)
    }
  }
  const front=edge(door.b.p,15)
  const p1=front.point(6,3.41)
  assert.ok(w.blocked(p1.x,p1.z,.26))
})
test('Оформление сырзавода остаётся на торце. В обеих детализациях видны отдельные вывески и крыльца',()=>{
  for(const detail of [false,true])for(const b of [pub.b,door.b]){
    const g=new District(w),signs=[]
    g.sign=(label,x,y,z,nx,nz)=>signs.push({label,x,y,z,nx,nz})
    building(g,b,detail)
    for(const q of g.batches.values())assert.ok(q.pos.every(Number.isFinite))
    if(b===pub.b){
      const taps=signs.find(s=>s.label==='ПИВ')
      assert.ok(taps&&dist(taps,pub)<.82)
      if(detail){
        const dairy=signs.find(s=>s.label.includes('СЫРЗАВОД'))
        assert.ok(dairy&&dist(dairy,cheese)<1.5)
        assert.ok(Math.abs(taps.nx*dairy.nx+taps.nz*dairy.nz)<.04)
      }
    }else{
      const names=signs.filter(s=>s.label==='РУСАЛКА')
      assert.equal(names.length,2)
      assert.ok(names.every(s=>Math.min(dist(s,door),dist(s,other))<1.17))
      assert.ok(signs.some(s=>s.label==='ШАУРМА'))
    }
  }
})
