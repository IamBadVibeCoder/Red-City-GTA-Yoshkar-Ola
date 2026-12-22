import access from './access41.json' with {type:'json'}

// OSM transitions with an abrupt reduction from several lanes to one.
// [last wide segment, direction along it, previous wide link, narrower exit].
// Keep the line, stops, trolley wires and saved chainage in their own frames.
const approaches=[
  [62021,1,62020,17368],   // Петрова
  [36511,1,36510,60881],   // Ленинский, Гоголя
  [76236,1,76235,76215],   // Герцена
  [64052,-1,64053,76219],  // Панфилова
  [7500,1,null,2048],      // Суворова
  [7779,1,null,47971],     // Ленинский, 27
  [63857,-1,63858,63856],  // Советская
  [58010,1,58009,5498],    // Красноармейская
  [65651,1,null,21208],    // Вятка
  [65166,1,null,65165],    // 139-П, выезд к Корте
  [65144,1,65160,1564],    // подъезд к Куяру
  [95512,1,null,95516],    // обратно от Пембы к садам «Чодра»
]
// In the other direction the rear overhang must clear the old kerb
// before the bus moves across into the wider outside lane.
const departures=[
  [58010,-1,58009,5524],  // Красноармейская
  [29437,1,29438,47743],  // Ленинский, Эшкинина
  [8113,1,8114,63874],    // Панфилова
  [45363,1,null,45367],   // Кирова
  [7294,1,15593,63605],   // Мира
  [61072,1,null,62001],   // Кирова, Чавайна
  [63768,1,null,62376],   // Ленинский, 4
]
// The Antsiferova shaft formerly stood in the swept rear corner of
// line 10. Its junction and phase remain at the original OSM point.
const signals={'light_-15451_-13810':{x:-1546.251,z:-1381.88}}

export function transitApproaches(w){
  if(w.sourceSha256!==access.source)return
  w.approachSignals=signals
  // Shift all four panels on Мосолова together, keeping the run intact.
  if(w.segments[42456])w.segments[42456].fenceFit={along:1.6,across:.6}
  // The PMK sign is at 8.15 m. Keep the four generated panels on
  // Gagarina beyond the boarding area, clear of the single door of 18К.
  const pmk=w.segments[5300]
  if(pmk?.r.name==='улица Гагарина'&&Math.abs(pmk.len-40.23)<.02)
    pmk.fenceFit={along:10.91,across:0}
  // Keep the entire four-panel run beyond the swept corner of 140-П.
  const azanovo=w.segments[96384]
  if(azanovo&&Math.abs(azanovo.a.x-18737.1)<.1&&Math.abs(azanovo.a.z+12092.7)<.1)
    azanovo.fenceFit={along:4.5,across:.65}
  // Take the tight right turn at Йывана Кырли with the same 2.58 m
  // bias used by the steering controller, including on dispatch.
  if(w.segments[59823]&&w.segments[29002]){
    const {x,z}=w.segments[59823].b
    w.segments[59823].busMerge={x,z,dir:1,offset:2.58}
    w.segments[29002].busWiden={x,z,dir:-1,offset:2.58}
  }
  for(const [id,dir,previous,exit] of approaches)fit(id,dir,previous,exit,'busMerge')
  for(const [id,dir,next,entry] of departures)fit(id,dir,next,entry,'busWiden')
  function fit(id,dir,extension,narrow,key){
    const s=w.segments[id],r=w.segments[narrow]?.r
    if(!s||!r) return
    const node=(key==='busMerge'?dir:-dir)>0?s.b:s.a
    const taper={x:node.x,z:node.z,dir,offset:Math.max(r.oneway?.4:1.17,r.width*.5-1.77)}
    s[key]=taper
    if(extension&&w.segments[extension])w.segments[extension][key]=taper
  }
}
