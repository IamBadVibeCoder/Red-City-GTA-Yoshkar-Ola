// Survey of visible façades. Roof colour and the facing material describe the
// street view. A lit gable over one storey is not an extra rectangular floor.
const n='улица Нолька, ',c='Центральная улица, '
const houses=[
  // ID, address, storeys, finish, walls, roof, rise, hipped, fence, fence finish
  [18959,n+'29',1,'brick',0xd1c8b7,0x756960,2.1,true],
  [18960,n+'31',1,'brick',0xe8dfce,0xaaa79c,2.7,true,0x788381,1],
  [18961,n+'33',1,'brick',0xd8d6ca,0x515e45,3.3,false,0x6da597,0],
  [18962,n+'35',1,'wood',0x6c5a45,0xa9a9a2,3.2],
  [18963,n+'37',2,'brick',0xcec4ae,0x6e5143,2.5,true],
  [18965,n+'28',1,'brick',0xe3dbc8,0xabaaa4,2.4],
  [18966,n+'32',1,'brick',0xe1d7bc,0x7d6856,4.1,false,0x604638,0],
  [18971,n+'34',2,'brick',0xe4ddca,0xb7b5af,2.8,false,0x376250,1],
  [18972,n+'36',2,'brick',0xe6d9c6,0xb2392f,2.8,false,0x653c32,1],
  [18983,n+'39',1,'brick',0xe3ddd1,0x525547,4.1,false,0x26524b,1],
  [18984,n+'41',1,'brick',0xd7ab5a,0x85827c,2.6,false,0x584135,0],
  [18998,n+'44',1,'brick',0xe3e0d4,0x9c364b,2.45,true],
  [18999,n+'46',1,'brick',0xdacca7,0x918b73,2.6,true],
  [19000,n+'48',1,'brick',0xe4d4bd,0xb05943,2.6,true],
  [19003,n+'53',1,'siding',0xd1c6b5,0x874544,2.7,false,0x513e36,2],
  [19004,n+'52',1,'siding',0xd7dedd,0x327166,2.72,true],
  [19005,n+'50',1,'brick',0xf3e7d3,0x993c46,3.7,true],
  [19006,n+'53А',2,'brick',0xe1ba71,0x45413c,2.6,false,0x50342e,1],
  [19007,n+'55А',2,'siding',0xe5e1d6,0x305b54,2.5,false,0x1e5042,1],
  [19008,n+'54',1,'siding',0xefe1c5,0x806059,3.85,false,0x67342a,1],
  [19010,n+'55',2,'siding',0xe6c6b8,0xba513e,2.1,false,0xc19552,0],
  [17113,c+'43',1,'wood',0x634d3e,0x5c554e,3.5,false,0x305c9e,1],
  [17114,c+'41',1,'wood',0x644d3f,0x766c60,3.1,true,0x776b59,0],
  [17106,c+'49',1,'wood',0x775849,0x73685e,3.35,false,0x653b32,1],
  [17105,c+'51',1,'wood',0x624b3b,0x685e55,3.84,false,0x62322b,1],
  [17090,c+'67А',2,'brick',0xc97251,0x4c4340,2.63,false,0x59342a,1],
  [17088,c+'71',1,'wood',0x62483c,0x847465,3.06,true,0x742f35,1],
  [17109,'улица Марий Ял, 2',1,'siding',0xb4afa0,0x544d49,2.95,true,0x144a41,1],
  [25482,'Солнечная улица, 58А',2,'brick',0xdcb464,0x514b44,2.36,false]
]
const hex=v=>'#'+v.toString(16).padStart(6,'0')

// Only change the panels attached to a measured gate. The drive, yard limits,
// inferred side boundaries and IDs of breakable panels keep their positions.
function paint(plot,index,color,finish){
  const u=Math.cos(plot.angle),v=Math.sin(plot.angle)
  const x=plot.x-v*plot.offset,z=plot.z+u*plot.offset
  for(const p of index.around(x,z,10)){
    if(p.angle!==plot.angle||Math.abs((p.x-x)*v-(p.z-z)*u)>.001)continue
    if(Math.hypot(p.x-x,p.z-z)>9.9)continue
    p.color=color
    p.finish=finish
  }
}

export function edgeCottages(w){
  for(const [id,address,levels,material,wall,cap,rise,hip,fence,finish] of houses){
    const b=w.buildings[id]
    if(b?.addr!==address||b.parts||b.doors.length||b.structure||b.year)continue
    Object.assign(b,{type:'house',levels,h:(levels*31+6)/10,material,color:hex(wall),roof:hex(cap),
      roofShape:hip?'hipped':'gabled',cottageRise:rise})
    if(fence&&b.plot)paint(b.plot,w.layers.plotFence,fence,finish)
  }
}
