import {schoolHardCourt} from './school70.js'
import {pavedApproach} from './entry-walk53.js'
import {arenaSurface} from './druzhba.js'
import {flowerBed,playPad} from './courts42.js'
import {missingWalk} from './street-marks.js'
import {contains,inside} from './index.js'
import {bank,halfWidth} from './quay.js'
import {byLanding,landingLevel,stage,stageLocal} from './landing-stage.js'
import {coffeeLevel,coffeeSteps,nearCoffeePier,onLadder} from './coffee-pier.js'
import {nearDock,dock,dockLevel} from './bruges-dock.js'
import {underpassAt} from './quay-underpasses.js'
import {nearTower,towerFloor} from './beach.js'
import {pontoonT} from './local-spans.js'
import {gabriel} from './basin.js'
import {onDrivingPad} from './training.js'

// Match the floor selected in indoors/room.js. Individual venue profiles
// override the default for their category, even in two branches of one chain.
const timber=new Set(['books','cafe','bar','bakery','bridal','clothes','gallery','hotel','sauna',
  'temple','theatre','furniture','education','salon'])
function indoors({room,tenant},x,z){
  if(room.home){
    if(room.home.stairs?.inside(x,z))return 'stone'
    return room.home.levels?'tile':'wood'
  }
  const p=room.profile
  if(room.suite||p?.family==='suite'){
    // inn-suite.js attaches the rug and bed to the left wall, rotated 90°.
    return Math.abs(x+room.width*.5-1.569)<1.142&&Math.abs(z-.27)<1.324?'carpet':'wood'
  }
  if(p?.code==='inspector')return 'carpet'
  if(p)return p.wood?'wood':'tile'
  const kind=room.shop?.category
  if(kind)return timber.has(kind)?'wood':'tile'
  return timber.has(tenant?.type)||tenant?.type==='museum'||tenant?.type==='restaurant'?'wood':'tile'
}

const promenade=[...bank(halfWidth),...bank(-halfWidth).reverse()].flatMap(p=>[p.x,p.z])
const empty=[]
function deck(w,x,z,y){
  if(y<0&&underpassAt(w,x,z))return 'stone'
  // Use the physical strip, not the nearest OSM way. The two carriageways,
  // sidewalks and the routes underneath a bridge can all share a cell.
  for(const b of w.layers?.riverDeck?.at(x,z)||empty){
    const dx=x-b.x0,dz=z-b.z0,t=dx*b.c+dz*b.s,v=dz*b.c-dx*b.s
    if(t<(b.pontoon?b.length-50:0)||t>b.length||v<b.left||v>b.right)continue
    if(b.pontoon)return t>=pontoonT[2]&&t<=pontoonT[6]?'metal':'wood'
    if(b.walk)return b.id===4557?'tar':'stone'
    return v>=b.outer[0]&&v<=b.outer[1]?'tar':'stone'
  }
  if(w.sites?.viaducts){
    const b=w.roadDeck?.(x,z,y)
    if(b?.railViaduct&&b.height(x,z)){
      const t=b.t(x,z)
      return Math.abs(b.v(x,z)-b.offset(t))<=b.roadHalf(t)?'tar':'stone'
    }
  }
  if(w.sites?.pier&&byLanding(x,z)&&landingLevel(x,z)!=null)
    return stageLocal(x,z).d>stage.foot?'stone':'wood'
  if(w.sites?.brugesDock&&nearDock(x,z)){
    const level=dockLevel(x,z)
    if(level!=null)return level===dock.level?'wood':'stone'
  }
  if(w.sites?.coffeePier&&nearCoffeePier(x,z)&&coffeeLevel(x,z)!=null){
    const {u,d}=coffeeSteps.landing.local(x,z)
    if(onLadder(u,d))return 'metal'
    return u>=0&&u<=coffeeSteps.landing.length&&d<=0&&d>=-coffeeSteps.width?'wood':'stone'
  }
  if(w.sites?.beach&&nearTower(x,z)&&towerFloor(x,z,y))return 'metal'
  if(w.sites?.square&&x>1137&&x<1307&&z> -314&&z<160&&inside(x,z,promenade))return 'stone'
  if(w.sites?.square&&(x-gabriel.x)**2+(z-gabriel.z)**2<=gabriel.r**2)return 'stone'
}

function strip(r){
  if(r.surface==='wood'||r.landingStage)return 'wood'
  if(r.surface==='metal')return 'metal'
  if(r.surface==='stones')return 'stone'
  if(!r.bridge&&!r.passage){
    switch(r.surface){
      case 'sand':return 'sand'
      case 'gravel':case 'fine_gravel':case 'compacted':return 'grit'
      case 'dirt':case 'ground':case 'earth':case 'unpaved':return 'earth'
    }
  }
  return r.drive?'tar':'stone'
}
const any=()=>true
function street(w,x,z){
  const grid=w.layers?.segments
  if(!grid?.around){
    const road=w.nearest?.(x,z,12,any)
    return road&&road.d<=road.s.r.width*.5+.32?strip(road.s.r):null
  }
  // Reproduce land.js and road-soil.js strips, including the lengthwise
  // overlap at corners. At a junction the topmost strip takes precedence.
  let kind=w.courtSurface?.(x,z)??null,best=kind?-.001:-Infinity
  for(const s of grid.around(x,z,1.73)){
    const r=s.r
    const dx=x-s.a.x,dz=z-s.a.z,u=dx*s.dx+dz*s.dz,v=Math.abs(dz*s.dx-dx*s.dz)
    if(u< -1.53||u>s.len+1.53||v>r.width*.5+1.73)continue
    if(r.walkbridge||r.beachStair||r.railWalk||r.riverWalk||r.viaduct&&r.bridge)continue
    let surface=strip(r)
    let height
    if(surface==='earth'||surface==='grit'||surface==='sand'){
      const dirt=surface==='earth'
      const spread=dirt&&!r.drive?.61:dirt&&r.width<=4.05?.563:.538
      const half=r.width*spread,pad=Math.min(half*.73,1.53)
      if(v>half||u< -pad||u>s.len+pad)continue
      height=r.drive?.005:-.016
    }else{
      const pad=Math.min(r.width*.24,1.35)
      height=r.bridge?.035:r.drive?.013:r.type==='footway'?-.009:-.014
      if(v>r.width*.5||u< -pad||u>s.len+pad){
        if(!r.drive||r.width<=4||r.type==='service'||r.type==='track'||u<-.24||u>s.len+.24)continue
        if(missingWalk(w,r,dz*s.dx-dx*s.dz))continue
        surface='stone'
        height-=.019
      }
    }
    if(height>best){best=height;kind=surface}
  }
  return kind
}

function rail(w,x,z,y){
  let kind=null
  for(const s of w.layers?.railGround?.at(x,z)||empty){
    const dx=x-s.a.x,dz=z-s.a.z,t=dx*s.dx+dz*s.dz,v=Math.abs(dz*s.dx-dx*s.dz)
    if(t<-.086||t>s.len+.086||v>s.halfWidth)continue
    if(s.platform){
      if(y>.3||v>s.a.w+(s.b.w-s.a.w)*t/s.len)continue
      return s.platform===116231142||s.platform===839837611?'stone':'tar'
    }
    if(Math.abs((w.trackHeight?.(x,z)||0)-y)<.4)kind=Math.abs(v-.76)<.038?'metal':'grit'
  }
  return kind
}

const under=(x,z,a)=>x>=a.left&&x<=a.right&&z>=a.top&&z<=a.bottom
// Walk the local polygons in render order. Only check large forest rings
// if the grass could mask an underlying industrial surface.
function parcel(w,x,z){
  const areas=w.layers?.areas?.at(x,z)||empty
  let kind
  for(const a of areas){
    if(!under(x,z,a))continue
    if(a.type==='square'&&contains(x,z,a))return 'tile'
    if(a.type==='parking'&&contains(x,z,a))kind='parking'
    if(a.type==='sand'&&kind!=='parking'&&contains(x,z,a))kind='sand'
    if(a.type==='industrial'&&!kind&&contains(x,z,a))kind='industrial'
  }
  if(kind==='parking')return 'tar'
  if(!kind)return 'grass'
  for(const a of areas){
    if(!under(x,z,a))continue
    if(a.type==='grass'||a.type==='park'||a.type==='pitch'||a.type==='playground'||
       kind==='industrial'&&(a.type==='forest'||a.type==='farmland')){
      if(contains(x,z,a))return 'grass'
    }
  }
  return kind==='sand'?'sand':'tar'
}

function frontage(w,x,z){
  if(!w.retailWalk?.(x,z))return null
  // The clearance reserved for shop sidewalks also includes fuel aprons.
  for(const cover of w.layers?.ceilings?.at(x,z)||empty){
    if(under(x,z,cover)&&contains(x,z,cover)&&w.sites.fuelStops?.some(d=>d.b.filling?.cap===cover))return 'tar'
  }
  return 'stone'
}

export function shoeSurface(game,n,x,z){
  if(game.room)return indoors(game,x,z)
  if(n.support)return n.support.car?'metal':'stone'
  if(n.terrace)return 'stone'
  const w=game.world,y=n.ground||0
  const platform=deck(w,x,z,y)
  if(platform)return platform
  if(y<-.03&&w.riverBank){
    const shore={}
    if(w.riverBank(x,z,shore))return shore.style===2?'sand':shore.style===0?'grass':'stone'
  }
  if(y>.1&&y<.16&&flowerBed(w,x,z))return "grass"
  if(y>.07)return rail(w,x,z,y)||'stone'
  const arena=w.sites?.druzhba&&arenaSurface(x,z)
  if(arena)return arena
  if(schoolHardCourt(w,x,z))return 'tar'
  if(onDrivingPad(w,x,z)||w.bluesPaving?.(x,z))return 'tar'
  const square=w.sites?.square
  if(square&&under(x,z,square)&&contains(x,z,square))return 'tile'
  const path=street(w,x,z)
  if(path)return path
  const pad=playPad(w,x,z)
  if(pad)return pad.style===1?'sand':pad.style===2?'grit':'tar'
  if(w.onTurnPad?.(x,z)||w.parkingLane?.(x,z))return 'tar'
  return rail(w,x,z,y)||frontage(w,x,z)||(pavedApproach(w,x,z)?'stone':parcel(w,x,z))
}
