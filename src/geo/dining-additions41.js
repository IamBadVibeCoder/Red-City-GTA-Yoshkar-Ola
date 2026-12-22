import {listedBranches} from './branches.js'

// The building number and wall segment belong to this edition of the game.
// Corner buildings sometimes have another signed address. Do not overwrite
// the house number displayed over unrelated residential or business doors.
const venues=[
  ['Театр Вкуса','cafe',6228,'Комсомольская улица, 163',3,9.54,'улица Волкова, 164'],
  ['Shavi','cafe',29801,'бульвар Чавайна, 31',10,31.06,'бульвар Чавайна, 31к1'],
  ['Yoma Izakaya','cafe',29876,'бульвар Чавайна, 36',5,6.09],
  ['Гастропаб ФрендЫ','cafe',29876,'бульвар Чавайна, 36',0,30.66,'Советская улица, 120'],
  ['Пивная Культура','bar',2,'Первомайская улица, 109',11,50.57],
  // The mapped step sits on the existing residential entrance 2635.
  // Move one window bay towards the next porch to keep both accessible.
  ['Шкаф','cafe',857,'бульвар Чавайна, 32',3,18.16],
]

export function additionalDining(world,contains){
  const found=[]
  function append(name,type,b,house,wall,u,addr){
    const [t]=listedBranches(world,contains,[[name,type,'dining41',[[b,house,wall,u]]]])
    if(!t)return
    if(addr){
      world.buildings[b].otherAddress??=addr
      t.addr=addr
    }
    found.push(t)
  }
  for(const entry of venues)append(...entry)
  const shared=world.buildings[29801]?.doors.find(d=>d.tenants.some(t=>t.name==='Shavi'&&t.source==='dining41'))
  if(shared)append('Вася из Гуанчжоу','cafe',29801,'бульвар Чавайна, 31',shared.id,undefined,'бульвар Чавайна, 31к1')
  return found
}
