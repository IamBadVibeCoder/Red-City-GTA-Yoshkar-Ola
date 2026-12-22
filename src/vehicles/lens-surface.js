// A stamped bumper and a separate lens have different tessellation.
// Find the metal directly below a broken lamp in local projection so
// that the glass edges remain in contact after both have been deformed.
// The query runs on a damage revision, never on a frame tick.
export function seatBrokenLamps(data,car){
  if(car.lightsOut&12)seatOnSide(data,car.lightsOut,1)
  if(car.lightsOut&3)seatOnSide(data,car.lightsOut,-1)
}

function seatOnSide(data,mask,side){
  const mesh=data.body.geometry,triangles=mesh.index?.array
  if(!triangles)return
  const body=mesh.attributes.position.array
  const lamps=data.lamps.geometry.attributes.position
  const lens=lamps.array,refs=[]
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,z0=Infinity
  function register(start,end){
    for(let i=start*3;i<end*3;i+=3){
      const x=lens[i],y=lens[i+1],z=side*lens[i+2]
      if(z<=0)continue
      x0=Math.min(x0,x);x1=Math.max(x1,x)
      y0=Math.min(y0,y);y1=Math.max(y1,y)
      z0=Math.min(z0,z)
      refs.push(i)
    }
  }
  for(const g of data.lamps.groups){
    if(g.index<0||(g.index>=2)!==(side>0)||!(mask&1<<g.index)||
      g.key==='mark'||g.key==='taxi'||g.key==='red'||g.key==='blue')continue
    register(g.start,g.end)
  }
  const tail=data.lamps.tailPlate,plate=tail==null?null:side>0?tail:tail-4
  if(plate!=null)register(plate,plate+4)
  if(!refs.length)return
  for(let i=0;i<triangles.length;i+=3){
    const a=3*triangles[i],b=3*triangles[i+1],c=3*triangles[i+2]
    const az=side*body[a+2],bz=side*body[b+2],cz=side*body[c+2]
    if(Math.max(az,bz,cz)<z0)continue
    const xa=body[a],xb=body[b],xc=body[c]
    const left=Math.min(xa,xb,xc),right=Math.max(xa,xb,xc)
    if(right<x0||left>x1)continue
    const ya=body[a+1],yb=body[b+1],yc=body[c+1]
    const low=Math.min(ya,yb,yc),high=Math.max(ya,yb,yc)
    if(high<y0||low>y1)continue
    const det=(yb-yc)*(xa-xc)+(xc-xb)*(ya-yc)
    if(Math.abs(det)<1e-8)continue
    for(const j of refs){
      const x=lens[j],y=lens[j+1]
      if(x<left||x>right||y<low||y>high)continue
      const u=((yb-yc)*(x-xc)+(xc-xb)*(y-yc))/det
      const v=((yc-ya)*(x-xc)+(xa-xc)*(y-yc))/det
      if(u<0||v<0||u+v>1)continue
      const dz=cz+u*(az-cz)+v*(bz-cz)-side*lens[j+2]
      const gap=plate!=null&&j>=plate*3?.013:.005
      if(dz> -gap&&dz<.132)lens[j+2]+=side*(dz+gap)
    }
  }
  // A plate can bend along its width. Keep the two vertical edges
  // straight even where the bumper ends just above its lower anchors.
  if(plate!=null){
    const a=plate*3+2
    lens[a]=lens[a+9]=side*Math.max(side*lens[a],side*lens[a+9])
    lens[a+3]=lens[a+6]=side*Math.max(side*lens[a+3],side*lens[a+6])
  }
  lamps.needsUpdate=true
}
