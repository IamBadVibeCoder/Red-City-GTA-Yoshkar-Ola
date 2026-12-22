import {indexNumberedHomes} from './medvedevo-homes41.js'

// Service roads and footways on both sides of ul. Druzhby. Move the
// junction once for all its incident roads so that turns remain connected.
export const druzhbyLanes=[
  // Three linked turns on the route behind Chavayna 40 and 36.
  [[3002],324.1,-196.6,326.17,-197.63],
  [[3002,13016],327.2,-204.4,324.8,-204.13],
  [[3002,14712],390,-171.2,389.17,-171.72],
  // Garage aisles. Set back the far end of each run from the garage doors.
  [[4312],-1364.6,-2297.7,-1364.73,-2296.94],
  [[4312,6475],-1381,-2294.3,-1380.88,-2293.57],
  [[6474,13308],-1387.1,-2215.1,-1387.43,-2216.83],
  [[6475,13308],-1366,-2219.6,-1366.35,-2221.33],
  [[6470],-1326.4,-2226.5,-1326.03,-2227.22],
  [[4595],-1406.1,-2194.5,-1406.72,-2194.37],
  [[6406,6407],-1137.1,-2126.4,-1136.97,-2126.91],
  [[16426,16437],-3773.5,-2389.1,-3773.18,-2389.61],
  [[13402,17792],-3002.4,-2364.5,-3003.19,-2364.91],
  [[17792,17801],-2986.9,-2393.6,-2987.69,-2394.01],
  // Walk round the outer corners of 95A and 87A.
  [[15216],-1592,-1980.7,-1594.35,-1979.9],
  [[18361,18363],-1986.4,-1896.7,-1984.91,-1895.98],
  // Keep the platform pole, service fences, bin and sign in place.
  [[4788],-1358.1,-2174.2,-1357.8,-2172.8],
  [[6470,14800],-1301.1,-2204.7,-1300.82,-2203.16],
  [[13408,16566],-3128.5,-2237.5,-3127.53,-2238.92],
  [[13306,14809],-1520.3,-2160.5,-1520.01,-2159.09],
  [[131,14800],-820.8,-2207.3,-820.697,-2207.59],
  // Cut short blind paths ending exactly on outer walls.
  [[4594],-1533.3,-2165,-1533.17,-2164.3],
  [[7216],-1782.9,-2037.4,-1782.94,-2038.26],
  [[13591],-1599.2,-2087.2,-1599.35,-2087.94],
  [[4661],-1281.2,-2030.7,-1281.94,-2030.71]
]

const street='улица Дружбы, '
export const druzhbyEntries=[
  [1045,street+'95А',5,2,[[2,3.826,4484],[3,8.665,null],[3,24.258,4483]]],
  [1046,street+'83',9,5,[[11,8.678,4485]]],
  [8114,street+'89А',5,3,[[35,3.297,null],[51,2.826,5735]]]
]

export function druzhby62(w){
  if(!w.sites.chavayna61||w.sites.druzhby62)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:druzhbyEntries},'druzhby62')
  if(w.buildings[1045].suburbHome!=='druzhby62')return
  w.sites.druzhby62={first,count:w.doors.length-first}
}
