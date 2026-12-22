import { third } from './shifts/three.js'
import { second } from './shifts/two.js'
import { chapters, start, endings as weddingEndings } from './script.js'
import { first } from './shifts/one.js'
import { phones, opening, endings } from './shifts/tasks.js'
export { phones, opening } from './shifts/tasks.js'
export { npcLine } from './street.js'

export const driverChapters = [...first,...second,...third]
const weddingChapters = chapters.map((chapter,i)=>({
  title:chapter.title, phone:0, missions:[{...chapter,id:i+1}],
}))
const flatten = chapters => chapters.flatMap((chapter,i)=>chapter.missions.flatMap((mission,j)=>
  mission.beats.map(beat=>Object.freeze({...beat,number:i+1,mission:j+1}))))
export const driverBeats = flatten(driverChapters)
const weddingBeats = flatten(weddingChapters)
const available = (beat,choices) => !beat.requires || choices[beat.requires[0]]===beat.requires[1]

export class Campaign {
  #chapters
  #beats
  #version
  #index = 0
  #decisions = Object.freeze({})

  constructor(saved,{wedding=false}={}) {
    this.#chapters=wedding?weddingChapters:driverChapters
    this.#beats=wedding?weddingBeats:driverBeats
    this.#version=wedding?1:2
    this.start=wedding?start:opening.start
    this.total=this.#chapters.length
    if(saved?.version!==this.#version)return
    const choices={}
    for(let i=0;i<=this.#beats.length;i++){
      const b=this.#beats[i]
      if(b&&!available(b,choices))continue
      if((b?.id??'finished')===saved.id){
        this.#index=i
        this.#decisions=Object.freeze(choices)
        return
      }
      if(!b?.choice)continue
      const answer=saved.choices?.[b.choice]
      if(!Number.isInteger(answer)||!b.options[answer])return
      choices[b.choice]=answer
    }
  }

  get number() { return this.#beats[this.#index]?.number??this.total }
  get #chapter() { return this.#chapters[this.number-1] }
  get title() { return this.#chapter.title }
  get phone() { return this.#chapter.phone }
  get thread() { return this.#version===1?'Горько!':phones[this.phone].title }
  get missions() { return this.#chapter.missions.length }
  get mission() { return this.#beats[this.#index]?.mission??this.missions }
  get #task() { return this.#chapter.missions[this.mission-1] }
  get missionTitle() { return this.#task.title }
  get done() { return this.#index===this.#beats.length }
  get choices() { return this.#decisions }
  get ending() { return this.done?(this.#version===1?weddingEndings:endings)[this.choices.final]??null:null }
  get goal() { const beat=this.#beats[this.#index];return beat?.kind?beat:null }
  get dialogue() { const beat=this.#beats[this.#index];return beat?.speaker?beat:null }
  // Prepare the people at a meeting when the approach begins. Never
  // reveal the outcome of an undecided branch or skip another encounter.
  get meetingAhead() {
    let approach=null
    for(let i=this.#index;i<this.#beats.length;i++){
      const b=this.#beats[i]
      if(!available(b,this.choices))continue
      if(b.choice)return null
      if(!b.kind)continue
      if(b.kind==='fight')return {goal:b,approach}
      if(approach||!['inspect','drive','stop','enter','photo'].includes(b.kind))return null
      approach=b
    }
    return null
  }
  snapshot() {
    return {version:this.#version,id:this.#beats[this.#index]?.id??'finished',choices:{...this.#decisions}}
  }
  next(index) {
    const line=this.dialogue
    if(!line)return null
    if(line.choice){
      if(!Number.isInteger(index)||!line.options[index])return null
      this.#decisions=Object.freeze({...this.#decisions,[line.choice]:index})
    }else if(index!=null)return null
    return this.#advance()
  }
  complete() { return this.goal?this.#advance():null }
  #advance() {
    const {number,unlock}=this.#beats[this.#index]
    const before=this.#task
    do {this.#index++}while(!this.done&&!available(this.#beats[this.#index],this.choices))
    const result={}
    if(unlock)result.unlock=unlock
    if(this.goal?.wanted)result.wanted=this.goal.wanted
    if(this.done||this.#task!==before){
      result.reward=typeof before.reward==='function'?before.reward(this.choices):before.reward
      result.finishedMission=before.title
      result.finishedChapter=this.done||this.number!==number
    }
    return result
  }
}
