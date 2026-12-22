import homes from './kirova50.json' with {type:'json'}
import {indexNumberedHomes,pairPorches} from './medvedevo-homes41.js'

// Kirova 3 and Voinov-Internatsionalistov 22 both had one extra door.
// Keep each old landing's coordinates for loading previously saved games.
export const earlierLobbies50=[[3772,3771,551,26936],[6900,6901,28873,456]]

export function kirovaDistrict(w,box){
  if(!w.sites.shiryaykovo49||w.sites.kirova50)return
  const {profiles}=homes,first=w.doors.length
  const annex=w.buildings[20315],main=w.buildings[6485]
  if(annex?.addr||annex?.levels!==2||main?.addr!=='Кирпичная улица, 6А')return
  const changes=[]
  for(const [id,lobby,old,next]of earlierLobbies50){
    const from=w.buildings[old],to=w.buildings[next],d=w.doors[id]
    if(d?.b!==from||w.doors[lobby]?.b!==from||!d.porch?.estimated||d.tenants.length||
       d.previousPorch||d.opposite||!from.doors.includes(d)||!from.porches.includes(d.porch))return
    changes.push({d,lobby,from,to})
  }
  annex.addr=main.addr
  for(const {d,to}of changes)d.b=to
  indexNumberedHomes(w,{first,profiles},'kirova50')
  if(w.doors.length===first){
    delete annex.addr
    for(const {d,from}of changes)d.b=from
    return
  }
  for(const {d,lobby,from,to}of changes){
    from.doors.splice(from.doors.indexOf(d),1)
    from.porches.splice(from.porches.indexOf(d.porch),1)
    to.doors.push(d)
    to.porches.push(d.porch)
    d.previousLobby=lobby
  }
  for(const [id]of profiles){
    const b=w.buildings[id]
    // The boulevard mesh uses the same four-tread flights as Uraeva 6.
    if(b.boulevard)for(const d of b.doors)if(d.porch){
      d.porch.uraeva48=true
      d.porch.suburb='kirova50'
    }
    b.porches.sort((a,c)=>(a.stairNo??99)-(c.stairNo??99))
    b.structure??=[30167,29871,26936,20315,456,457,29759,29760,20411].includes(id)?'brick':'panel'
  }
  for(const [id,street]of [[30167,0],[29871,0]]){
    const b=w.buildings[id]
    for(const p of b.porches)if(p.suburb==='kirova50')p.side=p.i===street?'street':'court'
    pairPorches(b)
  }
  // Move both generated kerb lamps clear of the third and fifth entries on Kirpichnaya 6.
  // Their destruction keys are retained when restoring an existing save.
  const s=w.segments[23888]
  if(s?.a.x===3285.3&&s.a.z===981.6){
    s.poleChain=[[13.2,-4.06],[44.2,-4.06]]
    s.poleKeys={13.2:'lamp_32825_9712',44.2:'lamp_32865_9404'}
  }
  w.sites.kirova50={first,count:w.doors.length-first}
}
