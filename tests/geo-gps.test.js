import {test} from 'node:test'
import assert from 'node:assert/strict'
import {networkSteps} from '../src/geo/route.js'
import {World} from '../src/geo/index.js'
import data from '../public/data/world.json' with {type:'json'}

// Independent reference. The old breadth-first walk remains useful to
// check the identity and order of all drivable islands in the OSM data.
function walk(nodes) {
  const component = new Uint32Array(nodes.length)
  const queue = []
  let current = 0, largest = 0, main = 0
  for (const first of nodes) {
    if (component[first.id] || !first.links.some(s => s.r.drive)) continue
    queue.length = 0
    queue.push(first)
    component[first.id] = ++current
    for (let i = 0; i < queue.length; i++) {
      const n = queue[i]
      for (const s of n.links) {
        if (!s.r.drive) continue
        const adjacent = s.a === n ? s.b : s.a
        if (!component[adjacent.id]) {
          component[adjacent.id] = current
          queue.push(adjacent)
        }
      }
    }
    if (queue.length > largest) {
      largest = queue.length
      main = current
    }
  }
  return {component,main}
}

function verify({nodes,segments,network}){
  const before=walk(nodes)
  if(!network){
    const it=networkSteps(nodes.length,segments)
    const stages=[]
    for(;;){
      const step=it.next()
      if(step.done){network=step.value;break}
      stages.push(step.value)
    }
    assert.deepEqual(stages,stages.slice().sort((a,b)=>a-b))
  }
  assert.equal(network.main,before.main)
  assert.deepEqual(network.component,before.component)
  assert.ok(network.parent.every(x=>x===0)&&network.stamps.every(x=>x===0))
  return network
}

function synthetic(n,edges){
  const nodes=Array.from({length:n},(_,id)=>({id,links:[]}))
  const segments=edges.map(([i,j,drive=true])=>{
    const a=nodes[i],b=nodes[j],s={a,b,r:{drive}}
    a.links.push(s)
    b.links.push(s)
    return s
  })
  return verify({nodes,segments})
}
test('GPS component labels and A* buffers on the entire map match the breadth-first traversal',()=>{
  verify(new World(data))
})
test('Stable ties, node zero, loops, reversed edges, islands connected by footpath',()=>{
  const {main,component}=synthetic(9,[[5,4],[5,6],[1,0],[0,2],[0,1],[2,4,false],[3,7,false],[8,8]])
  assert.equal(main,1)
  assert.deepEqual([...component],[1,1,1,0,2,2,2,0,3])
  assert.equal(synthetic(3,[[0,1,false]]).main,0)
})
test('Long reversed chain split across work slices links to the larger of two small islands',()=>{
  const links=Array.from({length:30000},(_,i)=>[30005-i,30004-i])
  links.push([0,2],[1,3],[3,4],[4,5])
  assert.equal(synthetic(30006,links).main,2)
})
