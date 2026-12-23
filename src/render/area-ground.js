import {promenade,earthChunks,zone} from './coast.js'
import {cutUnderpasses} from './quay-underpasses.js'
const areaMats={
  water:['river',0xd1e8fa,-.044,5],
  square:['paving',0xe8c9b0,-.021,3.8],parking:['tar',0xfbf3f0,-.027,6.2],
  park:['lawn',0xd3cd96,-.061,4.7],forest:['lawn',0x839656,-.078,6.2],
  grass:['lawn',0xc7d6a5,-.05,4.3],playground:['lawn',0xcbcf98,-.034,5],
  industrial:['tar',0xcbbbb3,-.081,6],sand:['sand',0xfff8e9,-.062,10],
  pitch:['lawn',0x76c095,-.041,5],farmland:['lawn',0xb7af85,-.069,8]
}

export function* groundShapes(shapes,p,far,r,addBoulevard){
    shapes.groundGrid={extent:{x:p.x,z:p.z,r:r+270}}
    shapes.surfExtent={x:p.x,z:p.z,r:far+221}
    shapes.canopy=[]
    yield* earthChunks(shapes,p,far+230)
    yield
    if(Math.hypot(p.x-2436,p.z+477)<r+180)addBoulevard(shapes)
    if(Math.hypot(p.x-1211,p.z+71)<r+290)promenade(shapes)
    yield
    let count=0
    for(const a of shapes.world.near(p.x,p.z,r+175,'areas')){
      const style=areaMats[a.type]
      if(style)zone(shapes,a,style)
      if(++count%12===0||a.type==='water')yield
    }
    const near=shapes.world.sites.underpasses?.filter(q=>Math.abs(p.x-q.x)<r+318&&Math.abs(p.z-q.z)<r+318)
    if(near?.length)cutUnderpasses(shapes,near)
    const cellar=shapes.world.sites.moduleStair60
    if(cellar&&Math.abs(p.x-cellar.x)<r+318&&Math.abs(p.z-cellar.z)<r+318)cutUnderpasses(shapes,[cellar])
}
