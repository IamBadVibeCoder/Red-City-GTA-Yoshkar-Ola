import {pi,sides,brass,ebony,oak,burgundy,cream} from './museum-forms.js'
import {builder,merchant} from './museum-textiles.js'

const brassEdge=0xeec47c,pine=0xad743c,offwhite=0xece7db,iron=0x323336
function back(c,w,h,summer=false){
  c.fillStyle=summer?'#f9df9c':'#d6d5bd';c.fillRect(0,0,w,h)
  c.beginPath();c.arc(w*.28,h*.26,h*.159,0,2*pi);c.fillStyle='#ffe9ad';c.fill()
  c.beginPath();c.moveTo(0,h)
  for(let i=0;i<101;i++)c.lineTo(w*i*.01,h*(.45+.093*Math.cos(i*.066)+.037*Math.sin(i*.22)))
  c.lineTo(w,h);c.fillStyle='#808988';c.fill()
  c.fillStyle='#7fa0a9';c.fillRect(0,h*.587,w,h*.4)
  for(let i=0;i<48;i++){
    const x=(i*67)%w
    c.fillStyle=i%2?'#576f52':'#485846'
    c.beginPath();c.moveTo(x-16,h*.639);c.lineTo(x,h*(.231+.267*Math.sin(i*7.7)**2))
    c.lineTo(x+16,h*.639);c.fill()
    c.fillStyle=i%2?'#69818c':'#bac6b8'
    c.fillRect(x,h*(.658+.039*(i%7)),17+i%37,1)
  }
  c.fillStyle=summer?'#93935e':'#c3ac76'
  c.beginPath();c.moveTo(0,h*.748);c.bezierCurveTo(w*.438,h*.627,w*.456,h*.938,w,h*.813)
  c.lineTo(w,h);c.lineTo(0,h);c.fill()
}
export function shelter(k){
  k.label('forest',456,248,back,0,1.39,.133,4.244,2.139)
  const h=1.742,n=16
  const pt=(a,z)=>[-.173+1.172*Math.sin(a),.326+h*Math.cos(a),z]
  for(let i=0;i<n;i++){
    const a=pi*(i/n-.5),b=a+pi/n
    const [x,y]=pt(a,0),[u,v]=pt(b,0)
    const d=Math.hypot(u-x,v-y),angle=Math.atan2(v-y,u-x)
    for(let j=0;j<4;j++){
      const z=.318+j*.344,r=j===3?.083:.048
      k.box(j===3?0x946435:0x583f30,(u+x)*.5,(v+y)*.5,z,d+.021,r,r,0,angle)
    }
    if(i%2===0)k.rod(0x986837,x,y,.81,.046,1.132,.047,0,0,pi/2)
    if(i<10)k.quad(i%3?0x866343:0x684a30,pt(a,.35),pt(b,.35),pt(b,1.182),pt(a,1.182))
  }
  for(const s of sides){
    for(let i=0;i<12;i++)
      k.ball(i%3?0x827669:0xafa089,-.185+s*(1.159+.081*Math.sin(i*3.4)),.369,.316+i*.088,
        .119+.054*Math.sin(i),.134,.136)
    for(let i=0;i<15;i++)k.box(i%2?0xa28545:0x897746,-.162+s*(1.642+.115*Math.sin(i)),.495,.459+.039*i,.018,
      .344+.096*Math.sin(i*2.35),.014,0,.354*Math.cos(i*3.81))
  }
  k.ball(0x463222,-.248,.327,.726,1.508,.063,.87)
  k.box(oak,-.314,.435,.832,.032,.041,.777,.651)
  for(let i=0;i<5;i++){
    const a=(i-2)*.253
    k.box(0x9d7642,.162+.319*Math.sin(a),.433,.828+.456*Math.cos(a),.163,.031,.034,a)
  }
}
function samovar(k,x,y,z){
  const body=0x926026,shine=brassEdge
  k.loft(x,y,z,[
    [0,.126,.126,body],[.02,.148,.148,shine],[.042,.149,.149,brass],[.061,.077,.077,brass],
    [.113,.064,.064,body],[.149,.122,.122,brass],[.18,.134,.134,shine],
    [.207,.178,.178,body],[.261,.184,.184,brass],[.446,.184,.184,shine],[.493,.176,.176,body],
    [.501,.206,.206,brass],[.519,.207,.207,shine],[.538,.141,.141,body],[.578,.061,.061,brass],
    [.626,.079,.079,brass],[.645,.119,.119,shine],[.679,.112,.112,body],[.68,.076,.076,body],
    [.619,.056,.056,ebony],[.609,.001,.001,ebony]
  ],brass,22)
  for(const s of sides){
    for(const i of [-1,1])k.box(brass,x+s*.212,y+.384+.042*i,z,.104,.026,.034)
    k.rod(ebony,x+s*.261,y+.382,z,.038,.115,.037)
    k.ball(ebony,x+s*.139,y+.551,z,.042,.054,.041)
  }
  k.rod(brass,x,y+.272,z+.237,.041,.165,.039,0,0,pi/2)
  k.rod(shine,x,y+.265,z+.307,.044,.127,.046)
  k.rod(ebony,x,y+.348,z+.306,.023,.129,.024,0,pi/2)
  for(let i=0;i<3;i++)k.rod(brass,x,y+.237+i*.115,z,.376,.008,.376)
  k.rod(0x675435,x,y+.171,z,.237,.019,.237)
  for(const a of [-.54,-.46,.799]){
    k.box(0xf6d796,x+.182*Math.sin(a),y+.359,z+.183*Math.cos(a),a===-.46?.016:.005,.188,.005,a)
  }
}
function abacus(k,x,y,z){
  k.box(0x734522,x,y+.017,z,.413,.023,.364)
  for(const a of sides){
    k.box(0x432820,x+.204*a,y+.046,z,.018,.061,.373)
    k.box(0x432820,x,y+.046,z+.181*a,.427,.054,.023)
  }
  for(let j=0;j<7;j++){
    const v=z+(j-3)*.047
    k.box(iron,x,y+.06,v,.401,.008,.006)
    for(let i=0;i<10;i++)k.ball(i===4||i===5?0x451914:pine,x-.171+i*.024+(i+j%5>7?.109:0),y+.061,v,.024,.044,.039)
  }
}
export function shop(k){
  merchant(k)
  for(let j=0;j<3;j++){
    const y=1.119+j*.447
    k.box(pine,-.467,y,.231,1.43,.037,.234)
    for(let i=0;i<4;i++){
      const x=-1.047+i*.278
      if(i===2&&j!==1)continue
      if(i===3&&j%2){
        k.box(oak,x,y+.113,.246,.243,.164,.143)
        k.box(brass,x,y+.152,.319,.069,.056,.011)
      }else k.loft(x,y+.019,.229,[[0,.087],[.11,.083],[.129,.085],[.14,.051],[.213,.047],[.226,.06],[.24,.058],[.24,.026],[.144,.024,.024,ebony],[.13,.002,.002,ebony]],j?0x815b3b:0xc9a568,11)
    }
  }
  k.box(pine,.029,1.057,.94,2.052,.065,.758)
  for(const i of sides){
    k.box(pine,.029+i*.967,.667,.932,.073,.737,.687)
    k.box(pine,.029,1.124,.94+i*.369,2.064,.073,.023)
    k.box(pine,.029+i*1.024,1.124,.939,.037,.071,.748)
  }
  samovar(k,-.594,1.092,.826)
  abacus(k,.028,1.091,.983)
  for(let i=0;i<14;i++)k.rod(i%3?brass:0xb1a68b,.438+.057*(i%5),1.099,.768+.075*Math.floor(i/5),.046,.009,.046)
  k.box(cream,.548,1.103,1.172,.237,.005,.112,.221)
}
export function labour(k){
  k.label('factory',328,238,(c,w,h)=>{
    c.fillStyle='#d3cfc5';c.fillRect(0,0,w,h)
    for(let j=0;j<6;j++){
      c.fillStyle=j%3?'#74726c':'#8e8d86'
      c.fillRect(0,j*32+40,w,22)
      for(let i=0;i<28;i++){
        c.fillStyle='#e7e5df';c.fillRect(i*13+1,47+j*32,7,9)
      }
    }
  },0,1.386,.129,2.746,2.031)
  builder(k)
  k.box(offwhite,.463,.569,.885,.944,.51,.51)
  for(let i=0;i<6;i++)k.box(i%2?iron:0x878786,.464,.57+i*.041,1.143,.821,.037,.014)
  k.box(iron,.464,.849,.881,.814,.044,.346)
  for(let i=0;i<6;i++){
    const x=.148+i*.108
    k.box(iron,x,1.176,.879,.079,.646,.254)
    for(let j=0;j<7;j++)k.box((i+j)%3?offwhite:brass,x,1.399-.074*j,1.023,.053,.024,.019)
  }
  k.box(0x95978c,.439,1.497,.897,.726,.038,.293)
  k.rod(0x92907a,.127,.371,.48,.253,.044,.25,0,pi/2)
}
function telephone(k,x,y,z){
  k.box(ebony,x,y+.037,z,.246,.073,.191)
  k.box(iron,x,y+.105,z-.03,.202,.084,.137,0,0,.38)
  k.rod(0xa19779,x,y+.114,z+.045,.119,.017,.117,0,0,.449)
  for(let j=0;j<10;j++){
    const a=pi*2*j/10
    k.rod(ebony,x+.043*Math.sin(a),y+.125-.021*Math.cos(a),z+.041+.042*Math.cos(a),.014,.011,.014,0,0,.449)
  }
  for(const s of sides)k.rod(ebony,x+s*.121,y+.178,z-.054,.079,.072,.077)
  k.box(ebony,x,y+.193,z-.061,.277,.04,.055)
  for(let i=0;i<15;i++)k.box(ebony,x+.157+i*.009,y+.042+.031*Math.cos(i*.362),z+.011*i,.014,.016,.028,0,0,.214)
}
function machine(k,x,y,z){
  k.box(ebony,x,y+.031,z,.512,.061,.392)
  k.box(iron,x,y+.089,z-.064,.467,.112,.218)
  k.box(ebony,x,y+.193,z-.116,.387,.154,.118)
  k.rod(iron,x,y+.29,z-.111,.063,.67,.062,0,pi/2)
  k.rod(ebony,x,y+.274,z-.076,.046,.541,.046,0,pi/2)
  k.box(0xf6e8cd,x,y+.355,z-.1,.292,.148,.007,0,0,-.183)
  for(let j=0;j<5;j++)k.box(iron,x,y+.407-j*.018,z-.104+j*.003,.174,.003,.003,0,0,-.183)
  for(const s of sides)k.rod(ebony,x+.354*s,y+.289,z-.107,.067,.041,.067,0,pi/2)
  for(let i=0;i<10;i++)for(let j=0;j<3;j++){
    const u=x+(i-4.5)*.038+.009*(j%2),v=z+.049+.038*j
    k.rod(iron,u,y+.105-j*.013,v,.033,.026,.034,0,0,.182)
    k.rod(cream,u,y+.12-j*.013,v,.027,.009,.027,0,0,.179)
  }
  k.box(0xbfbba7,x,y+.072,z+.177,.214,.018,.024)
}
function gooseneck(k,x,y,z){
  k.rod(ebony,x,y+.031,z,.209,.054,.209)
  for(let i=0;i<13;i++){
    const a=i/12
    k.box(iron,x+.078*Math.sin(a*pi*1.481),y+.068+.368*Math.sin(a*pi*.548),z,.024,.056,.027,0,a*1.643-.458)
  }
  k.flare(ebony,x-.135,y+.376,z,.211,.116,.216,0,-.56)
  k.ball(0xffdf8f,x-.154,y+.341,z,.115,.082,.107,0,0,0,false)
}
export function desk(k){
  const table=0x57251b
  for(const s of sides){
    const u=s*.727
    k.box(table,u,.492,.952,.518,.513,.78)
    for(let i=0;i<3;i++){
      k.box(0x79301c,u,.332+i*.128,1.347,.498,.116,.024)
      k.box(0xc69e64,u,.38+i*.128,1.364,.135,.027,.018)
    }
    for(const v of [.648,1.227]){
      k.loft(u,.006,v,[[0,.071],[.032,.081],[.072,.053],[.103,.069],[.169,.039],[.229,.063],[.247,.084]],table,12)
    }
  }
  k.box(table,0,.676,.687,1.132,.218,.153)
  k.box(0x7d3224,0,.791,.951,2.132,.071,.881)
  k.box(0x3f201b,0,.834,.955,2.146,.016,.91)
  k.box(cream,.425,.845,1.198,.23,.004,.254,-.079)
  machine(k,0,.842,1.126)
  telephone(k,-.681,.843,1.094)
  gooseneck(k,.827,.847,.866)
  k.box(table,0,.44,.325,.562,.104,.524)
  k.box(0x834739,0,.897,.183,.562,.953,.076)
  for(const s of sides){
    k.box(table,s*.231,.227,.332,.048,.449,.047)
    k.box(table,s*1.704,1.24,.204,.784,2.379,.352)
    for(let j=0;j<6;j++){
      k.box(0x93492b,s*1.704,.224+.375*j,.39,.721,.043,.346)
      for(let i=0;i<4;i++){
        const x=s*1.704-.217+i*.097
        k.box([pine,burgundy,iron,0x697b66][(j+i)%4],x,.381+.375*j,.409,.096,.264,.17)
        k.box(cream,x,.428+.375*j,.496,.076,.049,.008)
      }
    }
  }
  k.box(0xbc2a2b,0,1.324,.036,4.452,2.611,.069)
  k.box(0x733018,0,1.897,.086,1.165,.692,.057)
  k.label('red-river',212,132,(c,w,h)=>back(c,w,h,true),0,1.897,.122,1.091,.632)
  k.block(0,.722,4.487,1.493)
}
