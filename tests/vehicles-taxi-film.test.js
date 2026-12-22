import {test} from 'node:test'
import assert from 'node:assert/strict'
import {check} from '../tools/taxi-screen.mjs'
import {selection} from '../tools/seat-fit.mjs'

test('The speaker is framed above the subtitles and below the chapter, clear of mirrors and window struts',()=>{
  let frames=0
  for(const entry of selection){
    for(const pose of check(entry,[0,.8,4])){
      assert.equal(pose.hits,0,JSON.stringify(pose))
      assert.ok(pose.top>.075&&pose.bottom<.88&&pose.x>.17&&pose.x<.84,JSON.stringify(pose))
      frames++
    }
  }
  assert.ok(frames>=132)
})
