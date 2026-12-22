import {display} from './retail-fixtures.js'
import {pi,claret,cream,ink,walnut,gold,pine,oak,bronze,cue,pivot,sides} from './collection-kit.js'
import {canvas} from './collection-art.js'
import {plaque} from './hardware-desk.js'

const prize='Латунная ласточка'
const symbols=['Свеча','Дерево','Месяц']
const notes=[4,0,9]
const sequence=[1,2,0]
const clue='Под деревом уснул город. Над ним взошёл месяц. И только тогда зажглась свеча.'

function icon(a,i){
  if(i===0){
    a.rod(cream,0,-.116,0,.123,.368,.122)
    a.rod(bronze,0,-.317,0,.328,.04,.327)
    a.ball(0xeb9f37,0,.177,0,.112,.274,.087,0,-.114)
    a.ball(cream,0,.143,.021,.063,.133,.067)
    return
  }
  if(i===1){
    a.rod(walnut,0,-.065,0,.108,.562,.133)
    for(const s of [-1,0,1])a.ball(s?0x477152:0x7f9a53,.122*s,.197-.116*Math.abs(s),.027,.287,.357,.248)
    return
  }
  for(let n=0;n<19;n++){
    const angle=n*2.99/18+pi*.534
    const radius=.035+.116*Math.sin(n*pi/18)
    a.ball(gold,.115+.253*Math.cos(angle),.284*Math.sin(angle),0,radius,radius,.089)
  }
}

function treasure(room,f){
  f.box(walnut,0,.267,.639,2.139,.531,.722)
  f.box(gold,0,.625,.668,2.301,.191,.871)
  f.box(oak,0,.886,.689,1.396,.342,.724)
  f.box(claret,0,1.066,.689,1.274,.042,.628)
  f.box(ink,0,.991,1.062,.166,.11,.016)
  for(const s of sides){
    f.box(bronze,s*.554,.907,.689,.113,.334,.764)
    f.ball(0xf5c777,s*.554,.976,1.071,.054,.054,.026)
    f.ball(0xebbc5e,s*.112,1.194,.689,.081,.504,.092,0,-s*.951)
    for(let i=0;i<5;i++){
      const u=s*(.166+.044*i),y=1.179+.034*i
      f.ball(i%2?0xd29031:0xf9cf71,u,y,.704,.051,.172,.051,0,-s*1.168)
    }
    f.ball(0xeeae54,s*.057,1.106,.653,.258,.046,.057,0,s*.608)
  }
  f.ball(gold,0,1.116,.69,.147,.311,.144)
  f.ball(ink,.126,1.231,.756,.031,.036,.033)
  f.ball(gold,.1,1.197,.69,.169,.178,.169)
  f.ball(gold,.189,1.174,.706,.147,.057,.058)
  f.block(0,.554,2.344,1.194)
  return pivot(room,f,'Шкатулка',0,1.079,.311,a=>{
    a.box(oak,0,.187,.376,1.397,.354,.754)
    for(const s of sides){
      a.box(bronze,s*.554,.187,.379,.114,.387,.797)
      for(let j=0;j<3;j++)a.ball(0xe4b657,s*.554,.075+j*.096,.777,.054,.051,.035)
    }
    a.box(gold,0,.075,.764,.161,.169,.041)
    a.box(ink,0,.076,.789,.057,.035,.01)
    a.box(cream,0,.369,.376,.613,.026,.321)
    for(let i=0;i<6;i++)a.box(walnut,-.029,.384,.265+i*.04,.478,.002,.006)
    a.rod(claret,.181,.388,.448,.097,.012,.097)
  })
}

export function voices(room){
  const w=room.width*.5
  const right=display(room,w,.117,-pi/2)
  const lid=treasure(room,right)
  plaque(right,0,2.304,.276,2.461,.572,'Дом с тремя голосами',claret,'Отыщите начало истории')
  for(const s of sides){
    const u=s*2.681
    right.box(walnut,u,1.394,.121,1.423,2.788,.126)
    for(const h of [.628,1.96])right.box(oak,u,h,.198,1.217,.932,.044)
    right.rod(gold,u+.486,1.242,.266,.069,.154,.064)
    right.box(ink,u,2.492,.206,.37,.163,.027)
    for(const y of [.618,1.003,1.649,1.997])for(const a of sides)
      right.box(walnut,u+a*.456,y,.243,.054,.264,.04)
    canvas(right,u,1.927,1.002,s===1?4:3,.288)
  }
  const f=display(room,-w,0,pi/2)
  const models=[],handles=[]
  let stage=-1,winning=false,opening=0,pulse=0,touch=-1
  const chest=cue(room,right,2.011,'Прочесть записку',g=>{
    if(winning){
      if(g?.inventory&&!g.inventory[prize]){
        g.inventory[prize]=1
        g.save?.()
        g.sound?.fx?.('cash')
        chest.prompt='История ласточки'
        return 'Получена латунная ласточка. Эти три ноты заменяли звонок в дверь. Свои знали порядок.'
      }
      return 'Латунная ласточка уже с вами. Эти три ноты заменяли звонок в дверь. Свои знали порядок.'
    }
    if(stage===3){
      winning=true
      chest.prompt='История ласточки'
      return chest.read(g)
    }
    if(stage<0)stage=0
    return clue
  })
  for(let i=0;i<3;i++){
    const u=(i-1)*3.161
    f.box(walnut,u,1.512,.264,1.684,2.922,.33)
    f.box(0x261f20,u,1.726,.452,1.352,2.071,.117)
    f.box(pine,u,.884,.692,1.639,.121,.729)
    f.box(bronze,u,2.492,.69,1.647,.095,.698)
    f.lamp(0xffcf73,u,2.43,.681,1.224,.037,.382)
    for(const s of sides){
      f.rod(walnut,u+s*.643,1.689,.789,.071,1.517,.071)
      f.rod(gold,u+s*.643,1.046,.784,.122,.209,.121)
    }
    f.rod(bronze,u,1.096,.852,.677,.291,.492)
    plaque(f,u,.471,.462,1.137,.264,symbols[i],claret)
    models.push(pivot(room,f,'Голос · '+symbols[i],u,1.652,.862,a=>icon(a,i)))
    f.block(u,.594,1.696,1.114)
    const button=cue(room,f,2.117,symbols[i],g=>{
      if(stage<0)return 'На шкатулке у противоположной стены лежит записка.'
      if(stage===3)return 'Шкатулка отозвалась щелчком. Загляните в неё.'
      if(g?.settings?.audio&&!globalThis.document?.hidden)g.sound?.piano?.(notes[i])
      touch=i;pulse=1
      const correct=sequence[stage]===i
      stage=correct?stage+1:i===sequence[0]?1:0
      for(const [j,obj] of handles.entries())obj.prompt=symbols[j]+' · '+stage+'/3'
      if(stage===3){
        chest.prompt='Открыть шкатулку'
        return 'Три голоса совпали. Откройте шкатулку.'
      }
      return correct?symbols[i]+' · '+stage+' из 3. Что было дальше?':
        stage===1?'Начнём сначала. Дерево уже звучит.':'Мелодия прервалась. '+clue
    },u)
    handles.push(button)
  }
  room.demonstration={advance(dt){
    if(winning&&opening<1){
      opening=Math.min(1,opening+dt*.913)
      lid.rotation.x=-1.482*opening**2*(3-2*opening)
    }
    if(pulse>0){
      pulse=Math.max(0,pulse-dt*1.314)
      for(const [i,n] of models.entries()){
        const delta=i===touch?Math.sin(pulse*pi):0
        n.rotation.y=f.yaw+delta*.765
        n.position.y=1.652+delta*.173
      }
    }
  },stop(){}}
}
