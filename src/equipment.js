import {getGoods} from './indoors/goods.js'

// Save the preference separately from the transient pose. Entering a bus
// puts a folded umbrella away without forgetting the player's choice.
const devices=[
  ['phones','music','Слушать радио','Снять наушники'],
  ['lamp','sun','Включить на улице','Выключить'],
  ['umbrella','rain','Раскрыть на улице','Сложить'],
].map(([id,art,on,off])=>({item:getGoods(id),art,on,off}))
export function restoreEquipment(inventory,data){
  const out={}
  for(const {item} of devices){
    if(inventory?.[item.title]>0&&data?.[item.effect]===true)out[item.effect]=true
  }
  return out
}
export function equipmentAction(g,title){
  const d=devices.find(e=>e.item.title===title)
  if(!d||!(g.inventory?.[title]>0))return
  const key=d.item.effect,enabled=!!g.equipment?.[key]
  return {key,art:d.art,label:enabled?d.off:d.on}
}
export function toggleEquipment(g,title){
  const action=equipmentAction(g,title)
  if(!action)return
  const mode=g.equipment??={}
  const key=action.key,on=!mode[key]
  mode[key]=on
  g.save()
  if(!on)return key==='stereo'?'Наушники сняты':key==='umbrella'?'Зонт сложен':'Фонарь выключен'
  if(key==='stereo')return !g.settings?.audio?'Наушники · Общий звук выключен':
    !g.settings.music||!g.sound.radio?'Выберите станцию в телефоне':'Наушники · Радио включено'
  if(key==='umbrella')return onStreet(g)&&!g.weapon?'Зонт раскрыт':'Раскроется на улице со свободными руками'
  return onStreet(g)?'Фонарь включён':'Фонарь включится на улице'
}
function onStreet(g){
  const p=g.player
  return !!(p&&p.hp>0&&!p.car&&!p.passenger&&!p.scooter&&!p.boat&&!p.swimming&&!p.ride&&!p.rail&&
    !p.wheelPass&&!p.ragdoll&&!p.pullUp&&!g.room&&!g.dialogue&&!g.cinema&&!g.show&&!g.fitting)
}
export function equipStep(g,dt,keys){
  const p=g.player,gear=g.equipment
  const outdoor=(gear?.umbrella||gear?.light||p.umbrella)&&onStreet(g)
  p.headlamp=!!(outdoor&&gear?.light)
  if(!gear?.umbrella&&!p.umbrella)return
  const clear=outdoor&&!g.photo&&!g.weapon&&!g.aiming&&!g.combat&&!p.swing&&!p.blocking&&!p.dodge&&
    !keys.fire&&!keys.guard&&!p.y&&!p.caseReach&&!g.searching&&!(p.handsUp>.05)&&!(p.crouch>.1)
  if(!clear){p.umbrella=0;return}
  p.shade=1
  p.umbrella=Math.min(1,Math.max(0,(p.umbrella||0)+dt*(gear?.umbrella?1.83:-3.86)))
}
