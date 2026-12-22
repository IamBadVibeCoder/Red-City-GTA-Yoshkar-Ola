import {notes} from '../story/platform-postcards.js'
import {calendar as show,invitePhotographer,validPrint} from '../station-frame.js'
import {stationVoice} from '../story/station.js'
import {nearby} from './refreshment.js'
import {connection} from './station-boarding.js'

const album='Акварель «Палыч»',tape='Кассета «Последний рейс»'
const oldAddress='Старый автовокзал · Кокшайский проезд, 19'
const duration={ask:1.55,wait:1.45,last:6.14,portrait:4.39,driver:4.62,copy:5.09,chuckle:5.2,moscow:4.53,album:2.79,tape:2.79,frame:3.47,print:3.93}
const previous=(g,id)=>g.inventory[id]===1
function safeState(slot){
  return Number.isInteger(slot)&&slot>=0&&slot<3?slot:0
}

export function stationLife(r,plan){
  const {board,traveller,pickup,radio,postcard,table,frame}=plan
  const rail=r.profile.code==='yanalova'
  const field=rail?'rail':'bus'
  const reward=rail?album:tape
  const getName=rail?'Катя':'Палыч'
  const objects=r.objects??=[]
  let g,story={},cut=null,shot=0,age=0,hold=0,voiceActor,announced,stage=0,invited=false
  let note='',selected=false,talked=false,visited=false,viewed=false
  const station=r.station={board,get framed(){return shot>0},defer(text){note=text},
    get guide(){
      if(!g||g.atMissionShop||g.room?.station!==station||g.raid||g.room.alarm)return
      if(traveller){
        if(stage===1)return {point:pickup,label:rail?'Найдите альбом у камеры хранения':'Справа от касс · бюро находок'}
        if(stage===2)return {point:traveller,label:rail?'Верните Кате альбом':'Отдайте кассету Палычу'}
        if(g.goal)return
        if(stage===0)return {point:traveller,label:rail?'Катя у мольберта':'Палыч с термосом'}
        if(talked){
          const label=previous(g,show)?'Прогуляйтесь по вокзалу':
            !previous(g,tape)?'Палыч · автовокзал на Ленинском, 4А':
            !previous(g,album)?'Катя · вокзал на Яналова, 3':'Выставка · Кокшайский проезд, 19'
          return {point:g.room.exit,label}
        }
      }else if(!g.goal){
        if(postcard&&!previous(g,'Открытка · '+r.tenant.name))
          return {point:postcard,label:'Открытка станции · на левой стене'}
        if(radio){
          if(previous(g,show)){
            if(!viewed&&frame&&!story.forKate)return {point:frame,label:story.printShot?'Ваш снимок на выставке':'Дело для фотографа · стенд справа'}
            return {point:g.room.exit,label:story.forKate?'Первый путь · Снимки → Путевые заметки':'«Два вокзала» · выставка открыта'}
          }
          if(previous(g,tape)&&previous(g,album))return {point:radio,label:'Включите магнитофон у портрета'}
          if(!visited)return {point:g.room.counter,label:'Выставка · спросите смотрителя'}
          const label=!previous(g,album)?'Катя · вокзал на Яналова, 3':'Палыч · автовокзал на Ленинском, 4А'
          return {point:g.room.exit,label}
        }
      }
    }}
  function point(name,o,title,read){
    const ob={x:o.x,z:o.z,ground:0,station:name,get prompt(){return title()},
      read(game){
        if(!nearby(game,game.room,ob)||game.room.station!==station)return ''
        if(!g)station.attach(game)
        if(g!==game||game.room.alarm)return ''
        return read()
      }}
    objects.push(ob)
    return ob
  }
  function focus(pov,seconds=3.12){
    if(selected&&cut!==pov){pickup.show(false);selected=false}
    cut=pov
    shot=seconds
    note=''
  }
  function release(){
    if(voiceActor&&voiceActor.speechClip===announced)voiceActor.speaking=false
    voiceActor=null
  }
  function say(id,n,pov){
    release()
    const line=stationVoice[id]
    hold=duration[id]??4.18
    announced=line.voice
    voiceActor=n
    g.line(n,line)
    if(g.subtitle)g.subtitle.end=g.t+hold
    if(n)n.speaksUntil=g.t+hold
    if(pov)focus(pov,hold-.09)
  }
  function handover(){
    talked=true
    if(!stage){
      story[field]=stage=1
      say(rail?'kate':'driver',traveller.actor,traveller.pov)
      g.post(rail?'Катя ищет альбом. Проверьте столик у светлых ячеек в правом крыле железнодорожного вокзала.':
        'Палыч ищет кассету. Бюро находок под жёлтой доской, справа от касс автовокзала на Ленинском.')
      g.save()
    }else if(stage===1)say(rail?'ribbon':'reels',traveller.actor,traveller.pov)
    else if(stage===2){
      stage=3
      delete story[field]
      g.inventory[reward]=1
      say(rail?'portrait':'copy',traveller.actor,traveller.pov)
      const post=g.post(reward+' · Для выставки на старом автовокзале. Смотритель ждёт и рисунок Кати с железнодорожного вокзала, и запись Палыча с Ленинского. '+oldAddress+'.')
      if(post)post.place=!previous(g,tape)?'2054':!previous(g,album)?'196':'306'
      g.sound.fx('cash')
      g.save()
      return reward+' · '+oldAddress
    }else say(rail?'paper':'chuckle',traveller.actor,traveller.pov)
    if(stage===3)return oldAddress
    return rail?'Ищите красную ленту у ячеек справа':'Ищите жёлтую доску справа от касс'
  }
  if(traveller){
    traveller.actor.stationGuest=true
    station.departure=connection(r.waiting[1],rail)
    const back=rail?'Верните альбом Кате у мольберта':'Верните кассету Палычу с термосом'
    const title=rail?'Альбом с лентой':'Кассета'
    point('traveller',traveller,()=>stage===2?'Отдать · '+title:'Поговорить · '+getName,handover)
    point('shelf',pickup,()=>stage===1?(rail?'Взять альбом':'Спросить о кассете'):(rail?'Камера хранения':'Бюро находок'),()=>{
      if(stage===3)return oldAddress
      if(!stage)return rail?'Чей-то альбом. Спросите девушку у мольберта слева.':'Здесь спрашивали про кассету. Палыч с термосом сидит в левом ряду.'
      if(stage===1){
        story[field]=stage=2
        say(rail?'album':'tape',g.player,pickup.pov)
        // Keep the prop in frame through the line about its mark, then
        // remove it once the player has lifted it or walks off.
        selected=true
        g.post(back+'. Это в левом ряду, ближе ко входу.')
        g.save()
      }
      return back
    })
  }
  function archive(){
    visited=true
    if(previous(g,show))return 'Собрано · '+show
    const a=previous(g,album),b=previous(g,tape)
    const id=a&&b?'keeperReady':a?'halfArt':b?'halfTape':'keeper'
    say(id,g.room.clerk,radio.keeper)
    return a&&b?'Включите магнитофон слева':a?'Палыч · автовокзал на Ленинском, 4А':
      b?'Катя · железнодорожный вокзал, Яналова, 3':'Ищите Катю на железнодорожном вокзале и Палыча на новом автовокзале'
  }
  if(radio){
    station.caretaker={prompt:'Спросить смотрителя',read(game){
      if(!nearby(game,game.room)||game.room.station!==station)return ''
      if(!g)station.attach(game)
      if(g!==game)return ''
      if(previous(g,show))say('after',g.room.clerk,radio.keeper)
      return archive()
    }}
    point('tape',radio,()=>g&&previous(g,show)?'Ещё раз · Последний рейс':'Включить магнитофон',()=>{
      if(!previous(g,album)||!previous(g,tape))return archive()
      const seen=previous(g,show)
      radio.play?.()
      say('last',null,radio.pov)
      if(!seen){
        g.inventory[show]=1
        g.post('Выставка «Два вокзала» открыта. На акварели отец Кати, водитель Николай Павлович. Объявление с кассеты читает её мама Лена. Для ещё одного кадра откройте «Снимки» → «Путевые заметки».')
        g.save()
      }
      return seen?'Голос диспетчера Лены':'+ '+show
    })
  }
  if(frame)point('frame',frame,()=>story.printShot?'Ваш снимок · Первый путь':'Стенд для снимка',()=>{
    if(!previous(g,show))return archive()
    viewed=true
    const printed=validPrint(story.printShot)
    if(!printed)invitePhotographer(g)
    say(printed?'print':'frame',g.room.clerk,frame.pov)
    return printed?'Первый путь · автор Даниил':'Снимите поезд с первого перрона. Метка в «Снимках» → «Путевые заметки».'
  })
  if(board?.service==='key'){
    const stub='Билетик «Ключевая»'
    station.caretaker={get prompt(){return g&&previous(g,stub)?'Проверить оттиск':'Поставить штамп'},read(game){
      if(!nearby(game,game.room)||game.room.station!==station)return ''
      if(!g)station.attach(game)
      if(g!==game||Math.hypot(game.room.counter.x-g.player.x,game.room.counter.z-g.player.z)>1.12)return ''
      if(previous(g,stub))return '«Путевые заметки» · на память. Посадка в Куяре.'
      g.inventory[stub]=1
      g.sound.fx('click')
      g.save()
      return '+ '+stub+' · сувенир со штампом'
    }}
  }
  if(table){
    point('timetable',table,()=>board.service==='key'?'Отправления из Куяра':'Ближайшее отправление',()=>{
      board.tick(g.minutes,g.day)
      focus(table.pov,3.98)
      return board.message
    })
  }
  if(postcard){
    const name=r.tenant.name
    point('postcard',postcard,()=>'Прочесть открытку',()=>{
      const key='Открытка · '+name
      focus(postcard.pov,3.57)
      if(!previous(g,key)&&Object.hasOwn(notes,name)){
        g.inventory[key]=1
        g.sound.fx('click')
        const count=Object.keys(notes).filter(x=>previous(g,'Открытка · '+x)).length
        g.post(key+' · '+count+' из 4. Путевые заметки есть на станциях Нолька, Аксаматово, Куяр и Ключевая.')
        if(count===4)g.inventory['Набор «Четыре станции»']=1
        g.save()
      }
      return '«'+notes[name]+'»'
    })
  }
  r.drill=(camera,p)=>{
    if(!g||!cut||!shot||p.speed>1.31||p.ragdoll||g.room?.alarm)return false
    const [x,y,z,u,v,w,fov]=cut
    camera.position.set(x,y,z)
    camera.lookAt(u,v,w)
    camera.fov=fov*Math.max(1,1.56/camera.aspect)
    return true
  }
  station.attach=game=>{
    g=game
    story=g.stationStories??={}
    stage=previous(g,reward)?3:safeState(story[field])
    pickup?.show?.(stage<2)
    radio?.show?.(previous(g,album))
    if(frame&&validPrint(story.printShot))frame.show?.(story.printShot)
    board?.tick(g.minutes,g.day)
  }
  let pa=7.17,heard=false,lastRun
  station.update=(dt,player,minutes,event)=>{
    board?.tick(minutes,g?.day)
    if(!g||g.room?.station!==station)return event
    station.departure?.update(dt,g.room,player)
    age+=dt
    hold=Math.max(0,hold-dt)
    shot=Math.max(0,shot-dt)
    if(player.speed>1.31||player.ragdoll)shot=0
    if(!hold)release()
    if(g.room.alarm||g.raid){shot=hold=0;note='';release();return event}
    if(!shot){
      if(selected){pickup.show(false);selected=false}
      if(note){g.hint(note,4100);note=''}
    }
    if(hold||g.subtitle||g.atMissionShop)return null
    if(traveller&&!stage&&!invited&&age>1.87&&Math.hypot(player.x-traveller.x,player.z-traveller.z)<3.15){
      invited=true
      say(rail?'ask':'wait',traveller.actor)
    }else if(board&&age>=pa){
      const trip=board.rows[0]
      if(trip.boarding)station.departure?.call(trip)
      if(trip.boarding&&trip.voice&&lastRun!==trip.clock){
        lastRun=trip.clock;heard=true
        say(trip.voice,null)
      }else if(!heard){
        heard=true
        if(traveller)say(field,null)
        else if(postcard)say('suburban',g.room.clerk)
      }
      pa=age+(hold?32:4)
    }
    return hold||shot||radio||postcard?null:event
  }
  station.dispose=()=>{
    release()
    g=null
  }
}
