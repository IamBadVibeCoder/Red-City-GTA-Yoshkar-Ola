import {limit} from './arena.mjs'
import {accountId} from './store.mjs'

export const waitingLimit=64

// Each ticket belongs to a single live connection. A ticket never creates
// a score profile, receives world snapshots, or reserves a disconnected seat.
export class Admission {
  waiting=new Map()
  constructor(game){this.game=game}
  get size(){return this.waiting.size}
  has(socket){return this.waiting.has(socket)}
  positions(){
    let position=0
    for(const entry of this.waiting.values()){
      entry.send({t:'queue',position:++position,total:this.size})
    }
  }
  join(socket,m,send,now){
    const game=this.game
    const fail=(text,code)=>{
      send({t:'error',text,code})
      socket.close(1008)
    }
    // A close event drains the queue synchronously before another join
    // can claim the vacancy. Arena.join remains authoritative on promotion.
    const {name,team,token}=m
    const seat=()=>{
      if(socket.readyState!==socket.OPEN)return
      socket.player=game.join({name,team,token},send)
      if(!socket.player)socket.close(1008)
    }
    if(game.players.size<limit&&!this.size)return seat()
    if(m.queue!==true)return fail('Сервер заполнен · 32 из 32','full')
    if(this.size>=waitingLimit)return fail('Очередь заполнена. Попробуйте позже.','full')
    if(typeof token!=='string'||!/^[a-f0-9]{64}$/i.test(token)||!['r','s'].includes(team))
      return fail('Проверьте фракцию и идентификатор игрока')
    // Match the exact Arena.join normalization so different spellings of
    // a name cannot occupy several spots or fail at the end of the wait.
    const clean=typeof name==='string'?name.normalize('NFC').replace(/[\p{C}<>]/gu,' ').replace(/\s+/gu,' ').trim():''
    const nick=Array.from(clean).slice(0,18).join('').replace(/[^а-яёa-z0-9 ._-]/gi,'').trim()
    if(!/[а-яёa-z0-9]/i.test(nick))return fail('Введите ник буквами или цифрами')
    const uuid=accountId(token.toLowerCase())
    for(const peer of [...game.players.values(),...this.waiting.values()]){
      if(peer.uuid===uuid)return fail('Вы уже на сервере или в очереди. Закройте другую вкладку.')
      if(peer.name.toLowerCase()===nick.toLowerCase())return fail('Этот ник занят. Выберите другой.')
    }
    const profile=game.data.profiles[uuid]
    if(profile&&profile.team!==team&&profile.switchAt>now)
      return fail('Смена фракции через '+Math.ceil((profile.switchAt-now)/1000)+' с')
    this.waiting.set(socket,{uuid,name:nick,seat,send})
    this.positions()
  }
  leave(socket){
    const cancelled=this.waiting.delete(socket)
    if(!socket.player&&!cancelled)return
    if(socket.player)this.game.leave(socket.player)
    for(const [next,ticket] of this.waiting){
      if(this.game.players.size>=limit)break
      this.waiting.delete(next)
      ticket.seat()
    }
    this.positions()
  }
}
