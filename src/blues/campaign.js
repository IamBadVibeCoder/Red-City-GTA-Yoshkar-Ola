import v from './data.json' with {type:'json'}
import {vehicleEntry} from '../garage.js'
import {lines} from './speech.js'
import {opening} from './places.js'
import {itinerary} from './routes.js'
import {beginJob,clearJob,raidSite,payout,seen,lockReason,networkState,earn} from './network-play.js'

const labels=[
  ['Показать бирку','Выгнать со двора'],['Не вскрывать','Сфотографировать'],['Всё Игорю','Два себе'],['Копию Кате','Оставить себе'],['Дать слово','Сам по себе'],
  ['Снять копию','Поделиться'],['Ехать честно','Подрезать'],['Сразу Радику','К Дымарю'],['Оставить машину','Отдать Сане'],['Сигнал Стрижову','Спрятать бумаги'],
  ['Защитить Свету','Предложить обмен'],['Убедить Ольгу','Вырубить свет','Сдать координаты'],['Усилить охрану','Сжечь приманку'],['Рассказать Башне','Прикрыть Игоря'],['Дать гарантии','Отдать лесным'],
  ['Дать шанс','Передать Ворона'],['Мирная акция','Взлом сети'],['Ответить отказом','Подыграть'],['Стать союзниками','Нейтралитет','Слить маршрут'],['Оставить как есть','Изменить записи'],
  ['Разделить поровну','Забрать долю'],['Тихий вход','С отвлечением'],['Под арест','Суд улицы','Сделка'],['Собрать союз','Передать ключи','Взять под контроль','Уехать с Рустамом'],
]
const prompts=[
  'Эти двое пришли за долгом. Что им ответить?', 'Упаковка разошлась по шву. Заглянем?', 'Сколько блоков отдаём Игорю?', 'Что делать с копией реестра?', 'Что пообещать Башне?',
  'Как поступить с маршрутным листом?', 'Последний поворот. Рискуем?', 'Кому показать кейс первым?', 'Что делать с находкой в гараже?', 'Кому доверить бумаги?',
  'Что предложить Светлане?', 'Ольга ждёт ответа. Как быть?', 'Что важнее для колонны?', 'Что сказать Башне про Игоря?', 'Кто присмотрит за Кириллом?',
  'Как поступить с Вороном?', 'Как поддержим курьеров?', 'Что ответить Маркелу?', 'Насколько можно доверять майору?', 'В каком виде сохранить диск?',
  'Как делим кассу?', 'Как пройти оцепление?', 'Кому решать, что будет дальше?', 'Что будем делать с ключами?'
]
const missionById=new Map([...v.missions,...v.interlude_missions,...v.side_missions_and_activities].map(m=>[m.id,m]))
const missionName=m=>m?.id==='m_5_05'?'Эпилог':m?.title||m?.name||''
const cursor=id=>({id,i:0,line:0})
const endTitles=['Йошкин ва-банк','Тихий рассвет','Новый архитектор','Билет на южный рейс','Хранитель бронзового кота']
const add=(array,...items)=>{for(const x of items)if(!array.includes(x))array.push(x)}
const gear={m_1_05:1,m_2_03:6,m_2_05:2,m_3_03:8,m_3_05:3,m_4_03:7,m_4_05:9}
const enough=(stats,thresholds)=>Object.entries(thresholds||{}).every(([k,n])=>(stats[k]||0)>=n)
export function eligible(b,r={}){
  const has=x=>b.story_flags.includes(x)
  return (!r.required_flags_all||r.required_flags_all.every(has))&&(!r.required_flags_any||r.required_flags_any.some(has))&&
    !r.forbidden_flags?.some(has)&&!r.forbidden_betrayals?.some(x=>b.betrayals_committed.includes(x))&&
    enough(b.reputation,r.min_rep)&&enough(b.npc_trust,r.min_npc_trust)&&
    Object.values(b.reputation).filter(n=>n>=40).length>=(r.min_allied_factions_count||0)&&
    b.player.koksha_coin>=(r.min_koksha_coin||0)&&new Set(b.player.collectibles_found).size>=(r.min_collectibles_count||0)&&
    (!r.choice_id||Object.values(b.choices).includes(r.choice_id))
}
function adjust(target,delta,low){
  for(const [k,n] of Object.entries(delta||{}))if(k!=='undefined'&&k!=='null')target[k]=Math.min(100,Math.max(low,(target[k]||0)+n))
}
export function storyCoupe(g){
  add(g.blues.player.garage_vehicles,'veh_brother_coupe')
  if(g.currentCar!=='sport')g.garage.sport??={...opening.car,...vehicleEntry('sport').shape,hp:100}
}
function effects(g,r={}){
  const b=g.blues,p=b.player
  const cash=Math.round((r.cash||0)*(r.cash>0&&p.perks_unlocked.includes('pk_neg_1')?1.1:1))
  g.money=Math.max(0,g.money+cash)
  p.koksha_coin=Math.max(0,Math.round((p.koksha_coin+(r.koksha_coin||0))*100)/100)
  adjust(b.reputation,r.rep,-100);adjust(b.npc_trust,r.trust,0)
  add(b.story_flags,...(r.flags||[]),...(r.unlocks||[]),...(r.betrayals||[]))
  add(b.betrayals_committed,...(r.betrayals||[]))
  for(const unlock of r.unlocks||[]){
    if(/^(gdg|wpn|item|key)_/.test(unlock))add(p.inventory,unlock)
    if(unlock==='veh_brother_coupe')storyCoupe(g)
    if(unlock.startsWith('veh_'))add(p.garage_vehicles,unlock)
  }
  return cash
}

export class BluesCampaign {
  constructor(saved,free=false){
    this.start=opening.start
    this.total=this.missions=5
    this.thread='Кокшага Блюз'
    const fresh={...structuredClone(v.sample_save_state),plans:{},choices:{},ending:null}
    if(saved?.version===4&&saved.state&&(!saved.main||missionById.has(saved.main.id))){
      const copy=structuredClone(saved)
      this.state=copy.state
      this.main=free?null:copy.main
      this.side=missionById.has(copy.side?.id)?copy.side:null
    }else{
      this.main=free?null:cursor('m_1_01')
      this.state=fresh
      this.side=null
      if(free)this.state.missions_state={}
    }
    // Older snapshots could keep the cancelled job's address until the next tick.
    if(!this.side)clearJob(this.state.network)
    if(this.slot)this.slot.radioWait=0
    this.choices=this.state.choices
    this.refresh()
  }
  snapshot(){return structuredClone({version:4,id:this.dialogue?.id||this.goal?.id||'finished',main:this.main,side:this.side,state:this.state})}
  get epilogue(){return this.done?v.post_game_free_roam_and_ng_plus.world_states_by_ending[this.state.ending]:''}
  plus(difficulty='standard'){
    if(!this.done)return null
    const next=new BluesCampaign(),b=next.state
    b.achievements_unlocked=[...this.state.achievements_unlocked]
    b.ngPlus=(this.state.ngPlus||0)+1
    b.difficulty=difficulty
    b.goldDrone=this.state.goldDrone
    add(b.player.garage_vehicles,'veh_brother_coupe')
    add(b.story_flags,'knows_poker_code','knows_caches')
    return next.snapshot()
  }
  get questId(){return this.side?.id}
  get slot(){return this.side||this.main}
  get number(){return this.state.chapter}
  get title(){return v.story_chapters[this.number-1].title}
  get mission(){return this.main?Number(this.main.id.slice(-2)):5}
  get mainTitle(){return missionName(missionById.get(this.main?.id))}
  get missionTitle(){return missionName(this.current)||'После титров'}
  get done(){return this.state.post_game_mode}
  get ending(){return this.done?endTitles[v.endings.findIndex(e=>e.id===this.state.ending)]:null}
  get meetingAhead(){return this.goal?.kind==='fight'?{goal:this.goal,approach:null}:null}
  take(g,id){
    const j=missionById.get(id)
    if(!j||this.side||v.missions.includes(j)||g.searching||g.dialogue||g.side||g.drone||g.chase?.active||g.enemies.length||g.life.wanted||g.room||g.hire||g.player.passenger||this.goal?.sprint||g.player.ground>50)return false
    if(id.startsWith('m_int_')){
      if(g.free||seen(this.state,id)||j.prerequisites.some(k=>!seen(this.state,k)))return false
    }else if(lockReason(g,j))return false
    if(j.entry_fee>g.money)return false
    g.money-=j.entry_fee||0
    beginJob(g,id)
    networkState(g).loud=false
    this.side={...cursor(id),site:raidSite(g,id),checkpoint:structuredClone(g.checkpoint)}
    this.refresh()
    return true
  }
  returnToMain(g){
    if(this.side.checkpoint)g.checkpoint=this.side.checkpoint
    this.side=null
    clearJob(this.state.network)
    if(this.main)this.main.radioWait=0
  }
  cancel(g){
    if(!this.side||g.dialogue||g.drone||g.enemies.length)return false
    this.returnToMain(g)
    this.refresh()
    return true
  }
  refresh(g){
    this.goal=this.dialogue=this.answers=null
    const a=this.slot,b=this.state
    this.current=missionById.get(a?.id)
    if(!a)return
    const m=this.current,id=m.id,choices=m.branching_choices||[]
    const route=itinerary(m,a.site),audio=lines(id,b)
    this.radioLines=audio.filter(l=>l.scene_slot==='onair'||l.scene_slot==='radio')
    const choice=choices.findIndex(c=>c.id===b.choices[id])
    for(;a.i<route.length;a.i++,a.line=0){
      let step=route[a.i]
      if(id==='m_5_05'&&b.ending==='end_secret_koksha_escape'&&typeof step!=='string')continue
      const key=id+'-g'+a.i
      const ask=(text,options,answers)=>{
        this.answers=answers
        this.dialogue={gate:id==='m_1_01',id:key,sceneKey:key,choice:key,who:'char_max',speaker:'Макс',text,options,actors:[]}
      }
      if(step==='depart'){
        if(!a.stay&&choice<0&&eligible(b,choices[3].requirements))
          return ask('Рустам на линии. До отправления ещё есть время.',['Вернуться в Руэм',labels[23][3]],[-1,3])
        if(choice!==3)continue
        step='branch_d'
      }else if(choice===3)continue
      if(step==='choose'){
        if(id==='m_5_04')add(b.story_flags,'ruem_final_stand_won')
        if(choice<0){
          const answers=choices.map((_,i)=>i).filter(i=>i<3&&eligible(b,choices[i].requirements))
          if(!answers.length&&id==='m_5_04')answers.push(2)
          const opts=labels[v.missions.indexOf(m)]
          return ask(prompts[v.missions.indexOf(m)]||'Что будем делать?',answers.map(i=>opts[i]),answers)
        }
        step='branch_'+'abc'[choice]
      }
      if(typeof step==='string'){
        const group=audio.filter(l=>l.scene_slot===step)
        const line=group[a.line]
        if(!line)continue
        const actors=[...new Set(group.filter(l=>!l.remote&&l.who!=='char_max').map(l=>l.who))]
        this.dialogue={...line,gate:id==='m_1_01'&&step.startsWith('branch_'),sceneKey:key,actors,shotIndex:a.line}
        return
      }
      if(step.plan){
        if(a.plan==null)return ask(step.plan,['Без шума','Напролом','С воздуха'].slice(0,step.paths.length),step.paths.map((_,i)=>i))
        step=step.paths[a.plan]
      }
      if(step.pick!=null&&step.pick!==choice||step.unless&&b.story_flags.includes(step.unless)||step.cat&&b.player.collectibles_found.includes(step.cat))continue
      const q=this.goal={...step,id:key}
      if(q.sprint){
        const prev=route[a.i-1]
        q.deadline=Math.ceil((24+Math.hypot(q.x-prev.x,q.z-prev.z)/10.5)*(q.limit||1))
      }
      if(q.kind==='fight'||q.task==='stealth'){
        q.callout=audio.find(l=>l.scene_slot===(q.task?'stealth_callout':'combat_callout'))
      }
      return
    }
    if(!g)throw Error('Missing beat '+id)
    this.finish(g)
    this.refresh(g)
  }
  listen(g){
    if(!this.slot||!this.goal||g.t<g.radioCue||g.menu||g.subtitle||g.sound.speaking||g.room||g.player.passenger||g.settings.radioDJ===false)return
    if(!g.player.car&&this.goal.kind!=='inspect')return
    const a=this.slot,list=this.radioLines
    const i=a.radio||0
    if(!list[i])return
    if(!a.radioWait){a.radioWait=g.t+6;return}
    if(g.t<a.radioWait)return
    g.line(null,list[i])
    a.radio=i+1
    a.radioWait=0
    g.radioCue=g.t+43
  }
  advance(g,index){
    const a=this.slot,b=this.state,m=this.current,q=this.goal
    if(!a)return false
    if(this.answers){
      if(!Number.isInteger(index)||this.answers[index]==null)return false
      const value=this.answers[index]
      const step=itinerary(m,a.site)[a.i]
      if(step.plan){
        b.plans[a.id]=a.plan=value
        if(this.side)networkState(g).loud=value===1
      }else if(value<0)a.stay=true
      else{
        const answer=m.branching_choices[value]
        b.choices[a.id]=answer.id
        effects(g,answer.effects)
        if(answer.id==='c_4_04_a')adjust(b.npc_trust,{char_mayor_strizh:5},0)
        if(a.id==='m_5_04'){
          const end=v.endings[value]
          if(!eligible(b,end.trigger_condition)&&!end.trigger_condition.fallback_unlock_if_others_locked)throw Error('Unavailable outcome')
          b.ending=eligible(b,v.endings[4].trigger_condition)?v.endings[4].id:end.id
        }
      }
    }else if(index!=null)return false
    else if(this.dialogue)a.line++
    else{
      if(q.cat&&!b.player.collectibles_found.includes(q.cat)){
        add(b.player.collectibles_found,q.cat)
        g.money+=5000;g.hint('Тайник · +5 000 ₽')
      }
      if(q.transfer){Object.assign(g.player,q.transfer,{y:0,vy:0});g.cameraYaw=q.transfer.yaw;g.pitch=.1}
      a.i++;a.line=0
    }
    this.refresh(g)
    return true
  }
  finish(g){
    if(!this.current||this.slot?.id!==this.current.id)return
    const b=this.state,m=this.current,id=m.id,isSide=id.startsWith('side_'),interlude=id.startsWith('m_int_')
    const r=isSide?payout(g,id):m.rewards
    const cash=effects(g,b.difficulty==='crisis'?{...r,cash:Math.round((r.cash||0)*.7)}:r)
    const state=interlude?b.interludes_state:b.missions_state
    state[id]={status:'completed',choices_made:b.choices[id]?[b.choices[id]]:[],count:(state[id]?.count||0)+1,
      best_reward_earned:Math.max(cash,state[id]?.best_reward_earned||0),approach_used:b.plans[id]??null}
    if(this.side){
      this.returnToMain(g)
    }else{
      if(b.choices[id]!=='c_5_04_escape_rustam')add(b.story_flags,...m.state_flags_set)
      const next=v.missions[v.missions.indexOf(m)+1]
      this.main=next?cursor(next.id):null
      b.chapter=next?.chapter||5
      b.brother_arc_stage=v.brother_arc.stages[b.chapter-1].stage_id
      if(next)b.missions_state[next.id]={status:'available'}
      else{
        b.post_game_mode=true
        b.player.debt_rub=0
        if(b.ending==='end_secret_cat_legend')b.goldDrone=true
        if(b.ending==='end_shadow_architect'){
          g.money+=40000000
          b.territory_state.loc_bruges_embankment='fac_player'
        }
      }
      for(const j of v.interlude_missions)if(!seen(b,j.id)&&j.prerequisites.every(k=>seen(b,k)))b.interludes_state[j.id].status='available'
      if(gear[id]){
        const slot=gear[id]
        g.equip(slot)
        add(b.player.inventory,({1:'wpn_pm_trauma',2:'wpn_saiga_12',3:'wpn_ak_custom',6:'wpn_skorpion_smg',7:'wpn_ak_short',8:'wpn_vss_custom',9:'gdg_smoke_grenade'})[slot])
      }
      g.player.hp=Math.min(100,g.player.hp+30)
      if(b.chapter>=3)b.player.armor=Math.max(30,b.player.armor)
      const news=lines(id,b).find(l=>l.scene_slot==='news')
      if(news){b.news??=[];b.news.unshift(news);g.post(news.text)}
    }
    earn(g)
    g.sound.fx('cash')
    const text='«'+(m.title||m.name)+'»'+(cash?' · +'+cash.toLocaleString('ru-RU')+' ₽':'')
    add(b.chapter_recap_log,text)
    const notice=(isSide||interlude)&&this.main?text+' · Снова в сюжете':text
    g.hint(this.done&&!isSide&&!interlude?'Финал «'+this.ending+'» · Город открыт':notice,4300)
  }
}
