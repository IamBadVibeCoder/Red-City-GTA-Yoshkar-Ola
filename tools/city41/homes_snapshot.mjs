// Snapshot the game as shipped to avoid matching corrected values to themselves.
// node tools/city41/homes_snapshot.mjs /path/to/clean/v40 > v40.json
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const root=resolve(process.argv[2]||'.')
const {World}=await import(pathToFileURL(resolve(root,'src/geo/index.js')))
const data=JSON.parse(readFileSync(resolve(root,'public/data/world.json')))
const world=new World(data)
const regular=new Set(['type','levels','h','p','addr','name','color','roof','roofShape','structure','material','year','left','top','bottom','right','id','doors','porches','x','z'])
const houses=world.buildings.map(b=>{
  if(!b.addr)return null
  const stairs=b.doors.filter(d=>d.theme==='residential'&&!d.opposite)
  return [b.addr,b.levels,b.h,b.year,b.structure,b.material,
    Object.keys(b).filter(k=>!regular.has(k)),stairs.length,stairs.filter(d=>d.porch?.estimated).length,
    b.doors.filter(d=>d.theme==='residential'&&d.opposite&&d.id<d.opposite.id).length,
    b.doors.filter(d=>d.theme!=='residential').length]
})
console.log(JSON.stringify({source:data.sourceSha256,houses}))
