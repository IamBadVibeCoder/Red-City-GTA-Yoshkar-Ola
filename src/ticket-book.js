import {ticketPrize,inked,totalInk} from './ticket-record.js'
import {icon} from './icons.js'
import {platforms} from './geo/rail-map.js'

const navy='#193544',red='#aa3b33',linen='#f2e4c6',amber='#dda04c',sea='#2f6368'
const tau=Math.PI*2

function brush(c){
  function disk(x,y,r,fill,border,width=2){
    c.beginPath();c.arc(x,y,r,0,tau)
    if(fill){c.fillStyle=fill;c.fill()}
    if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke()}
  }
  function rect(x,y,w,h,tone){
    c.fillStyle=tone
    c.fillRect(x,y,w,h)
  }
  function shape(color,p,width=0){
    c.beginPath();c.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke();return}
    c.closePath();c.fillStyle=color;c.fill()
  }
  function type(text,x,y,size,color,weight=760,align='center',family='sans-serif'){
    c.fillStyle=color
    c.font=weight+' '+size+'px '+family
    c.textAlign=align
    c.fillText(text,x,y)
  }
  return {disk,rect,shape,type}
}

function train(c){
  const {disk,shape,rect}=brush(c)
  disk(77,135,37,amber)
  shape(sea,[15,157,45,144,82,149,134,119,178,142,250,104,281,129,303,125,345,162,345,183,15,183])
  for(const [x,h] of [[48,56],[39,37],[267,34],[298,62],[319,44],[307,36],[282,47]]){
    shape(navy,[x,171-h,x-12,170,x+12,170])
    rect(x-2,165,4,15,navy)
  }
  shape(navy,[22,209,52,183,306,181,345,209,277,204,186,198,90,201])
  for(let i=0;i<2;i++){
    const x=58+i*23
    shape(linen,[x,187,x+4,187,x+98,208,x+90,208])
  }
  // The little red service shuttling between the two illustrations.
  shape(navy,[78,115,117,84,219,94,239,130,236,163,113,193,78,181])
  shape(linen,[82,117,118,89,217,98,233,129,231,155,119,178,82,169])
  shape(red,[83,149,117,153,232,140,231,149,117,171,83,164])
  shape(navy,[85,119,118,94,121,140,85,144])
  shape(sea,[90,122,114,104,114,130,90,138])
  for(let i=0;i<6;i++){
    const x=127+i*17,y=100+i*1.1
    shape(navy,[x,y,x+12,y+1,x+13,137-i,x+1,138-i])
    rect(x+3,y+4,2,17,sea)
  }
  for(const x of [90,109])disk(x,156,3.8,linen)
  for(const x of [124,150,207,225])disk(x,192-(x-115)*.253,6,navy)
}

function mark(c,x,label,minute,color,rotation){
  c.save()
  c.translate(x,169)
  c.rotate(rotation)
  const {disk,rect,type}=brush(c)
  const has=inked(minute),tone=has?color:'#998870'
  if(!has)c.setLineDash([6,7])
  disk(0,0,66,null,tone,has?3:2)
  c.setLineDash([])
  if(has)disk(-.5,1.2,60,null,tone,1.7)
  const hour=('0'+Math.floor(minute%1440/60)).slice(-2),mins=('0'+minute%60).slice(-2)
  type(label,0,-12,label.length<5?22:14,tone)
  rect(-52,-3,104,2,tone)
  type(has?hour+':'+mins:'—   —',0,22,22,tone)
  if(has){
    for(const dy of [-34,39]){
      disk(-19,dy,2,tone);disk(19,dy,2,tone)
      c.save();c.translate(0,dy);c.rotate(Math.PI/4);rect(-5,-5,10,10,tone);c.restore()
    }
  }
  c.restore()
}

function family(c){
  const {rect,shape,disk,type}=brush(c)
  // A porthole, two travellers and one very large accordion.
  disk(164,150,125,navy)
  disk(164,150,117,amber)
  disk(164,150,113,linen)
  c.save()
  disk(164,150,109)
  c.clip()
  disk(234,96,39,amber)
  shape(sea,[42,154,87,75,166,153,247,110,304,137,316,300,42,300])
  for(let i=0;i<44;i++){
    const x=50+6*i
    shape(navy,[x-7,167,x,103+(i*37)%57,x+8,173])
  }
  const flesh='#e4a178',blush='#ecb68e'
  // Grandfather's cap, moustache, scarf and winter coat.
  disk(113,200,76,navy)
  shape(red,[88,120,125,129,154,120,168,139,112,159,75,142])
  disk(124,105,38,flesh)
  disk(134,117,26,blush)
  disk(159,112,7,blush)
  disk(88,113,8,blush)
  shape(linen,[88,90,104,89,96,112,87,107])
  shape(linen,[147,117,156,117,164,125,154,124,145,120,132,126,126,126,136,117])
  disk(145,105,3,navy)
  shape(navy,[76,94,72,65,112,49,149,61,163,81,157,92])
  shape(sea,[77,82,154,73,163,82,77,91])
  shape(navy,[148,82,179,93,119,97])
  disk(130,73,6,amber)
  // A girl in a wool hat and a marigold coat.
  disk(216,207,58,amber)
  disk(205,145,32,red)
  disk(198,146,28,blush)
  disk(185,147,3,navy)
  disk(180,157,5,flesh)
  disk(226,161,10,red)
  shape(red,[168,139,177,116,204,100,226,113,235,142,222,146,209,134])
  disk(208,103,10,linen)
  shape(linen,[167,136,218,131,230,141,167,143])
  // A pleated red bellows between two banks of keys.
  c.translate(104,160);c.rotate(.124)
  rect(-4,-3,119,100,linen);rect(0,0,111,100,navy)
  rect(29,6,58,93,red)
  for(let x=32;x<86;x+=7)rect(x,8,2,88,amber)
  for(let i=0;i<11;i++){
    rect(5,6+i*7,19,6,linen)
    if(i%3!==1)rect(15,9+i*7,11,3,navy)
  }
  for(let i=0;i<9;i++)for(let j=0;j<2;j++)disk(95+j*9,13+i*8+j*4,2,linen)
  disk(3,41,12,flesh);disk(112,38,10,blush)
  c.restore()
  type('КУЯР  ·  АКСАМАТОВО',463,79,20,red)
  type('У окна',463,132,44,navy,750,'center','Georgia,serif')
  type('«Одно место деду.',463,171,21,sea,600,'center','Georgia,serif')
  type('Второе гармошке.',463,199,21,sea,600,'center','Georgia,serif')
  type('А посерединке я».',463,227,21,sea,600,'center','Georgia,serif')
  type('ОСЕНЬ   ·   2026',463,261,15,red)
}

export function paintTicket(canvas,ticket,reverse=false){
  const c=canvas.getContext('2d')
  if(!c)return
  const {disk,rect,type}=brush(c)
  c.save()
  c.scale(canvas.width/640,canvas.height/300)
  rect(0,0,640,300,linen)
  for(let y=0;y<300;y+=6)rect(0,y,640,1.2,'#be915516')
  c.lineWidth=2;c.strokeStyle=navy;c.strokeRect(12,12,616,276)
  c.strokeRect(17,17,606,266)
  if(reverse&&totalInk(ticket)===2)family(c)
  else{
    train(c)
    type('БИЛЕТ У ОКНА',35,64,32,navy,810,'left')
    type('ЙОШКАР-ОЛА',37,242,22,navy,760,'left')
    type('№  012',313,244,20,red,770,'right','monospace')
    type('ОСЕНЬ    /    2026',37,265,14,sea,730,'left')
    rect(332,9,14,264,linen)
    for(let i=0;i<22;i++)disk(337,15+i*13,2.4,'#aa8c68')
    type('ДВЕ ПЕЧАТИ',482,58,23,navy,800)
    type('ПРИГОРОДНЫЙ   •   ПУТЬ 2',482,83,15,sea)
    mark(c,411,'КУЯР',ticket?.kuyar,red,-.14)
    mark(c,548,'АКСАМАТОВО',ticket?.aksamatovo,sea,.12)
    type('СУВЕНИРНЫЙ БИЛЕТ',482,261,14,navy)
  }
  // Give the paper a light uneven grain, deterministic across openings.
  for(let i=0;i<3700;i++){
    const x=(i*4387%104729)%640,y=((i*41+4)*i%79031)%300
    rect(x,y,1+(i%3)*.65,.9,i%2?'#7b542527':'#ffffff41')
  }
  c.restore()
}

export function showTicket(ui,back){
  const g=ui.g,ticket=g.stationStories?.ticket,count=totalInk(ticket)
  const message=count===2?ticketPrize+' уже в рюкзаке. На обороте рисунок проводницы.':
    count===1?'Вторая печать ждёт на станции '+(inked(ticket.kuyar)?'Аксаматово':'Куяр')+'. Оставайтесь пассажиром до прибытия.':
    'Доезжайте пассажиром до Куяра и Аксаматово в любом порядке. За две печати проводница подарит значок.'
  ui.app('Билет у окна','<section class="press stamp-book"><canvas data-rail-ticket width="1280" height="600" '+
    'role="img" aria-label="Билет на две станции. Печатей '+count+' из 2."></canvas>'+
    '<div class="press-tabs"><button data-return>'+icon('back',16)+'К заметкам</button>'+
    (count===2?'<button data-turn>'+icon('repeat',16)+'Перевернуть</button>':
      '<button data-platform'+(g.room?' disabled':'')+'>'+icon('rail',16)+'Второй путь</button>')+
    '</div><p>'+message+'</p>'+(count===2?'':'<p>Из Йошкар-Олы в сторону 92-го километра — Куяр. В сторону Лесной — Интеграл, затем Аксаматово.</p>')+
    '</section>')
  const el=ui.layer.querySelector('.stamp-book')
  if(!el)return
  const canvas=el.querySelector('canvas'),turn=el.querySelector('[data-turn]')
  paintTicket(canvas,ticket)
  el.querySelector('[data-return]').onclick=back
  if(turn){
    let reverse=false
    turn.onclick=()=>{
      reverse=!reverse
      paintTicket(canvas,ticket,reverse)
      turn.setAttribute('aria-pressed',String(reverse))
      canvas.setAttribute('aria-label',reverse?'Дед с внучкой и гармошкой в иллюминаторе.':'Две печати на билете.')
      g.sound.fx('click')
    }
  }else{
    const stop=g.life.trains.find(t=>t.route.through)?.route.stations[2]
    const point=stop&&platforms(g.world).find(q=>q.platform===stop.id)
    const button=el.querySelector('[data-platform]')
    if(!point)button.disabled=true
    else button.onclick=()=>ui.map(point)
  }
}
