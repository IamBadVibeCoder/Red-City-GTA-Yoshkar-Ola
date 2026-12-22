// Some hand-built entrances use a mall forecourt, arcade, platform or fuel
// apron instead of the generic path. Run the detailed facade once off-line
// so the physics query doesn't depend on a nearby district being rendered.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {District,building} from '../../src/render/buildings.js'
import {w} from '../city41/access-core.mjs'

const file=new URL('../../src/geo/entry-index53.json',import.meta.url)

export function surveyWalks(world,inspect){
  const special=[],partial=[],outward=[]
  for(const b of world.buildings){
    if(!b.doors?.length)continue
    const g=new District(world),seen=new Set(),origins=new Set()
    g.inspectPaving=(d,source)=>{
      seen.add(d.id)
      inspect?.(d,source)
      if(d.porch)origins.add(source===d?'door':'porch')
    }
    building(g,b,true)
    if(!seen.size)special.push(b.id)
    else{
      const missing=b.doors.filter(d=>!seen.has(d.id)).map(d=>d.id)
      if(missing.length)partial.push([b.id,...missing])
    }
    if(origins.size>1)throw Error('Mixed porch origins at house '+b.id)
    if(origins.has('door'))outward.push(b.id)
  }
  return {special,partial,outward}
}

if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1])){
  const index=surveyWalks(w)
  const text=JSON.stringify(index)+'\n'
  if(process.argv.includes('--write'))writeFileSync(file,text)
  else if(text!==readFileSync(file,'utf8'))throw Error('Update the entry walks with --write')
  console.log({houses:index.special.length,partial:index.partial.length,
    doors:index.partial.reduce((n,r)=>n+r.length-1,0),outward:index.outward})
}
