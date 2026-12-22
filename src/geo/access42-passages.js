// The path through Зарубина 42/44 is the common edge of two OSM
// footprints. The panorama shows an open ground-floor corridor beside
// the Ozon door. Keep the upper walls and every registered portal fixed.
export function zarubinaPassage(w,box){
  const s=w.segments[93066],left=w.buildings[12150],right=w.buildings[12887]
  if(!s||s.r.type!=='footway'||left?.addr!=='улица Зарубина, 44'||right?.addr!=='улица Зарубина, 42')return
  const sides=[[left,0,s.a,s.b],[right,4,s.b,s.a]]
  for(const [{p},i,a,b] of sides){
    if(p[i*2]!==a.x||p[i*2+1]!==a.z||p[i*2+2]!==b.x||p[i*2+3]!==b.z)return
  }
  const base=3.72,half=1.48
  // The mapped footway continues across the whole covered floor.
  s.r.width=half*2
  for(const [house,index,a,b] of sides){
    const q=house.p.slice(),i=index*2
    // Intersect the parallel inner wall with the existing side facades.
    // The turns at the two ends are close to but not exactly 90 degrees.
    function move(u,v){
      const dx=q[v]-q[u],dz=q[v+1]-q[u+1]
      const t=half/Math.abs(s.dx*dz-s.dz*dx)
      q[u]+=t*dx
      q[u+1]+=t*dz
    }
    move(i,(i+q.length-2)%q.length)
    move(i+2,(i+4)%q.length)
    const p=[a.x,a.z,b.x,b.z,q[i+2],q[i+3],q[i],q[i+1]]
    const over={...box(p),p,base,h:house.h}
    house.zarubina={index,half}
    house.groundWings=[{p:q,...box(q),h:base}]
    house.upperVias=[over]
    w.layers.ceilings.insert(over,over.left,over.top,over.right,over.bottom,5)
  }
  // Paved forecourt between the pickup point steps and the sidewalk.
  const {x,z}=s.a
  const p=[]
  for(const [u,d] of [[-16,0],[4,0],[4,6.21],[-16,6.21]]){
    p.push(x-u*s.dz-d*s.dx,z+u*s.dx-d*s.dz)
  }
  const apron={...box(p),p,id:w.areas.length,type:'square'}
  w.areas.push(apron)
  w.layers.areas.insert(apron,apron.left,apron.top,apron.right,apron.bottom,5)
}
