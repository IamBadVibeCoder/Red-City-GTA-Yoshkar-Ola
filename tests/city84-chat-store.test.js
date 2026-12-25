import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync,statSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {chatHistory} from '../online/chat.mjs'

function setup(t){
  const dir=mkdtempSync(join(tmpdir(),'red-city-chat-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  return {dir,file:join(dir,'chat-v1.json')}
}

test('Chat reopens after a restart with 60 entries per channel, no profile metadata',t=>{
  const {dir,file}=setup(t)
  const chat=chatHistory(dir)
  for(let i=1;i<=63;i++){
    for(const team of ['r','s']){
      const player={name:'Игрок '+team,team,uuid:'private-id',profile:{rep:8181}}
      if(team==='r')chat.post(player,'all','Общий '+i)
      chat.post(player,'team',team+' '+i)
    }
  }
  chat.flush()
  const raw=readFileSync(file,'utf8')
  assert.doesNotMatch(raw,/private-id|profile|8181/)
  if(process.platform!=='win32')assert.equal(statSync(file).mode&0o077,0)
  const next=chatHistory(dir)
  for(const team of ['r','s']){
    const snapshot=next.snapshot(team)
    assert.deepEqual(snapshot,chat.snapshot(team))
    assert.equal(snapshot.all.length,60)
    assert.equal(snapshot.team.length,60)
    assert.equal(snapshot.team[0].text,team+' 4')
    assert.equal(snapshot.all.at(-1).text,'Общий 63')
    assert.ok(snapshot.team.every(m=>m.team===team))
  }
  next.post({team:'s',name:'Игрок'},'all','После перезапуска')
  next.flush()
  assert.equal(chatHistory(dir).snapshot('r').all[0].text,'Общий 5')
})

test('Mixed or damaged chat data cannot expose private records to another channel',t=>{
  const {dir,file}=setup(t)
  const packet={t:'chat',name:'Игрок',team:'s',scope:'team',text:'Своим'}
  writeFileSync(file,JSON.stringify({all:[packet],r:[packet],s:[null,[],packet]}))
  const chat=chatHistory(dir)
  assert.deepEqual(chat.snapshot('r'),{all:[],team:[]})
  assert.deepEqual(chat.snapshot('s'),{all:[],team:[packet]})
})
