// The evidence photographs live in the story phone, independently of
// the player's eight ordinary pictures. None of these ten beats depends on
// a branch, so pre-archive saves can recover the finds from the cursor alone.
export const cases=[
  {
    key:'copy',phone:1,tint:'#f1694f',ink:'#95341f',tone:440,origin:-78,
    items:['d04-g3','d08-g1'],sources:['Объявление у Ремзавода','Купчая с Сернурского тракта'],
    series:['ЗАЯВКА   012   ·   07.09','ВЫДАЧА   012   ·   14.09'],
    title:'Лужа на двоих',mark:'12',
    reveal:'У квитанций разные даты. На фото одна и та же лужа и жёлтый лист у правого колеса. За неделю даже ветер под машиной не поменялся.',
    tell:c=>c.witness?'На конверте с Сониным гонораром тоже жёлтый лист. Только настоящий.':'Зря я смял объявление. Линия сгиба как раз по номеру.',
  },{
    key:'punch',phone:2,tint:'#f4b543',ink:'#8a5214',tone:523.25,origin:63,
    items:['d10-g3','d13-g3'],sources:['Вкладыш из билета Тони','Оттиск компостера с автовокзала'],
    series:['КОНДУКТОР   ·   19:40','РЕЙС  0   /   ПАРК   12'],
    title:'Дырка с краю',mark:'0',
    reveal:'Крайнее отверстие с зазубриной. У папиного компостера с весны шатается один зуб. Выходит, билеты на несуществующий рейс пробивали дома.',
    tell:c=>c.pass?'Оформил рейс на Тоню. Боюсь теперь за ревизора.':'Вписал себя. Отец хоть раз мне за проезд должен.',
  },{
    key:'ribbon',phone:3,tint:'#f79ebc',ink:'#9d355e',tone:587.33,origin:-57,
    items:['d18-g1','d36-g3'],sources:['Бутоньерка у парка','Лента из мастерской'],
    series:['ЗАКАЗ   М-42     •     БЕЛЫЙ','РОЗЫ    /    СВИДЕТЕЛЮ'],
    title:'Второй свидетель',mark:'42',
    reveal:'Лента на бутоньерке отрезана от завязки букета. Два заказа в разных концах города, а между ними один взмах ножниц.',
    tell:c=>c.letter?'Вите я отдал письма. Ленту оставлю себе, пока он её кому-нибудь не продал.':'Пока Соня обзванивает женихов, можно было бы научиться вязать банты.',
  },{
    key:'cloak',phone:4,tint:'#65cda8',ink:'#246953',tone:659.25,origin:81,
    items:['d42-g4','d46-g3'],sources:['Кромка фишки с рынка','Номерок у кремля'],
    series:['СТОЛ   III   ·   РЕЗЕРВ','ГАРДЕРОБ   /    003'],
    title:'Пальто на кону',mark:'III',
    reveal:'Номерок оказался обратной стороной фишки. Положил на ребро, повернул до скола. С одной стороны стол, с другой вешалка.',
    tell:()=> 'Думал, в приличных местах пальто возвращают просто так.',
  },{
    key:'last',phone:0,tint:'#d7e4f6',ink:'#2b4e74',tone:783.99,origin:-69,
    items:['d56-g3','d57-g4'],sources:['Карточка под пружиной','Табличка с Ураева'],
    series:['ПОСАДКА    40   ·   ОСЕНЬ','СМЕНА   12   /    УКАЗАТЕЛЬ'],
    title:'За свой счёт',mark:'40',
    reveal:'На обороте карточки Семён обвёл на карте ту самую остановку. Если приложить к табличке, линия замыкается. Нулевой маршрут шёл по кругу.',
    tell:c=>c.brother?'Стоит рассказать Вите. Может, однажды и правда поедем на рыбалку.':'Положу в бардачок. В следующий раз покажу Вите, как он ехал.',
  },
]

export const keepsake='Пробитый билет № 40'
const itemIndex=new Map()
for(const pair of cases)for(const id of pair.items)itemIndex.set(id,pair)
export function evidenceAt(id){return itemIndex.get(id)}

export function restoreEvidence(g,solved,beats){
  if(g.wedding||g.free){g.evidence=null;return}
  const found=new Set()
  const cursor=g.campaign.snapshot().id
  for(const beat of beats){
    if(beat.id===cursor)break
    if(itemIndex.has(beat.id))found.add(beat.id)
  }
  g.evidence={found,solved:[],heard:''}
  if(!Array.isArray(solved))return
  for(const pair of cases){
    if(solved.includes(pair.key)&&pair.items.every(id=>found.has(id)))g.evidence.solved.push(pair.key)
  }
}
export function readyEvidence(state){
  return state?cases.filter(c=>!state.solved.includes(c.key)&&c.items.every(id=>state.found.has(id))).length:0
}

// Small pitched glass taps identify the handset without starting a voice
// over dialogue. The second interval signals that both halves are present.
function chime(g,base,steps){
  const {ctx,master}=g.sound||{}
  if(!ctx||!master||!g.settings?.audio||globalThis.document?.hidden||ctx.state!=='running')return
  for(const [i,n] of steps.entries()){
    const source=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+i*.088
    source.frequency.value=base*2**(n/12)
    gain.gain.setValueAtTime(.0001,t)
    gain.gain.exponentialRampToValueAtTime(.062,t+.005)
    gain.gain.exponentialRampToValueAtTime(.0001,t+.245)
    source.connect(gain).connect(master)
    source.start(t);source.stop(t+.26)
  }
}

export function hearEvidence(g,q){
  const state=g.evidence
  if(!state||q.id===state.heard||g.player.car||g.player.scooter||g.life.wanted)return
  const pair=itemIndex.get(q.id)
  if(!pair||Math.hypot(g.player.x-q.x,g.player.z-q.z)>6.3)return
  state.heard=q.id
  chime(g,pair.tone,[0,7])
}
export function takeEvidence(g,id){
  const state=g.evidence,pair=itemIndex.get(id)
  if(!state||!pair||state.found.has(id))return
  state.found.add(id)
  if(pair.items.every(id=>state.found.has(id))){
    chime(g,pair.tone,[0,7,12])
    return 'Сверить · Четыре телефона → Улики'
  }else if(state.found.size===1)return 'Снимок · Четыре телефона → Улики'
}

export function alignEvidence(g,pair,shift){
  const state=g.evidence
  if(!state||!cases.includes(pair)||!Number.isFinite(shift)||Math.abs(shift+pair.origin)>4||
    state.solved.includes(pair.key)||!pair.items.every(id=>state.found.has(id)))return false
  state.solved.push(pair.key)
  if(state.solved.length===cases.length)g.inventory[keepsake]=1
  chime(g,pair.tone,[0,4,7,12])
  g.save()
  return true
}
