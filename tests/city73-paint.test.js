import {paintFork,median,forkCut} from '../src/render/road-forks73.js'
import {cutUnderpasses} from '../src/render/quay-underpasses.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Batch} from '../src/render/mesh.js'
import {RoadInk} from '../src/render/road-ink73.js'
import {terraceBatch} from '../src/render/ground-grid.js'
import {roadChunks,stripChunk} from '../src/render/road-tiles.js'
import {paintLanes,paintTwoWay} from '../src/vehicles/lane-lines.js'
import {course,paintRun} from '../src/render/stripe-flow.js'
import {edges} from '../src/render/streets.js'
import {World} from '../src/geo/index.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const close=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`)
function segment(a,b,id,lanes=2,oneway=false){
  const len=Math.hypot(b.x-a.x,b.z-a.z)
  const s={a,b,id,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,r:{drive:true,type:'primary',speed:60,width:3.35*lanes,lanes,oneway}}
  a.links.push(s)
  b.links.push(s)
  return s
}
const node=(x,z=0)=>({x,z,links:[]})

test('Разворот исходной линии OSM и короткие звенья не меняют частоту штрихов',()=>{
  const a=node(0),b=node(20.3),c=node(25),d=node(26.1),e=node(75)
  const roads=[segment(a,b,1),segment(c,b,2),segment(c,d,3),segment(d,e,4)]
  const list=[],paint={strip(t,x,z,X,Z){list.push([Math.min(x,X),Math.max(x,X)])}}
  const g={world:{near:()=>[]},use:()=>paint}
  for(const s of roads.reverse())paintTwoWay(g,s,.013)
  const sorted=list.sort(([x],[y])=>x-y)
  const spans=[]
  for(const row of sorted){
    if(spans.length&&Math.abs(spans.at(-1)[1]-row[0])<1e-5)spans.at(-1)[1]=row[1]
    else spans.push(row)
  }
  assert.equal(spans.length,9)
  for(const [i,[start,end]] of spans.entries()){
    close(start,3.55+i*8)
    close(end-start,2)
  }
})
test('У расширения до пяти полос совпадают края, а при пересечении с главной улицей разметка прерывается',()=>{
  const a=node(0),b=node(50),c=node(90,2),d=node(140,4),e=node(90,60)
  const s=segment(a,b,1,4,true),r=segment(b,c,2,5,true)
  segment(c,d,3,5,true)
  segment(c,e,4)
  assert.equal(course(w,r).a,s)
  assert.equal(course(w,r).b,null)
  for(const sign of [-1,1]){
    const points=[]
    for(const road of [s,r]){
      const paint={strip(t,x,z,X,Z,width,y,repeat,pad,side){
        const dx=X-x,dz=Z-z,l=Math.hypot(dx,dz)
        const move=(x,z)=>[x-dz*side/l,z+dx*side/l]
        points.push([move(x,z),move(X,Z)])
      }}
      paintRun({world:w},road,paint,0xbdb9a6,.021,0,road.len,sign*(road.r.width*.5-.24),true)
    }
    const ends=points.flat().filter(([x])=>Math.abs(x-50)<1)
    assert.equal(ends.length,2)
    close(ends[0][0],ends[1][0]);close(ends[0][1],ends[1][1])
  }
  const lines=new Set()
  paintLanes({world:{near:()=>[]},use:()=>({strip(t,x,z,X,Z,d,y,k,p,side){
    const u=(x-b.x)*r.dx+(z-b.z)*r.dz
    if(u>15)lines.add(side.toFixed(2))
    assert.ok(u<r.len-3.35)
  }})},r,.013)
  assert.equal(lines.size,4)
})

test('На Тенистой и Воинов краска использует все три опоры именно своего участка покрытия',()=>{
  let checked=0
  for(const id of [21423,36406,59728,63992,6330,65651])for(const s of roadChunks(w.segments[id])){
    const {a,b,r}=s,tar=new Batch(),ink=new RoadInk(),pad=Math.min(r.width*.24,1.35)
    // An ordinary unprojected marking before and after the anchored batch.
    const extra=()=>ink.strip(0xffffff,11,0,23,0,.1,.015)
    extra()
    if(s.source)stripChunk(tar,s,0xffffff,r.width,.013,4.7,pad,0)
    else tar.strip(0xffffff,a.x,a.z,b.x,b.z,r.width,.013,4.7,pad)
    ink.over(tar,0)
    const group={use:()=>ink,world:w}
    edges(group,s,false,.013)
    if(r.oneway)paintLanes(group,s,.013)
    else paintTwoWay(group,s,.013)
    ink.release()
    extra()
    terraceBatch(ink,'stripes')
    terraceBatch(tar,'tar')
    const anchors=new Set()
    for(let i=0;i<tar.idx.length;i+=3){
      const points=tar.idx.slice(i,i+3).flatMap(j=>[tar.pos[3*j],tar.pos[3*j+2]])
      anchors.add(points.join())
    }
    const geo=ink.geometry()
    for(const key of ['rcBaseA','rcBaseB'])assert.equal(geo.attributes[key].count,geo.attributes.position.count)
    assert.equal(ink.anchored(0),false)
    for(let i=0;i<ink.idx.length;i+=3){
      let last
      for(const j of ink.idx.slice(i,i+3)){
        if(!ink.anchored(j))continue
        const [ax,az,bx,bz]=ink.baseA.slice(j*4,j*4+4)
        const [cx,cz,u,v]=ink.baseB.slice(j*4,j*4+4)
        const key=[ax,az,bx,bz,cx,cz].join()
        assert.ok(anchors.has(key))
        if(last)assert.equal(last,key)
        last=key
        assert.ok(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)
        close(ax+u*(bx-ax)+v*(cx-ax),ink.pos[j*3])
        close(az+u*(bz-az)+v*(cz-az),ink.pos[j*3+2])
        checked++
      }
    }
    geo.dispose()
  }
  assert.ok(checked>1500)
})

test('На развилках отсекается разметка внутри встречной ветки и закрыты внешние углы асфальта',()=>{
  let nodes=0,fillets=0
  for(const s of w.segments){
    if(!s.r.drive||s.r.oneway||s.r.width<6||s.len<8||s.r.bridge)continue
    for(const node of [s.a,s.b]){
      if(node.links.length<3)continue
      const arms=node.links.filter(o=>o!==s&&o.r.drive&&o.r.type!=='service'&&o.r.type!=='track')
      if(arms.length<2||arms.length>4||
        arms.some(q=>!q.r.oneway||q.r.bridge||q.len<8||(q.dx*s.dx+q.dz*s.dz)*(q.a===node?1:-1)*(s.b===node?1:-1)<.91)||
        !arms.some(o=>o.a===node)||!arms.some(o=>o.b===node))continue
      nodes++
      const tar=new Batch(),ink=new RoadInk()
      const group={use:()=>ink,world:w,groundGrid:{}}
      paintFork(group,s,.013,tar,0xd9dfe5)
      assert.ok(tar.pos.every(Number.isFinite)&&ink.pos.every(Number.isFinite))
      fillets+=tar.idx.length/6
      for(const q of arms)for(const sign of [-1,1]){
        const t=forkCut(q,node,sign*(q.r.width*.5-.24),true)
        assert.ok(t>=0&&t<=q.len)
      }
      if(s.id===65651){
        assert.equal(tar.idx.length,12)
        for(const q of arms.filter(o=>o.id===21208||o.id===60569)){
          assert.ok(forkCut(q,node,-3.26,true)>39)
          const stroke=[]
          median({world:w,use:()=>({strip:(...args)=>stroke.push(args)})},q,.013)
          assert.equal(stroke.length,1)
          const [,x,z,X,Z]=stroke[0]
          close(Math.hypot(x-node.x,z-node.z),.15)
          assert.ok(Math.hypot(X-node.x,Z-node.z)>40)
        }
      }
    }
  }
  assert.ok(nodes>=40&&fillets>=40,`${nodes} узлов и ${fillets} клиньев`)
})

test('У выходов из подземных переходов сохраняется привязка краски при обрезке проёма',()=>{
  const tar=new Batch(),ink=new RoadInk()
  tar.strip(0xffffff,-15,2,15,2,7,.013)
  ink.over(tar,0)
  ink.strip(0xffffff,-15,2,15,2,.15,.024)
  ink.release()
  const original=ink.pos.length
  cutUnderpasses({batches:new Map([['stripes',ink]])},[{
    x:4,z:2,b:{c:1,s:0},extent:[2,0,6,4],half:2,apertures:[[-2,2]]
  }])
  assert.ok(ink.pos.length>original)
  for(const i of ink.idx)assert.ok(ink.anchored(i))
})
