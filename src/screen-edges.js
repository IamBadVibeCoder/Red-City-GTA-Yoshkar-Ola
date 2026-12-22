// Some Android hosts draw system bars over a landscape viewport while
// reporting zero safe-area insets. Browser tabs usually have a smaller
// viewport than the screen. Fullscreen should release all extra margins.
export const barModes={auto:'Авто',right:'Справа',left:'Слева',bottom:'Снизу',off:'Выкл'}
export function systemBars(choice,{width,height,screenWidth,screenHeight,android,angle,fullscreen}){
  if(height>width||choice==='off')return ''
  if(choice==='left'||choice==='right'||choice==='bottom')return choice
  if(!android||fullscreen)return ''
  if(Math.abs(Math.max(screenWidth,screenHeight)-width)>2||Math.abs(Math.min(screenWidth,screenHeight)-height)>2)return ''
  return angle===270||angle===-90?'left':'right'
}
export function updateEdges(choice){
  const next=systemBars(choice,{
    width:innerWidth,height:innerHeight,android:/Android/i.test(navigator.userAgent),
    screenWidth:screen.width,screenHeight:screen.height,angle:screen.orientation?.angle,
    fullscreen:!!(document.fullscreenElement||document.webkitFullscreenElement||matchMedia('(display-mode: fullscreen)').matches)
  })
  const root=document.documentElement
  if((root.dataset.bars||'')===next)return false
  if(next)root.dataset.bars=next
  else delete root.dataset.bars
  return true
}
export function controlBounds(side){
  return {top:side?29:4,bottom:side==='bottom'?32:4,left:side==='left'?52:4,right:side==='right'?52:4}
}
