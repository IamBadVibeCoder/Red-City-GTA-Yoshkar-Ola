import test from 'node:test'
import assert from 'node:assert/strict'
import {screenShortcut,screenLabel} from '../src/fullscreen.js'

test('Alt + Enter переключает полный экран один раз и не отправляет поиск на карте',t=>{
  const doc=globalThis.document={}
  t.after(()=>delete globalThis.document)
  const press=options=>{
    let prevent=false,stop=false,called=false
    screenShortcut({altKey:true,code:'Enter',preventDefault(){prevent=true},stopPropagation(){stop=true},...options},
      ()=>{called=true;doc.fullscreenElement=!doc.fullscreenElement})
    return [prevent,stop,called]
  }
  assert.equal(screenLabel(),'На весь экран')
  assert.deepEqual(press(),[true,true,true])
  assert.equal(screenLabel(),'Выйти из полного экрана')
  assert.deepEqual(press({repeat:true}),[true,true,false])
  assert.deepEqual(press({code:'NumpadEnter'}),[true,true,true])
  assert.equal(screenLabel(),'На весь экран')
  for(const other of [{altKey:false},{ctrlKey:true},{code:'KeyT'},{isComposing:true}])
    assert.deepEqual(press(other),[false,false,false])
  doc.webkitFullscreenElement={}
  assert.equal(screenLabel(),'Выйти из полного экрана')
})
