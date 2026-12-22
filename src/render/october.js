import {cinema,plaza,plazaBays} from '../geo/venues.js'
import {venueWall,flank,caption,doors,steps,pavement,glint} from './venue-parts.js'
import {panel} from './retail-base.js'

const ivory=0xeee4cd,cream=0xdec7a7,stone=0xbbaa93,clay=0xcc8352,
  dark=0x37383c,lead=0x73767a,ink=0x323d49,red=0xb3283a,sky=0xb7cdd4,half=Math.PI/2

// An original monochrome strip above the cinema. The birds and perforations
// are small flat patches of colour so no art or photographs are shipped.
function mural(w){
  const patch=(tone,d,...points)=>w.batch.quad(tone,...points.map(([u,y])=>w.point(u,y,d)))
  for(let i=0;i<5;i++)w.rect(0x92979a,1.952+i*2.961,6.081,.047,2.284,3.349)
  const back=0x495265
  for(let i=0;i<18;i++){
    const u=.781+i*.76,h=.266+1.151*(Math.sin(i*12.69+5.73)**2)
    w.rect(back,u,4.108+h*.5,.059,.762,h)
    if(i%3===0)patch(back,.061,[u-.382,h+4.09],[u+.382,h+4.09],[u+.149,h+4.38],[u-.097,h+4.38])
  }
  for(const [u,h] of [[2.474,6.03],[6.862,5.791],[10.144,6.23]]){
    w.rect(ink,u,(4.1+h)*.5,.075,.519,h-4.1)
    w.rect(ink,u,h-.053,.076,.664,.197)
    patch(ink,.077,[u-.309,h],[u+.305,h],[u+.041,h+.506],[u-.046,h+.506])
    if(w.detail)w.ring(0xe4ddca,u,h-.342,.078,.147,.061)
  }
  const pos=(u,k)=>w.point(u+.328*k,6.024+1.545*Math.sin(.498*u+1.213)-.393*k,.091)
  for(let i=0;i<24;i++){
    const u=1.712+i*.537
    w.batch.quad(0xdcd9cd,pos(u,-1),pos(u,1),pos(u+.539,1),pos(u+.539,-1))
    if(!w.detail)continue
    for(const k of [-1,1]){
      const a=pos(u+.061,k*.71),b=pos(u+.308,k*.71),c=pos(u+.308,k*.46),d=pos(u+.061,k*.46)
      for(const p of [a,b,c,d]){p[0]-=w.sin*.022;p[2]+=w.cos*.022}
      w.batch.quad(ink,a,b,c,d)
    }
  }
  for(const [x,y,a] of [[2.507,7.143,.754],[4.982,6.621,1.473],[6.779,7.366,.761],[9.023,7.201,.688],[13.187,6.48,1.371],[11.399,7.075,.596]]){
    const wing=(...p)=>patch(ink,.134,...p.map(([u,v])=>[x+u*a,y+v*a]))
    wing([-.768,.304],[-.282,.387],[.073,.012],[-.105,-.051])
    wing([-.061,-.023],[.126,.028],[.513,.456],[.272,.352])
    wing([-.503,-.073],[.013,.102],[.213,.009],[.025,-.13])
    wing([.014,.042],[.732,.077],[.531,-.056],[-.089,-.081])
  }
  for(const [x,y,r] of [[1.914,4.284,.721],[3.137,4.197,.48],[4.233,4.151,.606],[13.951,4.156,.768],[12.719,4.287,.433]]){
    for(const [scale,d,tone] of [[1,.151,red],[.598,.168,ivory],[.33,.188,red]]){
      const o=r*scale
      patch(tone,d,[x-o,y],[x,y-o],[x+o,y],[x,y+o])
    }
  }
}
function tiledRoof(w){
  const a=-.506,b=20.696,k=.529,m=-48.012
  const p=w.point(10.064,11.88,-9.833),q=w.point(10.064,11.88,-37.608)
  const rim=(u,d)=>w.point(u,8.514,d)
  const f=rim(a,k),r=rim(b,k),g=rim(a,m),t=rim(b,m)
  const slope=(l,h,P,Q)=>{
    w.batch.quad(0x594139,l,h,Q,P)
    if(!w.detail)return
    for(let i=0;i<24;i++){
      const v=i/24
      const mix=(A,B,d=0)=>A.map((n,j)=>n+(B[j]-n)*(v+d)+(j===1?.018:0))
      w.batch.quad(0x352e30,mix(l,P),mix(h,Q),mix(h,Q,.0058),mix(l,P,.0058))
    }
  }
  slope(f,r,p,p);slope(r,t,p,q);slope(t,g,q,q);slope(g,f,q,p)
  for(const [u,d,z] of [[a,k,-9.833],[b,k,-9.833],[a,m,-37.608],[b,m,-37.608]])
    w.bar(0x745243,[u,8.54,d],[10.064,11.922,z],.081,6)
  w.bar(0x745243,[10.064,11.922,-9.833],[10.064,11.922,-37.608],.081,6)
}
function posters(w){
  const films=[['ПОД ЛЬДОМ',0x385b79,0xdbd6b7],['ТРЕТИЙ РЕЙС',0x603446,0xf09260],['КЛЁН',0x315053,0xf2bc61]]
  for(let k=0;k<films.length;k++){
    const [label,tone,accent]=films[k],u=-3.29+k*3.23
    w.box(dark,u,2.274,.154,2.994,3.661,.19)
    w.rect(tone,u,2.27,.263,2.87,3.52)
    w.ring(accent,u+.448,2.939,.274,.689,0,20)
    const p=(x,y)=>w.point(u+x,y,.287)
    if(k===0){
      w.batch.quad(0x263346,p(-1.361,1.45),p(1.359,1.45),p(.572,1.834),p(-.36,2.813))
      w.batch.quad(ink,p(-1.286,1.46),p(1.35,1.46),p(1.35,2.52),p(.921,2.876))
    }else if(k===1){
      w.batch.quad(ink,p(-1.36,1.448),p(1.352,1.448),p(.359,1.858),p(-1.36,2.422))
      w.rect(0xe4c584,u-.673,2.164,.306,.959,.687)
      w.rect(ink,u-.673,2.289,.321,.837,.289)
      for(const a of [-.949,-.403])w.ring(accent,u+a,1.932,.332,.081,0,9)
      w.rect(0x283345,u-.678,3.024,.31,.032,1.431)
      w.rect(ink,u,3.7,.32,2.837,.042)
    }else{
      for(let i=0;i<7;i++){
        const a=u+(i-3)*.361,h=1.327+.39*Math.sin(i*1.391)
        w.rect(ink,a,1.353+h*.5,.319,.047,h)
        for(let j=0;j<3;j++)w.ring(i%2?0xa14833:0xd68133,a+.088*Math.sin(i+j),1.25+h+.131*j,.34+.012*j,.247-.027*j,0,6)
      }
    }
    caption(w,u,1.181,.298,2.703,.556,label,'#222b35')
    w.rect(accent,u,.742,.299,1.606,.037)
  }
}
export function october(g,b,detail){
  const w=venueWall(g,b,detail,cinema)
  w.box(ivory,10.067,4.112,-23.73,20.216,8.379,47.46)
  w.box(cream,10.067,8.105,-23.73,20.664,.452,47.938)
  w.box(0x8c6954,10.067,8.46,-23.73,20.986,.25,48.269)
  w.box(0x704132,10.067,8.234,-23.73,20.798,.071,48.049)
  w.box(stone,10.067,.297,-23.73,20.322,.605,47.547)
  tiledRoof(w)
  mural(w)
  w.box(0xd59f6f,8.162,3.543,.761,14.582,.689,1.553)
  w.box(0x89664b,8.162,3.882,.766,14.743,.106,1.581)
  w.box(dark,8.162,3.173,.79,14.57,.087,1.494)
  caption(w,10.376,3.56,1.564,6.851,.651,'КИНОТЕАТР  ОКТЯБРЬ','#8d2f29')
  caption(w,4.155,3.547,1.567,3.174,.596,'COFFEE LIKE','#393433')
  caption(w,14.885,2.297,.071,.713,.416,'21','#284875')
  w.rect(dark,7.917,1.799,.083,9.769,2.713)
  for(const x of [3.552,6.95,8.718,10.405,12.068]){
    if(x===3.552||x===6.95){
      panel(w,12,x,1.99,.112,x<4?1.19:1.04,1.749,0x899696)
      w.rect(cream,x,2.881,.151,x<4?1.25:1.096,.082)
    }else doors(w,x,.438,.116,1.603,2.686,ivory,0x7d9392)
  }
  doors(w,5.39,.438,.117,2.035,2.687,dark,0xb3ada2)
  steps(w,7.912,b.doors[0].landing,true,0xb0a495)
  const side=flank(w,-.059,-23.73,half)
  for(const k of [-1,1]){
    side.rect(cream,k*15.227,4.006,.047,4.572,6.554)
    side.rect(0xc9bbab,k*15.227,4.207,.072,3.86,5.904)
    side.box(cream,k*15.227,1.105,.153,4.236,.195,.336)
  }
  side.rect(0xb7a692,0,4.142,.022,10.551,6.86)
  posters(side)
  caption(side,0,5.833,.166,8.148,1.034,'СЕГОДНЯ В КИНО','#852824')
  if(detail){
    for(let i=0;i<10;i++){
      const u=i*4.562-20.528
      side.rect(cream,u,4.073,.033,.462,7.141)
      side.box(stone,u,7.561,.067,.538,.189,.223)
    }
    for(const u of [1.667,6.268,12.982]){
      w.bar(lead,[u,3.86,1.113],[u,4.167,1.694],.029)
      w.box(dark,u,4.179,1.69,.314,.192,.106)
    }
    w.box(0xdad7cd,6.861,6.271,.272,.823,.585,.488)
    w.ring(lead,6.837,6.271,.527,.236,0,11)
    for(let i=0;i<7;i++)w.rect(0x99978c,6.847,6.096+i*.059,.538,.527,.016)
    w.cylinder(0x796f63,.063,.133,.107,.079,8.173)
    for(let i=0;i<62;i++)w.rect(stone,.172+i*.255,8.079,.246,.052,.273)
  }
  pavement(w,-1.996,2.307,14.89,2.307,4.942)
  pavement(w,8.345,3.215,8.345,36.69,4.608,0xd1c7b9,-.009)
  pavement(w,-2.015,-47.47,-2.015,2.12,4.377,0xcac1b2,-.012)
}
function tile(w,l,r,top,d,tint){
  const x=(l+r)/2
  w.rect(tint,x,top*.5,d,r-l,top)
  w.rect(0x5d5651,x,.501,d+.013,r-l,1.014)
  if(!w.detail)return
  const n=Math.ceil((r-l)/.793)
  for(let i=1;i<n;i++)w.rect(0xa19788,l+i*(r-l)/n,top*.5+.493,d+.024,.017,top-.987)
  for(let y=1.172;y<top;y+=.67)w.rect(0xa39986,x,y,d+.027,r-l,.016)
}
function screen(w,l,r,base,h,d,n){
  const x=(l+r)/2
  w.rect(dark,x,base+h/2,d,r-l,h)
  glint(w,x,base+h/2,d+.022,r-l-.072,h-.093,sky)
  for(let j=1;j<n;j++)w.rect(lead,l+(r-l)*j/n,base+h/2,d+.053,.063,h)
  for(let y=base+.946;y<base+h-.327;y+=1.322)w.rect(lead,x,y,d+.056,r-l,.048)
}
function orb(w,x,d,r,h,n){
  for(let i=0;i<n;++i){
    const a=half*(.5-(i+.5)/n),t=half/n
    const f=flank(w,x-Math.sin(a)*r,d+Math.cos(a)*r,a)
    const width=2*r*Math.tan(t*.5)
    f.rect(x<5?0x9b9488:clay,0,h*.5,.01,width+.018,h)
    f.rect(0x5d5651,0,.528,.038,width+.018,1.063)
    w.batch.quad(0x656462,f.point(-width*.5,h,.01),f.point(width*.5,h,.01),w.point(x,h,d),w.point(x,h,d))
    screen(f,-width*.5,width*.5,1.077,h-2.283,.022,1)
  }
}
export function plazaMall(g,b,detail){
  const w=venueWall(g,b,detail,plaza)
  const O=flank(w,0,-10.97,half),W=flank(w,24.206,-31.846,-half),R=flank(w,14.16,-63.61,Math.PI)
  w.box(cream,12.077,7.51,-11.167,24.137,15.133,22.341)
  w.box(0xdfc9a8,14.16,7.51,-42.974,20.075,15.133,41.299)
  w.box(0x8b7b68,14.148,15.174,-42.974,20.341,.278,41.403)
  w.box(0x9e9384,12.071,15.233,-11.158,24.332,.351,22.473)
  tile(O,-11.398,10.969,15.071,.013,0xe3cfb6)
  tile(W,-31.806,31.767,15.072,.009,0xdbc5a5)
  tile(R,-10.031,10.027,15,.041,0xe2cbae)
  screen(O,.674,3.394,1.105,13.191,.046,3)
  for(let k=0;k<3;k++){
    screen(R,-8.41,8.41,1.72+k*4,2.745,.106,13)
    for(let j=0;j<4;j++)screen(W,-26.093+j*15.104,-17.281+j*15.104,1.669+k*4,2.822,.058,7)
  }
  tile(w,0,24.136,15.122,.023,0xdccaab)
  w.box(clay,10.425,8.164,.319,4.769,16.35,.648)
  w.box(0xb37853,10.425,16.357,-4.19,4.788,.168,9.639)
  w.box(clay,10.425,15.649,-4.331,4.761,1.472,9.413)
  for(const bay of plazaBays)orb(w,...bay,8)
  w.box(0x9c9486,4.107,14.981,.087,7.724,.669,.233)
  for(const [base,h] of [[4.932,2.688],[8.747,2.807],[12.311,2.096]]){
    w.rect(0x969187,18.43,base+h/2,.081,11.42,h+.147)
    if(base<12)for(const u of [14.796,18.43,22.064])screen(w,u-1.379,u+1.378,base,h,.121,3)
    else screen(w,12.873,24.124,base,h,.126,10)
  }
  w.box(clay,18.496,14.85,.137,11.53,.843,.234)
  w.box(0xbe7c57,18.443,4.236,1.274,11.792,1.061,2.541)
  w.box(0xaca497,18.567,3.663,1.235,11.31,.104,2.446)
  for(const u of [12.72,19.94,23.608]){
    w.box(0x959392,u,1.87,1.486,.382,3.783,.387)
    w.box(0x5d5c5b,u,.545,1.486,.464,1.112,.463)
  }
  w.rect(0x3e3a34,16.332,2.173,.112,6.668,3.061)
  doors(w,16.333,.717,.149,4.881,2.895,0x323639,0x929887,4)
  for(const u of [13.537,19.139])panel(w,13,u,2.146,.146,.748,2.812,0x9da098)
  screen(w,20.24,23.573,1.192,2.361,.137,3)
  steps(w,16.333,b.doors[0].landing)
  w.box(clay,12.949,4.387,2.647,8.192,1.27,.37)
  caption(w,12.95,4.405,2.849,8.1,1.257,'ПЛАЗА   ТРЦ','#a66942','#ffe078')
  caption(w,20.432,4.268,2.579,5.544,1.092,'ПЭК  ·  EASYWAY','#bc2620')
  w.box(0x2d3031,18.326,10.062,.315,9.779,1.992,.428)
  caption(w,16.201,10.062,.566,5.389,1.918,'DNS','#39383a','#ff7b32')
  caption(w,21.091,10.075,.57,4.181,1.721,'ГИПЕР','#b82b53')
  caption(w,7.086,2.114,.237,1.869,.537,'ПЛАЗА','#8d2a20','#ffc170')
  if(detail){
    for(const u of [13.313,19.092]){
      w.box(lead,u,3.742,1.849,.516,.166,.718)
      w.rect(0xffe6bd,u,3.693,2.216,.472,.062)
    }
    w.rect(0xa3261c,7.106,1.763,.208,1.921,1.631)
    for(let i=0;i<6;i++)w.rect(i===3?0xffbe56:ivory,7.098,1.092+i*.126,.242,1.612-.114*(i%2),.034)
  }
  pavement(w,-1.43,6.504,24.138,6.504,14.759)
  pavement(w,-1.298,-21.116,-1.298,1.178,5.787,0xd6cdb9,-.011)
}
