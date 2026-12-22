import * as T from 'three'
import {streetImage} from '../atlas-preload.js'

// Before the first frame there is no renderer pass to upload the atlas.
// Keep the original textures so profile changes still replace their data.
let welcome=new Set()
export function primeStreets(renderer,environment,stop){
  const pool=welcome
  welcome=null
  if(!pool)return
  if(environment?.image?.complete)pool.add(environment)
  const size=t=>(t.image?.width??0)*(t.image?.height??0)
  const pending=[...pool].filter(t=>t.name!=='ballast'&&t.name!=='town-paving'&&t.image?.complete)
    .sort((a,b)=>size(a)-size(b))
  // One complete image per idle slot. Never await the queue when starting.
  // Optional uploads stop on the very first tap, before fullscreen or audio.
  const enqueue=globalThis.requestIdleCallback?fn=>requestIdleCallback(fn):fn=>setTimeout(fn,25)
  function upload(){
    if(stop()||document.hidden||renderer.getContext().isContextLost())return
    const tex=pending.pop()
    if(!tex)return
    if(tex.image?.complete&&tex.version>0)renderer.initTexture(tex)
    if(pending.length)enqueue(upload)
  }
  if(pending.length)requestAnimationFrame(()=>enqueue(upload))
}

export function streetTexture(name,onLoaded){
  const item=streetImage(name)
  if(!item)return new T.TextureLoader().load('./'+name+'.webp',onLoaded)
  const texture=new T.Texture(item.image||item.placeholder)
  texture.name=name
  welcome?.add(texture)
  let ready=!!texture.image
  texture.needsUpdate=ready
  const release=()=>item.views.delete(apply)
  function apply(image){
    // Dimensions change on a profile switch. Drop the old immutable GPU
    // storage and replace the image without replacing material references.
    if(ready)texture.dispose()
    texture.source=new T.TextureSource(image)
    texture.needsUpdate=true
    item.views.add(apply)
    if(!ready){ready=true;onLoaded?.(texture)}
  }
  texture.addEventListener('dispose',release)
  item.views.add(apply)
  if(ready)onLoaded?.(texture)
  return texture
}
