import {counter} from '../geo/baking.js'
import {venueWall,flank,pavement,caption} from './venue-parts.js'
import {tube,oval} from './masonry.js'

const iron=0x323535,rubber=0x262525,trim=0x878474,aluminium=0xc9cbc5
const ink=0x302a29,cream=0xffedd2,white=0xf5ebdf,wine=0xaf342b,gold=0xfbb445
const cherry=0x981e2c,glass=0x47535d,depth=2.481
const dishes=[
  ['РИМСКАЯ ПИЦЦА',285],['ПИРОГ С КАПУСТОЙ',140],['САЛАТ С ТЫКВОЙ',155],['БРУСНИЧНЫЙ МОРС',85]
]
function wheel(v,x,k){
  const n=v.detail?16:9,z=k<0?-depth+.047:-.047,h=.432
  const p=d=>v.point(x,h,z+k*d)
  tube(v.batch,rubber,p(-.31),p(-.041),.432,.437,n)
  tube(v.batch,0x35312d,p(-.041),p(.003),.437,.387,n)
  v.ring(rubber,x,h,z+.002*k,.389,0,n)
  v.ring(aluminium,x,h,z+.008*k,.262,0,n)
  v.ring(0x65625a,x,h,z+.012*k,.205,.152,n)
  if(v.detail){
    v.ring(iron,x,h,z+.017*k,.096,0,9)
    for(let i=0;i<6;i++)v.ring(0x403d34,x+.18*Math.cos(Math.PI*i/3),h+.18*Math.sin(Math.PI*i/3),z+.026*k,.033,0,5)
  }
  v.ring(rubber,x,h,z-.14*k,.548,.456,n,0,Math.PI)
  v.ring(iron,x,h,z+.016*k,.525,.485,n,0,Math.PI)
}
function cab(v){
  const win=(k,x,y)=>v.point(x,y,-depth*.5+1.153*k)
  const quad=(c,x,y,X,Y)=>v.batch.quad(c,win(-1,x,y),win(1,x,y),win(1,X,Y),win(-1,X,Y))
  const nose=flank(v,-4.329,-depth*.5,Math.PI*.5)
  v.box(white,-3.176,1.144,-depth*.5,2.303,.671,2.301)
  v.box(white,-2.62,2.003,-depth*.5,1.197,1.11,2.307)
  v.box(white,-3.036,2.593,-depth*.5,2.017,.143,2.395)
  v.box(iron,-2.899,.697,-depth*.5,1.758,.417,2.151)
  v.box(iron,-4.251,.663,-depth*.5,.252,.373,2.35)
  quad(iron,-4.342,1.329,-3.994,2.615)
  quad(glass,-4.327,1.521,-4.069,2.479)
  for(const k of [-1,1]){
    const p=(x,y)=>v.point(x,y,-depth*.5+1.172*k)
    v.batch.quad(iron,p(-4.335,1.419),p(-2.089,1.419),p(-2.089,2.521),p(-3.988,2.521))
    const q=(x,y)=>v.point(x,y,-depth*.5+1.185*k)
    v.batch.quad(glass,q(-4.213,1.509),q(-2.223,1.513),q(-2.223,2.437),q(-3.898,2.437))
    v.bar(white,[-4.34,1.386,-depth*.5+1.179*k],[-3.974,2.564,-depth*.5+1.179*k],.059,5)
    v.box(iron,-3.717,1.951,-depth*.5+1.198*k,.061,.984,.039)
    v.box(iron,-2.472,1.379,-depth*.5+1.169*k,.264,.063,.048)
    v.box(wine,-2.751,1.155,-depth*.5+1.165*k,1.397,.127,.057)
    v.box(iron,-3.842,1.796,-depth*.5+1.347*k,.107,.416,.19)
    v.box(0x708184,-3.772,1.801,-depth*.5+1.349*k,.049,.356,.169)
    v.bar(iron,[-3.842,1.635,-depth*.5+1.32*k],[-3.811,1.447,-depth*.5+1.1*k],.042,5)
    nose.box(trim,k*.886,1.033,.017,.463,.313,.107)
    nose.box(cream,k*.865,1.048,.074,.301,.212,.043)
    nose.box(gold,k*1.043,1.051,.083,.073,.214,.051)
  }
  nose.box(iron,0,1.061,.014,1.232,.52,.085)
  nose.box(white,0,.717,.061,.553,.128,.03)
  if(v.detail){
    for(let j=0;j<4;j++)nose.box(trim,0,.913+j*.113,.078,1.19,.027,.063)
    for(const k of [-1,1])v.bar(iron,[-4.322,1.543,k*.549-depth*.5],[-4.273,1.721,k*.549-depth*.5+.621],.018,4)
  }
}
function counterShelf(v){
  v.box(0x6a4830,0,1.004,.174,3.051,.093,.533)
  v.box(0xde9948,0,1.037,.181,3.093,.049,.562)
  v.box(iron,0,.983,.432,3.076,.054,.047)
  for(const k of [-1,1]){
    v.box(ink,k*1.462,1.57,-.056,.092,1.292,.144)
    v.bar(iron,[k*1.373,.709,.063],[k*1.373,.967,.357],.034,5)
    v.bar(aluminium,[k*1.432,1.892,.039],[k*1.432,2.334,1.187],.023,5)
  }
  // The hatch is an open recess. No glass proxy obscures the goods.
  v.box(iron,0,2.258,.629,3.418,.116,1.326)
  v.box(wine,0,2.331,.649,3.472,.093,1.369)
  for(let i=-5;i<=5;i++){
    v.box(i%2?white:wine,i*.308,2.274,1.341,.309,.184,.076)
    v.ring(i%2?white:wine,i*.308,2.185,1.387,.154,0,7,Math.PI,Math.PI*2,.438)
  }
  v.box(0xffdf9a,0,2.185,.879,2.35,.037,.089)
}
function goods(v){
  v.box(0x624737,0,1.471,-2.093,3.691,1.765,.138)
  for(let j=0;j<3;j++){
    const y=1.187+j*.347
    v.box(0xc29d71,0,y,-1.882,3.631,.043,.468)
    for(let i=0;i<13;i++){
      const c=[0xc4b372,0xc17a42,0x99432c,0x8c9662][(i+j)%4],x=(i-6)*.257
      v.box(c,x,y+.154,-1.851,.211,.287,.234)
      v.rect(0xf0deb0,x,y+.146,-1.73,.131,.069)
    }
  }
  v.box(aluminium,-.394,.871,-.425,2.083,.36,.932)
  for(let j=0;j<2;j++){
    const z=-.126-j*.439
    v.box(trim,-.529,1.088,z,1.643,.041,.417)
    for(let i=0;i<5;i++){
      const x=-1.173+i*.317
      oval(v,j?0xbd6b39:0xe9a456,x,1.169,z,.151,.078,.147,6)
      v.bar(0xf7cb8d,[x-.057,1.238,z-.019],[x+.065,1.231,z+.026],.012,4)
    }
  }
  for(const k of [-1,1]){
    const x=-.519+k*.83
    v.box(trim,x,1.296,-.132,.026,.467,.039)
    v.box(trim,x,1.296,-.651,.026,.467,.039)
  }
  v.box(0x6c7070,-.518,1.537,-.395,1.727,.039,.614)
  for(let i=0;i<4;i++){
    const x=.479+i*.146
    v.cylinder(i%2?cherry:0x9c3d42,x,1.064,-.09,.06,.244,.056,7)
    v.cylinder(cream,x,1.141,-.09,.063,.087,.063,7)
    v.cylinder(iron,x,1.301,-.09,.054,.049,.037,6)
  }
  v.box(ink,1.174,1.203,-.01,.256,.317,.131)
  v.rect(0x77a494,1.174,1.237,.063,.209,.176)
  v.rect(cream,1.174,1.119,.067,.117,.009)
  v.box(aluminium,1.065,1.477,-.92,.693,.897,.719)
  v.box(ink,.978,1.487,-.533,.611,.646,.091)
  for(let i=0;i<3;i++)v.cylinder(white,.794+i*.15,1.919,-.793,.063,.141,.073,7)
}
function menu(v){
  v.box(0xcea15b,2.315,1.634,.036,1.213,1.262,.093)
  v.rect(ink,2.315,1.634,.096,1.162,1.211)
  caption(v,2.315,2.037,.112,.966,.231,'СЕГОДНЯ','#302a29','#f6d281')
  for(let i=0;i<dishes.length;i++){
    const [name,price]=dishes[i]
    const y=1.829-i*.193
    caption(v,2.174,y,.114,.815,.139,name,'#302a29','#fff2d6')
    caption(v,2.736,y,.114,.233,.133,String(price),'#302a29','#f7be5b')
  }
}
export function foodTruck(g,b,detail){
  const v=venueWall(g,b,detail,counter)
  const m=.682,z=-depth*.5
  pavement(v,-5.509,1.239,5.336,1.239,8.438,0xcfbcac,-.021)
  v.box(iron,-.283,.477,z,6.97,.238,1.836)
  v.box(rubber,.497,.631,z,5.408,.184,2.187)
  v.box(cream,m,.814,z,5.235,.369,depth)
  v.box(wine,m,.886,z,5.267,.122,depth+.025)
  v.box(wine,m,2.678,z,5.272,.999,depth)
  v.box(ink,m,3.187,z,5.308,.143,depth+.059)
  v.box(cream,m,3.248,z,5.34,.067,depth+.097)
  v.box(cream,2.382,1.573,z,1.889,1.229,depth)
  v.box(iron,-1.965,1.56,z,.077,1.413,depth-.12)
  v.box(cream,-1.707,1.573,z,.492,1.229,depth)
  v.box(cream,m,1.567,-depth+.022,5.281,1.214,.073)
  v.box(0x53463b,m,.946,z,5.233,.092,2.418)
  for(const k of [-1,1]){
    wheel(v,-3.601,k)
    wheel(v,2.321,k)
  }
  cab(v)
  const rear=flank(v,3.307,z,-Math.PI*.5)
  for(const k of [-1,1]){
    rear.box(iron,k*.547,1.891,.003,1.062,2.37,.118)
    rear.rect(cream,k*.547,1.884,.071,1.029,2.291)
    rear.box(wine,k*.548,1.546,.089,1.032,.389,.038)
    rear.box(trim,k*.152,1.918,.121,.043,2.323,.083)
    rear.box(iron,k*.828,.52,.061,.54,.161,.147)
    rear.box(cherry,k*.855,.513,.146,.271,.123,.039)
    rear.box(gold,k*1.031,.513,.147,.105,.122,.041)
  }
  rear.box(ink,0,.333,.032,2.453,.09,.19)
  caption(v,.535,2.783,.021,3.677,.607,'ПРОСТАЯ ЕДА','#af342b','#fff5dc')
  const back=flank(v,.655,-depth,Math.PI)
  caption(back,0,2.752,.049,3.77,.644,'ПРОСТАЯ ЕДА','#af342b','#fff5dc')
  v.ring(cream,-1.527,2.781,.052,.273,0,13)
  v.ring(gold,-1.527,2.781,.061,.159,0,11)
  counterShelf(v)
  if(detail){
    goods(v)
    menu(v)
    for(let i=0;i<7;i++)v.box(0x806253,1.845+i*.171,.766,.032,.145,.036,.087)
  }else{
    v.rect(0x624737,0,1.623,-1.86,3.142,1.519)
    v.rect(ink,2.296,1.637,.083,1.217,1.209)
  }
}
