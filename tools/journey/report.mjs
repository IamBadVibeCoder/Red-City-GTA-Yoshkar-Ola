import {readFileSync} from 'node:fs'
import {basename} from 'node:path'
import {strict as assert} from 'node:assert'
import {Campaign} from '../../src/story/driver.js'

const pursuit=new Set(['d05-g1','d24-g1','d39-g3','d51-g2','d55-g4'])
const flags=process.argv.slice(2)
const files=flags.filter(x=>!x.startsWith('--'))
if(!files.length)throw Error('Provide at least one full run or browser log')
const total=(rows,key)=>rows.reduce((n,row)=>n+(row[key]||0),0)
const round=n=>Math.round(n*10)/10
function inspect(file){
  const events=new Map()
  for(const line of readFileSync(file,'utf8').trim().split('\n')){
    const i=line.indexOf(' '),event=line.slice(0,i)
    if(i<=0||line[i+1]!=='{')continue
    if(!events.has(event))events.set(event,[])
    events.get(event).push(JSON.parse(line.slice(i+1)))
  }
  const summary=events.get('result')?.[0]
  const until=flags.find(v=>v.startsWith('--until='))?.slice(8)
  if(until)assert.equal(summary?.checkpoint,until,'Wrong stopping point in '+file)
  else assert.ok(summary?.ending,'Incomplete run in '+file)
  assert.equal(events.has('fail'),false)
  const ends=events.get('end')
  // A checkpoint can occur before the wedding's first dialogue choice.
  const resume=events.get('resume')?.[0]
  const wedding=resume?resume.version===1:ends[0]?.id==='opening-0'
  const story=new Campaign(resume,{wedding})
  if(resume)assert.deepEqual(story.snapshot(),resume,'Invalid checkpoint')
  const prior=Object.keys(story.choices).length
  const rows=[]
  let index=0,goals=0,lines=0
  while(!story.done){
    const step=story.goal||story.dialogue
    const title=story.missionTitle
    const row={...ends[index++],title}
    assert.equal(row.id,step.id,'Beat from '+file+' / '+title)
    if(until&&step.id===until){
      assert.ok(step.kind,'Partial runs must stop at a task')
      break
    }
    // Chase objects are recreated by a checkpoint restart. They represent
    // attempts at the same authored beat, not new narrative content.
    while(ends[index]?.id===row.id){
      const another=ends[index++]
      for(const field of ['attempts','duration','damage','fight','meters'])row[field]=(row[field]||0)+(another[field]||0)
    }
    rows.push(row)
    if(step.kind){
      goals++
      assert.equal(row.kind,pursuit.has(step.id)?'chase':step.kind,'Goal type at '+step.id)
      story.complete()
    }else{
      lines++
      story.next(step.choice?summary.choices[step.choice]:undefined)
    }
  }
  assert.equal(index,ends.length,'Trailing beats')
  assert.equal(lines,summary.lines)
  assert.equal(ends.length-lines,summary.goals,'Goals including repeat attempts')
  assert.deepEqual(story.choices,summary.choices,'Decisions on this path')
  assert.equal(summary.decisions+prior,Object.keys(story.choices).length)
  assert.equal(summary.ending,story.ending)
  assert.equal(events.get('retry')?.length||0,summary.retries)
  assert.equal(summary.shots,rows.filter(r=>r.kind==='photo').length)
  const types=new Set(rows.filter(r=>r.kind!=='line').map(r=>r.kind))
  const missions=new Map()
  for(const row of rows){
    if(!missions.has(row.segment))missions.set(row.segment,[])
    missions.get(row.segment).push(row)
  }
  const list=[...missions].map(([n,steps])=>({n,title:steps[0].title,
    meters:Math.round(total(steps,'meters')),seconds:Math.round(total(steps,'duration')),
    goals:steps.filter(b=>b.kind!=='line').length,restarts:total(steps,'attempts')}))
  const timed=rows.filter(b=>b.deadline).map(b=>{
    // The timer is reset on a return to the checkpoint. Count only the
    // last attempt when reporting its margin, unlike the total duration.
    const retry=events.get('retry')?.findLast(event=>event.id===b.id)
    const seconds=b.t+b.duration-(retry?.t??b.t)
    return {id:b.id,left:round((retry?.left??b.deadline)-seconds),attempts:b.attempts}
  })
  const battles=rows.filter(r=>r.fight)
  const result={log:basename(file),ending:summary.ending,missions:missions.size,goals,lines,decisions:summary.decisions,
    driving:round(summary.driving*.001),walking:round(summary.walking*.001),minutes:round(summary.end/60),
    retries:summary.retries,carOrders:summary.recalls,detours:summary.unblocks,cash:summary.earned,
    damage:summary.damage,combat:battles.length?round(total(battles,'fight')):undefined,
    captures:events.get('screen')?.length}
  if(resume)result.resumedFrom=resume.id
  if(until)result.stoppedBefore=until
  console.log(JSON.stringify(result))
  if(flags.includes('--counts'))console.log('  counts',JSON.stringify(Object.fromEntries([...types].map(kind=>[kind,rows.filter(b=>b.kind===kind).length]))))
  if(flags.includes('--long'))console.table(list.sort((x,y)=>y.seconds-x.seconds).slice(0,5))
  if(flags.includes('--all'))console.table(list)
  if(flags.includes('--timed'))console.table(timed)
  if(flags.includes('--retries'))console.log('  retries',events.get('retry')?.map(r=>r.id+' '+r.cause.split(' · ')[0]).join(', ')||'—')
  if(flags.includes('--combat'))console.table(battles.map(r=>({id:r.id,seconds:r.fight,damage:r.damage,stars:r.stars})))
}
for(const path of files)inspect(path)
