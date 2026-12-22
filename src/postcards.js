import {briefs,cardLabels,publisher} from './story/cards.js'
import shots from './postcard-spots.json' with {type:'json'}
import {sightline} from './photo.js'
import {publish} from './neighbourhood.js'
import {bearing} from './render/mesh.js'

const squared=(p,a)=>(p.x-a.x)**2+(p.z-a.z)**2
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k)
export function restoreCards(g,data){
  const old=data.cards,book={}
  for(const id of cardLabels){
    const row=old?.book?.[id]
    if(row&&Number.isFinite(row.at))book[id]=row
  }
  const focus=own(briefs,old?.focus)&&!book[old.focus]?old.focus:null
  g.cards={active:!!old?.active,focus,book}
}
export function filled(g){return Object.keys(g.cards.book).length}
export function startCard(g,id){
  if(!own(briefs,id)||g.cards.book[id])return false
  g.cards.active=true
  g.cards.focus=id
  g.save()
  return true
}
export function stopCards(g){
  g.cards.active=false
  g.cards.focus=null
  g.save()
}
export function cardPlace(id){
  const q=shots[id]
  if(!q)return
  const [label,detail,info]=briefs[id]
  return {label:'Фото · '+label,detail,point:q.spot,yaw:bearing(q.spot,q),type:'pin',info}
}
// A selected shot makes a useful recommendation, but a missed bus must
// never lock the camera onto a blank street or steer away from a mission.
export function nearbyFrame(g){
  const p=g.player,id=g.cards?.focus
  if(!id||!g.cards.active||g.cards.book[id]||p.terrace||p.wheelPass)return
  const q=shots[id]
  if(q&&squared(p,q.spot)<6.4**2)return q
}
export function frameStatus(g){
  const c=g.cards
  if(!c?.active||!g.photo||g.room||!g.graphics?.project)return null
  const eye=g.graphics.camera.position
  let best=null,miss=null
  const test=q=>{
    const distance=Math.sqrt(squared(eye,q))
    if(distance>q.radius)return
    const a=g.graphics.project(q)
    const offset=Math.hypot((a.x/innerWidth-.5)*1.25,a.y/innerHeight-.5)
    let status='ready'
    if(!a.visible||offset>.254)status='framing'
    else if(distance<q.minimum*.81)status='close'
    else if(distance*Math.tan(g.zoom*Math.PI/360)>q.ideal*1.41)status='far'
    else if(q.front!=null&&Math.cos(Math.atan2(eye.x-q.x,eye.z-q.z)-q.front)<-.12)status='back'
    else status=sightline(g.world,eye,q,g.life,g.fixtures)
    const id=q.id
    if(status==='ready'){
      const score=offset+(id===c.focus?0:.32)
      if(!best||best.score>score)best={id,status,score}
    }else if(!miss&&id===c.focus)miss={id,status}
  }
  for(const id of cardLabels){
    if(c.book[id])continue
    const q=shots[id]
    if(q){
      if(squared(eye,q)<q.radius**2)test(q)
      continue
    }
    const group=id==='transit'?g.life.cars:id==='ride'?g.life.scooters:g.boats
    if(!group)continue
    for(const obj of group){
      if(id==='transit'){
        if(!obj.transit||obj.hp<=0||squared(eye,obj)>49**2)continue
        test({id,x:obj.x,z:obj.z,ground:obj.ground,y:1.55,subject:obj,minimum:4,radius:49,ideal:18})
      }else if(id==='ride'){
        if(!obj.rider||obj.parked||squared(eye,obj)>23**2)continue
        test({id,x:obj.x,z:obj.z,ground:obj.ground,y:1.18,subject:obj,minimum:2,radius:23,ideal:8})
      }else if(obj.active&&squared(eye,obj)<64**2){
        test({id,x:obj.x,z:obj.z,ground:-3.2,y:.66,minimum:3,radius:64,ideal:23})
      }
    }
  }
  return best||miss
}
export function fileFrame(g,id,thumb){
  const {cards:c}=g
  if(!c.active||!own(briefs,id)||c.book[id])return
  const [title,,,feedback]=briefs[id]
  const paid=shots[id]?250:450
  const extra=g.rain>.35||g.minutes<375||g.minutes>=1150?100:0
  c.book[id]={at:g.minutes,day:g.day,pic:thumb,paid:paid+extra}
  if(c.focus===id)c.focus=null
  const done=filled(g)===cardLabels.length
  if(done)c.active=false
  const award=paid+extra+(done?2400:0)
  g.money+=award
  publish(g,done?'Номер ушёл в печать. Все двенадцать снимков Дани в одном выпуске!':'«'+title+'». '+feedback,
    {by:g.blues?'Света · «В объективе 12»':publisher,card:id,topic:'photo',local:'Фотоконкурс'})
  g.hint((done?'Все 12 снимков':title+' · '+filled(g)+'/12')+' · +'+award+' ₽',3500)
  g.save()
  return true
}
