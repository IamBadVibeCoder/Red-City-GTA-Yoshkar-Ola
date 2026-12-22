import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {lines,names,recordings} from '../src/blues/speech.js'
import v from '../src/blues/data.json' with {type:'json'}

test('The full cast has distinct local MP3 recordings, including the alternate takes',()=>{
  const all=recordings(),ids=new Set(),paths=new Set()
  const voices=new URL('../public/voices/blues/',import.meta.url)
  assert.deepEqual(new Set(all.map(l=>l.who)),new Set(Object.keys(names)))
  assert.equal(names.char_max,'Макс')
  let bytes=0
  for(const l of all){
    assert.ok(l.speaker&&names[l.who]===l.speaker,l.id)
    assert.match(l.text,/[а-яё]/i)
    assert.doesNotMatch(l.text,/[{}\[\]_]/)
    assert.match(l.voice,/^voices\/blues\/[a-z\d_-]+\.mp3$/)
    ids.add(l.id)
    const file=l.voice.split('/').pop()
    paths.add(file)
    const data=readFileSync(new URL(file,voices))
    assert.ok(data.length>1500,l.voice)
    assert.equal(data.subarray(0,3).toString(),'ID3',l.voice)
    bytes+=data.length
  }
  assert.equal(ids.size,all.length)
  assert.equal(paths.size,all.length)
  assert.deepEqual(new Set(readdirSync(voices).filter(f=>f.endsWith('.mp3'))),paths)
  assert.ok(bytes<10*1024*1024)
})
test('Every main choice, interlude and broadcast is staged',()=>{
  let live=0
  for(const m of v.missions){
    const audio=lines(m.id)
    const count=slot=>audio.filter(l=>l.scene_slot===slot).length
    assert.ok(count('intro'),m.id)
    assert.equal(count('news'),1,m.id)
    for(const [i,c] of (m.branching_choices||[]).entries())assert.ok(count('branch_'+'abcd'[i]),c.id)
    assert.ok(audio.filter(l=>['onair','news'].includes(l.scene_slot)).every(l=>l.remote))
    live+=count('onair')
  }
  assert.equal(live,43)
  for(const id of [...v.interlude_missions.map(m=>m.id),'side_heist_bruges_bank_finale']){
    assert.deepEqual(new Set(lines(id).map(l=>l.scene_slot)),new Set(['intro','mid','outro']),id)
  }
  assert.deepEqual(lines('side_unknown'),[])
})
test('Allies change with the saved state, including in live radio calls',()=>{
  const state={story_flags:[],choices:{m_3_02:'c_3_02_c'}}
  const snapshot=structuredClone(state)
  for(const m of [...v.missions.slice(12),{id:'side_heist_bruges_bank_finale'}]){
    const audio=lines(m.id,state)
    assert.ok(!audio.some(l=>l.who==='char_dymar'),m.id)
    assert.deepEqual(audio,lines(m.id,{betrayals_committed:['betrayed_dymar']}))
    assert.deepEqual(audio,lines(m.id,new Set(['sold_zvezdny_bunker'])))
  }
  assert.deepEqual(state,snapshot)
  assert.ok(lines('m_4_01',{flags:{kostya_ally:true}}).some(l=>l.id==='d_4_01_03'))
  assert.ok(lines('m_4_01').some(l=>l.id==='d_4_01_03_alt'))
  assert.ok(!lines('m_5_04',{flags:['betrayed_bashnya']}).some(l=>l.who==='char_bashnya'))
})
test('Each coda uses its own audio and no stray ending cues',()=>{
  const codas=['end_canon_va_bank','end_clean_dawn','end_shadow_architect','end_secret_koksha_escape','end_secret_cat_legend']
  const choices=['c_5_04_a','c_5_04_b','c_5_04_c','c_5_04_escape_rustam']
  const unique=['06','07','09','10'].map(x=>'d_5_05_'+x)
  for(const [index,ending] of codas.entries()){
    const audio=lines('m_5_05',{ending})
    assert.deepEqual(audio.filter(l=>unique.includes(l.id)).map(l=>l.id),index?[unique[index-1]]:[])
    assert.ok(audio.some(l=>l.scene_slot==='outro'))
    if(index<choices.length)assert.deepEqual(audio,lines('m_5_05',{choices:[choices[index]]}))
  }
})
