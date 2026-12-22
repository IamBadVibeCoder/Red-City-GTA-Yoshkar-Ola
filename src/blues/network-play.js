// Shared state for the phone and the world. The UI can be closed at any time.
// Keep only serializable facts in the save. Throttles and map caches stay local.
import v from './data.json' with {type:'json'}
import {points} from './places.js'
import {weapons,isGun} from '../activities.js'
import {tank} from '../vehicles/fuel.js'
import {repairCar} from '../vehicles/damage.js'

const {gameplay_systems:systems}=v
export const economy=systems.economy_and_businesses
export const robbery=systems.robbery_and_heist_system
export const sites=robbery.robbery_locations_registry
export const jobs=v.side_missions_and_activities
export const districts=v.territory_control_system.zones
export const workshops=v.vehicle_tuning_and_garage_system
const inventory=systems.skill_tree_and_perks
const clocks=new WeakMap()
const add=(array,id)=>{if(!array.includes(id))array.push(id)}
export const seen=(b,id)=>b.missions_state[id]?.status==='completed'||b.interludes_state?.[id]?.status==='completed'
export const has=(b,id)=>b.story_flags.includes(id)
export const perk=(b,id)=>b.player.perks_unlocked.includes(id)
export const owns=(b,id)=>b.player.inventory.includes(id)
export const now=g=>Math.floor(g.day*1440+g.minutes)
export const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n))
export const coins=n=>Math.round(n*100)/100
export const chapter=b=>clamp(b.chapter||1,1,5)
export const km=(a,b)=>a&&b?Math.hypot(a.x-b.x,a.z-b.z):Infinity
export const nextTo=(g,id,r=28)=>!g.room&&km(g.player,points[id])<=r
export const chapterAccess=(g,n)=>g.free||chapter(g.blues)>=n
export const epilogue=b=>b.post_game_mode?b.ending:null
export const catBonus=b=>epilogue(b)==='end_secret_cat_legend'
const family=b=>epilogue(b)==='end_canon_va_bank'
const night=g=>g.minutes>=1320||g.minutes<360
export function risk(g,z){
  const b=g.blues,end=epilogue(b)
  const shift=end==='end_clean_dawn'?-2:family(b)?-1:end==='end_shadow_architect'?(night(g)?2:1):0
  const rep=localRep(b,z.loc_id)
  return clamp(z.risk_level+shift+(rep<=-30?1:rep>=40?-1:0),1,5)
}
export function businessPrice(g,item,upgrade=false){
  const discount=epilogue(g.blues)==='end_clean_dawn'&&!item.income_per_day_kk
  return Math.round((upgrade?item.upgrade_cost:item.cost_rub)*(discount?.75:1))
}

export function networkState(g){
  const b=g.blues
  return b.network??={
    upgraded:[],paidThrough:g.day,crafts:[],finished:[],
    lastEvent:now(g),activeEvent:null,
    patrolDay:-1,partnerDay:{},visited:[],clean:false,met:[]
  }
}

// The 60 authored points, rather than an arbitrary bounding box shared by
// the whole map, determine local economy and alerts. No city bonus out in fields.
export function currentDistrict(g){
  const p=g.room?g.outside:g.player
  let nearest=null,best=1480
  for(const z of v.map_and_zones)for(const item of z.pois){
    const d=km(p,points[item.id])
    if(d<best){best=d;nearest=z.id}
  }
  return nearest
}
export function localRep(b,zone){
  return b.reputation[b.territory_state[zone]]||0
}
export function treatment(rep){
  const index=rep<=-50?0:rep<=-20?1:rep<20?2:rep<50?3:rep<80?4:5
  return {...v.faction_dynamic_reactions.tiers[index],markup:[1.45,1.20,1,.9,.75,.75][index]}
}
export function shopPrice(g,price){
  return Math.round(price*treatment(localRep(g.blues,currentDistrict(g))).markup*(seen(g.blues,'side_save_katya')?.9:1))
}
export function dayRate(g){
  const c=chapter(g.blues),range=economy.kk_exchange_rate_by_chapter[c-1]
  const [min,max]=range.range_rub,span=max-min
  const peak=c===3&&has(g.blues,'koksha_pump_triggered')
  return clamp(Math.round(range.base_rate_rub*(peak?1.42:1)+span*.28*Math.sin(g.day*1.87)),min,max)
}
export function exchange(g,units){
  if(g.life.wanted||g.raid||g.combat||![1,-1,.1,-.1].includes(units))return false
  const p=g.blues.player,rate=dayRate(g)
  const due=units>0?Math.ceil(rate*units):Math.ceil(rate*units*.97)
  if(g.money<due||coins(p.koksha_coin+units)<0)return false
  g.money-=due
  p.koksha_coin=coins(p.koksha_coin+units)
  return true
}
export function income(g,item){
  const b=g.blues,n=networkState(g),r=localRep(b,item.loc)
  const closure=r<=-50
  const factionBonus=r>=80?1.2:r>=40?1.1:1
  const post=epilogue(b)==='end_shadow_architect'&&item.loc==='loc_bruges_embankment'?2:1
  const factor=closure?0:(n.upgraded.includes(item.id)?1.5:1)*factionBonus*post
  const expenses=closure?0:item.income_per_day_kk?4500:item.id==='biz_ruem_repair'?1200:0
  return {cash:Math.round((item.income_per_day||0)*factor)-expenses,kk:coins((item.income_per_day_kk||0)*factor),closure}
}
export function settleBusinesses(g){
  const b=g.blues,n=networkState(g)
  const days=g.day-n.paidThrough
  if(days<1||!Number.isInteger(days))return
  n.paidThrough=g.day
  let cash=0,kk=0
  for(const item of economy.businesses){
    if(!b.player.owned_businesses.includes(item.id))continue
    const sum=income(g,item)
    cash+=sum.cash*days;kk+=sum.kk*days
  }
  g.bank=Math.max(0,g.bank+cash)
  b.player.koksha_coin=coins(b.player.koksha_coin+kk)
  n.statement={cash,kk:coins(kk),days}
}
export function business(g,id,upgrade=false){
  const item=economy.businesses.find(e=>e.id===id)
  const b=g.blues,n=networkState(g)
  if(!item||g.life.wanted||g.combat||n.upgraded.includes(id)||income(g,item).closure||item.id==='biz_bruges_coffee_share'&&!chapterAccess(g,4))return false
  const owned=b.player.owned_businesses
  if(owned.includes(id)!==upgrade)return false
  const price=businessPrice(g,item,upgrade)
  if(price>g.money)return false
  settleBusinesses(g)
  g.money-=price
  add(upgrade?n.upgraded:owned,id)
  return true
}

export function vehicleTuning(g){
  const b=g.blues
  const id=g.currentCar||'cab'
  return b.vehicles_tuning[id]??={tires:'tire_summer',upgrades:[]}
}
export function applyTuning(g){
  const c=g.car,b=g.blues
  if(!c||!b)return
  const {tires,upgrades:u}=vehicleTuning(g)
  c.tunedPower=u.includes('tun_engine_2')?2:u.includes('tun_engine_1')?1:0
  c.tunedSuspension=u.includes('tun_offroad_lift')
  c.gripLevel=tires==='tire_studded'?2:tires==='tire_friction'?1:0
  c.blackIce=chapter(b)===5
  c.wetSkill=perk(b,'pk_drv_1')
  c.reinforced=perk(b,'pk_drv_4')
}
export function tune(g,id){
  const item=[...workshops.tire_sets,...workshops.upgrades].find(t=>t.id===id)
  if(!item||!g.car||g.car.hp<=0||Math.abs(g.car.speed||0)>.5||g.life.wanted||g.enemies?.length)return false
  const kit=vehicleTuning(g)
  if(id===kit.tires||kit.upgrades.includes(id)||item.cost_rub>g.money)return false
  if(id==='tun_engine_1'&&kit.upgrades.includes('tun_engine_2'))return false
  if(id==='tun_engine_2'&&!kit.upgrades.includes('tun_engine_1'))return false
  g.money-=item.cost_rub
  if(id.startsWith('tire_'))kit.tires=id
  else{
    kit.upgrades.push(id)
    if(id==='tun_armor_glass')g.car.armor=(g.car.armor||0)+150
    if(id==='tun_stealth_wrap')g.car.color=0x343338
  }
  applyTuning(g)
  return true
}
export function repairCost(g){
  const b=g.blues,n=networkState(g)
  if((n.upgraded.includes('biz_ruem_repair')||perk(b,'pk_neg_4'))&&nextTo(g,'poi_ruem_garage'))return 0
  return shopPrice(g,Math.ceil((1600+Math.max(0,100-g.car.hp)*85)*(perk(b,'pk_drv_2')?.7:1)))
}
export function repair(g){
  const c=g.car,price=c?repairCost(g):0
  if(g.life.wanted||g.combat||g.money<price||!c||Math.abs(c.speed||0)>.5||c.fire||c.hp<=0)return false
  if(c.hp>=100&&!c.tankDamage&&!c.lightsOut&&!c.glassOut&&!c.punctures)return false
  g.money-=price
  repairCar(c)
  if(vehicleTuning(g).upgrades.includes('tun_armor_glass'))c.armor=150
  return true
}

export const gunSlot={wpn_wrench:5,wpn_crowbar_pro:5,wpn_pm_trauma:1,wpn_pm_silenced:1,wpn_skorpion_smg:6,
  wpn_saiga_12:2,wpn_toz_custom:2,wpn_ak_short:7,wpn_ak_custom:3,wpn_vss_custom:8}
export function itemPrice(g,item){
  const ammo=seen(g.blues,'side_forest_range')&&[2,3].includes(gunSlot[item.id])
  return shopPrice(g,item.price_rub*(ammo?.78:1))
}
export function shop(g,id){
  const b=g.blues,entry=v.weapons_and_gadgets.find(e=>e.id===id)
  if(!entry||!entry.price_rub||!chapterAccess(g,entry.unlock_chapter))return false
  const armor=id==='gdg_armor_plate',medical=id==='gdg_medkit_field'
  if((armor&&b.player.armor>=60)||(!armor&&!medical&&owns(b,id)))return false
  const price=itemPrice(g,entry)
  if(g.money<price||g.combat||g.raid||g.life.wanted)return false
  g.money-=price
  if(medical)g.inventory['Аптечка']=(g.inventory['Аптечка']||0)+1
  else if(armor)b.player.armor=60
  else{
    add(b.player.inventory,id)
    const slot=gunSlot[id]
    if(slot){
      const onFoot=!g.player.car&&!g.player.scooter&&!g.player.passenger&&!g.player.boat&&!g.player.swimming&&!g.room
      if(onFoot)g.equip(slot)
      else{
        g.owned[slot]=true
        g.rounds[slot]+=3*weapons[slot].clip
        g.clip[slot]=weapons[slot].clip
      }
    }
  }
  return true
}
export function skillPoints(b){
  const completed=Object.values({...b.missions_state,...b.interludes_state}).filter(q=>q.status==='completed').length
  return Math.max(0,completed+(b.network?.skillBonus||0)-b.player.perks_unlocked.length)
}
export function learn(g,id){
  const b=g.blues
  const tier=Object.values(inventory).find(list=>list.some(i=>i.id===id))
  if(!tier||!skillPoints(b)||perk(b,id))return false
  const index=tier.findIndex(e=>e.id===id)
  if(index&& !perk(b,tier[index-1].id))return false
  add(b.player.perks_unlocked,id)
  applyTuning(g)
  return true
}

export const craftPrices={cr_jammer:[18000,.2],cr_fpv_thermal:[28000,.8],cr_armor_vest:[21000,0],cr_smoke_pack:[10000,0],cr_spike_strip:[12000,0]}
export function craftCost(g,id){
  if(!Object.hasOwn(craftPrices,id))return null
  const [cash,kk]=craftPrices[id]
  const n=networkState(g)
  const factor=(n.upgraded.includes('biz_ruem_repair')?.6:1)*(n.spareParts?.5:1)
  return [Math.round(cash*factor),kk]
}
export function craft(g,id){
  const b=g.blues,n=networkState(g),price=craftCost(g,id)
  if(!price||!nextTo(g,'poi_ruem_garage')||g.life.wanted||g.money<price[0]||b.player.koksha_coin<price[1])return false
  const model={cr_jammer:'gdg_jammer_box',cr_fpv_thermal:'gdg_fpv_thermal'}[id]
  if(model&&owns(b,model)||id==='cr_armor_vest'&&b.player.armor>=60)return false
  g.money-=price[0];b.player.koksha_coin=coins(b.player.koksha_coin-price[1])
  n.spareParts=false
  add(n.crafts,id)
  if(model)add(b.player.inventory,model)
  if(id==='cr_armor_vest')b.player.armor=60
  if(id==='cr_smoke_pack'||id==='cr_spike_strip')b.consumables[id]=(b.consumables[id]||0)+(id==='cr_smoke_pack'?3:1)
  return true
}

// An address is pinned for the duration of a job. Another district's timer
// expiring mid-chase can't move the objective or change which counter is paid.
export const remaining=(g,site)=>Math.max(0,(g.blues.robbery_cooldowns[site.id]||0)-now(g))
export function raidSite(g,id){
  const job=jobs.find(j=>j.id===id)
  if(!job?.robbery_target_ids||!g.blues)return null
  const n=networkState(g),options=sites.filter(s=>job.robbery_target_ids.includes(s.id))
  const pinned=options.find(s=>s.id===n.raidTarget)
  if(pinned&&(id===g.campaign?.questId||!remaining(g,pinned)))return pinned
  return options.find(s=>!n.finished.includes(s.id)&&!remaining(g,s))||
    options.find(s=>!remaining(g,s))||options[0]
}
export function lockReason(g,j,site=raidSite(g,j.id)){
  const b=g.blues
  if(j.id.startsWith('m_int_')){
    if(g.free)return 'Только в истории'
    if(seen(b,j.id))return 'Выполнено'
    if(j.prerequisites.some(id=>!seen(b,id)))return 'Продолжайте историю'
  }
  if(j.id==='side_collectibles_cats'&&g.free)return 'Только в истории'
  if(j.prerequisites_missions?.some(id=>!seen(b,id))&&!g.free&&!family(b))return 'После третьей главы'
  const done=seen(b,j.id)&&!(family(b)&&site&&!b.network?.encores?.includes(site.id))
  if(done&&['unique_side_quest','collectible_hunt','grand_heist'].includes(j.type))return 'Выполнено'
  if(done&&j.type==='unique_heist'&&(!site||networkState(g).finished.includes(site.id)))return 'Выполнено'
  const minutes=site&&remaining(g,site)
  if(minutes)return 'Через '+Math.ceil(minutes/60)+' ч'
  return ''
}
const blocked={char_dymar:'betrayed_dymar',char_mayor_strizh:'betrayed_strizhov',char_nina_pvz:'betrayed_nina'}
const engineer={role:'engineer',options:[{char_id:'char_brother',cut_pct:0}]}
export const crewRoles=b=>family(b)?[...robbery.crew_selection_system,engineer]:robbery.crew_selection_system
export const phoneable=(b,c)=>c.char_id==='char_brother'?family(b):c.phoneable
export function available(b,id){
  if(id==='char_brother')return family(b)
  if(id==='char_dymar'&&epilogue(b)==='end_shadow_architect')return false
  return (b.npc_trust[id]||0)>=15&&!b.betrayals_committed.includes(blocked[id])&&!has(b,blocked[id])
}
export function crewFor(b,j){
  return crewRoles(b).filter(r=>j.crew_slots?.includes(r.role)||r===engineer&&j.robbery_target_ids)
    .flatMap(r=>r.options.filter(o=>b.active_crew.includes(o.char_id)&&available(b,o.char_id)))
}
export function recruit(g,id){
  const b=g.blues,role=crewRoles(g.blues).find(r=>r.options.some(e=>e.char_id===id))
  if(g.campaign?.questId||!role||!available(b,id))return false
  const remove=b.active_crew.includes(id)
  b.active_crew=b.active_crew.filter(c=>!role.options.some(e=>e.char_id===c))
  if(!remove)b.active_crew.push(id)
  return true
}
function noteRaid(g,s,amount,clean){
  const b=g.blues,n=networkState(g),stats=b.robbery_stats
  const key=s.category==='bank_branch'?'banks_robbed':s.category==='cash_in_transit'?'cit_vans_hit':
    s.category==='atm_skimming_and_rip'?'atms_cracked':'stores_robbed'
  stats[key]++
  stats.total_loot_rub+=amount
  if(clean){
    stats.clean_no_kill_robberies++
    if(s.category==='convenience_store')n.clean=true
  }
  if(!s.id)return
  add(n.finished,s.id)
  if(family(b))add(n.encores??=[],s.id)
  const map=robbery.shared_mechanics.robbery_cooldown_hours
  const hours=map[s.category]||map[{pvz_and_electronics:'electronics_and_pvz',atm_skimming_and_rip:'atm'}[s.category]]||24
  b.robbery_cooldowns[s.id]=now(g)+60*hours
}
// The base game's staffed tills keep their original price table and wanted
// response. Nearby contract venues also count for the city's robbery register.
export function networkRaid(g){
  if(!g.blues||!(g.raid?.amount>0)||raidSite(g,g.campaign?.questId))return 0
  const type=g.room?.shop?.category||g.tenant?.type
  const category=({grocery:'convenience_store',drinks:'convenience_store',pharmacy:'gas_station_and_pharmacy',
    electronics:'pvz_and_electronics',parcel:'pvz_and_electronics',pawn:'pawnshop_and_jewelry',
    pawnbroker:'pawnshop_and_jewelry',jewelry:'pawnshop_and_jewelry',bank:'bank_branch'})[type]
  const zone=currentDistrict(g)
  const s=sites.find(s=>s.loc_id===zone&&s.category===category&&s.tier<=2&&!remaining(g,s))
  const clean=!g.raid.fired&&!g.raid.guards?.some(h=>h.hp<=0)
  const bonus=clean&&s?Math.round(g.raid.amount*s.stealth_bonus_pct/100):0
  noteRaid(g,s||{category},g.raid.amount+bonus,clean)
  return bonus
}
function supply(g){
  for(let i=1;i<weapons.length;i++)if(g.owned[i]&&isGun(i))g.rounds[i]+=weapons[i].clip
}
const rand=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1))
const basicPay={side_fpv_roof_race:18000,side_river_smuggle:30000,side_save_katya:40000,side_olga_audit:35000,
  side_doc_urgent:28000,side_timur_shortcuts:16000,side_debt_collector:20000}
export function clearJob(n){
  if(n){n.job=null;n.raidTarget=null;n.loud=false}
}
export function beginJob(g,id){
  const b=g.blues,n=networkState(g),site=raidSite(g,id)
  n.job=id
  n.raidTarget=site?.id
  n.shotsAt=b.shots||0
  n.topHeat=0
  n.fineAt=JSON.stringify(g.fines?.[0]||null)
  n.carAt=g.player.car?.hp??g.car?.hp??100
  n.beganAt=now(g)
}
export function payout(g,id){
  const b=g.blues,j=jobs.find(t=>t.id===id)
  if(!j||!b)return {cash:0}
  const n=networkState(g),site=raidSite(g,id),results=b.missions_state[id]
  const count=results?.count||0
  const out={cash:j.prize_rub||basicPay[id]||0,trust:{[j.giver_id]:count?2:8}}
  const undamaged=(g.player.car?.hp??g.car?.hp??100)>=(n.carAt??100)
  if(id==='side_pvz_express'){
    const level=Math.min(count,2)
    out.cash=j.tiers[level].payout_rub
    if(b.player.owned_businesses.includes('biz_pvz_ruem'))out.cash=Math.round(out.cash*1.15)
    if(undamaged&&level===2)n.perfectParcels=(n.perfectParcels||0)+1
  }
  if(id==='side_mining_raid')out.cash=rand(15,45)*1000
  if(id==='side_fpv_drop'){
    out.cash=rand(20,38)*1000
    if(perk(b,'pk_tec_4'))out.cash*=2
    if(g.rain>.3||chapter(b)===5)n.badWeather=true
  }
  if(id==='side_chop_orders')out.cash=undamaged?75000:22000
  if(id==='side_karaoke_bar'){
    const guest=Object.keys(b.npc_trust).filter(i=>i!=='char_brother'&&available(b,i))
    if(guest.length)out.trust[guest[rand(0,guest.length-1)]]=10
    n.lastEvent=now(g)-60
  }
  if(id==='side_forest_range')supply(g)
  if(id==='side_taxi_night_shift'){
    out.cash=rand(9,22)*1000
    n.taxiStreak=n.fineAt===JSON.stringify(g.fines?.[0]||null)?(n.taxiStreak||0)+1:0
    n.lastEvent=now(g)-60
  }
  if(j.giver_id==='char_lesnik')out.rep={fac_forest_brotherhood:12}
  if(id.startsWith('side_race_')&&chapter(b)===5&&undamaged)n.iceVictory=true
  if(site){
    const members=crewFor(b,j),cuts=members.reduce((sum,c)=>sum+c.cut_pct,0)
    const clean=(b.shots||0)===(n.shotsAt||0)&&!n.loud
    const [min,max]=site.payout_rub
    const gear=(j.recommended_gear?.filter(i=>owns(b,i)||i==='gdg_armor_plate'&&b.player.armor>0).length||0)+
      (vehicleTuning(g).upgrades.includes('tun_hidden_trunk')?1:0)
    const share=Math.min(.85,.17*members.length+.055*gear+(n.scanned===site.id?.16:0))
    let price=rand(Math.floor(min+share*(max-min)),max)
    if(members.some(c=>c.char_id==='char_igor_plem')&&Math.random()<.30)price*=.78
    const rates=robbery.shared_mechanics.fence_channels
    const fence=site.category==='pvz_and_electronics'?(b.reputation.fac_pvz_syndicate>=15?rates[1].rate:rates[0].rate):
      id==='side_rob_jewelry_bruges'?rates[0].rate:1
    out.cash=Math.round(price*(clean?1.2:1)*fence*(1-cuts/100))
    if(j.flags_set)out.flags=[...j.flags_set]
    if(id==='side_rob_pharmacy_gas')out.trust.char_doc_lebedev=15
    if(id==='side_rob_jewelry_bruges')out.rep={fac_bruges_stroy:-20}
    if(id==='side_rob_bank_branch'&&n.topHeat>=4)n.bankEscape=true
    if(id==='side_heist_bruges_bank_finale'){
      out.koksha_coin=rand(4,8)
      out.flags=['heist_bruges_complete',clean?'heist_ghost':'heist_storm']
    }
    if(id==='side_rob_poker_club')out.koksha_coin=rand(8,20)/10
    if(id==='side_rob_gpu_warehouse')out.koksha_coin=rand(2,4)
    if(id==='side_rob_pvz_returns'&&!clean)out.betrayals=['betrayed_nina']
    noteRaid(g,site,out.cash,clean)
    n.scanned=null
    n.lastHaul={name:site.name,cash:out.cash,cuts,clean}
  }
  clearJob(n)
  return out
}

// Encounters are offered only in their district, expire if declined or left
// behind, and never force a choice dialog over a pursuit or a story beat.
const incidents=[
  [{cash:3000,pvz:10},{cash:12000,pvz:-10}],
  [{miners:15},{cash:9000}],
  [{fuel:true,neutral:5},{}],
  [{}, {kk:.5}],
  [{char_mayor_strizh:5},{heat:1}],
  [{cash:-7000,pvz:20},{pvz:10,heat:1}],
  [{cash:15000},{boards:true}],
  [{forest:20},{police:5}],
  [{heat:3,cash:45000},{cash:3500}],
  [{race:true},{}],
  [{luck:true},{}],
  [{locker:true},{}],
  [{cash:25000},{neutral:10,char_mayor_strizh:5}],
  [{cash:15000,char_zhora_dj:10},{}],
  [{exchange:-.1},{exchange:.1}],
  [{cash:15000},{}],
  [{},{miners:5}],
  [{cash:-5000,ammo:true},{char_lesnik:5}],
  [{char_katya_stream:10},{cash:-6000,point:true}],
  [{risk:.4,cash:30000},{}],
  [{medical:true,neutral:10},{cash:18000,heat:1}],
  [{cash:42000,heat:2},{char_rustam_truck:15}],
  [{cash:35000},{char_katya_stream:15}],
  [{char_doc_lebedev:20},{cash:22000,heat:2}],
  [{char_kostya_drift:15},{cash:28000,heat:1}],
  [{heal:100},{kk:.5,fpv:true}],
  [{fpv:true,bet:true},{miners:10}],
  [{char_olga_energy:15},{thermal:true}],
  [{cash:25000},{risk:.35,kk:1}],
  [{char_katya_stream:15,police:5},{heat:1,char_katya_stream:20}]
]
const factions={miners:'fac_cyber_bunker',pvz:'fac_pvz_syndicate',police:'fac_umvd_special',forest:'fac_forest_brotherhood',neutral:'fac_neutral'}
export const activeEvent=g=>v.random_events.find(t=>t.id===networkState(g).activeEvent)
export const drone=b=>b.player.inventory.some(k=>k.startsWith('gdg_fpv_'))
function alert(g,stars){
  if(g.life.wanted>=stars)return
  g.life.report('mission',g.player,stars,true)
}
function lucky(g){
  const b=g.blues,n=networkState(g)
  b.player.cat_luck_buff_hours=perk(b,'pk_neg_2')?48:24
  n.luckyUntil=now(g)+60*b.player.cat_luck_buff_hours
}
export function eventChoice(g,index){
  const n=networkState(g),b=g.blues,entry=activeEvent(g)
  const e=entry&&incidents[Number(entry.id.slice(3))-1]?.[index]
  if(!e||currentDistrict(g)!==entry.loc||g.room||g.life.wanted||g.raid||g.combat||g.player.passenger)return false
  if(e.fpv&&!drone(b)||e.fuel&&!g.car||e.bet&&b.player.koksha_coin<.3||e.cash<0&&g.money<-e.cash)return false
  if(e.exchange&&!exchange(g,e.exchange))return false
  if(e.race&&(!g.startQuest||g.campaign?.questId||!g.startQuest('side_race_north_arc')))return false
  if(e.cash)g.money+=e.cash
  if(e.kk)b.player.koksha_coin=coins(b.player.koksha_coin+e.kk)
  if(e.heat)alert(g,e.heat)
  if(e.risk&&Math.random()<e.risk*risk(g,districts.find(z=>z.loc_id===entry.loc))/3)alert(g,2)
  if(e.ammo)supply(g)
  if(e.fuel)g.car.litres=tank(g.car)
  if(e.luck)lucky(g)
  if(e.medical)g.inventory['Аптечка']=(g.inventory['Аптечка']||0)+1
  if(e.heal)g.player.hp=e.heal
  if(e.point)n.skillBonus=(n.skillBonus||0)+1
  if(e.boards)n.spareParts=true
  if(e.locker){if(Math.random()<.5)n.spareParts=true;else alert(g,1)}
  if(e.thermal)add(b.player.inventory,'gdg_fpv_thermal')
  if(e.bet)b.player.koksha_coin=coins(b.player.koksha_coin+(Math.random()<(perk(b,'pk_tec_3')?.82:.55)+(catBonus(b)?.1:0)?.7:-.3))
  for(const [key,amt] of Object.entries(e)){
    if(key.startsWith('char_'))b.npc_trust[key]=clamp((b.npc_trust[key]||0)+amt,0,100)
    const fac=factions[key]
    if(fac)b.reputation[fac]=clamp((b.reputation[fac]||0)+amt,-100,100)
  }
  add(n.met,entry.id)
  n.activeEvent=null;n.lastEvent=now(g)
  return true
}

export function messageThreads(b){
  const n=b.network||{}
  const conditional={
    m_3_01_betray:'betrayed_sveta',m_5_01_hoard:'hoarded_final_cash',m_5_03_deal:'markel_deal_accepted_final',
    kk_pump_event:'koksha_pump_triggered',kk_dump_event:'koksha_dump_triggered',
    ending_va_bank_epilogue:'end_canon_va_bank',ending_clean_dawn_epilogue:'end_clean_dawn',ending_escape_epilogue:'end_secret_koksha_escape'
  }
  return v.smartphone_os_kokshaga.scripted_message_threads.filter(({trigger:t})=>{
    if(has(b,t)||b.betrayals_committed.includes(t))return true
    if(t.endsWith('_done'))return seen(b,t.slice(0,-5))
    if(t.endsWith('_start')){
      const key=t.slice(0,-6)
      return seen(b,key)||['active','available','in_progress'].includes(b.missions_state[key]?.status)
    }
    if(t.endsWith('_unlock')){
      const key=t.slice(0,-7)
      return seen(b,key)||['active','available','in_progress'].includes(b.interludes_state?.[key]?.status)
    }
    if(t.endsWith('_tip'))return n.finished?.includes(t.slice(0,-4))||chapter(b)>=3
    if(t==='weather_black_ice'||t==='ch5_start_brother')return chapter(b)===5
    return !!conditional[t]&&(has(b,conditional[t])||b.ending===conditional[t])
  })
}
export function earn(g){
  const b=g.blues,n=networkState(g),p=b.player,r=b.robbery_stats
  const won=id=>seen(b,'side_'+id)
  const flags=[
    seen(b,'m_1_01'),n.perfectParcels>=5,n.fly||won('fpv_drop'),n.pet,n.wash,
    jobs.filter(j=>j.id.startsWith('side_race_')).every(j=>seen(b,j.id)),has(b,'kept_brother_car'),
    has(b,'olga_turned_ally')||won('olga_audit'),b.reputation.fac_forest_brotherhood>=60,
    has(b,'master_disk_clean')&&n.cleanServer,p.koksha_coin>=20,g.money>=1e6,
    p.collectibles_found.length>=12,n.badWeather,has(b,'peaceful_pvz_blockade'),has(b,'has_markel_audio'),
    n.corridor,n.boat4,n.crafts.length>=5,n.highEscape,
    has(b,'kostya_ally')&&chapter(b)>=4,p.owned_businesses.length>=4,won('doc_urgent'),won('save_katya'),
    ...v.endings.slice(0,4).map(t=>t.id===b.ending),b.radio_visited.length>=6,
    b.ending&&Object.values(b.reputation).filter(r=>r>=60).length>=4,
    n.clean,r.atms_cracked>0,won('rob_jewelry_bruges'),r.cit_vans_hit>0,n.bankEscape,won('heist_bruges_bank_finale'),
    seen(b,'m_int_05')&&['end_canon_va_bank','end_clean_dawn'].includes(b.ending),!!b.betrayals_committed.length,
    n.boat3,v.interlude_missions.every(m=>seen(b,m.id)),n.iceVictory,n.finished.length>=15,n.taxiStreak>=5,
    b.ending&&b.difficulty==='hardcore'
  ]
  flags.forEach((value,i)=>{if(value)add(b.achievements_unlocked,v.achievements[i].id)})
}

export function callContact(g,id){
  const b=g.blues,n=networkState(g),c=v.npc_schedules_and_contact_book.find(c=>c.char_id===id)
  if(!c||!phoneable(b,c)||!available(b,id)||n.partnerDay[id]===g.day||g.life.wanted||g.combat)return false
  n.partnerDay[id]=g.day
  b.npc_trust[id]=Math.min(100,b.npc_trust[id]+(b.player.cat_luck_buff_hours?5:3))
  n.lastEvent=now(g)-60
  if(b.npc_trust[id]>=70){
    if(id==='char_doc_lebedev')g.inventory['Аптечка']=(g.inventory['Аптечка']||0)+1
    if(id==='char_pasha_drone')b.consumables.svc_fpv_battery_pack=(b.consumables.svc_fpv_battery_pack||0)+1
    if(id==='char_sanya_chop')n.spareParts=true
  }
  return true
}
export function pet(g){
  if(!nextTo(g,'poi_chav_cat',12))return false
  lucky(g);networkState(g).pet=true
  return true
}
export function washPrice(g){
  return g.blues.player.owned_businesses.includes('biz_ber_wash')||vehicleTuning(g).upgrades.includes('tun_stealth_wrap')?0:15000
}
export function wash(g){
  const price=washPrice(g)
  if(!g.player.car||!nextTo(g,'poi_ber_wash')||g.combat||g.life.wanted<1||g.life.wanted>3||g.life.seen||g.money<price)return false
  g.money-=price
  if(g.life.wanted>=3)networkState(g).wash=true
  g.life.dismiss()
  return true
}
export function clinic(g){
  if(!nextTo(g,'poi_somb_clinic')||g.player.hp>=100||g.life.wanted||g.combat)return false
  const price=seen(g.blues,'side_doc_urgent')?0:shopPrice(g,1800)
  if(g.money<price)return false
  g.money-=price;g.player.hp=100
  return true
}
export function radius(g){
  const b=g.blues,zone=districts.find(z=>z.loc_id===currentDistrict(g))
  const jam=(zone?.rf_jamming||0)*(perk(b,'pk_tec_3')?.55:1)
  const relay=owns(b,'gdg_fpv_relay')||seen(b,'m_3_03')
  const rack=g.player.car===g.car&&g.car&&vehicleTuning(g).upgrades.includes('tun_fpv_rack')
  return Math.round(1150*(rack?1.2:1)*(1-jam)*(perk(b,'pk_tec_2')?1.3:1)*(relay?2:1))
}
export function scan(g,site){
  const b=g.blues,n=networkState(g)
  const poi=v.map_and_zones.find(z=>z.id===site?.loc_id)?.pois[0]
  if(!poi||!drone(b)||!b.consumables.svc_fpv_battery_pack||g.room||g.life.wanted||km(g.player,points[poi.id])>radius(g))return false
  b.consumables.svc_fpv_battery_pack--
  n.fly=true;n.scanned=site.id
  return true
}
export function charge(g){
  const c=g.blues.consumables
  const price=perk(g.blues,'pk_tec_1')?1500:2000
  if(c.svc_fpv_battery_pack>=10||g.money<price||g.life.wanted)return false
  g.money-=price;c.svc_fpv_battery_pack=(c.svc_fpv_battery_pack||0)+1
  return true
}
export function tickNetwork(g,dt){
  const b=g.blues
  if(!b||!(dt>0))return
  const n=networkState(g)
  const q=g.campaign?.questId,heat=g.life.wanted
  if(b.plans?.m_4_05===0)n.cleanServer=true
  if(q!==n.job&&q)beginJob(g,q)
  if(!q&&n.job)clearJob(n)
  if(heat>n.topHeat)n.topHeat=heat
  // Only modify the existing pursuit timer while the player is out of sight.
  // Sightings continue to reset the timer through the regular police logic.
  if(heat&&g.life.search>0&&!g.life.seen&&Number.isFinite(g.life.lastContact)){
    const car=g.player.car===g.car&&g.car
    const wrap=car&&vehicleTuning(g).upgrades.includes('tun_stealth_wrap')
    const rain=perk(b,'pk_str_4')&&g.rain>.7
    const hidden=car&&perk(b,'pk_drv_2')
    const ally=n.raidTarget&&b.active_crew.some(id=>id.startsWith('char_kostya')||id==='char_borya_boat'&&g.player.boat)
    g.life.lastContact-=dt*((wrap?.15:0)+(rain?.3:0)+(hidden?.12:0)+(ally?.25:0))
  }
  if(heat){
    n.peak=Math.max(n.peak||0,heat)
    if(g.player.boat)n.water=Math.max(n.water||0,heat)
  }else if(n.peak){
    if(g.player.hp>0){
      if(n.peak>=5)n.highEscape=true
      if(g.player.boat&&n.water>=3)n.boat3=true
      if(g.player.boat&&n.water>=4)n.boat4=true
    }
    n.water=n.peak=0
  }
  const elapsed=(clocks.get(g)||0)-dt
  clocks.set(g,elapsed>0?elapsed:1)
  if(elapsed>0)return
  applyTuning(g)
  syncGear(g)
  settleBusinesses(g)
  b.kk_rate_rub=dayRate(g)
  const zone=currentDistrict(g),time=now(g)
  if(zone)add(n.visited,zone)
  if(g.player.car&&!heat&&!g.menu&&!g.dialogue&&perk(b,'pk_drv_3')&&time>=(n.nextWarning||0)){
    const police=g.life.cars?.find(c=>c.police&&c.hp>0&&km(g.player,c)<150)
    if(police){
      n.nextWarning=time+35
      g.hint?.('Шум-Радар · рядом патруль',1800)
    }
  }
  if(catBonus(b))b.player.cat_luck_buff_hours=48
  else if(n.luckyUntil)b.player.cat_luck_buff_hours=Math.max(0,Math.ceil((n.luckyUntil-time)/60))
  if(epilogue(b))afterStory(g,b,n,heat)
  if(n.activeEvent&&(time>=n.expires||activeEvent(g)?.loc!==zone))n.activeEvent=null
  if(!g.dialogue&&!g.cinema&&!g.room&&!g.raid&&!g.combat&&!g.menu&&!g.chase&&!g.remaining&&!heat&&!q&&!g.player.passenger){
    if(zone&&!n.activeEvent&&time-n.lastEvent>=45){
      const pool=v.random_events.filter(e=>e.loc===zone&&!n.met.includes(e.id))
      if(pool.length){
        const e=pool[rand(0,pool.length-1)]
        n.activeEvent=e.id;n.expires=time+60;n.lastEvent=time
        g.hint?.('Кокшафон · '+e.title,3500)
      }
    }
  }
  earn(g)
}
export function greenLight(g){
  const n=networkState(g),b=g.blues
  if(!has(b,'strizhov_alliance')||has(b,'betrayed_strizhov')||!g.life.wanted||g.combat||g.raid||g.life.yielding||n.patrolDay===g.day)return false
  n.corridor=true
  n.patrolDay=g.day
  g.life.dismiss()
  return true
}
export function transfer(g,sum){
  if(!Number.isSafeInteger(sum)||sum===0||g.life.wanted||g.raid||g.combat)return false
  if(sum>g.money||-sum>g.bank)return false
  g.bank+=sum;g.money-=sum
  return true
}

// Rewards and equipment found on the street share the same slots. A new
// story unlock can fill an empty holster once, without forcing a weapon swap.
const defaults=['','wpn_pm_trauma','wpn_saiga_12','wpn_ak_custom','','wpn_wrench','wpn_skorpion_smg','wpn_ak_short','wpn_vss_custom']
export function syncGear(g){
  const b=g.blues
  if(!g.owned||!g.clip||!g.rounds)return
  const slots=new Set(b.player.inventory.map(id=>gunSlot[id]))
  for(const slot of slots){
    if(!slot||g.owned[slot])continue
    g.owned[slot]=true
    g.clip[slot]=weapons[slot].clip
    g.rounds[slot]=3*weapons[slot].clip
  }
  for(let i=1;i<defaults.length;i++)if(g.owned[i]&&defaults[i]&&!slots.has(i))add(b.player.inventory,defaults[i])
}

export function challengeDifficulty(g,goal){
  const b=g.blues,task=goal.task
  if(!b||!['pulse','match','stealth'].includes(task))return goal.difficulty
  const n=networkState(g),j=jobs.find(j=>j.id===g.campaign?.questId)
  const members=j?crewFor(b,j).map(m=>m.char_id):[]
  const item=(...ids)=>ids.some(id=>owns(b,id))
  let easier=0
  if(task==='stealth'){
    if(perk(b,'pk_str_1')||perk(b,'pk_str_2')&&item('gdg_fake_uniform'))easier++
    if(item('gdg_smoke_grenade','wpn_taser','gdg_jammer_box')||members.includes('char_bashnya'))easier++
  }else if(task==='match'){
    if(item('gdg_rf_scanner','gdg_atm_skimmer','gdg_emp_tag','gdg_emp_puck')||members.includes('char_dymar'))easier++
  }else if(item('gdg_thermal_drill','gdg_bolt_cutter','wpn_crowbar_pro')||members.includes('char_sanya_chop'))easier++
  if(j&&n.raidTarget&&n.scanned===n.raidTarget||members.includes('char_brother'))easier++
  return Math.max(2,(goal.difficulty||3)-Math.min(2,easier))
}
export function countermeasure(g,id){
  const b=g.blues
  if(!b.consumables[id]||!g.life.wanted||g.room||g.player.passenger||g.life.yielding||g.life.arrest>=1)return false
  if(id==='cr_smoke_pack'){
    if(!(g.life.search>0)||g.life.seen||!Number.isFinite(g.life.lastContact))return false
    g.life.lastContact-=5
  }else if(id==='cr_spike_strip'){
    if(!g.player.car)return false
    const c=g.life.cars?.filter(c=>c.police&&c.hp>0&&!c.punctures&&km(c,g.player)<35)
      .sort((a,b)=>km(a,g.player)-km(b,g.player))[0]
    if(!c)return false
    c.punctures=3
    c.damageRevision=(c.damageRevision||0)+1
  }else return false
  b.consumables[id]--
  return true
}
function afterStory(g,b,n,heat){
  const ending=epilogue(b)
  // Unlock one new run per completed contract in this ending. Persist the
  // transition marker so a save/reload cannot reset post-game cooldowns.
  if(n.endingApplied!==ending){
    n.endingApplied=ending
    if(family(b)){
      for(const s of sites)if(!n.encores?.includes(s.id))delete b.robbery_cooldowns[s.id]
      b.player.debt_rub=0
    }
    b.active_crew=b.active_crew.filter(id=>available(b,id))
  }
  if(!heat){n.nightPatrol=false;return}
  if(g.room||g.combat||g.raid||g.campaign?.questId||g.life.yielding||g.life.arrest>=1)return
  if(ending==='end_clean_dawn'&&heat<3&&g.life.search>0)g.life.dismiss()
  if(ending==='end_shadow_architect'&&night(g)&&!n.nightPatrol){
    n.nightPatrol=true
    if(heat<5)alert(g,heat+1)
  }
}
