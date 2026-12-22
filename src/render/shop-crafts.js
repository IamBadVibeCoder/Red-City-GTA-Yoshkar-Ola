import {panel,label} from './retail-base.js'
import {white,coal,iron,cladding,transom,header,lobby} from './shop-signs.js'

// Projected signs, displays and stock use batched geometry rather than a
// separate material per door. All window content is invented.
const berry=0x9e5160,cream=0xffedd7,brass=0xb09159,shadow=0x514138,leaf=0x496045
const rose=[0xcc5268,0xebd2ad,0xe79055,0xd78ba5,0xf5c541,0xab2844,0xa084b8]
const tau=Math.PI*2
function pane(f,c,x,y,z,X,Y){
  f.rect(0x302a31,x,y,z,X+.182,Y+.182)
  f.rect(c,x,y,z+.016,X+.126,Y+.126)
  panel(f,9,x,y,z+.033,X,Y,0xf7edee,.68)
}
function bouquet(f,x,y,z,r,i){
  const n=f.detail?8:4
  const p=(a,h)=>f.point(x+a,y+h,z)
  f.batch.quad(i%2?0xa38a65:0xc2b09a,p(-r*.31,-r*1.41),p(r*.37,-r*1.41),p(r*.777,r*.066),p(-r*.773,r*.096),undefined,.52)
  f.ring(leaf,x,y,z+.012,r*.967,0,9,0,tau,.863)
  for(let j=0;j<n;j++){
    const a=2.39*j+i,h=Math.sqrt(j/n)
    const b=r*.424,u=x+h*Math.cos(a)*r,v=y+h*Math.sin(a)*r*.714
    const d=z+.046-j*.003
    f.ring(rose[(i+1+j%2)%7],u,v,d,b,0,7)
    if(f.detail){
      f.ring(rose[(i+j%2)%7],u+.019,v-.012,d+.004,b*.675,0,5)
      f.ring(cream,u,v+.014,d+.009,b*.224,0,4)
    }
  }
}

export function flowers(w,s){
  const {lo,hi}=s,W=hi-lo,u=(hi+lo)/2
  cladding(w,lo,hi,0,3.664,0xc0ad9c,5)
  w.box(0x4f4a49,u,.264,.141,W,.548,.172)
  w.box(0x68434c,u,3.613,.157,W+.071,.149,.369)
  for(const [x,width] of [[-2.67,2.669],[1.92,1.601]]){
    pane(w,0x42353a,x,1.532,.187,width,2.11)
    const count=x<0?5:3
    for(let i=0;i<2;i++){
      const y=.957+.72*i
      w.rect(0xbf926a,x,y-.407,.246,width,.051)
      for(let j=0;j<count;j++){
        const a=x+(j-(count-1)*.5)*.505
        bouquet(w,a,y,.258,.224,i*4+j)
        w.rect(0xe4ddcd,a,y-.333,.31,.234,.112)
      }
    }
    w.rect(0x6a6862,x,2.165,.338,width,.051)
    w.rect(0x484145,x,1.486,.339,.056,2.103)
    w.box(0xb7af9c,x,.438,.27,width+.162,.095,.361)
  }
  lobby(w,1,1.623,2.431,white)
  w.box(berry,0,2.567,.793,1.966,.102,1.571)
  w.box(0xb96f86,u,3.068,.225,W+.055,.846,.127)
  w.rect(0xa7526b,u,3.068,.299,W-.056,.747)
  label(w,u-.335,3.068,.307,3.89,.608,'7ЦВЕТИК','#a7526b',true)
  for(let i=0;i<7;i++){
    const a=tau*i/7
    w.ring(rose[i],u-2.941+.193*Math.cos(a),3.051+.193*Math.sin(a),.324,.101,0,8)
  }
  w.ring(cream,u-2.941,3.051,.34,.119,0,8)
  label(w,u+2.693,3.064,.318,1.529,.284,'Цветы','#a7526b')
  label(w,2.849,2.053,.348,.285,.237,'20','#1f477e')
  if(w.detail)for(const x of [-3.498,-2.729,2.283]){
    w.cylinder(0xddd4bd,x,.012,.594,.156,.429,.227,9)
    w.cylinder(0xf1dfc2,x,.413,.594,.237,.065,.237,9)
    bouquet(w,x,.72,.624,.244,Math.floor(Math.abs(x)*2.84))
  }
}

function mannequin(w,x,z,height,r,kind){
  const tint=[0xf7efe2,0xfffff8,0xe6d4bb][kind]
  let last
  const n=w.detail?12:6
  const p=(u,v)=>w.point(x+u,.433+height*v,z)
  w.rect(0x9d8163,x,.968,z-.011,.044,1.241)
  w.rect(0x786146,x,.425,z-.022,.512,.082)
  w.ring(0xb49978,x,.433+.951*height,z,.081,0,8,0,tau,1.221)
  const shapes=[[0,1.033],[.075,1],[.411,.578],[.694,.289],[.854,.383],[.892,.231]]
  for(const [v,scale] of shapes){
    let current=[]
    for(let i=0;i<=n;i++){
      const k=i/n-.5,a=Math.PI*k
      const u=Math.sin(a)*r*scale
      const y=v===.892&&Math.abs(k)<.161?v-.027:v
      const depth=Math.cos(a)*r*scale*(i%2?.28:.47)
      current.push(w.point(x+u,.433+height*y,z+depth))
    }
    if(last)for(let i=0;i<n;i++)
      w.batch.quad(i%2?tint:cream,last[i],last[i+1],current[i+1],current[i],undefined,.817)
    last=current
  }
  w.rect(kind===1?berry:brass,x,.441+height*.689,z+.097,.382,.053)
  for(const k of [-1,1])w.batch.quad(cream,p(k*.181,.803),p(k*.231,.823),p(k*.252,.91),p(k*.213,.927))
}
export function bridal(w,s){
  const {lo,hi}=s,W=hi-lo,u=(hi+lo)/2
  cladding(w,lo,hi,0,3.387,0xecd8c2,3)
  w.box(0x9e8071,u,.226,.159,W,.46,.188)
  const title=0x86495b
  for(const side of [-1,1]){
    const x=3.769*side
    pane(w,brass,x,1.555,.177,4.783,2.175)
    for(let i=0;i<3;i++){
      const a=x+(i-1)*1.495
      w.box(0x8e7564,a,.423,.241,1.423,.156,.197)
      mannequin(w,a,.243,1.837+(i%2)*.107,i===1?.603:.523,(side+2+i)%3)
      if(w.detail){
        w.box(0x957851,a,2.527,.268,.34,.152,.196)
        w.rect(0xffedb5,a,2.447,.269,.29,.047)
      }
      if(i<2)w.box(brass,a+.737,1.504,.397,.077,2.19,.114)
    }
    for(const k of [-1,1]){
      const a=x+k*2.381
      w.rect(cream,a,1.372,.344,.369,1.812)
      w.box(brass,a,1.297,.347,.391,.094,.056)
    }
    w.box(title,x,.299,.287,4.891,.173,.284)
  }
  w.box(title,u,3.004,.243,W,.825,.275)
  label(w,-4.233,2.998,.397,2.99,.276,'Украшения','#86495b')
  label(w,4.194,2.998,.398,3.136,.273,'Примерочная','#86495b')
  header(w,.221,3.013,.473,4.657,.555,'Мир свадьбы','#86495b',brass)
  for(const a of [-2.428,-2.158])w.ring(0xf3db9b,a,3,.419,.233,.185,16)
  lobby(w,1,1.955,2.486,0xc8b48d)
  w.box(title,0,2.577,.982,2.644,.135,1.934)
  w.rect(brass,0,2.572,1.962,2.644,.075)
  for(const k of [-1,1]){
    const x=k*1.239
    w.box(0x9c796a,x,1.217,.224,.128,2.538,.364)
    if(w.detail){
      w.box(0xc8ae67,x,2.073,.491,.24,.345,.216)
      w.rect(0xffedd1,x,2.084,.614,.127,.234)
    }
  }
}
const covers=[0x476483,0x6b5750,0x993844,0x568b76,0xb2763d,0xc9bb9a,0x567985]
function bookshelf(w,x,width){
  pane(w,0x354757,x,1.586,.204,width,1.909)
  if(!w.detail)return
  const n=Math.round(width/.141)
  for(let row=0;row<3;row++){
    const y=.759+.498*row
    w.box(0x9c7555,x,y-.027,.288,width,.068,.123)
    for(let i=0;i<n;i++){
      const v=i*83+row*71
      const a=x+(i-(n-1)*.5)*width/n,h=.244+.036*(v%6)
      w.rect(covers[v%7],a,y+h*.5,.317,width/n-.007,h)
      if(v%3)w.rect(0xe3cd9c,a,y+h*.72,.321,width*.756/n,.029)
    }
  }
  w.rect(0xe2d2b0,x,2.227,.348,width,.063)
  w.rect(0xe7dcbf,x,1.537,.349,.057,1.88)
}

export function books(w,s){
  const {lo,hi}=s,W=hi-lo,u=(lo+hi)/2
  cladding(w,lo,hi,0,3.135,0xd3c2a1,1)
  w.rect(0x62584c,u,.263,.165,W,.548)
  for(const [x,width] of [[-8.735,3.28],[-5.453,2.66],[-2.645,2.369],[2.334,1.786]])bookshelf(w,x,width)
  w.box(0x155176,u,2.87,.266,W,.61,.173)
  header(w,-3.171,2.887,.441,5.691,.536,'ХОРОШИЕ КНИГИ','#1b496a',0x114265)
  label(w,-8.873,2.846,.362,2.686,.326,'Блокноты','#1b496a')
  label(w,1.464,2.845,.362,2.097,.382,'Учебники','#1b496a')
  lobby(w,4,1.743,2.268,white)
  w.box(0x1d5073,0,2.449,.789,2.238,.133,1.602)
  w.rect(0xf6d894,0,2.475,1.598,2.253,.056)
  for(let i=0;i<7;i++){
    const x=-7.302+.12*i
    w.rect(i%2?0xdfb66f:white,x,2.85,.448,.091,.341-(i%3)*.035)
  }
  label(w,3.171,2.216,.366,.452,.381,'45','#224272')
}

export function garden(w,s){
  const {lo,hi}=s,W=hi-lo,u=(lo+hi)/2
  cladding(w,lo,hi,0,3.698,0xf4dbb6,4)
  w.box(0x67564a,u,.228,.152,W,.471,.152)
  w.box(0x4d5658,u,3.712,.193,W+.13,.146,.461)
  header(w,1.493,3.061,.301,8.05,.637,'СЛОБОДА','#406244',leaf)
  header(w,8.879,3.061,.301,6.522,.637,'220 ВОЛЬТ','#a3402d',0xca8534)
  for(const x of [2.714,5.366,8.115,10.846]){
    transom(w,x,.156,2.327,.692,2.466,7,0x536064)
    w.box(shadow,x,.603,.242,2.369,.077,.238)
    if(x>6){
      w.rect(0xc44e26,x,1.63,.233,2.232,.196)
      for(let i=-1;i<=1;i++){
        const u=x+i*.591
        w.rect(0x393e3e,u,1.234,.266,.489,.33)
        w.rect(0xe69d47,u,1.238,.269,.384,.176)
        w.rect(iron,u,1.445,.267,.218,.048)
      }
    }
  }
  lobby(w,7,1.937,2.388,0x4d5e4d)
  w.box(leaf,0,2.549,.807,2.861,.147,1.673)
  w.rect(0xe7d488,0,2.557,1.657,2.877,.084)
  label(w,-1.906,2.353,.291,.654,.434,'57А','#24436a')
  if(w.detail){
    w.box(0x665238,-1.943,.402,.316,.981,.751,.402)
    for(let i=0;i<4;i++){
      const x=-2.211+.211*i
      w.box(0x936743,x,1.243,.408,.048,1.761,.062)
      w.rect(0x67696b,x,.722,.465,.196,.29)
      w.ring(iron,x,2.071,.41,.091,.063,8)
    }
    for(let i=0;i<4;i++){
      w.cylinder(i%2?0x48724d:0x9c4731,2.093+.497*i,.029,.57,.161,.347,.233,9)
      w.cylinder(0x313530,2.093+.497*i,.379,.57,.23,.041,.217,9)
    }
  }
}
