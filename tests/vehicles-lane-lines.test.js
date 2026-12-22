import {test} from 'node:test'
import assert from 'node:assert/strict'
import {paintLanes} from '../src/vehicles/lane-lines.js'
import {roadChunks} from '../src/render/road-tiles.js'

// Horizontal test geometry makes local t, width and side offsets directly
// observable. Test multiple virtual tiles and a real junction on each end.
function road(length,lanes=3,oneway=true){
  const a={x:0,z:0,links:[]},b={x:length,z:0,links:[]}
  const link={id:1,a,b,len:length,dx:1,dz:0,r:{drive:true,type:'primary',oneway,lanes,width:lanes*3.35}}
  for(const node of [a,b])node.links.push(link,{dx:0,dz:1,r:{drive:true,type:'secondary',width:13.4}})
  return link
}

function draw(segments,crossings=[]){
  const result=[]
  const group={use(name){
    assert.equal(name,'stripes')
    return {strip(tint,start,z,end,Z,width,y,repeat,pad,side){
      result.push({start,end,side,z,Z,width})
    }}
  },world:{near:(x,z,d,kind)=>kind==='crossings'?crossings:[]}}
  for(const s of segments)paintLanes(group,s,.013)
  return result.sort((a,b)=>a.start-b.start||a.side-b.side)
}

test('Прерывистая линия сохраняет координаты, ритм и смещение на границе тайлов',()=>{
  const s=road(1472),paths=roadChunks(s)
  assert.ok(paths.length>8)
  const crossings=[{x:165,z:0},{x:464,z:0},{x:1292,z:5}]
  const a=draw([s],crossings),b=draw(paths,crossings)
  assert.equal(a.length,b.length)
  assert.ok(a.length>300)
  for(const [i,dash] of b.entries()){
    for(const k of ['start','end','side'])assert.ok(Math.abs(a[i][k]-dash[k])<1e-6)
    assert.ok(dash.start>6.7&&dash.end<s.len-6.7)
    assert.ok(Math.abs(Math.abs(dash.side)-1.675)<1e-6)
    assert.equal(dash.z,0)
    assert.equal(dash.Z,0)
    for(const c of crossings)assert.ok(dash.end<c.x-2.7||dash.start>c.x+2.7)
  }
  assert.equal(paths[0].a,s.a)
  assert.equal(paths.at(-1).b,s.b)
  assert.deepEqual([s.a.x,s.a.z,s.b.x,s.b.z],[0,0,1472,0])
})

test('Узкие, двусторонние и не размеченные в данных улицы не получают дополнительных полос',()=>{
  assert.equal(draw([road(80,1)]).length,0)
  assert.equal(draw([road(80,4,false)]).length,0)
  const short=road(80,3)
  short.r.width=6.9
  assert.equal(draw([short]).length,0)
  delete short.r.lanes
  assert.equal(draw([short]).length,0)
  for(const count of [2,3,4]){
    const all=draw([road(80,count)])
    assert.equal(new Set(all.map(a=>a.side)).size,count-1)
  }
})
