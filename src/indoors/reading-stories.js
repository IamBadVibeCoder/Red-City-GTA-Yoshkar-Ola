import {css,text} from './press.js'
import {display} from './retail-fixtures.js'
import {casework,pile,black,paper} from './reading-fit.js'

// Clippings from a fictional local paper. The four lost-and-found notes
// should only make a promise if the corresponding object is still there.
const notes={
  columba:[5,'Записка. «Карта памяти выпала у остановки „%“. Там мой выпускной. Кто найдёт, отнесите карту в читальный зал».'],
  marsu:[4,'Записка. «Забыл объектив у остановки „%“. Нашедшему бесплатно сниму диплом. Когда защищу».'],
  wings:[6,'Клуб туристов. «Аптечку потеряли в десяти шагах от остановки „%“. Новый поход начнём с поисков».'],
  art28:[3,'Карандашом на полях. «У остановки „%“ выронил пачку квитанций. Не выбрасывайте, между ними заначка!»']
}
const city=[
  '«Вечерний двор». На Эшкинина спасли из лужи бумажный кораблик. Сухогруз «Алгебра, 7А» снова на плаву.',
  '«Подслушано в такси». — Довезёте по счётчику? — Конечно. — Тогда держите. У меня горячая вода не крутится.',
  '«Объявления». Найдена связка ключей с надписью «Моё». За первый час обратилось девять владельцев.',
  '«Бюро погоды». Осадки до вечера. Утром просим забрать свои зонты из кафе. Владельцам надоело по ним считать посетителей.',
  '«Доска объявлений». Меняю ящик яблок на ящик поменьше. Те же яблоки лесенкой положим.',
  '«Наш спорт». Победитель дворового кросса дважды пропустил поворот. Судьи уверены, что победы заслуживает его собака.',
  '«Ключи от города». Жених ждал у синих часов, невеста — у красных. С тех пор они говорят, что встретились на полпути к счастью.',
  '«Осенний рейс». Самый молчаливый попутчик сел на Советской. У вокзала я его разбудил. Это была моя куртка.',
  '«Ночной маршрут». На безлюдной остановке троллейбус открыл двери и впустил в салон целую стаю листьев.'
]
const stories={
  columba:'«Вторая смена». Ночью в библиотеке оживает буква Ё. По лестнице она катит две точки. Кто слышит, думает, что это сосед решил поиграть в бильярд.',
  marsu:'Из студенческой газеты. На вопрос «почему у вас одна тетрадь на весь курс?» староста ответил, что вторая хранится в архиве.',
  braille:'«Поймать октябрь». Положи на ладонь лист клёна и проведи пальцем по жилке. Так мы с бабушкой читали осень ещё до того, как я узнал буквы.',
  wings:'«Письма домой». Я узнал город по шагам. Ни на одной другой улице я не ускоряюсь так, как на Прохорова у твоего двора.',
  art28:'«Последний этюд». Краски замёрзли. Дорисовал Кокшагу остывшим чаем. Это единственный пейзаж, который у меня купили.',
  fil7:'«Летопись двора». Дед нашёл косяк с зарубками роста всех внуков. Дверь поменяли. Косяк по-прежнему стоит в огороде.',
  ruem:'«Письмо из Руэма». С мамой спорить бесполезно. На машине до города десять минут, на её «возьми картошки» — ещё сорок.',
  fil28:'«Клуб вязания». Всем трамваям города связали шарфы. У нас их нет, поэтому шарф носит председатель клуба.',
  fil19:'«Ключ от мира». Как-то раз я нашёл в книге старый билет. Маршрут стёрся, остался только пункт назначения. Домой.'
}

function clue(code,story,door){
  const note=notes[code]
  if(!note)return story
  const [type,caption]=note
  // Geography can change the deterministic cache selection. Bind each
  // clipping to one real, named stop in the current game. Preserve the same
  // clipping after re-entry, and retire it as soon as the item is picked up.
  return game=>{
    let target,stop,best=Infinity
    for(const a of game?.stashes||[]){
      if(a.type!==type)continue
      const gap=Math.hypot(door.x-a.x,door.z-a.z)
      if(gap>=best)continue
      for(const s of game.world.stops){
        if(!s.name||s.name==='Остановка'||Math.hypot(s.x-a.x,s.z-a.z)>12)continue
        target=a;stop=s;best=gap
        break
      }
    }
    return target&&!target.taken?caption.replace('%',()=>stop.name):story
  }
}

// A newspaper rack on the left of the public corridor, with two distinct
// short texts. Repeated HUD queries must not turn a page automatically.
export function newsstand(room){
  const {profile:p,width:w}=room
  const large=w>=13.3
  const x=large?-2.871:-2.571,z=large?.633:-.521
  const k=display(room,x,z,Math.PI/2)
  const tone=0x613524
  const pair=large?2:1,span=1.179
  for(let i=0;i<pair;i++)casework(k,(i-(pair-1)*.5)*span,-.181,span-.008,72+i,p,3,true)
  const mid=pair*.5*span
  k.box(tone,0,1.118,0,mid*2+.054,.049,.53)
  // Two pages of a small paper and a weighted bookmark.
  k.box(0x61202b,0,1.169,0,.732,.055,.481)
  k.box(paper,0,1.182,0,.71,.043,.47)
  k.label('newspaper',324,216,(c,W,H)=>{
    c.fillStyle=css(paper);c.fillRect(0,0,W,H)
    text(c,'Вечерний двор',W*.5,34,W-25,'bold 38px Georgia',black)
    c.fillStyle=css(tone);c.fillRect(13,62,W-26,3)
    text(c,'ЙОШКАР-ОЛА      2026',W*.5,79,W-32,'bold 13px Arial',tone)
    for(let i=0;i<3;i++)for(let j=0;j<20;j++)c.fillRect(16+i*99,96+j*5.31,j%7===6?53:86,2)
  },0,1.207,0,.709,.457,true,-Math.PI/2)
  k.box(0xc39535,.029,1.212,-.021,.013,.008,.412)
  for(const s of [-1,1])k.rod(0x5c3122,s*(mid-.074),1.264,-.151,.026,.29,.03)
  const title=p.braille?'Читаем вместе':'Местная пресса'
  k.box(p.accent,0,1.428,-.146,mid*2,.213,.051)
  k.label('press-sign',294,48,(c,W,H)=>{
    c.fillStyle=css(p.accent);c.fillRect(0,0,W,H)
    text(c,title,W*.5,H*.536,W-26,'bold 29px Georgia')
  },0,1.428,-.114,Math.min(mid*2,1.45),.212,false)
  if(large){
    pile(k,.754,1.148,.051,9,2)
    pile(k,-.703,1.148,.004,21,3)
  }
  k.block(0,0,mid*2+.076,.568)
  let page=0
  const a=room.seed%city.length
  const copy=[clue(p.code,city[(a+2)%city.length],room.door),stories[p.code]||city[a],city[(a+4)%city.length]]
  room.objects=[{x:x+.83,z,ground:0,prompt:'Прочитать заметку',caption:city[a],
    read(game){
      const line=copy[page]
      page=(page+1)%copy.length
      return typeof line==='function'?line(game):line
    }}]
}
