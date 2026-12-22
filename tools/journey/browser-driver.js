import {Journey} from './player.js'
import {warmRooms} from '../../src/venue-loader.js'

const driverFrames=new Set([
  'phones','d03-g2','d05-g1','d05-g2','d06-g3','d08-g1','d13-g3','d14-g3','d15-g3','d17-g1',
  'd19-g3','d24-g1','d30-g4','d31-g1','d34-g2','d39-g3','d39-g4','d42-g3','d45-g3',
  'd46-g3','d48-g5','d49-g5','d51-g2','d52-g2','d55-g4','d55-g6','d57-g4','d59-g3','d60-g3',
])
const weddingFrames=new Set([
  'clock','driver','wedding','ambush','groom','rescue','bluff','crew','coffee','album',
  'witnesses','showdown','raid','ceremony',
])

function choose(g,pilot){
  const button=g.menu==='directory'?'room'+pilot.door.tenants.findIndex(t=>t.name===g.goal.venue):
    g.menu==='exits'?'exit0':null
  const el=button&&document.querySelector('[data-btn="'+button+'"]')
  if(!el||el.disabled)throw Error('Missing button for '+g.menu+' at '+pilot.id)
  el.click()
}

function frame(pilot,event,wedding){
  const {g,current:o}=pilot
  if(o.choice&&['fare','witness','final'].includes(o.choice))return o.id
  if(!o.kind||!(wedding?weddingFrames:driverFrames).has(o.id))return
  const t=g.t-pilot.began
  if(o.kind==='fight')return pilot.engaged>.84&&g.combat&&o.id
  if(o.kind==='chase')return g.chase?.active&&g.chase.elapsed>2.91&&o.id
  if(o.kind==='inspect'&&o.id!=='phones')return g.searching>0&&g.searching<o.duration*.7&&o.id
  if(o.kind==='talk')return event==='press'&&o.id
  if(o.kind==='enter')return g.room&&o.id
  if(o.kind==='photo')return event==='photo'&&o.id
  return t>(o.id==='phones'?.19:2.5)&&o.id
}

export async function begin({wedding,branch,frames,until,observe,onFoot}){
  await warmRooms()
  const g=window.rc,t0=performance.now(),seen=new Set(),logs=[]
  if(g.wedding!==wedding||g.free||g.paused)throw Error('wrong mode or paused')
  const log=(event,data)=>logs.push([event,data])
  let paused=null,inspectAt=0,stopped=false,pilot
  const notify=g.hint.bind(g)
  g.hint=(text,...args)=>{
    if(text?.includes('контрольной точке'))pilot?.recover(text)
    notify(text,...args)
  }
  const inspect=(j,event)=>{
    if(event==='start'){
      if(j.current.kind)log('start',{...j.sample(),label:j.current.label})
      if(until&&j.id===until)stopped=true
    }
    if(event==='wave'||event==='photo')log(event,j.sample())
    if(g.t>=inspectAt){inspectAt=g.t+20;log('trace',j.sample())}
    if(!frames||paused)return
    const name=event==='obstacle'?j.id+'-obstacle':frame(j,event,wedding)
    if(name&&!seen.has(name)){
      seen.add(name)
      paused=name
    }
  }
  pilot=new Journey(g,{branch,log,inspect,onFoot,until})
  pilot.observe=observe
  window.journey={
    next(limit=640){
      try{
        for(let i=0;i<limit&&!g.campaign.done&&!stopped&&!paused;i++){
          if(g.menu)choose(g,pilot)
          pilot.tick()
        }
        if(g.campaign.done||stopped){
          const save=JSON.parse(localStorage.getItem('red-city-1'))[g.phase]?.campaign
          if(!stopped&&(save?.id!=='finished'||save.choices.final!==branch))throw Error('Ending was not saved')
          log('result',{...pilot.done(),checkpoint:stopped?pilot.id:undefined,
            screenCount:seen.size,wall:Math.round((performance.now()-t0)/1000)})
          if(frames)paused=stopped?'until-'+pilot.id:'ending'
        }
      }catch(err){
        log('fail',{...pilot.sample(),last:document.getElementById('hint').textContent})
        return {error:err.stack||String(err),logs:logs.splice(0)}
      }
      const shot=paused
      paused=null
      return {logs:logs.splice(0),shot,done:g.campaign.done||stopped}
    },
    async draw(){
      if(!g.room)g.graphics.terrain.update(g.player,g.t,g.weather.wet,true,g.cameraYaw)
      for(let i=0;i<2;i++){
        await new Promise(requestAnimationFrame)
        g.graphics.draw(g,1/30)
        if(!i&&g.room&&g.dialogue?.remote){
          const bones=g.graphics.playerModels.get(g.player)?.userData.rig.skeleton.boneMatrices
          if(!bones||!(Math.hypot(bones[12]-g.player.x,bones[14]-g.player.z)<1))
            throw Error('Stale character pose on entering '+g.tenant?.name)
        }
        g.ui.update()
        g.graphics.renderer.getContext().finish()
      }
      await new Promise(requestAnimationFrame)
      const gl=g.graphics.renderer.getContext()
      return {id:pilot.id,tris:g.graphics.renderer.info.render.triangles,error:gl.getError(),lost:gl.isContextLost()}
    },
  }
}
