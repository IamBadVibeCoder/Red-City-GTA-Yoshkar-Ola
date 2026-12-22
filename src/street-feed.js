import {escape,icon} from './icons.js'
import {clockText} from './hud.js'
import {postSpots,replyTo,thread} from './neighbourhood.js'
import './street-feed.css'

const tones=['#3d6261','#425986','#714562','#8a5145','#675289','#476549']
function badge(name){
  const tone=tones[(name.length+name.charCodeAt(0))%tones.length]
  const initials=name.split(/[ ,]+/).slice(0,2).map(s=>s[0]).join('').toUpperCase()
  return '<span class="byline-avatar" style="background:'+tone+'">'+escape(initials)+'</span>'
}
function like(a){
  return icon(a.liked?'heart':'like',16)+' '+(a.likes+Number(a.liked))
}
function talk(a,hero){
  const [by,text,first,second]=thread(a)
  let html=a.by?'':'<p class="opinion"><b>'+escape(by)+'</b> '+escape(text)+'</p>'
  if(a.reply==null){
    return html+'<small>Ответить</small>'+[first,second].map(([q],i)=>
      '<button data-send="'+i+'">'+icon('send',15)+'<span>'+escape(q)+'</span></button>').join('')
  }
  const [question,answer]=a.reply?second:first
  return html+'<p class="opinion own"><b>'+escape(hero)+'</b> '+escape(question)+'</p>'+
    (a.replied?'<p class="opinion"><b>'+escape(by)+'</b> '+escape(answer)+'</p>':'<small>Отправлено · Ответ придёт в игре</small>')
}
export function localFeed(ui){
  const g=ui.g,spots=postSpots(g.world)
  const town=g.world.location(g.location.x,g.location.z).city
  const articles=g.posts.map((a,i)=>{
    const who=a.photo!=null?g.player.role:a.by||'Городской чат'
    const snap=a.card?g.cards.book[a.card]:a.photo!=null&&g.photos.find(q=>q.at===a.photo)
    const row=spots.get(a.place)
    const when=a.day==null||a.day===g.day?'':a.day===g.day-1?'Вчера · ':'День '+(1+a.day)+' · '
    const tag=a.local||row?.detail||town
    return '<article class="city-post" data-story="'+i+'"><div class="city-by">'+badge(who)+'<div><b>'+escape(who)+'</b><small>'+when+clockText(a.at)+' · '+escape(tag)+'</small></div>'+
      (a.fresh?'<i>Новое</i>':'')+'</div><p>'+escape(a.text)+'</p>'+
      (snap?'<img loading="lazy" alt="Мой снимок" src="'+escape(snap.pic)+'">':'')+
      '<footer><button data-btn="like'+i+'" aria-label="Нравится" aria-pressed="'+!!a.liked+'">'+like(a)+'</button>'+
      '<button data-talk aria-expanded="false">'+icon('message',16)+(a.replied?'Ответы':a.reply!=null?'Мой ответ':'Ответить')+'</button>'+
      (row?'<button data-spot>'+icon('map-pin',16)+'На карте</button>':'')+'</footer><section class="post-talk" hidden></section></article>'
  })
  ui.app('Улица','<div class="city-feed"><div class="city-filter"><button aria-pressed="true" data-filter="all">В городе</button>'+
    '<button aria-pressed="false" data-filter="place">Места</button><button aria-pressed="false" data-filter="mine">Мои</button></div>'+
    '<p class="city-empty" hidden>Здесь появятся ваши снимки и ответы. Поделитесь кадром из «Снимков» или ответьте соседям.</p>'+articles.join('')+'</div>')
  const root=ui.layer.querySelector('.city-feed')
  const rows=[...root.querySelectorAll('.city-post')]
  rows.forEach((card,i)=>{
    const a=g.posts[i],button=card.querySelector('[data-talk]'),reply=card.querySelector('.post-talk')
    const vote=card.querySelector('[data-btn]'),map=card.querySelector('[data-spot]')
    vote.onclick=()=>{
      a.liked=!a.liked
      vote.innerHTML=like(a)
      vote.setAttribute('aria-pressed',String(a.liked))
      g.save()
    }
    const show=()=>{
      reply.hidden=false
      button.setAttribute('aria-expanded','true')
      reply.innerHTML=talk(a,g.player.role)
      for(const b of reply.querySelectorAll('[data-send]'))b.onclick=()=>{
        if(!replyTo(g,a,+b.dataset.send))return
        button.innerHTML=icon('message',16)+'Мой ответ'
        g.sound.fx('click')
        show()
      }
    }
    button.onclick=()=>{
      if(reply.hidden){
        show()
        reply.scrollIntoView({block:'nearest'})
      }else{
        reply.hidden=true
        button.setAttribute('aria-expanded','false')
      }
    }
    if(map)map.onclick=()=>ui.map(spots.get(a.place))
    if(a.fresh&&a.replied)show()
    a.fresh=false
  })
  const tabs=[...root.querySelectorAll('[data-filter]')]
  for(const tab of tabs)tab.onclick=()=>{
    tabs.forEach(b=>b.setAttribute('aria-pressed',String(b===tab)))
    const key=tab.dataset.filter
    rows.forEach((card,i)=>{
      const a=g.posts[i]
      card.hidden=key==='place'?!spots.has(a.place):key==='mine'?(a.photo==null&&!a.card&&a.reply==null&&!a.liked):false
    })
    root.querySelector('.city-empty').hidden=rows.some(card=>!card.hidden)
    root.closest('.pane-body').scrollTop=0
  }
  g.save()
}
