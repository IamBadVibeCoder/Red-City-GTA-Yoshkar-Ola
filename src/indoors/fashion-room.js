import {slotsFor} from '../wardrobe.js'
import {display,desk} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {text,css} from './press.js'
import {sign} from './finish.js'
import {boot,caseBag,dye,mannequin,outfit,purse} from './fashion-stock.js'
import {rail,island,bench,folded,bags,shoes,softGrid,tracks,poster} from './fashion-fixtures.js'
import {fitting} from './fashion-mirror.js'

const pi=Math.PI,half=pi/2
const ivory=0xf5f2e7,black=0x232327,chrome=0xc4c6c1,wood=0xb89062,iron=0x484c4e
const labels={
  studio:'Новая коллекция', denim:'Джинсовая одежда', sale:'Новый завоз',
  shoes:'Обувь и аксессуары', bags:'Сумки и аксессуары', sports:'Одежда для спорта',
  soft:'Бельё и трикотаж', accessories:'Аксессуары', work:'Рабочая одежда',
  tailor:'Ателье', mend:'Обувная мастерская', laundry:'Чистка и уход', casual:'Одежда',
}

function lights(room){
  const {profile:p,kit:k,width:w,depth:d,height:h}=room
  if(p.strips){
    for(let i=-6;i<=6;i++){
      const z=1.81+i*.291
      k.box(0xd3dadb,0,h-.238,z,5.057,.284,.054)
      k.lamp(0xf5faff,0,h-.381,z,5.071,.013,.081)
    }
    for(const s of [-1,1])k.box(black,s*2.381,h-.085,1.81,.064,.172,3.892)
  }
  if(!p.bars&&!p.neon&&p.kind!=='shoes'&&p.kind!=='bags')return
  const n=Math.floor(d/1.737)
  for(const s of [-1,1]){
    const x=s*(w/2-1.304)
    k.box(black,x,h-.119,0,.063,.071,d-.61)
    for(let j=0;j<n;j++){
      const z=(j-(n-1)/2)*1.626
      const pendant=p.code==='kari'
      const len=pendant?.583:.187
      k.rod(black,x,h-.062,z,.021,.129,.021)
      k.rod(pendant?ivory:black,x,h-.141-len*.5,z,.125,len,.125)
      k.rod(0xffefd7,x,h-.153-len,z,.107,.026,.107,0,0,0,false)
    }
  }
}

function checkout(room,m){
  const {kit:k,width:w,depth:d,zCounter:z,profile:p}=room
  const back=-d/2
  const name=room.scene.name
  const color=p.neon?0x353439:p.accent
  const spot=p.spot||ivory
  const width=Math.min(w*.61,4.914)
  const panel=display(room,0,back+.097)
  k.box(color,0,2.52,back+.049,width,.951,.095)
  panel.label('fashionName',556,125,(c,W,H)=>{
    c.fillStyle=css(color);c.fillRect(0,0,W,H)
    if(p.neon){c.shadowColor='#fc26be';c.shadowBlur=12}
    const slavia=name==='Slavia'
    const label=slavia?'S.Lavia':p.code==='kari'?'kari':name.toUpperCase()
    const font=slavia?'italic bold 75px Georgia':p.code==='belwest6'?'italic bold 69px Georgia':'bold 65px Arial'
    text(c,label,W/2,47,W*.934,font,p.neon?'#fe88e4':p.code.startsWith('mega')?0xf9cf43:
      p.code==='belwest6'?0xc5e657:ivory)
    text(c,labels[p.kind].toUpperCase(),W/2,99,W*.904,'600 20px Arial',ivory)
  },0,2.519,.013,width-.031,.921,false)
  for(const s of [-1,1]){
    const x=s*Math.min(2.07,w*.278)
    k.box(color,x,.939,back+.102,.086,1.878,.089)
    k.box(p.rack,x,.944,back+.175,.027,1.867,.055)
    for(let i=0;i<3;i++){
      const y=.449+i*.491
      const pos=x-s*.461
      k.box(p.rack,pos,y,back+.219,.865,.046,.387)
      if(p.kind==='bags')purse(m,panel,pos,y+.024,.151,i+3,p)
      else if(p.kind==='shoes'||p.kind==='mend')boot(m,panel,pos,y+.024,.146,i+5,p)
      else for(const q of [-1,1])folded(panel,pos+q*.196,y+.024,.116,i+(q+1)*2,p,4)
    }
  }
  const length=Math.min(w*.445,2.884)
  if(p.code==='mega42'){
    const ad=display(room,-3.82,back+.149)
    ad.box(black,0,2.177,0,1.923,1.128,.112)
    ad.label('announcement',368,207,(c,W,H)=>{
      c.fillStyle='#153979';c.fillRect(0,0,W,H)
      c.fillStyle='#ffdd38';c.fillRect(0,0,W,19);c.fillRect(0,H-19,W,19)
      text(c,'ОСЕНЬ',W/2,73,276,'bold 72px Arial','#ffdd38')
      text(c,'ВТОРАЯ ЖИЗНЬ ВЕЩЕЙ',W/2,149,W-36,'600 29px Arial')
    },0,2.177,.059,1.86,1.046,false)
  }
  desk(room,p.wood?wood:0xd9d4c9,p.rack,length)
  sign(room,0,.484,z+.382,length-.144,.308,0,color,p.kind==='mend'||p.kind==='laundry'?'Приём и выдача':'Касса')
  const at=display(room,.679,z+.017)
  at.box(spot,0,1.168,0,.362,.312,.138)
  at.box(color,0,1.132,.077,.321,.074,.019)
  for(const s of [-1,1])at.box(p.rack,s*.084,1.367,0,.016,.145,.019)
  at.box(p.rack,0,1.438,0,.176,.015,.022)
}

function curtain(room,m,x,z){
  const p=room.profile,k=display(room,x,z)
  const w=1.274,h=2.57
  const fabric=p.kind==='sale'?0x485d76:p.code==='zarina'?0x943124:0x887468
  for(const side of [-1,1]){
    k.box(p.rack,side*w/2,h/2,-.485,.037,h,.958)
    k.box(ivory,side*(w*.5-.023),h/2,-.486,.019,h-.025,.911)
  }
  k.rod(p.rack,0,h-.061,0,.044,w+.132,.044,0,half)
  const n=28
  let prev
  for(const [y,sway] of [[.039,.044],[.247,.018],[1.393,.002],[2.468,.011]]){
    const next=[]
    for(let i=0;i<=n;i++){
      const u=i/n,x=(u-.497)*w*.923+sway*Math.sin(5*u+y*.4)
      const pleat=.057*Math.cos(u*14*pi+y*.186)+.019*Math.cos(u*8*pi)
      next.push(m.point(i%4===2?0x504139:fabric,...k.point(x,y+(i%3)*.008,pleat)))
    }
    if(prev)for(let i=0;i<n;i++)m.quad(prev[i],next[i],next[i+1],prev[i+1])
    prev=next
  }
  for(let i=-3;i<=3;i++)k.box(chrome,i*.17,2.486,0,.029,.126,.055)
  k.box(p.rack,0,h+.147,-.041,w+.08,.319,.154)
  sign(room,x,h+.147,z+.041,w+.053,.291,0,p.rack,'Примерочная')
  k.block(0,-.441,w+.101,1.103)
}

function atelier(room,m){
  const {width:w,depth:d,profile:p}=room
  const left=display(room,-w/2+.563,.901,half)
  const cleaning=p.kind==='laundry'
  const repair=p.kind==='mend'
  const top=cleaning?ivory:wood
  const count=cleaning?3:2
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*.91
    left.box(0x474b4d,x,.456,0,.863,.868,.721)
    left.box(top,x,.903,0,.892,.093,.779)
    if(cleaning){
      for(const [z,r,c] of [[.38,.593,0xadadaf],[.419,.479,black],[.442,.383,0x354d65]])
        left.rod(c,x,.431,z,r,.067,r,0,0,half)
      left.lamp(0x88afc6,x+.218,.78,.369,.248,.082,.026)
      left.rod(chrome,x-.21,.78,.383,.089,.058,.089,0,0,half)
      for(let j=0;j<3;j++){
        const u=x-.224+j*.156
        left.rod(j===1?p.accent:ivory,u,1.077,0,.116,.271,.116)
        left.rod(p.spot||p.accent,u,1.231,0,.079,.047,.079)
      }
    }else{
      const c=repair?iron:ivory
      left.box(c,x+.119,1.123,-.053,.127,.352,.214)
      left.box(c,x,1.321,-.058,.371,.181,.207)
      left.rod(black,x+.211,1.322,-.047,.182,.059,.188,0,half)
      left.rod(chrome,x-.124,1.131,-.064,.022,.211,.024)
      if(repair)boot(m,left,x-.057,.962,.155,i+3,p,.0,.237)
      else for(let j=0;j<3;j++)left.rod(dye(p,i+j),x-.191+j*.134,1.017,.242,.077,.133,.077)
    }
  }
  left.block(0,.058,.91*count,.958)
  const back=display(room,w/2-.496,-d*.162,-half)
  if(repair||p.code==='sneak')shoes(m,back,Math.min(3.13,d*.492),p,3,4)
  else if(cleaning)rail(m,back,Math.min(3.72,d*.523),p)
  if(!cleaning&&!repair){
    const hanger=display(room,-w/2+.514,-d/2+1.052,half)
    rail(m,hanger,1.453,p)
    // Rolls of cloth and thread trays above the tailor's cutting table.
    for(let i=0;i<2;i++){
      const y=1.758+i*.493
      left.box(wood,0,y,-.211,1.867,.041,.421)
      for(let j=0;j<4;j++){
        const x=(j-1.5)*.443
        left.rod(dye(p,i*4+j),x,y+.152,-.23,.246,.373,.246,0,0,half)
        left.rod(0xddc69f,x,y+.152,-.023,.053,.043,.053,0,0,half)
      }
    }
    const cloth=display(room,w/2-.46,d/2-1.292,-half)
    cloth.box(wood,0,.331,0,1.091,.621,.533)
    for(let i=0;i<4;i++)cloth.rod(dye(p,i+2),(i-1.5)*.226,1.242,0,.211,1.601+i*.112,.211,0,.036)
    cloth.block(0,0,1.213,.593)
  }else if(cleaning){
    sign(room,-w/2+.076,2.073,.805,2.57,.432,half,p.accent,'Уход за тканью')
  }else{
    const tools=display(room,-w/2+.076,.901,half)
    tools.box(0x5c5145,0,1.929,0,1.742,.817,.091)
    for(let j=0;j<8;j++){
      const u=(j-3.5)*.196
      tools.box(black,u,2.213,.076,.022,.042,.049)
      tools.rod(wood,u,2.083,.116,.048,.224,.048)
      tools.rod(chrome,u,1.858,.118,.026,.267,.026)
      if(j%2)tools.box(iron,u,1.691,.117,.086,.099,.042)
    }
  }
}

function balloons(k){
  for(let i=0;i<6;i++){
    const x=.143*(i%2?1:-1),y=1.337+i*.222,z=.192*Math.sin(i)
    k.box(0x8c867b,x*.5,y*.5,z,.011,y,.011,0,-x/y)
    k.ball([0xd6bc7e,0xe3ddd9,0xc0ad8e][i%3],x,y,z,.382,.408,.374)
  }
  k.rod(black,0,.041,0,.261,.073,.261)
  k.block(0,0,.615,.512)
}

function luggage(room,m){
  const {width:w,depth:d,profile:p}=room
  for(const side of [-1,1]){
    const span=Math.min(6.281,d-2.084)
    bags(m,display(room,side*(w/2-.342),-.19,-side*half),span,p,side<0?2:5)
    const x=side*(w/2-1.492)
    const rack=display(room,x,d/2-1.432,-side*.083)
    if(p.balloons&&side===-1)balloons(rack)
    else for(const s of [-1,1])caseBag(m,rack,s*.263,.132,s<0?0:3+side,p)
  }
  if(w>7.23&&d>8.34)island(m,display(room,-1.876,.097,half),p,4)
  if(w>8.06&&d>9.2)island(m,display(room,1.962,.584,-half),p,2)
  if(p.screen)poster(room,-w*.368,-d/2+.045,'Аксессуары',p.accent)
}

function mainFloor(room,m){
  const {width:w,depth:d,kit:k,profile:p,mirror}=room
  const rear=-d/2
  const shoe=p.kind==='shoes'
  const folded=p.kind==='soft'||p.kind==='accessories'
  const second=mirror&&w>=10.41&&d>=9.27
  const roomForCurtain=w>=7.72&&!shoe&&p.kind!=='accessories'&&(!second||p.kind==='sale')
  if(roomForCurtain)curtain(room,m,-w/2+1.123,rear+1.186)
  if(second){
    const x=mirror.x+.779,z=mirror.z+1.126
    if(shoe){
      shoes(m,display(room,x,z-.303),1.118,p,6)
    }else{
      curtain(room,m,x,z)
      k.box(p.rack,x,1.287,z-1.062,1.313,2.568,.061)
    }
  }
  if(p.track)tracks(room)
  if(p.neon){
    const back=display(room,-w/2+.072,.318,half)
    for(let i=0;i<12;i++){
      for(let j=0;j<8;j++)back.box((i+j)%3?0x585352:0x636163,(j-3.5)*.568+i%2*.242,.416+i*.208,-.035,.56,.201,.068)
    }
  }
  for(const s of [-1,1]){
    const x=s*(w/2-(shoe||folded?.395:.527))
    const end=d/2-1.112
    const begin=s<0&&roomForCurtain?rear+1.64:s>0&&p.kind==='soft'?rear+1.75:
      s>0&&mirror&&w<7.06?mirror.z+1.309:rear+.837
    const span=end-begin
    const count=Math.ceil(span/4.28)
    for(let j=0;j<count;j++){
      const length=span/count-.216
      if(length<.87)continue
      const wall=display(room,x,begin+(j+.5)*span/count,-s*half)
      const seed=s>0?5+j:2+j
      if(folded)softGrid(wall,length,p)
      else if(shoe||p.kind==='sports'&&s>0&&j===0)shoes(m,wall,length,p,seed)
      else rail(m,wall,length,p,seed)
    }
  }
  if(w>=7.84){
    const x=w/2-1.037
    if(p.screen)poster(room,x,rear+.112,'Коллекция',p.accent)
    else if(!shoe&&!folded){
      const back=display(room,x,rear+.249)
      outfit(m,back,0,2.027,0,5,p,true)
      back.rod(p.rack,0,2.154,-.075,.054,.303,.054,0,0,half)
    }
  }
  if(w>10.55&&d>11.01){
    const left=display(room,-Math.max(3.54,w*.257),rear+3.26,half)
    if(shoe)bench(left,p)
    else rail(m,left,2.037,p,1,true)
  }
  if(d>=9.36&&w>=8.07){
    const x=p.track?4.837:w>10.55?3.21:w*.255
    const z=d/2-2.238
    if(shoe){
      island(m,display(room,-x,z-.644,half),p,1)
      bench(display(room,x,z),p)
    }else if(!folded){
      if(p.kind==='sale')rail(m,display(room,-x,z,half),2.216,p,3,true)
      else island(m,display(room,-x,z-.241,half),p,3)
      rail(m,display(room,x,z,-half),1.978,p,6,true)
    }
    if(d>12.57&&w>10.8&&!folded){
      for(const s of [-1,1]){
        const inner=display(room,s*(p.track?5.328:2.372),d/2-5.399)
        if(shoe)island(m,inner,p,2+s)
        else rail(m,inner,2.113,p,9+s,true)
      }
    }
  }
  if(!shoe&&!folded&&w>7.01&&d>7.35){
    const x=-2.204
    const z=rear+3.909
    const stand=display(room,x,z,.281)
    mannequin(m,stand,0,0,4,p)
    stand.block(0,0,.707,.568)
  }
  if(folded&&w>=6.28&&d>7.45){
    const offset=-w/2+1.343
    const stand=display(room,offset,.32,half)
    island(m,stand,p,2)
    if(p.kind==='soft'){
      curtain(room,m,w/2-1.156,rear+1.393)
    }else{
      const right=display(room,-offset,.852,-half)
      for(let i=0;i<3;i++)purse(m,right,(i-1)*.471,1.051,0,i+3,p)
      right.box(0x44333c,0,.547,0,1.54,.99,.389)
      right.box(p.rack,0,1.021,0,1.59,.058,.42)
      right.block(0,0,1.615,.469)
    }
  }
  if(shoe&&w>8.07&&d<9.36)bench(display(room,-w/2+1.691,.361,half),p)
}

export function fashionRoom(room){
  const m=surface(room,'Одежда и аксессуары')
  const {profile:p}=room
  lights(room)
  checkout(room,m)
  if(slotsFor(room.tenant).length)fitting(room)
  if(p.kind==='bags')luggage(room,m)
  else if(['laundry','mend','tailor'].includes(p.kind))atelier(room,m)
  else mainFloor(room,m)
  m.finish()
}
