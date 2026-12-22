// Call before generating the steps, paths and neighbourhood indexes.
// Keep the former residential key for old saves and connect it to the
// nearest confirmed staircase in the same building.
export function retirePorch(w,d,door){
  if(!d?.extra||!door?.porch||d===door||door.b!==d.b||
    w.doors[d.id]!==d||w.doors[door.id]!==door)return false
  if(d.savedAlias)return d.previousLobby===door.id
  const b=d.b
  if(!d.porch||d.porch===door.porch||d.tenants.length||
    d.theme!=='residential'||door.theme!=='residential'||
    !b.doors.includes(d)||!b.doors.includes(door)||
    !b.porches.includes(d.porch)||!b.porches.includes(door.porch))return false
  const bin=w.layers.doors.at(d.x,d.z),k=bin.indexOf(d)
  if(k>=0)bin.splice(k,1)
  d.previousPorch={x:d.x,z:d.z}
  b.porches.splice(b.porches.indexOf(d.porch),1)
  // Consumers use b.doors[0] as the default destination of a building.
  b.doors.splice(b.doors.indexOf(d),1)
  b.doors.push(d)
  delete d.porch
  Object.assign(d,{previousLobby:door.id,savedAlias:true,theme:'former',label:door.label,
    x:door.x,z:door.z,nx:door.nx,nz:door.nz})
  return true
}
