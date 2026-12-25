import {terraceAt} from './geo/druzhba.js'
import {footSpeed} from './pace.js'
import {playJump} from './footfall.js'
import {beginClimb,tickClimb,walkAbove,parkourSave,restoreParkour,resetParkour} from './parkour.js'
import {visible} from './geo/route.js'
import {BluesCampaign,storyCoupe} from './blues/campaign.js'
import {opening,setBluesObstacles} from './blues/places.js'
import {tickNetwork,networkRaid} from './blues/network-play.js'
import {stageCinema,tickScene} from './blues/cinema.js'
import {launchDrone,flyDrone} from './blues/drone.js'
import {startChallenge} from './blues/challenges.js'
import {atCab,boardCab,skipPrice,saveHire,restoreHire,stepCab,stopCab} from './hire.js'
import {errandSale} from './story/errands.js'
import {hasLocalGoods} from './indoors/goods.js'
import {restoreEquipment,equipStep} from './equipment.js'
import {closedAt,waitingBlocked} from './geo/opening-hours.js'
import {indoorShot} from './indoor-gun.js'
import {armedRoom,sightPerson,demand,warnStaff} from './hold-up.js'
import {canBrawl,indoorFight,resetRoomFight,tickVisitorPanic} from './indoor-fight.js'
import {indoorResponse} from './indoor-response.js'
import {canSelect} from './arms-picker.js'
import {resumeRoom,roomSnapshot,updatedEntrance} from './room-snapshot.js'
import {restoreOrders,notifyParcels} from './indoors/parcel-orders.js'
import {motorTitle} from './motor-stock.js'
import {monumentAt} from './geo/monuments.js'
import {trackPrompt,practiceStep,practiceAction,practiceInput,clipCone,saveLesson,resumeLesson} from './practice.js'
import {crashReport,damagedStreet} from './life/crime.js'
import {localSource,listen} from './local-audio.js'
import {setFeed,departFeed} from './direct-feed.js'
import {saveTransit,resumeTransit} from './life/transit.js'
import {savedBus,transitExit,transitGrab,takeTransit} from './life/transit-grab.js'
import {manualTrolley,updateTrolley} from './vehicles/trolley-power.js'
import {playStop} from './transit-announcements.js'
import {alighting,boardJourney,leaveJourney,tickJourney,cancelTrip,resumeJourney} from './life/journey.js'
import {arriveByCar} from './vehicles/arrival.js'
import {stepClipsCar,walkPast} from './vehicles/walk-past.js'
import {shotBarrier} from './crossfire.js'
import {boardingTarget} from './boarding-target.js'
import {staffDuty} from './vehicles/attendants.js'
import {person} from './life/people.js'
import {pumpPrompt,travel,reservePower,detachPump,fillingStep} from './vehicles/fuel.js'
import {cancelWash,roadSpray,startWash,washStep,washPrompt} from './vehicles/wash.js'
import {nearBar,takeBar,barStep,pullPrompt,doPull,leaveBar,matPoint} from './pull-up.js'
import {publish,readStreet,checkStreet} from './neighbourhood.js'
import {atStreetCounter} from './indoors/refreshment.js'
import {readBookings,bookingStep,startMeter,payMeter} from './cab-desk.js'
import {archways} from './geo/arches.js'
import {atSalon,look} from './barber.js'
import {riverLife} from './river-life.js'
import {boatPrompt,boarding,boatMark,fromWater,pedal,rent,disembark,launchRace,tourTarget,boardTour} from './boating.js'
import {climbGuide,walkableBank,restoreWater,endSwim,shoreStep,swim} from './swimming.js'
import {matchDeck,aboveStreet} from './vehicles/deck.js'
import {advanceTime,backToDesk,checkIn,leftInRoom,readStays,resumeSuite,staysSaved,suitePrompt,suiteSnapshot,takeWater} from './stay.js'
import {promenade,reachRoof,leaveRoof,resumeRoof} from './terrace.js'
import {rideChat,quietCab,talkOnRoad} from './ride-talk.js'
import {restoreFares,seatedFares} from './fares.js'
import {boardingDuringLine,doorPoint} from './life/taxi.js'
import {shotStatus,photoSpot,photoHint} from './photo.js'
import {fileFrame,frameStatus,nearbyFrame,restoreCards} from './postcards.js'
import {printPhoto,trainFrame,trainSubject,restoreStation} from './station-frame.js'
import {briefs} from './story/cards.js'
import {trackWood} from './geo/wood.js'
import {restoreStyle} from './dressing.js'
import {atWheel,boardWheel,restoreWheel,exitWheel,rideWheel} from './park.js'
import {wheelTicket} from './geo/wheel.js'
import {catalogue,vehicleEntry,vehicleKey,quote,delivery} from './garage.js'
import {carName} from './vehicles/chassis.js'
import {heavyFor} from './vehicles/heavy-spec.js'
import {reachStep,startRaid,sightCase,lootPrompt,startForcedRaid,unattended,raidAction,raidExit,raidPrompt,tickRaid} from './raid.js'
import {residence} from './indoors/landing.js'
import {fall,simulate} from './ragdoll.js'
import {readyFight,dodge,position,shielding,triggerReady} from './fighting.js'
import {Campaign,driverBeats,npcLine} from './story/driver.js'
import {evidenceAt,hearEvidence,restoreEvidence,takeEvidence} from './story/evidence.js'
import {entryDelay} from './story/pursuit-hints.js'
import stage from './render/uraeva.json' with {type:'json'}
import {parking} from './render/avenue.js'
import {Life,localModel} from './life/index.js'
import {Parking} from './life/bays.js'
import {touchesTrain,trainControl,reverseTrain} from './life/trains.js'
import {railTarget,boardRail,driveRail,railExit,stepRail,releaseRail,saveRail,restoreRail,
  railWaitTarget,waitRail,railSkipTarget,skipRail} from './life/rail-boarding.js'
import {Chase} from './life/chase.js'
import {chaseJobs} from './life/chase-jobs.js'
import {dist} from './geo/index.js'
import {makeRoom,venue,waitForRoom} from './venue-loader.js'
import {driveCar,touchesCar,repairCar,hurtCar} from './vehicles/index.js'
import {Fixtures,clearArrival} from './destruction.js'
import {matinee,exitCinema,tickCinema} from './matinee.js'
import {attend,nextShow,atDrama,admission,tickShow} from './show.js'
import {attack,tickFight,updateThrows,turnToFight,settleSight} from './combat.js'
import {forecast} from './weather.js'
import {bearing,clamp,wrap} from './render/mesh.js'
import {dropWeapon,restoreDrops,saveCash,saveDrops,updateDrops,pickupPrompt,takeWeapon} from './weapon-drops.js'
import {weapons,isGun,isMelee,isThrowable,restoreArms,caches,stashReward,excursions} from './activities.js'
import {otherSession} from './save-session.js'
import {getSave,writeSave,pointRevision,normalizeModes,keepPreviousRelease} from './storage.js'
import {dispatch} from './dispatch/index.js'

const pursuits={'d05-g1':5,'d24-g1':24,'d39-g3':39,'d51-g2':51,'d55-g4':55}
// The bride walks to the courtyard while the player collects the suit.
// Her next conversation stays inactive until the errand and call are over.
const courtyard=driverBeats.find(beat=>beat.id==='d42-g1')
const point=q=>({x:q.x,z:q.z,yaw:q.yaw,ground:q.ground||0})
const rub=n=>Math.floor(n).toLocaleString('ru')+' ₽'
function nearest(arr,p,max,filter=()=>true){
  let best=null
  for(const a of arr){const d=dist(p,a);if(d<=max&&filter(a)){best=a;max=d}}
  return best
}
function restoredCar(source) {
  const car={x:1086,z:-340,yaw:.375,variant:0,color:0x72232c,hp:100,...source,owned:true,speed:0,parked:true,driven:false}
  car.audioKit=Number.isInteger(car.audioKit)?car.audioKit&3:0
  if(!car.hp||car.hp<=10)car.fire=true
  if(car.hp<33)car.smoke=true
  return car
}
function storeCar(c){
  const {x,z,yaw,variant,model,color,hp,cab,glassOut,lightsOut,punctures,dents,police,unit,armor,mud,metres,litres,tyres,tankDamage,audioKit}=c
  return {x,z,yaw,variant,model,color,hp,cab,glassOut,lightsOut,punctures,dents,police,unit,armor,mud,metres,litres,tyres,tankDamage,audioKit,...savedBus(c)}
}
const {body,taxi}=stage.positions
export class Run {
  constructor({world,mobile,sound,hint,settings,edition=false}){
    this.edition=edition
    Object.assign(this,{world,mobile,sound,hint,settings})
    this.life=new Life(world,{
      busy:()=>!!(this.goal||this.dialogue||this.chase||this.room||this.enemies?.length),
      lostFare:(index,reason)=>{
        if(this.fares?.[index]!=null&&(this.goal||this.side))this.lostFare=reason
      },
      evacuate:c=>{
        if(this.fareCar!==c)return
        this.fareCar=null
        quietCab(this)
        this.hint('Пассажиры вышли. Найдите другую машину.',3200)
      },
      ticket:(amount,reason)=>{
        const paid=Math.max(0,Math.min(amount,this.money))
        this.money-=paid
        this.fines.unshift({amount:paid,reason,at:this.minutes,day:this.day})
        this.fines.length=Math.min(5,this.fines.length)
        this.sound.fx('click')
        this.hint(paid?'Проверка окончена · −'+rub(paid):'Проверка окончена · Предупреждение',3600)
        this.save()
      },
      downed:n=>dropWeapon(this,n),
      roadNoise:()=>this.sound.fx("crash"),
      urgent:()=>!!(this.remaining>0||this.chase||this.dialogue||this.room||this.raid||this.cinema||
        this.combat||this.enemies?.length||this.practice||this.filling||this.wash||this.passengers),
      streetStrike:(n,fx)=>{
        this.sound.fx(fx)
        if(fx==='block')this.counterUntil=this.t+.73
        else if(fx==='punch')this.hitDirection(n)
      },
      roadHorn:()=>this.sound.fx('horn'),
      quality:settings.quality,
      fixture:(x,z,r)=>this.fixtures?.at(x,z,r),
      notify:hint,
      routeDisplay:true,
      trainHorn:(train,reason,crossing)=>this.sound.train?.(this,train,reason,crossing),
      damage:n=>this.damage(n),
      knockdown:(car,speed)=>this.knockdown(car,speed),
      shield:(n,p)=>shielding(this,n,p,p.crouch>.5),
      shotBarrier:(...args)=>shotBarrier(this.fixtures,...args),
      policeShot:(n,at,hit)=>{
        if(hit)this.hitDirection(n)
        this.effects.push({at,shooter:n,when:this.t,impact:!!hit&&!!(this.player.car||at.car||at.fixture)})
        this.sound.fx(isGun(n.weapon)&&dist(this.player,n)<13?'shot'+n.weapon:'distantShot')
      },
      chaseShot:(car,at)=>{
        this.hitDirection(car)
        this.effects.push({at,shooter:car,when:this.t,impact:true})
        this.sound.fx('distantShot')
      },
      announce:(bus,stop)=>playStop(this,bus,stop),
      say:(npc,{event,gender,index})=>{
        if(this.dialogue||this.room||this.photo||this.paused)return false
        return this.line(npc,npcLine(event,gender,index),event)
      },
    })
    this.fixtures=new Fixtures(world,(o,dir,car,shooter)=>{
      if(o.kind==='cone'){
        if(car===this.player?.car){this.sound.fx('click');clipCone(this)}
        return
      }
      if(!car||dist(o,this.player)<42)this.sound.fx(o.kind==='glass'?'glass':'crash')
      if(car&&o.kind!=='glass')hurtCar(car,o.x,o.z,3,'impact')
      if(car&&car!==this.player.car)return
      if(!shooter&&!o.hp&&!this.enemies.length)damagedStreet(this.life,o)
    })
    this.life.obstacle=(...args)=>this.fixtures.vehicle(...args)
    this.jobs=[...excursions(world),...dispatch(world)]
    this.t=0
    this.runs={}
  }
  load(free,saved=getSave(),wedding=false,restorePoint=false){
    this.chase?.dispose();this.chase=null
    this.hire=null
    this.hireDraft=null
    this.wash=null;this.filling=null;this.practice=null
    this.cinema=null
    this.show?.foyer.dispose();this.show=null
    this.reception?.room.dispose()
    this.room?.dispose()
    this.wedding=wedding
    this.phase=wedding?'wedding':free?'explore':'story'
    this.free=free
    this.runs=normalizeModes(saved)||{}
    // Snapshot synchronously before the first autosave, both on launch
    // and when changing campaigns from the phone. Never archive a rollback.
    if(!this.net&&!restorePoint&&this.runs[this.phase]?.revision!==pointRevision)
      void keepPreviousRelease(this.runs,this.phase).catch(()=>{})
    const data=updatedEntrance(this.world,this.runs[this.phase]??{})
    this.practiceBest=Number.isFinite(data.practiceBest)&&data.practiceBest>0?data.practiceBest:null
    this.practiceDay=Number.isSafeInteger(data.practiceDay)?data.practiceDay:null
    this.lostFare=null
    this.boats=null
    this.life.cars.length=0
    this.awaitRail=null
    this.life.reset()
    this.creditors=this.film=this.drone=null
    this.radioCue=0
    this.campaign=!wedding&&(this.edition||data.campaign?.version===4)?new BluesCampaign(data.campaign,free):new Campaign(data.campaign,{wedding})
    this.blues=this.campaign.state||null
    if(this.edition||this.blues)setBluesObstacles(this.world,!!this.blues)
    if(this.blues)this.evidence=null
    else restoreEvidence(this,data.evidence,driverBeats)
    this.side=data.side&&this.jobs[data.side.index]?.goals[data.side.step]?data.side:null
    readBookings(this,data)
    this.completeJobs=data.completeJobs||[]
    this.choices=this.campaign.choices
    this.lobby=null;this.room=null;this.door=null;this.tenant=null;this.partner=null
    this.raid=null
    this.recoil=null
    this.waitForTrigger=false
    this.robbed=data.robbed||{}
    this.player={role:this.blues?'Макс':'Даня',wrench:!!this.blues,...this.campaign.start,speed:0,y:0,vy:0,hp:data.hp>0?data.hp:100,car:null,passenger:null}
    const p=this.player
    if(Number.isFinite(data.location?.x)&&Number.isFinite(data.location.z)){
      const tower=this.world.sites?.beach
      const stair=tower&&Math.hypot(tower.x-data.location.x,tower.z-data.location.z)<3.14&&data.location.ground>0
      // A street-height collision query treats the concrete below the
      // promenade as a drop, even when the save is already on that slope.
      const {x,z,ground}=data.location
      const onStand=ground>0&&this.world.sites?.druzhba&&Math.abs((terraceAt(this.world,x,z)?.floor??-1)-ground)<.05
      const onBank=ground<0&&ground>=-3.3&&!data.swimming&&
        Math.abs(this.world.riverBank?.(x,z,null,ground)-ground)<.02&&walkableBank(this.world,x,z)
      Object.assign(p,data.swimming?{x:data.location.x,z:data.location.z}:
        this.world.safe(x,z,stair||onBank||onStand?.33:.39,stair||onBank||onStand||this.blues&&ground===70?ground:0),{yaw:data.location.yaw||0})
    }
    if(free&&!data.location)Object.assign(p,{x:1228.05,z:-46.8,yaw:.351})
    const car=this.car=restoredCar({...(!wedding&&!free?this.blues?{...opening.car,model:'liftback',color:0x716864}:taxi:{}),...data.car,cab:data.car?.cab??(!this.blues||free)})
    this.currentCar=vehicleKey(car)
    this.garage=Object.fromEntries(catalogue.filter(v=>v.key!==this.currentCar&&data.garage?.[v.key])
      .map(v=>[v.key,storeCar({...data.garage[v.key],...v.shape,color:data.garage[v.key].color??v.shape.color})]))
    if(this.blues?.player.garage_vehicles.includes('veh_brother_coupe'))storyCoupe(this)
    this.fares=this.cabJob?(this.side.step?[this.cabJob.client.variant]:[]):data.side?.ticket?[]:restoreFares(data)
    this.passengers=this.fares.length
    this.rideChat=this.passengers?rideChat(data.chat?.id,data.chat?.cursor):null
    this.fareCar=null
    this.parked=parking()
    this.parking=new Parking(data.emptyLots)
    this.victim=null
    this.atScene=false
    this.life.cars.push(car)
    this.borrowed=null
    if(!data.driving&&data.borrowed){
      const other=data.borrowed
      if([other.x,other.z,other.yaw,other.hp].every(Number.isFinite)&&other.hp>10&&dist(other,p)<163&&dist(other,car)>1.7){
        this.borrowed=Object.assign(restoredCar(other),{owned:false,borrowed:true,uncrewed:true})
        this.life.cars.push(this.borrowed)
      }
    }
    if(data.driving){
      p.car=data.driving===true?car:restoredCar(data.driving)
      if(p.car!==car){
        p.car.owned=false
        p.car.borrowed=true
        this.borrowed=p.car
        this.life.cars.push(p.car)
      }
      p.car.driven=true;p.car.parked=false
      p.car.passengers=p.car.seized?0:this.passengers
      p.car.fares=p.car.seized?[]:this.fares
      if(p.car.passengers)this.fareCar=p.car
      Object.assign(p,point(p.car))
    }
    matchDeck(this.world,this.car)
    if(this.borrowed)matchDeck(this.world,this.borrowed)
    if(this.borrowed)updateTrolley(this.world,this.borrowed)
    p.ground=p.car?(p.car.ground||0):this.world.floor?.(p.x,p.z,data.location?.ground||0)||0
    this.workout=data.workout||{best:0}
    this.money=data.money??(this.blues?14500:2200)
    this.bank=data.bank??(this.blues?0:4600)
    this.fines=Array.isArray(data.fines)?data.fines.slice(0,5):[]
    this.minutes=data.minutes??(free||wedding?978:this.blues?1180:1026)
    readStays(this,data)
    this.weather=forecast(this.minutes,this.day)
    this.firstPerson=data.firstPerson===true
    this.vehicleView=data.vehicleView==='inside'?'inside':'follow'
    this.cameraYaw=this.inCabin?p.yaw:data.view??(free&&!p.car?.2:p.yaw)
    this.pitch=this.inCabin?.118:p.car?.22:this.firstPerson&&Number.isFinite(data.eyePitch)?clamp(data.eyePitch,-1.1,1.33):-.017
    this.closestSiren=Infinity
    this.photos=data.photos||[]
    restoreCards(this,data)
    p.helmetPaint=Number.isInteger(data.helmetPaint)&&data.helmetPaint>=0&&data.helmetPaint<=3?data.helmetPaint:0
    this.inventory=data.inventory||{}
    this.equipment=restoreEquipment(this.inventory,data.equipment)
    this.parcelOrders=restoreOrders(data.parcelOrders)
    this.stationStories=restoreStation(data.stationStories)
    restoreStyle(this,data)
    this.player.barber=look(data.barber)
    restoreArms(this,data)
    if(this.blues)this.owned[5]=true
    this.missiles=[]
    this.blasts=[]
    this.throwHeld=false
    this.emptyHandAt=0
    this.findOpponent=null
    this.lockAim=this.aiming=this.photo=false
    this.nextShot=this.reloadUntil=this.lookAt=this.nextSave=this.hitUntil=this.flash=0
    this.underFire=this.hornUntil=this.hurtUntil=this.safeUntil=this.lastDamage=0
    this.enemies=[]
    this.subtitle=null
    if(data.swimming){
      restoreWater(this,data)
      if(!p.swimming&&!p.car)Object.assign(p,this.world.safe(p.x,p.z,.39))
    }
    fromWater(this,data)
    this.pin=data.pin||null
    this.route=[];this.routeTo=null
    this.t=0
    restoreDrops(this,data.drops,data.cashDrops)
    readStreet(this,data)
    this.found=data.found||[]
    this.stashes=caches(this.world,this.found)
    this.directFeed=null
    this.fixtures.restore(data.destroyed)
    restoreParkour(this,data)
    this.fixtures.refresh(p)
    if(free&&data.location&&!data.high&&!data.riding&&!data.rail&&!data.transit&&!data.interior&&
       !p.swimming&&!p.boat&&this.fixtures.at(p.x,p.z,.28))clearArrival(this)
    this.checkpoint=data.checkpoint||point(p)
    this.viewRanges()
    this.stage()
    if((!p.car||p.car.seized)&&this.passengers&&data.waitInTaxi){
      const other=data.waitInTaxi==='nearby'&&data.waitingCar
      if(other&&other.hp>0&&[other.x,other.z,other.yaw].every(Number.isFinite)&&!other.transit){
        this.fareCar=Object.assign(restoredCar(other),{owned:false,borrowed:true})
        this.life.cars.push(this.fareCar)
        matchDeck(this.world,this.fareCar)
      }else this.fareCar=data.waitInTaxi==='borrowed'&&!this.borrowed?.seized?this.borrowed:this.car
      if(this.fareCar)Object.assign(this.fareCar,{passengers:this.passengers,fares:this.fares})
    }
    this.life.player=p
    this.life.minutes=this.minutes
    this.life.day=this.day
    this.life.rain=this.rain
    this.life.roadWater=this.weather.wet
    this.setup(true,data.chase,data.meeting)
    if(data.riding)this.life.restoreScooter(p,data.riding)
    if(data.wheel)restoreWheel(this,data.wheel)
    if(data.terrace)resumeRoof(this,data)
    if(data.rail&&restoreRail(this,data.rail)){
      this.cameraYaw=p.rail.coach.yaw;this.pitch=this.inCabin?.118:.224
    }else if(data.transit&&!data.wheel&&!data.terrace)resumeTransit(this.life,p,data.transit)
    if(data.hire)restoreHire(this,data.hire)
    if(!p.rail&&this.pin?.transit&&resumeJourney(this.life,p,this.pin))this.plan()
    riverLife(this,0)
    this.life.update(.01,p)
    if(this.goal?.deadline&&data.left>0)this.remaining=Math.min(this.goal.deadline,data.left)
    if(data.heat&&!this.life.wanted)this.life.report('mission',p,data.heat,true)
    if(data.suite)resumeSuite(this,data.suite)
    else if(data.interior)resumeRoom(this,data.interior)
    if(data.practice)resumeLesson(this,data.practice)
    this.save()
  }
  stage(){
    setFeed(this)
    trackWood(this.world,this.player)
    const scene=dist(this.player,body)<285
    if(scene&&!this.atScene){
      for(const car of this.parked){
        if(!this.life.cars.some(q=>q===car||dist(q,car)<3.15)&&!car.borrowed)this.life.cars.push(car)
      }
    }
    this.atScene=scene
    this.parking.update(this.life,this.player,localModel)
  }
  viewRanges(){
    const q=this.settings.quality
    this.life.cameraYaw=this.cameraYaw
    this.life.peopleRange=this.aiming&&this.weapon===8&&!this.room?208:[92,128,155][q]
    this.life.carRange=[165,220,285][q]
  }
  get canAimInside(){return armedRoom(this)}
  get canBrawlInside(){return canBrawl(this)}
  get highest(){return [7,3,6,2,1,8].find(id=>this.owned[id])||0}
  get dialogue(){return this.show?.line||(this.free&&!this.campaign?.questId?null:this.campaign?.dialogue)}
  get goal(){
    if(!this.free||this.campaign?.questId)return this.chase?.goal??this.campaign?.goal
    return this.side?(this.cabJob||this.jobs[this.side.index]).goals[this.side.step]:null
  }
  get shortOfSeats(){
    const goal=this.goal
    if(goal?.kind!=='stop'||!this.player.car)return false
    if(this.player.car.seized)return !!(goal.passengers||this.passengers)
    return goal.passengers>1&&!!heavyFor(this.player.car)
  }
  get guidance(){
    const marker=this.life.meeting?.marker
    if(marker&&marker.id===this.goal?.id)return marker
    return this.chase?.target||(this.goal?.kind==='escape'?null:photoSpot(this.goal))
  }
  get waterTarget(){return boatMark(this)}
  get target(){return this.pin||this.guidance}
  get vehicleTurn(){
    if(!this.pin?.vehicle||this.player.car||this.routeTo!==this.pin)return null
    const next=this.route?.[1]
    return next&&dist(next,this.pin)>3.4?next:null
  }
  get location(){return this.room?this.door:this.player}
  get canTravel(){return !this.net&&!this.campaign?.questId&&!this.hire&&!this.practice&&!this.filling&&!this.wash&&!this.player.pullUp&&!this.player.boat&&!this.player.terrace&&!this.player.ride?.hero&&!this.player.wheelPass&&this.free&&!this.life.inspection&&!this.life.pending&&!this.life.wanted&&!this.enemies.length&&!this.room&&!this.side&&!this.player.scooter&&!this.player.passenger&&!this.player.ragdoll}
  get title(){
    if(this.campaign?.questId)return this.campaign.missionTitle
    if(this.cabJob)return this.cabJob.title+' · '+rub(this.cabJob.pay)
    return this.free?(this.side?this.jobs[this.side.index].title:'Свободная игра'):this.campaign.title}
  get chapter(){return this.free?'Йошкар-Ола':'Глава '+this.campaign.number}
  get findsPhones(){return !this.blues&&!this.free&&!this.wedding&&!(this.campaign.number===1&&this.campaign.mission===1)}
  // Chat and the scoreboard can sit over a regular menu. Keep the two
  // layers separate so closing either one cannot restore input too early.
  set menu(value){this.dialogMenu=value}
  get menu(){return this.dialogMenu||(this.onlinePanel?'net-ui':null)}
  get paused(){return !!(this.suspended?.size||!this.net&&this.menu&&!this.phoneOnRide)}
  advanceFrame(elapsed){
    if(this.paused||this.ui.editing||this.net?.dead)return
    // Let traffic, the taxi driver and damage continue under menus. Never
    // sample held controls or slow the shared world for a weapon selection.
    if(this.menu)this.aiming=false
    const keys=this.menu||this.player?.passenger?.netRide?{}:this.input.read()
    let left=Math.min(.135,elapsed)*(!this.net&&this.input.arms.open?.18:1)
    while(left>1e-6){
      const dt=Math.min(left,1/30)
      this.step(dt,keys)
      left-=dt
    }
  }
  get eyeAllowed(){
    const p=this.player
    return !!(p&&!p.car&&!p.passenger&&!p.boat&&!p.ride?.hero&&!p.wheelPass&&!p.ragdoll&&
      !p.pullUp&&!this.dialogue&&!this.cinema&&!this.photo&&!this.fitting&&!this.show&&!this.searching)
  }
  get eyeActive(){return this.firstPerson&&this.eyeAllowed}
  get inCabin(){
    const p=this.player
    if(p?.passenger?.netRide)return false
    if(p?.rail&&p.rail.mode!=='passenger'&&p.rail.mode!=='driver')return false
    return !p?.ride?.hero&&!p?.car?.busEvac&&this.vehicleView==='inside'&&!!(p?.car||p?.passenger)
  }
  get rain(){return this.weather.rain}
  save(){
    if(this.net)return
    if(!this.player||this.restoringRoom||otherSession())return
    const p=this.player
    const mode=this.phase
    const elevated=parkourSave(this)
    const borrowed=!p.car&&this.borrowed?.hp>10&&!this.borrowed.fire&&this.borrowed.parked&&
      this.life.cars.includes(this.borrowed)&&dist(this.borrowed,this.room?this.outside:p)<163?this.borrowed:null
    const waiting=this.passengers&&this.fareCar&&this.fareCar!==this.car&&this.fareCar!==p.car&&
      this.fareCar!==borrowed&&this.fareCar.parked&&this.fareCar.hp>0?this.fareCar:null
    const state=this.runs[mode]={
      revision:pointRevision,hire:saveHire(this),
      practiceBest:this.practiceBest,practiceDay:this.practiceDay,practice:saveLesson(this),cabStats:this.free?this.cabStats:undefined,workout:this.workout,
      boat:p.boat?structuredClone(p.boat):null,boatPass:this.boatPass,boatBest:this.boatBest,
      swimming:!!p.swimming,
      terrace:p.terrace?{side:p.terrace.side,door:p.terrace.door,x:p.x,z:p.z,yaw:p.yaw,pitch:this.pitch}:null,
      firstPerson:this.firstPerson,eyePitch:this.pitch,interior:roomSnapshot(this),day:this.day,stays:staysSaved(this),suite:suiteSnapshot(this),
      wheel:p.wheelPass?{elapsed:this.t-p.wheelPass.start,heading:this.cameraYaw,pitch:this.pitch}:null,
      high:elevated?.high,
      location:elevated?elevated.location:p.pullUp?matPoint(p.pullUp.bar):p.boat?point(boarding):p.wheelPass?{x:wheelTicket.x,z:wheelTicket.z,yaw:1.784}:point(this.room?this.outside:p.terrace?.outside||p),view:this.room?this.outside.yaw:this.cameraYaw,vehicleView:this.vehicleView,
      rail:saveRail(this),transit:p.rail?null:saveTransit(p),riding:this.life.saveScooter(p),car:storeCar(this.car),garage:this.garage,driving:p.car===this.car?true:p.car?storeCar(p.car):false,
      chat:this.rideChat?{id:this.rideChat.id,cursor:this.rideChat.cursor}:null,
      borrowed:borrowed?storeCar(borrowed):null,
      fares:this.fares.slice(),waitInTaxi:waiting?'nearby':borrowed&&this.fareCar===borrowed?'borrowed':this.fareCar===this.car,
      waitingCar:waiting?storeCar(waiting):undefined,
      passengers:this.passengers,left:this.remaining,hp:p.hp,helmetPaint:p.helmetPaint,money:this.money,bank:this.bank,minutes:this.minutes,owned:this.owned,weapon:this.weapon,clip:this.clip,
      rounds:this.rounds,drops:saveDrops(this),cashDrops:saveCash(this),pin:this.pin,completeJobs:this.completeJobs,side:this.side,checkpoint:this.checkpoint,
      outfit:{...p.outfit},barber:{...p.barber},closet:structuredClone(this.closet),
      heat:this.life.wanted,fines:this.fines,robbed:this.robbed,inventory:this.inventory,equipment:{...this.equipment},parcelOrders:this.parcelOrders,photos:this.photos,found:this.found,
      stationStories:this.stationStories,
      destroyed:this.fixtures.snapshot(),posts:this.posts,street:this.street,cards:this.cards,emptyLots:[...this.parking.absent],
    }
    if(this.blues){
      Object.assign(this.blues.player,{cash_rub:this.money,hp:p.hp,heat_stars:this.life.wanted})
      this.blues.day=this.day
      this.blues.clock=[Math.floor(this.minutes/60)%24,Math.floor(this.minutes%60)].map(n=>String(n).padStart(2,'0')).join(':')
    }
    if(!this.free||this.blues){
      state.campaign=this.campaign.snapshot()
      if(this.evidence)state.evidence=this.evidence.solved.slice()
      if(this.life.meeting)state.meeting=this.life.saveMeeting()
      state.chase=this.chase?.snapshot(storeCar)
      if(!this.free&&!this.wedding)this.runs.campaign=true;
      if(!this.free&&!this.wedding){this.runs.campaignNumber=this.campaign.number;this.runs.campaignTitle=this.campaign.title}
    }
    this.runs.last=mode
    this.runs.savedAt=Date.now()
    delete this.runs.slim
    if(typeof window==='undefined')return
    const saved=writeSave(this.runs)
    if(!saved&&!this.failedSave)this.hint('Проверьте свободное место в браузере. Сохранение на устройстве не подтверждено.')
    this.failedSave=!saved
    return saved
  }
  post(text){return publish(this,text)}
  line(n,line,event){
    if(!line)return
    let origin
    if(event&&n){
      origin=localSource(n,event)
      if(!listen(this,origin))return false
      if(!origin.pa&&!origin.direct){
        const reply=n.chat&&this.subtitle?.origin?.actor?.chat===n.chat
        if(this.subtitle?.ride||!reply&&(this.subtitle?.end>this.t||this.sound.speaking))return false
        if(!n.voiceCar&&(event==='traffic'||event==='greetings')&&this.t<7)return false
      }
      origin.game=this
    }
    this.subtitle={...line,end:this.t+Math.max(3,line.text.length*.059)}
    if(origin)Object.defineProperty(this.subtitle,'origin',{value:origin})
    this.sound.speak(line,undefined,origin)
    if(n){n.speaking=true;n.speaksUntil=this.subtitle.end;n.speechClip=line.voice}
    return true
  }
  setup(resume=false,savedChase,savedMeeting){
    this.chase?.dispose();this.chase=null
    const beat=this.campaign?.goal,caseId=pursuits[beat?.id]
    if(this.blues&&beat?.kind==='chase'){
      this.chase=new Chase(this.life,beat)
      if(!this.chase.course){
        this.chase.dispose()
        this.chase=null
        Object.assign(beat,beat.route.at(-1),{kind:'stop',label:'Остановитесь у места встречи'})
      }else this.chase.restore(savedChase)
      this.chaseRouteAt=0
    }else if(!this.free&&!this.wedding&&caseId){
      this.chase=new Chase(this.life,{...beat,...chaseJobs[caseId]})
      this.chase.restore(savedChase)
      this.chaseRouteAt=0
    }
    const p=this.player,d=this.dialogue,goal=this.goal
    this.route=[];this.routeTo=null
    readyFight(this)
    this.previousPartner=this.partner
    this.partner=null
    this.searching=0;this.remaining=goal?.deadline||0
    if(!this.blues&&!this.wedding&&!this.free&&!this.campaign.done&&this.campaign.number===1&&this.campaign.mission<=2){
      this.victim??={role:'Семён',poseSeed:2.72,...body,gesture:'down',hp:0,speed:0}
    }else this.victim=null
    this.aiming=this.photo=false
    if(!resume)this.pin=null
    if(d||!this.subtitle?.ride||this.subtitle.ride!==this.rideChat?.id){
      this.subtitle=null
      this.sound.stopVoice()
    }
    const actor=d?.actor?d:goal?.actor?goal:null
    const later=(goal?.id==='d41-g4'||d?.id?.startsWith('d41-l'))&&courtyard
    const contact=this.life.meetPartner(actor||later,savedMeeting)
    if(actor){
      this.partner=contact||{x:actor.x,z:actor.z,role:actor.actor,yaw:bearing(actor,p),speed:0}
      this.partner.speaking=d?.speaker===actor.actor
      if(this.partner.speaking)this.partner.speechClip=d.voice
    }
    if(this.blues)stageCinema(this,d,goal)
    this.previousPartner=null
    p.speaking=d?.speaker===p.role
    if(p.speaking)p.speechClip=d.voice
    if(d){
      p.speed=0
      if(p.car)p.car.speed=0
      if(this.partner&&!p.car)p.yaw=bearing(p,this.partner)
      if(d.shot==='answer')p.yaw=stage.positions.start.yaw
      this.lineStart=this.t
      if(d.voice||!this.blues)this.sound.speak(d)
      this.input?.clear()
    }else{
      if(goal&&!resume)this.checkpoint=point(this.location)
      this.cargoHealth=goal?.fragile?(p.car||this.car).hp:0
      this.calledAt=null
      if(!resume&&!p.car&&!this.room&&goal&&dist(p,goal)>2&&dist(p,goal)<46&&goal.kind!=='escape'){
        this.cameraYaw=bearing(p,goal)
        this.pitch=goal.kind==='inspect'?.184:.085
      }
      if(goal?.id==='phones'&&!resume&&!p.car&&dist(p,goal)<20){this.cameraYaw=bearing(p,goal);this.pitch=.178}
      if(goal?.kind==='escape')this.life.report('mission',p,goal.wanted||1,true)
      if(goal?.id==='flower'){this.pitch=.015;this.cameraYaw=bearing(p,goal)}
      if(goal?.id==='clock'){
        this.cameraYaw=bearing(p,goal)
        this.pitch=.021
      }
      this.plan()
    }
  }
  newSeason(mode){
    const campaign=this.blues&&!this.free&&this.campaign.plus(mode)
    if(!campaign)return false
    this.load(false,{...this.runs,story:{campaign}},false,true)
    return true
  }
  startQuest(id){
    if(!this.blues||!this.campaign.take(this,id))return false
    this.setup();this.save()
    return true
  }
  cancelQuest(){
    if(!this.blues||this.hire||this.player.passenger||this.room||!this.campaign.cancel(this))return false
    if(this.fareCar)Object.assign(this.fareCar,{fares:[],passengers:0})
    this.fares=[];this.passengers=0;this.fareCar=null
    this.pin=null;this.setup(true);this.save()
    return true
  }
  trackGoal(){
    if(!this.guidance||this.hire||this.player.passenger||this.room)return false
    this.pin=null;this.plan();this.save()
    return true
  }
  advance(index){
    if(this.show)return nextShow(this,index)
    if(this.shortOfSeats)return
    if(!this.blues||!this.dialogue||this.dialogue.options)this.sound.fx('click')
    const step=this.goal
    if(this.cabJob){
      if(this.side.step===0){
        if(!startMeter(this))return
        this.rideChat=rideChat(step.id)
        this.setup()
      }else payMeter(this)
      this.save()
      return
    }
    if(step?.kind==='stop'&&step.passengers!==undefined&&this.player.car){
      this.passengers=step.passengers
      this.fares=seatedFares(this.fares,step)
      this.rideChat=this.free?null:rideChat(step.id)
      this.fareCar=this.passengers?this.player.car:null
      this.life.taxiStop(this.player.car,this.passengers,this.fares)
    }
    const extra=this.blues&&this.campaign.questId
    if(this.blues&&(!this.free||extra)){
      if(!this.campaign.advance(this,index))return
    }else if(this.free){
      if(!this.side)return
      const job=this.jobs[this.side.index]
      if(++this.side.step>=job.goals.length){
        this.money+=job.pay
        this.hint(job.title+' · +'+rub(job.pay))
        if(!this.completeJobs.includes(this.side.index))this.completeJobs.push(this.side.index)
        this.setSide(null)
        this.sound.fx('cash')
        this.post(job.ending||'Заказ «'+job.title+'» закрыт. А ведь говорили, что за Малым кольцом доставки нет.')
      }
    }else{
      const title=this.campaign.missionTitle
      const result=this.dialogue?this.campaign.next(index):this.campaign.complete()
      if(!result)return
      const archive=step?.kind==='inspect'&&takeEvidence(this,step.id)
      if(result.reward){
        this.money+=result.reward
        const received='«'+title+'» · +'+rub(result.reward)
        this.hint(archive?received+' · '+archive:received,archive?4800:2500)
        this.sound.fx('cash')
        this.post(this.wedding?'В объективе · '+title+'. Похоже, гости ещё долго будут вспоминать эту свадьбу.':'Смена 12 · «'+title+'». Заказ закрыт. Водителю начислено '+rub(result.reward)+'.')
      }else if(archive)this.hint(archive,4800)
      if(result.unlock)this.equip(result.unlock)
      if(this.campaign.done)this.hint('Финал «'+this.campaign.ending+'» · Город открыт для прогулок',6500)
    }
    const back=!!extra&&!this.campaign.questId
    if(back)this.pin=null
    this.setup(back);this.save()
  }
  setSide(index,booking=null){
    if(this.player.boat)return this.hint('Сначала вернитесь к причалу')
    if(this.campaign?.questId)return this.hint('Завершите или отложите текущее дело')
    if(!this.free||index!==null&&!this.jobs[index])return
    if(this.side?.index===index)return
    if(this.cabJob)this.life.customerAt?.(null)
    this.cabJob=booking
    this.side=index==null?null:{index,step:0}
    if(booking){
      const r=this.cabStats
      this.side={ticket:booking.ticket,step:0,stress:0,rough:0}
      r.turn++
      r.recent=[booking.client.id,...r.recent].slice(0,7)
    }
    this.passengers=0
    this.rideChat=null
    this.fares=[]
    const previous=this.fareCar||this.player.car
    if(previous)this.life.taxiStop(previous,0,this.fares)
    if(!this.fareCar)this.life.seatFares(null)
    this.fareCar=null
    this.setup()
  }
  plan(){
    const to=this.target
    if(this.life.journey&&this.life.journey.pin!==this.pin)cancelTrip(this.life)
    this.routeTo=to;this.routeEnd=to&&point(to);this.routeStart=point(this.location)
    this.route=!this.life.journey&&to&&dist(this.location,to)>(to.service?1.38:to.vehicle?6:26)?this.world.path(this.location,to):[]
  }
  equip(id){
    this.owned[id]=true
    this.weapon=id
    this.rounds[id]+=isThrowable(id)?1+this.clip[id]:3*weapons[id].clip
    this.clip[id]=weapons[id].clip
    this.cover=this.aiming=this.lockAim=false
    this.reloadUntil=0
    this.hint('Получено · '+(this.blues&&id===5?'Гаечный ключ':weapons[id].name))
  }
  switchTo(id){
    if(this.player.swimming||this.player.boat)return
    if(this.player.terrace||this.player.ride?.hero||this.player.wheelPass||this.life.yielding||this.dialogue||this.room&&!this.canAimInside&&!this.canBrawlInside||this.player.car||this.player.scooter||this.player.passenger||this.player.ragdoll||this.photo)return
    if(!this.owned[id])return this.hint('Это оружие пока не найдено')
    if(!canSelect(this,id))return this.hint(isThrowable(id)?'В помещении нельзя бросать гранаты':'Сейчас доступен только ближний бой')
    this.player.swing=this.raiseShot=null
    this.player.punch=0
    this.reloadUntil=0;this.weapon=id;this.aiming=this.lockAim=this.cover=false
    this.hint(this.blues&&id===5?'Гаечный ключ':weapons[id].name,1100)
  }
  cycle(way=1){
    if(this.player.swimming||this.player.boat)return
    const count=weapons.length
    for(let n=1;n<count;n++){
      const id=(this.weapon+(way<0?-n:n)+count)%count
      if(canSelect(this,id))return this.switchTo(id)
    }
    this.hint('Найдите снаряжение или продвиньтесь по сюжету')
  }
  reload(){
    const id=this.weapon
    if(isMelee(id)||this.t<this.reloadUntil||this.clip[id]>=weapons[id].clip)return
    if(!this.rounds[id]){
      this.hint(isThrowable(id)?'Гранаты закончились · ищите тайники':'Нет патронов. Выберите другое оружие или пополните запас в рюкзаке.')
      this.nextShot=this.t+1.9;return
    }
    this.reloadUntil=this.t+(weapons[id].reload||1.04)
    this.sound.fx('click')
  }
  get driverTarget(){
    if(this.player.climb||this.player.support||this.player.descent)return null
    // Keep the main touch button for boarding. Taking the wheel of a
    // player's car is a separate, explicit action even beside an NPC bus.
    if(this.hire||this.player.passenger?.netRide||this.net?.rideTarget)return null
    const p=this.player
    if(p.swimming||p.boat)return tourTarget(this,true)
    return railTarget(this,true)||transitGrab(this)
  }
  driveTransit(){
    if(this.paused||this.player.hp<=0||this.player.passenger?.netRide)return false
    if(this.player.climb||this.player.support||this.player.descent)return false
    const host=this.net?.rideTarget
    if(host)return host.canSeize?this.net.seizeCar():false
    const option=this.driverTarget
    if(!option)return false
    const taken=option.kind==='tour'?boardTour(this,true):option.kind==='rail'?driveRail(this):takeTransit(this,option.car)
    if(taken)this.input?.clear()
    return taken
  }
  get rideTarget(){
    if(this.player.climb||this.player.support||this.player.descent||this.player.passenger?.netRide)return null
    if(atCab(this))return {kind:'car',label:'Такси · '+rub(this.hire.price),vehicle:this.hire.car}
    const host=this.net?.rideTarget
    if(host)return {kind:host.car==='bus'||host.car==='trolley'?'bus':'car',host,
      label:host.canBoard?'Сесть к '+host.name:'Нет свободных мест'}
    return railTarget(this)||boardingTarget(this)
  }
  get nearBike(){
    if(this.player.climb||this.player.support||this.player.descent)return null
    if(this.player.swimming||this.player.boat)return null
    if(this.player.terrace||this.player.ride?.hero||this.player.wheelPass||this.passengers>0&&this.nearCar)return null
    const p=this.player
    if(this.room||this.dialogue||p.scooter||p.car||p.passenger||p.ragdoll||this.enemies.length||this.chase?.active||this.searching)return null
    const parked=this.life.nearScooter(p),moving=this.life.nearRider?.(p)
    return moving&&(!parked||dist(moving,p)<dist(parked,p)+.6)?moving:parked
  }
  get nearCar(){
    if(this.player.climb||this.player.support||this.player.descent)return null
    if(this.player.swimming||this.player.boat)return null
    if(this.player.wheelPass)return null
    if(this.room||this.dialogue||this.enemies.length||this.player.scooter||this.player.passenger||this.player.ragdoll||aboveStreet(this.world,this.player))return null
    const p=this.player,last=this.life.lastDoor,cars=this.life.cars
    const reachable=c=>!c.hired&&!c.chase&&!c.transit&&!c.production&&c.hp>0&&Math.abs(c.speed)<3&&touchesCar(c,p.x,p.z,1.66)
    // Until the player takes a step, a second press should reopen the
    // same door, even if a shorter car pulls up closer to their feet.
    if(last&&!last.car.fire&&dist(last,p)<=.2&&cars.includes(last.car)&&reachable(last.car))return last.car
    const car=nearest(cars,p,5.67,reachable)
    return car?.fire?nearest(cars,p,5.67,c=>!c.fire&&reachable(c))||car:car
  }
  get otherExit(){
    const d=this.door
    if(!this.room||!d?.exitLabel||this.lobby||this.reception)return null
    const other=d.alternate!=null?this.world.doors[d.alternate]:d.otherBuildingExit??d.b.doors.find(v=>v.alternate===d.id)
    return other?.tenants.includes(this.tenant)||other?.retailEntry?.tenant===this.tenant?other:null
  }
  get atMissionShop(){
    const q=this.goal
    if(this.room?.profile?.family==='bus'&&q?.kind==='enter'&&q.venue==='Автобусная касса')
      return this.door.b.doors.some(d=>d.tenants.some(t=>t.name===q.venue)&&dist(q,d)<8)
    return !!(this.room&&q?.kind==='enter'&&q.venue===this.tenant.name&&(dist(this.door,q)<8||this.otherExit&&dist(this.otherExit,q)<8))
  }
  get interaction(){
    if(this.player.climb||this.player.support||this.player.descent||this.player.passenger?.netRide)return null
    if(this.player.pullUp)return pullPrompt(this.player.pullUp)
    if(this.player.boat||this.player.swimming)return boatPrompt(this)
    if(this.cinema)return null
    if(this.player.ride?.hero)return null
    if(this.raid)return raidPrompt(this)||pickupPrompt(this)
    if(this.life.yielding||this.dialogue||this.photo||this.player.ragdoll)return null
    if(this.mobile&&this.net?.rideTarget?.canSeize)return ['Угнать','seize-online']
    if(this.enemies.length)return pickupPrompt(this)
    const p=this.player,room=this.room,q=this.goal
    const check=this.life.inspection
    if(check&&!room){
      if(check.phase!=='offer')return null
      const amount=Math.min(this.money,check.amount)
      return [amount?'Документы · '+rub(amount):'Показать документы','papers']
    }
    if(room&&this.aiming&&isGun(this.weapon)){
      const person=sightPerson(this)
      if(person&&!unattended(room)&&!person.n.police&&!room.responders?.includes(person.n))
        return [this.emptyTill?'Касса пуста':'Потребовать деньги','demand',person.n]
      return lootPrompt(this)||null
    }
    const pickup=pickupPrompt(this)
    if(pickup)return pickup
    if(room){
      const loot=lootPrompt(this)
      if(loot)return loot
      if(room.shopDoors&&Math.abs(p.ground||0)<.46){
        const exit=room.shopDoors.find(gate=>dist(p,gate)<1.32)
        if(exit)return [exit.door.exitLabel,'exit',exit.door]
      }
      if(room.shopExit){
        const door=dist(p,room.shopExit)<1.32?room.shopExit.door:dist(p,room.exit)<1.32?room.door:null
        if(door)return [door.exitLabel,'exit',door]
      }
      if(room.fieldGate&&dist(p,room.fieldGate)<1.32)
        return [room.fieldGate.door.exitLabel,'exit',room.fieldGate.door]
      if(room.brawl){
        if((p.ground||0)>.46||dist(p,room.exit)>=1.32)return null
        return [!this.lobby&&this.otherExit?'Выбрать выход':'На улицу','exit']
      }
      if(room.suite)return suitePrompt(this)
      if(room.home)return room.home.action(p)
      const bank=room.balcony?.elevators
      if(bank){
        if(bank.riding)return null
        const call=bank.prompt(p)
        if(call)return call
      }
      if(room.balcony&&Math.abs(p.ground)>.46){
        if(Math.abs(p.ground)<room.balcony.rise-.02)return null
        if(room.portals?.length){
          const unit=nearest(room.portals,p,2.1,f=>Math.abs((f.ground||0)-p.ground)<.12&&dist(f,p)<f.r)
          if(unit)return unit.tenant?[this.entranceLabel(unit.door,unit.tenant),'unit',unit]:[unit.title,'directory',unit]
        }
        const o=room.objects?nearest(room.objects,p,1.55,a=>Math.abs(p.ground-a.ground)<.12):room.balcony.object
        if(o&&dist(p,o)<1.65)return [o.prompt,'look',o]
        if(!room.balcony.piano)return null
        if(dist(p,room.balcony.piano)<1.39)return ['Сыграть на рояле','piano']
        if(nearest(room.balcony.doors,p,1.284))return [admission(this)?'Партер · Где билет?':'Показать билет','parterre']
        return null
      }
      if(room.terraces){
        const door=nearest(room.terraces,p,1.43)
        if(door)return [this.door?.b?.seventh?'Смотровая над городом':'Смотровая площадка № '+(door.side<0?'1':'2'),'roof',door]
      }
      if(dist(p,room.exit)<1.32)return [this.lobby?'Вернуться · '+this.lobby.tenant.name:this.otherExit?'Выбрать выход':'На улицу','exit']
      if(room.portals?.length){
        const portal=nearest(room.portals,p,2.1,f=>!f.ground&&dist(f,p)<f.r)
        if(portal)return portal.tenant?[this.entranceLabel(portal.door,portal.tenant),'unit',portal]:[portal.title,'directory',portal]
      }
      if(dist(p,room.counter)<(room.profile?.code==='key'?1.12:1.82)){
        if(room.station?.caretaker)return [room.station.caretaker.prompt,'look',room.station.caretaker]
        return this.atMissionShop?[q.action+' · '+q.venue,'shop']:[atSalon(this)?'Стрижка и борода':motorTitle(this.tenant)||counterAction(this.tenant),'counter']
      }
      if(room.objects){
        const o=nearest(room.objects,p,1.55,a=>Math.abs((p.ground||0)-a.ground)<.12)
        if(o)return [o.prompt,'look',o]
      }
      return null
    }
    if(this.chase?.active){
      if(p.car&&this.chase.mode==='intercept')return ['Подать сигнал','horn']
      return null
    }
    if(this.hire?.paid)return this.hire.stop||this.net?null:[this.hire.freeSkip?'Пропустить бесплатно':'Пропустить · +'+rub(skipPrice(this.hire)),'skip-cab']
    if(atCab(this))return ['Сесть в такси · '+rub(this.hire.price),'board-cab']
    if(p.terrace)return dist(p,p.terrace.entry)<1.07?['Вернуться в зал','return']:['Сделать фото','photo']
    if(p.wheelPass)return p.wheelPass.aboard?['Сделать фото','photo']:null
    if(p.rail){
      const option=railTarget(this)||railSkipTarget(this)
      return option?[option.label,option.kind]:null
    }
    if(aboveStreet(this.world,p)&&!this.world.steps?.(p.x,p.z)&&!(this.blues&&q?.ground===70&&p.ground===70))return null
    if(p.passenger)return p.passenger.doorsOpen?[alighting(this.life.journey,p.passenger)?'Выйти здесь':'Выйти на остановке','bus']:null
    if(p.car)return washPrompt(this)||pumpPrompt(this)||trackPrompt(this)||null
    if(p.scooter)return null
    const rental=boatPrompt(this)
    if(rental)return rental
    const contact=q?.kind==='talk'&&this.life.meeting?.person
    if(q&&(!this.blues||Math.abs((q.ground||0)-p.ground)<3)&&!contact?.ride&&contact?.crossing?.phase!==2&&dist(p,contact||q)<q.radius){
      if(['inspect','talk'].includes(q.kind))return [this.searching?'Осмотр… '+Math.ceil(this.searching)+' с':
        this.evidence&&evidenceAt(q.id)?q.action+' · Улика':q.action,'mission']
      if(q.kind==='photo')return ['Камера телефона','photo']
    }
    const exercise=nearBar(this)
    if(exercise)return exercise
    if(atWheel(p))return ['Колесо · '+wheelTicket.price+' ₽','wheel']
    const stash=nearest(this.stashes,p,2.1,s=>!s.taken)
    if(stash)return ['Осмотреть тайник','stash',stash]
    const doors=this.world.near(p.x,p.z,8,'doors')
    const door=nearest(doors,p,2.87,d=>!d.foodTruck&&(!d.stairs||Math.abs((p.ground||0)-d.stairs.height)<.3))
    // At a kiosk the serving hatch is offset from the regular entrance.
    let counter=null,range=door?dist(p,door):1.86
    for(const d of doors){
      if(!(d.foodTruck||d.streetCounter)||!atStreetCounter(this,d))continue
      const gap=dist(p,d.streetCounter||d)
      if(gap<range){counter=d;range=gap}
    }
    if(counter)return [this.entranceLabel(counter,counter.tenants[0],'Заказать'),'streetFood',counter]
    if(door){
      const list=door.tenants
      return [entryDelay(this)||(door.retailEntry?this.entranceLabel(door,door.retailEntry.tenant):door.extra?'Войти · '+door.label:list.length===1?this.entranceLabel(door,list[0]):'Выбрать вход · '+(list.length+(door.arcadeEntry?1:0))),'door',door]
    }
    if(this.life.wanted&&!this.chase&&!['escape','fight'].includes(q?.kind)&&this.life.canSurrender?.(p))
      return ['Сдаться полиции','surrender']
    const ride=this.rideTarget
    if(ride?.kind==='rail')return [ride.label,'rail']
    if(ride?.kind==='bike'&&!this.life.requested)return [ride.label,'bike',ride.vehicle]
    if(ride?.kind==='bus'&&!ride.host)return [ride.label,'bus']
    if(this.cards?.focus&&nearbyFrame(this))return ['Снять · '+briefs[this.cards.focus][0],'photo']
    if(this.stationStories?.forKate&&trainSubject(this))return ['Снять поезд для Кати','photo']
    const practice=trackPrompt(this)
    if(practice)return practice
    const rail=railWaitTarget(this)
    if(rail)return [rail.label,rail.kind]
    const platform=this.life.nearPlatform?.(p)
    if(platform)return [this.life.waitPrompt()||'Маршруты · '+(platform.name||'Остановка'),'departures',platform]
    const card=monumentAt(this.world,p)
    if(card)return ['Об истории · '+card.name,'monument',card]
    const n=nearest(this.life.people,p,2.63,o=>o.hp>0&&!o.confront&&!o.ragdoll&&!o.ride&&
      !(o.alarm>this.life.time||o.call>this.life.time||o.evadeUntil>this.life.time)&&
      o.gesture!=='down'&&o.gesture!=='flee')
    if(n)return [n.police?'Спросить у патруля':'Поговорить','talk',n]
    return null
  }
  action(){
    if(this.net?.dead)return
    if(this.player.pullUp)return doPull(this.player.pullUp)
    if(this.cinema)return exitCinema(this)
    if(this.player.ride?.hero)return
    if(this.raid){
      const item=this.interaction
      return item?.[1]==='pickup'?takeWeapon(this,item[2]):raidAction(this)
    }
    if(this.dialogue){this.advance();return}
    if(this.photo){this.shootPhoto();return}
    const item=this.interaction
    if(!item){if(this.player.boat)return;if(this.player.car)this.horn();else this.hint('Подойдите к цели ближе');return}
    const [,type,o]=item
    if(type==='pickup')return takeWeapon(this,o)
    if(type==='seize-online')return this.net.seizeCar()
    if(type==='board-cab')return boardCab(this)
    if(type==='skip-cab')return this.ui.hire()
    if(type==='demand')return demand(this)
    if(type==='force'||type==='case')return startForcedRaid(this)
    if(type==='monument')return this.ui.monument(o)
    if(type==='autodrome'||type?.startsWith('lesson-'))return practiceAction(this,type)
    if(type==='pump')return this.ui.pump(o)
    if(type==='pump-slow')return this.hint(o)
    if(type==='pump-stop')return detachPump(this)
    if(type==='wash-start')return startWash(this)
    if(type==='wash-stop')return cancelWash(this)
    if(type==='wash-guide')return this.hint(o)
    if(type==='papers'){
      if(this.life.answerInspection(this.player))this.sound.fx('click')
      return
    }
    if(type==='ticket'||type==='pedal')return rent(this,type==='ticket')
    if(type==='tour')return boardTour(this)
    if(type==='rail')return this.player.rail?railExit(this):boardRail(this)
    if(type==='waitRail')return waitRail(this)
    if(type==='railSkip')return skipRail(this)
    if(type==='course')return launchRace(this)
    if(type==='land')return disembark(this,true)
    if(type==='look'){
      const text=o.read?.(this)??o.caption
      if(this.room?.station?.framed)return this.room.station.defer(text)
      return this.hint(text,5500)
    }
    if(type==='parterre')return admission(this)?this.hint('Билет в кассе внизу или за мелодию на рояле'):attend(this)
    if(type==='water')return takeWater(this)
    if(type==='rest')return this.ui.alarm()
    if(type==='piano')return this.ui.piano()
    if(type==='workout')return takeBar(this,o)
    if(type==='wheel')return boardWheel(this)
    if(type==='surrender'&&this.life.surrender(this.player)){
      this.weapon=this.reloadUntil=0
      this.aiming=this.lockAim=this.cover=false
      this.player.swing=null
      this.input?.clear()
      this.hint('Руки вверх · добровольная сдача',2400)
      return
    }
    if(type==='roof')return reachRoof(this,o.side)
    if(type==='return')return leaveRoof(this)
    if(type==='horn')this.horn()
    if(type==='exit'){
      if(this.otherExit&&!this.room.shopDoors&&!o?.fieldEntrance&&!(this.room.shopExit&&o?.shopExit62))this.ui.exits()
      else this.leave(true,false,o)
    }
    if(type==='unit')return this.visit(o.door,o.tenant,'unit')
    if(type==='directory')this.ui.insideDirectory(o.food)
    if(type==='mallLift'){
      if(this.room?.balcony?.elevators?.go(this.player))this.sound.fx('beep')
      return
    }
    if(type==='lift'&&this.room.home.lift.call())this.sound.fx('beep')
    if(type==='mission'){
      if(this.goal.task==='fpv')return launchDrone(this)
      if(this.goal.task)return startChallenge(this)
      if(this.goal.duration)this.searching||=this.goal.duration
      else this.advance()
    }
    if(type==='shop'&&this.atMissionShop){
      if(this.goal.interaction==='buy'){
        const sale=errandSale(this,this.goal)
        if(sale){
          const {item,paid,covered}=sale
          this.hint(item.title+' · −'+rub(paid)+(covered?' · Остаток за счёт таксопарка':''),3500)
        }else{
          const t=venue(this.tenant),price=Math.min(250,t.price||90),paid=Math.min(this.money,price)
          this.money-=paid
          this.inventory[t.item||'Покупка по заданию']=(this.inventory[t.item||'Покупка по заданию']||0)+1
          this.hint(paid<price?'Остаток запишут на диспетчерскую':'Покупка · −'+rub(paid))
        }
        this.sound.fx('cash')
      }
      this.advance()
    }
    if(type==='stash')stashReward(this,o)
    if(type==='talk'&&!this.life.talk(o))this.hint('Сейчас не до разговора')
    if(type==='streetFood')return this.visit(o,o.tenants[0],'street')
    if(type==='door'){
      const delay=entryDelay(this)
      if(delay)return this.hint(delay)
      if(o.retailEntry)this.visit(o,o.retailEntry.tenant)
      else if(o.tenants.length>1)this.ui.directory(o)
      else this.visit(o,o.tenants[0]??{name:o.label,type:o.theme==='retail'?'shop':o.theme})
    }
    if(type==='counter')this.ui.counter()
    if(type==='photo')this.openCamera()
    if(type==='departures')return this.ui.departures(o)
    if(type==='bus')this.bus()
    if(type==='bike')this.ride()
  }
  bus(){
    if(this.player.passenger?.netRide)return this.net.leavePassenger()
    if(this.hire?.paid)return stopCab(this)
    const p=this.player
    if(p.passenger){
      const bus=p.passenger,dest=this.life.disembark(bus)
      if(!dest)return this.hint('Подождите открытия дверей')
      Object.assign(p,dest,{speed:0,passenger:null})
      this.cameraYaw=p.yaw;this.pitch=.113;this.hint('Остановка · '+this.world.location(p.x,p.z).street)
      leaveJourney(this.life,p,bus)
    }else{
      if(this.money<40)return this.hint('На проезд нужно 40 ₽')
      if(this.life.wanted)return this.hint('Сначала уйдите от погони')
      p.passenger=this.life.board(p)
      if(!p.passenger)return
      this.pitch=this.inCabin?.118:.206;this.cameraYaw=p.passenger.yaw
      Object.assign(p,point(p.passenger));this.weapon=0;this.money-=40
      boardJourney(this.life,p)
    }
    this.sound.fx('enter')
    this.save()
  }
  changeView(){
    if(this.eyeAllowed&&!this.paused){
      this.firstPerson=!this.firstPerson
      if(this.firstPerson&&!this.player.scooter)this.player.yaw=this.cameraYaw
      this.pitch=clamp(this.pitch,-.424,.453)
      this.lookAt=this.t
      this.sound.fx('click')
      this.save()
      return
    }
    const b=this.player.boat
    if(b&&!b.returning&&!b.transfer&&!b.change&&!this.paused){
      b.inside=!b.inside;this.pitch=b.inside?.067:.212
      this.cameraYaw=b.yaw;this.lookAt=this.t
      this.save()
      return
    }
    const c=this.player.rail?.coach||this.player.car||this.player.passenger
    if(!c||c.netRide||this.player.ride?.hero||this.dialogue||this.paused)return
    this.vehicleView=this.inCabin?'follow':'inside'
    this.pitch=this.inCabin?.118:.204
    this.cameraYaw=c.yaw
    this.lookAt=this.t
    this.save()
  }
  patrolLook(car,dt){
    const check=this.life.inspection
    const n=check?.officer
    if(!n||!['offer','check'].includes(check.phase)||this.t-this.lookAt<1.46||
       this.photo||Math.abs(car.speed)>.8)return false
    const dx=n.x-car.x,dz=n.z-car.z,cs=Math.cos(car.yaw),sn=Math.sin(car.yaw)
    const side=dx*cs+dz*sn,along=dx*sn-dz*cs
    // From outside the orbit is on the opposite side of the gaze.
    // Inside, follow the front window, with room for the officer's face.
    const van=car.variant===2,heavy=heavyFor(car)
    const yaw=this.inCabin?clamp(Math.atan2(side+.37,along-(van?1.19:.11)),-1.62,1.62):
      -Math.sign(side)*1.12
    const pitch=this.inCabin?(heavy?.16:van?.024:-.157):heavy?.255:.141
    const ease=1-Math.exp(-dt*3.1)
    this.cameraYaw+=wrap(car.yaw+yaw-this.cameraYaw)*ease
    this.pitch+=(pitch-this.pitch)*ease
    return true
  }
  cabinTurn(vehicle,from,dt){
    // Keep the eye fixed to the chassis through bends, even when looking
    // sideways. Ease the gaze back to the road after a short glance.
    const idle=this.t-this.lookAt>.95
    const offset=clamp(wrap(this.cameraYaw-from),-1.62,1.62)
    this.cameraYaw=vehicle.yaw+offset*(idle?Math.exp(-5.4*dt):1)
    if(idle)this.pitch+=(.118-this.pitch)*(1-Math.exp(-4.6*dt))
  }
  horn(){
    if(this.player.rail?.mode==='driver'){
      if(this.t<this.hornUntil)return
      this.hornUntil=this.t+1.23
      this.sound.train?.(this,this.player.rail.train,'depart')
      return
    }
    if(!this.player.car||this.t<this.hornUntil)return
    this.hornUntil=this.t+.43;this.sound.fx('horn')
    this.life.report('horn',this.player,0)
  }
  reverseRail(){
    const r=this.player.rail
    if(r?.mode!=='driver'||this.paused)return false
    if(!reverseTrain(r.train)){
      this.hint(r.train.doors?'Дождитесь закрытия дверей':'Для смены кабины остановитесь')
      return false
    }
    r.coach=r.train.coaches[r.train.dir===1?0:1]
    stepRail(this,0)
    this.cameraYaw=r.coach.yaw;this.lookAt=this.t
    this.pitch=this.inCabin?.14:.24
    this.sound.fx('click')
    this.hint('Смена кабины · '+(r.train.dir===1?'на запад':'на восток'))
    this.save()
    return true
  }
  rideBike(s){
    const p=this.player
    if(p.scooter){
      if(!this.life.leaveScooter(p))return
      this.pitch=.114
    }else{
      const steal=!!s.rider
      const price=!steal&&s.kind==='scooter'?30:0
      if(this.money<price)return this.hint('Прокат стоит 30 ₽')
      if(!this.life.takeScooter(p,s))return
      s.rental=price>0
      if(!steal&&s.kind==='motorcycle'&&!s.returned)this.life.report('theft',s,1)
      this.money-=price
      this.cover=this.lockAim=this.aiming=false
      this.weapon=this.reloadUntil=0
      this.cameraYaw=p.yaw;this.pitch=.197;this.lookAt=this.t
      p.y=p.vy=0;p.swing=null
      const speed=s.kind==='scooter'?' · до '+Math.round(s.limit*3.6)+' км/ч':''
      this.hint(s.name+(price?' · −30 ₽':'')+speed,1850)
    }
    this.input?.clear()
    this.sound.fx('click')
    this.save()
  }
  ride(){
    if(this.net?.dead)return
    if(this.player.passenger?.netRide)return this.net.leavePassenger()
    if(this.player.climb||this.player.support||this.player.descent)return null
    if(this.hire?.paid)return stopCab(this)
    if(atCab(this))return boardCab(this)
    if(this.player.rail)return railExit(this)
    if(this.wash)return cancelWash(this)
    if(this.filling)return detachPump(this)
    if(this.player.pullUp)return leaveBar(this)
    if(this.player.boat)return disembark(this)
    if(this.player.swimming)return boardTour(this)
    if(this.cinema)return exitCinema(this)
    if(this.player.terrace)return leaveRoof(this)
    if(this.player.wheelPass)return exitWheel(this)
    if(this.raid)return this.finishRaid()
    if(this.life.yielding)return
    const p=this.player
    if(this.room||this.dialogue||this.photo||this.enemies.length||p.ragdoll)return
    const target=this.rideTarget
    if(target?.host)return target.host.canBoard?this.net.boardPassenger():this.hint('Нет свободных мест')
    if(target?.kind==='rail')return boardRail(this)
    const bike=p.scooter||(target?.kind==='bike'&&target.vehicle)
    if(bike)return this.rideBike(bike)
    if(!p.car&&aboveStreet(this.world,p))return
    if(p.passenger||target?.kind==='bus')return this.bus()
    const startYaw=this.cameraYaw,startPitch=this.pitch
    if(!p.car){
      const c=target?.vehicle
      if(!c)return this.hint('Подойдите к остановившейся машине')
      if(this.cabJob&&this.fareCar&&this.fareCar!==c)return this.hint('Пассажир ждёт в вашей машине')
      if(c.fire)return this.hint('Машина горит. Ищите другую.')
      if(this.passengers>1&&heavyFor(c))return this.hint('В кабине одно пассажирское место. Группе нужна легковая машина.')
      if(!this.life.carDoor(p,c,true))return this.hint('У передних дверей тесно. Дождитесь свободного прохода.')
      if(!c.owned&&!c.borrowed){
        this.life.report('theft',c,c.police?2:1,!!c.police)
        c.borrowed=true
      }
      this.borrowed=c.borrowed?c:null
      this.parking.release(c)
      if(this.fareCar&&this.fareCar!==c)Object.assign(this.fareCar,{fares:[],passengers:0,pendingSeats:0,waitingPassengers:0})
      this.fareCar=this.passengers?c:null
      Object.assign(c,{driven:true,uncrewed:false,parked:false,speed:0,siren:false,passengers:this.passengers,fares:this.fares})
      this.life.seatFares(c)
      matchDeck(this.world,c)
      Object.assign(p,point(c),{car:c,y:0,speed:0,vy:0,blocking:false,dodge:0,swing:null})
      if(this.pin?.vehicle){this.pin=null;this.plan()}
      this.weapon=this.reloadUntil=0;this.aiming=this.cover=this.lockAim=false
      this.hint(carName(c),2100)
      this.pitch=this.vehicleView==='inside'?.118:heavyFor(c)?.297:.229;this.cameraYaw=c.yaw
      this.lookAt=this.t
    }else{
      const c=p.car
      if(Math.abs(c.speed)>3&&!c.fire&&c.hp)return this.hint('Притормозите для выхода')
      if(c.seized){
        if(c.busEvac&&!c.fire&&c.hp)return this.hint('Дождитесь выхода пассажиров')
        const step=transitExit(this,c)
        if(!step&&!c.fire&&c.hp)return this.hint('Двери заблокированы. Отъедьте чуть дальше.')
        const side=c.yaw+Math.PI/2
        Object.assign(c,{speed:0,driven:false,parked:true,uncrewed:true,doorsOpen:true,busEvac:null})
        Object.assign(p,step||this.world.safe(c.x+2.42*Math.sin(side),c.z-2.42*Math.cos(side)),{car:null,y:0,speed:0,yaw:side})
        p.ground=this.world.floor?.(p.x,p.z,c.ground||0)||0
        this.pitch=.123;this.cameraYaw=side
        this.sound.fx('enter');this.save()
        return
      }
      let dest=null
      // Probe the narrow gap between parked cars before falling back to
      // the ends of the vehicle or a wider opening on the other side.
      for(const key of [0,1]){
        const v=doorPoint(c,key,.474)
        if(this.open(v.x,v.z)){dest=v;break}
      }
      const size=heavyFor(c)
      const doors=size?[[-2.06,-size.eye[2]],[2.06,-size.eye[2]],[-2.05,0],[2.05,0],[0,-size.length*.5-.91],[0,size.length*.5+.91]]: [[-1.6,.25],[1.6,.25],[-1.71,-.92],[1.71,-.92],[0,-3.22],[0,3.22]]
      if(!dest)for(const [side,forward] of doors){
        const x=p.x+side*Math.cos(p.yaw)+forward*Math.sin(p.yaw)
        const z=p.z+side*Math.sin(p.yaw)-forward*Math.cos(p.yaw)
        if(this.open(x,z)){dest={x,z};break}
      }
      if(!dest&&c.hp>0&&!c.fire)return this.hint('Двери заблокированы. Отъедьте чуть дальше.')
      if(!this.life.carDoor(p,c,false,dest)&&c.hp&&!c.fire)
        return this.hint('Двери заблокированы. Отъедьте чуть дальше.')
      quietCab(this)
      Object.assign(c,{speed:0,driven:false,parked:true,passengers:c===this.fareCar?this.passengers:0})
      Object.assign(p,dest||this.world.safe(c.x+2,c.z),{speed:0,car:null,yaw:p.ride?.hero?c.yaw+(p.ride.key?1:-1)*Math.PI*.5:this.cameraYaw})
      p.ground=this.world.floor?.(p.x,p.z,p.ground||0)||0
      this.pitch=.113
    }
    if(p.ride?.hero)Object.assign(p.ride,{startYaw,startPitch})
    this.sound.fx('enter');this.save()
  }
  entranceLabel(d,t,verb='Войти'){
    const info=closedAt(this,d,t)
    return (info?info.label:verb)+' · '+t.name
  }
  visit(d,t,mode='door',wait=false){
    if(mode==='unit'?!this.room:!!this.room)return false
    const info=closedAt(this,d,t)
    if(info){
      if(!wait)return this.ui.closed(d,t,mode,info)
      const blocked=waitingBlocked(this)
      if(blocked)return this.hint(blocked)
      advanceTime(this,info.wait)
      this.life.minutes=this.minutes
      this.life.day=this.day
      notifyParcels(this)
      this.save()
    }
    if(mode==='unit')return this.enterUnit({door:d,tenant:t})
    if(mode==='street')return this.ui.streetFood(d)
    // An open stall in a shared shop is a service point, not a second
    // building. The player can also reach the same stand from the aisle.
    if(t.marketUnit65&&d.tenants.includes(t)){
      // The order of tenants at the shared entrance belongs to saved
      // parcels. In particular at Meditsinskaya 11 Ozon predates Magnit.
      const market=d.tenants.find(shop=>shop.type==='supermarket')
      if(!market)return this.enter(d,t)
      this.enter(d,market)
      const unit=this.room?.portals?.find(p=>p.tenant===t)
      if(!unit)return
      Object.assign(this.player,{x:unit.x,z:unit.z,yaw:0})
      return this.enterUnit(unit)
    }
    if(t.hallStand&&d.tenants.includes(t)){
      this.enter(d,d.tenants[0])
      const spot=this.room?.objects?.find(o=>o.seller===t)
      if(spot&&!this.room.blocked(spot.x,spot.z,.39)){
        Object.assign(this.player,{x:spot.x,z:spot.z,yaw:spot.yaw})
        this.cameraYaw=spot.yaw
        this.hint(spot.prompt)
        this.save()
      }
      return
    }
    return this.enter(d,t)
  }
  enterUnit(unit){
    if(!this.room||this.raid||this.room.brawl||this.lobby||!this.room.directory?.some(u=>u.tenant===unit?.tenant&&u.door===unit.door))return false
    this.lobby={door:this.door,tenant:this.tenant,position:point(this.player)}
    this.room.dispose()
    this.enter(unit.door,unit.tenant,true)
    return true
  }
  enter(d,tenant,inside=false){
    if(this.missiles.length)return this.hint('Дождитесь взрыва')
    if(d.foodTruck)return this.ui.streetFood(d)
    if(!makeRoom)return waitForRoom(this,d,tenant)
    if(tenant.type==='residential')tenant=residence(d,{...tenant,floor:1})
    if(!inside)this.outside=point(this.player)
    const main=d.alternate!=null?this.world.doors[d.alternate]:null
    this.room=makeRoom(main?.tenants.includes(tenant)?main:d,tenant)
    this.door=d;this.tenant=tenant
    this.room.station?.attach(this)
    this.room.showPhoto?.(this.photos[0])
    this.subtitle=null;this.sound.stopVoice()
    resetRoomFight(this)
    this.aiming=this.lockAim=false;this.weapon=this.reloadUntil=0;this.effects.length=0
    const gate=this.room.shopDoors?.find(e=>e.door===d)
    const start=gate?gate.entry:this.room.shopExit?.door===d?this.room.shopExit.entry:
      this.room.fieldGate?.door===d?this.room.fieldGate.entry:this.room.start
    Object.assign(this.player,start,{speed:0,y:0,vy:0,ground:start.ground??0})
    this.cameraYaw=this.player.yaw;this.pitch=.1
    this.sound.fx('enter')
    if(!this.room.balcony&&!this.room.terraces&&!this.room.home)this.hint(tenant.name+' · '+venue(tenant).label)
    const q=this.goal
    if(!this.restoringRoom&&this.atMissionShop&&!q.interaction)this.advance()
    this.save()
  }
  floor(index){
    const lift=this.room?.home?.lift
    if(!lift?.select(index,this.player))return false
    this.player.speed=0
    this.sound.fx('beep')
    return true
  }
  changeFloor(index,byLift=false){
    const room=this.room,t=this.tenant,p=this.player
    if(!room?.home||index<1||index>t.levels||!Number.isInteger(index))return
    room.dispose()
    t.floor=index
    this.room=makeRoom(this.door,t)
    Object.assign(p,{ground:0,y:0,vy:0})
    if(byLift){
      const lift=this.room.home.lift
      Object.assign(p,{x:lift.center,z:lift.z,yaw:-Math.PI*.5,speed:0})
      this.cameraYaw=p.yaw
      this.pitch=.031
      lift.call()
      this.sound.fx('beep')
    }
    if(!byLift)this.hint('Этаж '+index,940)
  }
  leave(commit=true,street=false,via=null){
    if(!this.room||this.show||this.raid||this.cinema)return
    // A crime inside a tenant unit, like a robbery, continues at the mall's
    // street door. Recreating a calm lobby would strand the responding crew.
    if(this.lobby&&this.room.brawl&&this.life.alarm)street=true
    resetRoomFight(this)
    if(this.reception){
      if(!street)return backToDesk(this)
      this.reception.room.dispose()
      this.reception=null
    }
    const hall=this.lobby
    const alternate=this.room.home?.opposite?.door||this.otherExit
    const gate=this.room.shopDoors?.find(e=>e.door===via)
    const d=hall?.door||gate?.door||(alternate&&alternate===via?alternate:this.door)
    this.lobby=null
    this.room.dispose()
    if(hall&&!street){
      this.enter(hall.door,hall.tenant,true)
      Object.assign(this.player,hall.position)
      this.player.yaw=this.cameraYaw=wrap(hall.position.yaw+Math.PI)
      return
    }
    this.room=null;this.door=null;this.tenant=null
    const p=this.player
    const dest=this.world.safe(d.x+1.74*d.nx,d.z+1.74*d.nz)
    Object.assign(p,this.life.exitPoint(dest,d),{speed:0,y:0,vy:0,yaw:Math.atan2(d.nx,-d.nz)})
    p.ground=this.world.floor?.(p.x,p.z,d.stairs?.height||0)||0
    this.cameraYaw=p.yaw;this.pitch=.117;this.routeTo=null
    this.sound.fx('enter')
    if(commit)this.save()
  }
  roomLine(event){
    if(event?.text)this.line(event.actor||this.room.clerk,{speaker:event.role||'Сотрудник',text:event.text,voice:event.voice})
  }
  finishRaid(){
    if(!this.room||!this.raid)return
    const {wanted,id,sent}=this.raid
    const amount=this.raid.amount+(this.blues?networkRaid(this):0)
    raidExit(this)
    if(amount>0)this.robbed[id]=true
    this.money+=amount
    this.leave(false,true)
    this.post('Сработала сигнализация. '+this.world.location(this.player.x,this.player.z).street+' · к месту вызова направлен патруль.')
    if(!sent)this.life.report('robbery',this.player,wanted,true)
    this.sound.fx('alert')
    this.hint('Добыча '+rub(amount)+' · Скройтесь от полиции')
    this.save()
  }
  inside(dt,keys){
    if(this.reception&&leftInRoom(this)<.00001){
      backToDesk(this)
      return this.hint('Сутки закончились · Вы в холле')
    }
    if(this.life.wanted||this.life.pending||this.life.meeting)this.life.shelter?.(dt,this.outside)
    const room=this.room,clerk=room.clerk,p=this.player
    if(this.subtitle&&this.subtitle.end<this.t)this.subtitle=null
    if(clerk&&clerk.speaksUntil<this.t)clerk.speaking=false
    for(const n of room.visitors||[])if(n.speaksUntil<this.t)n.speaking=false
    if(room.home){
      const delta=room.home.stairs?.finish(p)
      if(delta)return this.changeFloor(this.tenant.floor+delta)
      const target=room.home.lift?.update(dt,p)
      if(target)return this.changeFloor(target,true)
    }
    const stop=room.balcony?.elevators?.update(dt,p)
    if(stop){
      this.sound.fx('beep')
      this.hint(stop)
    }
    warnStaff(this,dt)
    const event=room.update?.(dt,p,this.minutes)
    if(event?.text&&(!this.subtitle||this.raid))this.roomLine(event)
    // While guards are issuing commands the raid owns the target. Afterwards
    // a shot needs a real line of sight to glass or a responding officer.
    if(keys.fire&&isGun(this.weapon)&&(!this.raid||!this.raid.target&&
      (room.responders?.some(n=>n.hp>0)||sightCase(this)))){
      indoorShot(this)
    }
    if(this.raid)tickRaid(this,dt,keys,event)
    else if(isMelee(this.weapon)||room.brawl)indoorFight(this,dt,keys)
    if(this.room===room&&(room.brawl||this.raid))indoorResponse(this,dt)
    if(this.room===room)tickVisitorPanic(this,dt)
  }
  get till(){
    const t=this.tenant
    if(!t)return ''
    if(t.savedTill)return t.savedTill
    return Number.isFinite(t.x+t.z)?[t.x,t.z,t.tillName??t.name].join('|'):String(this.door?.retailEntry?.door?.id??this.door?.id)
  }
  get emptyTill(){
    // Earlier builds keyed one shared register by the external doorway.
    return !!(this.robbed[this.till]||this.robbed[this.door?.retailEntry?.door?.id??this.door?.id]||
      this.otherExit&&this.robbed[this.otherExit.id])
  }
  transaction(steal=false){
    if(!this.room||this.room.suite||this.cinema||this.dialogue||this.raid||this.player.ground>.5||this.room.alarm||dist(this.player,this.room.counter)>1.86)return
    const t=this.tenant,offer=venue(t)
    if(steal){
      if(this.life.wanted||this.life.pending)return this.hint('Дождитесь окончания розыска')
      if(!this.highest)return this.hint('Нужно найти оружие')
      if(!offer.loot)return this.hint('Здесь нет игровой кассы')
      const id=this.till
      if(this.emptyTill)return this.hint('Касса уже пуста')
      return startRaid(this,id,offer)
    }else{
      if(this.room.screen)return matinee(this)
      if(atDrama(this))return attend(this)
      if(offer.label==='Выдача заказов'||motorTitle(t))return this.ui?.counter?.()
      if(offer.category==='hotel')return checkIn(this)
      if(offer.category==='bank')return this.ui.bank()
      if(this.money<offer.price)return this.hint('Не хватает денег')
      this.roomLine(this.room.react?.('buy'))
      this.money-=offer.price
      if(offer.item)this.inventory[offer.item]=(this.inventory[offer.item]||0)+1
      this.player.hp=Math.min(100,this.player.hp+offer.heal)
      if(offer.category==='garage'&&t.type!=='car_wash'&&!offer.item)repairCar(this.car)
      this.hint((offer.item||'Готово')+(offer.price?' · −'+rub(offer.price):''))
      this.sound.fx('cash')
    }
    this.save()
  }
  openCamera(){
    if(this.player.swimming||this.player.boat)return this.hint('Сначала выберитесь на берег')
    const p=this.player
    if(p.ride?.hero||p.passenger||p.car||p.scooter||p.ragdoll||this.room||this.enemies.length)return this.hint('Сначала выйдите на улицу пешком')
    this.aiming=false;this.photo=true;this.zoom=50
    const q=this.goal
    if(!p.terrace&&!p.wheelPass&&q?.kind==='photo'&&dist(q,p)<=q.radius){
      this.cameraYaw=bearing(p,q)
      this.pitch=-Math.atan2(q.y-1.67-(p.ground||0)-(p.y||0)+(p.crouch||0)*.449,dist(q,p))
      this.zoom=q.id==='clock'||q.id==='d60-g3'?31:q.y<2?34:45
    }else{
      const card=nearbyFrame(this)||trainSubject(this)
      if(card){
        this.cameraYaw=bearing(p,card)
        this.pitch=-Math.atan2(card.y-1.67-(p.ground||0)-(p.y||0)+(p.crouch||0)*.449,dist(card,p))
        this.zoom=card.zoom
      }
    }
    this.input?.clear()
  }
  shotReady(){return shotStatus(this)==='ready'}
  shootPhoto(){
    if(!this.photo)return
    const status=shotStatus(this)
    this.sound.fx('shutter')
    const frame=(!status||status==='far')&&frameStatus(this)
    const issue=frame?.status==='ready'?frame.id:null
    const train=(!status||status==='far')&&!frame&&trainFrame(this)
    this.stamp=null
    const pic=this.snapshot(!!issue)
    this.photos.unshift({pic,label:this.player.terrace?.door===7536?'Седьмое небо · 17-й этаж':this.player.terrace?'Башня · смотровая № '+(this.player.terrace.side<0?'1':'2'):this.player.wheelPass?'Колесо обозрения · Центральный парк':this.world.location(this.player.x,this.player.z).street,at:this.minutes})
    this.photos.length=Math.min(8,this.photos.length)
    this.photo=false
    if(status==='ready'){this.advance();return}
    if(issue){
      this.photos[0].label=briefs[issue][0]
      if(fileFrame(this,issue,this.stamp||pic))return
    }
    if(train==='ready'&&printPhoto(this,pic))return
    const reason=frame?.status||train||status
    this.hint(reason?'Снимок в альбоме. '+photoHint[reason]+'.':'Снимок добавлен в альбом')
    this.save()
  }
  travel(q){
    if(!this.canTravel)return false
    const p=this.player
    const arrival=p.car&&q.service&&arriveByCar(this,q)
    let pos=q
    if(arrival){
      p.yaw=this.cameraYaw=arrival.yaw
      pos=arrival
    }else if(p.car){
      const road=this.world.nearest(q.x,q.z,640,s=>s.r.drive&&s.r.width>3)
      if(!road){this.hint('Рядом нет дороги');return false}
      pos=road
      const gate=Number.isInteger(q.gate)?archways[q.gate]:null
      p.yaw=this.cameraYaw=gate&&dist(q,gate.a)<8?gate.angle:Math.atan2(road.s.dx,-road.s.dz)
    }
    if(p.swimming)endSwim(p)
    resetParkour(p)
    Object.assign(p,arrival||this.world.safe(pos.x,pos.z,p.car?2.45:.51),{speed:0,vy:0,y:0,ground:0})
    if(p.car){
      Object.assign(p.car,point(p),{speed:0,slide:0,wheelAngle:0,yawRate:0})
      matchDeck(this.world,p.car);p.ground=p.car.ground||0
    }else{
      p.ground=this.world.floor(p.x,p.z,0)
      if(Number.isFinite(q.yaw))this.cameraYaw=p.yaw=q.yaw
      this.pitch=.18
    }
    this.life.reset()
    trackWood(this.world,p)
    this.fixtures.refresh(p)
    clearArrival(this,q.stop)
    const walk=p.car&&dist(p,q)>7
    this.pin=p.car&&q.service?{...q}:walk?{x:q.x,z:q.z,label:q.label}:null
    this.plan();this.save()
    if(arrival)this.hint('Плавно вперёд до жёлтой рамки на карте',2100)
    else if(p.car&&q.service)this.hint('Следуйте по линии к месту обслуживания')
    else this.hint(walk?'До цели пешком · '+Math.round(dist(p,q))+' м':q.label||'На месте')
    return true
  }
  callCar(key=this.currentCar,paint){
    const p=this.player,entry=vehicleEntry(key)
    const reject=message=>{this.hint(message);return false}
    if(this.hire){this.hint('Сначала завершите вызов такси');return false}
    if(!entry||p.boat||p.swimming||p.ride?.hero||p.wheelPass||this.room||this.life.wanted||this.life.inspection||p.car||p.scooter||p.passenger||this.enemies.length||this.dialogue||aboveStreet(this.world,p)||p.ragdoll||this.chase?.active)
      return reject('Подача машины сейчас недоступна')
    const {saved,price,active}=quote(this,entry)
    if(price>this.money)return reject('Недостаточно наличных')
    const color=saved?.color??(entry.palette.includes(paint)?paint:entry.shape.color)
    const next=active?this.car:restoredCar({...saved,...entry.shape,color})
    const dest=delivery(this,next)
    if(!dest)return reject(heavyFor(next)?'Подойдите к широкой улице':'Нет места для подачи. Подойдите к другой улице')
    if(!active){
      const index=this.life.cars.indexOf(this.car)
      this.garage[this.currentCar]=storeCar(this.car)
      if(index===-1)this.life.cars.push(next)
      else this.life.cars[index]=next
      delete this.garage[key]
      this.currentCar=key
      this.car=next
      this.money-=price
      if(price)this.sound.fx('cash')
    }
    Object.assign(next,dest,{speed:0,driven:false,parked:true,slide:0,wheelAngle:0,yawRate:0})
    if(next.hp<=0)repairCar(next)
    this.pin={x:dest.x,z:dest.z,label:entry.name,vehicle:true}
    this.plan();this.save()
    this.hint(entry.name+' · '+Math.round(this.route.length>1?this.route.slice(1).reduce((d,to,i)=>d+dist(this.route[i],to),0):dist(next,p))+' м')
    return true
  }
  knockdown(car,speed){
    const p=this.player
    if(!p||p.boat||p.swimming||p.ragdoll||p.car||p.passenger||this.room||p.ground>.3&&!this.world.roadDeck?.(p.x,p.z)||this.dialogue||this.safeUntil>this.t)return
    if(Math.abs(speed)<5.4){p.hitReaction=.29;return}
    const k=Math.sign(speed)
    this.hitDirection(car)
    this.input?.clear()
    this.cover=this.lockAim=this.aiming=this.photo=false
    this.weapon=this.searching=this.reloadUntil=0
    Object.assign(p,{y:0,vy:0,down:this.life.time+1.91,focus:false,trigger:0,swing:null,blocking:false,dodge:0})
    fall(p,k*Math.sin(car.yaw),-k*Math.cos(car.yaw),Math.abs(speed))
    this.sound.fx('crash')
  }
  settle(dt){
    const p=this.player
    simulate(p,dt,this.world,this.life)
    // If a vehicle traps the pelvis against a wall, pick the first open
    // shoulder rather than leaving the hero permanently unable to get up.
    if(p.ragdoll?.elapsed>4.65&&!p.ragdoll.recovering){
      for(const radius of [1,1.8,2.7,4.1,6.6])for(let i=0;i<16;i++){
        const a=i*Math.PI/8,x=p.x+radius*Math.sin(a),z=p.z-radius*Math.cos(a)
        if(!this.open(x,z))continue
        p.x=x;p.z=z;p.ragdoll.recovering=true;p.ragdoll.u=0
        return
      }
    }
    if(!p.ragdoll){
      this.safeUntil=this.t+.55
      this.dodgeAt=-1;p.speed=0;p.gesture='idle'
    }
  }
  hitDirection(source){
    this.underFire=this.t+1.18
    this.hitFrom=bearing(this.player,source)
  }
  damage(n){
    if(this.dialogue||(this.room&&!this.raid&&!this.room.brawl)||this.safeUntil>this.t)return
    if(this.drone)return
    if(this.blues?.difficulty==='hardcore')n*=1.35
    if(this.blues?.player.armor>0){
      const absorb=Math.min(n,this.blues.player.armor)
      this.blues.player.armor-=absorb;n-=absorb
    }
    this.player.hp=Math.max(0,this.player.hp-n)
    this.hurtUntil=this.t+.35
    this.lastDamage=this.t
  }
  recover(cause='Повтор'){
    if(this.net){
      if(this.life.arrest>=1){this.life.arrest=0;this.player.hp=0}
      if(this.player.hp<=0)this.net.damage()
      else this.hint(cause)
      return
    }
    this.missiles.length=this.blasts.length=0
    const p=this.player
    releaseRail(this)
    // End the old pursuit before requesting the replacement vehicle.
    // Otherwise an active chase blocks callCar and leaves the taxi at
    // the point of failure, possibly across the next target's path.
    if(this.hire){this.hire=null;p.passenger=null}
    const retryChase=!!this.chase
    this.chase?.dispose()
    this.chase=null
    this.life.dismiss()
    this.lostFare=null
    if(this.fareCar)Object.assign(this.fareCar,{fares:[],passengers:0,pendingSeats:0,waitingPassengers:0,waitForFares:0})
    this.fareCar=null
    if(p.swimming)endSwim(p)
    p.boat=null;p.shoreHint=null
    resetParkour(p)
    p.terrace=null;p.hidden=false;p.ride=null;p.ragdoll=null;p.gesture='idle';p.handsUp=0
    if(this.raid)raidExit(this)
    if(this.room)this.leave(false,true)
    if(p.car)Object.assign(p.car,{driven:false,speed:0,parked:true})
    const dest=this.free&&!this.campaign?.questId?(this.side?this.checkpoint:this.campaign.start):this.checkpoint||this.campaign.start
    Object.assign(p,this.world.safe(dest.x,dest.z,.42,dest.ground||0),{car:null,passenger:null,hp:100,speed:0,y:0,vy:0,yaw:dest.yaw||0,ground:dest.ground||0})
    this.safeUntil=this.t+2.25;this.underFire=0
    this.enemies=[];this.life.reset();this.fixtures.refresh(p)
    this.cameraYaw=p.yaw;this.pitch=.14
    this.lookAt=this.t
    this.reloadUntil=0
    this.pin=null
    const cost=cause==='Добровольная сдача'?Math.min(150,this.money):['Госпитализация','Задержание'].includes(cause)?Math.min(350,this.money):0
    this.money-=cost
    if(this.highest)this.rounds[this.highest]=Math.max(weapons[this.highest].clip,this.rounds[this.highest])
    if(this.passengers||dist(p,this.car)<3||retryChase||this.goal?.kind==='escape'||this.goal?.kind==='drive'||this.goal?.kind==='stop'){
      repairCar(this.car)
      this.callCar(this.passengers>1&&heavyFor(this.car)?'cab':this.currentCar)
      if(this.passengers&&dist(p,this.car)<100&&!(this.passengers>1&&heavyFor(this.car))){
        this.fareCar=this.car
        Object.assign(this.car,{passengers:this.passengers,fares:this.fares,pendingSeats:0,waitingPassengers:0,waitForFares:0})
      }
    }
    this.setup(true)
    this.save()
    this.hint(cause+' · Возврат к контрольной точке'+(cost?' · −'+rub(cost):''),4200)
  }
  open(x,z){
    if(this.room){
      if(this.room.blocked(x,z,.29,this.player.ground||0))return false
      for(const v of [this.room.clerk,...(this.room.guards||[]),...(this.room.responders||[]),...(this.room.visitors||[])]){
        if(!v||v.hp<=0||v.offstage||v.hidden||Math.abs((v.ground||0)-(this.player.ground||0))>.55)continue
        if((this.room.brawl||v.police)&&dist(v,this.room.exit)<1.5)continue
        const d=(v.x-x)**2+(v.z-z)**2
        if(d<.46**2&&d<=(v.x-this.player.x)**2+(v.z-this.player.z)**2)return false
      }
      return true
    }
    const ground=this.player.ground||0
    const next=this.world.floor?.(x,z,ground)||0
    if(Math.abs(next-ground)>.44)return false
    if(next<0&&!walkableBank(this.world,x,z))return false
    if(this.world.blocked(x,z,.33,ground)&&!(next< -2.41&&this.world.wet(x,z,.33)&&!this.world.blocked(x,z,0,ground)))return false
    if(touchesTrain(this.life,x,z,.33,next))return false
    if(this.enemies?.length)for(const n of this.enemies){
      if(n.hp<=0||Math.abs((n.ground||0)-next)>.94)continue
      const d=(n.x-x)**2+(n.z-z)**2
      if(d<.74**2&&d<(n.x-this.player.x)**2+(n.z-this.player.z)**2)return false
    }
    const obstacle=next<=2.65&&this.fixtures.at(x,z,.28)
    if(obstacle&&!(obstacle.bridgeLamp&&next< -1.5))return false
    return !this.life.cars.some(c=>Math.abs((c.ground||0)-next)<=2.65&&touchesCar(c,x,z,.275))
  }
  dodge(side){dodge(this,side)}
  takeCover(){
    const p=this.player
    if(p.ride?.hero||p.passenger||p.scooter||p.car||!isGun(this.weapon)||this.dialogue||this.room||this.photo)return
    this.cover=!this.cover;this.lockAim=this.aiming=false;this.raiseShot=null
    this.hint(this.cover?'Пригнулись · Для выстрела герой привстанет':'В полный рост',1750)
  }
  go(dt,keys){
    const p=this.player
    if(p.ride?.hero||p.passenger)return
    if(p.boat)return pedal(this,dt,keys)
    if(p.swimming)return swim(this,dt,keys)
    if(p.scooter){
      const impact=this.life.rideScooter(p,keys,dt)
      if(impact>3.1)this.sound.fx('crash')
      if(!p.scooter)return
      if(this.t-this.lookAt>.86){
        this.cameraYaw+=wrap(p.yaw-this.cameraYaw)*(1-Math.exp(-dt*(3.46+Math.min(3,p.speed*.18))))
        this.pitch+=(.168-this.pitch)*dt*3.1
      }
      return
    }
    if(this.room?.home?.lift?.target||this.room?.balcony?.elevators?.riding){p.speed=0;return}
    if(p.car){
      const c=p.car,from=c.yaw
      const trolley=manualTrolley(c),powered=trolley&&!!c.wireContact&&!c.wireRaise
      const impact=driveCar(c,this.wash||this.filling||c.waitForFares>0||c.busEvac?{gas:0,handbrake:true}:practiceInput(this,keys),dt,this.world,this.life,reservePower(this,c))
      matchDeck(this.world,c)
      if(trolley){
        const ready=updateTrolley(this.world,c)
        if(!ready)c.engineLoad=0
        if(!c.busEvac&&!c.fire&&c.hp>0){
          if(!c.wireContact&&(powered||keys.gas&&c.wireWarnAt==null)&&this.t>=(c.wireWarnAt||0)){
            this.hint(Math.abs(c.speed)>.3?'Штанги сошли · Вернитесь под провода накатом':
              'Нет контакта с проводами · Троллейбус не тронется',3500)
            c.wireWarnAt=this.t+4
          }else if(!powered&&ready)this.hint('Штанги на проводах · Тяга восстановлена',2400)
        }
      }
      roadSpray(c,dt,this.rain,this.weather.wet)
      travel(this,c,dt)
      Object.assign(p,point(c),{speed:c.speed})
      if(impact>3.5){
        this.sound.fx('crash')
        if(impact>10)this.damage(Math.min(42,(impact-10)*1.6))
        if(c.hitCar)crashReport(this.life,c.hitCar,impact,c)
      }
      if(c.fire)this.damage(12*dt)
      if(this.patrolLook(c,dt))return
      if(this.inCabin)this.cabinTurn(c,from,dt)
      else if(this.t-this.lookAt>1.33){
        const rate=2.67+Math.min(2.42,Math.abs(c.speed)*.103)
        this.cameraYaw+=wrap(p.yaw-this.cameraYaw)*(1-Math.exp(-rate*dt))
        this.pitch+=((this.practice?.48:heavyFor(c)?.298:.204)-this.pitch)*dt*3
      }
      return
    }
    if(p.climb)return tickClimb(this,dt)
    const {forward=0,side=0}=keys
    const length=Math.hypot(forward,side)
    const v=footSpeed(keys,this.room,this.aiming)*Math.min(1,length)
    const nextYaw=this.cameraYaw+Math.atan2(side,forward)
    const dx=Math.sin(nextYaw)*v*dt,dz=-Math.cos(nextYaw)*v*dt
    const bx=p.x,bz=p.z
    if(v>.01&&shoreStep(this,p.x+dx,p.z+dz))return
    const airborne=p.y>0
    if(!airborne&&p.vy>0){
      if(beginClimb(this,v>.01?nextYaw:this.cameraYaw,v))return
      p.grabCheck=p.vy-1.6
      playJump(this,p.vy)
    }else if(airborne&&p.vy>-.5&&p.vy<=p.grabCheck&&v>1){
      p.grabCheck=p.vy-1.6
      if(beginClimb(this,nextYaw,v,true))return
    }
    const above=p.support||p.descent
    if(above)walkAbove(this,dt,dx,dz)
    else if(v>.01){
      if(!this.room&&p.ground<0&&dx&&dz&&this.open(p.x+dx,p.z+dz)){
        p.x+=dx;p.z+=dz
      }else{
        if(dx&&this.open(p.x+dx,p.z))p.x+=dx
        if(dz&&this.open(p.x,p.z+dz))p.z+=dz
        if(!this.room&&(p.x===bx&&p.z===bz||stepClipsCar(this,bx,bz))){
          p.x=bx;p.z=bz
          walkPast(this,dx,dz)
        }
      }
    }
    p.speed=Math.hypot(p.x-bx,p.z-bz)/dt
    if(!above)p.ground=this.room?(this.room.floor?.(p.x,p.z,p.ground||0)??0):this.world.floor?.(p.x,p.z,p.ground||0)||0
    if(p.shoreHint||!this.room&&p.ground<0)climbGuide(this,dt,v)
    if(this.eyeActive&&!p.swing)p.yaw=this.cameraYaw
    else if(this.aiming||this.photo||v>.01)p.yaw+=wrap((this.aiming||this.photo?this.cameraYaw:nextYaw)-p.yaw)*Math.min(1,dt*15)
    p.vy-=15*dt
    p.y=Math.max(0,p.y+p.vy*dt)
    if(!p.y){
      if(airborne)playJump(this,p.vy)
      p.vy=0
    }
  }
  step(dt,keys){
    this.t+=dt
    const p=this.player,d=this.dialogue,life=this.life
    if(this.drone){tickScene(this,dt);return flyDrone(this,dt,keys)}
    if(this.wash)washStep(this,dt,keys)
    if(this.filling)fillingStep(this,dt,keys)
    if(d){
      if(this.directFeed)departFeed(this,dt)
      if(this.show)tickShow(this,dt)
      else if(this.edition&&!this.directFeed&&!p.ride?.hero)tickScene(this,dt)
      else boardingDuringLine(life,p,dt)
      const elapsed=this.t-this.lineStart
      if(this.settings.auto&&!d.options&&((!this.sound.speaking&&elapsed>Math.max(2.2,d.text.length*.061+.58))||elapsed>Math.max(14,d.text.length*.16)))this.advance()
      return
    }
    if(this.cinema)return tickCinema(this,dt)
    if(this.recoil)settleSight(this,dt)
    if(this.findOpponent){
      if(keys.fire)this.findOpponent=null
      else turnToFight(this,dt)
    }
    const oldMinute=Math.floor(this.minutes)
    advanceTime(this,dt*.47)
    if(this.parcelOrders?.length&&Math.floor(this.minutes)!==oldMinute)notifyParcels(this)
    checkStreet(this)
    p.handsUp=clamp((p.handsUp||0)+(life.yielding?3.6:-4.8)*dt,0,1)
    if(life.yielding||p.ride?.hero)keys={}
    if(p.climb&&!p.ragdoll){tickClimb(this,dt);keys={}}
    else if(p.pullUp){barStep(this,dt);keys={}}
    else if(p.terrace)promenade(this,dt,keys)
    else if(p.wheelPass)rideWheel(this)
    else if(p.ride?.hero){
      if(p.car?.fire)this.damage(12*dt)
    }
    else if(p.ragdoll)this.settle(dt)
    else if(p.caseReach&&reachStep(this,dt))keys={}
    else if(p.rail){if(p.rail.driver)trainControl(p.rail.train,keys)}
    else if(p.boat||p.swimming)this.go(dt,keys)
    else this.go(dt,position(this,this.raid?.target?{}:keys,dt))
    if(this.raid)p.focus=true
    equipStep(this,dt,keys)
    p.eyes=this.eyeActive
    p.aimPitch=this.pitch
    if(this.effects.length)this.effects=this.effects.filter(e=>this.t-e.when<.76)
    if(this.reloadUntil&&this.t>=this.reloadUntil){
      const id=this.weapon,add=Math.min(weapons[id].clip-this.clip[id],this.rounds[id])
      this.rounds[id]-=add;this.clip[id]+=add
      this.reloadUntil=0;this.sound.fx('click')
    }
    if(this.room){
      this.inside(dt,keys)
      updateDrops(this)
      if(this.nextSave<this.t){this.save();this.nextSave=this.t+4}
      return
    }
    riverLife(this,dt)
    this.fixtures.refresh(p)
    this.fixtures.tick(dt,life)
    life.minutes=this.minutes
    life.day=this.day
    life.rain=this.rain
    life.roadWater=this.weather.wet
    p.armed=this.weapon>0&&!p.car
    p.hidden=!!(p.boat&&!p.boat.tour||p.terrace||p.wheelPass?.aboard)
    this.stage()
    this.viewRanges()
    if(this.cabJob&&!this.side.step)life.customerAt?.(this.goal,this.cabJob.client.variant)
    staffDuty(this,person)
    life.update(dt,p)
    if(this.blues){
      tickNetwork(this,dt)
      if(!this.life.wanted&&!this.enemies.length&&!this.chase?.active)this.campaign.listen(this)
    }
    if(this.missiles.length||this.blasts.length||this.emptyHandAt)updateThrows(this,dt)
    if(this.hire)stepCab(this,dt)
    if(p.rail||this.awaitRail){
      const before=p.yaw,mode=p.rail?.mode
      stepRail(this,dt)
      if(p.rail&&mode===p.rail.mode&&(mode==='passenger'||mode==='driver')){
        if(this.inCabin)this.cabinTurn(p.rail.coach,before,dt)
        else if(this.t-this.lookAt>1.47){
          this.cameraYaw+=wrap(p.rail.train.yaw-this.cameraYaw)*(1-Math.exp(-dt*2.7))
          this.pitch+=(.26-this.pitch)*(1-Math.exp(-dt*1.76))
        }
      }
    }
    if(this.practice)practiceStep(this,dt)
    if(this.cabJob)bookingStep(this,dt)
    if(this.lostFare){this.recover(this.lostFare);return}
    if(p.passenger&&!p.rail&&!p.passenger.netRide){
      const from=p.yaw
      Object.assign(p,point(p.passenger),{speed:p.passenger.speed})
      if(this.inCabin)this.cabinTurn(p.passenger,from,dt)
      else if(this.t-this.lookAt>1.45)this.cameraYaw+=wrap(p.yaw-this.cameraYaw)*Math.min(1,dt*2)
    }
    if(life.journey){
      tickJourney(life,p,this.pin)
      if(!life.journey)this.plan()
    }
    this.closestSiren=Infinity
    for(const c of life.cars)if(c.siren)this.closestSiren=Math.min(this.closestSiren,dist(c,p))
    for(const n of life.people)if(n.speaksUntil<this.t)n.speaking=false
    if(life.meeting?.person.speaksUntil<this.t)life.meeting.person.speaking=false
    if(this.subtitle&&(this.subtitle.end<this.t||this.subtitle.origin&&!listen(this,this.subtitle.origin)))this.subtitle=null
    talkOnRoad(this,dt)
    if(p.pullUp||p.climb)return
    if(p.wheelPass||p.terrace||p.boat){
      if(this.nextSave<this.t){this.save();this.nextSave=this.t+4}
      return
    }
    if(p.hp<=0||life.arrest>=1){this.recover(p.hp<=0?'Госпитализация':life.yielding?'Добровольная сдача':'Задержание');return}
    if(!this.net&&p.hp<45&&this.t>(this.lastDamage||0)+8)p.hp=Math.min(45,p.hp+dt*4)
    // On a touch device, holding an automatic trigger through the cut
    // between waves should not empty a magazine into passing traffic.
    if(!keys.fire||!this.combat?.moreAt)this.waitForTrigger=false
    if(!keys.fire)this.throwHeld=false
    if(triggerReady(this,keys.fire)&&!this.throwHeld)attack(this)
    tickFight(this,dt)
    updateDrops(this)
    if(this.directFeed)departFeed(this,dt)
    const q=this.goal
    if(q){
      if(q.kind==='inspect')hearEvidence(this,q)
      // Stop and pickup triggers must wait for the animated driver to sit
      // down. Keep the chase clock ticking during a change of vehicle.
      if(this.chase){
        const started=this.chase.active
        const status=this.chase.update(dt,p)
        if(status==='lost'){this.recover(this.chase.reason);return}
        if(status==='done'){this.advance();return}
        if(this.chase.active&&!started){
          this.pin=null;this.plan()
          this.hint(this.chase.mode==='tail'?'Держитесь в 16–100 м от цели':this.chase.hint,2300)
        }
        if(!this.pin&&this.routeEnd&&this.chaseRouteAt<=this.t&&dist(this.routeEnd,this.chase.target)>19){
          this.plan();this.chaseRouteAt=this.t+.93
        }
      }
      if(q.callout&&this.calledAt!==q.id&&dist(q,p)<20){
        this.calledAt=q.id
        this.line(null,q.callout)
      }
      if(q.fragile&&p.car&&p.car.hp<this.cargoHealth-33){this.recover('Груз повреждён');return}
      if(this.remaining>0&&(this.remaining-=dt)<=0){this.recover('Время вышло');return}
      if(this.searching){
        if(p.swimming||dist(p,q)>q.radius||p.car||p.scooter)this.searching=0
        else if((this.searching-=dt)<=0){this.advance();return}
      }
      if(p.ride?.hero)return
      if(q.kind==='escape'&&!life.wanted)this.advance()
      else if(!this.cabJob&&dist(p,q)<=q.radius){
        if(q.stolen&&p.car?.owned){if(this.t>(this.warnCar||0)){this.hint('Нужна чужая машина');this.warnCar=this.t+4};return}
        if(p.car&&(q.kind==='drive'||(q.kind==='stop'&&!this.shortOfSeats&&Math.abs(p.speed)<1.64)))this.advance()
      }
    }
    const turn=this.vehicleTurn
    if(turn&&dist(p,turn)<1.55){
      // Avoid cutting diagonally through a wall just before a passage.
      const next=this.route[2]
      if(!next||dist(p,turn)<.41||visible(this.world,p,next,Math.max(.25,dist(p,next)/64)))this.route.shift()
    }
    if(this.pin&&!this.pin.vehicle&&!p.passenger&&dist(p,this.pin)<(this.pin.service?1.64:4)){this.pin=null;this.hint('Вы на месте',1500)}
    if(this.partner&&this.partner!==life.meeting?.person)this.partner.yaw=bearing(this.partner,p)
    const recalc=this.pin?.service&&dist(p,this.pin)<105?4.25:p.car?34:15
    if(this.routeTo!==this.target||!this.routeStart||dist(p,this.routeStart)>recalc)this.plan()
    if(this.nextSave<this.t){this.save();this.nextSave=this.t+4}
  }
}

function counterAction(t){
  const v=venue(t)
  if(v.label==='Выдача заказов')return v.label
  if(v.category==='bar'||v.category==='cafe')return 'Посмотреть меню'
  if(v.category==='grocery')return 'Выбрать продукты'
  if(hasLocalGoods(t,v))return 'Выбрать товары'
  return v.action
}
