import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Film} from '../src/render/film.js'

test('Adaptive resolution renders exactly one full-size presentation, keeps the original camera and releases temporary buffers',()=>{
  const film=new Film(),scene=new T.Scene(),cam=new T.PerspectiveCamera()
  const draws=[]
  let current=null,rect=[844,390],copies=0
  const gl={
    info:{render:{calls:0}},
    getPixelRatio:()=>1.4,
    setViewport:(x,y,w,h)=>rect=[Math.round(w*1.4),Math.round(h*1.4)],
    copyFramebufferToTexture:t=>{
      assert.equal(current,null)
      assert.equal(t.isFramebufferTexture,true)
      assert.deepEqual(rect,[t.image.width,t.image.height])
      copies++
    },
    getDrawingBufferSize:out=>out.set(844,390),
    setRenderTarget:t=>current=t,
    render:(o,c)=>{
      draws.push({surface:current,object:o,cam:c,size:current?[current.width,current.height]:rect})
      gl.info.render.calls=o===scene?9:1
    }
  }
  for(const [q,ratio] of [[0,1],[0,.895],[0,.79],[1,.79],[2,.62],[2,1],[1,.79],[0,.895],[0,1]]){
    const previous=film.small,graded=film.buffer
    let disposed=0,freed=0
    previous?.addEventListener('dispose',()=>disposed++)
    graded?.addEventListener('dispose',()=>freed++)
    draws.length=copies=0
    film.render(gl,scene,cam,q,ratio)
    assert.equal(draws.length,1+Number(!!q)+Number(ratio<1))
    assert.equal(copies,Number(ratio<1))
    assert.deepEqual(draws.at(-1).size,[844,390])
    assert.equal(draws[0].object,scene)
    assert.equal(draws[0].cam,cam)
    assert.equal(draws.at(-1).surface,null)
    assert.equal(current,null)
    for(const draw of draws.slice(0,-1)){
      assert.equal(draw.size[0],Math.round(844*ratio))
      assert.equal(draw.size[1],Math.round(390*ratio))
    }
    assert.equal(!!film.small,ratio<1)
    assert.equal(!!film.buffer,!!q)
    if(film.small){
      assert.equal(film.small.magFilter,T.LinearFilter)
      assert.equal(draws.at(-1).object.material.uniforms.rgb.value,film.small)
    }
    if(previous&&film.small!==previous)assert.equal(disposed,1)
    if(graded&&!q)assert.equal(freed,1)
    assert.equal(film.stats.calls,9)
  }
})
