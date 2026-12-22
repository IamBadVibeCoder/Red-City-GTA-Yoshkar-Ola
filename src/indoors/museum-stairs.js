import {sign} from './finish.js'

const pi=Math.PI,sides=[-1,1]
const gallery={pale:0xe6d7bf,iron:0x594337,bronze:0xb47c42,accent:0x692532}
const smooth=x=>Math.max(0,Math.min(1,x))
const clip=(b,u,v,r)=>Math.max(0,Math.abs(b.x-u)-b.w*.5)**2+Math.max(0,Math.abs(b.z-v)-b.d*.5)**2<=r*r

// Two different wells. Each opening is fenced only at its own two levels,
// so the third floor spans the left well and the lobby spans the right.
export function museumStairs(room){
  return stairGalleries(room)
}

// Flights are indexed by their lower landing. A cellar flight is appended
// to the list so existing ground-floor guides keep the first flight.
export function stairGalleries(room,plan){
  const {kit:k,width:w,depth:d}=room,levels=plan?.levels??3,rise=room.height/levels
  const {pale,iron,bronze,accent}=plan??gallery
  const flights=[],blocks=Array.from({length:levels},()=>[]),lowest=plan?.basement?-1:0
  if(lowest<0)blocks[-1]=[]
  const width=plan?.width??1.996,start=plan?.start??3.246,end=plan?.end??-2.802
  // Alternating wells leave a complete storey between aligned flights.
  const rear=-d*.5+(plan?.shaftLength??0)
  const order=Array.from({length:levels-1},(_,i)=>i)
  if(lowest<0)order.push(lowest)
  for(const base of order){
    const side=base%2===0?-1:1,x=side*(plan?.offset??w*.5-1.752)
    const from=base*rise,to=from+rise,n=plan?.steps??19,step=(start-end)/n,h=rise/n
    flights.push({x,start,end,width,from,to})
    const t=plan?.titles[base+1]??(side===1?'3   •   Вехи истории':'2   •   Археология')
    const backing=(a,b,c,e)=>{
      k.box(plan?.slab??0xcec4b8,(a+b)*.5,to-.117,(c+e)*.5,b-a,.234,e-c)
      k.box(plan?.ceiling??0xe4e1d9,(a+b)*.5,to-.224,(c+e)*.5,b-a,.032,e-c)
    }
    backing(-w*.5,x-width*.5,rear,d*.5)
    backing(x+width*.5,w*.5,rear,d*.5)
    backing(x-width*.5,x+width*.5,rear,end)
    backing(x-width*.5,x+width*.5,start,d*.5)
    for(let i=0;i<n;i++){
      const y=from+(i+1)*h,z=start-(i+.5)*step
      k.box(i%2?pale:plan?.step??0xe9ddcc,x,(from+y)*.5,z,width,y-from,step)
      k.box(0x756354,x,y-.021,z+step*.5,width,.043,.039)
      k.box(bronze,x,y+.002,z+step*.318,width,.008,.023)
      if(i%4===0)k.lamp(0xeed184,x,y-h*.51,z+step*.5+.006,width*.715,.027,.014)
    }
    // Keep the entire wayfinding panel on the upper landing rail.
    // Dropping its lower half under the slab obscures the follow camera.
    k.box(accent,x,to+.074,start+.082,width+.059,.467,.116)
    sign(room,x,to+.074,start+.146,width,.434,0,accent,t)
    k.box(accent,x,to+.655,start,width,.678,.076)
    sign(room,x,to+.666,start+.041,width-.028,.552,0,accent,plan?.down[base+1]??'Спуск','С обходом к дальней стороне')
    const length=start-end
    for(const s of sides){
      const a=x+s*(width*.5-.036)
      for(let j=0;j<=n;j++){
        const z=start-j*step
        if(j%3===0||j===n){
          k.box(iron,a,from+h*j+.493,z,.053,.989,.048)
          if(n-j>=6)k.box(iron,a+.092*s,to+.496,z,.055,.991,.055)
        }else{
          k.box(iron,a,from+h*j+.504,z,.023,.839,.028)
          if(n-j>=6)k.box(iron,a+.092*s,to+.488,z,.027,.925,.023)
        }
      }
      for(const b of [.126,.872,.994]){
        k.box(b>.9?bronze:iron,a,from+rise*.5+b,(start+end)*.5,.077,b>.9?.061:.028,
          Math.hypot(length,rise)+.059,0,0,Math.atan2(rise,length))
        k.box(b>.9?bronze:iron,a+.092*s,to+b,(start+end)*.5,.077,b>.9?.071:.028,length+.018)
      }
      for(let j=5;j>=0;j--)
        k.box(iron,a+.092*s,to+.495,end+j*step,.026,.987,.031)
      const block={x:a+s*.057,z:(start+end)*.5,w:.178,d:length+.079}
      blocks[base].push(block)
      blocks[base+1].push(block)
    }
    k.box(bronze,x,to+.997,start,width+.175,.071,.074)
    blocks[base+1].push({x,z:start,w:width+.041,d:.13})
    blocks[base].push({x,z:end,w:width+.031,d:.08})
  }
  if(!plan)for(let level=0;level<3;level++){
    const y=rise*(level+1)-.243
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
      const x=w*.257*i,z=d*.294*j
      k.box(0x6a6061,x,y-.051,z,1.278,.097,.526)
      k.lamp(0xfff5df,x,y-.101,z,1.25,.011,.484)
      k.box(0x766764,x,y-.109,z,1.247,.018,.018)
    }
  }
  const mainY=rise*.5
  const level=y=>Math.max(lowest,Math.min(levels-1,Math.round(y/rise)))||0
  function stair(x,z,y){
    for(const a of flights)if(Math.abs(x-a.x)<width*.5&&z>=end&&z<=start&&y>=a.from-.49&&y<=a.to+.49)return a
  }
  const slope=(a,z)=>a.from+rise*smooth((start-z)/(start-end))
  function blocked(x,z,r,y=0){
    const flight=stair(x,z,y)
    if(flight){
      if(Math.abs(x-flight.x)+r>.5*width-.075||Math.abs(slope(flight,z)-y)>.445)return true
      return false
    }
    const l=level(y)
    if(Math.abs(y-rise*l)>.445)return true
    for(const b of blocks[l])if(clip(b,x,z,r))return true
    return false
  }
  const floor=(x,z,y=0)=>{
    const a=stair(x,z,y)
    return a?slope(a,z):level(y)*rise
  }
  const headroom=(x,z,y=0)=>{
    const a=stair(x,z,y)
    return a?a.to+rise-.394:(level(y)+1)*rise-.39
  }
  // Support the same upper-floor navigation HUD as the gallery. The target
  // is the exhibit on the current floor and never an item behind a ceiling.
  const tour=room.balcony={
    ...flights[0],flights,rise,blocked,floor,headroom,
    labels:['Музей · Стойка и лестница слева','Второй этаж · Археология'],
    upstairs:{x:0,z:-5,ground:rise},
    focus(p){
      const y=p.ground||0
      if(y<mainY)return
      const high=y>rise+mainY
      this.labels[1]=high?'Третий этаж · Вехи истории':'Второй этаж · Археология'
      this.upstairs=room.objects.find(a=>a.primary&&a.ground===(high?2*rise:rise))||this.upstairs
    },
    upper(x,z,y){return Math.abs(y)>mainY||!!stair(x,z,y)},
    block(i,x,z,w,d){if(i)blocks[i].push({x,z,w,d});else room.block(x,z,w,d)}
  }
  if(plan){
    tour.labels=plan.labels
    tour.focus=plan.focus
    tour.basement=flights.find(a=>a.from<0)
  }
  return tour
}

// A lightweight local transform. One shared batch for the building, even
// when furniture on the two upper floors is defined in floor coordinates.
export function deck(room,i){
  const dy=room.balcony.rise*i
  const k=room.kit,kit={}
  for(const key of ['box','ball','rod','lamp','flare']){
    kit[key]=(c,x,y,z,...args)=>k[key](c,x,y+dy,z,...args)
  }
  return {kit,dy,block:(...v)=>room.balcony.block(i,...v)}
}
