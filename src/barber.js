// Download the extra heads only for a salon visit or a customised save.
let catalogue,pending
export function warmSalon(){
  return pending??=import('./render/hair.js')
    .then(m=>catalogue=m.default).catch(e=>{pending=null;throw e})
}
export const glazes=['302823','1b1819','674532','977550','85432b','807c77']
export const services={
  cut:{title:'Стрижка',cost:360,names:['Отросшие','Под машинку','Полубокс','Боковой пробор','Зачёс назад','Кудри']},
  beard:{title:'Борода',cost:190,names:['Щетина','Начисто','Усы','Эспаньолка','Короткая','Окладистая']},
  tint:{title:'Цвет',cost:290,names:['Родной','Графит','Каштан','Русый','Медный','Седой']},
}
const keys=Object.keys(services)
const digit=n=>Number.isInteger(n)&&n>=0&&n<=5?n:0
export const look=s=>({cut:digit(s?.cut),beard:digit(s?.beard),tint:digit(s?.tint)})
export const styleId=s=>s&&catalogue?digit(s.cut)+digit(s.beard)*6+digit(s.tint)*36:0

export function headStyle(id,lod){
  if(!id||!catalogue)return null
  const mesh=catalogue[lod]
  const cut=id%6,beard=Math.floor(id/6)%6,glaze=glazes[Math.floor(id/36)]
  return {base:mesh.base,hair:mesh.hair[cut],beard:mesh.beard[beard],shadow:!beard&&mesh.stubble,
    colour:[0,2,4].map(i=>parseInt(glaze.slice(i,i+2),16))}
}
export function atSalon(g){
  return g.room?.profile?.mode==='hairdresser'&&!!g.room.mirror
}
export function salonQuote(g,selection){
  if(!atSalon(g)||!selection)return null
  let price=0
  for(const key of keys){
    if(digit(selection[key])!==selection[key])return null
    if(selection[key]!==g.player.barber[key])price+=services[key].cost
  }
  return price
}
export function haircut(g,selection){
  const price=salonQuote(g,selection)
  if(!price||!catalogue||!(g.money>=price))return false
  g.money-=price
  g.player.barber=look(selection)
  g.sound.fx('cash')
  g.roomLine(g.room.react?.('buy'))
  g.save()
  return true
}
