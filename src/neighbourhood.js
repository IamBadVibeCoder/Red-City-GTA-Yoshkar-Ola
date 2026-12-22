import {outings} from './geo/outings.js'
import {places,streetTalk} from './story/neighbours.js'

const attractions=new WeakMap()
const absolute=g=>(g.day||0)*1440+g.minutes
export function postSpots(w){
  if(attractions.has(w))return attractions.get(w)
  const map=new Map(outings(w).map(q=>[String(q.door?.id??q.type),q]))
  attractions.set(w,map)
  return map
}
export function thread(post){
  if(Object.hasOwn(places,post.place))return places[post.place]
  if(Object.hasOwn(streetTalk,post.topic))return streetTalk[post.topic]
  if(post.photo!=null)return streetTalk.photo
  if(post.text?.includes('Сработала сигнализация'))return streetTalk.alarm
  if(post.text?.includes('На педалях'))return streetTalk.race
  if(/Драмтеатр|рояль/.test(post.text))return streetTalk.stage
  if(post.text?.includes('В объективе'))return streetTalk.crowd
  return streetTalk.work
}
export function publish(g,text,data={}){
  const n=absolute(g)
  const post={text,at:g.minutes,day:g.day||0,likes:4+(Math.floor(n*7.9+g.posts.length*29)%43),liked:false,fresh:true,...data}
  g.posts.unshift(post)
  if(g.posts.length>24){
    // Avoid evicting an unfinished conversation to make room for an outing.
    const index=g.posts.findLastIndex(a=>!a.answerAt)
    g.posts.splice(index>0?index:24,1)
  }
  return post
}
function suggest(g,ago=0,local=false){
  const q=postSpots(g.world)
  if(!q.size)return
  const p=g.location
  const keys=[...q.keys()].filter(k=>places[k])
  const prior=new Map()
  g.posts.forEach((post,i)=>{if(post.place&&!prior.has(post.place))prior.set(post.place,i)})
  const candidates=keys.filter(k=>!prior.has(k))
  const cost=k=>{const a=q.get(k).point;return (a.x-p.x)**2+(a.z-p.z)**2}
  const index=Math.floor(absolute(g)/11+g.posts.length*3)
  const k=candidates.length?(local?candidates.sort((a,b)=>cost(a)-cost(b))[0]:candidates[index%candidates.length]):
    keys.sort((a,b)=>prior.get(b)-prior.get(a))[0]
  if(!k)return
  const [by,text]=places[k]
  const at=absolute(g)-ago
  return publish(g,text,{by,place:k,at:((at%1440)+1440)%1440,day:Math.floor(at/1440),fresh:!ago})
}
export function readStreet(g,data){
  g.posts=Array.isArray(data.posts)?data.posts.filter(p=>p&&typeof p.text==='string').slice(0,24):[]
  const now=absolute(g)
  const saved=data.street
  if(!saved){
    const original=g.posts
    g.posts=[]
    for(const delta of [56,38,19])suggest(g,delta,delta===19)
    g.posts=[...original,...g.posts].slice(0,24)
  }
  g.street={next:saved?.next>now&&saved.next<now+40?saved.next:now+8,
    alarm:saved?.alarm||0,talk:saved?.talk||0,wet:g.rain>.3,interval:saved?.interval||0}
  g.newThread=0
}
function chatter(g,key){
  const [by,text]=streetTalk[key]
  return publish(g,text,{by,topic:key})
}
export function replyTo(g,post,option){
  if(!g.posts.includes(post)||post.reply!=null||![0,1].includes(option))return false
  post.reply=option
  post.answerAt=absolute(g)+1.4+(post.likes%6)*.32
  g.newThread=0
  g.save()
  return true
}
export function checkStreet(g){
  if(g.t<g.newThread)return
  g.newThread=g.t+.92
  const now=absolute(g),s=g.street
  for(const p of g.posts){
    if(!(p.answerAt<=now))continue
    delete p.answerAt
    p.fresh=true
    p.replied=true
    p.likes++
  }
  if(g.life.wanted>=2&&now>=s.alarm){
    const p=chatter(g,'alarm')
    p.local=g.world.location(g.location.x,g.location.z).street
    s.alarm=now+93
    return
  }
  if(s.next>now)return
  s.next=now+17+((s.interval++*7)%13)
  const rain=g.rain>.3
  if(now>=s.talk&&s.wet!==rain){
    chatter(g,rain?'rain':'clear')
    s.wet=rain
    s.talk=now+120
  }else if(s.interval%3===2){
    const near=g.life.cars.some(c=>c.transit&&Math.hypot(c.x-g.player.x,c.z-g.player.z)<86)
    const topic=near?'route':'traffic'
    if(!g.posts.slice(0,9).some(p=>p.topic===topic))chatter(g,topic)
    else suggest(g)
  }else suggest(g,0,s.interval%2===0)
}
