import {display} from './retail-fixtures.js'
import {text,css} from './press.js'
import {sign} from './finish.js'
import {register} from './food-display.js'
import {glass} from './food-cases.js'
import {tyre} from './service-wheels.js'

const pi=Math.PI,turn=pi/2
const iron=0x465059,black=0x1d2126,steel=0xbac1c5,red=0xb6372b,blue=0x1c5486
const ivory=0xebe9df,wood=0xc09a61,oak=0xd4b786,white=0xf5f2e7
const paints=[0x235380,0x972d26,0x2d5949,0x554539,0x6a6b63,0xdd8a27,0x394c5c,0x885631,0x307a6b,0x25314b,0x316aa0,0x283a54]
const categories=['Фильтры','Масла','Свет','Электрика','Ремни','Уход','Колонки','Магнитолы','Автошампунь','Пена','Брелок','Метка']
const pack=['МАСЛЯНЫЙ','5W-40','H7','АКБ','КОМПЛЕКТ','ЗИМА','60 ВТ','УНИВЕРСАЛ','5 Л','ДЛЯ МОЙКИ','ОХРАНА','ПОИСК']

function product(k,u,y,v,w,h,index,id){
  const n=index%categories.length
  k.label('autoparts'+id+n,134,86,(ctx,W,H)=>{
    ctx.fillStyle=css(paints[n]);ctx.fillRect(0,0,W,H)
    ctx.fillStyle='#efe9dd';ctx.fillRect(0,19,W,49)
    text(ctx,categories[n].toUpperCase(),W*.5,34,W-8,'bold 18px Arial','#1f2c37')
    text(ctx,pack[n],W*.5,55,W-7,'bold 17px Arial',paints[n])
    ctx.fillStyle='#f9ebcd'
    for(let i=0;i<8;i++)ctx.fillRect(70+7*i,72,3,7)
  },u,y,v,w,h)
}

function can(k,x,y,z,i,clean){
  const color=i%3===0?0xc49433:i%3===1?0x616d77:0x344354
  k.box(color,x,y+.128,z,.207,.256,.113)
  k.box(color,x-.038,y+.274,z,.125,.043,.098)
  k.box(color,x+.088,y+.267,z,.032,.081,.072)
  k.box(color,x+.027,y+.298,z,.155,.029,.072)
  k.rod(black,x-.074,y+.316,z,.064,.043,.064)
  product(k,x,y+.153,z+.059,.167,.119,clean?8+i%2:1,1)
  k.box(ivory,x-.073,y+.017,z+.062,.047,.021,.009)
}

function battery(k,x,y,z,i){
  k.box(black,x,y+.09,z,.321,.18,.172)
  k.box(i%2?blue:red,x,y+.187,z,.331,.029,.182)
  for(const s of [-1,1])k.rod(steel,x+s*.118,y+.217,z,.031,.042,.031)
  product(k,x,y+.097,z+.088,.267,.119,3,1)
}

function sound(k,x,y,z,i){
  k.box(black,x,y+.156,z,.271,.292,.129)
  k.rod(iron,x,y+.157,z+.081,.241,.077,.241,0,0,turn)
  k.rod(i%2?steel:0xb17435,x,y+.157,z+.127,.192,.021,.192,0,0,turn)
  k.rod(black,x,y+.157,z+.144,.158,.021,.158,0,0,turn)
  k.rod(iron,x,y+.157,z+.161,.084,.023,.084,0,0,turn)
}

function beacon(k,x,y,z,i){
  const tone=i%2?0x185793:0x273342
  k.box(tone,x,y+.154,z,.211,.292,.129)
  k.box(0xc3ced8,x,y+.154,z+.069,.191,.273,.014)
  k.box(black,x,y+.154,z+.083,.126,.206,.027)
  k.box(0x66bddc,x,y+.197,z+.098,.102,.069,.008)
  k.box(white,x,y+.202,z+.104,.067,.028,.004)
  for(const s of [-1,1])k.box(s===1?red:steel,x+s*.026,y+.119,z+.098,.043,.037,.008)
  k.box(iron,x,y+.075,z+.098,.084,.016,.008)
}
function washer(k,x,y,scale){
  const amber=0xe6ad24
  const top=y+.854*scale
  k.box(black,x,y+.338,0,.316,.538,.219)
  k.box(amber,x,y+.358,.038,.291,.485,.221)
  k.box(black,x,y+.153,.155,.261,.078,.073)
  k.box(black,x,y+.423,.124,.236,.163,.094)
  k.rod(amber,x,y+.421,.174,.095,.028,.095,0,0,turn)
  for(const s of [-1,1]){
    k.rod(black,x+s*.16,y+.098,-.021,.199,.063,.199,0,turn)
    k.rod(steel,x+s*.194,y+.098,-.021,.079,.014,.079,0,turn)
    k.box(black,x+s*.098,(y+.562+top)/2,-.073,.043,top-y-.561,.042)
  }
  k.box(black,x,top,-.077,.278,.043,.063)
  k.rod(iron,x+.235,y+.61,.023,.023,.703,.023,0,.029)
  k.box(black,x+.237,y+.401,.019,.067,.201,.043)
  k.box(red,x+.238,y+.367,.043,.018,.104,.016)
  for(let i=0;i<12;i++){
    const a=pi*(i+.5)/6
    k.box(black,x-.139+.116*Math.cos(a),y+.391+.16*Math.sin(a),.199,.091,.028,.038,0,a-turn)
  }
}

function displayCase(room,k,width,mode,cap=0){
  const {profile:p}=room
  const side=p.lada?white:0xbcbfc0
  const color=p.lada?0x0e63a6:room.accent
  const n=Math.max(1,Math.floor(width/1.49))
  const span=width/n
  k.box(side,0,1.141,-.136,width,2.273,.069)
  k.box(iron,0,.079,.063,width,.154,.419)
  for(let i=0;i<=n;i++){
    const x=-width*.5+span*i
    k.box(side,x,1.142,.047,.039,2.278,.417)
    if(i===n)continue
    for(let j=0;j<5;j++){
      const label=j===4
      const y=.18+.422*j
      const shelf=mode==='security'?[0,2,2,0,0][j]:mode==='tools'?[3,3,2,i%2?0:3,2][j]:mode==='audio'?[0,0,2,2,0][j]:mode==='washStock'?[1,1,0,1,0][j]:
        mode==='oil'?[1,0,1,1,0][j]:[3,0,1,0,2][j]
      const count=Math.floor((span-.029)/(shelf===3?.359:shelf===1?.258:shelf===2?.301:.254))
      for(let u=0;u<count;u++){
        const seed=i*7+j*3+u+cap
        const a=x+.038+(u+.5)*(span-.076)/count
        if(shelf===1)can(k,a,y+.024,.081,seed,p.clean)
        else if(shelf===3)battery(k,a,y+.031,.065,seed)
        else if(shelf===2&&mode==='security')beacon(k,a,y+.063,.037,seed)
        else if(shelf===2&&mode==='audio')sound(k,a,y+.063,.037,seed)
        else{
          const h=label?.236:.169
          const t=mode==='security'?10+seed%2:mode==='filter'?0:mode==='washStock'?5:mode==='audio'?6+seed%2:shelf===2?2:mode==='tools'?3:seed%6
          k.box(paints[t],a,y+.038+h*.5,.066,.213,h,.215)
          product(k,a,y+.038+h*.5,.176,.191,h*.836,t,0)
          if(!label)k.box((seed%2===0)?0x9ea0a6:0x4e6281,a,y+.052+h+.041,.055,.217,.092,.202)
        }
        if(u%2===0)k.box(0xffe6b3,a,y+.025,.239,.088,.048,.009)
      }
    }
  }
  for(let i=0;i<=5;i++){
    const y=.18+i*.422
    k.box(white,0,y,.048,width,.044,.379)
    k.box(color,0,y+.004,.249,width,.054,.02)
  }
  if(p.lada||mode==='security'||mode==='audio'||mode==='tools')glass(room,
    [k.point(-width/2,.181,.268),k.point(width/2,.181,.268),k.point(width/2,2.286,.268),k.point(-width/2,2.286,.268)])
  if(p.lada){
    for(let i=0;i<=n;i++)k.box(steel,-width/2+i*span,1.234,.271,.029,2.143,.029)
    k.lamp(0xd4e7e9,0,2.23,.222,width-.085,.027,.063)
  }
  k.block(0,.067,width+.051,.454)
}

function serviceDesk(room){
  const {kit:k,width:w,zCounter:z,profile:p}=room
  const length=Math.min(w*.506,p.lada?3.05:3.724)
  const edge=p.lada?0x1363a6:black
  const front=p.lada?0xe9ebe9:oak
  const cover=p.lada?steel:0x514b44
  const main=p.code==='sernur20'
  k.box(edge,0,.487,z,length,.958,.726)
  if(p.lada){
    for(let i=0;i<3;i++){
      const x=(i-1)*length/3
      k.box(front,x,.529,z+.365,length/3-.016,.802,.043)
      k.box(edge,x,.568,z+.406,length/3-.033,.033,.23)
      for(let j=0;j<3;j++){
        k.box(blue,x+(j-1)*.233,.733,z+.423,.192,.279,.154)
        k.box(ivory,x+(j-1)*.233,.763,z+.51,.135,.087,.013)
      }
      k.box(front,x,.262,z+.448,length/3-.05,.228,.201)
      k.box(steel,x+length/6-.035,.631,z+.513,.029,.646,.028)
    }
    glass(room,[[-length/2,.366,z+.531],[length/2,.366,z+.531],[length/2,.958,z+.531],[-length/2,.958,z+.531]])
  }else{
    for(const s of [-1,1])k.box(front,s*length*.25,.522,z+.369,length*.5-.057,.819,.029)
    k.box(0xc9a76b,0,.531,z+.386,.018,.812,.013)
  }
  k.box(cover,0,.971,z+(p.lada?.09:0),length+.06,.078,p.lada?.881:.851)
  k.box(edge,0,.951,z+(p.lada?.536:.43),length+.061,.059,.022)
  room.block(0,z+(p.lada?.082:0),length+.071,p.lada?.923:.871)
  register(k,-.689,1.015,z-.039)
  if(main){
    const shift=-length*.5-.466
    k.box(black,shift,.528,z+.288,.975,1.017,.946)
    k.box(oak,shift,.538,z+.759,.948,.834,.024)
    k.box(cover,shift,1.041,z+.289,1.036,.068,1.024)
    room.block(shift,z+.292,1.049,1.038)
    register(k,shift,1.081,z+.275)
  }
  const stand=display(room,.749,z)
  stand.box(black,0,1.029,.089,.581,.042,.319)
  stand.box(ivory,0,1.058,.083,.534,.029,.301)
  for(let i=0;i<3;i++)stand.rod(0x9d6730,-.106+i*.081,1.068,.149,.029,.205,.029,0,-1.34)
}

function exhaust(room,k){
  for(const s of [-1,1]){
    k.box(steel,s*.591,1.18,0,.053,2.278,.065)
    k.box(k.yaw?iron:steel,s*.591,.075,0,.189,.106,.65)
  }
  for(let i=0;i<3;i++){
    const y=.379+i*.692
    k.box(iron,0,y+.204,.035,1.158,.063,.071)
    k.rod(0xa6afa9,-.08,y+.193,.142,.294,.533,.235,0,turn)
    k.rod(0xb9c0ba,.327,y+.194,.172,.074,.39,.074,0,turn)
    k.rod(steel,-.347,y+.097,.149,.071,.226,.071)
    k.rod(0x8c9395,-.439,y-.013,.147,.079,.239,.079,0,turn)
    k.rod(iron,-.553,y-.013,.147,.055,.036,.055,0,turn)
  }
  k.block(0,.021,1.26,.616)
  sign(room,...k.point(0,2.416,.034),1.277,.241,k.yaw,room.accent,'Выхлоп')
}

function signboard(room,x,y,z,width,yaw,title){
  sign(room,x,y,z,width,.381,yaw,room.accent,title)
}

function assortment(room,k,width,label,mode){
  displayCase(room,k,width,mode)
  signboard(room,...k.point(0,2.548,.021),Math.min(width,3.813),k.yaw,label)
}

function lounge(room){
  const {kit:k,width:w,depth:d,profile:p}=room
  const x=w/2-1.026,z=d/2-2.116
  const side=display(room,x,z,-turn)
  side.box(black,0,.271,0,2.379,.441,.732)
  side.box(black,0,.621,-.318,2.413,.716,.228)
  for(let i=-1;i<=1;i++){
    side.box(0x443938,.692*i,.468,.052,.671,.142,.611)
    side.box(0x3c3434,.692*i,.749,-.189,.671,.407,.128,0,0,-.172)
  }
  for(const s of [-1,1])side.box(0x383131,s*1.126,.598,.041,.19,.272,.721)
  side.block(0,.014,2.435,.913)
  if(!p.slats)return
  const wall=x-1.816
  for(let j=0;j<13;j++){
    const u=wall+.217*j
    k.box(wood,u,1.719,z-1.488,.112,3.432,.139)
  }
  k.box(wood,x-.281,.341,z-1.202,2.499,.552,.411)
  k.box(black,x-.158,.741,z-1.202,.136,.305,.077)
  k.box(black,x-.158,1.349,z-1.222,1.965,1.128,.104)
  room.block(x-.443,z-1.251,2.846,.615)
  const screen=display(room,x-.158,z-1.161)
  screen.label('roadShow',405,224,(c,W,H)=>{
    c.fillStyle='#143754';c.fillRect(0,0,W,H)
    c.fillStyle='#35779e';c.fillRect(0,50,W,H)
    c.fillStyle='#a5d3d8';c.fillRect(0,124,W,H)
    c.fillStyle='#ad7725';c.fillRect(0,132,W,H)
    for(let i=0;i<16;i++){
      c.fillStyle=i%2?'#8f3720':'#b59736'
      c.beginPath();c.arc(i*26,131,15+i%3*9,0,pi*2);c.fill()
    }
    c.fillStyle='#333840'
    c.beginPath();c.moveTo(196,133);c.lineTo(284,224);c.lineTo(113,224);c.closePath();c.fill()
    c.fillStyle='#faf9f4';c.fillRect(195,147,3,22);c.fillRect(194,181,5,39)
    text(c,'ДОРОГИ МАРИЙ ЭЛ',W/2,22,313,'bold 25px Arial')
  },0,1.35,0,1.881,1.046,false)
}

export function partsStore(room,m){
  const {width:w,depth:d,profile:p,kit:k}=room
  const a=-d/2
  const length=Math.max(2.538,Math.min(w-1.12,6.826))
  const title=p.code==='sernur20'?'Запчасти  •  Подбор и заказ':p.lada?'Оригинальные запчасти':p.security?'Охранные системы':room.shop.label
  sign(room,0,2.74,a+.159,Math.min(4.679,w*.758),.689,0,p.accent,room.scene.name,title)
  serviceDesk(room)
  const rail=display(room,0,a+.205)
  displayCase(room,rail,length,p.security?'security':p.sound?'audio':p.clean?'washStock':p.lada||p.slats?'parts':'filter')
  if(p.slats){
    for(const s of [-1,1])k.box(wood,s*(length/2+.065),1.287,a+.243,.112,2.574,.272)
  }
  const sofa=p.sofa&&w>7.72&&d>7.16
  for(const s of [-1,1]){
    const facing=s<0?turn:-turn
    const x=s*(w/2-.353)
    const begin=a+1.061
    const end=(s>0&&sofa)?d/2-4.063:d/2-1.242
    const length=Math.min(end-begin-(s<0&&p.lada?1.508:0),5.113)
    const mode=p.security?'security':p.sound?'audio':p.clean?'washStock':p.code==='oil'?'oil':p.code==='filter'?'filter':s<0?'oil':'tools'
    if(length>1.3)assortment(room,display(room,x,begin+length*.5,facing),length,
      p.security?(s<0?'Брелоки':'Метки и маяки'):p.sound?'Автозвук':p.clean?'Автохимия':s<0?'Масла и фильтры':'Электрика',mode)
    if(p.lada&&s<0)exhaust(room,display(room,x,end-.664,facing))
  }
  if(sofa)lounge(room)
  if(!p.lada&&(w>8.34&&d>7.76||p.clean&&w>7.91&&d>7.32)){
    const f=display(room,-w/2+1.749,d/2-(p.clean?2.611:1.913))
    f.box(iron,0,.108,0,1.797,.173,.421)
    f.box(oak,0,.207,0,1.812,.053,.462)
    if(!p.sound&&!p.clean&&!p.security){
      for(const s of [-1,1])tyre(m,f,s*.423,.626,0,.802,'z',18)
      f.block(0,.01,1.852,.514)
      sign(room,...f.point(0,.113,.231),1.468,.171,0,black,'Шины')
      return true
    }else if(p.clean){
      for(let i=-1;i<=1;i++)washer(f,i*.545,.234,.965+.096*i)
      sign(room,...f.point(0,.115,.231),1.473,.169,0,black,'Минимойки')
      f.block(0,.013,1.862,.536)
    }else{
      for(let i=-2;i<=2;i++)(p.security?beacon:sound)(f,i*.328,.242,0,i)
      f.block(0,0,1.862,.491)
    }
  }
}
