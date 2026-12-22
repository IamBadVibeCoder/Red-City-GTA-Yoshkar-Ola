import {stairHouse,verge} from './station-square47.js'
import {tube} from './masonry.js'
import {clamp} from './mesh.js'

const steel=0x51616a,metal=0x808689,brass=0xc6a56c,base=0x78838b
const lerp=(a,b,t)=>a+(b-a)*t
const xyz=(s,t)=>[lerp(s.a.x,s.b.x,t),lerp(s.a.z,s.b.z,t)]

// The walking surface follows the same OSM staircase switchbacks, level
// landings, mitred corners and vertical profile as the collision model.
function span(g,s,detail){
  const deck=g.use('plain'),glass=g.use('walkGlass')
  const near=detail?g.use('details'):null
  const incline=s.a.y!==s.b.y
  function p(t,u,h=0){
    const R=xyz(s.sides[0],t),L=xyz(s.sides[1],t)
    const v=(u+1)*.5
    const a=clamp((s.len*t-1.583)/(s.len-3.166),0,1)
    return [lerp(L[0],R[0],v),lerp(s.a.y,s.b.y,a)+h,lerp(L[1],R[1],v)]
  }
  const face=(material,c,a,b,d,e)=>material.quad(c,p(...a),p(...b),p(...d),p(...e))
  const bar=(c,a,b,w=.037,n=4)=>tube(near,c,p(...a),p(...b),w,w,n)
  const treads=incline&&detail?28:0
  const n=incline?Math.max(treads,6):Math.max(1,Math.round(s.len/3.15))
  const inset=incline?1.583/s.len:0
  const cuts=Array.from({length:n+1},(_,i)=>inset+(1-2*inset)*i/n)
  if(incline){cuts.unshift(0);cuts.push(1)}
  const tread=(b,a)=>incline&&detail&&a!==0&&b!==1
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i],step=tread(b,a)
    const dy=(p(b,0)[1]-p(a,0)[1])*.5
    const ua=step?dy:0,ub=step?-dy:0
    const left=step?-.433:-1
    const color=i%2?0xa5a39b:0xaeaaa1
    const flat=(x,h,end,k,mat,c)=>face(mat,c,[a,x,h],[a,end,h],[b,end,k],[b,x,k])
    flat(left,ua,1,ub,deck,color)
    if(step){
      flat(-1,0,left,0,deck,0x8e8d85)
      face(deck,0x79796e,[a,left,-dy],[a,1,-dy],[a,1,dy],[a,left,dy])
      const r=dy>0?a:b
      const t=dy>0?a+.09*(b-a):b-.09*(b-a)
      const off=dy>0?ua:ub,dh=dy>0?-.18*dy:.18*dy
      face(near,0xe5ca72,[r,left,off+.009],[r,1,off+.009],[t,1,off+dh+.009],[t,left,off+dh+.009])
    }
    flat(-1,-.324,1,-.324,deck,0x49545a)
    for(const k of [-1,1]){
      const wall=(mat,c,u,h,H)=>face(mat,c,[a,u,h],[b,u,h],[b,u,H],[a,u,H])
      wall(deck,steel,k,-.332,.188)
      wall(glass,0xb6d4d9,k,.184,3.54)
      wall(deck,steel,k,3.437,3.57)
      face(glass,0xc0d2df,[a,k,3.57],[b,k,3.57],[b,0,4.036],[a,0,4.036])
      if(!detail)continue
      if(!incline||i%4===0){
        const j=incline?cuts[Math.max(0,i-4)]:a
        bar(steel,[b,k,0],[b,k,3.555],.066)
        bar(metal,[b,k,3.513],[b,0,4.026],.051)
        if((i%3===0&&!incline)||incline)bar(steel,[j,k,1.228],[b,k,3.428],.042)
        bar(steel,[b,k*.866,.11],[b,k*.866,1.147],.033)
      }
      for(const h of [.46,.716,.946,1.141])
        bar(h>1?brass:metal,[a,k*.866,h],[b,k*.866,h],h>1?.051:.018)
    }
    if(!detail)continue
    if(!incline&&i%2===0){
      bar(steel,[b,-1,3.39],[b,1,3.39],.057)
      bar(0xfff1d0,[b,-.39,3.31],[b,.39,3.31],.053)
    }
  }
  if(!detail)return
  for(const k of [-1,1]){
    for(const [u,y,w] of [[k*.62,3.759,.04],[k*.98,3.49,.067],[k*.96,1.21,.045]]){
      const fractions=incline?[0,inset,1-inset,1]:[0,1]
      for(let j=1;j<fractions.length;j++)bar(steel,[fractions[j-1],u,y],[fractions[j],u,y],w)
    }
  }
}

export function stationBridge(g,within,detail) {
  const shape=g.world.sites.overpass
  if(!shape)return
  const {stationStair:house,stationRing:ring}=g.world.sites
  if(house&&within(house.x,house.z))stairHouse(g,house,detail)
  if(detail&&ring&&within(-562.52,1329.31))verge(g,ring)
  for(const s of shape.flights)if(within(s.x,s.z))span(g,s,detail)
  for(const {x,z,r} of shape.columns){
    if(!within(x,z))continue
    const body=g.use('plain')
    body.cylinder(0x989891,x,-.036,z,r+.084,.57,r+.062,8)
    body.cylinder(0x89857e,x,.53,z,r,shape.high-.96,r,8)
    body.cylinder(0x8f8b86,x,shape.high-.79,z,r,.475,r+.505,8)
  }
  for(const {x,z} of shape.posts){
    if(!within(x,z))continue
    const body=g.use('plain')
    body.cylinder(steel,x,-.072,z,.089,1.13,.089,8)
    body.cylinder(0xe4c656,x,.859,z,.093,.132,.093,8)
  }
}
