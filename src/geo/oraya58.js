import {edge} from './blocks.js'
import {clearanceTools} from './civic-square.js'
import {installWings} from './wings46.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'

// No. 64 has one entrance at each end. The card locates its icons on
// the centre line, so the recorded direction selects the exterior wall.
export const orayaProfiles=[
  [23225,'улица Орая, 64',9,3,[[2,8.3,6745],[1,31.67,6744],[0,7.32,6743]]],
  [13555,'улица Орая, 66',9,3,[[3,14.17,6398],[3,34.56,6399],[3,53.91,6400]]],
  [29884,'улица Льва Толстого, 51',5,3,[[3,11.33,7109],[3,25.46,7108],[3,41.85,null],[3,57.01,7107]]],
  [83,'Пролетарская улица, 28',5,2,[[1,10.9,2934],[1,27.81,null],[1,42.46,2935],[1,59.36,2936]]],
  [200,'улица Прохорова, 50',5,3,[[20,10.96849,3086],[20,33.49,3087],[20,52.22,3088],[25,5.2,null]]]
]
export function oraya58(w,box){
  if(!w.sites.konakova57||w.sites.oraya58)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:orayaProfiles},'oraya58')
  if(w.doors.length!==first+3)return
  const b=w.buildings[23225]
  Object.assign(b,{type:'apartments',year:2018,structure:'brick'})
  const side=edge(w.buildings[13555].p,2)
  const {barrier}=clearanceTools(w)
  barrier(side.point(.985,.582),side.point(3.35,.582),.574,1.18)
  barrier(side.point(side.length-3.175,.593),side.point(side.length-.949,.593),.61,1.93)
  const slab=w.buildings[29884]
  installWings(slab,box,[29884,16.1,305.9,-1484.4,[
    [15.5,[2,3],[2,3,-2,-2,1]],
    [3.1,[2,3],[0,-1,3,4,5,6,7]]
  ]])
  // At Prokhorova 50 the western stair has ten stops below the
  // upper service floor. The two shorter sections retain separate lifts.
  const west=w.buildings[200]
  const shell={...west,h:34.7,levels:11}
  if(installWings(shell,box,[200,34.7,-4268.3,451.7,[
    [27.9,[0,6,1,6,10,14,11,20],[6,6,7,8,9,10,11,12,13,14,-2,20,-3]],
    [21.7,[0,14,7,20],[14,15,16,17,18,19,20,-1]],
    [34.1,[7,6],[0,1,2,3,4,5,6,-1,21,22,23,24,25,26,27]]
  ]])){
    Object.assign(west,{h:shell.h,levels:shell.levels,wingHeights:shell.wingHeights,volumes:shell.volumes})
    for(const v of west.volumes)for(const d of v.doors)d.lobbyFloors=Math.min(10,v.levels)
  }
  w.sites.oraya58={first,count:w.doors.length-first}
}
