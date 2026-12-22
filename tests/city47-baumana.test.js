import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,stream} from '../tools/city41/access-core.mjs'
import {forestTile} from '../src/geo/wood.js'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import greenery from '../src/geo/baumana-gardens47.json' with {type:'json'}
import trim from '../src/geo/baumana-court47.json' with {type:'json'}

test('Баумана, 11 и 11А. Два ряда деревьев оставляют свободный въезд с Йывана Кырли',()=>{
  let probes=0
  stream({x:-2668,z:-910})
  for(const i of [25708,25709,25710,25711]){
    const s=w.segments[i]
    for(let n=0;n<=Math.ceil(s.len/.15);n++){
      const u=Math.min(s.len,n*.15)
      for(const d of [-.68,0,.68]){
        const x=s.a.x+s.dx*u-s.dz*d,z=s.a.z+s.dz*u+s.dx*d
        const msg=[s.id,x,z].join(' ')
        assert.ok(!w.blocked(x,z,1.08,0,true),msg)
        assert.ok(!fixtures.at(x,z,1.08),msg)
        assert.ok(w.clearance(x,z,1.08)>2.58,msg)
        probes++
      }
    }
  }
  assert.ok(probes>2200)
  for(const [id,x,z,h,kind,species] of greenery.tall){
    const t=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    const p=(h>0?t.plants:t.gardens).find(p=>p.x===x&&p.z===z)
    assert.equal(p?.id,id,x+' '+z)
    assert.equal(p.avenue,species)
    if(p.tree)for(const car of w.near(x,z,8,'parking'))
      assert.ok(!insideCar(p,{...car,variant:2},.48))
  }
})

test('Баумана, 11. Ограда вдоль газона прерывается у магазинов, асфальт доходит до стоянки',()=>{
  const b=w.buildings[1020]
  assert.equal(w.sites.baumanaCourt.length,8)
  for(const i of [7413,7414,7415,7416,7417,7418,7419,7420]){
    const q=w.parking[i]
    assert.equal(w.courtSurface(q.x,q.z),'tar')
  }
  for(const [a,b,c,d]of trim.rails){
    const x=(a+c)/2,z=(b+d)/2
    stream({x,z})
    assert.equal(fixtures.at(x,z,.12)?.kind,'edging')
  }
  assert.equal(w.courtSurface(-2695.6,-863.6),'stone')
  for(const d of [...b.doors,...w.buildings[978].doors]){
    const q=approachPath(w,d)
    assert.ok(q?.road&&q.path.length>0,String(d.id))
  }
})
