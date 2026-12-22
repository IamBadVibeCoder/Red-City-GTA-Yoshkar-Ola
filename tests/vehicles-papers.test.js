import {test} from 'node:test'
import assert from 'node:assert/strict'
import {catalogue} from '../src/garage.js'
import {paperFit} from '../tools/vehicles-paper-fit.mjs'

const shape=name=>catalogue.find(o=>o.key===name)
const sign=x=>Math.abs(x-.092)<.004
function transfer(r){
  const name=JSON.stringify(r)
  assert.ok(sign(r.delivery)&&sign(r.receipt),'two hands meet both times '+name)
  assert.ok(r.closed===0&&r.step<.177,'smooth, only during check '+name)
  if(r.name==='foot')return
  assert.ok(r.vertices>4000,'tested skinned fingers '+name)
  assert.ok(r.trim>.031&&r.glass>.013&&r.roof>.008,'window aperture '+name)
  assert.ok(r.clear>.047&&r.pane>.095,'card above glass and trim '+name)
  assert.ok(r.dash>.004,'dashboard clearance '+name)
  assert.ok(r.elbowGap>.006&&r.elbowTrim>0&&r.elbowRoof>.03&&r.elbowDash>.06,'sleeve clears trim '+name)
  assert.equal(r.column,!r.inside,'one steering wheel '+name)
  if(!r.inside){
    assert.ok(r.officerGlass>.044&&r.officerGap>.023,'officer hand outside '+name)
    assert.ok(r.face>.183,'head outside '+name)
    assert.ok(Number.isFinite(r.visor)&&r.visor>.006,'sight to both eyes clears the upper seal '+name)
    assert.ok(r.knee>.11&&r.knee<.83,'bends at hips, feet under the body '+name)
  }
}
test('An ID can cross each open driver window on foot, in chase view and from the seat',()=>{
  const foot=paperFit(null)
  assert.ok(foot.badge>=13)
  transfer(foot)
  for(const entry of catalogue){
    for(const inside of [false,true]){
      const r=paperFit(entry,inside)
      assert.ok(r.badge>=13,entry.key+' shows credentials')
      if(entry.key==='tipper')assert.equal(r.delivery+r.receipt,0)
      else transfer(r)
    }
  }
})

test('At full lock or on camber the fingers still clear the dashboard, glass and roof',()=>{
  for(const dir of [-1,1])for(const key of ['cab','city','sport','executive','importLux','importSedan','bread','van','lorry']){
    for(const inside of [false,true]){
      const r=paperFit(shape(key),inside,{yaw:.25+dir*2.7,turn:dir*.61,late:true,roll:-dir*.021,
        grade:dir*.026,offset:dir*.072,advance:-dir*.07})
      assert.equal(r.badge,0)
      if(key==='lorry'&&dir===1)assert.equal(r.delivery+r.receipt,0,'inclined high sill uses the terminal')
      else transfer(r)
    }
  }
})

test('A far window, crowd or high cab never makes the actor reach through the body',()=>{
  for(const inside of [true,false]){
    for(const options of [{side:1},{offset:.853},{advance:1.75}]){
      const r=paperFit(shape('cab'),inside,options)
      assert.ok(r.badge)
      assert.equal(r.delivery+r.receipt+r.vertices,0)
    }
  }
})
