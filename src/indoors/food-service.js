import {sign} from './finish.js'
import {print,text} from './press.js'
import {menuBoard,pattern,cuisine,poster,landscape} from './food-print.js'
import {
  bakery,bottle,breadRack,espresso,griddle,kitchen,pendant,plant,register,
  takeaway,black,brass,ivory,nut,oak,steel,
} from './food-display.js'

const pi=Math.PI,stain=0x472719,dark=0x1c1517
export function arch(k,x,y,z,r,color,block=.146){
  const n=19
  for(let i=0;i<n;i++){
    const a=pi*(i+.5)/n
    k.box(i%2?color:color-0x090909,x+Math.cos(a)*r,y+Math.sin(a)*r,z,
      block,pi*(r-block*.3)/n,.17,0,a)
  }
}

function door(k,x,z){
  k.box(0x301c15,x,1.083,z+.061,1.073,2.166,.122)
  k.box(0x261815,x,1.037,z+.132,.935,2.074,.039)
  for(let i=0;i<5;i++)k.box(0x3e2319,x,.25+i*.392,z+.162,.792,.313,.034)
  k.rod(steel,x+.356,1.045,z+.232,.069,.153,.069,0,0,pi/2)
  k.box(steel,x+.287,1.045,z+.309,.17,.036,.035)
}

function cabinet(room,x,z,w,stock=true,tone=nut){
  const k=room.kit
  k.box(tone,x,1.206,z+.048,w,2.412,.096)
  k.box(stock?0x53726c:0x282424,x,1.229,z+.104,w-.17,2.221,.022)
  const n=Math.min(13,Math.floor(w/.177))
  for(let j=0;j<4;j++){
    const y=.876+j*.381
    k.box(tone,x,y,z+.257,w,.056,.39)
    k.lamp(0xffe6bd,x,y-.033,z+.389,w-.118,.014,.014)
    if(stock)for(let i=0;i<n;i++)bottle(k,x+(w-.159)*((i+.5)/n-.5),y+.031,z+.227,i+j)
    else for(let i=0;i<n;i++){
      const a=x+(w-.159)*((i+.5)/n-.5)
      k.box(i%3?0xb98852:0xa74946,a,y+.156,z+.188,.106,.265,.112)
      k.box(ivory,a,y+.163,z+.249,.079,.102,.017)
    }
  }
  for(const s of [-1,1])k.box(tone,x+s*(w/2-.055),1.206,z+.224,.11,2.412,.439)
  k.box(tone,x,.427,z+.235,w,.854,.476)
  k.box(tone,x,2.448,z+.239,w+.083,.136,.477)
  room.block(x,z+.223,w,.482)
}

function counter(room,x,w,color,top,finish){
  const k=room.kit,z=room.zCounter
  k.box(color,x,.502,z,w,1.004,.824)
  k.box(black,x,.039,z,w-.027,.078,.833)
  k.box(top,x,1.024,z,w+.096,.064,.909)
  k.box(color,x,.944,z+.402,w+.029,.062,.059)
  if(finish==='slats'){
    const n=Math.floor(w/.061)
    for(let i=0;i<n;i++)k.box(i%5?0xc19465:0xcfa474,x+w*((i+.5)/n-.5),.49,z+.419,.045,.821,.034)
  }else if(finish==='panels'){
    const n=Math.round(w/.76)
    for(let i=0;i<n;i++){
      const a=x+w*((i+.5)/n-.5)
      k.box(color+0x090909,a,.474,z+.416,w/n-.073,.718,.032)
      k.box(color,a,.474,z+.432,w/n-.128,.659,.036)
      if(top===black)k.box(brass,a,.732,z+.478,.223,.026,.057)
    }
  }
  room.block(x,z,w+.069,.915)
  register(k,-.412,1.056,z+.099)
}

function pod(room){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  const back=-d/2
  // Arch, canopy and the two shallow steps are visible in the older views.
  const col=Math.ceil(w/1.49),rows=Math.ceil(d/1.49)
  for(let i=0;i<col;i++)for(let j=0;j<rows;j++)
    pattern(room,'tiles',w*((i+.5)/col-.5),.006,d*((j+.5)/rows-.5),w/col,d/rows,0,-pi/2)
  const l=-1.477
  counter(room,l,4.981,stain,dark,'plain')
  k.box(dark,l,.169,z+.414,4.98,.136,.021)
  for(let i=0;i<24;i++)k.box(i%2?0x452a20:0x4c3025,l+i*.205-2.36,.573,z+.42,.201,.698,.016)
  k.box(stain,l-2.484,.526,z-.61,.861,1.052,1.173,.214)
  k.box(dark,l-2.484,1.024,z-.61,.924,.064,1.259,.214)
  room.block(l-2.484,z-.61,1.042,1.386)
  cabinet(room,-1.082,back,2.9,true,stain)
  cabinet(room,-3.228,back,1.235,false,stain)
  k.box(stain,l,2.483,z-.973,5.388,.166,2.66)
  k.box(0x34211c,l,2.637,z+.305,5.404,.338,.22)
  for(let i=0;i<7;i++)k.rod(0xffeece,l+(i-3)*.794,2.391,z+.162,.147,.029,.147,0,0,0,false)
  for(const x of [l-2.5,l+2.464])k.rod(brass,x,1.794,z+.085,.055,1.5,.055)
  sign(room,l,2.653,z+.421,2.739,.252,0,0x34211c,'Подкогольная')
  menuBoard(room,'pod',.893,1.534,back+.063,.877,1.017)
  for(let i=0;i<3;i++){
    const a=-1.266-i*.302
    k.rod(ivory,a,1.086,z+.15,.259,.041,.259)
    for(let j=0;j<4;j++)k.ball(0xebd2a7,a+(j%2-.5)*.084,1.133,z+.15+(j<2?-.048:.048),.083,.062,.105,.36)
  }
  door(k,2.257,back)
  door(k,4.011,back)
  const wall=-w/2+1.069
  for(let i=0;i<2;i++)pattern(room,'cream',wall,h*(i+.5)/2,back+.018,2.126,h*.5)
  k.rod(0xefe3c1,wall,1.459,back+.046,1.252,.068,1.252,0,0,pi/2)
  k.box(ivory,wall,1.19,back+.092,1.26,.545,.07)
  arch(k,wall,1.447,back+.182,.728,0xc48554)
  k.box(oak,wall,1.399,back+.219,1.632,.122,.42)
  for(const x of [wall-.557,wall+.557])k.box(nut,x,1.201,back+.144,.079,.294,.209)
  k.box(nut,wall,2.514,back+.051,.447,.444,.087)
  k.rod(ivory,wall,2.514,back+.123,.309,.044,.309,0,0,pi/2)
  k.box(black,wall,2.578,back+.148,.015,.129,.011)
  k.box(black,wall+.045,2.514,back+.148,.089,.015,.011)
  const stairs=w/2-1.026
  for(let i=0;i<3;i++){
    k.box(0x9d8c7c,stairs,.079*(3-i),back+.433+.344*i,1.703,.158*(3-i),.345)
    k.box(steel,stairs-.774,.678+.16*(2-i),back+.433+.344*i,.049,1.148,.049)
  }
  k.rod(steel,stairs-.774,1.413,back+.784,.066,1.232,.066,0,0,pi/2+.427)
  k.box(0x432819,stairs,1.304,back+.07,1.582,2.592,.14)
  room.block(stairs,back+.674,1.716,1.355)
  // Freestanding bent-wire coat rack.
  const cx=wall,cz=back+1.08
  k.rod(black,cx,.922,cz,.03,1.844,.03)
  for(let i=0;i<4;i++){
    const a=pi*i/2
    k.box(black,cx+.144*Math.sin(a),.067,cz+.144*Math.cos(a),.043,.044,.322,a,0,.2)
    k.rod(black,cx+.068*Math.sin(a),1.712,cz+.068*Math.cos(a),.018,.209,.018,a,0,.804)
  }
  room.block(cx,cz,.579,.579)
}

function bakeryFront(room,code,seed){
  const {kit:k,width:w,depth:d,zCounter:z,height:h}=room
  const back=-d/2,size=Math.min(5.888,w-.72)
  const chain=code==='khleb',favorite=code==='favorite',flour=code==='flour',cake=code==='cakes'||code==='croissant'
  const center=chain||flour?Math.min(.62,(w-size)*.235):0
  const span=size*.394,left=center-.322*size
  counter(room,center,size,chain?0x9d613b:favorite?0xd9cbb4:flour?0x9b6b47:room.accent,black,favorite?'light':'panels')
  bakery(room,center+size*.28,1.066,z,span,3,cake)
  espresso(k,Math.min(-.948,left),1.056,z,room.accent)
  if(size>4.65)takeaway(k,left-.567,1.056,z+.213,room.accent,2)
  const rack=Math.min(2.46,size*.396)
  for(let i=0;i<2;i++){
    breadRack(room,left+i*rack,back+.263,rack,seed+i)
    room.block(left+i*rack,back+.259,rack,.532)
  }
  if(favorite){
    const yellow=0xffd11e
    for(let i=0;i<39;i++){
      const u=size*((i+.5)/39-.5)
      k.box(i%3?0xe8dbc6:0xdfd1bf,u,.521,z+.418,size/39-.008,.878,.034)
    }
    k.box(yellow,0,h-.579,back+.067,w,1.158,.113)
    k.box(yellow,2.406,1.6,back+.105,1.598,2.98,.082)
    print(room,'favBake',512,85,(g,W,H)=>{
      g.fillStyle='#252728'
      g.fillRect(0,0,W,H)
      for(const [i,t] of ['Курник   98 ₽','Яблочная слойка   90 ₽','Ватрушка   71 ₽'].entries()){
        text(g,t,(i+.5)*W/3,H*.45,W*.294,'italic 18px serif')
        g.fillStyle='#ced3b7';g.fillRect((i+.096)*W/3,H*.715,W*.27,1.37)
      }
    },-.84,h-.556,back+.137,4.658,.7)
    print(room,'favBread',162,182,(g,W,H)=>{
      g.fillStyle='#ffd11e';g.fillRect(0,0,W,H)
      g.strokeStyle='#4b2e09';g.lineWidth=5
      g.beginPath();g.moveTo(48,86);g.lineTo(48,43)
      g.bezierCurveTo(13,11,152,11,114,43)
      g.lineTo(114,86);g.closePath();g.stroke()
      text(g,'♥',81,54,49,'bold 38px serif','#6c4011')
      text(g,'ПЕКАРНЯ',81,118,144,'bold 27px sans-serif','#422509')
      text(g,'любимая',81,150,129,'italic 28px serif','#422509')
    },2.406,2.106,back+.156,1.381,1.549)
    for(let i=0;i<4;i++)pendant(k,center+size*((i+.5)/4-.5),h,z+.202,0xfffdf5,2.135)
    const spot={x:1.925,z:z+.961,ground:0,station:'screen',menu:'bakes',seller:room.tenant,
      prompt:'Пироги и слойки',sections:['Из печи'],read(g){g.ui.counter(this);return ''}}
    ;(room.objects??=[]).push(spot)
    return
  }
  if(flour){
    const mid=left+rack*.5
    k.box(stain,mid,1.449,back+.037,2*rack+.476,2.899,.051)
    for(let i=0;i<2;i++)arch(k,left+i*rack,1.911,back+.27,Math.min(.895,rack*.469),0xd6ac7d,.192)
  }
  const edge=Math.min(w/2-.621,center+size*.438)
  if(chain){
    pattern(room,'wallpaper',edge,1.521,back+.027,1.518,3.051)
    k.box(nut,edge,1.539,back+.057,1.194,1.434,.064)
  }
  menuBoard(room,cake?'cakes':'bread',edge,1.555,back+.102,1.081,1.316)
  if(!flour){
    k.box(nut,left+rack*.5,2.586,back+.077,2*rack-.094,.585,.144)
    sign(room,left+rack*.5,2.586,back+.157,Math.min(3.21,2*rack-.151),.537,0,nut,room.scene.name)
  }
  for(let i=0;i<4;i++)pendant(k,center+size*((i+.5)/4-.5),h,z+.202,ivory,chain?2.037:2.149,chain)
  if(chain&&w>7.72&&d>8.38){
    // L display return with a separate roll stand and room for the queue.
    const a=center-size*.5-.136,b=z+1.777
    const l=2.67
    k.box(0x9d613b,a,.474,b,.856,.948,l)
    k.box(black,a,.957,b,.939,.062,l+.032)
    room.block(a,b,.939,l+.038)
    for(let i=0;i<4;i++){
      k.box(nut,a+.441,.516,b+(i-1.5)*.64,.022,.712,.589)
      k.box(0x9d613b,a+.454,.516,b+(i-1.5)*.64,.021,.656,.54)
    }
    for(let t=0;t<3;t++){
      const y=1.023+t*.273
      k.box(0x423123,a,y,b,.687,.042,l-.043)
      k.box(0xb7d2cc,a+.36,y,b,.029,.022,l)
      for(let i=0;i<11;i++){
        const f=b+(i-5)*.222
        k.box(ivory,a,y+.035,f,.657,.025,.209)
        for(let j=-1;j<=1;j++){
          const u=a+j*.207
          k.ball([0xd78332,0xc37840,0xeeb15a][(i+t)%3],u,y+.098,f,.169,.108,.188)
          k.ball((i+t)%2?0xbb4131:0xffdfa8,u,y+.149,f,.061,.027,.071)
        }
      }
      k.lamp(0xffdb9c,a-.316,y+.209,b,.026,.021,l-.079)
    }
    for(const s of [-1,1])for(const q of [-1,1])k.box(steel,a+s*.366,1.411,b+q*l*.488,.026,.831,.027)
    k.box(steel,a,1.826,b-.607,.796,.018,1.161)
    k.box(steel,a,1.826,b+.607,.796,.018,1.161)
    for(const f of [b-.715,b+.715])pendant(k,a,h,f,ivory,2.081,true)
    poster(room,-w/2+1.195,1.659,back+.149,0,'bread',1.411,1.931)
  }
}

function blinFront(room){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  const size=Math.min(5.792,w-.836),back=-d/2
  counter(room,0,size,0x754836,ivory,'slats')
  for(let i=0;i<(size>4.719?3:2);i++)griddle(k,.728+.541*i,1.056,z-.021)
  takeaway(k,-1.21,1.056,z+.188,0xffcb22,4)
  if(size>4.004)espresso(k,-size*.5+.414,1.056,z,room.accent)
  k.box(0xf4af21,0,h*.5,back+.027,w-.114,h-.084,.056)
  k.box(steel,0,.483,back+.247,size,.966,.494)
  k.box(black,0,1.005,back+.26,size,.082,.527)
  room.block(0,back+.261,size,.526)
  for(let i=-1;i<=1;i++){
    const x=i*1.257
    k.box(black,x,2.235,back+.124,1.208,1.186,.071)
    menuBoard(room,i===0?'blin':i<0?'crepes':'coffee',x,2.235,back+.169,1.152,1.138)
  }
  sign(room,0,3.064,back+.109,2.136,.308,0,room.accent,room.scene.name)
  for(let i=0;i<4;i++){
    const a=size*((i+.5)/4-.5)
    pendant(k,a,h,z+.336,i%3===0?0xaf2035:black,i%3?2.58:2.172)
  }
}

function smallCoffee(room,code){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  const back=-d/2,green=code==='terroir',white=code==='maniloff'
  const color=green?0x21583e:white?0x30271f:0x5c3329
  counter(room,white?-.761:-.521,3.985,white?dark:nut,white?nut:black,'panels')
  if(green){
    k.box(color,0,h/2,back+.031,w,h,.064)
    k.box(nut,0,.504,back+.055,w,1.008,.113)
    k.box(0x743c26,0,1.032,back+.308,w,.065,.531)
    room.block(0,back+.29,w,.58)
    for(let i=0;i<5;i++){
      const a=2.11+i*.791
      for(const s of [-1,1])for(const q of [-1,1])k.box(0xe4c592,a+s*.151,.348,back+.879+q*.163,.039,.726,.039,0,-s*.098,q*.089)
      k.box(0xe4c592,a,.701,back+.879,.41,.054,.41)
      k.box(0xe4c592,a,.232,back+1.04,.343,.039,.04)
      room.block(a,back+.879,.446,.423)
      if(i%2===0)poster(room,a,1.939,back+.082,0,i===2?'blin':'coffee',.663,.946)
      else plant(k,a,1.066,back+.283,.44)
    }
    for(let i=0;i<8;i++)bottle(k,-2.564+i*.229,1.066,back+.253,i)
  }
  if(white){
    k.box(ivory,0,h/2,back+.163,w,h,.044)
    plant(k,-1.521,1.056,z,.662,true)
    for(let i=0;i<7;i++)k.rod(ivory,.694,1.069+i*.026,z,.34,.026,.34)
    for(let i=0;i<2;i++){
      const x=-2.653+i*1.229
      k.box(nut,x,1.822,back+.198,.931,.696,.022)
      landscape(room,x,1.822,back+.213,.834,.614,0,i)
    }
    plant(k,1.872,0,back+.636,1.658)
    room.block(1.872,back+.636,.756,.759)
  }else{
    espresso(k,-2.136,1.056,z,room.accent)
    bakery(room,1.024,1.063,z,.828,2,true)
  }
  if(code==='africa'){
    cabinet(room,-1.862,back,1.946,false,dark)
    const a=2.596,b=back+.806
    k.box(nut,a,.459,b,1.859,.918,.687)
    k.box(dark,a,1.004,b,1.936,.179,.86)
    room.block(a,b,1.94,.864)
    for(let i=-1;i<=1;i++)plant(k,a+i*.591,1.094,b,.744,true)
    arch(k,-1.862,1.903,back+.516,1.116,0x96603b,.192)
    for(let i=0;i<4;i++)k.rod(i%2?0xa73b1f:0xdf9945,3.543+i*.175,1.527,back+.208,.205,2.983,.205)
    k.rod(black,2.646,1.544,b-.381,.032,2.99,.032)
    for(let i=0;i<5;i++){
      const y=1.612+i*.322
      k.box(black,2.646,y,b-.381,1.733,.028,.154)
      if(i<2)continue
      const x=2.646+.36*(i%2?1:-1)
      for(let j=0;j<4;j++)k.box([nut,brass,0x346655,0x622932][j],x-.121+j*.081,y+.148,b-.381,.079,.261,.137,0,j===3?-.069:0)
      k.flare(ivory,5.292-x,y+.079,b-.381,.112,.129,.112,0,Math.PI)
    }
  }
  menuBoard(room,white?'dining':'coffee',0,1.848,back+.204,.969,1.114)
  k.box(color,0,2.846,back+.211,2.543,.509,.073)
  sign(room,0,2.846,back+.255,2.406,.46,0,color,room.scene.name)
  for(const x of [-1.49,.847])pendant(k,x,h,z,black,2.106)
}

function mainFront(room,code,seed){
  const {kit:k,width:w,depth:d,height:h,zCounter:z,accent}=room
  const size=Math.min(6.228,w-.905),back=-d/2
  const kind=cuisine(code),coffee=kind==='coffee'||kind==='waffles'
  const wine=kind==='dining'||kind==='local'||code==='voila'
  const wall=code==='ram'?'green':code==='sorento'?'white':code==='deep'||kind==='pizza'?'brick':null
  const color=code==='sitora'||code==='sorento'?black:code==='voila'?0x80213b:wine?stain:accent
  counter(room,0,size,color,coffee?black:kind==='grill'?steel:oak,coffee?'slats':'panels')
  if(wall){
    const n=Math.ceil(size/1.27)
    for(let i=0;i<n;i++)for(let j=0;j<2;j++)
      pattern(room,wall,size*((i+.5)/n-.5),h*(j+.5)/2,back+.018,size/n,h/2)
  }
  if(code==='sandal'||code==='izba'){
    for(let i=0;i<15;i++)k.rod(i%2?0xa66636:0xc07e42,0,.129+i*.248,back+.118,.259,w, .259,0,Math.PI/2)
    k.box(dark,0,1.576,back+.276,4.813,2.629,.061)
    arch(k,0,1.466,back+.429,1.444,oak,.218)
    for(const s of [-1,1])k.box(oak,s*1.436,.786,back+.412,.216,1.561,.154)
    pattern(room,'cloth',0,.544,z+.459,.474,.864)
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const a=s*(.841+i*.416)
      k.rod(ivory,a,1.091,z,.352,.039,.352)
      for(let j=0;j<4;j++)k.rod(j%2?0xde9d4c:0xe9b264,a,1.136+j*.026,z,.262,.024,.262)
    }
  }else if(wine||coffee){
    const bay=Math.min(2.226,(size-1.21)*.5)
    for(const s of [-1,1])cabinet(room,s*(size*.5-bay*.5),back+.031,bay,wine,color)
    if(coffee)espresso(k,.694,1.056,z,accent)
    if(size>=4.675&&coffee)bakery(room,-1.576,1.067,z,1.418,2,true)
    if(code==='waffles'){
      for(let i=0;i<4;i++){
        k.box(0xe4b464,1.449,1.083+.05*i,z+.04,.193,.041,.193)
        for(let l=0;l<5;l++)k.box(0xb67831,1.379+l*.034,1.104+.05*i,z+.04,.008,.006,.173)
      }
    }
    takeaway(k,coffee?.929:.722,1.056,z+.288,code==='like'?0x008453:accent,3)
    if(wine)plant(k,-1.228,1.056,z,.573,true)
  }else{
    const span=Math.min(2.34,size*.369)
    kitchen(room,size*.5-span*.5-.089,1.056,z,span,kind)
    if(code==='rosemary'||code==='simple'||code==='home'){
      for(let j=0;j<3;j++)for(let i=0;i<9;i++)
        k.rod(ivory,-1.21-j*.431,1.068+i*.026,z,.326,.027,.326)
      if(w>7.72){
        const x=-2.174
        k.box(steel,x,1.163,back+.227,1.89,2.324,.448)
        k.box(black,x,1.419,back+.461,1.73,1.638,.044)
        for(let i=0;i<4;i++){
          k.lamp(0xe8f0e5,x,.647+i*.412,back+.531,1.731,.021,.229)
          for(let j=0;j<7;j++)bottle(k,x+(j-3)*.214,.663+i*.412,back+.568,j)
        }
        room.block(x,back+.341,1.897,.679)
        for(const y of [.943,1.032])k.box(steel,-size*.193,y,z+.502,size*.607,.023,.026)
        if(code==='home'||code==='simple'){
          k.box(code==='home'?0xf1cf6d:0x527f71,0,h-.201,z,size,.202,.7)
          for(let j=0;j<6;j++)k.lamp(ivory,size*((j+.5)/6-.5),h-.317,z,.109,.033,.119)
        }
      }
    }else takeaway(k,-1.335,1.056,z+.133,accent,4)
    if(code==='ram')plant(k,-1.863,1.056,z,.596)
    if(code==='little'){
      const x=-1.835
      k.box(nut,x,1.203,back+.236,1.726,2.406,.46)
      k.box(black,x,1.373,back+.481,1.236,.731,.049)
      k.rod(black,x,1.714,back+.505,1.267,.067,1.267,0,0,pi/2)
      arch(k,x,1.711,back+.523,.666,0xb4462b)
      for(let i=0;i<6;i++)k.lamp(i%2?0xffba24:0xfd6c21,x-.491+.176*i,1.197,back+.574,.091,.233+(i%3)*.116,.065)
      k.rod(0xdb883e,x,1.083,z,.438,.046,.438)
      k.rod(ivory,x,1.108,z,.383,.009,.383)
      for(let i=0;i<7;i++)k.rod(0xc63523,x+.138*Math.sin(i*.897),1.122,z+.138*Math.cos(i*.897),.083,.015,.083)
      room.block(x,back+.276,1.731,.633)
    }else if(kind==='pizza'){
      const x=-1.875
      k.box(black,x,1.006,back+.276,.964,1.872,.481)
      for(let i=0;i<3;i++){
        k.box(steel,x,1.044+i*.324,back+.512,.898,.277,.072)
        k.lamp(0xffb53f,x,1.072+i*.324,back+.561,.674,.105,.022)
      }
      room.block(x,back+.272,.968,.556)
    }
  }
  const title=code==='chicago'?'BIG CHICAGO':room.scene.name
  const logHouse=code==='sandal'||code==='izba'
  const y=Math.min(h-.35,logHouse?3.119:2.778),span=Math.min(3.814,Math.max(1.859,.286*title.length))
  k.box(color,0,y,back+(logHouse?.592:.308),span+.115,.478,.128)
  sign(room,0,y,back+(logHouse?.663:.38),span,.446,0,color,title)
  menuBoard(room,kind,0,1.787,back+(code==='izba'||code==='sandal'?.334:.085),1.07,1.311)
  if(kind!=='grill'&&kind!=='canteen')for(const i of [0,2])pendant(k,size*((i+.5)/3-.5),h,z+.059,
    code==='five'?0xb16937:seed%2?black:brass,2.243)
}

export function serve(room,code,seed){
  if(code==='pod'&&room.width>=12.8)return pod(room)
  if(['terroir','africa','maniloff'].includes(code)&&room.width>=9)return smallCoffee(room,code)
  if(['bread','khleb','flour','cakes','croissant','favorite'].includes(code))return bakeryFront(room,code,seed)
  if(code==='blin'||code==='crepes')return blinFront(room)
  mainFront(room,code,seed)
}
