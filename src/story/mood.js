// Director's notes for the two openings, taxi conversations and endings.
// A listening actor has a separate, quieter reaction to the same words.
const cues=new Map()
function direct(ids,speaker,listener){
  const cue={speaker,listener}
  for(const id of ids.split(' '))cues.set(id,cue)
}
direct('d01-l1 d01-l4 d02-l2 d03-l1 d04-l1 d07-l4 d13-l2 d60-l3 d60-l10','doubt','concern')
direct('d01-l2 d02-l1 d04-l2 d13-l4 opening-0 opening-2 zoom-1','shock','concern')
direct('d01-l3 d02-l4 d03-l4 d04-l3 fine-1','resolve','doubt')
direct('d01-l5 d01-l6 d01-l7 d01-l8 d02-l3 d02-l5 zoom-0 fine-0','concern','shock')
direct('d03-l2 d03-l5 d13-l3 d60-l4 d60-l8 d60-l17','resolve','concern')
direct('d03-l3 d03-l6 d06-l1 d06-l3 d10-l1 d10-l3 opening-1','warm','doubt')
direct('d06-l2 d07-l3 d10-l2 d13-l1','doubt','warm')
direct('d60-l1 d60-l5 d60-l9 d60-l16 d60-l18','concern','resolve')
direct('d60-l2 d60-l6 d60-l7 d60-l11 d60-l12 d60-l13 d60-l14 d60-l15','warm','warm')
const warm={speaker:'warm',listener:'warm'},wary={speaker:'concern',listener:'doubt'}
const shock={speaker:'shock',listener:'concern'},question={speaker:'doubt',listener:'rest'}
const firm={speaker:'resolve',listener:'concern'}
const read=new WeakMap()
export function deliveryMood(line){
  if(!line)return
  if(read.has(line))return read.get(line)
  const id=line.id||''
  const result=cues.get(id)||(
    /^(alarm-|street-(crash|danger|get-out|ride-threat))/.test(id)?shock:
    /^(street-(surrender|pursuit|police|blockade|inspect|cordon)|indoor-alarm)/.test(id)?firm:
    /^(street-(greetings|photo|talk|refuel|commute)|indoor-(receipt|table))/.test(id)?warm:
    /[?？]$/.test(line.text)?question:
    /^(d0[1-5]-|meter-)/.test(id)?wary:null)
  read.set(line,result)
  return result
}
