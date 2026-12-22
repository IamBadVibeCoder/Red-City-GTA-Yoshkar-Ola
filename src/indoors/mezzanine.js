// A rectangular gallery around an atrium. Obstacles and camera clearance use
// exactly the same landing edges and walking surface as the drawn stair run.
export function mezzanine(room,{x,width,start,end,rise,count,left,right,near,far,slabTrim,rail,tread}){
  const k=room.kit,step=(start-end)/count,up=rise/count
  const sideA=x-width/2,sideB=x+width/2
  const upper=[],fence=[],wall=room.width/2,door=room.depth/2
  const slab=(a,b,c,d)=>{
    if(a>=b||c>=d)return
    k.box(0xdedbd6,(a+b)*.5,rise-.123,(c+d)*.5,b-a,.246,d-c)
    k.box(0xfaf2e6,(a+b)*.5,rise-.243,(c+d)*.5,b-a,.049,d-c)
    if(slabTrim)return slabTrim(a,b,c,d,rise)
    // Dark corner inserts laid out on the same grid on all four wings.
    for(let i=Math.ceil(a+.18);i<=b-.18;i++)for(let j=Math.ceil(c+.18);j<=d-.18;j++)
      k.box(0x28272d,i,rise+.004,j,.246,.008,.246,Math.PI*.25)
  }
  // The stair can lie on either side of the atrium. Cut the slab and
  // its finishes in the same pass, also for openings that share an x range.
  const atrium=left<right&&far<near
  const holes=[[sideA,sideB,end,start]],cuts=[-wall,wall,sideA,sideB]
  if(atrium){
    holes.push([left,right,far,near])
    holes.sort((a,b)=>a[2]-b[2])
    cuts.push(left,right)
  }
  cuts.sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i]
    let z=-door
    for(const [lo,hi,back,front] of holes){
      if(b<=lo||a>=hi)continue
      slab(a,b,z,back)
      z=Math.max(z,front)
    }
    slab(a,b,z,door)
  }
  const span=(ax,az,bx,bz,y,h)=>{
    const dx=bx-ax,dz=bz-az,d=Math.hypot(dx,dz),g=Math.hypot(d,h)
    const length=g+.019,yaw=Math.atan2(-dz,dx),rake=Math.atan2(h,d)
    fence.push({x:(ax+bx)*.5,z:(az+bz)*.5,halfX:Math.abs(dx)*.5+.039,halfZ:Math.abs(dz)*.5+.039,slope:!!h})
    if(rail)return rail({ax,az,dx,dz,y,h,d,length,yaw,rake})
    const n=Math.ceil(d/.277)
    k.box(0xf1eddf,(ax+bx)/2,y+h*.5+1.02,(az+bz)/2,length,.078,.115,yaw,rake)
    for(const delta of [.09,.791])
      k.box(0x473432,(ax+bx)/2,y+h*.5+delta,(az+bz)/2,length,.034,.052,yaw,rake)
    for(let i=0;i<=n;i++){
      const tx=ax+dx*i/n,tz=az+dz*i/n,ty=y+.511+h*i/n
      k.box(0x392b2c,tx,ty,tz,.028,1,.028)
      if(i%3===0)k.ball(0xa07a3d,tx,ty+.317,tz,.081,.072,.081)
      if(i===n)continue
      for(const s of [-1,1])k.box(0x604741,tx+dx*.5/n,ty-.058,tz+dz*.5/n,d/n*.066,.691,.024,yaw,s*.373)
    }
  }
  if(atrium){
    for(const a of [left,right])span(a,near,a,far,rise,0)
    for(const a of [near,far])span(left,a,right,a,rise,0)
  }
  // The head of the stairs is open upstairs. The foot opens on the ground floor only.
  span(sideA,start,sideB,start,rise,0)
  for(const a of [sideA,sideB]){
    span(a,start,a,end,rise,0)
    span(a,start,a,end,0,rise)
  }
  for(let i=0;i<count;i++){
    const z=start-step*(i+.5),h=up*(i+1)
    if(tread){tread(x,z,h,width,step,up,i);continue}
    k.box(i%2?0xa9a5a0:0xb1afaa,x,h/2,z,width,h,step)
    k.box(0x6f685c,x,h-.019,z+step*.5,width,.038,.049)
    k.box(0xe0d5c0,x,h-.009,z+step*.384,width,.018,.063)
  }
  const inFlight=(u,v)=>u>sideA&&u<sideB&&v>=end&&v<=start
  const opening=(u,v)=>atrium&&u>left&&u<right&&v>far&&v<near
  const slope=v=>rise*(start-v)/(start-end)
  const high=(u,v,y)=>!inFlight(u,v)&&y>rise*.5
  const clip=(b,u,v,r)=>Math.max(0,Math.abs(b.x-u)-b.halfX)**2+Math.max(0,Math.abs(b.z-v)-b.halfZ)**2<=r*r
  const level={
    x,start,end,rise,
    block(x,z,w,d){upper.push({x,z,halfX:w/2,halfZ:d/2})},
    blocked(u,v,r,y){
      if(inFlight(u,v)){
        if(Math.abs(y-slope(v))>.47||u-r<=sideA||u+r>=sideB)return true
      }else if(high(u,v,y)){
        if(y<rise-.47||opening(u,v))return true
        for(const b of upper)if(clip(b,u,v,r))return true
      }else if(y>.47||Math.abs(x-u)<=width*.5+r&&v<=end&&v>=end-r-.11)return true
      for(const b of fence){
        if(!b.slope&&!high(u,v,y))continue
        if(clip(b,u,v,r))return true
      }
      return false
    },
    upper:(u,v,y)=>inFlight(u,v)||high(u,v,y),
    floor(u,v,y=0){return inFlight(u,v)?slope(v):y>=rise*.5?rise:0},
    headroom(u,v,y=0){return inFlight(u,v)||y>rise*.5||opening(u,v)?room.height-.19:rise-.45}
  }
  room.balcony=level
  return level
}
