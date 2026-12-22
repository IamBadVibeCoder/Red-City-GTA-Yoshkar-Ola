import {isGun} from './activities.js'

// The order in each group matches the actors already waiting on the street.
// The first two street encounters and the wedding have no firearms, even
// if the player picked one up while exploring the city.
const groups={
  'd05-g2':[[0,0]],
  'd09-g3':[[0,5]],
  'd15-g2':[[1,1,4]], 'd15-g3':[[1,4]],
  'd23-g3':[[1,6,5]],
  'd28-g4':[[0,0]],
  'd30-g4':[[1,6,1],[1,2,6]],
  'd39-g4':[[6,1,4],[2,6,1]],
  'd42-g3':[[0,5,0]],
  'd45-g3':[[1,2,6]],
  'd48-g3':[[6,2]], 'd48-g5':[[1,6,2,4],[6,2,1]],
  'd52-g2':[[1,3,6,1],[2,6,3,1],[7,2,6]],
  'd59-g2':[[3,6,2],[6,7,1,2],[8,6,2]],
  'd59-g3':[[6,3,2,1],[7,6,2,3],[8,3,7,6]],
  // Encounters retained for players resuming the earlier campaign.
  ambush:[[0,0]],rescue:[[1,5]],bluff:[[1,1,4]],crew:[[6,2,1]],
  witnesses:[[1,6,2],[3,2,6]],showdown:[[1,2,6,3],[7,2,3]],
}

export function meleeEncounter(goal){
  return (goal.groups||groups[goal.id])?.every(group=>group.every(id=>!isGun(id)))??false
}

export function waveSizes(goal){
  return (goal.groups||groups[goal.id])?.map(group=>group.length)??[goal.count]
}

export function rivalWeapon(goal,wave,index,melee){
  const id=(goal.groups||groups[goal.id])?.[wave]?.[index]??(index<2?1:0)
  return melee&&isGun(id)?0:id
}

// A short burst spends a round on each individual line-of-fire check.
// Intervals are recovery times after the last round, in seconds.
export const rivalGuns={
  1:{range:27,stand:7,damage:8,interval:1.97,chance:.72,barrier:20,reload:1.26},
  2:{range:17,stand:5,damage:11,interval:2.08,chance:.74,barrier:36,reload:1.77},
  3:{range:35,stand:11,damage:6,interval:2.24,chance:.55,barrier:22,reload:1.51,burst:2,gap:.28},
  6:{range:20,stand:7,damage:4,interval:1.96,chance:.45,barrier:14,reload:1.44,burst:3,gap:.13},
  7:{range:32,stand:10,damage:5,interval:2.36,chance:.46,barrier:26,reload:1.72,burst:3,gap:.2},
  8:{range:49,stand:19,damage:14,interval:3.64,chance:.76,barrier:41,reload:2.29},
}

export const handWeapons={
  4:{duration:.34,harm:9,interval:1.38,prop:16},
  5:{duration:.60,harm:11,interval:1.95,prop:30},
}
