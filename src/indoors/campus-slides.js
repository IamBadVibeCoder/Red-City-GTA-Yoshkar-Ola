import {campusSlides} from './lecture49.js'
import {CanvasTexture,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace} from 'three'
import {css,text} from './press.js'
import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'

// A short, invented classroom exercise. The slide and the optional hint
// advance together. Redrawing the one slide costs nothing between presses.
const routes=[
  ['Домой к восьми','Осталось 17 минут','От рынка до дома 17 минут. Можно через мост или по набережной. Что быстрее?'],
  ['Через мост','5 + 6 + 8 = 19 мин','До моста пять минут, по мосту шесть и ещё восемь до дома. На две минуты опоздаю.'],
  ['Вдоль реки','7 + 4 + 5 = 16 мин','На набережной дорога длиннее, но я успею. А лишнюю минуту потрачу на поиск ключей.'],
  ['Внезапный дождь','16 + 4 = 20 мин','Дождь. На набережной плюс четыре минуты. Через мост быстрее, но ужин всё равно остынет.']
]
const rhythm=[
  ['Сколько стоит круг?','До кольца и обратно','Знакомый хочет открыть кофейню на колёсах. Сколько надо продать за рейс?'],
  ['Расходы','600 ₽ на маршрут','Поездка обходится в шестьсот. Десять стаканчиков уже продано.'],
  ['Выручка','10 × 100 = 1 000 ₽','Кофе по сотне. Тысяча за круг. Четыре сотни заработал?'],
  ['Стаканы и зерно','1 000 − 600 − 500 = −100 ₽','Ещё полтинник на стаканчик с кофе. Придётся продать двенадцать, чтобы выйти в ноль.']
]
const sound=[
  ['Во дворе','Где здесь музыка?','Топот по плитке, хлопок двери, трам-та-ра-рам.'],
  ['Капли','Тихо и ровно','Капли с края крыши над крыльцом. Полгорода ходит под их метроном.'],
  ['Поворотник','Вступает машина','Щёлк, щёлк. Поворотник задаёт темп. Дворники запаздывают.'],
  ['Первый аккорд','Три звука вместе','По клавише на каждый звук. Похоже, я теперь играю во дворовом оркестре.']
]
const lookout=[
  ['Мост в тумане','Сначала силуэты','Убери цвет и оставь два берега. Один потемнее, второй светлее.'],
  ['Поймать глубину','Вдали светлее','Светлая полоса у воды. На ней дальние дома едва заметны, а ближние ещё видны.'],
  ['Контраст','Тёплый и холодный','Добавь на переднем плане одну яркую осеннюю ветку. Вон как сразу похолодело у реки.'],
  ['Этюд готов','Подпись и дата','Двадцать шестой год. Пятница. Краска высохнет раньше, чем у меня закончится смена.']
]
function draw(c,pages,i,color){
  const [title,subtitle]=pages[i]
  c.fillStyle='#fffcf0';c.fillRect(0,0,640,360)
  c.fillStyle=css(color);c.fillRect(0,0,640,73)
  text(c,title,27,39,488,'bold 40px Arial',0xffffed,'left')
  text(c,(i+1)+' / 4',583,39,74,'bold 26px Arial')
  text(c,subtitle,320,316,568,'bold 33px Arial',0x1d343f)
  if(pages[i][3]){
    c.fillStyle='#e3ece7';c.fillRect(0,74,640,196)
    text(c,pages[i][3],320,173,531,'bold 73px Arial',color)
    return
  }
  if(pages===routes){
    const paths=[[[72,176],[240,102],[400,103],[551,181]],[[72,176],[190,242],[425,244],[551,181]]]
    const colors=['#ce463a','#00826e'],times=[[5,6,8],[7,i===3?8:4,5]]
    c.lineCap='round'
    c.strokeStyle=i===3?'#6194b7':'#9ed0d8';c.lineWidth=28
    c.beginPath();c.moveTo(359,87);c.bezierCurveTo(271,130,357,190,255,269);c.stroke()
    for(let idx=0;idx<2;idx++){
      const j=i===1?1-idx:idx
      const path=paths[j],active=i===0||i===3||i===j+1
      c.strokeStyle=c.fillStyle=active?colors[j]:'#bbbebc'
      c.lineWidth=active?11:7
      c.beginPath()
      for(const [x,y] of path)c.lineTo(x,y)
      c.stroke()
      for(let k=0;k<4;k++){
        const [x,y]=path[k]
        c.beginPath();c.arc(x,y,10,0,2*Math.PI);c.fill()
        if(k>0){
          const u=(path[k-1][0]+x)/2,v=(path[k-1][1]+y)/2
          c.fillStyle='#fffffc'
          c.beginPath();c.arc(u,v,19,0,2*Math.PI);c.fill()
          text(c,times[j][k-1],u,v,29,'bold 27px Arial',active?colors[j]:'#9d9b91')
        }
      }
    }
    text(c,'РЫНОК',69,213,94,'bold 22px Arial',0x273945)
    text(c,'ДОМ',558,141,74,'bold 22px Arial',0x273945)
  }else if(pages===sound){
    for(let j=0;j<=i;j++){
      c.strokeStyle=['#842d3a','#356277','#e49f46','#457545'][j]
      c.lineWidth=4
      c.beginPath()
      for(let u=0;u<536;u++){
        c.lineTo(52+u,111+44*j+15*Math.sin(u*(j+1)*.134)*Math.exp(-(u%135)*.026))
      }
      c.stroke()
    }
  }else if(pages===rhythm){
    for(let j=0;j<3;j++){
      const x=127+j*194,height=[72,119,60][j]
      c.fillStyle=j<i?j===1?'#318672':'#c15d2f':'#dddcd5'
      c.fillRect(x-57,230-height,114,height)
      text(c,['Поездка','Выручка','Кофе'][j],x,254,161,'bold 23px Arial',0x383c45)
    }
  }else{
    c.fillStyle=i?'#b9d1da':'#d6d3ce';c.fillRect(0,73,640,200)
    for(let j=0;j<19;j++){
      c.fillStyle=i?'#8fadb4':'#757a7d'
      c.fillRect(j*37,152+(j*13%36),31,42)
    }
    c.fillStyle=i?'#778f98':'#77787a';c.fillRect(0,193,640,80)
    for(let j=0;j<6;j++){
      c.fillStyle='#303c43';c.fillRect(112*j,187,115,8);c.fillRect(112*j,191,14,39)
    }
    for(let j=0;j<23;j++){
      c.fillStyle=i>1?j%2?'#ce692c':'#f29a3d':'#3e4248'
      c.beginPath();c.arc(j*7,124+41*Math.sin(j*.19),12+(7*j%26),0,2*Math.PI);c.fill()
    }
    if(i===3)text(c,'Октябрь, 2026',545,244,149,'italic 21px Arial')
  }
}
export function lecture(room,x,z,topic='routes'){
  const {kit:k,profile:p,height:h,zCounter}=room
  const pages=campusSlides(p.code)||(topic==='rhythm'?rhythm:topic==='lookout'?lookout:topic==='sound'?sound:routes)
  const y=1.986,w=3.163
  k.box(0x252932,x,y,z,w+.071,w*9/16+.083,.099)
  k.box(0x303743,x,y+w*9/32+.075,z,w+.216,.105,.147)
  const canvas=typeof document!=='undefined'&&document.createElement('canvas')
  let ctx,map
  if(canvas){
    canvas.width=640;canvas.height=360
    ctx=canvas.getContext('2d',{alpha:false})
    draw(ctx,pages,0,p.accent)
    map=new CanvasTexture(canvas)
    map.colorSpace=SRGBColorSpace
  }
  const screen=new Mesh(new PlaneGeometry(w,w*9/16),new MeshBasicMaterial({map:map||null}))
  screen.position.set(x,y,z+.052)
  screen.name='Экран открытой лекции'
  screen.userData.current=0
  room.scene.add(screen);room.extra.push(screen)
  const panel=display(room,-1.558,zCounter+2.059)
  panel.box(0x444752,0,.043,0,.414,.062,.395)
  panel.rod(0x757983,0,.511,0,.081,.922,.081)
  const box=topic==='rhythm'?.805:1.012
  panel.box(0x353942,0,box,0,.398,.113,.293,0,0,.115)
  plaque(panel,0,box,.152,.359,.088,'СЛАЙДЫ',p.accent)
  if(topic!=='rhythm')for(const s of [-1,1])panel.box(s<0?0xb64527:0x47875e,.097*s,1.074,0,.146,.028,.157,0,0,.115)
  panel.block(0,0,.42,.421)
  room.objects=[{x:-.652,z:zCounter+2.848,ground:0,prompt:'Сменить слайд',
    get caption(){return pages[screen.userData.current][2]},
    read(){
      const i=screen.userData.current=(screen.userData.current+1)%pages.length
      if(map){draw(ctx,pages,i,p.accent);map.needsUpdate=true}
      return this.caption
    }}]
  if(topic!=='rhythm'){
    k.rod(0x65666b,x,h-.231,z+2.6,.044,.417,.044)
    k.box(0xeeeeed,x,h-.468,z+2.6,.439,.163,.321)
    k.box(0x1e2025,x-.043,h-.461,z+2.437,.288,.083,.012)
    // Keep the lens in the same cylinder batch as its mount. A glint
    // shares the ceiling light batch even when two screens are active.
    k.rod(0x759cae,x+.123,h-.476,z+2.429,.088,.038,.088,0,0,Math.PI*.5)
    k.lamp(0xc3e6ee,x+.123,h-.476,z+2.41,.054,.054,.007)
  }
}
