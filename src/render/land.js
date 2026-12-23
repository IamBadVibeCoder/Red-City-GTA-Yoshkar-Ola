import {paintFork,median} from './road-forks73.js'
import {schoolTexture70} from './school-track70.js'
import {staticTile} from './frustum.js'
import {prepareTrack} from './druzhba-track.js'
import {arenaSectors} from './druzhba.js'
import {wasteShelters} from './waste.js'
import {courtAprons} from './court-aprons.js'
import {brugesDock} from './bruges-dock.js'
import {cutUnderpasses,underpassMesh} from './quay-underpasses.js'
import {chavaynAlley} from './boulevard.js'
import {localTurn} from './turns.js'
import {archiveQuay} from './east-rim.js'
import {roadPaving} from './road-deck.js'
import {spanPaving} from './river-bridges.js'
import {Meadow} from './meadow.js'
import {Grove} from './grove.js'
import {terminal} from './terminals.js'
import {maxRoadSpan,roadChunks,stripChunk} from './road-tiles.js'
import {surfaceKind,soilStrip} from './road-soil.js'
import {parkway} from './parkway.js'
import {recreation} from './recreation.js'
import {parking} from './parking.js'
import {railway} from './railway.js'
import {edges,crossing} from './streets.js'
import {boulevard} from './avenue.js'
import {Horizon,fadeMaterial,band,farRange} from './visibility.js'
import {promenade,earthChunks,zone} from './coast.js'
import * as T from 'three'
import {District} from './buildings.js'
import {gradedBuilding} from './grade-buildings.js'
import {surfaces} from './materials.js'
import {tree,vegetation,foliageMaterials} from './planting.js'
import {disposeGroup} from './mesh.js'
import {dist} from '../geo/index.js'
import {missingWalk,crossingRoad} from '../geo/street-marks.js'
import {turnArrows} from './turn-arrows.js'
import {paintLanes,paintTwoWay} from '../vehicles/lane-lines.js'
import {trolleyWires} from '../vehicles/wires.js'
const tile=128
const grid=v=>Math.floor(v/tile)

// Keep partially built geometry out of the scene. The old group stays
// visible while we generate the new one, including signs and tree data.
function complete(work,end){
  do{
    if(work.parts.next().done)return true
  }while(end===Infinity||performance.now()<end)
  return false
}
function roadway(group,s,detail){
  if(s.id===80105&&group.world.sites.brugesDock)return brugesDock(group,detail)
  if(s.quaySteps||s.r.beachStair||s.r.shortSpan||s.r.walkbridge||s.r.spanApproach||s.r.landingStage||s.r.railWalk||
    s.r.bridge&&(s.r.viaduct||s.r.riverWalk))return
  if(s.r.river){
    if(!s.r.drive)return spanPaving(group,s)
    if(detail)trolleyWires(group,s)
    return roadPaving(group,s)
  }
  const {a,b,r,len}=s,w=r.width,drive=r.drive
  const link=s.source||s
  if(link.exit||link.frontier||s.r.retreat)localTurn(group,s,detail)
  const ground=surfaceKind(r)
  if(ground>=0)return soilStrip(group,s,ground)
  const stones=r.surface==='stones'
  const y=r.bridge?.035:drive?.013:r.type==='footway'?-.009:-.014
  const road=group.use(drive&&!stones?'tar':'paving')
  const surface=stones?0xf0d4c3:drive?(r.type==='service'?0xf0f0ee:0xd9dfe5):0xdedacc
  const repeat=stones?2.45:drive?4.7:3.3
  const strip=(g,c,width,lift,offset=0,pad=0)=>s.source?
    stripChunk(g,s,c,width,y+lift,repeat,pad,offset):
    g.strip(c,a.x,a.z,b.x,b.z,width,y+lift,repeat,pad,offset)
  if(r.bareVerge){
    // Two narrow shoulders never cover the middle of a bending road.
    for(const sign of [-1,1])strip(group.use('sand'),0xbda991,.83,-.024,sign*(w*.5+.37),.37)
  }
  const firstVertex=road.pos.length/3
  strip(road,r.bareVerge?0xe1d7c7:surface,w,0,0,Math.min(w*.24,1.35))
  if(!drive&&!r.bridge)return
  if(detail&&drive)trolleyWires(group,s)
  const angle=Math.atan2(s.dz,s.dx)
  if(drive&&r.type!=='service'&&r.type!=='track'&&w>4){
    const left=missingWalk(group.world,r,-1)?0:1.73,right=missingWalk(group.world,r,1)?0:1.73
    if(left||right)strip(group.use('paving'),link.frontier?0x958576:0xcbbfb3,w+left+right,-.019,(right-left)*.5,.24)
    const ink=group.use('stripes')
    if(group.groundGrid)ink.over(road,firstVertex)
    if(len>3)edges(group,s,detail,y)
    if(r.oneway)paintLanes(group,s,y)
    else paintTwoWay(group,s,y)
    median(group,s,y)
    turnArrows(group,s,y)
    ink.release?.()
    paintFork(group,s,y,road,surface,firstVertex)
  }
  if(r.bridge&&!r.river){
    const steel=group.use('plain'),x=(a.x+b.x)*.5,z=(a.z+b.z)*.5
    steel.box(0x747c82,x,-.32,z,len+.32,.63,w+.67,angle)
    for(const side of [-1,1]){
      const ex=x-s.dz*(w/2+.24)*side,ez=z+s.dx*(w/2+.24)*side
      for(const height of [.21,.66,1.08])steel.box(0xd5d3c7,ex,height,ez,len+.13,.086,.093,angle)
      if(detail)for(let t=0;t<len;t+=2.2)steel.box(0x71777c,ex+s.dx*(t-len/2),.57,ez+s.dz*(t-len/2),.08,1.13,.08)
    }
  }
}
const areaMats={
  water:['river',0xd1e8fa,-.044,5],
  square:['paving',0xe8c9b0,-.021,3.8],parking:['tar',0xfbf3f0,-.027,6.2],
  park:['lawn',0xd3cd96,-.061,4.7],forest:['lawn',0x839656,-.078,6.2],
  grass:['lawn',0xc7d6a5,-.05,4.3],playground:['lawn',0xcbcf98,-.034,5],
  industrial:['tar',0xcbbbb3,-.081,6],sand:['sand',0xfff8e9,-.062,10],
  pitch:['lawn',0x76c095,-.041,5],farmland:['lawn',0xb7af85,-.069,8]
}
export class Terrain {
  active=new Map()
  queue=[]
  constructor(scene,world,atlas) {
    this.scene=scene;this.world=world
    const m=this.material=surfaces(atlas)
    this.edge=band(0,0)
    this.detailEdge=band(0,0)
    this.wind=foliageMaterials(m,this.edge,this.detailEdge)
    this.meadow=new Meadow(scene,world,this.wind)
    this.crowns=new Grove(scene,this.wind,m.spruce.map)
    this.wind.zone=this.crowns.zone
    this.backdrop=new Horizon(scene,world,this.edge)
    for(const name of ['district','retail','workshop','curtain','brick','ornament','panel','brickwork','factory','cottage','plain'])fadeMaterial(m[name],this.edge)
    m.details=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    fadeMaterial(m.details,this.detailEdge)
    this.surface=new T.Group();scene.add(this.surface)
    this.setQuality(1)
  }
  setQuality(q){
    if(q===this.q)return
    this.q=q
    this.range=[327,455,630][q]
    this.detailRadius=[171,216,267][q]
    this.edge.value.set(this.range-134,this.range-42)
    this.detailEdge.value.set(this.detailRadius-119,this.detailRadius-51)
    this.focus=null
  }
  *blocks(i,j,detail,obj) {
    const w=this.world,g=new District(w)
    g.groundGrid={}
    const x=(i+.5)*tile,z=(j+.5)*tile
    const within=(a,b)=>grid(a)===i&&grid(b)===j
    let segments=0
    for(const s of w.near(x,z,96,'segments')){
      if(++segments%24===0)yield
      if(s.len>maxRoadSpan){
        for(const part of roadChunks(s)){
          if(within((part.a.x+part.b.x)*.5,(part.a.z+part.b.z)*.5))roadway(g,part,detail)
        }
        continue
      }
      const cx=(s.a.x+s.b.x)*.5,cz=(s.a.z+s.b.z)*.5
      if(within(cx,cz))roadway(g,s,detail)
    }
    yield
    for(const b of w.near(x,z,96,'buildings')){
      if(!within(b.x,b.z))continue
      gradedBuilding(g,b,detail)
      yield
    }
    for(const a of w.near(x,z,96,'turnPads')){
      if(within(a.x,a.z))terminal(g,a,detail)
    }
    archiveQuay(g,x,z,within,detail)
    railway(g,x,z,within,detail)
    yield
    courtAprons(g,x,z,within,detail)
    wasteShelters(g,x,z,within,detail)
    parking(g,x,z,within,detail)
    recreation(g,x,z,within,detail)
    if(i>=-9&&i<=-7&&j>=-8&&j<=-6)arenaSectors(g,within,detail)
    yield
    parkway(g,x,z,within,detail)
    chavaynAlley(g,x,z,within,detail)
    for(const p of w.near(x,z,96,'crossings')){
      if(!within(p.x,p.z))continue
      const road=crossingRoad(w,p)
      if(!road)continue
      crossing(g,road,p,detail)
    }
    yield
    g.canopy=[]
    vegetation(g,x,z,within,detail,this.q)
    obj.userData.canopy=g.canopy
    yield
    const cellar=w.sites.moduleStair60
    if(cellar&&Math.abs(x-cellar.x)<219&&Math.abs(z-cellar.z)<219)cutUnderpasses(g,[cellar])
    if(w.sites.underpasses?.length){
      const near=w.sites.underpasses.filter(q=>Math.abs(x-q.x)<219&&Math.abs(z-q.z)<219)
      cutUnderpasses(g,near)
      for(const q of near)if(within(q.x,q.z))underpassMesh(g,q,detail)
    }
    if(g.batches.has('arenaFloor'))prepareTrack(this.material.arenaFloor)
    yield* g.meshes(this.material,obj)
  }
  tile(i,j,detail,end=Infinity) {
    if(!this.pending){
      const mesh=new T.Group()
      this.pending={i,j,detail,mesh,parts:this.blocks(i,j,detail,mesh)}
    }
    if(!complete(this.pending,end))return
    const {mesh}=this.pending
    this.pending=null
    this.scene.add(staticTile(mesh))
    return mesh
  }
  *areas(p,q,r,mesh){
    const shapes=new District(this.world)
    shapes.groundGrid={extent:{x:p.x,z:p.z,r:r+270}}
    shapes.surfExtent={x:p.x,z:p.z,r:farRange[q]+221}
    shapes.canopy=mesh.userData.canopy=[]
    yield* earthChunks(shapes,p,farRange[q]+230)
    yield
    if(Math.hypot(p.x-2436,p.z+477)<r+180)boulevard(shapes,tree)
    if(Math.hypot(p.x-1211,p.z+71)<r+290)promenade(shapes)
    yield
    let count=0
    for(const a of this.world.near(p.x,p.z,r+175,'areas')){
      const style=areaMats[a.type]
      if(style)zone(shapes,a,style)
      if(++count%12===0||a.type==='water')yield
    }
    const near=this.world.sites.underpasses?.filter(q=>Math.abs(p.x-q.x)<r+318&&Math.abs(p.z-q.z)<r+318)
    if(near?.length)cutUnderpasses(shapes,near)
    const cellar=this.world.sites.moduleStair60
    if(cellar&&Math.abs(p.x-cellar.x)<r+318&&Math.abs(p.z-cellar.z)<r+318)cutUnderpasses(shapes,[cellar])
    if(shapes.batches.has('schoolFloor'))schoolTexture70(this.material.schoolFloor)
    yield* shapes.meshes(this.material,mesh)
    for(const child of mesh.children)child.castShadow=false
  }
  plan(p,angle=p.yaw||0){
    this.focus={x:p.x,z:p.z}
    const r=this.range
    this.backdrop.plan(p,this.q,angle)
    const lead=Math.min(88,Math.abs(p.speed||0)*3.2)
    const aheadX=Math.sin(angle)*lead,aheadZ=-Math.cos(angle)*lead
    const needs=new Set()
    this.queue=[]
    for(let i=grid(p.x-r-183);i<=grid(p.x+r+183);++i)for(let j=grid(p.z-r-183);j<=grid(p.z+r+183);++j){
      const d=Math.hypot(p.x-(i+.5)*tile,p.z-(j+.5)*tile)
      const front=Math.hypot(p.x+aheadX-(i+.5)*tile,p.z+aheadZ-(j+.5)*tile)
      const nearest=Math.min(d,front)
      const id=i*10000+j
      const existing=this.active.get(id)
      if(nearest>r+(existing?149:99))continue
      const detailed=nearest<(this.detailRadius+(existing?.detail?83:54))
      if(!existing||existing.detail!==detailed)this.queue.push({id,i,j,d:Math.min(d*1.17,front)+(existing?41:0),detail:detailed})
      needs.add(id)
    }
    for(const [id,old] of this.active)if(!needs.has(id)){
      disposeGroup(old.mesh);this.active.delete(id)
    }
    this.queue.sort((a,b)=>a.d-b.d)
    const work=this.pending
    if(work){
      const k=this.queue.findIndex(t=>t.i===work.i&&t.j===work.j&&work.detail===t.detail)
      if(k<0){
        disposeGroup(work.mesh)
        this.pending=null
      }else if(k>0)this.queue.unshift(...this.queue.splice(k,1))
    }
    if(!this.lastArea||dist(p,this.lastArea)>105||this.lastArea.q!==this.q){
      if(this.groundWork)disposeGroup(this.groundWork.mesh)
      this.lastArea={...this.focus,q:this.q}
      const mesh=new T.Group()
      this.groundWork={mesh,parts:this.areas(this.lastArea,this.q,r,mesh)}
    }
  }
  stream(end){
    if(this.groundWork){
      if(!complete(this.groundWork,end))return
      disposeGroup(this.surface)
      this.surface=this.groundWork.mesh
      this.groundWork=null
      this.scene.add(staticTile(this.surface))
    }
    while(this.queue.length&&(end===Infinity||performance.now()<end)){
      const t=this.queue[0]
      const mesh=this.tile(t.i,t.j,t.detail,end)
      if(!mesh)return
      this.queue.shift()
      const old=this.active.get(t.id)
      if(old)disposeGroup(old.mesh)
      this.active.set(t.id,{detail:t.detail,mesh})
    }
  }
  update(p,time,wet,force=false,angle=p.yaw||0,wind=.61) {
    this.wind.value=time
    this.wind.gain.value=(.191+wind*1.23)*(1+.29*Math.sin(time*.67)*Math.sin(time*.23))
    // A hard relocation (load, transit, fast travel) gets a coherent first frame.
    if(!this.focus||dist(p,this.focus)>135)force=true
    const end=force?Infinity:performance.now()+[2.2,3.3,4][this.q]
    if(force||dist(p,this.focus)>27)this.plan(p,angle)
    this.stream(end)
    if(force||performance.now()<end)this.backdrop.advance(end,force)
    this.crowns.update(this,p)
    this.meadow.update(p,this.q,force)
  }
}
