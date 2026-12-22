import {museumStairs} from './museum-stairs.js'
import {local,museumMaterials,cabinet,island,sides,pi,brass,cream,red,ebony,oak,burgundy} from './museum-forms.js'
import {nationalDress} from './museum-textiles.js'
import {shop,shelter,labour,desk} from './museum-dioramas.js'
import {contacts} from './contacts.js'
import {plant} from './food-display.js'
import {sign} from './finish.js'
import {text} from './press.js'

const brown=0x663428,pine=0xd49d60,ivory=0xf5ebd7
function label(k,caption,x,y,z,w=2.38,h=.403){
  k.box(burgundy,x,y,z,w+.077,h+.057,.058)
  k.label('arrow'+caption,351,55,(c,W,H)=>{
    c.fillStyle='#752725';c.fillRect(0,0,W,H)
    text(c,caption,W*.5,H*.529,W-21,'bold 26px Georgia')
  },x,y,z+.031,w,h,false)
}
function motif(c,w,h,variant=0){
  c.fillStyle='#f9ebce'
  c.fillRect(0,0,w,h)
  const half=w*.5,unit=w/22
  const square=(x,y,n,col)=>{
    c.fillStyle=col
    c.save();c.translate(x,y);c.rotate(pi*.25);c.fillRect(-n/2,-n/2,n,n);c.restore()
  }
  for(let i=0;i<5;i++){
    const y=h*(.123+.19*i)
    for(let j=0;j<5;j++){
      const x=half+(j-2)*w*.19
      square(x,y,unit*2.39,i%2?'#8f2224':'#502624')
      square(x,y,unit*1.873,'#f9ebce')
      square(x,y,unit*1.343,'#8e2223')
      square(x,y,unit*.842,variant%2?'#231429':'#ebbd75')
      for(const s of sides)for(const t of sides)square(x+unit*1.629*s,y+unit*1.599*t,unit*.721,'#b5352c')
    }
  }
  c.fillStyle='#691723'
  for(const s of sides)c.fillRect(half+s*(half-9)-3,0,6,h)
}
function sampler(k,u,v,y,color){
  k.rod(color,u,y+.012,v,.213,.028,.213)
  k.rod(cream,u,y+.027,v,.174,.017,.174)
  for(let j=0;j<8;j++){
    const a=pi*.25*j
    k.box(burgundy,u+.062*Math.sin(a),y+.041,v+.062*Math.cos(a),.024,.007,.031,a+pi*.25)
  }
}
function workshop(room){
  const z=-room.depth*.5
  const k=local(room,0,4.228,-.342)
  for(const s of sides){
    const u=.969*s
    k.box(0x484441,u,.356,0,.061,.705,.794)
    for(const f of sides){
      const x=.604*s
      k.box(f===1?0x1d7980:0xc27228,x,.437,f*.848,.471,.106,.413)
      k.box(0x4c423c,x,.213,f*.848,.126,.42,.167)
      k.box(0x4c423c,x,.052,f*.848,.48,.076,.409)
      k.box(f===1?0x1d7980:0xc27228,x,.697,f*1.021,.441,.392,.075)
      sampler(k,x,f*.214,.756,pine)
      k.box(0xece3d6,x-.281,.761,f*.279,.204,.014,.219)
      for(let j=0;j<3;j++)k.box([red,pine,ebony][j],x-.307+j*.042,.775,f*.243,.014,.013,.149,.161)
    }
  }
  k.box(pine,0,.714,0,2.214,.073,1.08)
  k.block(0,0,2.258,2.177)
  label(k,'Мастерская',.017,1.237,0,1.132,.233)
  for(const s of sides)k.box(brass,s*.412,.941,0,.026,.376,.027)
  k.object(-1.813,.04,'Заглянуть в мастерскую',[
    'На синем стуле забыли рисунок. Четыре окна, труба и смешная кошка на крыше. Подписано «Наш дом, когда вырасту».',
    'Лист с оборота. «Когда вырасту, я буду водить троллейбус. А мама будет звонить в колокольчик на остановках».'
  ])
  const hall=local(room,0,0,z)
  for(const s of sides){
    const x=s*5.066
    hall.box(0x8e5732,x,1.484,.072,1.651,2.216,.099)
    hall.label('embroid',184,274,motif,x,1.484,.129,1.554,2.092)
    plant(hall,x+1.38*s,0,.653,1.321,true)
    hall.block(x+1.38*s,.617,.594,.631)
  }
  // An original miniature puppet stage and two carved horse silhouettes.
  const scene=local(room,0,-3.884,-.42)
  scene.box(brown,0,.431,0,2.864,.856,.873)
  scene.box(0x783c25,0,.888,0,2.911,.077,.937)
  for(const s of sides){
    scene.box(brass,s*1.241,1.63,-.286,.107,1.511,.096)
    for(let i=0;i<5;i++)
      scene.box(i%2?burgundy:red,s*(1.189-.093*i),1.619,-.22+.013*i,.14,1.352,.083,0,s*.029*i)
    const x=s*.375
    scene.ball(s>0?cream:pine,x,1.307,.092,.524,.227,.162)
    scene.ball(s>0?cream:pine,x-s*.17,1.465,.097,.129,.324,.132,0,.428*s)
    scene.ball(s>0?cream:pine,x-s*.234,1.632,.116,.269,.126,.138,0,s*.183)
    scene.ball(ebony,x-s*.199,1.652,.177,.019,.019,.017)
    scene.box(burgundy,x,1.333,.189,.218,.113,.021)
    for(const a of sides)scene.box(s>0?cream:pine,x+a*.145,1.116,.104,.053,.364,.069,0,a*.134)
    scene.rod(oak,x,1.872,.102,.008,1.011,.009)
  }
  scene.box(0x2d5663,0,1.612,-.318,2.373,1.438,.041)
  label(scene,'Театр миниатюр',0,2.389,-.223,2.651)
  scene.block(0,0,2.938,.966)
  scene.object(0,1.131,'Рассмотреть сцену',[
    '«Две лошадки». Стоит отпустить одну нить, и кони кланяются. Директор пробовал оплатить им овёс. Бухгалтерия выдала опилки.'
  ])
  const entry=local(room,0,0,0)
  for(const s of sides){
    const u=3.823*s
    entry.box(0x1f5959,u,.406,3.456,2.176,.126,.647)
    for(const a of sides)entry.box(0x302728,u+.842*a,.192,3.456,.083,.392,.481)
    entry.block(u,3.456,2.19,.67)
  }
  sign(room,0,2.608,3.35,3.029,.401,0,0x7d2827,'←   Археология  ·  2 этаж')
  room.kit.box(brown,0,2.612,3.292,3.124,.468,.096)
  for(const s of sides)room.kit.box(ebony,s*1.305,2.931,3.292,.018,.434,.022)
}
function jewellery(k,x,z,y,pieces=16){
  for(let i=0;i<pieces;i++){
    const a=pi*(i/(pieces-1)-.5)
    const u=x+.277*Math.sin(a),v=z+.211*Math.cos(a)
    k.rod(i%3?brass:0x9b9792,u,y+.015,v,.047,.021,.047)
    k.rod(i%3?0x743516:ebony,u,y+.027,v,.024,.004,.024)
  }
  for(const a of sides)k.box(0x95623c,x+.277*a,y+.012,z-.099,.017,.015,.201)
}
function medallions(k){
  k.label('red-sampler',188,281,motif,.041,1.479,.131,1.563,1.877)
  for(const s of sides){
    k.box(ebony,s*.99,.643,.534,.417,.678,.397)
    k.box(ebony,s*.99,1.124,.541,.287,.38,.286)
    k.rod(ebony,s*.99,1.573,.536,.193,.591,.194)
    k.ball(0x3c3a39,s*.99,1.386,.554,.611,.36,.359)
    for(let j=0;j<19;j++){
      const a=pi*(j/18-.5)
      const u=s*.99+.237*Math.sin(a),y=1.432-.219*Math.cos(a)
      k.rod(j%2?brass:0xc9a475,u,y,.748,.064,.017,.064,0,0,pi/2)
      if(j%3===0)k.rod(0x976f43,u,y-.047,.752,.014,.014,.014,0,0,pi/2)
    }
  }
  k.box(ebony,0,.389,.973,2.463,.18,.567)
  jewellery(k,-.584,.938,.483)
  jewellery(k,.584,.938,.483)
}
function ancient(room){
  const z=-room.depth/2+.189
  const wardrobe=local(room,1,0,z)
  cabinet(wardrobe,4.465,1.453,'Костюм и вышивка',{base:0x557641})
  nationalDress(wardrobe)
  wardrobe.object(0,2.227,'Рассмотреть вышивку',[
    'Рисунок повторяется, но одна фигурка у самого края выбивается из ряда. На нижнем платке справа вышита крохотная птица.',
    'В 2021 году здесь открыли выставку об истории мари. Костюм показывает, как менялись украшения на протяжении веков.'
  ],true)
  const hut=local(room,1,-4.731,z)
  cabinet(hut,4.419,1.489,'У воды',{base:0x926f48})
  shelter(hut)
  hut.object(0,2.233,'Осмотреть жилище',[
    'Сначала взгляд цепляется за очаг. Потом видишь узкий каркас, натянутый полог и мелкую гальку по краям. За стеклом уместился целый берег.'
  ])
  const bronze=local(room,1,4.368,z)
  cabinet(bronze,3.514,1.373,'Металл и ткань')
  medallions(bronze)
  room.contacts.spot(0,room.balcony.rise,z+1.443,5.301,1.223)
  room.contacts.spot(-4.731,room.balcony.rise,z+1.482,5.114,1.376)
  room.contacts.spot(4.368,room.balcony.rise,z+1.371,4.076,1.353)
  for(const s of sides){
    const k=local(room,1,3.343*s,.273)
    island(k,s===1?'Украшения':'Керамика')
    if(s===1){
      jewellery(k,-.417,.014,1.061)
      jewellery(k,.417,.014,1.061)
    }else{
      for(let i=0;i<4;i++){
        const color=[0xb88153,0x795742,0x8c4d2e,0x62544b][i]
        const x=(i-1.5)*.394
        k.loft(x,1.059,0,[[0,.077],[.045,.116],[.135,.153],[.216,.116],[.252,.082],[.282,.107],[.294,.112],
          [.296,.092],[.244,.067,.067,0x473327],[.09,.054,.054,0x412d21],[.077,.003,.003,0x37291b]],color)
        for(let l=0;l<=2;l++)k.rod(l%2?color:cream,x,1.186+.013*l,0,.306,.009,.306)
      }
    }
    room.contacts.spot(3.343*s,room.balcony.rise,.273,2.733,1.494)
  }
}
function historical(room){
  const z=-room.depth/2+.176,h=2*room.balcony.rise
  const office=local(room,2,0,z)
  desk(office)
  office.object(0,2.241,'Прочитать машинописный лист',[
    'Из рассказа «Смена». На вокзале ждали двоих. С поезда сошёл один человек с чемоданом. В чемодане мяукнул второй пассажир.',
    'К полудню кот знал все тёплые места в машине. К вечеру водитель знал, что домой вернётся с котом.'
  ],true)
  room.contacts.spot(0,h,z+.928,2.77,1.671)
  const shopfront=local(room,2,-4.331,z)
  cabinet(shopfront,3.081,1.473,'Купеческая лавка',{base:0xb99163,back:0xd9ccb1})
  shop(shopfront)
  shopfront.object(0,2.196,'Осмотреть счёты',[
    'На старом прилавке хватало места и для чая, и для выручки. Сосчитайте тёмные костяшки в каждом ряду. Ответ в следующей заметке.',
    'Две. Чётная пара помогает делить десяток пополам и быстро находить середину ряда.'
  ])
  const work=local(room,2,4.307,z)
  cabinet(work,2.892,1.374,'Город и производство',{base:0x9b9d96})
  labour(work)
  work.object(0,2.199,'Рассмотреть фотоаппарат',[
    'Из записной книжки фотографа. «Новый цех не влезал в кадр, пришлось очень долго пятиться. Теперь есть снимок прекрасного потолка».'
  ])
  for(const s of sides){
    room.contacts.spot(4.31*s,h,z+1.451,3.834,1.281)
    const k=local(room,2,s*3.47,.112)
    island(k,s>0?'Цех и конструкторы':'Обмен и торговля')
    for(let j=0;j<4;j++){
      const x=.429*(j-1.5)
      if(s>0){
        k.rod(ebony,x,1.098,0,.274,.087,.271)
        k.rod(0x827d70,x,1.169,0,.139,.118,.139)
        for(let t=0;t<11;t++){
          const a=t*pi*2/11
          k.box(0x625b54,x+.136*Math.sin(a),1.105,.136*Math.cos(a),.049,.081,.069,a)
        }
        k.rod(ebony,x,1.216,0,.083,.028,.083)
      }else{
        k.box(0xf2d5a5,x,1.092,-.041,.316,.012,.194)
        for(let m=0;m<3;m++){
          k.rod(brass,x+(m-1)*.083,1.074,.243,.069,.021,.072)
          k.rod(0x755130,x+(m-1)*.083,1.089,.243,.047,.009,.051)
        }
      }
    }
    room.contacts.spot(s*3.47,h,.112,2.621,1.57)
  }
}
function trim(room){
  for(let index=1;index<3;index++){
    const k=local(room,index,0,room.depth*.5-.087,pi)
    label(k,index===1?'3 этаж   ·   Вехи истории   ←':'Спуск на 2 этаж   ←',0,2.124,.097,3.661)
    for(const s of sides){
      k.box(brown,3.82*s,1.487,.073,1.774,2.193,.116)
      k.label('embroid',184,274,motif,3.82*s,1.485,.143,1.697,2.134)
      plant(k,5.359*s,0,.752,1.62)
      k.block(5.359*s,.795,.751,.836)
      k.box(0x91603a,s*3.878,.417,2.186,2.034,.112,.691)
      k.box(0x704128,s*3.878,.737,1.887,2.034,.483,.077)
      for(const j of sides)k.box(ebony,s*3.878+j*.781,.206,2.186,.066,.407,.551)
      k.block(s*3.878,2.193,2.104,.731)
      room.contacts.spot(s*3.878,room.balcony.rise*index,room.depth*.5-2.187,2.431,1.447)
      const wall=local(room,index,s*(room.width*.5-.05),-5.571,-s*pi*.5)
      wall.box(brown,0,1.312,.051,2.988,2.321,.094)
      wall.box(cream,0,1.313,.113,2.894,2.204,.033)
      for(const a of sides)wall.label('embroid',184,274,motif,a*1.117,1.327,.146,.535,2.109)
      const name=index===1?'Археология':'Вехи истории'
      label(wall,name,0,1.535,.159,1.592,.359)
      wall.label('museum-mark'+index,157,122,(c,w,h)=>{
        c.fillStyle='#efa647';c.fillRect(0,0,w,h)
        text(c,String(index+1),w*.5,h*.531,w-31,'bold 94px Georgia',ebony)
      },0,.844,.163,.637,.523)
    }
  }
}

export function archaeology(room){
  room.objects=[]
  room.contacts=contacts(room)
  museumStairs(room)
  museumMaterials(room)
  workshop(room)
  ancient(room)
  historical(room)
  trim(room)
  room.museum.finish()
  room.contacts.finish()
  room.waiting=[1,2].map((i,j)=>({
    x:j?-4.189:4.381,z:room.depth*.5-2.234,ground:room.balcony.rise*i,variant:j?24:11,
    seated:.473,program:true,yaw:0,phase:2.33+j*3,speed:0
  }))
}
