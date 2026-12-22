import {mobileTiles} from './mobile-atlas.js'

// Tile order and filename change together. Keep the low-resolution sheet
// independent of Three.js so it can arrive while the game module compiles.
export const sheetURL='./surfaces-2.webp',columns=6
export const tiles=[
  'town-district','trees','town-brick','town-stone','october','road-soil',
  'town-retail','autumn','town-glazing','town-paving','plaza','ballast',
  'canopy','pine','town-garden','flagstone','ripple','spec-gloss','tarmac'
]
let sheet,compact=false
const requests=new Map()
function load(url,priority){
  const image=new Image()
  image.decoding='async'
  image.fetchPriority=priority
  image.src=url
  return image.decode().then(()=>image)
}
function request(name){
  const row=requests.get(name)||{image:null,views:new Set()}
  const url='./'+(compact&&mobileTiles[name]?'mobile/':'')+name+'.webp'
  if(row.url===url)return row
  row.url=url
  requests.set(name,row)
  let loading=load(url,'low')
  if(url.startsWith('./mobile/'))loading=loading.catch(()=>row.image||load('./'+name+'.webp','low'))
  const pending=row.decoded=loading.catch(()=>null).then(image=>{
    // A previous quality setting can finish decoding out of order.
    if(!image||row.decoded!==pending)return null
    if(row.image!==image){
      row.image=image
      for(const apply of [...row.views])apply(image)
    }
    return image
  })
  return row
}
export function streetQuality(q){
  if(compact===(q===0))return
  compact=q===0
  for(const name of requests.keys())if(mobileTiles[name])request(name)
}
export async function preloadStreets(q=1){
  streetQuality(q)
  const coarse=load(sheetURL,'high')
  request('dome-v1')
  for(const name of tiles)request(name)
  request('rivers')
  request('meadow')
  request('pane-room')
  try{
    sheet=await coarse
  }catch{
    // An interrupted sheet request must not prevent a new game.
    await Promise.all([...requests.values()].map(q=>q.decoded))
  }
}
export function streetImage(name){
  const row=requests.get(name)
  if(!row||row.image||!sheet||!tiles.includes(name))return row
  const index=tiles.indexOf(name),edge=sheet.width/columns
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=edge
  canvas.getContext('2d').drawImage(sheet,index%columns*edge,Math.floor(index/columns)*edge,edge,edge,0,0,edge,edge)
  return {...row,placeholder:canvas}
}
