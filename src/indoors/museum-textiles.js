import {pi,sides,brass,ebony,oak,burgundy,linen,red} from './museum-forms.js'
const snow=0xffedd9,shaded=0xab987a,bronze=0xad743c,scarlet=0xba2724
function stripe(k,x,y,z,w,h,color,angle=0){
  const u=Math.cos(angle),v=Math.sin(angle)
  const p=(a,b)=>[x+a*u-b*v,y+b*u+a*v,z]
  k.quad(color,p(-w/2,-h/2),p(w/2,-h/2),p(w/2,h/2),p(-w/2,h/2))
}
function blossom(k,x,y,z,size,dark=false){
  stripe(k,x,y,z,size,size,dark?0x65201e:red,pi*.25)
  stripe(k,x,y,z+.003,size*.638,size*.638,snow,pi*.25)
  stripe(k,x,y,z+.006,size*.385,size*.385,burgundy,pi*.25)
  for(const s of sides)for(const t of sides){
    stripe(k,x+size*.537*s,y+size*.537*t,z+.001,size*.249,size*.249,dark?bronze:red,pi*.25)
    stripe(k,x+size*.389*s,y+size*.45*t,z+.004,size*.138,size*.159,dark?ebony:red)
  }
}
function shawl(k,x,y,z,dark){
  const c=dark?0x9f2122:0x752522
  const w=.567,h=.422,a=Math.atan2(h,w),l=Math.hypot(w,h)
  k.tri(linen,[x-w,y,z],[x,y-h,z],[x+w,y,z])
  for(const s of sides){
    const u=x+w*.5*s,v=y-h*.5
    stripe(k,u,v,z+.013,l+.051,.109,c,s*a)
    stripe(k,u,v,z+.016,l+.039,.051,dark?bronze:ebony,s*a)
    stripe(k,u,v,z+.019,l+.041,.019,linen,s*a)
    for(let i=1;i<=26;i++){
      const n=i/26,b=x+s*w*n,t=y-h+h*n-.077
      const length=.072+.027*Math.sin(i*3.79)
      stripe(k,b,t-length*.5,z+.022,.011,length,i%3?c:0x542a22,s*.107)
      if(i%3===0)stripe(k,b,t+.078,z+.026,.019,.019,burgundy,pi*.25)
    }
    for(let i=1;i<=3;i++)blossom(k,x+i*s*.083,y-.18+i*.052,z+.022,.054,dark)
  }
  blossom(k,x,y-.125,z+.022,.104,dark)
  blossom(k,x,y-.241,z+.022,.041,dark)
  if(dark){
    const u=x+.267,v=y-.035
    stripe(k,u,v,z+.037,.056,.042,burgundy)
    stripe(k,u+.023,v+.022,z+.038,.024,.021,burgundy)
    stripe(k,u+.044,v+.023,z+.039,.023,.009,red)
    stripe(k,u-.036,v+.016,z+.039,.027,.014,red,-.521)
    stripe(k,u,v,z+.04,.023,.021,bronze,.51)
  }
}
function costume(k,x,z,{dress=false,coat=false,vest=false,builder=false}={}){
  const m=0x9c876b
  const y=.302
  const color=builder?0x7d8e9f:linen,shadow=builder?0x506075:shaded,hem=builder?0x666773:burgundy
  const neck=builder||vest?.146:.119
  k.rod(ebony,x,y+.743,z,.042,1.486,.042)
  for(const s of sides)k.box(ebony,x,y+.017,z,.458,.028,.034,pi*.32*s)
  k.rod(ebony,x,y+1.535,z,neck,.133,neck)
  k.loft(x,y,z,[
    [.876,.186,.127,shadow,0,0,.009],[.943,.174,.124,color,0,0,.007],
    [1.052,.174,.105,color],[1.192,.226,.139,color,0,.008,.007],[1.361,.237,.139,color],
    [1.449,.214,.123,color],[1.522,.089,.092,color],[1.56,.078,.073,hem]
  ],color,24)
  for(const s of sides){
    if(!dress){
      const trouser=coat?0x88704c:builder||vest?0x60656a:0xdfcdb2
      k.loft(x+s*.092,y,z,[
        [.098,.079,.084,trouser],[.122,.087,.089,trouser,0,0,.006],
        [.408,.09,.092,trouser],[.464,.093,.091,trouser,0,.013,.012],
        [.537,.092,.109,trouser],[.819,.096,.116,trouser],[1.036,.094,.108,trouser]
      ],trouser,12)
      if(coat)for(let i=0;i<5;i++)
        k.rod(i%2?0x897957:0xb39c73,x+s*.092,y+.135+i*.047,z,.19,.048,.193,0,s*.088)
    }
    k.loft(x+s*.214,y,z,[
      [.836,.065,.081,hem,s*.108,.05],[.862,.069,.083,hem,s*.103,.051],
      [.874,.062,.082,color,s*.104,.051],[1.037,.084,.093,color,s*.077,.026,.004],
      [1.116,.081,.088,shadow,s*.059,-.014],[1.148,.086,.093,color,s*.06,-.023,.008],
      [1.32,.081,.107,color,s*.028,-.011],[1.409,.065,.089,color],[1.447,.013,.025,color,-s*.014]
    ],color,12)
    if(builder||vest||coat){
      k.ball(m,x+s*.322,y+.772,z+.067,.095,.173,.091,0,-s*.061)
      k.ball(m,x+s*.293,y+.789,z+.093,.057,.091,.069)
      k.ball(0x44332a,x+s*.095,y+.061,z+.031,.176,.141,.32)
    }
  }
  const low=dress?.142:coat?.579:vest?.649:builder?.834:.681
  const flare=dress?.286:.235
  k.loft(x,y,z,[
    [low,flare,.177,hem,0,0,.011],[low+.027,flare,.18,hem,0,0,.011],
    [low+.037,flare,.181,color,0,0,.011],[low+.058,flare,.18,color,0,0,.009],
    [low+.094,flare-.011,.169,color,0,0,.013],[.972,.177,.126,color,0,0,.011],
    [1.014,.18,.118,shadow]
  ],color,24)
  k.rod(vest?ebony:coat?oak:hem,x,y+1.032,z,.371,.038,.257)
  if(dress){
    for(const s of sides){
      const v=x+s*.109
      k.quad(red,[v,y+.207,z+.177],[v+.022,y+.207,z+.176],[v+.007,y+1.029,z+.118],[v-.01,y+1.029,z+.118])
      for(let i=1;i<12;i++)blossom(k,v+.008,y+.207+i*.062,z+.173-i*.004,.021)
    }
    k.quad(0xead6b0,[x-.112,y+.192,z+.199],[x+.112,y+.192,z+.199],[x+.093,y+1.046,z+.151],[x-.093,y+1.046,z+.151])
    for(let i=-2;i<=2;i++)blossom(k,x+.037*i,y+.228,z+.201,.024,true)
    for(let j=0;j<4;j++)for(let i=-j;i<=j;i++)
      k.ball(j%2?0xc1ac76:bronze,x+i*.028,y+1.176+j*.047+.009*Math.abs(i),z+.165,.032,.04,.019)
  }
  if(!builder){
    stripe(k,x,y+1.407,z+.147,.082,.241,red)
    for(let i=-1;i<=1;i++)blossom(k,x,y+1.41+.074*i,z+.153,.044)
    for(const s of sides)for(let i=0;i<7;i++)
      stripe(k,x+s*.086,y+1.482-i*.032,z+.145,.016,.02,red,pi*.25)
  }
  if(coat||vest){
    for(const s of sides){
      const color=coat?0x957348:0x252326
      const a=coat?.35:.217
      k.quad(color,[x+s*.111,y+1.489,z+.107],[x+s*.235,y+1.412,z+.105],
        [x+s*a,y+.936,z+.131],[x+s*.151,y+1.011,z+.153])
      if(coat){
        k.quad(color,[x+s*.229,y+1.419,z-.04],[x+s*.271,y+1.392,z+.102],
          [x+s*.418,y+.489,z+.091],[x+s*.368,y+.41,z-.178])
        k.quad(0x685336,[x+s*.068,y+.476,z-.22],[x+s*.373,y+.412,z-.174],
          [x+s*.228,y+1.454,z-.077],[x,y+1.501,z-.121])
        k.box(burgundy,x+s*.185,y+1.228,z+.133,.013,.53,.013,0,s*.332)
      }
    }
  }
  if(builder||vest||coat){
    k.loft(x,y,z,[
      [1.526,.031,.067],[1.561,.069,.089,0xb29877,0,.041],[1.653,.086,.104,m,0,.017],
      [1.743,.091,.11,m,0,.014],[1.811,.074,.071,m],[1.838,.001,.005,m]
    ],m,14)
    for(const s of sides){
      k.ball(0x55452f,x+s*.032,y+1.681,z+.117,.028,.011,.017)
      k.ball(m,x+s*.089,y+1.659,z+.007,.026,.056,.031)
    }
    k.ball(0xb1936e,x,y+1.651,z+.124,.026,.048,.034)
    k.box(0x674126,x,y+1.602,z+.127,.039,.006,.009)
    if(builder){
      k.rod(0xf4a72d,x,y+1.702,z+.035,.241,.021,.31)
      k.loft(x,y,z,[[1.707,.119,.149],[1.755,.109,.137],[1.811,.084,.097],[1.839,.031,.052],[1.844,0,0]],0xe39c1f)
      k.box(ebony,x,y+1.101,z+.161,.232,.149,.081)
      k.rod(ebony,x,y+1.101,z+.219,.104,.104,.102,0,0,pi/2)
      k.rod(0x527489,x,y+1.101,z+.274,.074,.011,.075,0,0,pi/2)
      for(const s of sides)k.box(ebony,x+.103*s,y+1.339,z+.151,.012,.357,.014,0,.082*s)
      for(let i=0;i<4;i++)k.box(i%2?red:brass,x+.086+i*.02,y+1.339,z+.137,.019,.056,.008)
    }else{
      k.ball(0x5c4a3b,x,y+1.762,z-.01,.211,.157,.223)
      k.ball(0x675346,x,y+1.572,z+.065,.143,.137,.123)
      if(!builder){
        for(const s of sides){
          k.ball(0x534031,x+s*.027,y+1.623,z+.128,.067,.029,.026,0,-s*.188)
          k.box(0x4c4031,x+s*.032,y+1.702,z+.119,.041,.009,.009,0,s*.081)
        }
        k.ball(0x664c39,x,y+1.562,z+.101,.129,.114,.092)
      }
      if(coat)k.loft(x,y,z,[
        [1.713,.167,.167,0xae8351],[1.778,.098,.126,linen],[1.842,.068,.071,linen],[1.872,0,0,linen]
      ],linen,14)
    }
  }
}

export function nationalDress(k){
  shawl(k,-.357,2.067,.137,false)
  shawl(k,-.357,1.209,.137,true)
  costume(k,-1.473,.457,{coat:true})
  costume(k,.702,.521)
  costume(k,1.594,.482,{dress:true})
  k.loft(-.579,.303,1.037,[[0,.083],[.023,.109],[.144,.071],[.163,.098],[.183,.097],[.187,.068],[.053,.06,.06,0x42321d],[.038,.001,.001,0x42321d]],0x684930)
  k.rod(0xad7239,-.08,.446,.866,.217,.279,.217)
  k.rod(0x44321e,-.08,.591,.866,.178,.017,.178)
  for(let i=0;i<4;i++)k.rod(0x784c2c,-.08,.383+i*.055,.866,.229,.013,.229)
  for(let i=0;i<9;i++)k.ball(i%2?0x544e41:0x7d735f,-.986+.15*i,.338,1.074+.094*Math.sin(i*2.7),.106,.084,.119)
}
export function builder(k){costume(k,-.678,.43,{builder:true})}
export function merchant(k){costume(k,.259,.471,{vest:true})}
