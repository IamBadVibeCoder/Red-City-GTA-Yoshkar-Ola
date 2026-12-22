import { recording } from '../lines.js'
import { places } from './places.js'

export const opening = Object.freeze({
  start: { x: 2436.35, z: -477.43, yaw: 2.55 },
  car: { x: 2435.96, z: -483.84, yaw: 1.894 },
  body: { x: 2440.17, z: -470.57, yaw: .89 },
  phones: { x: 2440.35, z: -471.73 },
})

export const phones = [
  { id: 0, title: 'Смена', contact: 'Лида', color: '#d9dad9',
    description: 'Ваш диспетчер. Сверяйте заказы и узнавайте, кому ещё можно доверять.' },
  { id: 1, title: 'Авторынок', contact: 'Грач', color: '#ef6848',
    description: 'Красный чехол. Список машин с пробегом. У некоторых по три хозяина сразу.' },
  { id: 2, title: 'Маршрутки', contact: 'Тоня', color: '#f1b33c',
    description: 'Жёлтый чехол. Заказы с окраин и маршрут, по которому никто не ездил.' },
  { id: 3, title: 'Брачное бюро', contact: 'Соня', color: '#ed8cb0',
    description: 'Розовый чехол. Женихи из разных стран ждут одну невесту на разных вокзалах.' },
  { id: 4, title: 'Казино', contact: 'Ротор', color: '#66c399',
    description: 'Зелёный чехол. Закрытая игра, где ставят на кон чужие машины и обещания.' },
]
export const endings = ['Открытый эфир','До конечной','Короли улиц']

export const D='Даня', L='Лида', G='Грач', T='Тоня', S='Соня', R='Ротор', V='Витя Плюс', F='Семён', U='Незнакомец'

const at=(point,tag)=>Array.isArray(point)?point:places[point][tag]
function goal(kind, [x,z], radius, label, action, fields) {
  return { kind, x, z, radius, label, action, ...fields }
}

export function inspect(point,label,prop='paper',duration=0,action='Осмотреть') {
  return goal('inspect',at(point,'other'),3.7,label,action,{prop,...(duration&&{duration})})
}
export function stop(point,label,passengers) {
  const action = passengers>0?'Посадить':passengers===0?'Высадить':'Остановиться'
  return goal('stop',at(point,'car'),16,label,action,passengers==null?{}:{passengers})
}
export function drive(point,label,deadline) {
  return goal('drive',at(point,'car'),24,label,'Проехать',deadline?{deadline}:{})
}
export function enter(place,label,interaction) {
  const [x,z,venue]=at(place,'shop')
  const action=interaction==='buy'?'Купить':interaction==='search'?'Осмотреть':'Войти'
  return goal('enter',[x,z],4,label,action,{venue,...(interaction&&{interaction})})
}
export function photo(point,target,label='Снимите '+target) {
  const [x,z,y]=at(point,'photo')
  return goal('photo',[x,z],90,label,'Сделать снимок',{target,y})
}
export function fight(point,count,label) {
  return goal('fight',at(point,'fight'),15,label,'Вступить в бой',{count})
}
export function escape(point,wanted) {
  return goal('escape',at(point,'fight'),0,'Скройтесь от патруля и сбросьте розыск','Уйти от погони',{wanted})
}
export function weapon(point,unlock,label) {
  return {...inspect(point,label,unlock===1?'holster':'trunk',0,'Взять оружие'),unlock}
}

// The order is significant. The caller first receives the decision, then
// the actual spoken answer and reply, and can save on any one of the three.
export function on(key,index,...steps) {
  return steps.flat(Infinity).map(step=>({...step,requires:[key,index]}))
}
export function choice(key,question,answers) {
  return { key, question, answers }
}
export function line(speaker,text,shot,remote=true) {
  return { speaker,text,shot,remote }
}
function conversation(actor,place,turns) {
  const local=place?{actor,x:place[0],z:place[1]}:{}
  const speak=(speaker,text,wide=false)=>({
    ...line(speaker,text,wide?'wide':speaker===D?'hero':'speaker',!place),...local,
  })
  return turns.map((entry,i)=>{
    if(entry.question){
      return [
        {...speak(actor,entry.question),choice:entry.key,options:entry.answers.map(pair=>pair[0])},
        ...entry.answers.map(([answer,reply],n)=>on(entry.key,n,speak(D,answer),speak(actor,reply))),
      ]
    }
    const [speaker,text]=Array.isArray(entry)?entry:[actor,entry]
    return speak(speaker,text,i===0&&!!place)
  })
}
export function call(actor,...turns) {
  return conversation(actor,null,turns)
}
export function meet(point,actor,label,...turns) {
  const place=at(point,'point')
  return [goal('talk',place,3.8,label,'Поговорить',{actor}),conversation(actor,place,turns)]
}
export function mission(id,title,reward,...steps) {
  let lineNo=0,taskNo=0
  const prefix='d'+String(id).padStart(2,'0')
  const beats=steps.flat(Infinity).map(step=>{
    // A new scene in the middle of a released mission has its own slots.
    // Saved conversations keep their original numbers.
    if(step.speaker)return {...step,...recording(prefix+'-'+(step.slot||'l'+(++lineNo)),step.speaker,step.text)}
    return {id:prefix+'-g'+(++taskNo),...step}
  })
  return { id,title,reward,beats }
}
export const chapter=(title,phone,...missions)=>({title,phone,missions})
