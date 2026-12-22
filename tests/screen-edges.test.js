import {test} from 'node:test'
import assert from 'node:assert/strict'
import {systemBars,controlBounds} from '../src/screen-edges.js'

const device={android:true,width:704,height:352,screenWidth:704,screenHeight:352,angle:90}
test('An Android host drawing under status and navigation bars keeps touch controls clear',()=>{
  assert.equal(systemBars(undefined,device),'right')
  assert.equal(systemBars('auto',{...device,screenWidth:352,screenHeight:704,angle:270}),'left')
  assert.equal(systemBars('auto',{...device,height:328}),'')
  assert.equal(systemBars('auto',{...device,fullscreen:true}),'')
  assert.equal(systemBars('auto',{...device,android:false}),'')
  assert.equal(systemBars('left',{...device,width:352,height:704}),'')
})
test('User margins can be overridden and round-trip across fullscreen and orientation changes',()=>{
  assert.equal(systemBars('off',device),'')
  for(const s of ['left','right','bottom']){
    assert.equal(systemBars(s,{...device,fullscreen:true}),s)
    const b=controlBounds(s)
    assert.ok(b[s]>=32&&b.top>24)
  }
  assert.deepEqual(controlBounds(),{top:4,left:4,right:4,bottom:4})
})
