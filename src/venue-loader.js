export {venue} from './indoors/venues.js'

// Streaming separates furniture and layouts from the data the street,
// the map and the phone use. Once resident, entering stays synchronous.
let pending,attempt=0
export let makeRoom
async function getLayouts(){
  if(!attempt++||typeof document==='undefined')return import('./indoors/index.js')
  // An unsuccessful import is retained in the browser module map. Retry
  // only this build's layout module without resetting the player's session.
  const path=document.querySelector('meta[name=city-layouts]')?.content
  if(!path)throw Error('Не удалось загрузить помещения')
  const url=new URL(path,location.href)
  if(location.origin!==url.origin)throw Error('Не удалось загрузить помещения')
  url.searchParams.set('rooms',String(attempt))
  return import(/* @vite-ignore */url.href)
}
export function warmRooms(){
  return pending??=getLayouts().then(m=>{
    if(typeof m.makeRoom!=='function')throw Error('Неполные данные помещений')
    makeRoom=m.makeRoom
  }).catch(err=>{pending=null;throw err})
}
// Local simulations and editor tools have no delivery phase.
if(!import.meta.env?.PROD)await warmRooms()

export function waitForRoom(g,d,tenant){
  if(g.loadingDoor)return
  const p=g.player
  g.loadingDoor=d
  g.suspend?.('door',true)
  g.hint('Загружаем помещение…',11000)
  let timer
  const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),9700)})
  Promise.race([warmRooms(),timeout]).then(()=>{
    if(p===g.player&&!g.room&&!g.menu&&!p.car){
      g.hint('',1)
      g.enter(d,tenant)
    }
  },()=>g.hint('Не удалось загрузить помещение. Проверьте сеть и попробуйте войти снова.',5000))
    .finally(()=>{
      clearTimeout(timer)
      g.suspend?.('door',false)
      g.loadingDoor=null
    })
}
