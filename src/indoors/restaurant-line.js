import {pan} from './food-line.js'
import {register,plant,espresso} from './food-display.js'
import {glass} from './food-cases.js'
import {display} from './retail-fixtures.js'
import {board,marker,picture} from './restaurant-art.js'
import {pivot} from './collection-kit.js'
import {localMenu,nearby} from './refreshment.js'

const pi=Math.PI,sides=[-1,1]
const steel=0xa9b8bf,blue=0x516264,cream=0xffefda,ink=0x2a2b27,maple=0xd6ac75
const code=[8,0,6,10],short=['Борщ','Котлета','Салат','Морс']

// The catalogue can include takeaway extras. The four physical pans
// remain the same dishes as the four buttons on the lunch tray.
export function servingLabels(menu){
  return short.map((title,i)=>title+'  ·  '+menu[i].price+' ₽')
}

// Each pot, menu board, display card and tray use the same order, left to right.
function rail(r,f,range,menu){
  const tone=r.profile.accent
  f.block(0,.006,range*2,.939)
  for(const s of sides)f.block(s*(range+.923)/2,.631,range-.923,.386)
  f.box(blue,0,.446,0,range*2,.869,.857)
  f.box(ink,0,.064,0,range*2,.128,.912)
  const n=Math.floor(range/.246)
  for(let i=0;i<n;i++)f.box(i%2?maple:0xbf8d56,(2*i+1-n)*range/n,.455,.442,2*range/n-.017,.679,.035)
  f.box(steel,0,.869,.006,range*2,.092,.939)
  f.box(steel,0,.825,.609,range*2,.032,.411)
  for(let i=0;i<3;i++)f.rod(blue,0,.853,.492+.125*i,.027,range*2,.026,0,pi/2)
  f.lamp(0xffedc1,0,.777,.484,range*2,.018,.036)
  // Use one rail across the whole frontage for the moving lunch tray.
  f.box(blue,0,.966,-.036,2.184,.114,.771)
  register(f,-.486,1.023,-.102)
  for(let i=0;i<8;i++)f.rod(cream,.762,1.034+.014*i,-.023,.245,.016,.245)
  const wall=display(r,0,-r.depth/2)
  marker(wall,r.tenant.name,tone,0,2.783,.111,3.519,.625)
  board(r,wall,-.037,1.895,.12,2.176,.987)
  for(const s of sides){
    const u=s*(range+1.236)/2,span=range-1.236
    f.box(steel,u,1.59,-.009,span,.052,.717)
    f.lamp(0xfff0cc,u,1.546,.232,span-.04,.038,.087)
    wall.box(blue,u,.521,.183,span,.983,.367)
    wall.box(ink,u,1.017,.189,span+.048,.06,.394)
    wall.block(u,.178,span,.343)
    for(const a of sides){
      const x=u+span*.5*a
      f.box(steel,x,1.268,.372,.03,.701,.039,0,0,-.21)
      f.box(steel,x,1.253,-.326,.03,.662,.039)
      f.rod(ink,x,(1.59+r.height)*.5,-.232,.013,r.height-1.59,.013)
    }
    glass(r,[[u-span/2,.936,.449],[u+span/2,.936,.449],[u+span/2,1.586,.309],[u-span/2,1.586,.309]].map(t=>f.point(...t)))
    if(s===1)espresso(wall,u-.726,1.047,.209,tone)
    for(let i=0;i<10;i++){
      const x=u+(i-4.5)*(span-.142)/10
      const m=(i+r.door.id)%5
      if(s>0&&i>=1&&i<=4)continue
      if(m===1)plant(wall,x,1.046,.191,.429)
      else for(let j=0;j<4;j++)wall.rod(m%2?tone:cream,x,1.102+j*.055,.212,.129,.11,.129)
    }
    for(let j=0;j<4;j++){
      const x=u+span*(j-1.5)/4
      f.rod(ink,x,(2.532+r.height)/2,-.396,.019,r.height-2.534,.019)
      f.flare(j%2?tone:r.profile.upholstery,x,2.447,-.396,.407,.226,.407)
      f.lamp(0xffdd91,x,2.329,-.396,.278,.029,.285)
    }
  }
  const span=(range-1.236)*.5
  return servingLabels(menu).map((label,i)=>{
    const x=(i<2?-1:1)*(1.236+(i===0||i===3?1.5:.5)*span)
    for(let j=0;j<4;j++)for(const a of sides){
      const u=x+span*(j-1.5)/4
      if(i===3&&a<0&&j%2)continue
      pan(f,u,a*.174,span/4,code[i])
    }
    f.box(ink,x,1.773,.201,span-.183,.351,.098)
    marker(f,label,blue,x,1.775,.253,span-.234,.312)
    return x
  })
}

function scene(r){
  const {width:w,depth:d,height:h,profile:p}=r
  for(const side of sides){
    const f=display(r,w*side*.5,0,-side*pi/2)
    if(p.house==='panfilova'){
      for(let i=-1;i<=1;i++){
        const u=i*3.897
        f.box(cream,u,1.918,.083,2.453,2.062,.129)
        f.lamp(0xbde2e2,u,1.949,.167,2.296,1.881,.033)
        for(const s of sides)f.box(cream,u+.397*s,1.947,.199,.063,1.963,.069)
        f.box(cream,u,1.614,.206,2.402,.076,.059)
        for(let l=0;l<4;l++)f.box(l%2?0xefaa91:0xe9ca96,u,2.918-l*.091,.236,2.474,.102,.069)
        f.box(cream,u,.902,.153,2.512,.086,.291)
      }
      f.block(0,.121,d,.252)
      continue
    }
    if(p.house==='studpit'){
      const bar=side<0?0xd4c0a1:0xeee2ce
      f.box(bar,0,h/2,.045,d,h,.083)
      // Orange seats and a garland across the pale curtain in this dining room.
      for(let j=0;j<31;j++){
        const u=(j-15)*.379
        f.box(j%2?0xe5daca:0xf5ebdf,u,1.532,.139,.306,2.931,.097)
        f.ball(j%3?0x526835:0xa1ad76,u,2.929+.063*Math.sin(j),.271,.469,.246,.186)
        if(j%2)f.ball(j%3?0xe9a294:0xffe6d3,u,2.869,.354,.193,.196,.185)
      }
      f.block(0,.084,d,.192)
      continue
    }
    f.box(maple,0,.435,.047,d,.852,.086)
    f.box(ink,0,.879,.062,d,.033,.116)
    const n=d>12.6?4:3
    for(let i=0;i<n;i++){
      const u=(i+.5-n*.5)*d/n
      picture(f,'dish-canteen',u,1.897,.084,1.736,1.194,i%2,blue)
      f.box(ink,u,2.579,.168,1.838,.051,.267)
      f.lamp(0xfff8d3,u,2.552,.244,1.691,.013,.047)
    }
    const a=display(r,side*(w*.5-.596),r.zCounter+.459)
    a.box(ink,0,.44,0,.682,.871,.854)
    for(let i=0;i<8;i++)a.box(i%2?p.accent:blue,0,.891+i*.046,0,.547,.042,.41)
    a.block(0,0,.692,.859)
    for(let j=0;j<3;j++){
      const z=1.89+2.189*j
      const b=display(r,side*1.16,r.zCounter+z)
      for(let l=0;l<2;l++)b.box(p.upholstery,0,.007,l*.173,.34,.007,.098,0,0,0)
    }
    r.kit.box(steel,side*(w/2-.133),h-.136,0,.214,.23,d)
  }
}

function dish(k,i,a,b){
  if(i===3){
    k.rod(0x9b2b1d,a,.089,b,.091,.143,.091)
    k.rod(cream,a,.161,b,.093,.017,.093)
    k.box(cream,a,.068,b+.046,.037,.051,.007)
    return
  }
  const h=i===0?.077:.019
  k.rod(cream,a,.019+h/2,b,.202,h,.201)
  if(i===0){
    k.rod(0xaa2f1e,a,.101,b,.184,.011,.184)
    k.ball(cream,a,.111,b,.072,.013,.069)
    for(let j=0;j<6;j++)k.box(0x488137,a+.046*Math.cos(j),.11,b+.053*Math.sin(j),.026,.007,.012,j)
  }else if(i===1){
    k.ball(0xfce6a0,a-.038,.044,b,.098,.047,.176)
    k.ball(0x90501e,a+.039,.05,b,.082,.061,.142)
    k.ball(0xbf311d,a,.052,b-.067,.039,.037,.044)
  }else{
    for(let j=0;j<12;j++)k.box(j%3?0x72974a:0xeb9030,a+.061*Math.cos(j*.557),.059+.015*Math.sin(j),b+.063*Math.sin(j*.593),.046,.039,.043,j)
  }
}


// A route driver, a theatre worker and a late student can ask for a packed
// lunch. Build on a rail from either end. Nothing is debited or credited
// until the player returns a valid tray to the ticket machine.
const calls=[
  ['Водитель троллейбуса','До кольца ещё два рейса.',0b1011],
  ['Билетёр','У нас сегодня полный зал.',0b1110],
  ['Студент','Лекцию перенесли на обед.',0b1101],
  ['Водитель скорой','На двоих, питьё есть в машине.',0b0111]
]
const medal='Значок «Обед на колёсах»'
const list=(bits,take=false)=>short.filter((_,i)=>bits>>i&1).map(s=>take&&s==='Котлета'?'котлету':s.toLowerCase())
  .join(', ').replace(/, ([^,]+)$/,' и $1')

function orders(r,f,locations,range){
  const pos=-1.876,z=r.depth*.5-3.521
  const desk=display(r,pos,z)
  desk.block(0,.026,.713,.561)
  desk.box(blue,0,.066,0,.638,.131,.483)
  desk.box(r.profile.accent,0,.608,0,.522,1.159,.318)
  desk.box(cream,0,1.437,0,.696,.938,.401)
  desk.box(ink,0,1.465,.206,.639,.815,.044)
  marker(desk,'На подхвате',blue,0,1.744,.231,.595,.178)
  for(const s of sides)for(let i=0;i<2;i++){
    const u=s*.12,y=1.508-i*.283
    desk.rod(cream,u,y,.241,.205,.013,.205,0,0,pi/2)
    desk.rod(i?s<0?0x8db642:0xad2525:s<0?0x9b2b1d:0x9e582a,u,y,.25,.154,.014,.154,0,0,pi/2)
  }
  desk.box(ink,0,.957,.197,.388,.092,.128)
  desk.box(cream,0,.923,.286,.232,.017,.127,0,0,.357)
  desk.lamp(0x54f1a3,0,.799,.164,.133,.046,.023)
  desk.box(cream,0,2.447,0,1.39,.462,.137)
  marker(desk,'Помочь с обедом',r.profile.accent,0,2.449,.073,1.331,.417)
  for(const s of sides)desk.box(steel,s*.427,(2.671+r.height)*.5,0,.021,r.height-2.674,.021)

  let active=null,number=r.door.id%calls.length,selected=0,tray,handled=-1,t=0,zoom=0
  const wanted=()=>calls[number][2]
  const ticket=()=>calls[number][0]+'. «'+calls[number][1]+' Возьмите '+list(wanted(),true)+', пожалуйста».'
  function missing(){
    const surplus=selected&~wanted()
    if(surplus)return 'Верните лишнее блюдо на раздачу. Это '+list(surplus)+'.'
    const left=wanted()&~selected
    return left?'Ещё нужно взять '+list(left,true)+'.':'Всё на месте. Вернитесь к табло у входа и отдайте заказ.'
  }
  function disposeTray(){
    if(!tray)return
    tray.removeFromParent()
    const i=r.extra.indexOf(tray)
    if(i>=0)r.extra.splice(i,1)
    tray.material.dispose()
    tray.geometry.dispose()
    tray=null
  }
  function refresh(start){
    disposeTray()
    tray=pivot(r,f,'Обед на колёсах',start,.884,.655,k=>{
      k.box(0xd77a23,0,0,0,.627,.027,.421)
      k.box(0xf7c66d,0,.017,0,.598,.009,.394)
      for(const s of sides)k.box(0xc15a1a,s*.303,.039,0,.016,.051,.418)
      const dishes=selected&3
      if(dishes===3){dish(k,0,-.153,-.065);dish(k,1,.164,-.098)}
      else if(dishes)dish(k,dishes===1?0:1,-.143,-.059)
      if(selected&4)dish(k,2,dishes===3?.049:.083,dishes===3?.098:-.016)
      if(selected&8)dish(k,3,.219,.119)
      k.box(steel,-.116,.028,.106,.227,.013,.014)
      k.ball(steel,-.183,.036,.106,.066,.017,.041)
    })
  }
  function stop(){
    active=null
    handled=-1
    selected=zoom=0
    disposeTray()
  }
  function start(g){
    active=g.room
    t=selected=zoom=0
    refresh(0)
    return ticket()+' Выбирайте блюда на раздаче.'
  }
  const till={x:pos,z:z+.972,ground:0,station:'ticket',
    get prompt(){return !active?'Помочь с обедом':wanted()===selected?'Отдать собранный обед':'Прочесть заказ ещё раз'},
    read(g){
      if(!nearby(g,g.room,till)||!g.room.objects.includes(till))return ''
      if(!active)return start(g)
      if(wanted()!==selected)return selected?missing():ticket()
      stop()
      number=(number+1)%calls.length
      if(g.inventory[medal])return 'Обед готов! «Садись за стол, мы сами донесём».'
      if(!Number.isFinite(g.money))return ''
      g.money+=150
      g.inventory[medal]=1
      g.sound.fx('cash')
      g.save()
      return 'Обед уехал. За первую смену +150 ₽ и значок «Обед на колёсах».'
    }}
  ;(r.objects??=[]).push(till)
  for(let i=0;i<4;i++){
    const bit=1<<i,name=list(bit,true)
    const spot={x:locations[i],z:r.zCounter+1.543,ground:0,station:'pan',bit,
      get prompt(){
        if(!active)return 'Помочь с обедом'
        return (selected&bit?'Вернуть ':'Взять ')+name
      },
      read(g){
        if(!nearby(g,g.room,spot)||!g.room.objects.includes(spot))return ''
        if(!active)return start(g)
        const added=!(selected&bit)
        if(added&&[7,11,13,14].includes(selected))return 'Поднос заполнен. '+missing()
        const previous=tray.position.x
        selected^=bit
        handled=i
        zoom=1.179
        refresh(previous)
        g.sound.fx('click')
        return (added?'На подносе ':'Осталось ')+(list(selected)||'пусто')+'. '+missing()
      }}
    r.objects.push(spot)
  }

  r.demonstration={stop,advance(dt,p){
    if(!active)return
    if(!p||p.hp<=0||p.ragdoll||p.punch>0||p.hitReaction||active.alarm)return stop()
    zoom=Math.max(0,zoom-dt)
    t+=dt
    const here=tray.position
    const aim=Math.abs(p.z-r.zCounter)<2.79?p.x:handled!==-1?locations[handled]:0
    const target=Math.min(range-.388,Math.max(-range+.388,aim))
    here.x+=(target-here.x)*(1-Math.exp(-dt*11.34))
    here.y=.884+.004*Math.sin(t*7.81)
  }}
  r.drill=(c,p)=>{
    if(!active||!zoom||!tray||Math.abs(p.z-r.zCounter)>2.66||p.speed>.14)return false
    const x=tray.position.x
    c.position.set(x+.29,1.636,r.zCounter+1.478)
    c.lookAt(x,.988,r.zCounter+.571)
    return true
  }
}

export function buffet(r){
  const f=display(r,0,r.zCounter)
  const menu=localMenu({room:r,tenant:r.tenant})
  const range=Math.min(5.718,r.width/2-1.11)
  const slots=rail(r,f,range,menu)
  scene(r)
  orders(r,f,slots,range)
}

// Keep the tray and the four pick-up positions on the shorter counter
// at Cherepanova 8B. The two glass cases flank the central cash register.
export function shortBuffet(r,range){
  const f=display(r,0,r.zCounter),span=(range-1.236)*.5
  const menu=localMenu({room:r,tenant:r.tenant})
  const slots=servingLabels(menu).map((label,i)=>{
    const u=(i<2?-1:1)*(1.236+(i===0||i===3?1.5:.5)*span)
    f.box(ink,u,1.574,.261,span-.065,.236,.05)
    marker(f,label,blue,u,1.574,.29,span-.081,.213)
    return u
  })
  for(const s of sides)f.block(s*(range+.923)/2,.631,range-.923,.386)
  f.box(steel,0,.825,.609,range*2,.032,.411)
  for(let i=0;i<3;i++)f.rod(blue,0,.853,.492+.125*i,.027,range*2,.026,0,pi/2)
  orders(r,f,slots,range)
}
