// Irregular gravel drives may bend or have islands. Triangulate their
// complete outline, then project its short axis into the gravel atlas band.
// Keep V continuous across all triangles. The road surface repeats along V.
function gravel(batch,pad){
  const first=batch.tex.length
  batch.horizontal(0xe4e2df,pad,-.001)
  const {left,right,top,bottom}=pad
  const wide=right-left>bottom-top
  const width=Math.max(.001,wide?bottom-top:right-left)
  for(let i=first;i<batch.tex.length;i+=2){
    const x=batch.tex[i]-left,z=-batch.tex[i+1]-top
    batch.tex[i]=.532+.186*(wide?z:x)/width
    batch.tex[i+1]=(wide?x:z)/8.35
  }
}

// Ground faces are tessellated by the same relief grid as roads. Aprons
// cover the rectangular verge (-.006), below the main carriageway (.013).
export function courtAprons(g,x,z,within,detail){
  for(const pad of g.world.near(x,z,96,'courtAprons')){
    if(!within(pad.x,pad.z))continue
    if(pad.material==='grit'&&(pad.p.length!==8||pad.holes?.length))gravel(g.use('soil'),pad)
    else if(pad.material==='grit'){
      // Four corners in strip order, across the centre of the gravel
      // lane in the road-soil atlas. Repeat along the parking row.
      const {p}=pad,pt=i=>[p[i],-.001,p[i+1]]
      const n=Math.hypot(p[6]-p[0],p[7]-p[1])/8.35
      g.use('soil').quad(0xe4e2df,pt(0),pt(2),pt(4),pt(6),[.532,0,.718,0,.718,n,.532,n])
    }else if(pad.material==='stone')g.use('paving').horizontal(0xd0c6b7,pad,.0034,3.4)
    else g.use('tar').horizontal(0xe4dfd9,pad,-.001,4.7)
    if(!detail||!pad.kerbs)continue
    const {p}=pad,batch=g.use('details')
    if(pad.stopMark){
      // The long kerb runs from vertex 1 to 2 with the bay on its left.
      const dx=p[4]-p[2],dz=p[5]-p[3],length=Math.hypot(dx,dz)
      const tip=(k,v)=>{
        const t=(k+.5)/13+v/length,d=(k%2?2.708:.295)/length
        return [p[2]+t*dx-d*dz,.022,p[3]+t*dz+d*dx]
      }
      for(let i=0;i<12;i++){
        const a=i%2?i+1:i,b=i%2?i:i+1
        batch.quad(0xe4be44,tip(a,-.105),tip(b,-.105),tip(b,.105),tip(a,.105))
      }
    }
    for(const run of pad.kerbs){
      const [edge,start=0,end=Infinity]=Array.isArray(run)?run:[run]
      const i=2*edge,j=(i+2)%p.length,dx=p[j]-p[i],dz=p[j+1]-p[i+1],l=Math.hypot(dx,dz)
      const length=Math.min(end,l)-start
      if(!(length>.07))continue
      const n=Math.ceil(length/1.49),yaw=Math.atan2(dz,dx)
      for(let k=0;k<n;k++){
        const f=(start+(k+.5)*length/n)/l
        const color=pad.kerbColors?.[k%2]??(k%3===0?0xa9a59e:0xb7b4af)
        batch.box(color,p[i]+dx*f,.033,p[i+1]+dz*f,length/n-.009,.167,.136,yaw)
      }
    }
  }
}
