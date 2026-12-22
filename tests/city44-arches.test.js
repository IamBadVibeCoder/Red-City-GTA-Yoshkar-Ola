import test from 'node:test'
import assert from 'node:assert/strict'
import {replay} from '../tools/city41/access-sim.mjs'
import bends from '../tools/city44/arch-bends.json' with {type:'json'}

for(const lead of ['sedan','van'])for(const convoy of [false,true]){
  test('Petrova and other gate approaches pass a '+lead+(convoy?' with followers':' alone'),()=>{
    assert.equal(bends.cases.length,22)
    for(const row of bends.cases){
      const run=replay(row,lead,convoy,true)
      assert.ok(run.initialFit&&run.ok,JSON.stringify(run))
    }
  })
}
