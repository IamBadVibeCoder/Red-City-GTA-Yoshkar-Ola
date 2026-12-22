// The map can follow a pin without changing either mission cursor.
export function taskView(g){
  const c=g.campaign
  const side=!!c.questId,main=c.mainTitle
  const label=side?'Доп. задание':main?'Сюжет · Глава '+c.number:g.side?'Заказ':'Свободная игра'
  const title=side?c.missionTitle.replace(/\s*\([^()]*\)$/,''):main||g.title||label
  const route=!!(g.guidance&&!g.hire)
  const pin=!!g.pin&&!g.hire
  const blocked=g.hire?'Сначала завершите поездку на такси':g.player.passenger?'Сначала выйдите из транспорта':
    g.room?'Сначала выйдите на улицу':g.enemies.length?'Сначала завершите бой':''
  const cancel=main?'Вернуться к истории':'Отменить дело'
  return {side,main,label,title,route,pin,blocked,cancel,
    step:g.goal?.label||c.ending||'Исследуйте город',
    paused:side&&main?'Сюжет на паузе · '+main:'',
    follow:side?'К цели дела':main?'К цели сюжета':'К цели задания'}
}

export function followTask(ui,cancel=false){
  const g=ui.g,t=taskView(g)
  if(t.blocked)return g.hint(t.blocked)
  if(!(cancel?g.cancelQuest():g.trackGoal()))return g.hint('Дождитесь окончания текущего действия')
  ui.close()
  const next=taskView(g)
  g.hint(cancel&&!next.main?'Дело отменено':next.label+' · '+next.title,3100)
}
