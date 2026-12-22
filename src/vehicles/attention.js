import {watching} from './road-watch.js'
export {crossingLook} from './road-watch.js'
import {clamp} from '../life/math.js'

// A short ease into a fixation, a hold, then an independent return. Each
// seat keeps its phase when switching between street and cockpit cameras.
function hold(t,from,to,rise=.31,fall=.45){
  const k=clamp(Math.min((t-from)/rise,(to-t)/fall),0,1)
  return k*k*(3-2*k)
}
function follow(n,time,yaw,pitch){
  const dt=time-(n.watchAt??-Infinity)
  const k=dt<0||dt>.27?1:1-Math.exp(-dt*12.7)
  n.glance=(n.glance||0)*(1-k)+yaw*k
  n.headPitch=(n.headPitch||0)*(1-k)+pitch*k
  // Eyes move a fraction of a second before the head reaches the target.
  n.eyeLead=clamp(yaw-n.glance,-.39,.39)
  n.eyeLift=clamp(pitch-n.headPitch,-.21,.21)
  n.watchAt=time
}
function phase(n,car,place){
  const seed=(n.variant||0)*13+(car.color||0)%257+place*19
  return ((seed%47)+47)%47/47
}
function nod(time,seed,speaking){
  const t=(time+seed*3.1)%(speaking?2.54:3.85)
  return -.119*hold(t,.16,.63,.154,.253)+.027*hold(t,.63,1.05,.157,.29)
}
function startle(n,car,time,driver,delay=0){
  const cue=watching.get(car)
  const speed=Math.abs(car.speed||0)
  n.leanTo=0
  n.tension=0
  if(!cue||!(cue.alertUntil>time)||car.inspectorSide||car.doorsOpen||car.flinch>0||car.fire)return null
  const t=time-cue.start-delay
  const k=hold(t,.021,cue.alertUntil-cue.start-delay,cue.siren?.241:.109,.427)
  if(k<=0)return null
  const side=Math.sign(cue.threat)||1
  let yaw=cue.threat
  if(!cue.siren)n.tension=k*(driver?.72:.972)
  if(driver){
    // In moving traffic the driver checks the appropriate mirror while
    // retaining a forward view. Passengers can actually turn around.
    const peek=cue.behind||cue.siren&&Math.abs(yaw)>.77
    yaw=peek?side*(speed>5?.458:.709):clamp(yaw,-.584,.584)
    n.leanTo=k*side*(peek?.27:.083)
  }else{
    yaw=cue.behind?side*1.319:yaw
    n.leanTo=clamp(yaw,-1,1)*k
  }
  return {yaw:yaw*k,pitch:(cue.behind?.046:-.096)*k}
}

function driverLook(n,car,time,turn,talk){
  const seed=phase(n,car,-1)
  const t=(time+seed*14.5)%(10.2+seed*5.15)
  const speed=Math.abs(car.speed||0)
  const stopping=car.brake||car.flinch>0
  let yaw=clamp(turn,-.38,.38),pitch=-.022
  const alert=startle(n,car,time,true)
  const cue=watching.get(car)
  const wave=cue?.raised==null?-2:time-cue.raised
  const gesture=wave>0&&speed<.815&&!car.driven&&!car.fire&&!car.inspectorSide&&
     !alert&&!(car.flinch>0)&&!car.parkingMove?hold(wave,.018,1.09,.314,.317):0
  // If the gap opens mid-gesture the driver reaches back for the wheel.
  // Never teleport the palm when braking or a new threat cuts it short.
  const dt=time-(n.watchAt??-Infinity)
  n.waveThrough=dt>0&&dt<.27?Math.max(gesture,(n.waveThrough||0)-dt*5.4):gesture
  n.sweep=gesture?cue.from*(.098-.186*hold(wave,.227,.951,.395,.186)):n.waveThrough?n.sweep||0:0
  if(car.inspectorSide&&speed<.85&&!(car.flinch>0)){
    // Turn toward the actual window. The inspector can approach the
    // passenger side if a wall or a parked car occupies the driver's side.
    const passing=car.passingCard||0
    yaw=car.inspectorSide*(1.177-.155*hold(t,3.8,4.7)+.062*passing)
    pitch=(car.variant===2?-.056:.093)-.26*passing+nod(time,seed,false)*.73
  }else if(alert){
    yaw=alert.yaw
    pitch=alert.pitch
  }else if(car.parkingMove?.look!=null&&!car.driven){
    yaw=car.parkingMove.look*.874
    pitch=-.023-.069*Math.abs(yaw)
    n.leanTo=car.parkingMove.shoulder||0
  }else if(car.doorsOpen){
    yaw=.626-.37*hold(t,.92,2.1)-.37*hold(t,6.17,7.36)
    pitch=-.11
  }else if(watching.get(car)?.until>time){
    const focus=watching.get(car)
    yaw=focus.yaw
    pitch=focus.pitch
  }else if(car.speed<-.54&&!(car.flinch>0)){
    // Alternate between the centre and the side mirror while reversing.
    const peek=hold(t%3.9,.26,2.1,.29,.46)
    const side=Math.abs(turn)>.093?Math.sign(turn):1
    yaw=.214+peek*(side*.681-.214)
    pitch=.074-peek*.123
  }else if(!stopping&&talk&&speed<.53){
    yaw=.535-.34*hold(t,3.8,4.97)
    pitch+=nod(time,seed,n.speaking)
  }else if(!stopping&&Math.abs(turn)<.126){
    const mirror=hold(t,.34,1.11,.22,.31)
    const indicator=car.turn&&speed<9?Math.sign(car.turn):0
    yaw+=mirror*(indicator?indicator*.302:.198)
    pitch+=mirror*(indicator?-.079:.075)
    if(talk&&speed<11)yaw+=.206*hold(t,4.77,5.51,.21,.34)
    else if(speed<.7)yaw-=.327*hold(t,7.55,9.21)
  }
  follow(n,time,yaw,pitch)
}
function passengerLook(n,car,time,place,side,other){
  const seed=phase(n,car,place)
  const t=(time+seed*18.6)%(11.9+seed*7.9)
  const out=hold(t,.7,3.15+seed*1.35,.394,.57)
  const lap=hold(t,5.12,6.45+seed*.61)
  let yaw=side*(.617*out-.177*lap-.282*hold(t,9.27,10.94)),pitch=-.033+out*.056-lap*.292
  const alert=startle(n,car,time,false,.068+seed*.17)
  if(alert){
    yaw=alert.yaw
    pitch=alert.pitch
  }else if(car.flinch>0||car.brake&&Math.abs(car.speed)>7){
    yaw*=.14;pitch=-.04
  }else if(other!=null){
    const away=hold((time+seed*5.91)%6.3,1.61,2.67)
    yaw=other*(1-away*.76)
    pitch=nod(time,seed,n.speaking)-.046-.053*away
  }else if(car.doorsOpen&&seed<.69){
    yaw=.48+.124*side;pitch=-.092
  }
  follow(n,time,yaw,pitch)
}
export function carAttention(n,car,time,place,steer){
  const who=car.callFor>0?car.cabinCall:car.speakingSeat??(car.speaker==='Даня'?-1:
    car.speaker&&car.fares?.includes(car.speaker)?car.fares.indexOf(car.speaker):null)
  if(place<0)return driverLook(n,car,time,(steer||0)*.79,who!=null)
  const side=place===2?-1:1
  let other=null
  if(who!=null){
    if(place===0)other=who===1?.497:-.722
    else if(who===place||who<0)other=place===1?-.561:.148
    else if(who===0)other=place===1?-.073:.608
    else other=-side*.761
  }
  passengerLook(n,car,time,place,side,other)
}
export function busAttention(n,car,time,seat,turn,interlocutor,walking){
  if(n.motorist)return driverLook(n,car,time,-turn*.39,false)
  if(walking){n.leanTo=n.tension=0;return follow(n,time,0,-.116)}
  const side=Math.sign(seat.x)||1
  // Riders can be on the same side of the aisle, several rows apart.
  let other=null
  if(interlocutor){
    const dx=interlocutor.x-seat.x,forward=seat.z-interlocutor.z
    other=Math.abs(dx)<.1?(forward>0?-.148:-.732)*side:
      clamp(Math.atan2(dx,forward),-.812,.812)
  }
  passengerLook(n,car,time,seat.order??17,side,other)
}
