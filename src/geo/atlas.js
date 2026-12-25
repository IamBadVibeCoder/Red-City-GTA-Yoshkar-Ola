import {nameColour} from '../net/relations.js'
import {arena} from './druzhba.js'
import {paintRelief} from './relief-map.js'
import {businessPins,drawBusiness} from './business-map.js'
import {stopPins,drawStop} from './stop-map.js'
import {paintRail} from './rail-map.js'
import {monuments} from './monuments.js'
import {bridgeMap,drawBridges} from './bridge-map.js'
import {stage} from './landing-stage.js'
import {track,trackFence,turnPad,garageBox,parkingBay,snake,practiceStops} from './training.js'
import {vehicleLength,vehicleWidth} from '../life/math.js'
import {active,sightRange} from '../life/perception.js'
import {sector} from './sector.js'
import { dist } from './index.js'
import { formatDistance } from './places.js'

const { PI, sin, cos, abs, min, max } = Math
const gold = '#ffcb47'
const slate = '#10151c'
const colors = {
  park:'#223d37', forest:'#20362f', grass:'#243632', industrial:'#282b31',
  water:'#0c6375', parking:'#30343c', sand:'#4e4b42', square:'#42464b',
  pitch:'#36544b', playground:'#415548', farmland:'#2e352e',
}
const textStyle = (size,weight=680) => weight + ' ' + size + 'px "Roboto Condensed Variable",sans-serif'
const isMajor = r => /^(primary|secondary|trunk|motorway|tertiary)/.test(r.type)
function layer(r) {
  if (!r.drive) return 0
  if (r.type==='service'||r.type==='track') return 1
  if (isMajor(r)) return 3
  return 2
}

function trace(ctx,p) {
  ctx.moveTo(p[0],p[1])
  for (let i=2;i<p.length;i+=2) ctx.lineTo(p[i],p[i+1])
}

function polygon(ctx,a) {
  trace(ctx,a.p)
  ctx.closePath()
  if (a.holes) for (const ring of a.holes) {
    trace(ctx,ring)
    ctx.closePath()
  }
}

function circle(ctx,x,y,r,color,border,width=1.6) {
  ctx.beginPath()
  ctx.arc(x,y,r,0,PI*2)
  ctx.fillStyle=color
  ctx.fill()
  if (border) {
    ctx.strokeStyle=border
    ctx.lineWidth=width
    ctx.stroke()
  }
}

function caption(ctx,x,y,text,size,fill='#d3d9df',outline='#131820',weight=680) {
  ctx.font=textStyle(size,weight)
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  if (outline) {
    ctx.lineWidth=3.5
    ctx.strokeStyle=outline
    ctx.strokeText(text,x,y)
  }
  ctx.fillStyle=fill
  ctx.fillText(text,x,y)
}

function drawPlayer(ctx,x,y,angle,r) {
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(angle)
  ctx.beginPath()
  ctx.moveTo(0,-r*1.35)
  ctx.lineTo(r*.87,r)
  ctx.lineTo(0,r*.62)
  ctx.lineTo(-r*.87,r)
  ctx.closePath()
  ctx.lineJoin='round'
  ctx.strokeStyle='#101722'
  ctx.lineWidth=4
  ctx.stroke()
  ctx.fillStyle='#fff'
  ctx.fill()
  ctx.restore()
}

function carIcon(ctx,x,y,r) {
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(r/10,r/10)
  circle(ctx,0,0,10,'#468ec3','#fff',1.25)
  ctx.fillStyle='#fff'
  ctx.fillRect(-6,-1,12,4)
  ctx.fillRect(-5,3,2,2)
  ctx.fillRect(3,3,2,2)
  ctx.beginPath()
  ctx.moveTo(-5.4,-1)
  ctx.lineTo(-3.8,-4.6)
  ctx.lineTo(3.8,-4.6)
  ctx.lineTo(5.4,-1)
  ctx.lineWidth=1.4
  ctx.strokeStyle='#fff'
  ctx.stroke()
  ctx.restore()
}

function pointOf(worldPoint,v,clampRadius=0) {
  const x = (worldPoint.x-v.x)*v.k, y=(worldPoint.z-v.z)*v.k
  const factor = clampRadius ? min(1,clampRadius/(Math.hypot(x,y)||1)) : 1
  return {
    x:v.w/2+(x*cos(v.yaw)+y*sin(v.yaw))*factor,
    y:v.h/2+(y*cos(v.yaw)-x*sin(v.yaw))*factor,
  }
}

function beginWorld(ctx,v) {
  ctx.save()
  ctx.translate(v.w/2,v.h/2)
  ctx.rotate(-v.yaw)
  ctx.scale(v.k,v.k)
  ctx.translate(-v.x,-v.z)
  ctx.lineCap=ctx.lineJoin='round'
}

function paintArena(ctx,k){
  const {x,z,angle,run,radius,lane,lanes,half,side}=arena
  ctx.save()
  ctx.translate(x,z)
  ctx.rotate(angle)
  ctx.beginPath()
  const oval=r=>{
    ctx.moveTo(-run,-r)
    ctx.arc(run,0,r,-PI/2,PI/2)
    ctx.arc(-run,0,r,PI/2,PI*1.5)
    ctx.closePath()
  }
  oval(radius+lanes*lane)
  ctx.fillStyle='#653f41'
  ctx.fill()
  ctx.beginPath()
  for(let i=0;i<=lanes;i+=k<1.6?lanes:1)oval(radius+lane*i)
  ctx.strokeStyle='#a89485'
  ctx.lineWidth=.25+.22/k
  ctx.stroke()
  ctx.fillStyle='#325949'
  ctx.fillRect(-half,-side,2*half,2*side)
  ctx.beginPath()
  ctx.rect(-half,-side,2*half,2*side)
  ctx.moveTo(0,-side)
  ctx.lineTo(0,side)
  ctx.moveTo(9.15,0)
  ctx.arc(0,0,9.15,0,PI*2)
  for(const k of [-1,1])ctx.rect(k*half,-20.16,-k*16.5,40.32)
  ctx.strokeStyle='#a3b2a1'
  ctx.stroke()
  ctx.restore()
}

export function paintBase(ctx, w, v, radar=false) {
  const {x,z,k} = v
  const dx = (v.w/2+12)/k, dz = (v.h/2+12)/k
  const r = max(dx,dz)
  const visible = a => a.left <= x+dx && a.right >= x-dx && a.top <= z+dz && a.bottom >= z-dz
  const near = field => r>1500 ? w[field] : w.near(x,z,r,field)
  ctx.fillStyle='#0b1014'
  ctx.fillRect(0,0,v.w,v.h)
  beginWorld(ctx,v)
  const c=w.borderCore
  if(!c||x-dx<c.left||x+dx>c.right||z-dz<c.top||z+dz>c.bottom){
    ctx.beginPath()
    trace(ctx,w.bounds)
    ctx.closePath()
    ctx.clip()
  }
  ctx.fillStyle='#20262e'
  ctx.fillRect(x-dx,z-dz,2*dx,2*dz)
  const waters=[]
  for (const a of near('areas')) {
    if (!visible(a) || (k<.16 && (a.right-a.left)*k<2)) continue
    if (a.type==='water') { waters.push(a); continue }
    ctx.beginPath()
    polygon(ctx,a)
    ctx.fillStyle=colors[a.type]||'#2f343b'
    ctx.fill('evenodd')
  }
  if(v.relief&&!radar)paintRelief(ctx)
  for (const a of waters) {
    ctx.beginPath()
    polygon(ctx,a)
    ctx.strokeStyle='#278696'
    ctx.lineWidth=1.6/k
    ctx.stroke()
    ctx.fillStyle=colors.water
    ctx.fill('evenodd')
  }
  if(w.sites?.druzhba&&(k>.13||radar)&&abs(arena.x-x)<r+145&&abs(arena.z-z)<r+145)paintArena(ctx,k)
  if (k>.145 || radar) {
    ctx.beginPath()
    for (const b of near('buildings')) {
      if (!visible(b) || (!radar&&k*(b.right-b.left)<2)) continue
      if(b.forecourtRoof)continue
      if(b.groundWings&&!b.stadiumStand)for(const wing of b.groundWings)polygon(ctx,wing)
      else polygon(ctx,b)
    }
    ctx.fillStyle=radar?'#545c68':'#434955'
    ctx.fill()
    if (!radar && k>=.8) {
      ctx.lineWidth=1/k
      ctx.strokeStyle='#5b626f'
      ctx.stroke()
    }
  }
  if (!radar && k>.1 && w.rails) {
    ctx.beginPath()
    for (const rail of w.rails) trace(ctx,rail)
    ctx.strokeStyle='#838a94'
    ctx.lineWidth=1.5/k
    ctx.setLineDash([5/k,5/k])
    ctx.stroke()
    ctx.setLineDash([])
  }

  if(w.sites?.pier&&k>.176&&abs(stage.x-x)<dx+51&&abs(stage.z-z)<dz+51){
    ctx.save()
    ctx.translate(stage.x,stage.z)
    ctx.rotate(stage.angle)
    ctx.fillStyle='#797a7b'
    ctx.fillRect(-stage.half,-stage.high,2*stage.half,stage.high-stage.foot+.17)
    if(k>1.16){
      ctx.fillStyle='#a5a6a7'
      for(let j=0;j<8;j++)ctx.fillRect(-stage.half,-stage.high+j*(stage.high-stage.foot)/8,stage.half*2,.377)
    }
    ctx.fillStyle='#927963'
    ctx.fillRect(stage.left,-stage.foot,stage.right-stage.left,stage.foot-stage.back)
    ctx.fillRect(-21.4,7.56,43.5,2.13)
    ctx.fillStyle='#bba08a'
    for(const a of stage.spans)ctx.fillRect(a-1.05,-stage.back,2.1,7.56+stage.back)
    ctx.fillStyle='#363e4a'
    ctx.fillRect(18.731,-2.904,3.54,2.77)
    if(k>.76){
      for(let i=0;i<20;i++){
        ctx.fillStyle=i<7?'#d9b560':'#8faec5'
        ctx.fillRect(-20.78+i*2.114,9.82,1.58,2.97)
      }
    }
    ctx.restore()
  }
  if(w.sites?.training&&k>.167&&abs(track.x-x)<dx+110&&abs(track.z-z)<dz+57){
    ctx.save()
    ctx.translate(track.x,track.z)
    ctx.rotate(track.angle)
    ctx.fillStyle='#414956'
    ctx.fillRect(0,0,108.18,47.12)
    ctx.beginPath()
    for(const [a,b,c,d] of trackFence){ctx.moveTo(a,b);ctx.lineTo(c,d)}
    ctx.lineWidth=1.27/k
    ctx.strokeStyle='#889095'
    ctx.stroke()
    if(k>.433){
      ctx.strokeStyle='#939c9e'
      ctx.lineWidth=1/k
      ctx.beginPath()
      for(const [b,x,z] of [[turnPad,turnPad.l,turnPad.w],[parkingBay,parkingBay.l,parkingBay.w],[garageBox,garageBox.w,garageBox.l]])
        ctx.rect(b.u-x/2,b.d-z/2,x,z)
      ctx.rect(5.5,30.74,86.5,12.52)
      ctx.stroke()
      for(const u of snake)circle(ctx,u,37,1.58/k,'#e58c47')
    }
    ctx.fillStyle='#637385'
    ctx.fillRect(20.861,2.184,3.239,7.089)
    ctx.restore()
  }
  const paths=[[],[],[],[]]
  const local = r < 1300
  const segments = local ? w.near(x,z,r,'segments') : w.roads
  for (const item of segments) {
    const road = local ? item.r : item
    const i = layer(road)
    if ((!i && k<.44) || (i===1 && k<.13) || (i===2 && k<.03)) continue
    paths[i].push(item)
  }
  for (let i=0; i<paths.length; i++) {
    if (!paths[i].length) continue
    ctx.beginPath()
    for (const item of paths[i]) {
      if (local) {
        ctx.moveTo(item.a.x,item.a.z)
        ctx.lineTo(item.b.x,item.b.z)
      } else if (w.indoorLinks?.has(item)) {
        const skip=w.indoorLinks.get(item),p=item.p
        for(let j=2;j<p.length;j+=2){
          if(skip.has(j))continue
          ctx.moveTo(p[j-2],p[j-1])
          ctx.lineTo(p[j],p[j+1])
        }
      } else trace(ctx,item.p)
    }
    const width=max([.9,1.25,1.8,2.4][i]/k, [1.35,3.8,6.1,8.5][i])
    if (k>.15 && i>0) {
      ctx.lineWidth=width+1.35/k
      ctx.strokeStyle='#151c25'
      ctx.stroke()
    }
    ctx.lineWidth=width
    ctx.strokeStyle=['#626c79','#7b8592','#b4bdc9','#e4dfd3'][i]
    ctx.stroke()
  }
  drawBridges(ctx,w,v,radar)
  if(k>1.16){
    for(const door of w.near(x,z,r+61,'doors')){
      if(door.carWashes)for(const bay of door.carWashes)serviceLane(ctx,bay,k,true)
      else if(door.carWash)serviceLane(ctx,door.carWash,k,true)
      if(door.fuelPumps)for(const p of door.fuelPumps)serviceLane(ctx,p,k,false)
    }
  }
  ctx.restore()
}

// Short approaches appear only when the city map is zoomed in far enough
// to distinguish an actual bay from the pedestrian entrance to the till.
function serviceLane(ctx,q,k,wash){
  const u=q.width*.5,v=q.length*.5
  ctx.save()
  ctx.translate(q.x,q.z)
  ctx.rotate(q.yaw)
  ctx.fillStyle=wash?'#237496':'#286e61'
  ctx.fillRect(-u,-v,u*2,v*2)
  ctx.beginPath()
  for(const s of [-1,1]){
    ctx.moveTo(s*u,-v)
    ctx.lineTo(s*u,v)
    if(k>2.65){
      ctx.moveTo(-.856,s*(v+2.55))
      ctx.lineTo(0,s*(v+1.67))
      ctx.lineTo(.856,s*(v+2.55))
    }
  }
  ctx.lineWidth=1.54/k
  ctx.strokeStyle=wash?'#90dfff':'#9ae8c2'
  ctx.stroke()
  ctx.restore()
  if(!wash&&k>2.65)circle(ctx,q.nozzle.x,q.nozzle.z,.586,'#edc862','#251f1e',.165)
}

export function paintLabels(ctx,w,v,selected=null,filter=null) {
  const {x,z,w:width,h:height,k} = v
  const r = max(width,height)*.53/k
  const hits=[], drawn=[]
  const fit=(u,vv,w2,h2)=>{
    if (u < w2 || vv < h2 || u>width-w2 || vv>height-h2) return false
    if (u+w2 > width-73 && (vv-h2<75 || abs(vv-height*.5)<118+h2)) return false
    if (drawn.some(a=>abs(a.u-u)<a.w2+w2&&abs(a.v-vv)<a.h2+h2)) return false
    drawn.push({u,v:vv,w2,h2})
    return true
  }
  const seen=new Set()
  const transit=filter?.[2]?.includes('stop'),platforms=[]
  const stopSize=k>.72?10:k>.26?8:4
  for(const pin of stopPins(w,v,false,filter)){
    if(!fit(pin.x,pin.y,stopSize+1,stopSize+1))continue
    drawStop(ctx,pin,stopSize)
    hits.push(pin)
    platforms.push(pin)
  }
  if(k>.206)for(const entry of bridgeMap(w).entries){
    const mid=pointOf(entry.point,v)
    const half=entry.label.length*3.43+5
    const active=selected&&Math.hypot(entry.point.x-selected.x,entry.point.z-selected.z)*k<26
    const y=mid.y-Math.max(active?48:26,11+4*k)
    if(!fit(mid.x,y,half,9))continue
    caption(ctx,mid.x,y,entry.label,13,'#ffe1b6','#14222c',735)
    seen.add(entry.label)
    for(let i=-1;i<=1;i++)hits.push({x:mid.x+i*half*.61,y,entry})
  }
  if (k<.4) {
    for (const p of w.places) {
      const q=pointOf(p,v)
      const size=p.type==='city'?22:p.type==='town'?17:13
      if (!fit(q.x,q.y,p.name.length*size*.26+5,size*.66)) continue
      caption(ctx,q.x,q.y,p.name,size,'#faf1dc')
      hits.push({x:q.x,y:q.y,entry:{point:p,type:p.type,label:p.name}})
    }
  }
  const history=filter?.[1]==='storylog'
  if(history||(!filter&&k>.47))for(const card of monuments(w)){
    const {x:u,y:t}=pointOf(card,v)
    if(!fit(u,t,12,12))continue
    const tint='#ffd18b'
    const entry={point:card.poi,type:card.type,label:card.name,card,detail:card.detail}
    circle(ctx,u,t,9.5,'#402916',tint,1.35)
    ctx.fillStyle=tint
    ctx.beginPath()
    ctx.moveTo(u-5.3,t-1.6);ctx.lineTo(u,t-6.1);ctx.lineTo(u+5.3,t-1.6);ctx.fill()
    for(let i=-1;i<=1;i++)ctx.fillRect(u+i*3-.83,t-.63,1.66,4.02)
    ctx.fillRect(u-5,t+4.4,10,1.35)
    hits.push({x:u,y:t,entry})
    const text=card.name.length>26?card.name.slice(0,25)+'…':card.name
    const half=text.length*3.47+3
    const ty=fit(u,t+22,half,8)?t+22:fit(u,t-22,half,8)?t-22:null
    if(ty!==null){
      caption(ctx,u,ty,text,12,tint,'#14222c',713)
      for(let d=-half+9;d<half;d+=18)hits.push({x:u+d,y:ty,entry})
    }
  }
  const shops=[]
  const size=k>.74||filter?11:k>.34?9:7.7
  for(const pin of businessPins(w,v,false,filter)){
    const {x:u,y:t}=pin
    if(!fit(u,t,size+3,size+3))continue
    drawBusiness(ctx,pin,size)
    hits.push(pin)
    shops.push(pin)
  }
  if(k>.73||transit&&k>.19)for(const {x:u,y:t,entry} of platforms){
    if(seen.has(entry.label)||entry.label.startsWith('Остановка'))continue
    const text=entry.label.length>30?entry.label.slice(0,29)+'…':entry.label
    const half=text.length*3.48+4,dy=stopSize+12
    if(fit(u,t+dy,half,8))caption(ctx,u,t+dy,text,12,'#8bdfff')
    else if(fit(u,t-dy,half,8))caption(ctx,u,t-dy,text,12,'#8bdfff')
    else continue
    seen.add(entry.label)
  }
  if(k>.73||filter)for(const {x:u,y:t,entry} of shops){
    const text=entry.label.length>24?entry.label.slice(0,23)+'…':entry.label
    const half=text.length*3.48+4,dy=size+12
    if(fit(u,t+dy,half,8))caption(ctx,u,t+dy,text,12,'#f3f6fb')
    else if(fit(u,t-dy,half,8))caption(ctx,u,t-dy,text,12,'#f3f6fb')
  }
  if (k>.24) {
    const nearby=w.near(x,z,r,'segments')
    const named=nearby.filter(s=>s.r.name && (isMajor(s.r)||k>.48) && s.len*k>45)
    named.sort((a,b)=>Number(isMajor(b.r))-Number(isMajor(a.r))||b.len-a.len)
    for (const s of named) {
      if (seen.has(s.r.name)) continue
      const title = s.r.name.replace(/^улица /,'ул. ').replace(/ улица$/,' ул.').replace(/проспект/,'пр-т')
      const at = pointOf({x:(s.a.x+s.b.x)/2,z:(s.a.z+s.b.z)/2},v)
      const size = isMajor(s.r)?13:12
      const half = title.length*size*.23
      const ww = half*abs(s.dx)+12, hh=half*abs(s.dz)+10
      if (at.x<ww || at.y<hh || at.x>width-ww || at.y>height-hh || !fit(at.x,at.y,ww,hh)) continue
      seen.add(s.r.name)
      ctx.save()
      ctx.translate(at.x,at.y)
      ctx.rotate(Math.atan2(s.dx<0?-s.dz:s.dz,abs(s.dx)))
      caption(ctx,0,0,title,size,'#fff9e9','#242b35',670)
      ctx.restore()
    }
  }
  if (k>=1.55) for (const b of w.near(x,z,r,'buildings')) {
    if (!b.addr) continue
    const number=b.addr.split(', ').at(-1)
    if (number.length>7 || max(b.right-b.left,b.bottom-b.top)*k<20) continue
    const q=pointOf(b,v)
    if (fit(q.x,q.y,number.length*3.4+3,8)) caption(ctx,q.x,q.y,number,11,'#e5e8ec',null)
  }
  return hits
}

function parking(ctx,v,car){
  const p=pointOf(v.lane,v)
  ctx.save()
  ctx.translate(p.x,p.y)
  ctx.rotate(v.lane.yaw-v.yaw)
  ctx.lineWidth=1.6
  ctx.strokeStyle=v.arrived?'#a1f2ba':gold
  const b=v.k*1.24,h=v.k*2.35
  ctx.strokeRect(-b,-h,b*2,h*2)
  ctx.restore()
  ctx.save()
  ctx.translate(v.w/2,v.h/2)
  ctx.rotate(car.yaw-v.yaw)
  const w=Math.max(vehicleWidth(car)*v.k,4.7),l=Math.max(vehicleLength(car)*v.k,10)
  ctx.fillStyle='#f8fcff'
  ctx.strokeStyle=slate
  ctx.lineWidth=1.35
  ctx.beginPath()
  ctx.roundRect(-w/2,-l/2,w,l,Math.min(w*.29,2.4))
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle=slate
  ctx.fillRect(-w*.35,-l*.28,w*.7,l*.14)
  ctx.beginPath()
  ctx.moveTo(-2.8,-l/2-1.6)
  ctx.lineTo(0,-l/2-5)
  ctx.lineTo(2.8,-l/2-1.6)
  ctx.fillStyle='#fff'
  ctx.fill()
  ctx.restore()
}

function routeLine(ctx,route,v,radar) {
  if (!route?.length) return
  const p0=pointOf(route[0],v)
  ctx.beginPath()
  ctx.moveTo(p0.x,p0.y)
  for (let i=1;i<route.length;i++) {
    const p=pointOf(route[i],v)
    ctx.lineTo(p.x,p.y)
  }
  ctx.lineJoin=ctx.lineCap='round'
  ctx.strokeStyle='#43331b'
  ctx.lineWidth=radar?5.3:8
  ctx.stroke()
  ctx.strokeStyle=gold
  ctx.lineWidth=radar?3.2:5.1
  ctx.stroke()
}

function patrols(ctx,life,v) {
  if (!life?.wanted) return
  const search=life.search>0
  if(search&&life.lastSeen){
    const q=pointOf(life.lastSeen,v)
    circle(ctx,q.x,q.y,max(4,17*v.k),'#faa93220','#fab75895',1.2)
    circle(ctx,q.x,q.y,2.1,'#ffd57f')
  }
  for(const group of [life.people,life.cars])for(const p of group||[]){
    if(!active(p)||p.embarked)continue
    const q=pointOf(p,v)
    const radius=sightRange(life,p,life.player)
    const range=radius*v.k
    if(q.x+range<0||q.y+range<0||q.x>v.w+range||q.y>v.h+range)continue
    const half=(p.fov||1.8)*.5
    if(range>4){
      const shape=sector(life,p,radius,half)
      const gradient=ctx.createRadialGradient(q.x,q.y,0,q.x,q.y,range)
      gradient.addColorStop(0,search?'#ffbd50bf':'#ff453bb0')
      gradient.addColorStop(1,search?'#ffbe451f':'#ff3f3c1f')
      ctx.beginPath();ctx.moveTo(q.x,q.y)
      for(const pt of shape){
        const edge=pointOf(pt,v)
        ctx.lineTo(edge.x,edge.y)
      }
      ctx.closePath()
      ctx.fillStyle=gradient
      ctx.fill()
    }
    if(p.blockade){
      ctx.save()
      ctx.translate(q.x,q.y);ctx.rotate(p.yaw-v.yaw)
      ctx.fillStyle='#ff4940';ctx.fillRect(-2.4,-7,4.8,14)
      ctx.fillStyle='#f9f5e1'
      for(let i=-6;i<7;i+=5)ctx.fillRect(-2.4,i,4.8,2.25)
      ctx.restore()
    }else if(group===life.cars){
      ctx.save();ctx.translate(q.x,q.y);ctx.rotate(p.yaw-v.yaw)
      const h=p.unit==='special'?5.8:4.7
      ctx.fillStyle='#182531';ctx.fillRect(-3.3,-h,6.6,h*2)
      ctx.fillStyle='#439bff';ctx.fillRect(-2.4,.15,4.8,h-1)
      ctx.fillStyle='#ff5247';ctx.fillRect(-2.4,-h+.8,4.8,h-.95)
      ctx.strokeStyle='#fff0cc';ctx.lineWidth=1;ctx.strokeRect(-3.1,-h+.4,6.2,h*2-.8)
      ctx.restore()
    }else circle(ctx,q.x,q.y,p.unit==='special'?4.4:3.3,search?'#f6ae45':'#ff392c','#ffc9b9',1)
  }
}

function flag(ctx,p,selected,radar) {
  const color=selected?gold:'#ee3e31'
  if (radar) {
    circle(ctx,p.x,p.y,5,color,'#fff3cf')
    return
  }
  ctx.save()
  ctx.translate(p.x,p.y)
  circle(ctx,0,0,4,color,slate)
  ctx.beginPath()
  ctx.moveTo(0,0)
  ctx.lineTo(-10,-13)
  ctx.arc(0,-20,12,PI*.8,PI*2.2)
  ctx.closePath()
  ctx.fillStyle=color
  ctx.lineWidth=2
  ctx.strokeStyle=slate
  ctx.stroke()
  ctx.fill()
  circle(ctx,0,-20,4,selected?slate:'#fff')
  ctx.restore()
}

export function paintOverlay(ctx,state,v,radar=false,pick=null,route=null,stations=null) {
  if(radar&&state.practice){
    practiceRadar(ctx,state,v)
    return []
  }
  const railHits=paintRail(ctx,state,v,radar,pointOf,stations,pick?.platform??state.pin?.platform)
  if(!state.player.rail)routeLine(ctx,route || state.route,v,radar)
  if(state.net){
    const online=state.net
    const dye=team=>team==='r'?'#ff665c':team==='s'?'#50d3ff':'#ffce65'
    ctx.save()
    for(const z of online.zones){
      const q=pointOf(z,v)
      if(q.x< -40||q.x>v.w+40||q.y< -40||q.y>v.h+40)continue
      const color=dye(z.owner)
      circle(ctx,q.x,q.y,Math.max(6,z.radius*v.k),color+'38',color,1.4)
      circle(ctx,q.x,q.y,radar?4:6,color,z.hot?'#fff':'#201c1a',z.hot?2.5:1.6)
      if(!radar&&v.k>.12){
        ctx.font='bold 13px sans-serif';ctx.textAlign='center'
        ctx.strokeStyle='#111924';ctx.lineWidth=3.5;ctx.fillStyle=color
        ctx.strokeText(z.name,q.x,q.y-12);ctx.fillText(z.name,q.x,q.y-12)
      }
    }
    for(const n of online.peers){
      if(n.dead||n.room||n.team!==online.team&&(!radar||dist(n,state.player)>75))continue
      const q=pointOf(n,v)
      circle(ctx,q.x,q.y,radar?3:4,nameColour(online.team,n.team),'#13171a',1)
    }
    for(const n of online.cops){
      const q=pointOf(n,v)
      circle(ctx,q.x,q.y,4,'#3151ed','#fafafa',1.3)
    }
    ctx.restore()
  }
  patrols(ctx,state.life,v)
  const border=radar? v.w/2-9:0
  if (state.car && state.car!==state.player.car && dist(state.player,state.car)>4) {
    const q=pointOf(state.car,v,border)
    carIcon(ctx,q.x,q.y,radar?7:10)
  }
  if (!pick && state.goal && state.pin && dist(state.pin,state.goal)>2 && !radar)
    flag(ctx,pointOf(state.goal,v),false,false)
  const target=pick||state.waterTarget||state.player.shoreHint||state.pin||('guidance' in state?state.guidance:state.goal)
  if(state.chase?.escape&&state.chase.active&&state.chase.car){
    const threat=pointOf(state.chase.car,v)
    circle(ctx,threat.x,threat.y,5.1,'#e4452f','#ffd4b7',1.2)
  }
  for(const enemy of state.enemies||[])if(enemy.hp>0){
    const q=pointOf(enemy,v)
    circle(ctx,q.x,q.y,3.8,'#e04035','#7b1010',1)
  }
  const aligning=radar&&v.lane&&state.player.car&&v.k>=2&&v.distance*v.k<border-10
  if (target&&(!aligning||!target.service)) flag(ctx,pointOf(target,v,border),true,radar)
  const player=pointOf(state.player,v)
  if (!radar) circle(ctx,player.x,player.y,19,'#358cdb3a','#7eccffb0')
  if(aligning)parking(ctx,v,state.player.car)
  else drawPlayer(ctx,player.x,player.y,state.player.yaw-v.yaw,radar?7.2:10)
  if (radar) {
    const x=v.w/2-sin(v.yaw)*(v.w/2-10), y=v.h/2-cos(v.yaw)*(v.h/2-10)
    circle(ctx,x,y,7.5,'#121923ed','#b3becb',1)
    caption(ctx,x,y+.5,'С',10,'#fff',null,850)
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(-v.yaw)
    ctx.beginPath()
    ctx.moveTo(-3,-5)
    ctx.lineTo(0,-9)
    ctx.lineTo(3,-5)
    ctx.fillStyle='#ff493b'
    ctx.fill()
    ctx.restore()
  }
  return railHits
}

export function scaleText(v) {
  const length=[2,5,10,20,50,100,200,500,1000,2000,5000,10000,20000].find(n=>n*v.k>=46)||20000
  return [formatDistance(length), length*v.k]
}

function practiceRadar(ctx,state,v){
  const r=state.practice,c=r.car,goal=practiceStops[r.index],limit=v.w/2-9
  const p=pointOf(goal,v,limit)
  const center=pointOf(c,v)
  ctx.save()
  const u=Math.cos(v.yaw),w=Math.sin(v.yaw)
  const lead=pointOf(goal,v)
  ctx.lineWidth=1.6;ctx.strokeStyle='#ffcb47'
  ctx.setLineDash([3,4]);ctx.beginPath()
  ctx.moveTo(center.x,center.y);ctx.lineTo(lead.x,lead.y)
  ctx.stroke();ctx.setLineDash([])
  for(const o of state.fixtures.objects.values())if(o.kind==='cone'&&o.hp){
    const dx=o.x-v.x,dz=o.z-v.z
    if(Math.abs(dx)+Math.abs(dz)>58)continue
    circle(ctx,center.x+(dx*u+dz*w)*v.k,center.y+(dz*u-dx*w)*v.k,2.38,'#ff873d','#351800',1)
  }
  circle(ctx,p.x,p.y,5.25,'#ffc946','#241d16')
  ctx.translate(center.x,center.y);ctx.rotate(c.yaw-v.yaw)
  const length=vehicleLength(c)*v.k,width=vehicleWidth(c)*v.k
  ctx.lineWidth=1.2;ctx.strokeStyle='#111e2c';ctx.fillStyle='#fffbec'
  ctx.beginPath();ctx.rect(-width/2,-length/2,width,length)
  ctx.fill();ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-3,-length/2-1);ctx.lineTo(0,-length/2-5);ctx.lineTo(3,-length/2-1)
  ctx.fillStyle='#b8e3ff';ctx.fill()
  ctx.restore()
}
