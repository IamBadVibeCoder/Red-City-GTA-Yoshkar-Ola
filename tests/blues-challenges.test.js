import test from 'node:test'
import assert from 'node:assert/strict'
import {createChallenge} from '../src/blues/challenges.js'

test('Each code has exactly one answer and two distinct misprints',()=>{
  const game=createChallenge('match',3,()=>0)
  for(let i=0;i<3;i++){
    assert.equal(new Set(game.keys).size,3)
    const right=game.keys.indexOf(game.code)
    assert.ok(right>=0)
    game.press(right)
  }
  assert.equal(game.status,'won')
  game.press(-1)
  assert.equal(game.hits,3)
})
test('The range allows reading the rules before the first shot and changes targets',()=>{
  const game=createChallenge('range')
  game.tick(30)
  assert.equal(game.errors,0)
  const target=game.correct
  game.press(target)
  assert.notEqual(game.correct,target)
  for(let i=0;i<3;i++)game.tick(4)
  assert.equal(game.status,'lost')
  game.press(game.correct)
  assert.equal(game.hits,1)
})
test('A steady hand can finish timed rounds at low frame rates',()=>{
  for(const name of ['pulse','rhythm','stealth']){
    const game=createChallenge(name,5)
    if(name==='rhythm')game.press()
    for(let i=0;i<500&&game.status==='play';i++){
      game.tick(.08)
      if(name==='stealth')game.held=game.ready
      else if(game.ready)game.press()
    }
    assert.equal(game.status,'won',name)
    assert.equal(game.errors,0)
  }
})
test('Walking continuously through the light gets the player noticed',()=>{
  const game=createChallenge('stealth')
  game.press()
  for(let i=0;i<60;i++)game.tick(.05)
  assert.equal(game.status,'lost')
})
