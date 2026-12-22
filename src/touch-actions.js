import {isGun,isMelee,isThrowable} from './activities.js'
import {hasWeapon,wrench} from './arms-picker.js'
import {icon} from './icons.js'

// Solid profiles stay legible on a bright pavement at a 48 px target.
export const fist='<path d="M5 8Q5 4 9 4H12Q14 4 14 7V14H5ZM16 6Q16 2 20 2H22Q25 2 25 6V14H16ZM27 6Q27 3 30 3H33Q36 3 36 7V18Q36 20 34 20H29Q27 20 27 18ZM38 10Q38 7 41 7H43Q46 7 46 11V19Q46 22 43 22H41Q38 22 38 19Z M5 16H23Q26 16 25 19L23 22Q22 23 19 23H13Q20 26 19 33L22 32Q23 29 20 26Q25 26 27 22L33 23Q36 23 37 22Q39 25 45 24Q44 30 37 36L36 42H12L11 37Q3 32 2 27V20Q2 17 5 16Z"/>'
const art={
  reverse:'<path d="M8 3H25Q38 3 38 14Q38 22 30 25L40 40H31L22 26H16V40H8ZM16 10V19H25Q30 19 30 14Q30 10 25 10Z" fill-rule="evenodd"/>',
  fist,wrench,
  knife:'<path d="M4 35 17 22 13 18 16 15 20 19 44 1Q44 15 27 26L30 29 27 32 22 27 9 40ZM24 21 29 18 39 9 28 22Z" fill-rule="evenodd"/>',
  bat:'<path d="M6 33 9 36 21 22 36 3Q40-1 45 4 49 9 45 12L25 26 12 38 14 40 11 43 3 36Z"/>',
  grenade:'<path d="M16 12V6H30L39 13 44 26 40 28 36 16 29 13Q41 22 35 35 22 48 10 36 1 22 16 12ZM9 23H21V18H24V23H34V26H24V30H33V33H24V38H21V33H11V30H21V26H9Z" fill-rule="evenodd"/><circle cx="11" cy="8" r="5" stroke="currentColor" fill="none" stroke-width="3"/>',
  shoot:'<path fill-rule="evenodd" d="M6 9H37V18H25L22 25H16L13 37H3L8 18H5ZM16 18V22H20L22 18ZM8 6H12V9H8ZM33 6H36V9H33ZM39 11L43 5V11L48 13L43 15L44 20L39 16Z"/>',
  leap:'<circle cx="30" cy="6" r="5"/><path d="M22 10 29 12 35 17 43 10 46 14 36 24 28 20 24 27 34 26 43 38 38 41 30 32 20 35 13 43 1 36 3 31 12 35 17 25 20 16 13 18 8 26 3 24 10 13Z"/>',
  duck:'<circle cx="34" cy="10" r="5.6"/><path d="M28 12L33 20 42 21 41 26 31 26 26 22 22 26 32 28 32 41 26 41 26 33 18 32 12 40 2 40 2 34 9 34 14 23 11 23 8 28 3 26 9 16Z"/>',
  cover:'<circle cx="19" cy="11" r="6"/><path d="M16 17 28 20 26 25 19 24 16 28 26 30 25 42 19 42 19 35 13 34 11 41H1V36H5L7 25 10 19ZM30 11H46V42H30Z"/>',
  throttle:'<path fill-rule="evenodd" transform="rotate(13 24 22)" d="M13 6Q13 2 17 2H31Q35 2 35 6V39Q35 42 31 42H17Q13 42 13 38ZM18 7V37H20V7ZM23 7V37H25V7ZM28 7V37H30V7Z"/>',
  brake:'<path fill-rule="evenodd" d="M3 14Q3 10 7 10H41Q45 10 45 14V32Q45 36 41 36H7Q3 36 3 32ZM8 16V19H40V16ZM8 22V25H40V22ZM8 28V31H40V28Z"/>',
  parking:'<g stroke="currentColor" stroke-width="3.5" fill="none" stroke-linecap="round"><circle cx="24" cy="22" r="16"/><path d="M7 9Q-3 22 7 35M41 9Q51 22 41 35M21 31V14H26C34 14 34 24 26 24H21"/></g>'
}

function face(button,symbol,label,title=label){
  const symbolArt=art[symbol]
  const svg=symbolArt?'<svg viewBox="0 0 48 44" fill="currentColor" aria-hidden="true">'+symbolArt+'</svg>':icon(symbol)
  button.dataset.glyph=symbol
  button.setAttribute('aria-label',title)
  button.innerHTML=svg+'<span aria-hidden="true">'+label+'</span>'
}

export function indoorPads(pads,g,canCycle=hasWeapon(g)){
  if(g.raid)return
  if(isMelee(g.weapon)&&g.canBrawlInside)pads.push('fire','aim')
  else if(isGun(g.weapon)&&g.canAimInside)pads.push('fire','aim')
  if(canCycle)pads.push('cycle')
}

export function paintActions(pads,g,transport,driver,obstacle){
  const p=g.player,armed=isGun(g.weapon)||isThrowable(g.weapon)
  const exit=p.boat||p.car||p.scooter||p.passenger||p.terrace||p.wheelPass
  const sym=p.pullUp?'feet':p.boat?'undo':p.terrace?'door':p.wheelPass?'skip':p.scooter?'feet':transport?.kind||'car'
  const ride=transport?.seize?'Забрать':p.pullUp?'Вниз':p.boat?'Берег':p.scooter?'Сойти':exit?'Выйти':'Сесть'
  face(pads.car,sym,ride,p.pullUp?'Спрыгнуть':p.boat?'К причалу':p.terrace?'Вернуться в зал':p.wheelPass?'Закончить круг':p.scooter?'Сойти':transport?.label||ride)
  pads.car.dataset.driver=String(!!driver)
  if(driver?.kind==='rail')face(pads.car,'rail','За пульт',driver.label)
  else if(driver?.kind==='tour')face(pads.car,'tour','Угнать',driver.label)
  else if(driver)face(pads.car,'bus',driver.car.speed>1.92?'Стоп':driver.car.seized?'За руль':'Угнать',driver.label)
  else if(p.boat?.tour)face(pads.car,'rescue','В воду','Спуститься в воду')
  face(pads.aim,armed?'fire':'shield',armed?'Прицел':'Блок',armed?'Прицел':'Удерживать блок')
  if(isThrowable(g.weapon))face(pads.fire,'grenade','Бросок','Бросить гранату')
  else if(g.weapon===4)face(pads.fire,'knife','Удар','Удар ножом')
  else if(g.weapon===5)face(pads.fire,g.blues?'wrench':'bat','Удар',g.blues?'Удар гаечным ключом':'Удар битой')
  else face(pads.fire,armed?'shoot':'fist',armed?'Огонь':'Удар',armed?'Стрелять':'Удар кулаком')
  if(obstacle)face(pads.jump,'leap',obstacle==='vault'?'Барьер':'Залезть',obstacle==='vault'?'Перелезть':obstacle==='car'?'Залезть на машину':'Зацепиться за край')
  else face(pads.jump,g.combat?'duck':'leap',g.combat?'Уход':'Прыжок',g.combat?'Уклониться':'Прыжок')
  face(pads.cover,'cover','Укрытие','Пригнуться за укрытием')
  face(pads.cycle,'repeat','Смена','Сменить оружие. Удерживать для выбора')
  face(pads.gas,p.boat?'up':'throttle',p.boat?'Вперёд':'Газ')
  face(pads.brake,p.boat?'down':'brake',p.boat?'Назад':'Тормоз')
  if(pads.reverse)face(pads.reverse,'reverse','Назад','Задний ход')
  face(pads.handbrake,'parking',p.scooter||p.boat?'Стоп':'Ручник')
  if(p.rail?.mode==='driver'){
    face(pads.gas,'up','Тяга','Увеличить тягу')
    face(pads.brake,'brake','Тормоз')
    face(pads.handbrake,'stop','Стоп','Экстренное торможение')
    face(pads.left,'bell','Гудок')
    face(pads.right,'repeat','Реверс','Сменить кабину после остановки')
  }else if(pads.right?.dataset.glyph==='repeat'){
    face(pads.left,'left','Влево')
    face(pads.right,'right','Вправо')
  }
}

// A press begun at speed is always a braking press. Reverse is offered
// on a new touch when the vehicle has stopped.
export function paintPedals(pads,g){
  const c=g.player.car||g.player.scooter
  if(!c||g.player.rail)return
  const stop=g.input.brakingPedal
  if(g.settings?.separateReverse){
    const disabled=String(c.speed>.02||!!stop||g.input.holdingPedal)
    if(pads.reverse.getAttribute('aria-disabled')!==disabled)pads.reverse.setAttribute('aria-disabled',disabled)
    return
  }
  const reverse=c.speed<=(g.player.scooter?.02:.28)&&stop!=='brake'
  if(reverse&&pads.brake.dataset.glyph!=='reverse')face(pads.brake,'reverse','Назад','Задний ход')
  if(!reverse&&pads.brake.dataset.glyph!=='brake')face(pads.brake,'brake','Тормоз')
  if(c.speed<-.28||stop==='gas'){
    if(pads.gas.dataset.glyph!=='brake')face(pads.gas,'brake','Тормоз','Затормозить при движении назад')
  }else if(pads.gas.dataset.glyph!=='throttle')face(pads.gas,'throttle','Газ')
}
