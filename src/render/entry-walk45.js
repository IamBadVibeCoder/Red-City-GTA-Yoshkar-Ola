import {entryStrips,walkOverlap} from '../geo/entry-walk53.js'
export {nearbyWalks,overWalk} from '../geo/entry-walk53.js'

export function entryWalk(g,d,b,porch){
  const entry=porch?b.doors.find(v=>v.porch===d):d
  if(entry)g.inspectPaving?.(entry,d)
  for(const {a,b:end,width} of entryStrips(g.world,entry,d)){
    g.use('paving').strip(porch?0xd4c8ad:0xe9d8bd,a.x,a.z,end.x,end.z,width,
      .0017+(entry.id%7)*.00039,3.911,walkOverlap)
  }
}
