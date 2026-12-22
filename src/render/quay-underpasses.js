import {passage} from '../geo/quay-underpasses.js'
import {Wall} from './masonry.js'

const {half,bottom,steps,roof}=passage
const stone=0x9a9286,trim=0x726b60,rail=0x47535a
export function underpassMesh(g,q,detail){
  const f=new Wall(g.use('plain'),q.x,q.z,q.b.angle)
  const {min,max,left,right}=q
  const centre=(left+right)*.5,width=2*half,len=right-left
  f.box(0x887968,0,bottom-.083,centre,width,.214,len+.02)
  f.box(0x797774,0,roof+.078,centre,width,.156,len)
  for(const side of [-1,1]){
    const x=half*side
    f.box(0xa6a39b,x,(bottom+roof)*.5,centre,.2,roof-bottom+.16,len)
    f.box(0x565654,x-.103*side,bottom+.113,centre,.037,.234,len)
    for(let i=0;i<Math.floor(len/4);i++){
      const d=(i+.5)*len/Math.floor(len/4)+left
      f.box(0xbbb5a2,x-.117*side,roof-.19,d,.079,.14,.765)
      f.box(0xffecc8,x-.159*side,roof-.19,d,.036,.097,.72)
      if(detail)f.box(0x7d7772,x-.108*side,(bottom+roof)*.5,d-1,.034,roof-bottom,.041)
    }
  }
  for(const [a,b] of [[min,left],[max,right]]){
    const step=(b-a)/steps
    for(let i=0;i<steps;i++){
      const y=bottom*(i+.48)/steps
      f.box(stone,0,y-.123,a+step*(i+.5),width,.294,Math.abs(step)+.004)
      if(detail)f.box(0xbdb4a6,0,y+.031,a+step*(i+.94),width,.019,.042)
    }
    for(const side of [-1,1]){
      const x=side*half,d=Math.abs(b-a)
      f.box(trim,x,(bottom+.08)*.5,(a+b)*.5,.206,.28-bottom,d)
      f.box(0xbab5a8,x,.18,(a+b)*.5,.235,.09,d)
      const n=Math.ceil(d/1.53)
      for(let i=0;i<=n;i++)f.box(rail,x,.613,a+i*step*steps/n,.07,.921,.068)
      for(const h of [.48,1.04])f.box(rail,x,h,(a+b)*.5,.084,.061,d)
      const grip=x-.16*side
      f.bar(0xa5aaa0,[grip,.914,a],[grip,.914+bottom,b],.043)
      if(detail)for(let i=0;i<=n;i++)f.box(rail,x-.08*side,.914+bottom*i/n,a+i*step*steps/n,.176,.042,.044)
    }
  }
}

// Cut the two stair mouths out of each overlapping ground surface. Polygon
// clipping happens once while the tile is built; no discard shader or live
// stencil buffer. Interpolate the original material, tint and UV coordinates.
const ground=new Set(['lawn','embankment','soil','paving','tar','promenade','plaza','stripes','court'])
export function cutUnderpasses(g,near){
  if(!near.length)return
  for(const [kind,batch] of g.batches){
    if(!ground.has(kind)||!batch.idx.length)continue
    for(const q of near)clip(batch,q)
  }
}
function clip(batch,q){
  const half=q.half??passage.half
  const {pos:p,rgb:c,tex:t,idx:source}=batch
  const [lo,top,hi,end]=q.extent
  const {c:cos,s:sin}=q.b
  const u=i=>(p[3*i]-q.x)*cos+(p[3*i+2]-q.z)*sin
  const v=i=>(p[3*i+2]-q.z)*cos-(p[3*i]-q.x)*sin
  const apertures=q.apertures??[[q.min,q.left+.19],[q.right-.19,q.max]]
  function point(a,b,f){
    const k=p.length/3
    for(let n=0;n<3;n++){
      p.push(p[3*a+n]+(p[3*b+n]-p[3*a+n])*f)
      c.push(c[3*a+n]+(c[3*b+n]-c[3*a+n])*f)
    }
    for(let n=0;n<2;n++)t.push(t[2*a+n]+(t[2*b+n]-t[2*a+n])*f)
    batch.interpolateSupport?.(k,a,b,f)
    return k
  }
  const plan=apertures.map(([a,b])=>[i=>half+u(i),i=>half-u(i),i=>v(i)-a,i=>b-v(i)])
  function trim(poly,axes,result){
    for(const axis of axes){
      const keep=[],cut=[]
      let i=poly.at(-1),d=axis(i)
      for(const j of poly){
        const e=axis(j)
        if(d*e<0){
          const k=point(i,j,d/(d-e))
          keep.push(k);cut.push(k)
        }
        if(e<=0)keep.push(j)
        if(e>=0)cut.push(j)
        d=e;i=j
      }
      if(keep.length>2)result.push(keep)
      if(cut.length<3)return
      poly=cut
    }
  }
  const out=[]
  let last=0
  for(let i=0;i<source.length;i+=3){
    const a=source[i],b=source[i+1],d=source[i+2]
    if(Math.min(p[3*a+1],p[3*b+1],p[3*d+1])>.104||
       Math.max(p[3*a],p[3*b],p[3*d])<lo||Math.min(p[3*a],p[3*b],p[3*d])>hi||
       Math.max(p[3*a+2],p[3*b+2],p[3*d+2])<top||Math.min(p[3*a+2],p[3*b+2],p[3*d+2])>end)continue
    if(Math.max(u(a),u(b),u(d))< -half||Math.min(u(a),u(b),u(d))>half)continue
    const l=Math.min(v(a),v(b),v(d)),h=Math.max(v(a),v(b),v(d))
    let pieces
    for(const [j,[m,n]] of apertures.entries()){
      if(h<m||l>n)continue
      const result=[]
      for(const poly of pieces||[[a,b,d]])trim(poly,plan[j],result)
      pieces=result
    }
    if(!pieces)continue
    for(let j=last;j<i;j++)out.push(source[j])
    last=i+3
    for(const poly of pieces)for(let j=2;j<poly.length;j++)out.push(poly[0],poly[j-1],poly[j])
  }
  if(!last)return
  for(let i=last;i<source.length;i++)out.push(source[i])
  batch.idx=out
}
