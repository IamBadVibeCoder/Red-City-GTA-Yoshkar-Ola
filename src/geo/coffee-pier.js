// OSM 1325279722, 1325279723. The second flight of the stairway and
// the timber float use different axes. Positive d points towards the kiosk.
const near=(x,z)=>x>2272&&x<2297&&z< -1218&&z> -1235
export {near as nearCoffeePier}
function basis(x,z,u,v){
  const length=Math.hypot(u-x,v-z),c=(u-x)/length,s=(v-z)/length
  return {x,z,c,s,angle:Math.atan2(s,c),length,
    at:(u,d)=>({x:x+u*c-d*s,z:z+u*s+d*c}),
    local:(a,b)=>({u:(a-x)*c+(b-z)*s,d:(b-z)*c-(a-x)*s})}
}
const stairs=basis(2276.6,-1225.7,2284.5,-1227.3)
const landing=basis(2284.5,-1227.3,2290.7,-1225.2)
const bottom=-2.787,width=3.162,half=1.22,n=17,end=7.021,start=.928,pierEnd=10.14
const step=(end-start)/n
export const coffeeSteps={stairs,landing,bottom,width,half,n,end,start,pierEnd,step}

// Submerged stainless-steel treads. Only the end-on slot is usable,
// so a swimmer cannot snap onto the float through a side rail.
export const ladder={u:landing.length-1.11,run:1.381,half:.677,n:10,depth:1.763}
export const onLadder=(u,d)=>Math.abs(u-ladder.u)<ladder.half&&d< -width&&d>= -width-ladder.run
function ladderHeight(u,d,accurate=false){
  if(!onLadder(u,d))return null
  const i=-(d+width)/ladder.run
  return bottom-ladder.depth*(accurate?Math.round(i*ladder.n)/ladder.n:i)
}
export function ladderStep(w,p,x,z,swimming){
  if(!w.sites?.coffeePier||!near(x,z))return null
  const a=landing.local(p.x,p.z),b=landing.local(x,z)
  const dx=b.u-ladder.u
  if(Math.abs(dx)>ladder.half-.193)return null
  const y=-width-ladder.run
  if(swimming){
    if(b.d<=a.d||a.d<y-.644||a.d>y+.023||b.d<y-.326)return null
    return landing.at(ladder.u+dx*.5,y+.072)
  }
  if(b.d>=a.d||b.d>y||a.d>y+.421||a.d<y-.022)return null
  return landing.at(b.u,y-.349)
}
export function ladderApproach(w,p,clear){
  if(!p.swimming||!w.sites?.coffeePier||p.x<2266||p.x>2314||p.z< -1250||p.z> -1205)return
  const a=landing.local(p.x,p.z)
  const {u,run}=ladder,d=-width-run
  const length=Math.hypot(u-a.u,d-a.d)
  if(length>17.31||a.d>d+.661)return
  const steps=Math.ceil(length/.32)
  for(let k=1;k<=steps;k++){
    const q=landing.at(a.u+(u-a.u)*k/steps,a.d+(d-.61-a.d)*k/steps)
    if(!clear(w,q.x,q.z))return
  }
  const exit={...landing.at(u,-width+.588),y:bottom+.34}
  return length<1.17?exit:{...landing.at(u,d-.61),y:-2.76,next:exit}
}
function rampSurface(u,accurate=false){
  if(u<=start)return 0
  if(u>=end)return bottom
  const i=(u-start)/step
  return (accurate?Math.round(i):i)*bottom/n
}
const deck=(x,z,r=0)=>{
  const {u,d}=landing.local(x,z)
  return d<r&&d>=-width-r&&u>=-r&&u<=landing.length+r
}
export function coffeeLevel(x,z,accurate=false){
  if(!near(x,z))return null
  const {u,d}=stairs.local(x,z)
  if(u>=0&&u<=pierEnd&&Math.abs(d)<=half)return rampSurface(u,accurate)
  if(deck(x,z))return bottom
  const q=landing.local(x,z)
  return ladderHeight(q.u,q.d,accurate)
}
export function coffeeLimit(x,z,r,car=false,y=0){
  const {u,d}=stairs.local(x,z)
  const side=Math.abs(d)
  const q=landing.local(x,z)
  const slot=Math.abs(ladder.u-q.u)
  if(car)return u>start-r&&u<pierEnd+r&&side<half+r||deck(x,z,r)||onLadder(q.u,q.d)
  if(q.d< -width+.268+r&&q.d> -width-ladder.run-r&&slot<ladder.half+r){
    const limit=ladder.half-Math.min(r,.383)-.037
    if(slot<=limit&&!y)return false
    if(slot>limit&&(!y||y<bottom+.761))return true
  }
  for(const k of [-1,1]){
    const edge=k<0?8.151:9.356
    if(Math.abs(d-half*k)<r+.076&&u>.391-r&&u<edge+r){
      // A waist-high handrail continues the wall along both sides of
      // the submerged flight. Rays above its cap can cross freely.
      return !y||y<1.014
    }
  }
  if(y||coffeeLevel(x,z)==null)return false
  // Erode the union of the two rectangles, not its individual pieces.
  // This keeps the inside corner nearest the bank open to pedestrians.
  for(let i=0;i<8;i++){
    const a=x+r*Math.cos(i*Math.PI/4),b=z+r*Math.sin(i*Math.PI/4)
    if(u>start&&coffeeLevel(a,b)==null)return true
  }
  return false
}
export function coffeeInWater(x,z,r=0){
  const {u,d}=stairs.local(x,z)
  const q=landing.local(x,z)
  if(q.d<-width&&q.d>=-width-ladder.run-r&&Math.abs(q.u-ladder.u)<ladder.half+r)return true
  return u>end-.71-r&&u<pierEnd+r+.081&&Math.abs(d)<half+r+.081||deck(x,z,r+.093)
}
export function prepareCoffeePier(w){
  const approach=w.roads[13731],last=w.roads[13732]
  if(approach?.p[0]!==2269.9||last?.p[2]!==2284.5)return
  w.sites.coffeePier=true
  approach.landingStage=last.landingStage=true
  approach.coffeePier=last.coffeePier=true
}
// Insert a notch into the original embankment between two sampled points.
// Both ends remain on the surveyed shoreline and its smoothed upland rim.
export function coffeeCut(a,b){
  const cross=(v,x,z,X,Z)=>{
    const l=stairs.local(x,z),r=stairs.local(X,Z)
    return stairs.at(l.u+(r.u-l.u)*(v-l.d)/(r.d-l.d),v)
  }
  const corner=k=>cross(half*k,a.x,a.z,b.x,b.z)
  const row=[]
  for(const side of [-1,1]){
    const t=corner(side),p=stairs.at(start,side*half)
    const v=cross(half*side,a.u,a.v,b.u,b.v)
    const h={x:t.x,z:t.z,u:v.x,v:v.z,style:side<0?6:a.style}
    const q={x:t.x,z:t.z,u:p.x,v:p.z,style:6}
    row.push(...(side<0?[h,q]:[q,h]))
  }
  return row
}
