import {Wall} from './masonry.js'
import {course} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'
import {doors,steps,venueWall,caption} from './venue-parts.js'
import {panel} from './retail-base.js'

const metal=0x32353b,film=0x292d32,white=0xeee9df,portal=0x4c4947,limestone=0xe6ca96

function panes(w,s,face,u,y,width,h,d,seed,near,n=3){
  // Dark external mullions, different households on each storey.
  s.rect(film,u,y,d,width,h)
  face(w,30+seed%10,0xa0b2ca,u,y,d+.017,width-.15,h-.147,.913,seed)
  if(near){
    for(let i=1;i<n;i++)s.rect(metal,u+width*(i/n-.5),y,d+.037,.076,h)
    s.rect(metal,u,y+h*.184,d+.038,width,.079)
    s.box(0x736d63,u,y-h*.5,d+.024,width+.085,.051,.157)
  }
}
function academyFront(g,b,e,w,s,near,face){
  const L=e.length,low=3.707,rise=(b.h-low)/7
  for(const [x,r]of [[0,30.92],[38.16,L]]){
    const len=r-x,mid=x+len/2,n=Math.round(len/2.63)
    s.rect(0x302f2e,mid,1.9,0,len,3.8)
    for(let j=0;j<n;j++){
      const u=x+(j+.5)*len/n
      panel(s,8+(j%8),u,1.762,.034,len/n-.055,2.426,0x899aa0)
      if(near){
        s.rect(metal,u,2.439,.064,len/n,.091)
        s.rect(metal,u,1.76,.062,.054,2.4)
      }
    }
    for(let i=0;i<=n;i+=2)
      s.box(portal,x+i*len/n,1.828,.123,.375,3.64,.338)
    s.rect(0x666464,mid,.214,.082,len,.443)
  }
  s.box(portal,L/2,3.364,.164,L,.768,.394)
  s.rect(0x75736c,L/2,3.716,.373,L,.058)
  if(near){
    caption(s,13.16,3.354,.375,5.695,.686,'АРЕНДА   •   1 ЭТАЖ','#e1b53f','#232024')
    caption(s,43.4,3.354,.375,8.17,.679,'АКАДЕМИЯ    ПРОДАЖА КВАРТИР','#e3ded2','#56504c')
  }
  const towers=[15.112,37.18,59.248],module=4.276
  for(let k=0;k<7;k++){
    const y=low+rise*(k+.5)
    course(face,w,1,k<2?0xeedebe:limestone,L,y,0,rise)
    for(const mid of towers){
      for(let j=0;j<4;j++){
        const u=mid+(j-1.5)*module
        const seed=residenceSeed(b.id,3,Math.floor(u),k)
        panes(w,s,face,u,y,module-.467,k===6?rise-.613:rise-.164,.228,seed,near,4)
        if(near&&k===6)s.rect(0xc8b48e,u,y+1.328,.206,module-.291,.315)
      }
    }
    for(const u of [3.51,26.143,48.184,71.104]){
      panes(w,s,face,u,y,2.387,1.67,.045,residenceSeed(b.id,3,Math.round(u),k),near)
      if(!near||k<2||k%2&&u>60)continue
      s.box(0xddcfb4,u+1.633,y-.657,.289,.802,.626,.597)
      for(let j=0;j<4;j++)s.rect(0xa1977c,u+1.633,y-.854+.129*j,.596,.715,.04)
    }
  }
  for(const mid of towers){
    for(let j=-2;j<=2;j++)s.box(0xddc69f,mid+j*module,(b.h+low)*.5,.15,.371,b.h-low,.344)
    s.box(white,mid,b.h-.149,.181,17.716,.293,.51)
  }
  const roof=b.spans[0]
  const at=(i,y)=>[roof.p[2*i],y,roof.p[2*i+1]]
  s.batch.quad(0x9a9282,at(0,low),at(1,low),at(2,low),at(3,low))
  s.batch.quad(0x64615c,at(3,b.h),at(2,b.h),at(1,b.h),at(0,b.h))
  // The sign remains legible from across the carriageway.
  caption(s,34.54,3.382,.401,3.754,.69,'Пятёрочка','#494b4e','#f5f3ee')
  s.ring(0xe4ebe2,32.294,3.382,.416,.352,0,16)
  caption(s,32.294,3.382,.435,.594,.6,'5','#bc3029')
}

// An open sloping plane across the same limits as the walkable ramp.
function ramp(w,p){
  const x=-3.237,b=-1.327,{depth:d,start:a,height:h}=p
  const A=w.point(x,h,a),B=w.point(b,h,a),C=w.point(b,0,d),D=w.point(x,0,d)
  w.batch.quad(0xcfcbbd,A,B,C,D)
  for(const u of [x,b]){
    w.batch.quad(0x989187,w.point(u,0,a),w.point(u,h,a),w.point(u,0,d),w.point(u,0,a))
    for(const y of [.51,.947])w.bar(0x777977,[u,h+y,a],[u,y,d],.037)
    for(let j=0;j<=4;j++)w.cylinder(0x838787,u,h*(1-j/4),a+(d-a)*j/4,.034,.952,.034,6)
  }
  w.box(0xbab4ac,(x+b)*.5,h*.5,a*.5,b-x,h,a)
  for(let j=1;j<12;j++)w.box(0xa49e94,(x+b)*.5,h*(1-j/12),a+(d-a)*j/12,b-x,.012,.026)
}
export function academyEntry(g,d){
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  const y=d.stairs.height
  steps(w,0,d.stairs,false,0xcac1b2)
  ramp(w,d.academyRamp)
  doors(w,0,y,.054,2.538,2.274,0x424443,0xbfd2d6,2)
  for(const side of [-1,1]){
    panel(w,9,side*2.319,1.575,.035,1.894,2.302,0x95afb9)
  }
  for(const [u,v,r,top]of d.academyProps){
    if(top>2){
      w.box(0x676564,u,top/2,v,r*1.72,top,.334)
      continue
    }
    const a=0xb4844d
    w.cylinder(a,u,0,v,r,.544,r,12)
    w.cylinder(0x554437,u,.546,v,r*.87,.046,r*.87,12)
    for(let i=0;i<16;i++){
      const angle=Math.PI*i/8
      w.box(0x855937,u+r*Math.cos(angle),.265,v+r*Math.sin(angle),.014,.506,.017)
    }
    for(let k=0;k<4;k++)
      w.cylinder([0x395b32,0x59712d,0x566833,0x617b34][k],u,.575+.166*k,v,.314-.048*k,.411,.016,8)
  }
  w.rect(0xbec5ba,.89,1.64,.122,.386,.512)
  w.rect(0x9e4034,.89,1.8,.129,.333,.115)
}

export function academyWall(g,b,e,i,near,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=venueWall(g,b,near,e)
  if(i===3)return academyFront(g,b,b.arcadeEdge,w,venueWall(g,b,near,b.arcadeEdge),near,face)
  if(i>=4){
    s.rect(0x474846,e.length*.5,1.853,0,e.length,3.707)
    return
  }
  const rear=i===1,L=e.length,rise=(b.h-3.707)/7,n=rear?23:6
  const delta=L/n
  course(face,w,6,portal,L,1.854,0,3.708)
  for(let k=0;k<7;k++){
    const y=3.707+rise*(k+.5)
    course(face,w,1,k<2?0xf0dfc3:limestone,L,y,0,rise)
    for(let j=0;j<n;j++){
      const u=delta*(j+.5),tower=rear&&[1,10,12,21].includes(j)
      panes(w,s,face,u,y,tower?2.894:2.021,tower?2.847:1.596,.034,residenceSeed(b.id,i,j,k),near)
    }
  }
  for(let j=0;j<n;j++){
    const u=delta*(j+.5)
    if(!b.porches.some(p=>p.i===i&&Math.abs(p.u-u)<2.023))panel(s,9+j%6,u,1.719,.034,2.26,1.953,0x899aa0)
  }
  s.box(0xdac6a0,L*.5,b.h-.126,.039,L,.215,.238)
}

// The three neighbouring blocks have different structural grids. Keep
// their door locations in the world and follow the original wall axes.
function casement(s,w,face,j,k,u,y,width,h,d,near,m=3,c=white){
  const seed=residenceSeed(s.b.id,j,k,Math.floor(u))
  s.rect(0x554f4a,u,y,d,width+.166,h+.145)
  s.rect(c,u,y,d+.017,width,h)
  face(w,30+seed%10,0xa9bdcc,u,y,d+.039,width-.157,h-.174,.92,seed)
  if(near){
    for(let i=1;i<m;i++)s.rect(c,u+width*(i/m-.5),y,d+.057,.062,h)
    s.box(0xb1aba3,u,y-h*.5,d+.104,width+.214,.064,.243)
  }
}
function tradeFront(b,e,i,w,s,near,face){
  const L=e.length,ox=0x9b3733,clay=0xb84839
  if(b.levels===1){
    course(face,w,6,0xe5d8bb,L,1.8,0,3.6)
    s.rect(0x726760,L*.5,.252,.023,L,.507)
    for(let j=1;j<L/.641;j++)if(near)s.rect(0xb3a38b,j*.641,1.654,.027,.014,2.38)
    for(let j=1;j<5;j++)if(near)s.rect(0xb3a38b,L*.5,.63*j,.029,L,.017)
    const end=i===5?L-10.14:L
    s.box(0x254371,end/2,3.077,.129,end,.833,.329)
    if(i===5){
      s.box(0x818464,(L+end)*.5,3.077,.129,L-end,.833,.329)
      for(const u of [2.28,7.19,11.43,15.48,24.93,29.03,34.4,39.17,44.86,48.42])
        panel(s,12+Math.floor(u)%3,u,1.624,.058,3.018,1.96,0xa5aba1)
      if(near){
        caption(s,11.07,3.089,.321,12.363,.663,'ТЕХНИКА   ДЛЯ   ДОМА','#254371','#d0dae5')
        caption(s,20.06,3.103,.333,5.531,.78,'НЬЮ ТРЕЙД','#254371','#f0b660')
        caption(s,L-4.92,3.071,.339,6.615,.704,'ПРОСТАЯ ЕДА','#737d44','#f8f6df')
      }
    }
    return
  }
  const sill=3.6,rise=(b.h-sill)/4,n=Math.max(1,Math.round(L/3.09)),width=L/n
  for(let k=0;k<4;k++){
    const y=sill+rise*k
    course(face,w,6,0xf5ebd7,L,y+rise*.5,0,rise)
    s.rect(ox,L*.5,y+.17,.075,L,.351)
    s.rect(ox,L*.5,y+rise-.073,.075,L,.152)
    for(let j=0;j<n;j++){
      const u=(j+.5)*width
      casement(s,w,face,j,k,u,y+1.98,width-.294,1.979,.091,near,3)
      s.rect(ox,u,y+.582,.094,width-.127,.857)
      s.rect(white,u+.126,y+.601,.124,width-.634,.689)
      if(near){
        const x=u-width*.5+.147
        s.bar(clay,[x-.119,y+.13,.179],[x+.276,y+1.01,.176],.106)
        s.bar(ox,[x,y+1.035,.162],[x,y+rise-.022,.152],.064)
      }
    }
  }
  s.box(0x72332f,L*.5,b.h,.078,L,.173,.264)
}
function squareTiles(s,L,bottom,top){
  if(!s.detail)return
  for(let j=1;j<L/.492;j++)s.rect(0xb7ae9f,.492*j,(top+bottom)/2,.023,.011,top-bottom)
  for(let y=bottom+.492;y<top;y+=.492)s.rect(0xb4aa9c,L/2,y,.024,L,.014)
}
function dairyFront(b,e,i,w,s,near,face){
  const L=e.length,rise=(b.h-3.63)/4
  course(face,w,6,0xeee4d4,L,1.815,0,3.63)
  squareTiles(s,L,0,3.63)
  s.box(0x756960,L/2,.27,.045,L,.523,.122)
  for(const u of [3.68,10.43,13.07,15.69,18.43,24.09,26.67]){
    panel(s,8+Math.floor(u)%6,u,1.81,.049,2.426,2.118,0xa2b4b1)
    if(near)s.rect(white,u,2.421,.078,2.395,.064)
  }
  for(const [u,width]of [[3.985,7.721],[27.463,7.683]]){
    courseOnPier(w,face,u,3.63,b.h,width)
  }
  courseOnPier(w,face,L*.5,3.63,b.h,16.299)
  for(let k=0;k<4;k++){
    const bottom=3.63+rise*k,y=bottom+1.523
    for(const u of [6.481,L-6.481]){
      s.rect(0x6a6158,u,y,.064,5.416,rise)
      s.rect(0x403932,u,bottom+rise-.281,.09,5.41,.481)
      casement(s,w,face,i,k,u,y,4.27,1.511,.114,near,5)
      s.box(0xb5a798,u,bottom+.212,.477,5.525,.439,1.114)
      for(const side of [-1,1])s.box(0xdacdbb,u+side*2.774,y,.459,.262,rise,1.101)
      if(near){
        s.box(0x7d7772,u,bottom+1.179,1.007,5.331,.068,.084)
        for(let l=-6;l<=6;l++)s.rect(0x706967,u+l*.407,bottom+.813,1.001,.032,.733)
        if(k<3){
          s.box(k===1?0x576b59:0x86594d,u-1.651,bottom+.807,.701,.969,.72,.554)
          s.cylinder(0x51483e,u+1.504,bottom+.44,.796,.111,.319,.201,7)
          s.cylinder(0x677346,u+1.504,bottom+.746,.796,.292,.633,.067,7)
        }
      }
    }
    for(const u of [10.637,L-10.637,L*.5])
      casement(s,w,face,i,k,u,y,u===L*.5?4.612:1.757,1.569,.371,near,u===L*.5?5:2)
  }
  s.box(0xe4dbce,L/2,b.h,.448,L,.317,1.273)
  if(near){
    s.box(0x9f4b39,14.984,2.998,.714,4.861,.261,1.424)
    for(const [u,name,ink]of [[14.942,'АРЕНДА','#7c3433'],[26.188,'ЗООМИР','#52459b']])
      caption(s,u,3.468,.319,4.381,.615,name,'#dedace',ink)
  }
}
function courseOnPier(w,face,u,bottom,top,width){
  const n=Math.ceil(width/2.63),t=width/n
  for(let k=0;k<n;k++){
    const x=u-width*.5+t*(k+.5)
    face(w,6,0xe7d9c9,x,(top+bottom)*.5,.04,t,top-bottom)
  }
}
export function localShop59(g,d){
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  const bakery=d.id===907,dairy=d.id===7494,high=d.stairs?.height??0
  if(d.stairs)steps(w,0,d.stairs,false,0x957a6b)
  doors(w,0,high,.112,bakery||dairy?2.151:2.72,2.319,0x706e68,0xb0c3cd)
  if(!dairy&&!bakery)return
  const tone=bakery?0x633342:0x532c30
  w.box(tone,0,3.314,.135,bakery?8.363:5.379,.99,.344)
  caption(w,0,3.321,.322,bakery?7.141:4.683,.733,bakery?'Пекарня    Хлебница':'СЕРНУРСКИЙ СЫРЗАВОД',bakery?'#633342':'#532c30','#f9f0e2')
  w.rect(0xf6f2e8,.657,1.932,.206,.461,.573)
  w.rect(tone,.657,2.141,.212,.443,.109)
}

function clinicFront(b,e,i,w,s,near,face){
  const L=e.length,top=b.h-3.151,rise=top/4,long=L>29
  const n=long?15:3,step=L/n
  for(let k=0;k<4;k++){
    const y=rise*(k+.5)
    course(face,w,6,k===0?0x823737:0xd9d3c7,L,y,0,rise)
    for(let j=0;j<n;j++){
      const u=(j+.5)*step,stair=long&&(j===4||j===10)
      if(stair){
        s.box(0xb77972,u,y,.269,3.664,rise,.654)
        casement(s,w,face,j,k,u,y-.07,2.669,2.44,.621,near,4)
        continue
      }
      if(i===1&&j===7&&k===0)continue
      if(long&&j>=5&&j<10)s.rect(0xaaaeb2,u,y,.031,step,rise)
      casement(s,w,face,j,k,u,y+.111,2.084,1.779,.097,near)
    }
  }
  s.box(0xf0e3c9,L/2,top-.168,.237,L,.26,.748)
  s.rect(0x77353d,L/2,top+1.577,0,L,3.163)
  for(let j=0;j<n;j++){
    const u=(j+.5)*step
    if(near)for(let k=0;k<6;k++)s.rect(0x5b2532,j*step+k*step/6,top+1.574,.052,.025,3.15)
    if(j%2!==0)continue
    s.box(0x672c39,u,top+1.314,.191,1.876,1.883,.494)
    casement(s,w,face,j,5,u,top+1.314,1.357,1.515,.455,near,2)
  }
  if(i===1){
    s.box(0x6d6c6d,L/2,3.043,1.136,10.386,.295,2.361)
    s.box(0xb2b1ad,L/2,3.062,2.31,10.449,.324,.127)
  }
}

export function neighbour59(g,b,e,i,near,face){
  const t=b.academy59,trade=t==='trade'&&(b.levels===1||i===1)
  if(!trade&&!(t==='south'&&i===3)&&t!=='clinic')return false
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=venueWall(g,b,near,e)
  if(trade)tradeFront(b,e,i,w,s,near,face)
  else if(t==='south')dairyFront(b,e,i,w,s,near,face)
  else clinicFront(b,e,i,w,s,near,face)
  return true
}
