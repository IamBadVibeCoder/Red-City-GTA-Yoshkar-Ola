// The same rule is used by the on-foot door prompt and the action, including
// the officer's sight test between two regular updates of the pursuit.
export function entryDelay(g){
  const life=g.life
  if(life.pending)return 'Свидетели вызывают полицию'
  if(life.wanted>=4)return 'Полиция перекрыла входы'
  if(life.wanted&&!life.canHide?.(g.player))return 'Сначала скройтесь из виду'
  return ''
}

export function escapeHint(g,goal){
  const {life,player:p}=g
  if(life.arrest>.13)return p.car?'Не стойте у патруля':'Отойдите от патруля'
  if(goal.id==='d24-g4'&&life.wanted&&!p.car&&!p.swimming&&!p.scooter&&!p.passenger&&
    Math.hypot(p.x-goal.x,p.z-goal.z)<45)return 'Попробуйте уйти во дворы'
  if(life.search&&!life.seen){
    if(!p.car&&life.canHide(p))return 'Можно укрыться в здании'
    return 'Не попадайтесь на глаза'
  }
  if(life.seen)return p.car?'Сверните с прямой улицы':'Скройтесь за углом'
  return goal.label
}

export function shopHint(g,distance){
  if(distance>72)return ''
  const {life,player:p}=g
  if(life.search&&!life.seen&&life.wanted<=3&&p.car&&distance<22&&!life.pending)
    return 'Остановитесь и идите к двери'
  return entryDelay(g)
}
