import {deckSkin} from '../geo/road-deck.js'

// One continuous ribbon across each carriageway. The reference axis is
// the first OSM road, not the centre of the structure. On Voznesensky
// the other road moves almost a metre sideways over the crossing.
export function roadPaving(group,s){
  const w=group.world,b=w.sites.roadBridges[s.r.river]
  if(!b||s.r!==w.roads[b.id])return
  const road=group.use('tar'),sidewalk=group.use('paving'),paint=group.use('stripes')
  const {left,right,outer,length:L}=b
  const crown=(outer[0]+outer[1])*.5
  const p=(t,v,dy)=>[b.x0+t*b.c-v*b.s,b.deck(t,v)+deckSkin+dy,b.z0+t*b.s+v*b.c]
  const n=Math.ceil(L/2.1)
  const strip=(g,tint,a,d,repeat,dy=0)=>{
    if(d-a<.001)return
    const columns=Math.ceil((d-a)/4.3)
    const step=(d-a)/columns
    for(let k=0;k<columns;k++){
      const v=a+step*k,q=v+step
      for(let j=0;j<n;j++){
        const t=L*j/n,u=L*(j+1)/n
        g.quad(tint,p(t,v,dy),p(t,q,dy),p(u,q,dy),p(u,v,dy),
          [v/repeat,t/repeat,q/repeat,t/repeat,q/repeat,u/repeat,v/repeat,u/repeat])
      }
    }
  }
  strip(sidewalk,0xd1cdc3,left,outer[0]-.265,3.3)
  strip(sidewalk,0xb6b0a7,outer[0]-.265,outer[0],3.3)
  strip(sidewalk,0xb6b0a7,outer[1],outer[1]+.265,3.3)
  strip(sidewalk,0xd1cdc3,outer[1]+.265,right,3.3)
  const asphalt=(a,d)=>{
    if(a<crown&&d>crown){
      strip(road,0xd9dfe5,a,crown,4.7)
      strip(road,0xd9dfe5,crown,d,4.7)
    }else strip(road,0xd9dfe5,a,d,4.7)
  }
  if(b.gap){
    asphalt(outer[0],b.median-b.gap*.5)
    asphalt(b.median+b.gap*.5,outer[1])
  }else asphalt(outer[0],outer[1])
  for(const id of b.ways){
    const r=w.roads[id]
    if(!r.drive)continue
    const pts=r.p
    const local=i=>(pts[i+1]-b.z0)*b.c-(pts[i]-b.x0)*b.s
    const forward=(pts[2]-pts[0])*b.c+(pts[3]-pts[1])*b.s>0
    const a=local(forward?0:2),d=local(forward?2:0)
    const line=(t,u,offset,half,tint)=>{
      const v=a+(d-a)*t/L+offset,q=a+(d-a)*u/L+offset
      paint.quad(tint,p(t,v-half,.012),p(t,v+half,.012),p(u,q+half,.012),p(u,q-half,.012))
    }
    for(const sign of [-1,1])for(let i=0;i<n;i++)
      line(L*i/n,L*(i+1)/n,sign*(r.width*.5-.24),.0595,0xcac6b8)
    for(let i=1;i<r.lanes;i++)for(let t=2.73;t<L-3.61;t+=8.2){
      const offset=r.width*(i/r.lanes-.5)
      line(t,t+1.705,offset,.068,0xf4eee1)
      line(t+1.705,t+3.41,offset,.068,0xf4eee1)
    }
  }
}
