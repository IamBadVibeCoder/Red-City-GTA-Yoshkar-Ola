import {elevation,terrainNode} from './elevation.js'
import grid from './relief-grid.json' with {type:'json'}

// Sample by physical distance, not OSM node count. A railway of closely
// spaced junctions should not take up most of a long country profile.
export function routeProfile(path,world){
  if(!path?.length)return
  const lengths=[0]
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    lengths.push(lengths[i-1]+Math.hypot(b.x-a.x,b.z-a.z))
  }
  const total=lengths.at(-1)
  if(total<200)return
  const steps=Math.min(300,Math.max(12,Math.ceil(total/18)))
  const heights=[]
  let segment=1
  for(let i=0;i<=steps;i++){
    const d=i*total/steps
    while(segment<lengths.length-1&&lengths[segment]<=d)segment++
    const a=path[segment-1],b=path[segment],base=lengths[segment-1]
    const t=Math.min(1,Math.max(0,(d-base)/(lengths[segment]-base||1)))
    const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
    heights.push(world?.altitude?world.altitude(x,z,Math.atan2(b.x-a.x,a.z-b.z)):elevation(x,z))
  }
  const min=Math.min(...heights),max=Math.max(...heights)
  const range=Math.max(9,max-min)
  const pts=heights.map((h,i)=>(i*200/steps).toFixed(1)+','+(16-26*(h-(max+min)/2)/range).toFixed(1))
  return {min,max,start:heights[0],end:heights.at(-1),line:pts.join(' ')}
}

export function profileHTML(path,world){
  const r=routeProfile(path,world)
  if(!r)return ''
  return '<div class="rc-profile"><span>Высоты по пути</span><b>'+Math.round(r.min)+'–'+Math.round(r.max)+' м</b>'+
    '<svg viewBox="0 0 200 32" preserveAspectRatio="none" aria-hidden="true">'+
    '<polygon points="0,32 '+r.line+' 200,32" fill="#61d6c028"/>'+
    '<polyline points="'+r.line+'" fill="none" stroke="#7ee1ce" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg></div>'
}

let shaded
function hillshade(){
  const c=document.createElement('canvas')
  c.width=grid.w;c.height=grid.h
  const ctx=c.getContext('2d'),img=ctx.createImageData(c.width,c.height)
  for(let j=0,k=0;j<c.height;j++)for(let i=0;i<c.width;i++){
    const h=terrainNode(i,j)
    const light=Math.max(-27,Math.min(31,(terrainNode(i+2,j+2)-terrainNode(i-2,j-2))*4.2))
    const t=Math.max(0,Math.min(1,(h-81)/76))
    img.data[k++]=25+113*t+light
    img.data[k++]=78+23*t+light
    img.data[k++]=84-35*t+light
    img.data[k++]=255
  }
  ctx.putImageData(img,0,0)
  return c
}

export function paintRelief(ctx){
  shaded??=hillshade()
  ctx.save()
  ctx.globalAlpha=.82
  ctx.drawImage(shaded,grid.x-grid.step/2,grid.z-grid.step/2,grid.w*grid.step,grid.h*grid.step)
  ctx.restore()
}

export function reliefCaption(view,selection,world){
  const p=selection||view
  const y=world?.altitude?world.altitude(p.x,p.z):elevation(p.x,p.z)
  const label=world?.wet?.(p.x,p.z)?'Вода':selection?'Цель':'Центр карты'
  return label+' ≈ '+Math.round(y)+' м над уровнем моря'
}
