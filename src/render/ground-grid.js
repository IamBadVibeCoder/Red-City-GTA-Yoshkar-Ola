// Long street strips and OSM land polygons otherwise interpolate the height
// of their endpoints across entire neighbourhoods. Split at shared terrain
// cell boundaries, keeping colour, UV, winding and holes from triangulation.
const ground=new Set(['tar','paving','soil','ballast','lawn','sand','embankment','river','stripes','plaza','court','net','promenade','arenaFloor'])
export function terraceBatch(batch,kind,extent){
  for(const _ of terraceChunks(batch,kind,extent)){}
}

// The scene keeps the previous mesh until the last yield. A single
// shoreline or field can exceed the streaming budget even if there is
// just one input triangle. Limit both input and emitted work per slice.
export function* terraceChunks(batch,kind,extent){
  if(!ground.has(kind)||!batch.idx?.length)return
  const {pos:p,rgb:c,tex:t,idx:source}=batch
  const out=[],pending=[]
  let pause=2400
  const size=16
  const minX=extent?extent.x-extent.r:-Infinity,minZ=extent?extent.z-extent.r:-Infinity
  const maxX=extent?extent.x+extent.r:Infinity,maxZ=extent?extent.z+extent.r:Infinity
  function intersect(a,b,f){
    const i=a*3,j=b*3,k=p.length/3
    for(let n=0;n<3;n++){
      p.push(p[i+n]+f*(p[j+n]-p[i+n]))
      c.push(c[i+n]+f*(c[j+n]-c[i+n]))
    }
    t.push(t[2*a]+f*(t[2*b]-t[2*a]),t[2*a+1]+f*(t[2*b+1]-t[2*a+1]))
    return k
  }
  function split(poly){
    if(out.length>=pause){pending.push(poly);return}
    let x=Infinity,z=Infinity,X=-Infinity,Z=-Infinity
    for(const i of poly){
      x=Math.min(x,p[3*i]);X=Math.max(X,p[3*i])
      z=Math.min(z,p[3*i+2]);Z=Math.max(Z,p[3*i+2])
    }
    if(x>maxX||X<minX||z>maxZ||Z<minZ)return
    const a=Math.floor((x+.001)/size),b=Math.floor((X-.001)/size)
    const u=Math.floor((z+.001)/size),v=Math.floor((Z-.001)/size)
    if((a>=b&&u>=v)||Math.max(X-x,Z-z)<3.5){
      for(let i=2;i<poly.length;i++)out.push(poly[0],poly[i-1],poly[i])
      return
    }
    const axis=b-a>=v-u?0:2
    const cut=size*Math.ceil((axis===0?a+b:u+v)*.5)
    let prev=poly[poly.length-1],d=p[prev*3+axis]-cut
    const low=[],high=[]
    for(const i of poly){
      const e=p[i*3+axis]-cut
      if(e*d<0){
        const j=intersect(prev,i,d/(d-e))
        low.push(j);high.push(j)
      }
      if(e<=0)low.push(i)
      if(e>=0)high.push(i)
      d=e;prev=i
    }
    if(low.length>=3)split(low)
    if(high.length>=3)split(high)
  }
  const keep=batch.levelIndices||0
  for(let i=0;i<keep;i++)out.push(source[i])
  pause=out.length+2400
  for(let i=keep;i<source.length;i+=3){
    if(batch.anchored?.(source[i]))out.push(source[i],source[i+1],source[i+2])
    else split([source[i],source[i+1],source[i+2]])
    if(i>keep&&(i-keep)%3600===0)yield
    while(pending.length||out.length>=pause){
      yield
      pause=out.length+2400
      // Only a few unfinished siblings from this split can be present.
      const work=pending.splice(0)
      for(const poly of work)split(poly)
    }
  }
  batch.idx=out
}
