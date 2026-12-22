import {packFacade} from './facade-data.js'
import * as T from 'three'
import {artGallery} from './gallery.js'
import {station} from './civic.js'
import {apostles,theatre,cathedral,bells} from './heritage.js'
import {DistrictBatch} from './district-batch.js'
import {projectSurface} from './town-materials.js'
import {facadeChunks} from './shadow-range.js'
import {bridgeGate} from './bridge-gate.js'
import {resurrectionChurch,trinityChurch} from './shore-churches.js'

export const shorelineSources={bridgeGate,resurrectionChurch,trinityChurch}
export const sources={gallery:artGallery,station,apostles,theatre,cathedral,bells,...shorelineSources}
export function localSites({sites}){
  const {station:s,civicLamps,stationPots,towerLamps}=sites
  const point=({x,z,angle,artLamp,parking,square,tower})=>({x,z,angle,artLamp,parking,square,tower})
  return {resurrection:sites.resurrection,trinity:sites.trinity,station:s&&{p:s.p,holes:s.holes},civicLamps:civicLamps?.map(point),stationPots:stationPots?.map(point),
    towerLamps:towerLamps?.map(point)}
}

export function prepareLandmark(key,sites){
  const builder=sources[key],out=new T.Group(),batch=new DistrictBatch(),clocks=[]
  const capture=(walls,style=false)=>{
    clocks.push({style,faces:walls.map(([w,...args])=>[[w.x,w.z,w.angle],...args])})
  }
  // Movable parts are attached to the main scene at runtime. Only stationary
  // vertices, their UVs, the reduced shadow range and clock mounts travel.
  builder(batch,{sites},new T.Group(),capture)
  const mesh=batch.build(new T.MeshBasicMaterial(),out,true)
  if(!mesh)return null
  projectSurface(mesh,4.05,key==='apostles'?'clock':true)
  if(key!=='cathedral'&&key!=='theatre')facadeChunks(out,Infinity)
  return {...packFacade(out.children[0].geometry),clocks}
}
