import { objectives } from './places.js'
import { night, bakery, lost } from './rounds.js'
import { newsroom, suburbs, gold } from './stories.js'

export const categories=['Ночная смена','Пекарня','Бюро находок','Редакция','За город','Золотой тариф']

// The save format stores the position in this list. Sort filtered copies
// in the phone UI. Append future jobs at the end to retain old indices.
export function dispatch(world) {
  const geo=objectives(world)
  return [night,bakery,lost,newsroom,suburbs,gold].flatMap((series,i)=>{
    const category=categories[i]
    const job=(key,title,pay,brief,ending,...steps)=>({
      category,title,pay,brief,ending,
      goals:steps.map((goal,j)=>({...goal,id:'cab-'+key+'-'+(j+1)})),
    })
    return series({...geo,job})
  })
}
