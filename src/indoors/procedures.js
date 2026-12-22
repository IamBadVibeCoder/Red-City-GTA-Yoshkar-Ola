import {careMode,nearby} from './refreshment.js'

// Short fictional attention games. No examination results or advice are
// derived from real player input. The three rounds cost nothing to retry.
const tests={
  pulse:['Поймать ритм','Нажимайте в тот момент, когда бегунок в зелёной зоне.',44,180],
  focus:['Сортировка проб','Найдите пробирку с номером, отличающимся от остальных.',40,155],
  sight:['Куда смотрит кольцо','Выберите стрелку с той стороны, где у кольца разрыв.',38,145],
  smile:['Улыбка','Выберите пластинку того же оттенка, что и образец.',42,165],
}
export function activity(mode){return tests[mode]?.[0]}

export function careGame(g,where=g.room?.counter,random=Math.random){
  const room=g.room,tenant=g.tenant,mode=careMode(tenant)
  if(!mode||!nearby(g,room,where))return
  if(where!==room.counter&&(where.station!==mode||!room.objects?.includes(where)))return
  const [title,how,points,cost]=tests[mode]
  const hp=g.player.hp,heal=Math.min(100-hp,points),price=Math.ceil(cost*heal/points)
  let ended=false,score=0,previous=-1
  const valid=()=>!ended&&tenant===g.tenant&&hp===g.player.hp&&nearby(g,room,where)
  function next(){
    let target=Math.floor(random()*4)
    if(target===previous)target=(target+1+Math.floor(random()*3))%4
    previous=target
    // Repeated digits keep all four numbers the same length.
    const n=1+Math.floor(random()*8)
    return {target,symbols:[n,n,n+1,n].join(''),odd:[n,n+1,n,n].join(''),
      center:[.28,.45,.57,.74][target],radius:.167-score*.015}
  }
  let round=next()
  function input(choice){
    if(!valid()||!Number.isFinite(choice)||!Number.isFinite(g.money)||g.money<price)return
    if(mode==='pulse'?Math.abs(choice-round.center)>round.radius:choice!==round.target)return {miss:true}
    if(++score<3){round=next();return {score}}
    ended=true
    if(price){
      g.money-=price
      g.player.hp=Math.min(100,hp+heal)
      g.roomLine?.(room.react?.('buy'))
      g.sound.fx('cash')
      g.save()
    }
    return {score,heal:Math.round(heal),price}
  }
  return {mode,title,how,price,heal:Math.round(heal),input,cancel(){ended=true},
    get round(){return round},get score(){return score}}
}
