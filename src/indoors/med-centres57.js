import {deck,stairGalleries} from './museum-stairs.js'
import {display} from './retail-fixtures.js'
import {shoppingGlass} from './mall-glass.js'
import {marker} from './essen-displays54.js'
import {css,text} from './press.js'

const pi=Math.PI,turn=.5*pi,chrome=0xc0c1c2,both=[-1,1]
const chalk=0xf6f1e8,white=0xe6e1d8,peach=0xe6bda8,steel=0x807d79,oak=0xa3744a
const cherry=0xab323b,brown=0x805038,blue=0x21457f,purple=0x6f3a76,grey=0x4a4b4c
const gold=0xefbc43,ink=0x29272b,red=0xb32837,grass=0x53833d
const codes={
  'Пряжа':purple,'Рукодельница':purple,'Йола-маркет':cherry,'Экономка':0x336b47,
  'ФотоMania':0xc32b37,'Непоседа':0xc44079,'Максавит':red,'Акашево':0x175e42,
  'Ассорти':0x773169,'Уют':0x394780,'Mavy':0x852d55,'Чудотворец':0x5d321d,
  'Оксана':0x9f4d54,'Забава':grass,'38 попугаев':0x30788b,'Юрист':grey,'EngLand':0x923934,
  'Ozon':0x115cbb,'Лайф':0x44615b,'Учебный центр':blue,'Студия загара':0x866035
}
const color=t=>codes[t.name]||0x594171
const floor=t=>t.level<0?-1:(t.level||1)-1
const labels=['Цоколь   ·   Забава','ТЦ Новый   ·   Вход','2 этаж   ·   Учебный центр','3 этаж   ·   Студия загара']
function label(r,f,y,caption,u,h,v,w,d,c,sub){
  marker(r,caption,...f.point(u,h+y,v),w,d,f.yaw,c,sub)
}

// Modest narrow painted doors and numbered offices, with only the ground
// floor and the basement using the wider double-glazed openings.
function office(r,f,t,y,span,index){
  const c=color(t),leaf=index%2?-.411:.411,side=index%2?1:-1
  f.box(peach,0,y+1.548,-.114,span+.007,3.096,.197)
  f.box(0xd5a38c,0,y+.709,-.009,span,1.418,.055)
  f.box(0xaa8170,0,y+.051,.024,span,.101,.078)
  f.box(white,leaf,y+1.126,.049,1.276,2.251,.163)
  f.box(0x9d8a76,leaf,y+1.074,.136,1.151,2.143,.029)
  f.box(chalk,leaf,y+1.068,.157,1.12,2.117,.027)
  for(const v of [.526,1.516])f.box(white,leaf,y+v,.188,.926,.761,.035)
  f.box(steel,leaf+side*.443,y+1.089,.227,.053,.136,.061)
  f.box(steel,leaf+side*.369,y+1.092,.271,.161,.046,.048)
  const n=t.unit57?'КАБ. '+t.unit57:''
  label(r,f,y,t.name,leaf,2.472,.121,2.382,.401,c)
  if(n)label(r,f,y,n,leaf,1.584,.209,.591,.206,c)
  const poster=side*(span*.5-.963)
  f.box(0x858280,poster,y+1.527,.043,1.014,.872,.044)
  f.box(0xddd8d3,poster,y+1.527,.072,.939,.786,.032)
  for(let i=0;i<3;i++){
    const u=poster+(i-1)*.296
    f.box([chalk,0xecc899,0xccd9d4][i],u,y+1.531,.093,.259,.568,.016)
    for(let j=0;j<6;j++)f.box(0x8e8079,u,y+1.711-.076*j,.108,j===5?.15:.213,.014,.013)
  }
}
function stock(r,f,y,t,width){
  const name=t.name,c=color(t),n=Math.max(4,Math.floor(width/.481))
  const yarn=name==='Рукодельница',photo=name==='ФотоMania',phone=name==='Экономка'
  const clothes=t.type==='clothes',food=t.type==='convenience'
  const hues=[0x9f5267,0xf2da9e,0x346d92,0x589260,0x683e84,0x963c34,0xd99051]
  if(name==='Забава'||name==='38 попугаев'){
    for(let i=0;i<8;i++){
      const u=(i-3.5)*width/8
      f.box(i%2?gold:grass,u,y+.087,-.641,width/8,.057,1.172)
      for(let j=0;j<3;j++)
        f.box(hues[(i+2*j)%7],u,y+.384+j*.56,-1.207,width/8-.023,.547,.067)
    }
    const play=name==='Забава'
    for(const s of both){
      const x=s*1.251
      if(play&&s===1){
        f.box(0x43b9b4,x,y+.521,-.679,1.461,.866,.694)
        f.box(chalk,x,y+.967,-.679,1.49,.055,.725)
        for(const a of both)f.rod(ink,x+a*.334,y+1.01,-.689,.382,.048,.382)
        f.box(ink,x,y+.576,-.327,.516,.403,.043)
        f.box(0x678e95,x,y+.591,-.301,.402,.304,.019)
        continue
      }
      for(let i=0;i<3;i++)for(let j=0;j<3-i;j++)
        f.box(hues[(i+2*j+Number(s>0))%7],x+(j+i*.5-1)*.471,y+.354+i*.48,-.64,.466,.458,.412)
      f.ball(s>0?red:gold,x,y+1.792,-.651,.436,.447,.441)
    }
    return
  }
  if(name==='Ozon'){
    f.box(chalk,-.628,y+.544,-.652,2.1,.932,.522)
    f.box(blue,-.628,y+.487,-.381,2,.741,.034)
    label(r,f,y,'ПОЛУЧЕНИЕ',-.628,.54,-.342,1.786,.376,blue)
    f.box(ink,-.284,y+1.101,-.677,.063,.193,.041)
    f.box(ink,-.284,y+1.343,-.672,.612,.394,.035)
    f.box(0xbf9969,-1.35,y+1.217,-.699,.457,.393,.371)
    f.box(white,-1.35,y+1.217,-.497,.267,.115,.024)
    for(let j=0;j<13;j++)
      f.box(j%2?0x343338:0x54545a,1.441+(j-6)*.099,y+1.073,-.726+(j%2)*.034,.122,1.962,.083)
    label(r,f,y,'OZON',-.651,1.818,-1.204,1.986,.682,blue)
    return
  }
  if(name==='Оксана'){
    for(const s of both){
      const x=s*1.179
      f.box(brown,x,y+1.389,-1.199,1.556,1.56,.087)
      f.box(0xadb9b8,x,y+1.389,-1.141,1.434,1.425,.042)
      f.lamp(0xffefd4,x,y+2.036,-1.114,1.393,.062,.047)
      f.box(white,x,y+.872,-1.01,1.694,.053,.462)
      for(let i=0;i<4;i++)f.rod(hues[i],x+.692-.116*i,y+1.033,-.914,.087,.266,.087)
      f.rod(chrome,x,y+.124,-.551,.571,.093,.563)
      f.rod(steel,x,y+.362,-.551,.099,.441,.099)
      f.box(ink,x,y+.611,-.551,.651,.152,.616)
      f.box(ink,x,y+.922,-.276,.643,.663,.132,0,0,.097)
      f.box(chrome,x,y+1.247,-.278,.147,.311,.041)
      f.box(ink,x,y+1.4,-.246,.428,.188,.154)
    }
    return
  }
  if(name==='Чудотворец'){
    for(const s of both){
      const x=s*1.101
      f.box(oak,x,y+.559,-.813,2.188,.901,.69)
      f.box(0xd5a86e,x,y+1.024,-.813,2.162,.041,.691)
      f.box(brown,x,y+1.586,-1.168,2.09,1.075,.141)
      if(s>0){
        f.box(chrome,x,y+1.534,-.923,2.041,.039,.41)
        for(let i=0;i<5;i++)for(const h of [1.124,1.627]){
          const u=x+(i-2)*.375
          f.box(ink,u,y+h,-.856,.227,.077,.366)
          f.ball(i%2?ink:brown,u,y+h+.109,-.843,.244,.193,.361)
          f.rod(i%2?ink:brown,u,y+h+.212,-.936,.182,.241,.179)
        }
      }else{
        for(let i=-5;i<=5;i++)for(const h of [1.877,1.593]){
          const u=x+i*.172
          f.box(gold,u,y+h,-1.021,.096,.081,.026)
          f.box(gold,u,y+h-.108,-1.021,.031,.18,.033)
        }
        f.box(steel,x,y+1.168,-.703,.823,.239,.382)
        f.rod(0x346767,x,y+1.329,-.705,.204,.701,.204,0,turn)
      }
    }
    return
  }
  if(photo){
    f.box(white,0,y+.513,-.778,width,.906,.596)
    f.box(chalk,0,y+.97,-.778,width+.034,.052,.654)
    f.box(ink,-.527,y+1.266,-.817,.704,.461,.058)
    f.box(0x8aba42,-.527,y+1.266,-.778,.627,.383,.052)
    label(r,f,y,'Mania',0,.561,-.471,1.317,.461,cherry)
    for(let j=0;j<n;j++){
      const u=((j+.5)/n-.5)*width
      f.box(hues[j%7],u,y+1.82,-1.208,width/n-.033,.84,.069)
      f.ball(0xeac09d,u,y+1.947,-1.145,.261,.332,.07)
      f.ball(0x434b54,u,y+1.576,-1.151,.412,.303,.072)
    }
  }else if(clothes){
    f.box(steel,0,y+1.931,-.679,width,.043,.045)
    for(let j=0;j<n;j++){
      const u=((j+.5)/n-.5)*width
      const color=hues[j%7]
      f.box(steel,u,y+1.875,-.678,.019,.113,.048)
      f.box(color,u,y+1.44,-.677,.446,.769,.088,.412)
      for(const s of both)f.box(color,u+.197*s,y+1.569,-.655,.129,.421,.139,.41,.224*s)
      f.box(chalk,u,y+1.729,-.529,.111,.063,.029)
    }
  }else{
    f.box(0x98846d,0,y+.52,-.939,width,.914,.601)
    f.box(c,0,y+.577,-.602,width,.653,.047)
    f.box(white,0,y+.987,-.939,width+.037,.076,.658)
    for(let i=0;i<3;i++){
      const h=1.074+i*.364
      f.box(steel,0,y+h,-.916,width,.052,.461)
      for(let j=0;j<n;j++){
        const u=((j+.5)/n-.5)*width,hue=hues[(j*3+i*2)%7]
        if(yarn)f.ball(hue,u,y+h+.178,-.927,.411,.27,.325)
        else if(food){
          f.rod(i===1?cherry:hue,u,y+h+.161,-.922,.19,.264,.198)
          f.box(0xe99461,u,y+h+.166,-.768,.169,.108,.027)
        }else{
          f.box(phone?ink:hue,u,y+h+.177,-.896,phone?.183:.331,.269,.148)
          if(phone)f.lamp(hue,u,y+h+.181,-.817,.149,.213,.015)
          else f.box(chalk,u,y+h+.161,-.805,.257,.069,.023)
        }
        f.box(0xf7de8a,u,y+h,-.679,.141,.064,.017)
      }
    }
  }
}

function vitrine(r,f,t,y,span,h){
  const c=color(t),wide=span-.146
  f.box(chalk,0,y+h*.5,-1.32,span,h,.101)
  f.box(chalk,0,y+(2.274+h)*.5,-.621,wide,h-2.274,1.337)
  f.box(0xaca19b,0,y+.036,-.641,wide,.072,1.303)
  for(const s of both){
    f.box(white,s*(span*.5-.046),y+h*.5,-.621,.103,h,1.322)
    f.box(chalk,s*(wide*.5-.034),y+1.165,.028,.083,2.324,.102)
    f.box(chalk,s*.578,y+1.143,.03,.063,2.221,.067)
    f.box(steel,s*.443,y+1.11,.112,.039,.478,.083)
    f.box(c,s*.269,y+1.286,.086,.371,.078,.018)
  }
  f.lamp(0xffefd4,0,y+2.212,-.482,wide-.123,.046,.227)
  f.box(steel,0,y+.062,.024,wide,.081,.087)
  f.box(chalk,0,y+2.249,.048,wide,.082,.107)
  f.box(white,0,y+1.098,.031,.067,2.216,.056)
  f.box(c,0,y+2.521,.062,wide,.484,.107)
  const sub=t.name==='Чудотворец'?'РЕМОНТ ОБУВИ':t.name==='Рукодельница'?'ПРЯЖА И ФУРНИТУРА':''
  label(r,f,y,t.name,0,2.514,.132,wide-.081,.451,c,sub)
  stock(r,f,y,t,wide-.302)
  const [x,,z]=f.point(0,0,0)
  r.windows.push([x,z,y,wide,f.yaw])
}
function indexPlate(r,x,y,z,yaw,items,heading,c){
  const f=display(r,x,z,yaw),count=Math.max(3,items.length),h=1.274,w=2.477
  f.box(steel,0,y+1.328,0,w+.089,h+.097,.074)
  f.label('med57'+heading,385,254,(g,W,H)=>{
    g.fillStyle=css(c);g.fillRect(0,0,W,H)
    text(g,heading,W*.5,19,W-28,'bold 24px sans-serif')
    const gap=(H-43)/count
    for(const [i,t] of items.entries()){
      const top=36+gap*i
      g.fillStyle=i%2?'#e7ded2':'#f3ede0';g.fillRect(8,top,W-16,gap-3)
      g.fillStyle=css(color(t));g.fillRect(14,top+5,9,gap-12)
      text(g,t.name,36,top+gap*.5-1,284,'bold 22px sans-serif',ink,'left')
      if(t.unit57)text(g,'№ '+t.unit57,W-21,top+gap*.5-1,52,'bold 18px sans-serif',blue,'right')
    }
  },0,y+1.328,.048,w,h)
}

function row(r,s,items,n,med){
  const {kit:k,dy:y,block}=med?{kit:r.kit,dy:0,block:r.block}:deck(r,n)
  const h=med?r.height:r.balcony.rise-.234
  const hall=r.profile.hall,side=r.width*.5-hall,d=r.depth
  block(s*(hall+side*.5),0,side+.134,d)
  const span=Math.min(med?4.304:5.175,(d-2.24)/Math.max(1,items.length))
  const cap=(d-span*items.length)*.5
  for(const a of both){
    const z=a*(d-cap)*.5
    k.box(med?white:peach,s*(hall+.114),h*.5,z,.242,h,cap+.018)
    k.box(0x8e6d5f,s*(hall-.03),.088,z,.065,.168,cap)
    if(cap>3.74){
      k.box(0xc8917f,s*(hall-.042),1.061,z,.073,.086,cap)
      const x=s*(hall-.089)
      if(n&&n!==-1){
        k.box(steel,x,1.797,z,.08,1.61,1.868)
        k.box(0x9aaab3,x-s*.043,1.797,z,.051,1.511,1.766)
        k.box(chalk,x-s*.078,1.797,z,.048,1.511,.057)
        k.box(chalk,x-s*.079,2.106,z,.044,.058,1.78)
      }else if(a===1){
        const nav=n?'ДЕТСКАЯ КОМНАТА':'ВТОРОЙ ЭТАЖ   →'
        marker(r,nav,x-s*.023,y+1.87,z,2.722,.52,-s*turn,n?grass:blue)
      }
    }
  }
  for(const [j,unit] of items.entries()){
    const z=((items.length-1)*.5-j)*span,f=display(r,s*hall,z,-s*turn)
    if(n>0)office(r,f,unit.tenant,y,span,j)
    else vitrine(r,f,unit.tenant,y,span,h)
    r.portals.push({...unit,x:s*(hall-.975),z,ground:y,r:1.291})
  }
  k.box(0xb9a585,s*(hall-.224),.014,0,.108,.017,d-.19)
}
function medvedevHall(r){
  const {kit:k,depth:d,height:h,profile:p}=r
  const ground=r.directory
  for(const s of both){
    const items=ground.filter((a,j)=>j%2===Number(s>0))
    row(r,s,items,0,true)
    indexPlate(r,s*3.605,0,-d*.5+.127,0,items.map(u=>u.tenant),s<0?'ЛЕВЫЙ РЯД':'ПРАВЫЙ РЯД',cherry)
    const x=s*2.52
    for(const z of [-5.073,5.073]){
      k.box(0xdcc6ac,x,h*.5,z,.302,h,.302)
      k.box(steel,x,.216,z,.327,.432,.327)
      r.block(x,z,.354,.354)
      for(const a of both)marker(r,s<0?'←   Товары':'Услуги   →',x,2.499,z+a*.186,1.461,.338,a>0?0:pi,cherry)
    }
    const z=.143
    k.box(steel,x,.288,z,.598,.438,2.452)
    k.box(oak,x,.515,z,.686,.107,2.497)
    k.box(white,x,.323,z,.623,.251,2.446)
    r.block(x,z,.696,2.536)
    ;(r.waiting??=[]).push({x,z:z+.593,yaw:s*turn,speed:0,seated:.54,ground:0,phone:s<0,variant:s<0?3:2,phase:1.53})
    for(let j=-3;j<=3;j++){
      const lx=s*(p.hall-1.887)
      k.box(steel,lx,h-.107,j*3.113,.502,.123,1.592)
      k.lamp(0xfff9e3,lx,h-.176,j*3.113,.467,.046,1.543)
    }
  }
  shoppingGlass(r)
}

function novoGallery(r){
  const b=stairGalleries(r,{
    levels:3,basement:true,width:1.79,offset:1.938,start:3.26,end:-2.96,steps:18,
    pale:0xc9bca1,iron:0x696768,bronze:0x865037,accent:0x9c3430,step:0xcab9ab,slab:0xd9cdbf,ceiling:0xf1e8dd,
    titles:labels.slice(1),down:['К игротеке','К выходу','На второй этаж'],
    labels:[labels[1],labels[2]],
    focus(p){
      const i=Math.round((p.ground||0)/this.rise)
      if(!i)return
      this.labels[1]=labels[i+1]
      this.upstairs=r.portals.find(q=>q.tenant&&q.ground===i*this.rise)||this.upstairs
    }
  })
  for(const n of [-1,0,1,2]){
    const {kit:k,dy:y}=deck(r,n),d=r.depth
    const items=r.directory.filter(a=>floor(a.tenant)===n)
    if(n<0){
      k.box(white,0,-.116,0,r.width,.232,d)
      for(const s of both)k.box(0xe3cfb6,0,b.rise*.5,s*(d-.18)*.5,r.width,b.rise,.18)
    }
    for(const s of both)row(r,s,items.filter((a,j)=>j%2===Number(s>0)),n,false)
    const z=-d*.5+.241
    indexPlate(r,n?0:-2.961,y,z,0,items.map(u=>u.tenant),labels[n+1],n<0?grass:cherry)
    if(n)marker(r,labels[n+1],0,y+1.555,d*.5-.207,3.506,.631,pi,n<0?grass:blue)
    else marker(r,'←  Подъём     •     Цоколь  →',2.907,1.636,z,2.978,.441,0,blue)
    // Keep lights and floor joints clear of the full stair openings.
    for(const x of [-3.528,0,3.528]){
      for(let j=-2;j<=2;j++){
        k.box(steel,x,b.rise-.307,j*3.773,.294,.083,1.576)
        k.lamp(0xfff5dc,x,b.rise-.354,j*3.773,.221,.038,1.535)
      }
    }
    for(let j=-17;j<=17;j++)if(Math.abs(j)>6)
      k.box(0xb79f87,0,.009,j*.586,2*r.profile.hall,.008,.013)
    for(const s of both)for(let j=1;j<=7;j++){
      const x=s*j*.586
      if(Math.abs(x)>1&&Math.abs(x)<3.05)continue
      k.box(0xc4b49f,x,.01,0,.013,.008,d-.115)
    }
  }
  shoppingGlass(r)
  b.focus({ground:b.rise})
}
export function medCentresHall(r){
  if(r.profile.code==='novo57')novoGallery(r)
  else medvedevHall(r)
}
