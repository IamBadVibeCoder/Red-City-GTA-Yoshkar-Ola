import {Wall} from './masonry.js'

export function yardLights71(g,within,detail){
  const lights=g.world.sites.lesnayaBays71?.lamps
  if(!lights)return
  for(const [i,p]of lights.entries()){
    if(!within(p.x,p.z))continue
    const w=new Wall(g.use('plain'),p.x,p.z,p.yaw)
    const grey=0x9b9589,steel=0x676863
    w.box(grey,0,3.669,0,.225,7.364,.217)
    w.box(steel,0,7.201,0,.317,.082,.296)
    w.bar(steel,[.039,6.936,0],[1.535,7.987,0],.047)
    w.bar(steel,[1.535,7.987,0],[2.114,7.987,0],.051)
    w.box(0x575955,1.93,8.062,0,.762,.165,.337)
    w.box(0xffedc4,1.93,7.952,0,.645,.066,.26)
    if(!detail)continue
    w.box(0x777069,0,.122,0,.304,.312,.31)
    w.box(steel,0,6.928,0,.381,.139,.256)
    w.box(0x9d9790,0,6.441,0,.627,.072,.118)
    for(const k of [-1,1])w.cylinder(steel,k*.238,6.434,0,.049,.153,.051,5)
    const end=lights[i+1]
    if(!end)continue
    const span=new Wall(w.batch,p.x,p.z,Math.atan2(end.z-p.z,end.x-p.x))
    const len=Math.hypot(end.x-p.x,end.z-p.z)
    const point=t=>[t*len,7.18-2.574*t*(1-t),0]
    for(let n=0;n<9;n++)span.bar(0x3e3a32,point(n/9),point((n+1)/9),.022,4)
  }
}

// An octagonal rim and a small timber hut with a yellow roof. These
// replace the generic sandpit and tower meshes at just this address.
export function forestPlay71(w,p,detail){
  if(p.kind==='sand'){
    w.cylinder(0xd7b77e,0,.014,0,1.102,.074,1.102,8)
    for(let n=0;n<8;n++){
      const a=n*Math.PI/4,b=a+Math.PI/4
      const angle=w.angle+(a+b)*.5+Math.PI/2
      const at=r=>w.point(Math.cos((a+b)*.5)*.995,r,Math.sin((a+b)*.5)*.995)
      w.batch.box(n%3?0xbf793d:0x985444,...at(.106),.863,.201,.072,angle)
      if(detail)w.batch.box(n%3?0xe0ad49:0xc57964,...at(.208),.856,.046,.183,angle)
    }
    return true
  }
  if(p.kind!=='tower')return false
  const side=0x6a8245,crown=0xe6bf3d
  w.box(0xa98250,0,.259,0,1.413,.087,1.236)
  for(const k of [-1,1]){
    for(const t of [-1,1])w.box(side,k*.634,1.009,t*.548,.079,2.035,.079)
    w.box(side,k*.638,.486,0,.064,.408,1.091)
    w.box(0xd0a847,k*.571,.493,0,.275,.093,1.153)
    const a=w.point(k*.938,1.887,-.814),b=w.point(k*.938,1.887,.814)
    const c=w.point(0,2.501,.814),d=w.point(0,2.501,-.814)
    if(k<0)w.batch.quad(crown,a,b,c,d)
    else w.batch.quad(crown,b,a,d,c)
    w.bar(0xb78d24,[k*.938,1.887,.814],[0,2.501,.814],.047)
    w.bar(0xc89331,[k*.938,1.887,.814],[k*.938,1.887,-.814],.046)
    if(detail)w.box(side,k*.651,1.581,0,.051,.157,1.13)
  }
  return true
}

// Dense low foliage in the three existing raised flower beds. There
// are no extra stems with separate collisions inside the soil plots.
export function forestPlants71(w,p,detail){
  const count=Math.floor(p.width/.732)
  for(let i=0;i<count;i++){
    const u=p.width*((i+.5)/count-.5),d=.171*Math.sin(i*3.407)
    const h=.316+.115*Math.sin(i*8.342)
    w.cylinder(i%3===0?0x6a753b:0x555e2d,u,.119,d,.18,h,.425,5)
    w.cylinder(i%2?0x847431:0x687336,u,.119+h,d,.425,h*.845,.066,5)
    if(!detail)continue
    if(i===2||i===count-1||i%4===0){
      const high=.671+h
      w.bar(0x545520,[u,.201,d],[u+.085,high,d],.025,4)
      for(let j=0;j<4;j++)w.cylinder(i%2?0xc87283:0xc99955,u+.057+(j%2?-.07:.063),high-j*.093,d,.089,.129,.072,6)
    }
  }
}
