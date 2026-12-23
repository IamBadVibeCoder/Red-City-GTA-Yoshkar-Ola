import {Group} from 'three'
import {AreaBatch} from './area-surface.js'
import {RoadInk} from './road-ink73.js'
import {groundShapes} from './area-ground.js'
import {terraceBatch} from './ground-grid.js'

function merge(group,boulevard){
  group.canopy=boulevard.canopy
  for(const [name,source] of boulevard.batches){
    const target=group.use(name),offset=target.pos.length/3
    for(const k of ['pos','tex','rgb'])for(const n of source[k])target[k].push(n)
    for(const i of source.idx)target.idx.push(i+offset)
  }
}

export function buildAreas(cache,{id,p,far,r,sites,added,order,boulevard}){
  const start=performance.now()
  if(boulevard)cache.boulevard=boulevard
  for(const a of added)cache.set(a.id,a)
  const list=order.map(i=>cache.get(i))
  sites.square=cache.get(sites.square)
  const group={batches:new Map(),world:{sites,near:()=>list},use(name){
    if(!this.batches.has(name))this.batches.set(name,name==='stripes'?new RoadInk():new AreaBatch())
    return this.batches.get(name)
  }}
  for(const _ of groundShapes(group,p,far,r,g=>merge(g,cache.boulevard))){}
  const target=new Group(),meshes=[],buffers=[]
  for(const [name,batch] of group.batches){
    terraceBatch(batch,name,group.groundGrid.extent)
    if(!batch.pos.length)continue
    if(batch instanceof AreaBatch){
      for(const _ of batch.buildSurface({name},target,false)){}
    }else batch.build({name},target)
    const g=target.children.at(-1).geometry
    const arrays={},index=g.index.array
    buffers.push(index.buffer)
    for(const [key,attr] of Object.entries(g.attributes)){
      arrays[key]=[attr.array,attr.itemSize]
      buffers.push(attr.array.buffer)
    }
    const sphere=g.boundingSphere
    meshes.push({name,arrays,index,center:sphere.center.toArray(),radius:sphere.radius})
  }
  const bytes=buffers.reduce((sum,b)=>sum+b.byteLength,0)
  return {data:{id,meshes,canopy:group.canopy,bytes,ms:performance.now()-start},buffers}
}
