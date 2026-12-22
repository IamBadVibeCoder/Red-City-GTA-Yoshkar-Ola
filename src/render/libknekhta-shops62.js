import {edge} from '../geo/blocks.js'
import {shopRails62,shopBlocks62} from '../geo/libknekhta-shops62.js'
import {tileUV} from './district-textures.js'
import {venueWall,steps,glint,caption} from './venue-parts.js'

const trim=0xf5f2e8,white=0xe6e1d7,iron=0x323434,glass=0x42494a
const go=(g,b,i,detail)=>venueWall(g,b,detail,edge(b.p,i))
function brick(w,length,bottom,height,color,d=0,start=0){
  const n=Math.max(1,Math.round(length/3.62)),dy=bottom+height,b=w.g.use('district')
  for(let i=0;i<n;i++){
    const a=start+length*i/n,c=start+length*(i+1)/n
    b.quad(color,w.point(a,bottom,d),w.point(c,bottom,d),w.point(c,dy,d),w.point(a,dy,d),tileUV(1),.923)
  }
}
function lamp(w,u,y,d){
  w.box(iron,u,y,d,.273,.096,.187)
  w.rect(0xffefbf,u,y-.017,d+.097,.204,.043)
  w.box(0xffe6a1,u,y-.054,d+.023,.198,.012,.109)
}
function window(w,u,y,d,width,h,frame=trim,tint=glass,split=false){
  w.rect(0x484238,u,y,d,width+.083,h+.108)
  w.rect(frame,u,y,d+.013,width,h)
  if(w.detail){
    glint(w,u,y,d+.025,width-.124,h-.126,tint)
    w.box(white,u,y-h*.5,d+.037,width+.116,.06,.147)
    if(split)w.rect(frame,u,y,d+.04,.063,h)
  }else w.rect(tint,u,y,d+.026,width-.12,h-.12)
}
function door(w,x,y,d,c=trim){
  const h=2.066
  w.rect(0x554c44,x,y+h*.5,d,1.14,h+.092)
  w.rect(c,x,y+h*.5,d+.017,1.06,h)
  w.rect(0x302e29,x,y+h*.5,d+.032,.908,h-.07)
  glint(w,x,y+1.251,d+.045,.861,1.46,0x353931)
  w.rect(0x4a4b41,x,y+.287,d+.044,.865,.356)
  if(w.detail){
    w.rect(c,x-.226,y+.991,d+.057,.053,1.905)
    w.rect(c,x,y+.571,d+.061,1,.065)
    w.box(iron,x-.32,y+.985,d+.104,.038,.388,.058)
    w.rect(0xdad7ca,x-.127,y+1.463,d+.077,.272,.221)
    for(let i=0;i<4;i++)w.rect(0x6f6f65,x-.133,y+1.406+.033*i,d+.08,.176,.012)
  }
}
function pitched(w,u,half,y,rise,front,rear,band,roof,fascia){
  const a=u-half,b=u+half
  w.batch.quad(band,w.point(a,y,front),w.point(b,y,front),w.point(u+.003,y+rise,front),w.point(u-.003,y+rise,front))
  for(const x of [a,b]){
    w.batch.quad(roof,w.point(x,y,front+.06),w.point(x,y,rear),w.point(u,y+rise,rear),w.point(u,y+rise,front+.06))
    w.bar(fascia,[x,y,front+.065],[u,y+rise,front+.065],.083,5)
    w.box(fascia,x,y-.014,(rear+front)/2,.094,.093,front-rear)
  }
}
function cooler(w,x,y){
  w.box(0xaaa79c,x,y,.233,.948,.693,.414)
  w.rect(0xd2cbb8,x,y,.446,.866,.608)
  w.ring(0x484941,x-.102,y,.464,.237,0,14)
  for(let i=1;i<=5;i++)w.ring(0xa6a59f,x-.102,y,.477,.042*i,.042*i-.012,12)
  w.rect(0x293d54,x+.272,y+.154,.472,.145,.081)
  w.bar(0xa39482,[x-.56,y-.207,.052],[x-.471,y-.277,.28],.022)
}
function grille(w,u){
  // Clip diagonal bars to the glazing, including the two half diamonds.
  for(const slope of [-1,1])for(let i=-6;i<=6;i++){
    const y=i*.265,a=Math.max(-.495,-.849-y),b=Math.min(.495,.849-y)
    if(b>a+.01)w.bar(0x686b66,[u+slope*a,1.963+y+a,.098],[u+slope*b,1.963+y+b,.098],.009,3)
  }
}
function sideShop(w){
  const x=4.82
  const L=edge(w.b.p,0).length
  w.rect(0x684729,L*.5,1.85,.024,L,3.7)
  if(w.detail)for(let y=.4;y<3.69;y+=.135)w.rect(0x4d3827,L*.5,y,.04,L,.014)
  w.rect(0xdb8827,x,1.293,.062,2.597,2.58)
  door(w,x-.031,.043,.082)
  pitched(w,x,1.617,2.557,.518,1.431,-.029,0x4b3324,0x854439,0x3e2a20)
  for(const v of [-1.44,1.44])w.box(0x392c22,x+v,1.29,1.275,.114,2.58,.114)
  if(!w.detail)return
  for(const v of [-1.44,1.44]){
    w.bar(0x533524,[x+v,2.04,1.278],[x+v,2.48,.826],.062)
    for(let j=0;j<20;j++)w.cylinder(0x72583e,x+v,.185+j*.108,1.275,.094,.044,.069,6)
  }
  w.rect(0xefddb6,1.98,1.554,.045,2.696,1.964)
  caption(w,1.974,1.8,.079,2.546,.689,'СЫРЫ  •  МОЛОКО','#e7d6ac','#65401f')
  caption(w,L*.49,3.295,.104,5.817,.468,'СЕРНУРСКИЙ СЫРЗАВОД','#432818','#ffcf59')
  caption(w,x,2.723,1.451,1.116,.201,'ВХОД','#432818','#ffcf59')
}
function flues(w,L){
  const high=4.84,top=w.b.h
  const surface=(a,b,c,d,base)=>w.batch.quad(base,w.point(...a),w.point(...b),w.point(...c),w.point(...d))
  const A=[-.32,top,.33],B=[L+.5,top,.33],C=[L+.84,top,-7.32],D=[-.45,top,-7.54]
  const E=[2.09,high,-3.47],F=[L-2.27,high,-3.47],tone=0x696d6c
  surface(A,B,F,E,tone)
  surface(D,C,F,E,0x515b5c)
  surface(B,C,F,F,0x5b6468)
  surface(A,D,E,E,tone)
  if(w.detail)for(let u=2.2;u<L-2.35;u+=.537)
    w.bar(0x44484a,[u,top+.018,.332],[u,high+.022,-3.47],.021,4)
  for(const [x,d,h,l] of [[3.06,-2.36,5.271,.661],[3.72,-4.731,5.48,1.859],[8.25,-3.1,5.91,.891],[12.68,-2.29,5.276,.681]]){
    w.box(0xd8d1bf,x,(top+h)/2,d,l,h-top,.657)
    w.box(0x5b4b42,x,h+.031,d,l+.177,.136,.833)
    if(w.detail){
      w.box(0x897566,x,h-.12,d,l+.058,.165,.709)
      w.box(0xad9d8c,x,h+.111,d,l+.118,.064,.781)
      for(let j=-1;j<2;j++)w.rect(0x44332b,x+j*l*.264,h-.113,d+.357,l*.161,.106)
    }
  }
}
export function libknekhta100Shop62(g,b,detail){
  const {pub}=g.world.sites.libknekhtaShops62,H=b.h
  for(let i=0;i<4;i++){
    const w=go(g,b,i,detail),L=edge(b.p,i).length
    brick(w,L,0,H,0xe4e1d9)
    w.rect(0x706d67,L/2,.154,.014,L,.308)
    w.box(0x62584f,L/2,H-.059,.081,L+.376,.118,.254)
    if(i===0)sideShop(w)
    if(i!==1)continue
    flues(w,L)
    const x=pub.shopFront62.u
    for(let j=-2;j<=1;j++){
      const u=x+j*2.091
      brick(w,1.81,.316,H-.42,0xc17a59,.02,u-.905)
      for(const sign of [-1,1]){
        const v=u+sign*.865
        w.box(0xc3bfb3,v,1.937,.077,.219,3.431,.152)
        if(detail)brick(w,.214,.232,3.405,0xe4ded1,.155,v-.107)
      }
      if(!j){
        w.rect(0x665145,x,.717,.038,1.53,.929)
        steps(w,x,pub.stairs,false,0x847267)
        window(w,x,2.708,.061,1.103,.601)
        door(w,x,pub.stairs.height,.072)
      }else{
        window(w,u,1.958,.06,1.192,1.87,trim,0x5c635f,j>0)
        if(detail&&j<0)grille(w,u)
      }
    }
    window(w,1.44,2.042,.059,1.363,.793,white,glass,true)
    w.box(0x2d2624,x,3.312,.188,2.206,.612,.247)
    for(const [label,u,c]of [['ПИВ',x-.491,'#ff432e'],['ТЕКА',x+.407,'#ffce46']])
      caption(w,u,3.312,.317,label==='ПИВ'?.874:1.074,.527,label,'#241f1f',c)
    if(detail){
      cooler(w,3.07,2.349)
      caption(w,1.319,2.926,.059,2.177,.297,'К. ЛИБКНЕХТА  100','#293850','#fffbea')
      w.rect(0x322c25,.625,3.344,.056,.568,.561)
      w.ring(0xffe6ba,.755,3.35,.066,.098,.067,11)
      w.rect(0xe9a632,.59,3.314,.075,.238,.278)
      for(const u of [.511,.585,.663])w.rect(0xf7de91,u,3.313,.083,.016,.233)
      for(let j=0;j<4;j++)w.ring(0xffeace,.491+.062*j,3.468,.083,.057,0,9)
      for(const u of [1.341,4.027,6.418,8.489,10.36,12.875])lamp(w,u,3.619,.274)
      for(let j=0;j<3;j++)w.rect(0x4b342e,x,.128*j+.067,2.004-.192*j,2.505,.031)
      w.box(0x242527,x,.389,1.192,.95,.018,.327)
    }
    for(const [u,v]of shopBlocks62){
      w.box(0x79766d,u,.185,v,1.035,.436,.411)
      if(detail){
        w.box(0x97928a,u-.015,.4,v+.021,.982,.033,.391)
        for(const k of [-.376,-.263,.328,.405])w.box(0x70695e,u+k,.125,v+.206,.046,.169,.02)
      }
    }
  }
}

const blue=0x28436b,red=0x934f41
function rail(w,u,v){
  const n=Math.max(2,Math.round((v-u)/.255)),L=v-u,z=3.41
  for(const x of [u,v])w.box(0x743c35,x,.57,z,.1,1.22,.131)
  w.box(0x844b41,u+L/2,.137,z,L,.243,.047)
  for(const y of [.263,.962,1.145])w.box(blue,u+L/2,y,z,L,.047,.05)
  for(let i=0;i<n;i++){
    const x=u+L*(i+.5)/n
    w.rect(blue,x,.608,z,.027,.689)
    if(w.detail)w.ring(blue,x,1.051,z+.008,.088,.072,9)
  }
  if(w.detail)for(let k=0;k<2;k++){
    const x=u+L*.5*k
    for(const dir of [-1,1])w.bar(blue,[x,.61,z+.032],[x+L*.25,.61+dir*.343,z+.032],.015,3)
    for(const dir of [-1,1])w.bar(blue,[x+L*.5,.61,z+.032],[x+L*.25,.61+dir*.343,z+.032],.015,3)
  }
}
function rusalkaBay(w,d){
  const u=d.shopFront62.u,s=d.stairs
  const side=w.b.doors[1]===d?'МАГАЗИН':'КЕВЫТ'
  pitched(w,u,2.38,3.012,1.38,1.041,-2.62,0xedc941,red,trim)
  caption(w,u,3.328,1.056,2.735,.456,'РУСАЛКА','#edc941','#253c94')
  if(w.detail){
    caption(w,u,3.698,1.057,1.357,.245,side,'#edc941','#ad322d')
    w.ring(0x404269,u,3.974,1.054,.151,0,12)
    caption(w,u,3.983,1.061,.199,.17,'24','#404269','#ffffff')
    for(const n of [-1,1])lamp(w,u+n*1.893,3.104,1.146)
  }
  steps(w,u,s,false,0x928879)
  door(w,u,s.height,.117)
  for(const n of [-1,1]){
    const x=u+n*1.122
    window(w,x,1.478,.105,.966,1.601,0xe3e0d9,0x515455,true)
    w.box(0xd8d5cc,x,2.324,.184,1.078,.173,.169)
    if(w.detail){
      w.rect(0x797875,x,2.231,.23,1,.04)
      for(const j of [-1,1])w.rect(0xc0bbb5,x+j*.512,1.413,.155,.037,1.652)
    }
  }
  if(w.detail&&side==='КЕВЫТ'){
    w.rect(0xa0342e,u-1.11,1.665,.201,.637,.738)
    caption(w,u-1.11,1.76,.209,.586,.196,'АКЦИЯ','#a0342e','#fffcee')
  }
}
function siding(w,L){
  const colors=[0x747c87,0x868f96,0xddd4c6,0xaab0b9,0xbfb9b1,0x7d848a,0x747d87]
  const h=3.144/7
  for(const [i,tone]of colors.entries()){
    w.rect(tone,L/2,.135+(i+.5)*h,.015,L,h+.005)
    if(w.detail)for(let k=1;k<=3;k++){
      w.rect(0x89857f,L/2,.135+(i+k/3)*h,.023,L,.017)
      w.rect(0xbdb7b0,L/2,.118+(i+k/3)*h,.024,L,.011)
    }
  }
  w.box(white,L/2,3.123,.192,L+.064,.134,.446)
  w.box(red,L/2,3.214,.196,L+.104,.093,.494)
  w.rect(iron,L/2,.142,.019,L,.277)
  w.box(white,.024,1.621,.037,.089,3.019,.089)
}
export function libknekhta67Shop62(g,b,detail){
  const {door:main,other}=g.world.sites.libknekhtaShops62
  const H=3.221
  g.use('plain').horizontal(0x8e4942,b,H)
  for(let i=0;i<b.p.length/2;++i){
    const w=go(g,b,i,detail),L=edge(b.p,i).length
    if(i===15||i===16||i===14||i<3){
      siding(w,L)
      if(i!==15)continue
      // Behind the two small front gables is one shallow red roof.
      w.batch.quad(0x954942,w.point(-.25,3.244,.46),w.point(L+.25,3.244,.46),
        w.point(L+.25,3.897,-3.22),w.point(-.25,3.897,-3.22))
      w.batch.quad(red,w.point(-.25,3.897,-3.22),w.point(L+.25,3.897,-3.22),
        w.point(L+.25,3.241,-6.733),w.point(-.25,3.241,-6.733))
      for(const x of [0,L]){
        w.batch.quad(0xc7c5be,w.point(x,3.22,.3),w.point(x,3.22,-6.69),
          w.point(x,3.896,-3.25),w.point(x,3.896,-3.24))
      }
      rusalkaBay(w,main)
      rusalkaBay(w,other)
      w.box(white,L*.5,1.592,.081,.079,3.145,.073)
      w.box(0x44464b,L*.5-.909,2.645,.067,.386,.264,.071)
      for(const [a,c] of shopRails62)rail(w,a,c)
    }else{
      brick(w,L,0,H,0xe6be82)
      w.rect(0x8a4432,L/2,.272,.03,L,.542)
      w.box(white,L/2,H-.09,.174,L+.116,.164,.415)
      if(i===13){
        const x=L/2
        pitched(w,x,2.017,3.06,1.081,.602,-2.98,0x446132,red,white)
        caption(w,x,3.337,.642,2.305,.434,'ШАУРМА','#487339','#ffefc2')
        const d=b.doors[0],u=(d.x-w.x)*w.cos+(d.z-w.z)*w.sin
        window(w,3.027,1.627,.037,1.446,1.632,0x603e25,0x504433,true)
        window(w,.563,1.627,.037,.897,1.632,0x603e25,0x504433)
        door(w,u,.039,.096,0x553826)
        if(detail)caption(w,3.026,1.583,.117,.444,.371,'24','#445435','#fffcef')
      }else if(L>5.85)for(let u=1.871;u<L-1;u+=3.642)window(w,u,1.68,.041,1.906,1.412,white,glass,true)
    }
  }
}
