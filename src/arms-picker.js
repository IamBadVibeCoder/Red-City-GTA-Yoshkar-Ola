import {weapons,isGun,isMelee,isThrowable} from './activities.js'

export const wrench='<path fill-rule="evenodd" d="M25 14A12 12 0 0 1 39 2L32 9 34 14 39 16 46 9A12 12 0 0 1 31 24L15 40A7 7 0 0 1 5 30L22 14ZM7 35A3 3 0 1 0 13 35 3 3 0 1 0 7 35Z"/>'

// Keep a quick tap on the original cycle button. Holding or sweeping it
// opens a directional selector anchored at the thumb's starting position.
const shapes=[
  '<path d="M25 25 22 17 20 9Q22 5 26 7L28 14 27 5Q29 2 33 4L34 14 35 5Q39 3 41 6L41 14 43 8Q46 6 49 9L49 18 44 26 42 32 27 32Z"/><path d="M22 18Q20 11 26 12L37 15Q37 19 34 19L29 18 31 22M27 27L43 27"/>',
  '<path d="M10 7H56V15H36L33 22H24L22 30H11L17 16H11ZM24 16L25 20H31L33 16Z" fill-rule="evenodd"/><path d="M13 11H51M17 25L20 18M16 5H20M50 5H53"/>',
  '<path d="M2 23 14 14H29V12H62V15H50V18H34V16H28L26 20H20L18 17 8 26H3Z"/><path d="M34 14H48M11 20L16 16M46 10H50M58 10H61"/>',
  '<path d="M2 10H12L18 14H24V11H46V14H62V17H49L47 20H41Q41 25 47 29L42 31Q35 26 35 19H31V22H27L26 27H21L24 18H15L4 22H2Z"/><path d="M26 15H45M7 14L12 16M25 7H37V10H25ZM53 11V15"/>',
  '<path d="M5 22 21 15 19 11 22 10 24 13 59 2Q54 13 30 19L27 19 28 24 25 25 23 21 8 28Z"/><path d="M9 24 19 19M30 16 48 9"/>',
  '<path d="M5 24 8 23 9 25 24 18 53 2Q60 0 61 10L29 21 11 29 12 31 8 32Z"/><path d="M13 25 15 28M18 23 20 26M30 18 53 7"/>',
  '<path d="M5 12 20 13 22 8H45V11H58V14H46V18H38L40 30H34L32 18H26L24 29H17L20 17H6V22H3V11ZM26 19H31V22H26Z"/><path d="M23 13H41M24 6H28M41 6H44M36 21 37 28"/>',
  '<path d="M2 10 14 13H21V9H37L39 7H47V10H54V6H56V12H62V15H50L46 17H38Q39 23 45 26L40 31Q33 27 31 18H27V20H23L21 27H16L19 17H14L3 22Z"/><path d="M23 13H34M37 12H46M34 19Q35 23 40 27"/>',
  '<path d="M1 17 10 13H21V11H26V9H20V5H35V3H41V10H35V9H32V11H44V14H62V16H44L40 19H34V24H28V19H24L19 25H14L16 20 2 24Z"/><path d="M23 15H39M24 6H33M5 19 12 16"/>',
  '<path d="M25 10V4H35L44 9 47 19H44L41 11 35 9V11Q44 16 39 27 30 36 21 27 15 16 25 10ZM24 6A5 5 0 1 1 14 6 5 5 0 1 1 24 6Z" fill-rule="evenodd"/><path d="M19 18H41M20 24H40M27 12 26 29M33 12 34 29M26 8H35"/>'
]

const objects=[
  ['Гардероб','M26 3Q32 12 38 3L52 9 47 17 42 14V30H22V14L17 17 12 9Z'],
  ['В дорогу','M15 14L18 9Q32-4 46 9L49 14ZM15 18Q21 23 26 18T37 18T49 18M16 23H48Q48 30 43 30H21Q16 30 16 23Z'],
  ['Рюкзак','M27 6V3H37V6M20 30V12Q20 6 26 6H38Q44 6 44 12V30ZM25 29V19H39V29M26 12H38M26 23H38'],
  ['Снаряжение','M13 11H51V30H13ZM24 11V5H40V11M21 11V30M43 11V30M29 20H35M32 17V23']
]

function wheel(bag){
  const rim='M55 49 A153 153 0 0 1 265 49 L206 109 A69 69 0 0 0 114 109Z'
  return '<svg viewBox="0 0 320 320" aria-hidden="true"><circle cx="160" cy="160" r="156" fill="#171e28" opacity=".8"/>'+
    shapes.slice(0,4).map((shape,i)=>{
      const a=i*Math.PI/2,x=160+Math.sin(a)*110,y=160-Math.cos(a)*110
      return '<g data-arm="'+i+'"><path class="blade" transform="rotate('+(i*90)+' 160 160)" d="'+rim+'"/>'+
        '<g transform="translate('+(x-32)+' '+(y-24)+')" class="sketch">'+
        (bag?'<path class="gear-art" d="'+objects[i][1]+'"/>':shape)+'</g>' +
        '<text x="'+x+'" y="'+(y+24)+'"></text></g>'
    }).join('')+'<circle cx="160" cy="160" r="64" fill="#101620" stroke="#607080"/>'+
    '<text id="chosenArm" x="160" y="156"></text><text id="chosenCount" x="160" y="179"></text></svg>'
}

// Preserve the familiar four directions until the first extra weapon is acquired.
function arsenalWheel(blues){
  const step=Math.PI*2/weapons.length,a=step/2-.012
  const point=(r,side)=>(200+side*r*Math.sin(a))+' '+(200-r*Math.cos(a))
  const rim='M'+point(194,-1)+' A194 194 0 0 1 '+point(194,1)+' L'+point(82,1)+' A82 82 0 0 0 '+point(82,-1)+'Z'
  return '<svg class="arsenal" viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="197" fill="#171e28" opacity=".8"/>'+
    shapes.map((shape,i)=>{
      if(blues&&i===5)shape='<g transform="translate(11 0) scale(.8 .73)">'+wrench+'</g>'
      const dx=Math.sin(i*step),dy=-Math.cos(i*step),x=200+dx*135,y=200+dy*135
      return '<g data-arm="'+i+'"><path class="blade" transform="rotate('+(i*360/weapons.length)+' 200 200)" d="'+rim+'"/>'+
        '<g transform="translate('+(x-26)+' '+(y-22)+') scale(.8125)" class="sketch">'+shape+'</g>'+
        '<text x="'+x+'" y="'+(y+19)+'"></text><text class="slot" x="'+(200+dx*179)+'" y="'+(205+dy*179)+'">'+((i+1)%10)+'</text></g>'
    }).join('')+'<circle cx="200" cy="200" r="77" fill="#101620" stroke="#607080"/>'+
    '<text id="chosenArm" x="200" y="195"></text><text id="chosenCount" x="200" y="218"></text></svg>'
}

export function sector(x,y,threshold=17,size=4){
  if(x*x+y*y<threshold*threshold)return -1
  if(size!==4)return (Math.round(Math.atan2(x,-y)*size/(Math.PI*2))+size)%size
  return Math.abs(x)>Math.abs(y)?(x>0?1:3):(y>0?2:0)
}

export function canSelect(g,id){
  if(!g.owned[id])return false
  if(!g.room)return true
  // Even when only a hold-up is possible, the player can put the gun away.
  return !!((g.canAimInside&&(!id||isGun(id)))||(g.canBrawlInside&&isMelee(id)))
}
export const hasWeapon=g=>g.room?!!g.owned?.some((ok,i)=>ok&&i>0&&canSelect(g,i)):
  !!g.highest||!!g.owned?.some((ok,i)=>ok&&i>0)
export const ammoLabel=(g,i)=>isMelee(i)?'':isThrowable(i)?'× '+(g.clip[i]+g.rounds[i]):g.clip[i]+' / '+g.rounds[i]

function available(g,bag=false){
  const p=g.player
  if(bag)return !g.paused&&!g.ui?.editing&&!g.dialogue&&!g.raid&&!g.cinema&&!g.photo&&
    !p.ragdoll&&!p.ride?.hero&&!p.pullUp&&p.hp>0
  return hasWeapon(g)&&!g.paused&&!g.ui?.editing&&!g.dialogue&&!g.cinema&&!g.photo&&
    !g.life.yielding&&!p.ragdoll&&!p.car&&!p.passenger&&!p.scooter&&!p.boat&&!p.swimming&&
    !p.wheelPass&&!p.terrace&&!p.ride?.hero&&!p.pullUp&&p.hp>0
}

export class ArmsPicker{
  constructor(game){
    this.g=game
  }
  start(id,x=0,y=0,bag=false){
    if(this.tracking||!available(this.g,bag))return
    this.bag=bag
    this.size=!bag&&this.g.owned.some((ok,i)=>ok&&i>3)?weapons.length:4
    this.tracking={id,x,y,u:0,v:0,at:performance.now()}
    this.chosen=-1
  }
  update(){
    if(!this.tracking)return
    if(!available(this.g,this.bag))return this.cancel()
    if(!this.open&&performance.now()-this.tracking.at>=173)this.show()
  }
  show(){
    if(this.open||!this.tracking)return
    this.open=true
    if(!this.root){
      this.root=document.createElement('div')
      this.root.id='armSelect'
      this.root.setAttribute('role','status')
      this.g.ui.root.appendChild(this.root)
    }
    const layout=this.bag?'bag':this.size>4&&this.g.blues?'blues':this.size
    if(this.rendered!==layout){
      this.rendered=layout
      this.root.innerHTML=this.size>4?arsenalWheel(this.g.blues):wheel(this.bag)
      this.cells=[...this.root.querySelectorAll('[data-arm]')]
      this.title=this.root.querySelector('#chosenArm')
      this.count=this.root.querySelector('#chosenCount')
    }
    this.g.raiseShot=null
    this.g.input.fireTap=false
    this.g.ui.root.classList.add('armSelect')
    this.root.hidden=false
    this.select(-1,true)
  }
  select(id,force=false){
    if(id>=this.size||!force&&this.chosen===id)return
    this.chosen=id
    const g=this.g
    if(this.bag){
      for(const [j,part] of this.cells.entries()){
        part.classList.toggle('current',j===id)
        part.querySelector('text').textContent=objects[j][0]
      }
      this.title.textContent=id<0?'Предметы':objects[id][0]
      this.count.textContent=id<0?(g.mobile?'Веди пальцем':'Веди мышью'):(id===1?'Еда и напитки':'Открыть')
      this.root.setAttribute('aria-label',this.title.textContent)
      return
    }
    const i=id<0?g.weapon:id
    for(let j=0;j<this.cells.length;j++){
      const part=this.cells[j]
      part.classList.toggle('unknown',!canSelect(g,j))
      part.classList.toggle('current',j===i)
      part.querySelector('text').textContent=!g.owned[j]?'?':!canSelect(g,j)?'—':
        ammoLabel(g,j)||(this.size===4?'Без оружия':g.blues&&j===5?'Ключ':weapons[j].short)
    }
    const name=g.owned[i]?g.blues&&i===5?'Гаечный ключ':weapons[i].name:'Закрыто'
    this.title.textContent=name
    if(name.length>13){
      const lines=name.replace('-', '- ').split(' ')
      this.title.textContent=''
      for(const [j,line] of lines.entries()){
        const row=document.createElementNS('http://www.w3.org/2000/svg','tspan')
        row.setAttribute('x','200')
        row.setAttribute('dy',j?'20':'-20')
        row.textContent=line
        this.title.appendChild(row)
      }
    }
    this.count.textContent=!g.owned[i]?'Ещё не найдено':!canSelect(g,i)?(isThrowable(i)?'Только на улице':'Здесь недоступно'):id<0?(this.g.mobile?'Веди пальцем':'Веди мышью'):
      ammoLabel(g,i)||'Рукопашная'
    this.root.setAttribute('aria-label',name+' · '+this.count.textContent)
  }
  move(id,x,y,mouse=false){
    const t=this.tracking
    if(!t||t.id!==id)return
    if(mouse){
      t.u+=x;t.v+=y
      const ratio=Math.max(1,Math.hypot(t.u,t.v)/53)
      t.u/=ratio;t.v/=ratio
    }else{
      t.u=x-t.x;t.v=y-t.y
    }
    const i=sector(t.u,t.v,mouse?12:this.bag?14:19,this.size)
    if(i>=0)this.show()
    if(this.open)this.select(i)
  }
  cycle(step){
    this.show()
    if(this.bag)return this.select((this.chosen+4+step)%4)
    let next=this.chosen<0?this.g.weapon:this.chosen
    for(let i=0;i<this.size;i++){
      next=(next+step+this.size)%this.size
      if(canSelect(this.g,next))break
    }
    this.select(next)
  }
  release(id,commit){
    if(!this.tracking||this.tracking.id!==id)return
    const g=this.g,to=this.chosen
    const tap=!this.open&&performance.now()-this.tracking.at<173
    this.cancel()
    if(!commit||!available(g,this.bag))return
    if(this.bag){
      if(tap||to>=0)g.ui.quickBag(tap?2:to)
      return
    }
    if(tap)g.cycle()
    else if(to>=0&&canSelect(g,to)&&to!==g.weapon)g.switchTo(to)
  }
  cancel(){
    if(!this.tracking)return
    this.tracking=null
    if(this.open){
      this.open=false
      this.root.hidden=true
      this.g.ui.root.classList.remove('armSelect')
    }
  }
}
