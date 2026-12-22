import {reactTo} from './confrontation.js'
import {active,sees} from './perception.js'
import {distance2} from './math.js'
import {inspectDamage} from './inspection.js'

// A smashed object, a driver's objection and a reportable crime are
// separate consequences. In particular a long fence is not a sequence
// of crimes and breaking it must not reveal a fugitive to a patrol.
export function damagedStreet(life,object){
  if(!['glass','stop','light'].includes(object.kind))return false
  return inspectDamage(life,object,object.kind)
}

function officerPresent(life,at){
  for(const list of [life.people,life.cars]){
    for(const n of list){
      if(active(n)&&distance2(n,at)<36**2&&sees(life,n,at)&&sees(life,n,life.player))return true
    }
  }
  return false
}

export function crashReport(life,victim,impact,car,person=false){
  if(!victim||!car||!Number.isFinite(impact))return false
  if(person){
    if(victim.hp>0)reactTo(life,victim,life.player,'impact')
    if(impact<3.6&&victim.hp>0)return false
    return life.report('hit',victim,victim.police?3:victim.hp<=0?2:1,!!victim.police)
  }
  // Closing speed alone also includes an oncoming car's momentum.
  const approach=car.hitCar===victim?car.hitApproach??impact:impact
  if(approach<3.5||approach<impact*.32)return false
  const unit=active(victim)
  if(unit&&impact>=5.6)return life.report('ram',victim,impact>=12?2:1,true)
  if(impact<9||approach<6.5||life.wanted||life.pending)return false
  const officer=officerPresent(life,victim)
  const occupied=!victim.parked&&!victim.uncrewed&&!victim.owned
  if(!officer&&(!occupied||impact<16||approach<12))return false
  return life.report('collision',victim,1,officer)
}
