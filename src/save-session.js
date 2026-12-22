// Treat a whole campaign collection as one writer. The game menu alone
// never claims a save. pagehide may fire before a queued 'storage' event.
const writerKey='red-city-active-tab'
let owner=null

export function claimSession(){
  const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
  try{
    localStorage.setItem(writerKey,id)
    owner=id
  }catch{owner=null}
}
export function otherSession(){
  if(!owner)return false
  try{
    const active=localStorage.getItem(writerKey)
    return !!active&&active!==owner
  }catch{return false}
}

export function watchSession(game){
  function check(){
    if(!game.started||!otherSession()||document.querySelector('#other-session'))return
    game.suspend('another-tab',true)
    game.sound.stopVoice()
    game.sound.visibility(true)
    if(document.pointerLockElement)document.exitPointerLock?.()
    const notice=document.createElement('dialog')
    notice.id='other-session'
    notice.innerHTML='<h2>Игра открыта в другой вкладке</h2>'+
      '<p>Здесь игра приостановлена. Продолжайте в новой вкладке или вернитесь в меню, чтобы загрузить последний прогресс.</p>'+
      '<button type="button">В главное меню</button>'
    notice.addEventListener('cancel',e=>e.preventDefault())
    notice.querySelector('button').onclick=()=>location.reload()
    document.body.appendChild(notice)
    notice.showModal()
  }
  window.addEventListener('storage',e=>{if(e.key===writerKey)check()})
  window.addEventListener('pageshow',check)
  document.addEventListener('visibilitychange',check)
}
