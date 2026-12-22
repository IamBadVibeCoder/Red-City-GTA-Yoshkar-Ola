import {otherSession} from './save-session.js'
export let saveKey='red-city-1'
export const pointRevision=23
const pointTypes=['manual','before','upgrade','upgrade23']
function read(key){
  try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function write(key,state){
  try{localStorage.setItem(key,JSON.stringify(state));return true}catch{return false}
}
const prefs='red-city-prefs'
const savedPrefs=read(prefs)
export const settings={
  aim:true,fuel:false,steering:0,keyboardReverse:false,layout:{},audio:true,voice:true,streetChat:true,radioDJ:true,navigator:true,music:true,auto:true,quality:navigator.maxTouchPoints?0:1,full:false,sensitivity:1,
  // Leave the original pad count on screens whose controls have been arranged by hand.
  separateReverse:!Object.keys(savedPrefs?.layout||{}).length,...savedPrefs
}
export const writeSettings=()=>write(prefs,settings)
// The first build kept the wedding campaign under the key 'story'.
// Classify it before both the start screen and the simulation read it.
export function normalizeModes(data){
  if(data?.story?.campaign?.version!==1)return data
  const {story,campaign,campaignTitle,campaignNumber,...migrated}=data
  migrated.wedding??=story
  if(migrated.last!=='explore'||!migrated.explore?.location)migrated.last='wedding'
  return migrated
}
export const getSave=()=>{
  const state=read(saveKey)
  return normalizeModes(cached&&(!state||cached.savedAt>=state.savedAt)?cached:state)
}
export function writeSave(state){
  if(otherSession())return false
  if(write(saveKey,state)){cached=null;return true}
  cached=state
  if(typeof indexedDB!=='undefined')void mirror(state).catch(()=>{})
  const copy={...state,slim:true}
  for(const key of modes)if(copy[key]){
    const slot=copy[key]
    copy[key]={...slot,photos:[],posts:slot.posts?.map(p=>({...p,pic:undefined,photo:undefined}))}
  }
  return write(saveKey,copy)
}

// A full photo album can exceed a browser's synchronous quota. Keep the
// complete snapshot in IndexedDB when necessary. The small location and
// story record stays readable even without IndexedDB.
const modes=['story','explore','wedding']
export function latestMode(data){
  return modes.includes(data?.last)&&data[data.last]?.location?data.last:
    data?.story?.location?'story':data?.explore?.location?'explore':data?.wedding?.location?'wedding':'story'
}
let cached=null
function mirror(action,key=saveKey){
  return new Promise((resolve,reject)=>{
    const start=indexedDB.open('red-city-saves',1)
    start.onerror=start.onblocked=()=>reject(new Error('storage'))
    start.onupgradeneeded=()=>start.result.createObjectStore('games')
    start.onsuccess=()=>{
      const db=start.result
      const tx=db.transaction('games',action?'readwrite':'readonly')
      const table=tx.objectStore('games')
      const req=action?table.put(action,key):table.get(key)
      tx.oncomplete=()=>{db.close();resolve(req.result)}
      tx.onabort=tx.onerror=()=>{db.close();reject(new Error('storage'))}
    }
  })
}
export async function recoverSave(){
  const local=read(saveKey)
  if(local&&!local.slim)return normalizeModes(local)
  if(typeof indexedDB!=='undefined'){
    const saved=await Promise.race([mirror().catch(()=>null),new Promise(r=>setTimeout(r,1400))])
    if(saved?.savedAt&&saved.savedAt>=(local?.savedAt||0))cached=saved
  }
  return getSave()
}

// Manual points and the position before a load have their own records.
// An automatic save never writes to either key. A fallback for private
// browsing must not evict an existing, complete save to make room.
export async function keepPoint(mode,kind,slot){
  if(otherSession()||!modes.includes(mode)||!pointTypes.includes(kind)||!slot?.location)return false
  const key=saveKey+'-'+mode+'-'+kind
  const record=JSON.parse(JSON.stringify({mode,kind,time:Date.now(),slot}))
  if(typeof indexedDB!=='undefined'){
    try{
      await mirror(record,key)
      try{localStorage.removeItem(key)}catch{}
      return !otherSession()
    }catch{}
  }
  // Avoid filling the remaining synchronous quota with an automatic copy.
  if(kind.startsWith('upgrade')&&JSON.stringify(record).length>65536)return false
  return !otherSession()&&write(key,record)
}
export async function getPoint(mode,kind){
  if(!modes.includes(mode)||!pointTypes.includes(kind))return
  const key=saveKey+'-'+mode+'-'+kind
  let record=read(key)
  if(typeof indexedDB!=='undefined'){
    const saved=await mirror(null,key).catch(()=>null)
    if(saved?.time&&(!record||saved.time>record.time))record=saved
  }
  if(!record||record.kind!==kind||record.mode!==mode||!Number.isFinite(record.time))return
  const spot=record.slot?.location
  if(!Number.isFinite(spot?.x)||!Number.isFinite(spot.z))return
  return record
}

// A first launch of an earlier campaign gets a separate restore point.
// The other two modes are archived when the player opens each of them.
export async function keepPreviousRelease(state,mode){
  if(!state||!modes.includes(mode)||otherSession())return false
  const slot=normalizeModes(state)[mode]
  if(!Number.isFinite(slot?.location?.x)||!Number.isFinite(slot.location.z)||slot.revision>=pointRevision)return false
  return keepPoint(mode,slot.revision===22?'upgrade23':'upgrade',slot)
}

// A v25 tab may be left running for days. Keep all v26 writes in a
// separate namespace, even if an old tab saves again after the reset.
export async function activateBluesSaves(){
  const old='red-city-1',mark='red-city-v26-started'
  if(saveKey===old)cached=null
  saveKey='red-city-blues-1'
  if(read(mark)===true)return false
  const keys=[old,...modes.flatMap(mode=>pointTypes.map(kind=>old+'-'+mode+'-'+kind))]
  let removed=false
  try{
    for(const key of keys){
      if(localStorage.getItem(key)!=null)removed=true
      localStorage.removeItem(key)
    }
  }catch{return false}
  if(typeof indexedDB!=='undefined'){
    const clear=new Promise(resolve=>{
      const start=indexedDB.open('red-city-saves',1)
      start.onerror=start.onblocked=()=>resolve(false)
      start.onupgradeneeded=()=>start.result.createObjectStore('games')
      start.onsuccess=()=>{
        const db=start.result
        try{
          const tx=db.transaction('games','readwrite')
          const games=tx.objectStore('games')
          for(const k of keys)games.delete(k)
          tx.oncomplete=()=>{db.close();resolve(true)}
          tx.onabort=tx.onerror=()=>{db.close();resolve(false)}
        }catch{db.close();resolve(false)}
      }
    })
    if(!await Promise.race([clear,new Promise(resolve=>setTimeout(()=>resolve(false),1300))]))return removed
  }
  write(mark,true)
  return removed
}
