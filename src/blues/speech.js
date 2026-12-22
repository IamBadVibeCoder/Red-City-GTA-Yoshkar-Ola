import {recording} from '../story/lines.js'
import {book,variations} from './speech-book.js'

export const names=Object.freeze({
  char_max:'Макс', char_dymar:'Дымарь', char_brother:'Андрей', char_bashnya:'Башня',
  char_nina_pvz:'Нина', char_igor_plem:'Игорь', char_katya_stream:'Катя', char_pasha_drone:'Паша',
  char_olga_energy:'Ольга', char_radik:'Радик', char_kostya_drift:'Костя', char_voron:'Ворон',
  char_rustam_truck:'Рустам', char_sanya_chop:'Рашпиль', char_timur_courier:'Тимур',
  char_zhora_dj:'Жора', char_borya_boat:'Боря', char_uncle_vova:'Дядя Вова', char_lesnik:'Лесник',
  char_markel:'Маркел', char_sveta_buh:'Светлана', char_mayor_strizh:'Стрижов',
  char_kirill_lawyer:'Кирилл', char_arthur_chop_guard:'Семён', char_doc_lebedev:'Доктор Лебедев',
})
// Each recording gets a new immutable URL if a speaker or subtitle changes.
// Voices received over a phone, cassette or police radio have their own mix.
function take([id,scene_slot,role,emotion,voice_tag,text,remote]){
  const who='char_'+role,speaker=names[who]
  const {voice}=recording('blues/'+id,speaker,text)
  return {id,scene_slot,who,speaker,text,voice,emotion,voice_tag,remote:!!remote}
}
export function recordings(){
  return [...Object.values(book).flat(),...Object.values(variations)].map(take)
}
const codas={
  end_canon_va_bank:'ending_canon_yoshkin_va_bank',
  end_clean_dawn:'ending_clean_dawn',
  end_shadow_architect:'ending_shadow_architect',
  end_secret_koksha_escape:'ending_secret_koksha_escape',
  end_secret_cat_legend:'ending_cat_legend',
}
// A choice preview can be staged before its effects have been applied to the save.
const chosenBy={
  kostya_ally:'c_2_02_a',betrayed_sveta:'c_3_01_b',
  olga_turned_ally:'c_3_02_a',betrayed_dymar:'c_3_02_c',
  fake_or_real_markel_pact:'c_4_03_b',strizhov_alliance:'c_4_04_a',
  betrayed_strizhov:'c_4_04_c',betrayed_bashnya:'c_5_03_c',
  ending_canon_yoshkin_va_bank:'c_5_04_a',ending_clean_dawn:'c_5_04_b',
  ending_shadow_architect:'c_5_04_c',ending_secret_koksha_escape:'c_5_04_escape_rustam',
}
function includes(collection,key){
  if(typeof collection==='string')return collection===key
  if(collection instanceof Set)return collection.has(key)
  if(Array.isArray(collection))return collection.includes(key)
  return !!collection?.[key]
}
export function lines(id,state={}){
  if(!Object.hasOwn(book,id))return []
  const flags=state?.flags??state?.story_flags??state
  const ending=state?.ending?.id??state?.ending
  const choices=Object.values(state?.choices??{})
  const has=k=>includes(flags,k)||includes(state?.betrayals,k)||includes(state?.betrayals_committed,k)||
    (chosenBy[k]&&choices.includes(chosenBy[k]))
  const is=k=>ending ? ending===k||ending===codas[k] : has(codas[k])||has(k)
  const escape=is('end_secret_koksha_escape'),shadow=is('end_shadow_architect')
  const clean=is('end_clean_dawn'),cat=is('end_secret_cat_legend')||has('ending_secret_cat_legend')
  const distant=has('betrayed_dymar')||has('sold_zvezdny_bunker')
  const allowed=key=>{
    switch(key){
      case 'd_5_05_01': case 'd_5_05_02': case 'd_5_05_03': case 'd_5_05_04':
        return !shadow&&!escape
      case 'd_5_05_06':return clean
      case 'd_5_05_07': case 'd_5_05_08': case 'd_5_05_silence':return shadow
      case 'd_5_05_09': case 'd_5_05_south':return escape
      case 'd_5_05_10':return cat&&!shadow&&!escape&&!clean
      case 'd_4_03_11':return !has('fake_or_real_markel_pact')
      case 'd_5_04_10':return !escape
      default:return true
    }
  }
  const result=[]
  for(const row of book[id]){
    const key=row[0]
    if(!allowed(key))continue
    // Resolve the cast before staging the shot so a former ally cannot
    // reappear on screen or call for help during a later mission.
    const alt=variations[key]
    if(alt){
      const replace=key==='d_4_01_03'?!has('kostya_ally')
        :key==='d_5_02_03'?!has('olga_turned_ally')
        :key==='d_5_02_06'||key==='d_5_03_07'?!has('strizhov_alliance')||has('betrayed_strizhov')
        :key==='d_5_04_04'?has('betrayed_bashnya')
        :key==='d_4_02_08'||key==='d_5_04_03'?has('betrayed_nina')
        :key==='d_3_01_10'?has('betrayed_sveta')
        :distant
      if(replace){result.push(take(alt));continue}
    }
    result.push(take(row))
  }
  return result
}
