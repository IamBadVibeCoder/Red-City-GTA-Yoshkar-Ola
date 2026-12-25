import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,renameSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

export const accountId=token=>createHash('sha256').update(token).digest('hex')

// Opaque device hashes and integer scores only. Never persist chat, raw
// credentials or addresses. Keep an existing state file if a write fails.
export function store(path){
  mkdirSync(path,{recursive:true,mode:0o700})
  const file=join(path,'scores-v1.json')
  const data=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):
    {scores:{r:0,s:0},owners:{},profiles:{}}
  if(!data.profiles||!data.owners||!Number.isSafeInteger(data.scores.r)||!Number.isSafeInteger(data.scores.s))
    throw new Error('Invalid scoreboard')
  let pending=false
  return {data,mark(){pending=true},flush(){
    if(!pending)return
    writeFileSync(file+'.new',JSON.stringify(data),{mode:0o600,flush:true})
    renameSync(file+'.new',file)
    pending=false
  }}
}
