import test from 'node:test'
import assert from 'node:assert/strict'
import * as net from '../src/blues/network-play.js'
import {BluesCampaign} from '../src/blues/campaign.js'
import {driveCar} from '../src/vehicles/handling.js'
import {weapons,restoreArms} from '../src/activities.js'
import {points} from '../src/blues/places.js'
import v from '../src/blues/data.json' with {type:'json'}

function run(free=false){
  const campaign=new BluesCampaign(undefined,free)
  const g={campaign,blues:campaign.state,free,day:0,minutes:1180,
    player:{...points.poi_ruem_garage,hp:75},enemies:[],hint(){},post(){},sound:{fx(){}},
    car:{hp:100,variant:0,x:0,z:0,yaw:0,speed:0,driven:true},inventory:{},fines:[],
    life:{wanted:0,dismiss(){this.wanted=0},report(event,pos,n){this.wanted=n}},
    startQuest(id){return campaign.take(this,id)},cancelQuest(){return campaign.cancel(this)},
    equip(slot){assert.ok(weapons[slot]);this.owned[slot]=true;this.weapon=slot},money:2500000,bank:25000}
  restoreArms(g,{})
  return g
}

test('There is no network side effect in a legacy world',()=>{
  const g={money:50,raid:{amount:4000}}
  net.tickNetwork(g,.04)
  assert.equal(net.networkRaid(g),0)
  assert.deepEqual(g,{money:50,raid:{amount:4000}})
})
test('Each POI belongs to its district. Indoor shops use the exterior position',()=>{
  const g=run()
  for(const z of v.map_and_zones)for(const item of z.pois){
    g.player=points[item.id]
    assert.equal(net.currentDistrict(g),z.id,item.id)
  }
  g.player={x:99999,z:99999}
  assert.equal(net.currentDistrict(g),null)
  g.room={};g.outside=points.poi_somb_clinic
  assert.equal(net.currentDistrict(g),'loc_sombatkhey')
  g.blues.reputation.fac_vyshka=-90
  assert.equal(net.shopPrice(g,1000),1450)
})
test('Transfers, trading, business purchases and accounting are atomic across save and restore',()=>{
  const g=run(),p=g.blues.player
  assert.equal(net.transfer(g,Infinity),false)
  assert.equal(net.transfer(g,5000),true)
  assert.equal(net.transfer(g,-30001),false)
  assert.equal(net.transfer(g,-5000),true)
  assert.equal(g.money,2500000)
  assert.equal(net.exchange(g,-1),false)
  assert.equal(net.exchange(g,1),true)
  assert.equal(net.exchange(g,-1),true)
  assert.equal(p.koksha_coin,.25)
  assert.ok(g.money<2500000)
  assert.equal(net.business(g,'biz_pvz_ruem',true),false)
  assert.equal(net.business(g,'biz_pvz_ruem'),true)
  assert.equal(net.business(g,'biz_pvz_ruem'),false)
  assert.equal(net.business(g,'biz_pvz_ruem',true),true)
  assert.equal(net.business(g,'biz_pvz_ruem',true),false)
  assert.equal(net.business(g,'biz_bruges_coffee_share'),false)
  assert.equal(net.business(g,'biz_somb_sauna'),true)
  g.day+=3
  const prior=g.bank
  net.settleBusinesses(g)
  assert.equal(g.bank,prior+(12800+17250-4500)*3)
  assert.equal(p.koksha_coin,3.55)
  const saved=g.bank
  g.blues=new BluesCampaign(JSON.parse(JSON.stringify(g.campaign.snapshot()))).state
  net.tickNetwork(g,.01)
  assert.equal(g.bank,saved)
  assert.equal(g.blues.player.koksha_coin,3.55)
})
test('No accidental purchase from another chapter or free payout through repeated taps',()=>{
  const g=run(),p=g.blues.player
  assert.equal(net.shop(g,'wpn_ak_custom'),false)
  g.blues.chapter=5;g.money=5e7
  for(const i of v.weapons_and_gadgets.filter(i=>i.price_rub>0)){
    const before=g.money
    assert.ok(net.shop(g,i.id),i.id)
    assert.equal(g.money,before-net.itemPrice(g,i))
    if(i.id!=='gdg_medkit_field')assert.equal(net.shop(g,i.id),false)
    if(net.gunSlot[i.id])assert.ok(g.owned[net.gunSlot[i.id]])
  }
  assert.equal(p.armor,60)
  assert.equal(g.inventory['Аптечка'],1)
  g.life.wanted=2
  assert.equal(net.shop(g,'gdg_medkit_field'),false)
})
test('A sale aboard a vehicle keeps the steering controls and stores the clip',()=>{
  const g=run(true);g.player.car=g.car
  assert.equal(net.shop(g,'wpn_skorpion_smg'),true)
  assert.equal(g.weapon,0)
  assert.equal(g.clip[6],weapons[6].clip)
  assert.equal(g.rounds[6],3*weapons[6].clip)
})
test('Buying an upgrade changes the personal car only, including after reload',()=>{
  const g=run()
  const stock=structuredClone(g.car)
  const race=c=>{for(let i=0;i<180;i++)driveCar(c,{gas:1},1/30,{blocked:()=>false},{cars:[c]});return c.speed}
  assert.equal(net.tune(g,'tun_engine_2'),false)
  assert.equal(net.tune(g,'tun_engine_1'),true)
  assert.equal(net.tune(g,'tun_engine_2'),true)
  assert.equal(net.tune(g,'tun_engine_1'),false)
  assert.equal(net.tune(g,'tire_studded'),true)
  assert.equal(net.tune(g,'tun_armor_glass'),true)
  assert.equal(net.tune(g,'tun_offroad_lift'),true)
  assert.equal(g.car.armor,150)
  assert.ok(race(g.car)>race(stock)+1)
  assert.equal(net.tune(g,'tire_summer'),false)
  g.car={...stock,speed:0,hp:28}
  g.blues.chapter=5
  g.blues=new BluesCampaign(g.campaign.snapshot()).state
  net.tickNetwork(g,.01)
  assert.equal(g.car.gripLevel,2)
  assert.equal(g.car.blackIce,true)
  assert.equal(g.car.tunedPower,2)
  assert.equal(net.repair(g),true)
  assert.equal(g.car.armor,150)
  assert.equal(g.car.hp,100)
  assert.equal(net.repair(g),false)
  g.currentCar='sport'
  net.applyTuning(g)
  assert.equal(g.car.tunedPower,0)
  assert.equal(g.car.gripLevel,0)
})
test('Workstation, skills and scouting enforce progression and locations',()=>{
  const g=run()
  assert.equal(net.learn(g,'pk_drv_1'),false)
  g.blues.missions_state.m_1_01.status='completed'
  assert.equal(net.learn(g,'pk_drv_2'),false)
  assert.ok(net.learn(g,'pk_drv_1'))
  assert.equal(g.car.wetSkill,true)
  assert.equal(net.skillPoints(g.blues),0)
  g.blues.player.koksha_coin=10
  assert.equal(net.scan(g,net.sites[0]),false)
  for(const item of v.gameplay_systems.crafting_and_upgrades)assert.ok(net.craft(g,item.id),item.id)
  assert.equal(net.craft(g,'cr_fpv_thermal'),false)
  assert.equal(net.scan(g,net.sites[1]),false)
  assert.ok(net.scan(g,net.sites[0]))
  assert.equal(net.scan(g,net.sites[0]),false)
  assert.ok(net.charge(g))
  g.player={...points.poi_chav_cat}
  assert.equal(net.craft(g,'cr_spike_strip'),false)
  assert.ok(net.pet(g))
  net.tickNetwork(g,1)
  assert.equal(g.blues.player.cat_luck_buff_hours,24)
  g.day++
  net.tickNetwork(g,1)
  assert.equal(g.blues.player.cat_luck_buff_hours,0)
  for(const id of ['ach_03','ach_04','ach_19'])assert.ok(g.blues.achievements_unlocked.includes(id),id)
})
test('The personal feed stays spoiler-free and respects choice gates and endings',()=>{
  const g=run(),b=g.blues
  const inbox=()=>net.messageThreads(b).map(m=>m.id)
  assert.deepEqual(inbox(),['msg_01'])
  assert.deepEqual(net.messageThreads(run(true).blues),[])
  b.missions_state.m_1_01.status='completed'
  b.missions_state.m_1_02={status:'completed'}
  assert.deepEqual(inbox(),['msg_01','msg_02'])
  b.story_flags.push('hoarded_final_cash')
  assert.ok(inbox().includes('msg_31'))
  b.ending='end_clean_dawn'
  assert.ok(inbox().includes('msg_51'))
  assert.ok(!inbox().includes('msg_50'))
  b.betrayals_committed.push('betrayed_dymar')
  assert.equal(net.callContact(g,'char_dymar'),false)
  assert.ok(inbox().includes('msg_40'))
})
test('Contact cooldowns, crew roles and availability are enforced',()=>{
  const g=run(),b=g.blues
  assert.equal(net.callContact(g,'char_brother'),false)
  assert.equal(net.callContact(g,'char_dymar'),true)
  assert.equal(net.callContact(g,'char_dymar'),false)
  g.day++
  assert.equal(net.callContact(g,'char_dymar'),true)
  assert.ok(net.recruit(g,'char_dymar'))
  assert.ok(net.recruit(g,'char_pasha_drone'))
  assert.deepEqual(b.active_crew,['char_pasha_drone'])
  assert.ok(net.recruit(g,'char_kostya_drift'))
  const j=net.jobs.find(j=>j.type==='grand_heist')
  assert.equal(net.crewFor(b,j).length,2)
  assert.ok(g.startQuest('side_rob_convenience'))
  assert.equal(net.recruit(g,'char_rustam_truck'),false)
})
test('All 15 targets can be selected, survive reload and pay through the campaign controller',()=>{
  const g=run(true)
  for(const site of net.sites){
    const j=net.jobs.find(j=>j.robbery_target_ids?.includes(site.id))
    assert.ok(j,site.id)
    net.networkState(g).raidTarget=site.id
    assert.equal(net.lockReason(g,j,site),'')
    assert.ok(g.campaign.take(g,j.id),site.id)
    assert.equal(g.campaign.side.site.id,site.id)
    const snapshot=JSON.parse(JSON.stringify(g.campaign.snapshot()))
    g.campaign=new BluesCampaign(snapshot,true)
    g.blues=g.campaign.state
    assert.equal(net.raidSite(g,j.id).id,site.id)
    const cash=g.money
    g.campaign.finish(g)
    assert.ok(g.money>cash)
    assert.ok(net.lockReason(g,j,site))
  }
  net.earn(g)
  assert.equal(net.networkState(g).finished.length,15)
  assert.ok(g.blues.achievements_unlocked.includes('ach_42'))
  const j=net.jobs.find(j=>j.id==='side_rob_convenience')
  assert.ok(net.lockReason(g,j))
  g.day++
  assert.equal(net.lockReason(g,j),'')
  assert.equal(g.blues.robbery_stats.banks_robbed,2)
})
test('Real store tills are counted once. A noisy robbery does not receive a stealth bonus',()=>{
  const g=run()
  g.room={shop:{category:'grocery'}}
  g.outside=points.poi_ruem_pvz
  g.raid={amount:5000,fired:false}
  assert.equal(net.networkRaid(g),1000)
  g.raid.fired=true
  assert.equal(net.networkRaid(g),0)
  assert.equal(g.blues.robbery_stats.total_loot_rub,11000)
  assert.equal(g.blues.robbery_stats.clean_no_kill_robberies,1)
  g.room=null;g.raid=null
  assert.ok(g.startQuest('side_rob_convenience'))
  assert.equal(g.campaign.side.site.id,'rob_loc_02')
  g.raid={amount:1400,fired:false}
  assert.equal(net.networkRaid(g),0)
  assert.equal(g.blues.robbery_stats.total_loot_rub,11000)
})
test('All contract payments return finite values, and mission noise can change the outcome',()=>{
  for(const j of net.jobs){
    const g=run()
    net.beginJob(g,j.id)
    g.blues.shots=1
    const reward=net.payout(g,j.id)
    assert.ok(Number.isSafeInteger(reward.cash)&&reward.cash>=0,j.id)
    if(j.id==='side_rob_pvz_returns')assert.deepEqual(reward.betrayals,['betrayed_nina'])
    if(j.robbery_target_ids)assert.equal(g.blues.robbery_stats.clean_no_kill_robberies,0)
  }
})
test('Both branches of all 30 districts encounters are playable without duplicate rewards',()=>{
  for(const e of v.random_events)for(const branch of [0,1]){
    const g=run(true),b=g.blues,n=net.networkState(g)
    const loc=Object.values(points).find(p=>p.zone===e.loc)
    assert.ok(loc,e.loc)
    Object.assign(g.player,loc)
    b.player.inventory.push('gdg_fpv_scout')
    b.player.koksha_coin=3
    n.activeEvent=e.id
    assert.equal(net.eventChoice(g,branch),true,e.id+' '+branch)
    assert.equal(net.eventChoice(g,branch),false)
    assert.ok(Number.isFinite(g.money)&&Number.isFinite(b.player.koksha_coin))
  }
})
test('No forced event while pursued, no stale event after leaving its neighbourhood',()=>{
  const g=run(),n=net.networkState(g)
  g.minutes+=55;g.life.wanted=5
  net.tickNetwork(g,1)
  assert.equal(n.activeEvent,null)
  g.life.wanted=0
  net.tickNetwork(g,1)
  assert.ok(n.activeEvent)
  assert.ok(g.blues.achievements_unlocked.includes('ach_20'))
  g.player={...points.poi_rem_chop,hp:70}
  net.tickNetwork(g,1)
  assert.equal(n.activeEvent,null)
})
test('Ending effects, business prices and new companions only activate after the credits',()=>{
  const g=run(),b=g.blues
  const legal=net.economy.businesses.find(e=>e.id==='biz_pvz_ruem')
  const tech=net.economy.businesses.find(e=>e.income_per_day_kk)
  b.ending='end_clean_dawn'
  assert.equal(net.businessPrice(g,legal),legal.cost_rub)
  b.post_game_mode=true
  assert.equal(net.businessPrice(g,legal),Math.round(legal.cost_rub*.75))
  assert.equal(net.businessPrice(g,tech),tech.cost_rub)
  const before=g.money
  assert.ok(net.business(g,legal.id))
  assert.equal(before-g.money,net.businessPrice(g,legal))
  g.life.wanted=2;g.life.search=6
  net.tickNetwork(g,1)
  assert.equal(g.life.wanted,0)
  assert.equal(net.recruit(g,'char_brother'),false)
  b.ending='end_canon_va_bank'
  g.blues.robbery_cooldowns.rob_loc_01=net.now(g)+1800
  net.tickNetwork(g,1)
  assert.equal(net.remaining(g,net.sites[0]),0)
  assert.ok(net.recruit(g,'char_brother'))
  assert.ok(net.callContact(g,'char_brother'))
  assert.equal(net.crewFor(b,net.jobs.find(j=>j.type==='grand_heist'))[0].cut_pct,0)
  const safe=net.risk(g,net.districts[1])
  b.ending='end_shadow_architect'
  net.tickNetwork(g,1)
  assert.equal(net.available(b,'char_brother'),false)
  assert.equal(net.available(b,'char_dymar'),false)
  assert.equal(b.active_crew.length,0)
  g.minutes=1340;g.life.wanted=1
  net.tickNetwork(g,1)
  assert.ok(net.risk(g,net.districts[1])>safe)
  assert.equal(g.life.wanted,2)
  net.tickNetwork(g,1)
  assert.equal(g.life.wanted,2)
})
test('Earned gear gets a real slot once. Technical and stealth challenges use equipment',async()=>{
  const {createChallenge}=await import('../src/blues/challenges.js')
  const g=run(),b=g.blues,p=b.player
  p.inventory.push('wpn_vss_custom','gdg_atm_skimmer','wpn_crowbar_pro')
  net.syncGear(g)
  assert.equal(g.owned[8],true)
  g.rounds[8]--
  net.syncGear(g)
  assert.equal(g.rounds[8],3*weapons[8].clip-1)
  assert.equal(net.challengeDifficulty(g,{task:'pulse',difficulty:4}),3)
  assert.equal(net.challengeDifficulty(g,{task:'match',difficulty:4}),3)
  assert.equal(net.challengeDifficulty(g,{task:'stealth',difficulty:4}),4)
  p.perks_unlocked.push('pk_str_1')
  assert.equal(net.challengeDifficulty(g,{task:'stealth',difficulty:4}),3)
  b.post_game_mode=true;b.ending='end_secret_cat_legend'
  net.tickNetwork(g,1)
  assert.ok(net.catBonus(b))
  assert.equal(p.cat_luck_buff_hours,48)
  const pulse=createChallenge('pulse',3)
  const lucky=createChallenge('pulse',3,Math.random,1.1)
  assert.equal(lucky.radius,pulse.radius*1.1)
})
test('Smoke and tyre strips only consume inventory when usable',()=>{
  const g=run()
  assert.ok(net.craft(g,'cr_smoke_pack'))
  assert.ok(net.craft(g,'cr_spike_strip'))
  assert.equal(net.countermeasure(g,'cr_smoke_pack'),false)
  g.life.wanted=2;g.life.search=9;g.life.lastContact=8
  assert.ok(net.countermeasure(g,'cr_smoke_pack'))
  assert.equal(g.life.lastContact,3)
  assert.equal(g.blues.consumables.cr_smoke_pack,2)
  g.player.car=g.car
  g.life.cars=[{...g.player,police:true}]
  assert.ok(net.countermeasure(g,'cr_spike_strip'))
  assert.equal(g.life.cars[0].punctures,3)
  assert.equal(g.blues.consumables.cr_spike_strip,0)
})
