import {schoolScreen} from './child-hospital56.js'
import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {glass} from './food-cases.js'
import {css,text} from './press.js'
import {activity} from './procedures.js'
const paper=0xf5f2ea,ink=0x30405a,coal=0x384043,steel=0xa7b2b9
const aqua=0x08b99a,red=0xc2343a
const colors=[0xf1ad35,0x3077ac,0x4ab3a4,0xc43e47,0x739c45]
function displayScreen(f,t,x=0){
  const stroke=(c,color,width)=>{c.lineWidth=width;c.strokeStyle=css(color);c.stroke()}
  f.box(coal,x,1.493,.126,1.121,.725,.078)
  f.label('trainer-screen',290,179,(c,W,H)=>{
    c.fillStyle='#192837';c.fillRect(0,0,W,H)
    c.beginPath()
    for(let i=0;i<19;i++){c.moveTo(i*16,0);c.lineTo(i*16,H)}
    for(let i=0;i<12;i++){c.moveTo(0,i*16);c.lineTo(W,i*16)}
    stroke(c,0x233d50,1.2)
    if(t==='pulse'){
      c.beginPath()
      for(let i=0;i<4;i++){
        const sx=9+i*72
        for(const [a,b] of [[0,82],[10,82],[19,70],[25,88],[32,26],[40,127],[47,73],[55,82],[72,82]])c.lineTo(sx+a,b)
      }
      stroke(c,0x54f3b3,3.8)
    }else if(t==='sight'){
      for(let i=0;i<3;i++)for(let j=0;j<=1+i;j++){
        const a=i*1.7+j*3.1
        c.beginPath();c.arc(W/2+(j-.5-i*.5)*(76-i*9),32+i*43,21-i*4,a+.39,a+5.9)
        stroke(c,paper,8-i*1.2)
      }
    }else if(t==='smile'){
      for(let j=0;j<7;j++){
        const a=j-3
        c.save();c.translate(145+a*26,76-a*a*2.7);c.rotate(-a*.155)
        c.fillStyle=css([0xd1ab8a,0xffcb9c,0xf5e2c7,paper][3-Math.abs(a)])
        c.beginPath();c.moveTo(-11,-28);c.quadraticCurveTo(0,-39,11,-28)
        c.lineTo(13,25);c.quadraticCurveTo(0,30,-13,25);c.fill();c.restore()
      }
    }else{
      for(let j=0;j<5;j++){
        c.fillStyle=css(j===2?0xffdc68:aqua)
        c.fillRect(11+j*57,50,45,33)
        text(c,j===2?'296':'269',33+j*57,67,41,'bold 21px Arial',ink)
      }
    }
    text(c,activity(t),W/2,H-20,W*.88,'bold 20px Arial',paper)
  },x,1.496,.172,1.062,.653,false)
}

function labRack(f){
  f.box(0x546a78,.162,.981,.337,.383,.044,.193)
  f.box(0xc3d0d5,.162,1.06,.337,.383,.033,.193)
  for(let i=0;i<8;i++){
    const u=.009+i*.043
    for(const v of [.295,.381]){
      f.rod(paper,u,1.082,v,.031,.169,.031)
      f.rod(v>.3?colors[Math.floor(i/2)]:colors[(i+2)%5],u,1.166,v,.038,.036,.038)
      f.rod(0x314d6b,u,1.116,v,.033,.008,.033)
    }
  }
}

function viewer(f){
  f.box(0xb4bdbc,-.332,.968,.431,.384,.061,.266)
  f.rod(steel,-.332,1.138,.368,.062,.358,.062)
  f.box(0xdcdad4,-.332,1.311,.41,.315,.211,.218)
  for(const s of [-1,1]){
    const x=-.332+s*.071
    f.rod(coal,x,1.318,.554,.123,.127,.123,0,0,Math.PI*.5)
    f.rod(0x1c2e37,x,1.318,.622,.098,.021,.098,0,0,Math.PI*.5)
    f.rod(0x448290,x+.01,1.325,.635,.034,.01,.034,0,0,Math.PI*.5)
    f.rod(steel,-.332+s*.181,1.141,.607,.022,.369,.022)
  }
  f.rod(0x62858a,-.332,1.193,.626,.034,.376,.056,0,Math.PI/2)
  f.box(0x62858a,-.332,1.191,.615,.374,.022,.054)
}
function model(f){
  for(const s of [-1,1]){
    const y=1.069+s*.091
    f.rod(0xce897f,-.21,y,.421,.247,.067,.196)
    for(let i=0;i<9;i++){
      const a=i*Math.PI/8,x=-.21-.115*Math.cos(a),v=.416+.092*Math.sin(a)
      f.box(paper,x,y-.048*s,v,.039,.045,.045,Math.PI*.5-a)
    }
  }
  for(let i=0;i<4;i++){
    const x=.129+.055*i
    f.rod(steel,x,1.036,.441,.019,.174,.019)
    f.ball([0xe5edfe,0xffe3af,0xe29d6f,0xae8778][i],x,1.141,.44,.071,.085,.043)
  }
}
function sensor(f){
  f.box(paper,-.204,1.012,.386,.385,.121,.281)
  f.box(0x5d727a,-.234,1.091,.372,.207,.042,.183,0,0,.148)
  f.box(0x87bfa1,-.234,1.117,.381,.159,.02,.119,0,0,.148,false)
  f.rod(0xe06848,-.076,1.09,.43,.045,.026,.045)
  for(let i=0;i<5;i++){
    f.rod([0x4b5360,0xb4babc][i%2],.062+i*.036,1.059,.417,.193,.038,.192,0,0,Math.PI*.5)
  }
  f.rod(0x384250,.206,1.059,.436,.117,.037,.117,0,0,Math.PI*.5)
}

function kiosk(f,p){
  f.box(p.front,0,.449,.345,1.516,.871,.561)
  f.box(ink,0,.068,.36,1.509,.114,.55)
  f.box(paper,0,.912,.349,1.593,.067,.626)
  for(const s of [-1,1]){
    f.box(0xe3e6de,s*.38,.527,.631,.734,.7,.038)
    f.box(steel,s*.079,.723,.662,.025,.149,.032)
  }
  displayScreen(f,p.station)
  plaque(f,0,2.073,.115,1.492,.264,'ТРЕНАЖЁР',p.accent)
  if(p.station==='focus')labRack(f)
  else if(p.station==='sight')viewer(f)
  else if(p.station==='smile')model(f)
  else sensor(f)
  f.block(0,.343,1.614,.654)
}

export function displayStock(r,f,p){
  const vet=['pets','vetshop','groom'].includes(p.mode)
  const brushes=p.mode==='dental',audio=p.mode==='audio'
  const w=1.41
  f.box(0xdfe4e1,0,1.02,.054,w,2,.08)
  f.box(0xdde8e7,0,.228,.24,w,.412,.434)
  for(const s of [-1,1])f.box(paper,s*.679,1.229,.223,.059,1.643,.449)
  for(let j=0;j<5;j++){
    const y=.452+j*.376
    f.box(0xccd6d7,0,y,.248,w,.037,.461)
    f.box(0xf8faf1,0,y-.029,.408,w,.011,.036,0,0,0,false)
    if(j===4)continue
    for(let i=0;i<8;i++){
      const u=(i-3.5)*.156,c=colors[(j*19+Math.floor(i*.599)+r.seed)%5]
      if(brushes||(!vet&&i%3===0)){
        f.box(paper,u,y+.178,.217,.132,.308,.162)
        f.box(c,u,y+.236,.302,.13,.087,.014)
        f.rod(c,u,y+.146,.361,.024,.249,.025)
        f.box(paper,u,y+.258,.373,.027,.077,.014)
      }else if(vet&&((i+j)%3!==1)){
        f.rod(paper,u,y+.122,.302,.119,.216,.119)
        f.rod(c,u,y+.137,.302,.122,.079,.122)
        f.rod(c,u,y+.239,.302,.102,.049,.101)
      }else{
        const h=.216+.018*((i+j)%4)
        f.box(c,u,y+.022+h*.5,.276,.132,h,.193)
        f.box(paper,u,y+.157,.381,.122,.098,.014)
        f.box(ink,u,y+.171,.395,.083,.012,.014)
        if(audio)f.ball(steel,u,y+.063,.418,.047,.085,.063)
      }
    }
  }
  const lab=brushes?'ЩЁТКИ И ПАСТЫ':audio?'СЛУХОВЫЕ АППАРАТЫ':vet?'ДЛЯ ПИТОМЦЕВ':'ОРТОПЕДИЯ'
  plaque(f,0,2.116,.338,1.414,.227,lab,p.accent)
  glass(r,[f.point(-.663,.423,.473),f.point(.663,.423,.473),f.point(.663,1.958,.473),f.point(-.663,1.958,.473)])
  f.block(0,.257,w+.031,.517)
}

const pin=['«Доставка на дом» — наконец-то заказ, который я сам могу забрать по дороге.',
  'Внизу мелким шрифтом. «Сотрудники просят не примерять выставочные образцы на статую у входа».']
const cat=['«Пропал Барсик. Серый, хвост колечком». Поверх ручкой приписано «Нашёлся. Сам пришёл».',
  'На доске объявлений. «Кошка в машине ведёт себя тихо. Исключения составляют поездки».']

export function booth(room){
  const p=room.profile,w=room.width,z=Math.max(room.zCounter+2.74,.083)
  const frame=display(room,w/2,z,-Math.PI/2),x=w/2-1.474
  if(p.station){
    if(p.paediatric)schoolScreen(frame,p)
    else kiosk(frame,p)
    room.objects=[{x,z,ground:0,station:p.station,prompt:activity(p.station),read(g){
      g.ui?.counter?.(this)
      return 'Тренажёр · '+activity(this.station)
    }}]
  }else{
    displayStock(room,frame,p)
    const words=['audio','ortho'].includes(p.mode)?pin:cat
    let i=room.seed%2
    room.objects=[{x,z,ground:0,prompt:'Прочитать объявление',read(){return words[i++%2]}}]
  }
}
