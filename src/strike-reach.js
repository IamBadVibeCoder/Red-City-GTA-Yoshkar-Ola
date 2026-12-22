import {weapons} from './activities.js'
import distances from './strike-reach.json' with {type:'json'}
// Distances between the two root pivots at contact, measured on the
// skinned surfaces by tools/strike-fit.mjs. NPC builds vary in reach.
export function reachFor(n,other,id=n.swing?.weapon??n.weapon){
  // The blade and the bat extend beyond the hand at full reach.
  if(id===4||id===5)return weapons[id].reach-(id===4?.07:.09)
  const table=other.blocking?distances.guarded:distances.open
  const row=table[n.strike]||table.jab
  const npc=n.hostile||n.confront?.fight
  const body=npc?n:other
  const slot=Math.floor(((body.variant||0)%24)/2)
  return row[Math.max(0,slot)+(npc?12:0)]
}
