import {indexNumberedHomes} from './medvedevo-homes41.js'
import survey from './addresses47.json' with {type:'json'}

// Surplus procedural entries keep their permanent slot. Only saves made in
// a former apartment at the exact earlier coordinates use its nearby lobby.
// Existing saves outdoors are independent of this table.
export const earlierLobbies47=[
  [7406,7407,30581,29658],
  [7285,7286,30138,29870],
  [4929,4930,1274,1383],
  [2634,2635,857,29801]
]

// OSM mapped shop-side doors as entrance=yes, with no apartment numbers.
// The housing records and the numbered address card agree on the other wall.
// Never reroute a tagged staircase or a shop. Sverdlova 36A keeps its OSM point.
const streetKeys=[[2634,857],[2635,857],[2636,857],[2799,29801],[2800,29801]]

export function addresses47(w){
  if(!w.sites.addresses46||w.sites.addresses47)return
  const west=w.buildings[10510],end=w.buildings[21171]
  if(west?.addr!=='Комсомольская улица, 83'||west.otherAddress||west.doors.length||
    end?.addr||w.doors[6632]?.b!==end)return
  for(const [key,id]of streetKeys){
    const d=w.doors[key]
    if(d?.b.id!==id||d.theme!=='residential'||!d.porch||d.porch.ref||d.porch.estimated||
      d.tenants.length||d.opposite||d.previousPorch)return
  }
  const changes=[]
  for(const [id,lobby,old,next]of earlierLobbies47){
    const from=w.buildings[old],to=w.buildings[next],d=w.doors[id]
    if(d?.b!==from||w.doors[lobby]?.b!==from||!d.porch||d.tenants.length||
       d.previousPorch||d.opposite||!from.doors.includes(d)||!from.porches.includes(d.porch))return
    changes.push({d,lobby,from,to})
  }

  // The short anonymous six-storey section carries no. 1. Its long five-
  // storey neighbour starts with no. 2. The short wing at the Komsomolskaya
  // arch carries Volkova nos. 4–5. Keep the old name searchable too.
  west.otherAddress=west.addr
  west.addr='улица Волкова, 64'
  end.addr='улица Лебедева, 49'
  for(const [key]of streetKeys)w.doors[key].porch.estimated=true
  for(const {d,to}of changes)d.b=to
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:survey.profiles},'address47')
  if(w.doors.length===first){
    for(const {d,from}of changes)d.b=from
    for(const [key]of streetKeys)delete w.doors[key].porch.estimated
    west.addr=west.otherAddress
    delete west.otherAddress
    delete end.addr
    return
  }
  for(const {d,lobby,from,to}of changes){
    from.doors.splice(from.doors.indexOf(d),1)
    from.porches.splice(from.porches.indexOf(d.porch),1)
    to.doors.push(d)
    to.porches.push(d.porch)
    d.previousLobby=lobby
  }
  west.structure='brick'
  w.buildings[336].structure='brick'
  // On Sverdlova 49 the two office roofs end at 29.9 m. Their four
  // lift housings were floating 4.2 m above this surface in the extract.
  // Preserve the footprint and the measured height of each cabin.
  for(const id of [29657,29658,29737]){
    const b=w.buildings[id]
    b.parts=b.parts.map(p=>({
      ...p,color:p.color||(id===29737?'#d8c6a9':'#ae5341'),
      ...(id!==29737&&p.base===34.1&&p.h===37.2?{base:29.9,h:33}:null)
    }))
  }
  // One upper floor plate spans *both* Sverdlova buildings. The centres of
  // its long faces are already vertices of the surveyed outline. Split there
  // so neither streamed section relies on the other for a lift support.
  const westBlock=w.buildings[29657],eastBlock=w.buildings[29658]
  const panel=eastBlock.parts.find(q=>q.h===29.9&&q.p[0]===-1798.3&&q.p[2]===-1777.4&&q.p[18]===-1778.2)
  if(panel){
    const p=panel.p
    westBlock.parts.push({...panel,p:[...p.slice(0,4),...p.slice(18)],party:{1:panel.h}})
    panel.p=p.slice(2,20)
    panel.party={8:panel.h}
  }
  for(const [id]of survey.profiles){
    const b=w.buildings[id]
    b.porches.sort((a,c)=>(a.stairNo??99)-(c.stairNo??99))
  }
  w.sites.addresses47={first,count:w.doors.length-first}
}
