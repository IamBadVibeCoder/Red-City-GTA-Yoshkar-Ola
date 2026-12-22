// End-to-end passenger exercise using the same game loop as a keyboard
// player. An open door is accepted by Run.bus, never by setting passenger.
import {pathToFileURL}from 'node:url'
import {World}from '../src/geo/index.js'
import {Run}from '../src/run.js'
import {connections,journeys}from '../src/life/connections.js'
import {beginTrip,rideLeg,journeyPrompt,alighting}from '../src/life/journey.js'
import {gap,yawTo}from '../src/life/math.js'
import map from '../public/data/world.json'with{type:'json'}

export function scenario(world,from,to,{quality=0,rain=0,reload=false,trace=false,option=0,limit=420}={}){
  const events=[]
  const sound={fx(){},speak(){},stopVoice(){}}
  const create=()=>Object.defineProperty(new Run({world,mobile:!quality,settings:{quality,auto:false,aim:true},hint(){},sound}),'rain',{value:rain})
  let game=create()
  const graph=connections(game.life)
  const a=graph.byKey.get(from),b=graph.byKey.get(to)
  game.load(true,{explore:{location:{...a.wait,yaw:Math.atan2(-a.axis.u,a.axis.v)}}})
  const pin={...b.wait,label:b.stop.name}
  let l=game.life,p=game.player
  const plan=journeys(l,p,pin,a.platform)[option]
  if(!plan)return {from,to,quality,rain,result:'no_route'}
  const budget=game.money
  game.pin=pin
  beginTrip(l,plan,pin)
  game.plan()
  const fares=[],stops=[],restarts=[]
  function reloadHere(t,bus){
    const money=game.money,location={x:p.x,z:p.z}
    game.save()
    const saved=JSON.parse(JSON.stringify(game.runs))
    game=create()
    game.load(true,saved)
    l=game.life
    p=game.player
    if(!!bus!==!!p.passenger||bus&&p.passenger?.line!==bus.line||gap(location,p)>1||
       money!==game.money||l.journey?.index!==t.index)throw Error('Resume lost service, vehicle position or ticket at leg '+t.index)
    restarts.push(t.index)
    return true
  }
  let seconds=0,last='',loaded=false,actions=0,dismissed=0
  for(let i=0;i<limit*30;i++){
    const t=l.journey
    seconds=i/30
    if(!t)break
    const leg=rideLeg(t)
    const bus=p.passenger
    const keys={}
    if(reload==='all'&&!restarts.includes(t.index)&&(
       bus?bus.speed>3:t.remaining<Math.max(t.plan.legs[t.index].distance*.71,12))){
      loaded=reloadHere(t,bus)
      continue
    }
    if(!bus){
      if(l.nearTransit(p)&&leg){
        const cash=game.money
        if(game.interaction?.[1]==='bus'){game.action();actions++}else game.bus()
        if(p.passenger)fares.push(cash-game.money)
      }else if(!l.requested||l.requested.arrived){
        const target=t.path?.[1]||t.plan.legs[t.index].path.at(-1)
        if(target&&gap(p,target)>.112){
          game.cameraYaw=yawTo(p,target)
          keys.forward=.92
        }
      }
    }else if(alighting(t,bus)){
      stops.push(bus.stopName)
      const cash=game.money
      game.action()
      if(game.money!==cash)throw Error('Disembark charged fare')
      if(p.passenger)dismissed++
    }else if(reload===true&&!loaded&&bus.speed>3&&bus.at!=null){
      loaded=reloadHere(t,bus)
    }
    game.step(1/30,keys)
    const current=(l.journey?.index??-1)+'/'+(p.passenger?.next?.name||l.requested?.key||'walk')
    if(current!==last||trace&&i%300===0){
      const event=[Math.round(seconds),current,journeyPrompt(game)?.[0]]
      events.push(event)
      if(trace)console.log(event,Math.round(p.x),Math.round(p.z))
      last=current
    }
  }
  const exact=plan.legs.filter(l=>l.line).map(r=>r.to.stop.name)
  const result=!game.pin&&gap(p,pin)<5&&fares.every(n=>n===40)&&budget-game.money===plan.fare&&
    stops.join('||')===exact.join('||')&&(!reload||loaded)?'ok':'incomplete'
  return {from,to,quality,rain,loaded,restarts,result,seconds:Math.round(seconds),spent:budget-game.money,
    fares,stops,exact,dismissed,actions,walk:Math.round(plan.walking),last,
    ...(result==='ok'?{}:{x:p.x,z:p.z,near:l.nearPlatform()?.name,events:events.slice(-4)})}
}


function* adjacentRides(world){
  const life=new Life(world)
  const graph=connections(life),seen=new Set()
  const next=(a,by)=>{
    const row=graph.byLine.get(a.line),i=row.indexOf(a)
    return row[(i+by+row.length)%row.length]
  }
  for(const off of graph.entries)for(const {to:board,walk}of off.changes){
    if(walk.distance<12||walk.distance>202)continue
    const pair=off.id+'/'+board.id
    if(seen.has(pair))continue
    seen.add(pair)
    const start=next(off,-1),end=next(board,1)
    if(!start||!end||gap(start.wait,end.wait)<280)continue
    life.player=start.wait
    const list=journeys(life,start.wait,end.wait,start.platform)
    const selected=list.findIndex(q=>q.transfer&&q.legs[1].to===off&&
      q.legs[3].from===board&&q.legs.at(-1).distance<55)
    if(selected>=0)yield start.key+':'+end.key+':'+selected
  }
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const world=new World(map),args=process.argv.slice(2)
  const tests=args.filter(a=>a.includes('/'))
  const routes=tests.length?tests:args.includes('--changes')?[...adjacentRides(world)]:['8/22:12/4','5/21:9/48','2/18:8/16','0/7:0/8','12/3:12/4']
  for(const entry of routes){
    const [from,to,index]=entry.split(':')
    const result=scenario(world,from,to,{option:+index||0,quality:args.includes('--high')?2:0,
      trace:args.includes('--trace'),rain:args.includes('--rain') ? .78 : 0,reload:args.includes('--each-leg')?'all':args.includes('--reload')})
    console.log(JSON.stringify(result))
    if(result.result!=='ok')process.exitCode=1
  }
}
