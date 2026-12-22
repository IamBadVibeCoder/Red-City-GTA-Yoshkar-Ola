import {vergeAt} from '../geo/nagorny-bank.js'
import {streetTexture} from './textures.js'
import {treeMix} from './grove.js'
import {habitat,bankDistance2} from './vegetation.js'
import * as T from 'three'
import {forestTile,keepClear,inside} from '../geo/wood.js'
import {random} from './mesh.js'
import {fadeMaterial} from './visibility.js'
const tints=[0xd4e4ae,0xffdca7,0xb6cca6,0xe3cd8d,0xcac89d,0xeac292,0xe8c277]
const tau=Math.PI*2
function plant(b,x,y,z,height,half,start,end,angle,color,n){
  for(let turn=0;turn<n;turn++){
    const a=angle+turn*Math.PI/n
    const sx=Math.cos(a)*half,sz=Math.sin(a)*half
    b.quad(color,[x-sx,y,z-sz],[x+sx,y,z+sz],[x+sx,height+y,z+sz],[x-sx,height+y,z-sz],
      [start,.079,end,.079,end,1,start,1],.54)
  }
}
function low(g,x,z,h,index,angle,tint){
  const start=[.002,.263,.503,.754][index],end=[.251,.493,.741,.999][index]
  const wide=index===3?.67:index===2?.37:index===1?.434:.56
  const shore={}
  const y=g.world.riverBank?.(x,z,shore)||0
  if(y&&shore.style!==0)return
  const b=g.use('shrubs')
  plant(b,x,y+vergeAt(g.world,x,z)-.113,z,h,h*wide,start,end,angle,tint??(index===3?0xb5b18c:0xe9e1d4),2)
}
// The pole can stand beside a planted verge. Prune the crown around
// the sign without moving the trunk or changing its collision volume.
// Query stop positions once per tile, never in the per-frame draw.
export function crownAtStop(p,stops){
  if(p.kind===3||p.h>13)return 1
  let d2=16
  for(const q of stops){
    const dx=p.x-q.x,dz=p.z-q.z
    d2=Math.min(d2,dx*dx+dz*dz)
  }
  if(d2>=16)return 1
  return Math.min(1,Math.max(.49,(Math.sqrt(d2)-.73)/(p.h*.39)))
}
export function tree(g,x,z,h,i,rot,detail=true,trim=1,colour,trunk=i){
  if(i===3||i===4){
    const b=g.use('spruce'),tint=colour??0xd4e4cc
    const pine=i===4
    for(let n=0;n<3;n++){
      const a=rot+n*Math.PI/3
      const dx=Math.cos(a)*h*.292*trim,dz=Math.sin(a)*h*.292*trim
      if(pine){
        const base=(.418+.047*Math.sin(a*5))*h,top=(.97+.026*Math.sin(a*7))*h
        if(n<2){
          const u=Math.cos(rot+n*Math.PI/2)*h,v=Math.sin(rot+n*Math.PI/2)*h
          b.quad(0xe4ae84,[x-u*.018,-.143,z-v*.018],[x+u*.018,-.143,z+v*.018],
            [x+u*.009,h*.59,z+v*.009],[x-u*.009,h*.59,z-v*.009],
            [.76,.756,.984,.756,.984,.994,.76,.994],.46)
        }
        const u=.25*n
        b.quad(tint,[x-dx*1.16,base,z-dz*1.16],[x+dx*1.16,base,z+dz*1.16],[x+dx*1.39,top,z+dz*1.39],[x-dx*1.39,top,z-dz*1.39],
          [u+.002,.752,u+.248,.752,u+.248,.998,u+.002,.998],.73)
      }else b.quad(tint,[x-dx,-.143,z-dz],[x+dx,-.143,z+dz],[x+dx,h,z+dz],[x-dx,h,z-dz],
        [.002,.001,.498,.001,.498,.749,.002,.749],.65)
    }
    g.canopy?.push([x,z,h*.255*trim,h,i,rot,tint,trim,trunk])
    return
  }
  const image=i===5?0:i
  const b=g.use('leaves'),u=[.001,.286,.655][image],v=[.284,.651,.999][image]
  const hash=Math.abs(Math.floor(x*43+z*13))
  const tint=colour??tints[hash%tints.length]
  const width=trim*(i===5?1.32:1)
  for(let turn=0;turn<2;turn++){
    const a=rot+turn*Math.PI/2,r=h*(v-u)*width
    const sx=Math.cos(a)*r,sz=Math.sin(a)*r
    if(i===5){
      // Only the hanging margins of the birch card, around a dark core.
      for(const side of [-1,1]){
        const t=.142+.017*side,f=.142+.14*side
        b.quad(0x9de4d1,[x,.04*h,z],[x+side*sx,.04*h,z+side*sz],[x+side*sx,h,z+side*sz],[x,h,z],
          [t,0,f,0,f,1,t,1],.54)
      }
    }else b.quad(tint,[x-sx,-.12,z-sz],[x+sx,-.12,z+sz],[x+sx,h,z+sz],[x-sx,h,z-sz],
      [u,0,v,0,v,1,u,1],.52)
  }
  // Fill the top of the crown with a smaller, offset card. The silhouettes
  // are intentionally the same in both detail bands.
  const a=rot+.77,r=h*(v-u)*.91*width
  const xx=Math.cos(a)*r,zz=Math.sin(a)*r
  if(i===5){
    for(let n=0;n<2;n++){
      const dx=Math.cos(a+n*Math.PI/2)*r*.69,dz=Math.sin(a+n*Math.PI/2)*r*.69
      b.quad(tint,[x-dx,-.12,z-dz],[x+dx,-.12,z+dz],[x+dx,h,z+dz],[x-dx,h,z-dz],
        [.655,0,.999,0,.999,1,.655,1],.58)
    }
  }else b.quad(tint,[x-xx,.32*h,z-zz],[x+xx,.32*h,z+zz],[x+xx,.98*h,z+zz],[x-xx,.98*h,z-zz],
    [u,.334,v,.334,v,1,u,1],.46)
  if(detail){
    if(hash%5===1)low(g,x+.11,z,.41+(hash%17)*.034,3,a)
  }
  g.canopy?.push([x,z,h*.39*trim,h,i,rot,tint,trim,trunk])
}
export function vegetation(g,x,z,within,near,q){
  const w=g.world
  const tile=forestTile(w,Math.floor(x/128),Math.floor(z/128))
  const {plants,woods,restricted}=tile
  const {banks,crown}=habitat(w,x,z,tile)
  const signs=w.stops?.length?w.near(x,z,96,'stops'):[]
  for(const p of plants){
    const {model,width,tint}=crown(p)
    const trim=signs.length?crownAtStop(p,signs):1
    tree(g,p.x,p.z,p.h,model,p.angle,near,width*trim,tint,p.kind)
  }
  if(!near)return
  for(const p of tile.gardens)low(g,p.x,p.z,p.h,p.kind,p.angle,0xcbc3a3)
  if(w.sites?.chavaynAlley&&x>89&&x<690&&z> -330&&z<105)
    for(const p of w.sites.chavaynAlley.shrubs)if(within(p.x,p.z))low(g,p.x,p.z,p.h,p.kind,p.angle)
  if(w.sites?.parkway&&x>=1130&&x<=1510&&z>=-440&&z<=258)
    for(const p of w.sites.parkway.shrubs)if(within(p.x,p.z))low(g,p.x,p.z,p.h,p.kind,p.angle)
  const understory=random(x*7319-z*524723)
  for(let i=0;i<(q===0?32:78);i++){
    const u=x+(understory()-.5)*128,v=z+(understory()-.5)*128
    if(!keepClear(w,restricted,u,v,1.327))continue
    const forest=woods.some(o=>o.type==='forest'&&inside(o,u,v))
    const damp=bankDistance2(banks,u,v)<25*25
    const id=damp?(understory()<.65?2:0):understory()<(forest?.72:.25)?(understory()<.58?0:1):understory()<.8?3:2
    const h=(id<2?(forest?1.53:1.04):damp?1.25:id===3?.49:.47)*(.66+understory()*.88)
    const a=understory()*tau
    if(id<2)g.canopy?.push([u,v,h*.74])
    const cluster=id<2?2:4
    for(let j=0;j<cluster;j++){
      const dx=understory()*.9,dz=understory()*.8
      low(g,u+dx,v+dz,h*(.78+understory()*.34),id,a+j*.93,damp?0xc0daa6:undefined)
    }
  }
}
// Shared vertex shader for the gentle swaying of the crown. Each vertex is
// weighted by its height so base and tree trunk do not slide on the ground.
export function foliageMaterials(m,edge,detail){
  const clock={value:0,gain:{value:1}}
  for(const name of ['leaves','shrubs','spruce']){
    const shrub=name==='shrubs'
    const tex=streetTexture(shrub?'autumn':name==='spruce'?'pine':'trees')
    tex.colorSpace=T.SRGBColorSpace
    m[name]=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:tex,alphaTest:.485})
    m[name].onBeforeCompile=shader=>{
      if(!shrub&&clock.zone)treeMix(shader,clock.zone,false)
      shader.uniforms.windTime=clock
      shader.uniforms.windGain=clock.gain
      shader.vertexShader='uniform float windTime,windGain;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float d=distance(position.xz,cameraPosition.xz);
        float wind=sin(position.x*.13+position.z*.18+windTime*.86)+sin(position.z*.06+windTime*1.93)*.4;
        wind*=windGain;
        transformed.x+=.006*wind*max(.0,position.y)*(1.-smoothstep(80.,160.,d));
        transformed.z+=.002*wind*max(.0,position.y);
      `)
    }
    m[name].customProgramCacheKey=()=>name+'Wind2'
    fadeMaterial(m[name],shrub?detail:edge)
  }
  return clock
}
