import {coffeeCut} from './coffee-pier.js'
import {raisedBasin} from './basin.js'
import {campusBank,hardened} from './east-rim.js'
import {stage,stageAt,stageLocal} from './landing-stage.js'
import table from './foreshore.json' with {type:'json'}

// Each profile follows one ring of an OSM water body. The toe stays at
// the mapped edge. The upper rim is displaced towards the land.
const cache=new WeakMap()
export function sections(a,id=a.id){
  if(cache.has(a))return cache.get(a)
  // Keep the original ring for the map without building any slope faces.
  const raised=raisedBasin(a)
  const rings=[a.p,...a.holes||[]].map((p,r)=>{
    const row=table[id]?.[r]
    const points=[]
    const pier=id===2392&&p[0]===392.6&&p[1]===1146.4
    let k=0
    for(let i=0;i<p.length;i+=2){
      const x=p[i],z=p[i+1]
      const dx=p[(i+2)%p.length]-x,dz=p[(i+3)%p.length]-z
      const pieces=Math.max(1,Math.ceil(Math.hypot(dx,dz)/19))
      for(let j=0;j<pieces;j++,k+=3){
        const bx=x+dx*j/pieces,bz=z+dz*j/pieces
        const u=(row?.[k]||0)*.01,v=(row?.[k+1]||0)*.01
        const x1=bx+u,z1=bz+v
        if(raised){
          points.push({x:bx,z:bz,u:bx,v:bz,style:4})
        }else if(pier&&i===432&&j>0&&p[432]===792.6&&p[433]===389.4){
          points.push(campusBank(j,pieces))
        }else if(pier&&(i===434||i===436&&j===0)&&p[434]===953&&p[435]===447.4&&p[436]===1088.6){
          const q=hardened(i===434?j:1,i===434?pieces:1)
          if(i===436)q.style=row?.[k+2]||0
          points.push(q)
        }else if(pier&&i>=476&&i<=486){
          const u=i===486?stage.left:i===478&&j===0?stage.right:
            Math.min(stage.right-.31,Math.max(stage.left+.31,stageLocal(bx,bz).u))
          const t=i===476?{x:bx,z:bz}:stageAt(u,stage.high)
          points.push({x:bx,z:bz,u:t.x,v:t.z,style:i===486?1:5})
        }else points.push({x:bx,z:bz,u:x1,v:z1,style:row?.[k+2]||0})
      }
    }
    if(row&&k!==row.length)throw Error('Mismatched coast profile '+id+' / '+r)
    if(id===2889){
      const k=points.findIndex(q=>q.x===2276.05&&q.z===-1233)
      if(k>=0&&points[k+1]?.x===2287.9)points.splice(k+1,0,...coffeeCut(points[k],points[k+1]))
    }
    return points
  })
  cache.set(a,rings)
  return rings
}
export function topOfBank(a,id){
  return sections(a,id).map(points=>points.map(q=>[q.u,q.v]))
}

const grids=new WeakMap()
const empty=Object.freeze([]),size=32
export const toeY=-3.29
export const rimY=-.033
const gridKey=(i,j)=>i*65536+j
// Index only the rings of water bodies near a visited tile. The same
// triangles drive ground contact and the visible slope.
function areaGrid(world,i,j){
  let grid=grids.get(world)
  if(!grid){
    grid={active:new Set(),seen:new Set(),edges:new Map()}
    grids.set(world,grid)
  }
  const key=gridKey(i,j)
  if(!grid.active.has(key)){
    grid.active.add(key)
    for(const a of world.near((i+.5)*size,(j+.5)*size,26,'water')){
      if(grid.seen.has(a))continue
      grid.seen.add(a)
      for(const row of sections(a))for(let k=0;k<row.length;k++){
        const s=row[k],t=row[(k+1)%row.length]
        if(s.style>=3)continue
        const l=Math.min(s.x,t.x,t.u,s.u),r=Math.max(s.x,t.x,t.u,s.u)
        const top=Math.min(s.z,t.z,t.v,s.v),bottom=Math.max(s.z,t.z,t.v,s.v)
        const edge={s,t,l,r,top,bottom}
        for(let x=Math.floor(l/size);x<=Math.floor(r/size);x++)for(let z=Math.floor(top/size);z<=Math.floor(bottom/size);z++){
          const cell=gridKey(x,z)
          const block=grid.edges.get(cell)
          if(block)block.push(edge)
          else grid.edges.set(cell,[edge])
        }
      }
    }
  }
  return grid.edges.get(key)||empty
}
export function localBanks(world,x,z){
  return areaGrid(world,Math.floor(x/size),Math.floor(z/size))
}
function barycentric(x,z,ax,az,bx,bz,cx,cz){
  const u=bx-ax,v=bz-az,k=cx-ax,q=cz-az
  const d=u*q-v*k
  if(Math.abs(d)<1e-8)return -1
  const b=((x-ax)*q-(z-az)*k)/d
  if(b< -1e-7||b>1.0000001)return -1
  const c=((z-az)*u-(x-ax)*v)/d
  return c>=-1e-7&&c+b<=1.0000001?Math.max(0,c):-1
}
export function bankLevel(w,x,z,info){
  if(!w.layers?.water)return 0
  for(const {s:a,t:b,l,r,top,bottom} of localBanks(w,x,z)){
    if(x<l||x>r||z<top||z>bottom)continue
    let h=barycentric(x,z,b.u,b.v,a.u,a.v,a.x,a.z)
    if(h<0){
      h=barycentric(x,z,a.x,a.z,b.x,b.z,b.u,b.v)
      if(h<0)continue
      h=1-h
    }
    if(info){info.style=a.style;info.a=a;info.b=b;info.t=h}
    return rimY+(toeY-rimY)*h
  }
  return 0
}
