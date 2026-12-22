export const inFullscreen=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
export const screenLabel=()=>inFullscreen()?'Выйти из полного экрана':'На весь экран'

// Run before the atlas search or a focused button can consume Enter.
export function screenShortcut(event,toggle){
  if(!event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.isComposing||
     (event.code!=='Enter'&&event.code!=='NumpadEnter'&&event.key!=='Enter'))return
  event.preventDefault()
  event.stopPropagation()
  if(!event.repeat)toggle()
}
