import {Shape,ShapeGeometry} from 'three'
import {display} from './retail-fixtures.js'
import {counter,plaque,samples} from './hardware-desk.js'
import {css,text} from './press.js'

const both=[-1,1],turn=Math.PI/2,ink=0x303437,steel=0xb3b6b5,timber=0xcf9d59
const white=0xeee9dd,green=0x394f37,orange=0xe14f19
const lure=[0xe05428,0xb5c427,0xebb52a,0x37989f,0x6799ba,0xca3553]
const title={peledysh:'МЕЛОЧИ ДЛЯ ЛОВЛИ',fresh:'ОТДЕЛ 6   •   2 ЭТАЖ',may:'СПИННИНГИ И ЛЕСКА',
  sudachok:'СНАСТИ И ПРИКОРМКА',tour:'ЛОВЛЯ И ПОХОДЫ',vetluga:'ОТДЫХ НА ВОДЕ'}

// Small repeating packet art is one atlas entry per colourway. No image
// downloads and no individual meshes for the hooks inside each blister.
function packets(f,seed,y,z,w,h){
  const tone=seed%3
  f.label('lures53-'+tone,480,239,(g,W,H)=>{
    g.fillStyle='#f0eee3';g.fillRect(0,0,W,H)
    for(let i=0;i<12;i++)for(let j=0;j<4;j++){
      const n=(i*17+j*7+tone)%lure.length,c=css(lure[n])
      g.save();g.translate(20+i*40,30+j*59)
      g.fillStyle='#9e9a90';g.fillRect(-16,-23,34,52)
      g.fillStyle='#ffffff';g.fillRect(-17,-25,33,51)
      g.fillStyle=(n+tone)%4?c:'#323b41';g.fillRect(-17,-25,33,11)
      g.fillStyle='#746655';g.fillRect(-5,-28,10,5)
      g.strokeStyle='#535b5c';g.lineWidth=1.1
      g.beginPath();g.moveTo(-2,3);g.lineTo(-2,17);g.bezierCurveTo(-3,24,7,23,5,16);g.stroke()
      g.rotate((n-2)*.178)
      g.fillStyle=c;g.beginPath();g.ellipse(0,1,6+n*.53,12,.126,0,Math.PI*2);g.fill()
      g.fillStyle='#25262a';g.fillRect(-1,-6,3,3)
      g.fillStyle='#f8f6dd';g.fillRect(-3,-2,2,9)
      g.restore()
    }
  },0,y,z,w,h)
}

function casework(f,p,seed,high=true){
  const frame=p.angling==='fresh'?0xbab9af:p.shelf
  f.box(frame,0,.313,.253,1.861,.586,.466)
  f.box(ink,0,.069,.258,1.86,.107,.5)
  f.box(0xd0d5d3,0,.619,.264,1.881,.033,.518)
  for(const a of both){
    f.box(steel,.91*a,high?1.301:.856,.451,.034,high?1.666:.584,.033)
    f.box(ink,.191*a,.41,.497,.176,.021,.022)
  }
  for(let j=0;j<(high?2:1);j++){
    const y=.637+.358*j
    for(let i=-5;i<=5;i++){
      const x=.153*i,q=(seed+j+5+i)%6,c=lure[q]
      if(j===0){
        f.rod(q%2?ivory:ink,x,y+.063,.349,.116,.127,.116)
        f.rod(c,x,y+.134,.349,.121,.023,.121)
        f.box(white,x,y+.061,.403,.068,.063,.01)
      }else{
        f.box(c,x,y+.083,.341,.13,.166,.146)
        f.box(white,x,y+.103,.418,.099,.071,.013)
      }
    }
    f.box(0xb9c4c6,0,y+.336,.258,1.877,.026,.478)
    f.box(steel,0,y+.326,.486,1.886,.037,.021)
    for(const a of [-2,0,2])f.box(0xf4dd9e,a*.329,y+.322,.503,.133,.058,.011)
  }
  if(high){
    f.box(0xe4e1d7,0,1.306,.068,1.85,1.686,.066)
    packets(f,seed,1.729,.104,1.783,.767)
    f.box(frame,0,2.146,.232,1.89,.074,.458)
    f.lamp(0xf9edd1,0,2.091,.405,1.667,.021,.036)
    plaque(f,0,2.312,.168,1.758,.263,['ПРИМАНКИ','КРЮЧКИ','ГРУЗИЛА'][seed%3],p.accent)
  }else{
    f.box(0xcfd8d7,0,1.026,.256,1.893,.076,.543)
    for(let j=-4;j<=4;j++){
      const u=j*.173
      f.rod(ink,u,1.246,.216,.013,.356,.013)
      f.ball(j%2?orange:white,u,1.216,.216,.057,.161,.057)
      f.rod(j%2?0xc0c83b:orange,u,1.392,.216,.025,.089,.025)
    }
  }
  f.block(0,.264,1.916,.555)
}

const ivory=0xeee6ce
function rods(f,p,count,backed=true){
  const width=count*.132+.114,light=p.angling==='may',wood=light?timber:p.shelf
  if(backed)f.box(light?0x2a5c90:0x575955,0,1.15,.048,width,2.297,.071)
  f.box(wood,0,.133,.297,width,.244,.403)
  f.box(wood,0,.93,.188,width,.093,.198)
  for(const s of both)f.box(wood,s*(width/2-.025),.611,.171,.075,1.197,.319)
  for(let i=0;i<count;i++){
    const x=(i-(count-1)*.5)*.132,len=1.248+(i*3%7)*.105,y=1.02+.5*len,z=.297+.039*(i%2)
    f.rod(i%3===0?0xab895d:ink,x,.578,z,.047,.721,.047)
    f.rod(black,x,.979,z,.039,.249,.039)
    f.box(0x282e34,x,y,z,.021,len,.02)
    for(const d of [0,.429,.884])f.box(i%3?steel:orange,x,1.148+d*len,z,.026,.026,.029)
    if(i%3===1){
      f.box(ink,x,.746,z+.043,.022,.049,.119)
      f.rod(0x9ea0a5,x,.725,z+.113,.101,.084,.101,0,0,turn)
      f.rod(ink,x,.725,z+.159,.096,.014,.096,0,0,turn)
      f.rod(lure[i%6],x,.725,z+.172,.058,.016,.058,0,0,turn)
    }
    if(i%2===0)f.box(white,x+.023,1.387+(i%3)*.094,z+.026,.089,.154,.013,0,.109*(i%3-1))
  }
  f.block(0,.283,width+.028,.59)
}
const black=0x1d2428

function packs(f,kind){
  const coats=kind==='may',camp=kind==='tour'
  f.box(0x767a70,0,1.327,.149,2.038,1.979,.137)
  f.box(ink,0,.186,.33,2.047,.339,.627)
  f.box(steel,0,2.216,.334,2.026,.087,.58)
  for(let i=-1;i<=1;i++){
    const x=i*.611,c=i===-1?green:i===1?0x6f7449:camp?0x754533:0x36554a
    if(coats){
      f.box(c,x,1.521,.39,.472,.741,.223)
      f.ball(c,x,1.901,.356,.51,.248,.197)
      for(const s of both){
        f.box(c,x+.131*s,.866,.388,.246,.814,.201,0,.066*s)
        f.box(c,x+.227*s,1.544,.437,.131,.562,.154,0,.134*s)
        f.box(black,x+.142*s,.513,.471,.231,.213,.318)
      }
    }else{
      f.box(ink,x,1.563,.246,.437,.806,.133)
      f.box(c,x,1.433,.433,.466,.676,.367)
      f.box(c,x,1.759,.465,.503,.18,.389)
      f.box(0x535f3c,x,1.356,.641,.308,.304,.133)
      for(const s of both)f.box(0x303931,x+s*.134,1.456,.675,.033,.598,.039)
      f.box(white,x,1.729,.667,.146,.039,.011)
      const roll=camp?0x2d687e:0x52654d
      f.rod(roll,x,.61,.397,.287,.488,.287,0,turn)
      for(const a of both)f.rod(ink,x+a*.127,.61,.397,.292,.039,.292,0,turn)
    }
  }
  f.block(0,.384,2.051,.803)
}

function cooler(f,p){
  f.box(steel,0,.493,.401,1.627,.931,.777)
  f.box(ink,0,.981,.407,1.668,.056,.816)
  for(const a of both){
    f.box(0xb5d2d7,.396*a,1.014,.403,.758,.031,.746)
    f.box(steel,.097*a,1.047,.449,.062,.032,.361)
  }
  plaque(f,0,.577,.805,1.266,.331,'НАЖИВКА',p.accent)
  f.block(0,.397,1.701,.839)
}

function chair(f){
  for(const a of both){
    const x=a*.286
    for(const j of both)f.box(0x64665f,x,.31,.36,.027,.811,.027,0,0,j*.697)
    f.box(ink,x,.765,.127,.036,.637,.032,0,0,-.11)
    f.box(ink,x,.724,.376,.051,.041,.506)
  }
  f.box(green,0,.594,.36,.597,.059,.461)
  f.box(green,0,.934,.101,.591,.318,.053,0,0,-.11)
  f.block(0,.35,.684,.717)
}

function tent(f){
  f.box(0x384437,0,.092,.742,1.93,.181,1.41)
  for(const s of both){
    f.box(0x687448,.469*s,.774,.712,.077,1.586,1.384,0,.641*s)
    f.box(0x3e472d,.469*s,.774,1.406,.105,1.597,.065,0,.641*s)
    f.box(orange,.536*s,.11,1.424,.063,.181,.074)
  }
  f.box(0x3e472d,0,1.394,.711,.142,.08,1.461)
  f.block(0,.731,1.946,1.485)
}

function boardSample(room){
  const x=-room.width/2,z=room.depth/2-1.722
  samples(room,'angling',x,z,{title:'ЦВЕТ ПРИМАНКИ',prompt:'Сменить цвет приманки',
    colors:[0xda631c,0x95c62e,0x3095af,0xeacc4c],
    lines:['Мандарин','Лайм','Голубая спинка','Золотистый окунь']})
  const f=display(room,x,z,turn)
  // The printed sheet is opaque. Put the live sample in front of it and
  // retain its existing material, so a change of colour needs no new atlas.
  const body=new Shape()
  body.moveTo(-.33,.038)
  body.bezierCurveTo(-.297,.214,-.036,.176,.21,.062)
  body.lineTo(.382,.14)
  body.lineTo(.339,-.065)
  body.lineTo(.201,.005)
  body.bezierCurveTo(-.053,-.04,-.238,-.172,-.33,.038)
  const swatch=room.scene.getObjectByName('Сменный образец')
  swatch.geometry.dispose()
  swatch.geometry=new ShapeGeometry(body,10)
  f.label('chub53',212,149,(g,W,H)=>{
    g.fillStyle='#283742';g.fillRect(0,0,W,H)
    g.lineWidth=1.5;g.strokeStyle='#c2d0cb'
    for(const a of [-.11,.12]){
      const x=(a+.48)*W/.96
      g.beginPath();g.moveTo(x,61);g.lineTo(x,103)
      g.bezierCurveTo(x,111,x+12,111,x+10,100);g.stroke()
    }
    text(g,'ВОБЛЕР   •   90 мм',106,127,188,'bold 14px sans-serif','#efdfbb')
  },0,1.483,.214,.966,.709)
  f.rod(ink,-.262,1.547,.23,.076,.008,.076,0,0,turn)
  f.rod(white,-.269,1.552,.237,.033,.007,.033,0,0,turn)
  for(let i=0;i<5;i++)f.box(ink,-.146+.069*i,1.559-.008*i,.23,.016,.093-.007*i,.01,0,-.28)
}

// The public counter in the Peledysh hall shares its seller and saved
// stock with direct visits. Most of the window remains see-through.
export function tackleCounter53(f,w){
  const n=10,gap=(w-1.11)/n
  f.box(0x53624f,-w*.5+.487,1.335,.071,.891,1.414,.027)
  for(let j=0;j<7;j++){
    const u=-w*.5+.142+.113*j
    f.box(j%2?0xce9852:ink,u,.852,.297,.049,.427,.051)
    f.box(ink,u,1.537,.297,.024,1.041,.024)
    f.box(lure[j%6],u,1.473,.293,.032,.093,.028)
    if(j%2===0)f.rod(steel,u,1.008,.353,.091,.069,.091,0,0,turn)
  }
  for(const y of [.715,1.674])f.box(timber,-w*.5+.477,y,.224,.907,.054,.197)
  f.box(steel,-w*.5+.996,1.357,.308,.038,1.476,.511)
  f.box(white,.491,1.391,.109,w-1.046,1.411,.033)
  f.label('smallhooks53',337,146,(g,W,H)=>{
    g.fillStyle='#eee9d9';g.fillRect(0,0,W,H)
    for(let i=0;i<13;i++)for(let j=0;j<3;j++){
      const x=5+i*25,y=j*48+3
      g.fillStyle=css(lure[(i+j)%6]);g.fillRect(x,y,21,41)
      g.fillStyle='#fefefe';g.fillRect(x+2,y+7,17,31)
      g.fillStyle='#354a51';g.fillRect(x+7,y+16,7,17)
    }
  },.49,1.705,.127,w-1.057,.715)
  for(let j=0;j<2;j++){
    const y=.659+j*.318
    f.box(steel,.49,y,.351,w-1.026,.03,.403)
    for(let i=0;i<n;i++){
      const x=.49+(i-(n-1)*.5)*gap
      if(j){
        f.rod(black,x,y+.095,.292,.093,.168,.093)
        f.rod(lure[i%6],x,y+.184,.292,.099,.023,.099)
      }else{
        f.box(lure[(i+3)%6],x,y+.125,.342,.148,.23,.093)
        f.box(white,x,y+.128,.391,.122,.128,.012)
      }
      if(i%2)f.box(0xffefd3,x,y+.016,.553,.142,.054,.022)
    }
  }
}

export function anglingRoom53(r){
  const {profile:p,width:w,depth:d}=r,type=p.angling
  const side=(s,z)=>display(r,w*s/2,z,-s*turn)
  counter(r,title[type],w<6.12)
  const back=display(r,0,-d/2)
  packets(back,1,1.335,.076,2.298,1.103)
  if(type==='peledysh'){
    casework(side(-1,-1.23),p,1)
    rods(side(1,-1.833),p,11)
    casework(side(1,.411),p,0,false)
    casework(side(1,2.412),p,2)
  }else if(type==='fresh'){
    for(const s of both){
      casework(side(s,-2.613),p,1)
      casework(side(s,-.661),p,s+3)
    }
    rods(side(-1,1.392),p,12)
    rods(side(1,1.786),p,15)
    packs(side(1,3.994),'may')
    casework(display(r,1.743,.101,-turn),p,1,false)
  }else if(type==='may'){
    for(const z of [-2.782,-.671,1.44])rods(side(-1,z),p,14)
    casework(side(1,-2.31),p,0)
    casework(side(1,-.38),p,1)
    packs(side(1,1.87),'may')
    cooler(side(1,4.01),p)
    rods(display(r,1.995,.93,-turn),p,16,false)
    rods(display(r,2.023,.93,turn),p,16,false)
  }else if(type==='tour'){
    for(const z of [-2.212,.005])packs(side(-1,z),type)
    rods(side(1,-2.303),p,13)
    casework(side(1,-.164),p,2)
    packs(side(1,2.101),type)
    for(const x of [1.617,2.581])chair(display(r,x,2.084))
  }else if(type==='vetluga'){
    tent(side(-1,-.477))
    casework(side(-1,-2.737),p,2)
    cooler(side(1,3.91),p)
    for(const z of [-2.523,-.414])rods(side(1,z),p,14)
    casework(side(1,1.736),p,1)
    chair(display(r,-1.775,.285))
  }else{
    rods(side(-1,-1.259),p,12)
    packs(side(1,-1.937),'sudachok')
    cooler(side(1,.216),p)
    casework(side(1,2.39),p,2)
  }
  boardSample(r)
}
