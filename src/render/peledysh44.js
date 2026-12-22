import {caption,doors,steps,venueWall} from './venue-parts.js'
import {equipment,panes} from './arrival-parts.js'

const white=0xefe9dc,brown=0x412c2a,green=0x31604b,grey=0xaaa19c
function retailSigns(w){
  caption(w,21.278,3.027,1.569,4.477,.537,'Пеледыш','#ede0ca','#a94314')
  caption(w,14.57,3.027,1.569,3.963,.419,'МАГАЗИН ПРОДУКТОВ','#bf4178')
  caption(w,16.54,2.1,.132,2.48,.61,'OZON','#542856')
  caption(w,26.497,2.026,.129,2.63,.589,'Я Маркет','#bc2434')
  caption(w,29.363,2.026,.128,2.412,.589,'Авито','#685256')
  caption(w,41.138,3.022,1.562,4.21,.672,'Йола • МЯСНОЙ МАГАЗИН','#af262a')
  caption(w,45.961,3.067,1.578,5.188,.753,'Здравсити • ЭМГУДО','#eeeae2','#154e8e')
  caption(w,51.271,3.026,1.57,3.669,.465,'САХАР • КРУПА • ЧАЙ','#bb8890')
  caption(w,56.122,3.011,1.567,3.639,.642,'АККОНД','#512925','#eacf91')
  caption(w,58.74,2.923,.875,2.438,.427,'ЭМГУДО','#314e3a')
  caption(w,64.481,2.923,.875,3.101,.427,'АптекаПлюс','#314e3a')
  caption(w,7.049,2.476,.214,.526,.523,'24','#793240')
  caption(w,46.998,1.425,.255,.37,.467,'24','#1b7295')
  caption(w,60.736,1.227,.247,.329,.261,'8–20','#ece5d7','#1b4276')
  caption(w,64.99,2.15,.123,1.527,.281,'К. ЛИБКНЕХТА, 62','#273b63')
}
function arch(w,u){
  const n=10,c=0xa5733e,brass=0xc99d54
  let a
  for(let j=0;j<=n;j++){
    const t=j/n,r=(t-.5)*3.997,h=2.38+.364*Math.sin(t*Math.PI)
    const p=[u+r,h]
    if(a){
      const xy=(q,z)=>w.point(q[0],q[1],z)
      w.batch.quad(c,xy(a,.094),xy(a,1.886),xy(p,1.886),xy(p,.094))
      w.bar(brass,[...a,1.886],[...p,1.886],.054)
    }
    a=p
  }
  for(const s of [-1,1])w.bar(brown,[u+s*1.771,1.881,.122],[u+s*1.771,2.411,1.75],.035)
}
export function peledyshShops(g,b,e,detail){
  const w=venueWall(g,b,detail,e)
  w.rect(0xede0c6,3,1.6,.02,6,3.2)
  w.rect(0x8e6358,e.length*.5,.135,.039,e.length,.27)
  w.box(0xd0c7be,31.61,3.018,.788,51.167,.463,1.517)
  w.box(grey,31.61,3.253,.788,51.181,.037,1.531)
  w.box(green,61.69,2.923,.449,8.925,.464,.832)
  w.rect(0xcebb9f,61.69,1.393,.025,8.91,2.786)
  w.rect(0xad725c,61.69,.211,.041,8.91,.427)
  if(detail){
    for(let i=1;i<15;i++)w.rect(0x93806b,57.235+i*.59,1.36,.053,.012,2.69)
    for(let i=1;i<7;i++)w.rect(0x93806b,61.69,i*.423,.053,8.897,.013)
    for(let i=1;i<83;i++)w.rect(0xb4a69e,6.061+i*.614,3.017,1.548,.012,.458)
    for(let i=1;i<16;i++)w.bar(0x6b6157,[7.012+i*3.23,3.891,.028],[7.012+i*3.23,3.112,1.357],.022)
    retailSigns(w)
    for(const x of [11.214,24.576,48.76])equipment(w,x,2.186,.071,.73)
    w.rect(0x34bb55,48.989,3.068,1.59,.861,.231)
    w.rect(0x34bb55,48.989,3.068,1.59,.24,.857)
    for(let j=0;j<3;j++)w.ring(j===1?0xad284a:0xdf4371,18.95+(j-1)*.142,3.037+j%2*.067,1.592+j*.003,.126,0,7,0,Math.PI*2,1.4)
    w.bar(0x26724b,[18.542,2.826,1.601],[18.922,2.681,1.601],.041)
  }
  for(const x of [2.019,4.41,12.741,18.733,23.993,34.817,39.633,59.044,63.688])
    panes(w,x,x<6||x>57?1.822:2.007,.086,1.5,x<6||x>57?1.334:1.054)
  for(const d of b.doors)if(d.peledysh){
    const {key,u}=d.peledysh,h=d.stairs.height
    const light=key==='plus'||key==='zdrav',wide=key==='hall'||key==='zdrav'||key==='akkond'
    const width=wide?1.78:1.273
    steps(w,u,d.stairs,false,0xb7ada0)
    w.box(key==='plus'?white:brown,u,h+1.012,.094,width+.19,2.164,.106)
    doors(w,u,h,.176,width,2.033,light?white:brown,light?0x87908f:0x59464a,wide?2:1)
    if(key==='hall')arch(w,u)
    if(key==='plus'){
      for(const s of [-1,1]){
        const end=u+s*1.122
        w.batch.quad(green,w.point(u,3.317,.036),w.point(u,3.317,1.39),w.point(end,2.856,1.39),w.point(end,2.856,.036))
        w.batch.quad(white,w.point(u,3.312,1.384),w.point(u,2.742,1.384),w.point(end,2.742,1.384),w.point(end,2.845,1.384))
        w.bar(green,[u,3.317,1.391],[end,2.857,1.391],.045)
      }
    }
    if(!detail)continue
    for(const s of [-1,1]){
      if(!light)w.rect(0x4d302a,u+s*(width*.5+.227),h+.978,.16,.48,2.046)
      w.rect(0xe4ddca,u+s*(width*.5+.302),1.265,.194,.273,.199)
    }
  }
}
