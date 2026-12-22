import {indexNumberedHomes} from './medvedevo-homes41.js'

const street='бульвар Чавайна, '
// At recessed corners the card points into the angle. Use the longer
// face so the full stair width clears the perpendicular wall.
export const boulevardEntries=[
  [7914,'улица Волкова, 134',2,1,[[2,18.236,5719],[2,9.338,null]]],
  [8022,street+'45А',5,2,[[1,13.39,null],[1,31.005,null]]],
  [719,street+'41',3,2,[[0,22.608,4005],[0,11.749,null],[0,1.862,4006]]],
  [7912,street+'44',3,2,[[3,6.385,null],[1,17.932,null],[9,11.832,null]]],
  [830,street+'35',3,2,[[7,6.494,4185],[7,19.564,null]]],
  [7911,'Советская улица, 127',3,2,[[0,9.073,5717],[0,2.658,5718]]],
  [721,street+'34',3,2,[[1,9.586,4010]],3]
]

export function chavayna61(w){
  if(!w.sites.volkova60||w.sites.chavayna61)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:boulevardEntries},'chavayna61')
  if(w.buildings[719].suburbHome!=='chavayna61')return
  w.buildings[8022].structure??='brick'
  for(const key of [5717,5718])w.doors[key].porch.lobbyAddress=street+'34'
  w.sites.chavayna61={first,count:w.doors.length-first}
}

// Re-centre the alleys between the twin wings and at the rear entrances.
// All arms of each junction move together, including the crossing paths.
export const boulevardLanes61=[
  [[3070,12808],395.7,-77.4,393.71,-75.369],
  [[7751,12804,12808],340,-98.9,339.061,-96.464],
  [[3070],409.6,-72,408.66,-69.564],
  [[13019],242,-231,244.86,-231.12],
  [[13018,13019],250.6,-253.8,253.04,-252.879],
  [[13019],281.7,-215.9,284.81,-217.47],
  [[7475,12178],278,-192.6,278.79,-192.31],
  [[7475,13019],285.8,-214.3,287.33,-216.461],
  [[13051],492.5,-37.4,491.69,-36.88],
  [[12996,15004],520.7,-49.1,522.32,-48.51],
  [[12995,12996],511.7,-24.7,513.48,-24.14],
  [[185,3019],512.8,-98.7,513.47,-98.44],
  [[3019,14828],514.4,-102.8,515.09,-102.566]
]
