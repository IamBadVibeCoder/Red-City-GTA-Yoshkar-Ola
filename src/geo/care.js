import {listedBranches} from './branches.js'

// Use the existing outward-facing entrances and keep the old numeric
// references in saves. A name or an advertised address can change without
// moving neighbouring tenants in the same or an adjoining OSM outline.
export function clinicIndex(w,contains){
  function existing(door,id,type){
    const d=w.doors[door]
    return d?.b.id===id?d.tenants.find(t=>t.type===type):null
  }
  const dent=existing(2131,29783,'dentist')
  if(dent)Object.assign(dent,{name:'МЕДалеДЕНТ',source:'medaledent'})
  const consult=existing(1958,23578,'clinic')
  if(consult)Object.assign(consult,{name:'Поликлиника № 1 · женская консультация',source:'eshkinina-clinic'})
  const health=existing(511,956,'clinic')
  if(health){
    health.addr=w.buildings[956].addr='улица Йывана Кырли, 15'
    health.source='aybolit'
  }
  const vet=existing(1546,13148,'veterinary')
  if(vet)Object.assign(vet,{name:'Медведевская районная станция по борьбе с болезнями животных',source:'marsbbz'})
  const ortho=existing(1326,10512,'medical_supply')
  if(ortho){
    // Nos. 40 and 42 share one 15 m wall. The independently marked
    // shopfront faces Proletarskaya. Only the published number changes.
    ortho.addr=w.buildings[10512].otherAddress='Пролетарская улица, 40'
    ortho.name='ОртоЛайф'
    ortho.source='kupiorto'
  }
  return listedBranches(w,contains,[
    ['Йошкар-Олинская городская станция по борьбе с болезнями животных','veterinary','marsbbz',[
      [2560,'улица 8 Марта, 54',2,15.5]
    ]],
    ['ОртоЛайф','medical_supply','kupiorto',[
      [29943,'Красноармейская улица, 57',6,33.5],
      [784,'Первомайская улица, 132',0,22.1]
    ]]
  ])
}
