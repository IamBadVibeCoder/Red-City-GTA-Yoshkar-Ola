import {side,face,officeGlass,soffitLamp} from './academic-base.js'
import {caption,doors,steps,flank} from './venue-parts.js'
import {panel} from './retail-base.js'

const brick=0xb45c42,clay=0xbe6b54,ochre=0xd6ac6c,light=0xe5e4d7
const metal=0x9c9b95,slate=0x635754,iron=0x474441,fog=0xabc0c8,white=0xe8e8df
const signs={
  market:['Продуктовый дворик','#332c27','#fff5dc'],
  maks:['OZON','#a62055','#eafaff'],piv:['ПИВПУНКТ','#066347','#ffffff'],
  tailor:['Портная.ru','#814356','#fff2dd'],milena:['Милена','#524039','#f7ddc0'],
  soika:['ЦВЕТЫ','#53413c','#fffcee'],raduga:['улыбка радуги','#77202c','#ffffff'],
  red:['Красное&белое','#bd1e28','#ffffff']
}
const colors=[0xf04e30,0xffbb29,0x71b85b,0x1eabd3,0x365eb5,0xbf4b87]
function wall(w,a,z,base,top,c){
  const n=Math.ceil((z-a)/5.38),width=(z-a)/n
  for(let i=0;i<n;++i){
    const u=a+(i+.5)*width
    if(!w.detail)w.rect(c,u,(base+top)/2,.003,width+.011,top-base)
    else for(let j=base;j<top;j+=3.54){
      const h=Math.min(top-j,3.54)
      face(w,c,u,j+h*.5,.003,width+.012,h,0,.91)
    }
  }
}
function windows(w,x,y,d,width,h,seed,n,bright=true){
  const pitch=width/n
  w.rect(slate,x,y,d,width+.153,h+.12)
  officeGlass(w,8+seed%8,x,y,d+.017,width,h,bright?fog:0x9aa8ad,.819)
  if(!w.detail)return
  for(let i=0;i<=n;++i)w.rect(white,x+(i-n*.5)*pitch,y,d+.039,.061,h+.074)
  w.rect(light,x,y-h/2,d+.043,width+.155,.076)
  w.rect(light,x,y+h/2,d+.045,width+.133,.059)
}
function loggias(w,widths,base,shade){
  const rise=(w.b.h-base-.42)/(w.b.levels-1)
  const k=w.len/widths.reduce((a,b)=>a+Math.abs(b),0)
  let a=0
  for(const [j,l]of widths.entries()){
    const width=Math.abs(l)*k,x=a+width*.5,deck=l>0
    const ochreBay=shade&&j%3===0
    const floor=deck?(j%3===0?brick:ochre):ochreBay?ochre:brick
    if(deck||ochreBay){
      const tall=w.b.h-base
      w.rect(floor,x,base+tall*.5,.022,width,tall)
      if(deck)for(const s of [-1,1])w.box(clay,x+s*(width*.5-.089),base+tall*.5,.068,.181,tall,.251)
      else if(w.detail)for(let y=base+.234;y<w.b.h;y+=.472)w.rect(clay,x,y,.026,width,.034)
    }
    for(let i=1;i<w.b.levels;i++){
      const y=base+(i-1)*rise
      const seed=i*17+j
      if(deck){
        const pane=width-.526,z=.141
        windows(w,x,y+rise*.57,z,pane,rise*.522,seed,Math.ceil(pane/.857))
        if(w.detail){
          const c=floor===ochre?brick:ochre
          w.rect(c,x,y+.438,z,pane-.177,.497)
          for(let s=-1;s<=1;s++)w.rect(floor,x,y+.44+s*.137,z+.012,pane-.26,.045)
        }
      }else if(width>1.92){
        const wide=width>4.48
        const pane=Math.min(width-.787,wide?3.29:1.84)
        windows(w,x,y+rise*.581,.043,pane,rise*.492,seed,wide?4:2,false)
        if(w.detail&&seed%11===5)conditioner(w,x+pane*.206,y+.494,.156)
      }
    }
    if(deck){
      w.box(floor,x,w.b.h-.253,.036,width-.223,.519,.366)
      if(j%4===0){
        w.box(ochre,x,w.b.h-.033,.054,width-.38,.562,.331)
        w.rect(iron,x,w.b.h,.239,.562,.247)
      }
    }
    a+=width
  }
  w.box(metal,w.len/2,w.b.h+.038,.112,w.len+.161,.117,.434)
}
function conditioner(w,x,y,z){
  w.box(white,x,y,z+.09,.703,.482,.321)
  w.ring(metal,x-.109,y,z+.254,.185,0,9)
  w.rect(slate,x+.197,y,z+.259,.166,.233)
}
function showcase(w,u,width,base,top,j,well){
  const y=(base+top)/2,h=top-base
  w.rect(metal,u,y,.053,width+.303,h+.23)
  panel(w,8+j%8,u,y,.088,width,h,0x9babb0)
  if(!w.detail)return
  for(const s of [-1,0,1])w.rect(white,u+s*width*.5,y,.13,.076,h+.04)
  for(const k of [.13,.724,.958])w.rect(white,u,base+h*k,.133,width+.07,.056)
  w.box(metal,u,base-.077,.116,width+.295,.139,.24)
  if(well){
    w.rect(iron,u,.477,.047,.75,.387)
    w.rect(0x9eaeae,u,.48,.065,.66,.29)
    w.box(0xb7b5af,u,.136,.24,width+.053,.281,.456)
    w.box(iron,u,.283,.25,width+.116,.068,.47)
  }
}
function shopFloor(w,bays,porches,level){
  const n=Math.max(1,Math.round((w.len-.859)/3.425)),pitch=(w.len-.859)/n
  const ends=porches.map(p=>p.u)
  for(const d of bays)ends.push(d.festival69.u)
  for(let j=0;j<n;++j){
    const x=.43+(j+.5)*pitch
    if(ends.some(a=>Math.abs(a-x)<2.321))continue
    showcase(w,x,Math.min(pitch-.957,1.951),level?1.374:.632,level?3.329:2.913,j,level)
    if(w.detail&&level&&j%4===2&&ends.every(a=>Math.abs(a-x-.97)>2.17))conditioner(w,x+1.328,3.029,.141)
  }
}
function canopy(w,u,top,width,depth,shade){
  w.box(shade,u,top+.091,depth*.439,width,.183,depth)
  w.box(iron,u,top+.21,depth*.446,width+.058,.075,depth+.059)
  if(w.detail)soffitLamp(w,u,top-.021,depth*.573,.593,.137)
}
function flight(w,u,d,runner){
  const s=d.stairs
  if(!s)return
  const rail=s.count>=3
  steps(w,u,s,rail,0xbfb8ab)
  if(!runner||!rail||!w.detail)return
  for(const a of [s.half-.27,s.half-.811]){
    const x=u+a,top=s.height+.03
    w.bar(0x7d6856,[x,top,s.start],[x,.026,s.depth+.079],.084)
    w.bar(0xb1a288,[x,top+.041,s.start],[x,.055,s.depth+.079],.045)
  }
}
function corner(w,u,market){
  const sign='Красное&Белое'
  const span=market?3.214:3.691
  for(const s of [-1,1]){
    w.box(brick,u+s*1.345,1.746,.481,.452,3.535,.942)
    w.box(metal,u+s*1.345,.427,.527,.456,.891,.861)
    if(w.detail)for(let y=1.032;y<3.6;y+=.447)
      w.rect(0x9f8275,u+s*1.345,y,.957,.461,.062)
  }
  w.rect(0x473633,u,1.75,.074,2.526,3.54)
  if(market){
    for(const s of [-1,1]){
      const x=u+s*.533
      w.rect(0x1e1b19,x,1.064,.133,1.02,2.117)
      w.rect(0x553836,x,1.037,.147,.964,2.077)
      w.box(metal,x-s*.312,.951,.207,.04,.194,.071)
    }
  }else doors(w,u,.02,.159,1.218,2.17,white,0x646764,1)
  canopy(w,u,3.38,span,1.334,brick)
  if(!market)caption(w,u,3.58,1.379,span-.083,.434,sign,'#a41424','#fff5dc')
  if(market){
    caption(w,u+1.231,3.546,1.41,2.983,.591,'СЕРНУРСКИЙ СЫРЗАВОД','#2c2526','#f7f5eb')
    w.box(iron,u+.373,3.541,.625,4.762,.673,1.349)
    caption(w,u-1.153,3.546,1.41,1.722,.585,'ЙОЛА','#bd242e','#fffae8')
    caption(w,u+3.517,1.639,.236,1.779,.372,'МЯСО ПТИЦЫ','#81aa36','#fcfcec')
  }else{
    w.ring(0xb22f28,u,1.462,.217,.227,0,12)
    caption(w,u,1.475,.221,.371,.181,'К&Б','#b22f28','#ffffff')
  }
}
function atelier(w,u){
  w.rect(0x735145,u,1.76,.054,2.339,3.519)
  doors(w,u,.018,.151,1.35,2.135,iron,0x363437,1)
  canopy(w,u,3.738,2.673,1.036,iron)
  caption(w,u,3.882,1.035,2.731,.461,'Smoke Line','#292024','#f8f6f1')
  caption(w,u,3.299,.304,2.268,.376,'портная.ру','#6a3545','#f2d5ec')
  caption(w,u,2.809,.257,2.148,.292,'БАЛКОН ЦЕНТР','#9a382f','#f3e7df')
  caption(w,u,2.336,.248,1.774,.261,'АТЕЛЬЕ • ХИМЧИСТКА','#4b3b34','#efcb83')
}
function milena(w,u,p){
  const {height:h,start:a,half,shift,depth,count}=p
  w.box(metal,u,h*.5,shift,2*a,h,half*2)
  w.box(white,u,h+1.166,shift,2*a,2.33,half*2)
  windows(w,u,h+1.461,shift+half+.001,1.768,1.158,3,3,false)
  const side=flank(w,u,shift,-Math.PI/2)
  doors(side,0,h,a+.008,1.399,2.148,white,fog,1)
  canopy(w,u,h+2.284,a*2+.039,shift+half+.389,iron)
  caption(w,u,h+2.442,shift+half+.328,a*2+.21,.496,'Милена','#58403b','#fae6ea')
  caption(w,u,h+2.131,shift+half+.319,a*2+.091,.21,'САЛОН КРАСОТЫ','#453834','#f8efdf')
  for(let j=0;j<count;j++){
    const len=(depth-a)/count
    side.box(0x826858,0,h*(1-j/count)-.034,a+(j+.5)*len,half*2,.069,len+.018)
  }
  for(const s of [-1,1]){
    const x=s*half
    side.bar(0x675245,[x,h-.074,a],[x,-.026,depth],.055)
    if(w.detail){
      for(const [v,y]of [[a,h],[depth-.08,.09]])side.cylinder(metal,x,y,v,.027,.929,.027,6)
      for(const y of [.404,.651,.923])side.bar(metal,[x,h+y,a],[x,y,depth],.026)
    }
  }
}
function gate(w,d,red){
  const {key,u}=d.festival69,base=d.stairs?.height??0
  if(key==='market'||key==='red')return corner(w,u,key==='market')
  if(key==='tailor')return atelier(w,u)
  if(key==='milena')return milena(w,u,d.stairs)
  const [name,bg,ink]=signs[key]
  const half=d.stairs?.half||1.084,rad=key==='raduga',apothecary=key==='maks'
  const top=Math.min(3.603,base+2.519)
  const span=2*half+.028
  const low=key==='piv'
  const pier=red?brick:slate
  w.rect(0x443938,u,top*.5,.042,span,top)
  for(const s of [-1,1]){
    w.box(pier,u+s*half,top*.5,.158,.304,top,.455)
    if(red&&w.detail)for(let y=.404;y<top;y+=.47)w.rect(metal,u+s*half,y,.391,.305,.066)
  }
  flight(w,u,d,apothecary||rad||key==='soika')
  doors(w,u,base,.153,Math.min(span-.338,1.913),top-base-.103,low?iron:white,0x6a7579)
  canopy(w,u,top,span+.269,.983,pier)
  const h=low?.63:.465
  const y=top+.143
  if(rad){
    caption(w,u-6.49,3.728,.263,3.074,.391,name,bg,ink)
    for(const [j,c]of colors.entries())w.rect(c,u-7.746+j*.504,3.474,.241,.494,.103)
    caption(w,u-3.854,3.731,.233,2.035,.291,'Косметика и парфюмерия','#4d3e37','#f5ede3')
  }else if(apothecary){
    caption(w,u,top-.109,.964,span-.422,.634,name,bg,ink)
    w.ring(white,u,4.043,.992,.378,0,18)
    w.ring(0xb72d2f,u,4.043,1.004,.338,0,18)
    caption(w,u,4.066,1.031,1.001,.24,'МАКСАВИТ','#bb2826','#fff9ec')
    caption(w,u+6.299,3.822,.189,3.585,.406,'АПТЕКА     МАКСАВИТ','#87503d','#fff8e4')
    const x=u+8.611
    w.box(0xece9df,x,3.688,.344,.934,.957,.127)
    w.rect(0xc3292d,x,3.686,.425,.809,.248)
    w.rect(0xc3292d,x,3.688,.428,.25,.829)
  }else {
    caption(w,u,y,.981,span+.22,h,name,bg,ink)
    if(key==='piv')caption(w,u,y-.475,.992,span+.107,.312,'МАГАЗИН НАПИТКОВ','#246780','#f7f8df')
  }
}
function street(w,i){
  const doors=w.b.doors.filter(d=>d.festival69?.i===i)
  const porch=w.b.porches.filter(p=>p.i===i)
  const center=w.len*.5
  w.rect(0xbebebb,center,.49,.032,w.len,.985)
  w.box(metal,center,.996,.042,w.len+.026,.098,.146)
  w.box(0x995140,center,4.23,.068,w.len+.019,.229,.31)
  if(w.detail)for(let j=0;j<7;j++)w.rect(0xa08273,center,1.367+.447*j,.027,w.len,.075)
  if(w.len>=3.726)shopFloor(w,doors,porch,true)
  if(w.detail&&i===6){
    for(const x of [6.975,14.666,25.596]){
      w.cylinder(metal,x,.104,.291,.064,4.223,.063,7)
      for(const y of [.66,1.94,3.319])w.box(slate,x,y,.223,.181,.074,.213)
      w.bar(metal,[x,.244,.268],[x,.087,.517],.081)
    }
  }
  for(const d of doors)gate(w,d,true)
}
function longHouse(g,b,detail){
  const plans=[
    [-3.6,4.5,-4.47,6.41,-3.44],[-3.1,5.4,-5.7,4.63,-3.32,5.3,-4.67,4.21,-4.1,5.32,-3.4],
    [-3.3,4.6,-4.5,5.7,-3.2],[-3.4,6.2,-4.8],[-3,5,-4.5,5,-4.7,6.1,-3.3,5.7,-3.5],
    [-3,6.4,-5,4.9,-4.1,6.1,-5.17,5.18,-4.24,6.53,-3.31,5.25,-3.42,5.14,-3.4,5.74,-3.67],
    [5.47,-2.36,5.83,-3.29,5.51,-4.18,5.3,-4.12,5.263],[-4.17,5.13,-4.21]
  ]
  g.use('plain').horizontal(0x796c63,b,b.h)
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i)
    wall(w,0,w.len,0,b.h,clay)
    loggias(w,plans[i],4.24,true)
    street(w,i)
  }
}
const plaster=0xbebdbc,biscuit=0xd4b275,patina=0x8e6e71,powder=0xd9d8d0
function cladding(w,a,b,base,top,z,color,pitch=1.179){
  const n=Math.max(1,Math.round((b-a)/pitch)),m=Math.max(1,Math.round((top-base)/.819))
  const width=(b-a)/n,h=(top-base)/m,x=(a+b)*.5
  w.rect(color,x,(base+top)/2,z,b-a,top-base)
  if(!w.detail)return
  for(let i=1;i<n;i++)w.rect(0x887f77,a+width*i,(base+top)/2,z+.004,.016,top-base)
  for(let i=1;i<m;i++)w.rect(0x968e83,x,base+h*i,z+.006,b-a,.019)
}
function wingTower(w,i){
  const back=i===0,len=w.len,base=back?.663:4,rise=(w.b.h-base-.32)/(back?9:8)
  const widths=i%2?[1,3,5,4,2]:[4,3.8,5.9,3.7,3.7,6.1,4,3.5,6.1,3.4,3.8,5.2,3.4,3.2]
  const scale=len/widths.reduce((sum,n)=>sum+n,0)
  const homes=back?w.b.porches.map(p=>p.u-4.37):[]
  const shade=i%2?[plaster,patina,biscuit,0x806064,plaster]:
    [plaster,biscuit,biscuit,plaster,patina,plaster,plaster,biscuit,biscuit,biscuit,patina,plaster,plaster,biscuit]
  let a=0
  for(const [j,l]of widths.entries()){
    const width=l*scale,x=a+width/2
    const glaze=l>=5.2,corner=i%2===1&&j===3
    cladding(w,a,a+width,base,w.b.h,.043,shade[j])
    if(i%2===0||j===2||corner){
      for(let f=0;f<(back?9:8);f++){
        if(f===0&&back&&homes.some(u=>Math.abs(u-x)<width*.5+1.198))continue
        const y=base+rise*f
        if(corner){
          w.rect(iron,x,y+rise*.5,.054,width-.352,rise)
          for(let m=0;m<3;m++)w.rect(m===1?powder:patina,x,y+.347+.386*m,.071,width-.722,.383)
          windows(w,x,y+rise*.701,.102,width-.862,rise*.492,j+f*7,4)
        }else if(glaze){
          w.box(plaster,x,y+.586,.091,width-.05,1.19,.237)
          windows(w,x,y+rise*.596,.218,width-.203,rise*.548,j+f*7,6)
          if(w.detail){
            w.rect(white,x,y+.247,.222,width-.085,.056)
            w.rect(white,x,y+rise*.678,.257,width-.132,.051)
            for(let s=-1;s<2;s++)w.rect(white,x+s*width*.334,y+rise*.19,.22,.059,rise*.374)
          }
        }else{
          windows(w,x,y+rise*.572,.074,Math.min(width-.873,2.489),1.446,j+f*6,3)
          if(w.detail&&f>0&&(f+2*j)%12===1)conditioner(w,x-.527,y+.362,.106)
        }
      }
    }
    a+=width
  }
  w.box(powder,len/2,w.b.h-.194,.045,len+.033,.406,.229)
  w.box(metal,len/2,w.b.h+.063,.095,len+.034,.104,.304)
}
const apple=0x419452,ruby=0xcb3134
function wingGlass(w,lo,hi,n,blinds){
  const width=(hi-lo)/n
  for(let j=0;j<n;j++){
    const x=lo+(j+.5)*width
    panel(w,8+j%8,x,1.664,.127,width-.037,1.944,0x9ea9b2)
    if(blinds)w.rect(0xd0d5d4,x,1.472,.139,width-.026,1.602)
    if(!w.detail)continue
    for(const s of [-1,1])w.rect(white,x+s*width*.491,1.669,.142,.057,2.011)
    w.rect(white,x,2.237,.147,width+.011,.063)
  }
  for(const y of [.689,2.654])w.rect(white,(hi+lo)/2,y,.148,hi-lo+.08,.087)
}
function wingPortals(w){
  const len=w.len
  cladding(w,0,len,.16,4.059,.053,biscuit)
  w.rect(0x80605a,len/2,.177,.066,len,.354)
  w.box(powder,18.614,3.371,.094,37.181,.816,.186)
  w.box(ruby,(36.929+len)*.5,3.428,.085,len-36.918,1.172,.233)
  if(w.detail){
    for(let i=1;i<37;i++)w.rect(0x99928a,i,3.365,.197,.018,.8)
    for(let i=38;i<len;i++)w.rect(0x852e32,i,3.425,.218,.019,1.163)
  }
  for(const [a,b,n,blinds]of [[.35,7.99,5,false],[24.35,29.921,3,false],
    [30.637,37.31,4,false],[49.046,56.865,5,true],[57.647,len-.22,5,true]])wingGlass(w,a,b,n,blinds)
  const det=w.b.doors.filter(d=>d.festival69)
  const ink=0x45423d
  cladding(w,7.997,12.181,0,3.084,.146,0xdaceb6)
  cladding(w,12.283,24.181,0,3.073,.109,0xe2d6c6)
  w.rect(0x544640,18.84,1.515,.157,4.182,2.622)
  if(w.detail)for(let y=.379;y<2.804;y+=.092)w.rect(0x7f7061,18.84,y,.167,4.169,.021)
  for(const x of [8.073,12.231,17.008,20.619,24.11,30.207,37.628]){
    w.box(x===12.231||x===24.11?plaster:powder,x,1.508,.197,.387,3.032,.384)
    if(w.detail)for(let j=1;j<=4;j++)w.rect(0x978e81,x,.588*j,.398,.383,.017)
  }
  cladding(w,37.942,48.798,0,2.963,.132,apple)
  for(const x of [38.192,41.106,48.443])w.box(apple,x,1.444,.244,.546,2.898,.387)
  for(const d of det){
    const {key,u}=d.festival69,base=d.stairs.height,green=key==='five',blue=key==='ozon',left=key==='detskiy'
    const span=2*d.stairs.half,cap=green?2.894:2.683
    flight(w,u,d,false)
    w.box(green?0x2d6839:ink,u,base+(cap-base)/2,.151,span-.139,cap-base,.123)
    doors(w,u,base,.213,span-.219,cap-base-.057,green?apple:white,0x8b9b9d)
    if(w.detail)for(let j=0;j<2;j++){
      w.box(green?apple:powder,u+(j-.5)*(span-.413),base+1.035,.297,.047,.328,.088)
    }
    if(green){
      const x=u+2.151
      w.box(0x318b46,u,cap+.141,.381,6.203,.304,.836)
      w.box(ruby,u,3.512,.347,6.239,1.077,.925)
      w.ring(white,x,2.924,.827,.514)
      w.ring(0xc22531,x,2.924,.863,.461)
      caption(w,x,2.926,.876,.631,.674,'5','#c92630','#ffffff')
      caption(w,u-.677,3.471,.826,4.583,.814,'Пятёрочка','#c9282f','#fff8ef')
      if(w.detail){
        w.box(0x2c8243,u-1.144,base+1.173,.267,.746,2.334,.134)
        w.rect(0xfaf2d6,u-1.157,base+1.332,.351,.297,.464)
        for(const x of [u-2.1,u,u+2.1])soffitLamp(w,x,cap-.045,.582,.242,.217)
      }
    }else{
      w.box(ink,u,cap+.165,.235,span+.115,.309,.349)
      if(left){
        caption(w,4.196,3.421,.248,7.502,.736,'Детский','#1c9eba','#fefefa')
        caption(w,u-1.068,1.509,.358,.738,.42,'Игрушки','#f1db41','#8c0c2e')
      }else if(blue){
        caption(w,u+.938,1.694,.428,.797,.298,'OZON','#1241ca','#ffffff')
        caption(w,33.354,3.383,.293,4.314,.664,'OZON','#fafbfc','#2b3265')
        caption(w,26.735,3.368,.278,6.505,.553,'ЗДРАВСИТИ','#e4e6e9','#4779a1')
        w.box(0xcc313a,29.92,3.391,.321,.511,.172,.12)
        w.box(0xcc313a,29.92,3.391,.331,.164,.511,.123)
      }else{
        caption(w,18.108,3.621,.328,4.134,.239,'ТОРГОВЫЙ ДОМ','#e4e4de','#30476d')
        caption(w,18.097,3.193,.363,5.415,.444,'ГЕРМЕТИК','#e4e4de','#304779')
      }
    }
  }
}
function wingHouse(g,b,detail){
  const [top,low]=b.volumes
  g.use('plain').horizontal(0x81796f,top,top.h)
  g.use('plain').horizontal(0x7b766e,low,low.h)
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,top.p,i)
    wall(w,0,w.len,0,b.h,0x958680)
    wingTower(w,i)
  }
  for(let i=0;i<low.p.length/2;i++){
    if(low.outerWall[i]<0)continue
    const w=side(g,b,detail,low.p,i)
    if(low.outerWall[i]===6)wingPortals(w)
    else{
      cladding(w,0,w.len,0,4,.015,biscuit)
      if(i===1||i===7)wingGlass(w,.073,w.len-.073,i===7?4:12,true)
      w.box(i===7?powder:ruby,w.len*.5,3.439,.042,w.len+.117,1.159,.162)
    }
    w.box(metal,w.len/2,low.h+.035,.079,w.len+.131,.146,.436)
  }
}
const sand=0xd4b780,raspberry=0xb96155,linen=0xe6d7bd,smoke=0x433d3a
function nurserySign(w,x,d){
  const cyan=0x39b5db
  w.box(cyan,x,3.825,d-.11,3.13,.718,.203)
  caption(w,x+.24,3.845,d+.013,2.38,.422,'ДЕТСКИЙ САД','#35b0d1','#fffdea')
  if(!w.detail)return
  const u=x-1.231,y=3.817
  for(let k=0;k<8;k++){
    const a=k*Math.PI/4
    w.ring(0xffcb45,u+.237*Math.cos(a),y+.237*Math.sin(a),d+.023,.057,0,6)
  }
  w.ring(0xffdc5d,u,y,d+.026,.197)
  for(const s of [-1,1])w.ring(smoke,u+.069*s,y+.048,d+.031,.021,0,5)
  w.ring(smoke,u,y-.011,d+.032,.107,.081,8,Math.PI,2*Math.PI)
}
function childDoor(w,d){
  const {key,u}=d.festival69,y=d.stairs.height,top=y+2.42
  const vita=key==='vita',width=2*d.stairs.half+.108
  w.rect(linen,u,top*.5,.047,width+.22,top+.011)
  flight(w,u,d,vita)
  if(vita){
    doors(w,u,y,.084,1.793,2.248,iron,0x82939a)
    w.box(0xce6131,u+1.153,y+1.174,.166,.305,2.371,.341)
  }else{
    w.box(0x302721,u,y+1.146,.089,1.712,2.271,.165)
    if(w.detail){
      w.rect(0x493830,u+.284,y+1.142,.177,.97,2.114)
      w.box(metal,u-.109,y+1.083,.206,.03,.353,.054)
      w.rect(white,u-.933,y+1.512,.148,.187,.241)
    }
  }
  canopy(w,u,top,width+.184,1.259,vita?metal:linen)
  if(vita){
    const c=0x179564
    w.box(0xc3c7c2,u,top+.184,.574,width+.219,.613,1.247)
    caption(w,u,top+.183,1.212,width-.277,.429,'АПТЕКА','#d5d9d4','#df421d')
    const a=flank(w,u+width*.5+.127,.631,-Math.PI/2)
    if(w.detail)caption(a,0,top+.181,0,1.094,.293,'Вита','#e4e6df','#e44a23')
    w.box(c,u+1.327,top+.749,1.157,.973,.344,.186)
    w.box(c,u+1.327,top+.749,1.161,.356,.963,.192)
  }else if(key==='nursery')nurserySign(w,u,1.237)
  else caption(w,u,top+.143,1.235,width+.148,.635,'БУМ КИДС','#3b92bc','#ffe16c')
}
function sandStairs(w,x,width){
  const h=w.b.h
  w.box(sand,x,h*.5+.25,.091,width,h+.482,.23)
  w.arch(raspberry,x,2.991,.221,width*.715,h-3.712,width*.331,18)
  w.arch(light,x,3.185,.225,width*.273,h-5.143,width*.15,14)
  for(let j=1;j<9;j++){
    const y=4.571+(j-1)*3.096
    for(const s of [-1,1])
      windows(w,x+s*width*.237,y,.239,width*.152,1.334,j,2)
  }
  w.box(linen,x,h+.447,.103,width+.099,.211,.388)
}
function sandBay(w,x,width,deck,red,j,porches){
  const h=w.b.h,base=4.055,rise=(h-.407-base)/8
  const half=width*.5
  if(red)w.rect(raspberry,x,(base+h)/2,.022,width,h-base)
  if(deck){
    w.box(smoke,x,(base+h)/2,.051,width-.106,h-base,.246)
    for(const s of [-1,1])w.box(linen,x+s*(half-.087),(base+h)/2,.17,.178,h-base,.259)
  }
  for(let f=0;f<=8;f++){
    if(f===0&&porches.some(p=>Math.abs(p-x)<half+1.392))continue
    const seed=j*3+f*7
    if(deck){
      const y=f?base+(f-1)*rise:.48
      const step=f?rise:3.474
      const span=width-.473
      w.rect(smoke,x,y+.5*step,.181,span+.142,step)
      officeGlass(w,8+seed%8,x,y+step*.5,.192,span,step-.253,0x89949c,.74)
      if(!w.detail)continue
      for(const s of [-1,0,1])w.rect(0x37302d,x+s*span*.25,y+step*.5,.204,.077,step-.17)
      w.rect(0x332c28,x,y+step*.442,.209,span,.097)
      w.rect(0x30302b,x,y+step*.708,.21,span,.079)
    }else{
      const y=f?base+(f-.459)*rise:2.331
      windows(w,x,y,.083,Math.min(width-.776,width>3.751?2.395:1.695),1.534,seed,width>3.751?3:2)
      if(f&&w.detail&&(j*3+f)%17===8)conditioner(w,x-.632,y-1.184,.148)
    }
  }
}
function sandHouse(g,b,detail){
  const west=b.id===13240
  g.use('plain').horizontal(0x847361,b,b.h)
  for(let i=0;i<b.p.length/2;++i){
    const w=side(g,b,detail,b.p,i),len=w.len
    if(len<.08)continue
    wall(w,0,len,0,b.h,sand)
    const x=len*.5
    const entrances=b.doors.filter(d=>d.festival69?.i===i)
    const gaps=[...entrances.map(d=>d.festival69.u),...b.porches.filter(q=>q.i===i).map(p=>p.u)]
    w.rect(raspberry,x,2.367,.025,len,3.393)
    w.rect(0x755941,x,.373,.027,len,.746)
    for(const y of [.812,3.898,b.h-.154])w.box(linen,x,y,.054,len+.035,.148,.219)
    if(len<4.1)continue
    if(w.detail){
      for(let j=0;j<4;j++)w.rect(0xd89680,x,1.235+.599*j,.039,len,.069)
      for(let f=1;f<=8;f++)w.rect(0xe4c898,x,3.891+3.211*f,.019,len,.172)
    }
    if(len>35){
      // Front glazing, red pilasters, vertical pale centres and the
      // rounded crown of each of the two stair cores on the courtyard.
      const court=i===(west?6:0)
      const block=west?1:2
      const rhythm=court?[3,-3,-3,3,7,3,-3,-3,3]:[3,-3,-3,3,-3,-3,3,3,-3,-3,3]
      const k=len/(rhythm.reduce((a,v)=>a+Math.abs(v),0)*block)
      let u=0
      for(let l=0;l<block;l++)for(const [j,v]of rhythm.entries()){
        const width=k*Math.abs(v),center=u+width*.5
        if(v===7)sandStairs(w,center,width)
        else sandBay(w,center,width,v>0,!court&&(j===4||j===5),j+3*l,gaps)
        if((v<0||j===0)&&detail)w.box(linen,u+.052,b.h/2,.095,.135,b.h,.165)
        u+=width
      }
    }else if((west&&i===5)||(!west&&i===1)){
      const pitch=len/4
      for(let j=0;j<4;j++){
        const u=(j+.5)*pitch
        if(j===0||j===3)sandBay(w,u,pitch,false,false,j,gaps)
        else for(let f=0;f<8;f++)w.rect(0xc57a5a,u,5.747+3.127*f,.039,pitch,2.032)
      }
    }
    for(const d of entrances)childDoor(w,d)
  }
}
function sunny(g,b,detail,no){
  const cream=0xdedbc8,honey=0xd5a754,white=0xf2eee3,tan=0xb88e52
  const base=no===64?1.179:.723,rise=(b.h-base-.42)/b.levels
  g.use('plain').horizontal(0x80766b,b,b.h)
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,b.p,i),long=i%2===0,front=i===0
    const porches=b.porches.filter(q=>q.i===i)
    w.rect(0x908679,w.len*.5,base/2,.006,w.len,base)
    if(no===64&&front)for(let k=0;k<8;k++)w.rect(0x4a4640,(k+.5)*w.len/8,base*.605,.031,w.len/8-.411,base*.758)
    const widths=long?[5.383,-3.123,-3.17,5.51,-3.32,5.54,5.55,-3.47,5.56,-3.26,-3.09,5.41]:[-3.11,-3.14,-3.14,-3.11]
    const scale=w.len/widths.reduce((sum,n)=>sum+Math.abs(n),0)
    let u=0
    for(const [j,l]of widths.entries()){
      const width=Math.abs(l)*scale,x=u+.5*width
      const balcony=long&&(front?l>0:j===1||j===3||j===7||j===10)
      for(let f=0;f<b.levels;f++){
        const y=base+rise*f
        const hue=no===62?(j===3||j===8?0xb96f51:f<3?cream:honey):no===64?(f<2?j%4===0?honey:cream:f>4||balcony&&j%3?honey:cream)
          :f<3?cream:f%4!==3||j%3?honey:cream
        const z=balcony?.242:.056
        if(!long&&j>0&&j<3){
          w.rect(no===64?honey:cream,x,y+rise*.5,.007,width+.034,rise+.016)
          if(f>0)w.rect(0xb76750,x,y+rise*.5,.022,width-.96,rise+.003)
          continue
        }
        w.rect(hue,x,y+rise*.5,.008,width+.013,rise+.011)
        if(f===0&&porches.some(p=>Math.abs(p.u-x)<width*.52+1.14))continue
        if(balcony){
          const h=rise*.574
          w.box(hue,x,y+.485,.113,width-.043,.981,.29)
          windows(w,x,y+rise*.583,z,width-.123,h,j+f*7,6)
          w.rect(tan,x,y+rise-.163,.249,width-.043,.308)
        }else{
          const widthPane=width>4.06?2.978:1.689
          windows(w,x,y+rise*.574,z,widthPane,1.492,j+f*13,widthPane>2.66?4:2)
          if(w.detail&&f>0&&(j*3+f)%15===6)conditioner(w,x+.218,y+.427,.152)
        }
      }
      if(long&&detail)w.box(white,u+.067,(base+b.h)/2,.144,.157,b.h-base,.352)
      u+=width
    }
    w.box(cream,w.len/2,b.h-.234,.026,w.len+.022,.508,.386)
    w.box(metal,w.len/2,b.h+.026,.097,w.len+.127,.103,.486)
  }
}
export function festivalFacade(g,b,detail){
  if(b.festivalHomes69===56)return sandHouse(g,b,detail)
  if([58,60,62,64].includes(b.festivalHomes69))return sunny(g,b,detail,b.festivalHomes69)
  if(b.festival69===66)return longHouse(g,b,detail)
  if(b.festival69==='58А'&&b.volumes)return wingHouse(g,b,detail)
}
