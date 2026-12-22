import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {w,along} from '../tools/city41/access-core.mjs'
import {edge} from '../src/geo/blocks.js'
import {elevation} from '../src/geo/elevation.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {uraeva} from '../src/render/housing.js'
import {Batch} from '../src/render/mesh.js'
import {DistrictBatch} from '../src/render/district-batch.js'
import {Wall} from '../src/render/masonry.js'
import {boulevardWall} from '../src/render/uraeva-grades52.js'
import {nearbyWalks,overWalk} from '../src/render/entry-walk45.js'
import {approachPath} from '../src/geo/walk.js'

function deviation(e,points){
  let peak=0
  const alt=u=>{const p=e.point(u);return elevation(p.x,p.z)}
  for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j],A=alt(a),B=alt(b)
    for(let u=a;u<b;u+=.128)
      peak=Math.max(peak,Math.abs(A+(B-A)*(u-a)/(b-a)-alt(u)))
  }
  return peak
}

function profile(id,i,offset,meshes){
  const b=w.buildings[id],e=edge(b.p,i),rows=new Map()
  for(const p of meshes){
    for(let j=0;j<p.length;j+=3){
      const x=p[j]-e.x,z=p[j+2]-e.z,u=x*e.nz-z*e.nx,d=x*e.nx+z*e.nz
      if(u<-.001||u>e.length+.001||Math.abs(p[j+1])>.01||Math.abs(d)>.1)continue
      const k=Math.round(d*1000)
      if(!rows.has(k))rows.set(k,[])
      rows.get(k).push(u)
    }
  }
  const row=rows.get(offset)
  const name=b.addr+' / '+i
  assert.ok(row,name)
  const points=row.sort((a,b)=>a-b).filter((u,j,list)=>!j||u-list[j-1]>.005)
  assert.ok(Math.abs(points[0])<.001&&Math.abs(points.at(-1)-e.length)<.001,name)
  assert.ok(Math.max(...points.slice(1).map((u,j)=>u-points[j]))<=5.81,name)
  assert.ok(deviation(e,points)<.012,name)
}

test('Цоколи домов по Ураева, Петрова и Шумелёва следуют уклону под стеной',()=>{
  const root=new Group(),solid=new Batch()
  uraeva(solid,w,root)
  const meshes=[solid.pos,...root.children.map(o=>o.geometry.attributes.position.array)]
  assert.ok(meshes.reduce((n,m)=>n+m.length/3,0)<250000)
  for(const [id,i,d] of [[29756,6,0],[29756,6,18],[29757,5,0],[29757,5,18],[29759,20,0]])
    profile(id,i,d,meshes)
  for(const [id,i,d] of [[7403,2,25],[7411,0,25],[298,8,49],[208,0,0],[13115,5,61]]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],true)
    profile(id,i,d,[...g.batches.values()].map(q=>q.pos))
  }
})

test('Уклоны дорожек, заездов и двора Ураева, 5 без резких перепадов',()=>{
  for(const id of [63365,63364,63255,48869,48870,63299]){
    const s=w.segments[id]
    let rise=0
    for(const d of [0,.8,-.8]){
      let h
      for(let u=0;u<s.len;u+=.25){
        const p=along(s,u,d),y=elevation(p.x,p.z)
        if(h!==undefined)rise=Math.max(rise,Math.abs(y-h)/.25)
        h=y
      }
    }
    assert.ok(rise<.04,'дорожка '+id)
  }
  let tested=0
  for(const pad of w.sites.miraParking.areas){
    if(pad.x>2600)continue
    for(let i=0;i<pad.p.length/2;i++){
      const e=edge(pad.p,i)
      assert.ok(deviation(e,[0,e.length])<.016)
      tested++
    }
  }
  assert.ok(tested>=8)
})

test('Стена ЖК «Мирный» не даёт щелей на шве и совпадает с краем крыши',()=>{
  for(const [id,i] of [[29756,6],[29757,5],[29759,20]]){
    const b=w.buildings[id],e=edge(b.p,i),g=new DistrictBatch()
    const base=id===29759?3.12:0
    boulevardWall(new Wall(g,e.x,e.z,e.angle),0xeeeeee,e.length,base,b.h)
    const p=g.pos,idx=g.idx,segments=new Map()
    const key=j=>p[j]+','+p[j+1]+','+p[j+2]
    for(let k=0;k<idx.length;k+=3){
      const a=idx[k]*3,b=idx[k+1]*3,c=idx[k+2]*3
      const u=j=>(p[j]-p[a])*e.nz-(p[j+2]-p[a+2])*e.nx
      const v=j=>p[j+1]-p[a+1]+elevation(p[j],p[j+2])-elevation(p[a],p[a+2])
      assert.ok(u(b)*v(c)-u(c)*v(b)>.001)
      for(const [m,n] of [[a,b],[b,c],[c,a]]){
        const id=[key(m),key(n)].sort().join('|')
        if(!segments.has(id))segments.set(id,{m,n,count:0})
        segments.get(id).count++
      }
    }
    let roof=0
    for(const {m,n,count} of segments.values()){
      if(count===2)continue
      assert.equal(count,1)
      if(Math.abs(p[m+1]-b.h)<.001&&Math.abs(p[n+1]-b.h)<.001)roof++
      else if(Math.abs(p[m+1]-base)>.001||Math.abs(p[n+1]-base)>.001){
        // Apart from the skirting and eave the boundary has only two
        // vertical edges, both at the ends of the wall.
        const u=(p[m]-e.x)*e.nz-(p[m+2]-e.z)*e.nx
        assert.ok(Math.min(Math.abs(u),Math.abs(u-e.length))<.001)
        assert.equal(p[m],p[n])
        assert.equal(p[m+2],p[n+2])
      }
    }
    assert.equal(roof,1)
  }
})

test('На бульваре Ураева, 3 от тротуара к шести магазинам идёт мощение',()=>{
  const b=w.buildings[29759],g=new District(w)
  gradedBuilding(g,b,true)
  const mesh=g.batches.get('paving').pos
  for(let id=2108;id<=2113;id++){
    const d=w.doors[id],rows=nearbyWalks(w,d.x,d.z,14)
    assert.equal(d.b,b)
    const {path}=approachPath(w,d)
    for(const to of path){
      assert.ok(overWalk(rows,to.x,to.z),id)
      let found=false
      for(let j=0;j<mesh.length;j+=3)
        if(Math.hypot(mesh[j]-to.x,mesh[j+2]-to.z)<1.02)found=true
      assert.ok(found,id)
    }
  }
})

test('Петрова, 22Б. Газовая труба следует над окнами первого этажа',()=>{
  const b=w.buildings[298],e=edge(b.p,8),g=new District(w)
  gradedBuilding(g,b,true)
  const p=g.batches.get('details').pos,row=[]
  for(let j=0;j<p.length;j+=3){
    const x=p[j]-e.x,z=p[j+2]-e.z,u=x*e.nz-z*e.nx,d=x*e.nx+z*e.nz
    if(u<-.001||u>e.length+.001||Math.abs(d-.24)>.001||Math.abs(p[j+1]-3.541)>.04)continue
    row.push(u)
  }
  const points=row.sort((a,b)=>a-b).filter((u,j,list)=>!j||u-list[j-1]>.005)
  assert.ok(points.length>=14)
  assert.ok(Math.abs(points[0])<.001&&Math.abs(points.at(-1)-e.length)<.001)
  assert.ok(deviation(e,points)<.012)
})
