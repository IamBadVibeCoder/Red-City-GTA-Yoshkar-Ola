import {existsSync,readFileSync,renameSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

// Keep chat separate from scores and player identities. Never send the other
// faction's log, even transiently or to a client waiting for admission.
export function chatHistory(directory){
  const file=directory&&join(directory,'chat-v1.json')
  const logs={all:[],r:[],s:[]}
  let pending=false
  function record({scope,name,team,text}){
    const channel=logs[scope==='all'?'all':team]
    const packet={t:'chat',scope,name,team,text}
    channel.push(packet)
    if(channel.length>60)channel.shift()
    return packet
  }
  if(file&&existsSync(file)){
    try{
      const saved=JSON.parse(readFileSync(file,'utf8'))
      for(const key of Object.keys(logs)){
        if(!Array.isArray(saved?.[key]))continue
        for(const m of saved[key].slice(-60)){
          if(!m||m.t!=='chat'||!['r','s'].includes(m.team)||
             (key==='all'?m.scope!=='all':m.scope!=='team'||m.team!==key)||
             typeof m.name!=='string'||!m.name||m.name.length>36||
             typeof m.text!=='string'||!m.text||m.text.length>280)continue
          record(m)
        }
      }
    }catch(error){
      if(!(error instanceof SyntaxError))throw error
      console.error('Unreadable chat history, starting with empty channels')
    }
  }
  return {
    snapshot(team){return {all:logs.all.slice(),team:logs[team].slice()}},
    post(player,scope,text){
      pending=true
      return record({name:player.name,team:player.team,scope,text})
    },
    flush(){
      if(!pending||!file)return
      writeFileSync(file+'.new',JSON.stringify(logs),{mode:0o600,flush:true})
      renameSync(file+'.new',file)
      pending=false
    }
  }
}
