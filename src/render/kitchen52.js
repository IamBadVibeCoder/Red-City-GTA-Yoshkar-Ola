import {side,face,soffitLamp} from './academic-base.js'
import {caption,steps,venueWall,flank} from './venue-parts.js'
import {panel} from './retail-base.js'

const timber=0x392d29,wood=0x503932,ivory=0xebe0c2,roof=0xa23d30,
  iron=0x583931,paint=0x6da652,oak=0x622b26,silver=0xaea99c,sign='#2f2c2d'
const turns=[-1,1]

// The long street side has three cross-gables. Each slope intersects
// the main roof under the ridge, rather than extending through it.
function pitched(w,x,y,d,span,rise,depth,project=.192){
  const half=span*.5,h=y+rise,z=d+project,a=d-depth
  for(const s of turns){
    const u=x+s*half
    w.batch.quad(roof,w.point(x,h,a),w.point(x,h,z),w.point(u,y,z),w.point(u,y,a))
    w.bar(iron,[x,h,z],[u,y,z],.081,4)
    w.box(iron,u,y-.044,(z+a)/2,.088,.127,z-a)
    if(!w.detail)continue
    for(let i=0;i<depth+project-.07;i+=.427)
      w.bar(0x883727,[x,h+.01,z-i],[u,y+.01,z-i],.017,3)
  }
  w.bar(0x883427,[x,h+.018,a],[x,h+.018,z],.051)
}

function lattice(w,wide,u,half){
  const y=w.b.h,rise=wide?w.b.roofHeight:1.027,top=y+rise
  const p=w.point(u,top,0)
  w.batch.quad(ivory,w.point(u-half,y,0),w.point(u+half,y,0),p,p)
  w.rect(timber,u,y,.034,half*2,.115)
  for(const s of turns){
    w.bar(timber,[u,top,.061],[u+s*half,y,.061],.074,4)
    w.rect(timber,u+s*.414*half,y+.29*rise,.044,.077,.59*rise)
    if(wide)w.rect(timber,u+s*.69*half,y+.156*rise,.044,.089,.314*rise)
  }
  const a=wide?1.294:.738,h=wide?.791:.485,cy=y+.122+h/2
  w.rect(wood,u,cy,.052,a+.147,h+.106)
  panel(w,12,u,cy,.077,a,h,0xc0d1d6)
  w.rect(timber,u,cy,.088,.046,h)
  w.rect(timber,u,cy,.088,a,.039)
  for(const s of turns){
    const x=u+s*a*.731
    w.rect(paint,x,cy,.071,.365*a,h+.026)
    if(w.detail)for(let y=cy-h/2;y<cy+h/2;y+=.061)
      w.rect(0x547a44,x,y,.087,.33*a,.012)
  }
}

function frame(w,a,b,n){
  const pitch=(b-a)/n
  for(let i=0;i<n;i++){
    const x=a+pitch*(i+.5)
    panel(w,21+(i%2)*8,x,1.835,.044,pitch-.051,1.986,i%3===0?0xb7c1bd:0xd9d8d1)
    w.rect(timber,x,2.658,.06,pitch,.052)
    w.rect(timber,x+pitch*.31,1.835,.062,.047,1.983)
    w.box(timber,x-pitch*.5,1.721,.053,.111,3.389,.081)
    if(w.detail){
      const s=i<n/2?-1:1
      w.bar(wood,[x+s*(pitch*.5-.045),.23,.043],[x-s*(pitch*.5-.045),.8,.043],.049,4)
    }
  }
  w.box(timber,b,1.706,.053,.111,3.386,.081)
}

function porch(w,u,main){
  const a=main?1.746:1.138,y=main?2.871:2.776,front=main?1.319:.989
  const h=main?.801:.53,d=front+.197
  pitched(w,u,y,d,a*2+.448,h,d+.235)
  w.box(timber,u,y-.07,front,2*a+.113,.164,.148)
  for(const s of turns){
    const x=u+s*a
    if(main){
      w.box(timber,x,1.571,front,.142,2.708,.142)
      w.box(silver,x,.363,front,.222,.293,.221)
    }
    w.box(timber,x,y-.106,front*.51,.121,.189,front)
    if(w.detail){
      w.bar(wood,[x,y-.831,main?front:.063],[x,y-.173,main?front-.65:front],.075,4)
      w.box(iron,x,y-.521,.199,.14,.12,.222)
      w.cylinder(0xffe6b3,x,y-.577,.326,.065,.186,.098,6)
      w.cylinder(iron,x,y-.391,.326,.109,.089,.024,6)
    }
  }
  if(!main)return
  const p=w.point(u,y+h,d)
  w.batch.quad(timber,w.point(u-a-.163,y,d),w.point(u+a+.163,y,d),p,p)
  if(w.detail){
    soffitLamp(w,u,y-.149,.624,.858,.204)
    caption(w,u-.29,y+.174,d+.025,.972,.304,'ПРОСТАЯ',sign,'#fff8e9')
    caption(w,u+.536,y+.174,d+.025,.648,.304,'ЕДА',sign,'#9bda66')
    caption(w,u,y-.097,d+.026,1.675,.169,'КУЛИНАРМАРКЕТ',sign,'#fff8e9')
  }
}

function storefront(w,d){
  const m=!!d,u=m?d.kitchen52.u:w.len*.411,h=m?d.stairs.height:.122
  frame(w,.116,u-.697,m?2:3)
  frame(w,u+.697,w.len-.116,m?3:5)
  w.box(oak,u,h+1.178,.044,1.267,2.356,.103)
  panel(w,12,u,h+1.378,.103,1.042,1.711,0xbbc5c6)
  if(w.detail){
    w.box(silver,u-.386,h+1.079,.169,.04,.325,.075)
    if(m){
      caption(w,u,1.71,.122,.841,.151,'8:00 – 21:00','#372d2b','#fcf5e2')
      const a=u+1.431
      panel(w,29,a,1.813,.094,1.282,1.722,0xe8c993)
      caption(w,a,1.46,.104,1.287,.188,'ЖИТЬ ВКУСНО','#dabb4b','#422b22')
    }
  }
  if(m)steps(w,u,d.stairs,false,0xb6ac9c)
  else w.box(0x92887c,u,.048,.367,2,.099,.711)
  porch(w,u,m)
}

function market(g,b,detail){
  const h=b.h
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,b.p,i),L=w.len
    face(w,ivory,L/2,h/2,0,L,h,3)
    for(const y of [.132,.83,2.857,h-.039])w.rect(timber,L/2,y,.032,L,.107)
    for(const x of [.053,L-.053])w.box(timber,x,h/2,.017,.106,h,.092)
    if(i===1||i===3)lattice(w,true,L/2,L/2)
    if(i===0){
      const span=L/3
      for(let j=0;j<3;j++){
        const x=(j+.5)*span
        lattice(w,false,x,span/2)
        pitched(w,x,h-.035,.039,span+.28,1.094,2.921)
      }
    }
    if(i===3)pitched(w,L/2,h-.056,.036,L+.572,b.roofHeight+.121,13.661)
    if(i===0||i===3)storefront(w,i===3?b.doors.find(d=>d.kitchen52):null)
    else{
      for(let n=1;n<5;n++)w.rect(timber,L*n/5,h/2,.042,.093,h)
      if(!detail)continue
      const x=L*.693
      w.box(0xd0cdc1,x,2.486,.194,.884,.617,.342)
      w.ring(0x777673,x+.093,2.486,.38,.246,.001)
      for(let j=0;j<9;j++)w.rect(0x9a9992,x+.093,2.289+.049*j,.391,.491,.014)
    }
  }
}

// No legible name or confirmed indoor tenant for the neighbouring pavilion.
function kiosk(g,b,detail){
  const h=b.h,r=h+b.roofHeight,green=0x2a8676,top=side(g,b,detail,b.p,3)
  const ridge=[top.point(top.len/2,r,-2.671),top.point(top.len/2,r,-6.656)]
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,b.p,i),L=w.len,a=w.point(-.155,h,.154),v=w.point(L+.155,h,.154)
    const p=ridge[i===0||i===1?1:0],q=ridge[i===1||i===2?1:0]
    w.batch.quad(roof,a,v,p,q)
    w.bar(iron,v,p,.04)
    w.box(iron,L/2,h-.04,.088,L+.242,.114,.208)
    face(w,0xc4b49e,L/2,h/2,0,L,h,3)
    if(i!==0&&i!==3)continue
    const n=i===0?7:4
    for(let j=0;j<n;j++){
      const width=(L-.133)/n,x=.065+width*(j+.5)
      panel(w,8+j%6,x,1.559,.047,width-.067,1.682,0xaab8b3)
      w.rect(green,x-width/2,1.66,.073,.069,2.492)
    }
    w.box(0xc3baba,L/2,.707,.123,L,.083,.231)
    w.batch.quad(green,w.point(0,2.241,.697),w.point(L,2.241,.697),w.point(L,2.804,.035),w.point(0,2.804,.035))
    w.rect(green,L/2,2.168,.695,L,.163)
  }
  top.bar(0x833327,[top.len/2,r,-2.671],[top.len/2,r,-6.656],.066)
}

export function kitchenBuilding52(g,b,detail){
  if(b.kitchen52)market(g,b,detail)
  else kiosk(g,b,detail)
}

export function sushiEntrance(g,d,detail){
  const w=venueWall(g,d.b,detail,{...d,angle:Math.atan2(-d.nx,d.nz)})
  const scarlet=0x932a24,vinyl=0xf2e5ca
  steps(w,0,d.stairs,false,0xb7af9b)
  w.box(iron,0,1.426,.037,1.377,2.361,.115)
  panel(w,12,0,1.69,.122,1.154,1.681,0xacb9bc)
  w.box(timber,0,.549,.122,1.282,.487,.096)
  w.box(iron,1.591,1.532,1.821,.125,2.524,.139)
  w.box(vinyl,-1.591,1.57,.913,.164,2.474,1.76)
  w.box(scarlet,-1.591,.363,.914,.173,.612,1.808)
  for(const y of [.634,.855,1.166])w.box(timber,1.591,y,.946,.083,.086,1.753)
  w.box(timber,1.591,.716,.144,.082,.941,.082)
  w.box(vinyl,0,2.771,1.121,3.622,.121,2.281)
  const a=w.point(-1.822,3.051,.012),b=w.point(1.822,3.051,.012)
  const p=w.point(1.822,2.831,2.263),q=w.point(-1.822,2.831,2.263)
  w.batch.quad(scarlet,a,b,p,q)
  w.box(scarlet,0,2.832,2.233,3.678,.12,.099)
  for(const s of turns)w.bar(scarlet,[s*1.781,3.059,.024],[s*1.781,2.823,2.237],.053)
  if(!detail)return
  const side=flank(w,-1.677,.942,Math.PI/2)
  side.rect(scarlet,0,1.582,.011,1.507,1.383)
  caption(side,0,2.476,.023,1.698,.347,'СУШИ-МУШИ','#f8efd9','#a0362a')
  caption(side,0,1.91,.039,1.465,.352,'СУШИ-БАР','#a02d2d','#faecd8')
  caption(side,0,1.347,.045,1.452,.309,'РОЛЛЫ','#f2e7d4','#a12c23')
  for(let i=0;i<6;i++)side.ring(0xffdead,-.544+i*.216,1.621,.058,.075,.042,9)
  w.box(silver,.45,1.382,.175,.039,.461,.059)
  w.box(oak,0,2.513,.121,1.617,.336,.192)
  caption(w,0,2.518,.226,1.522,.291,'СУШИ-МУШИ','#962b25','#f7edd1')
  caption(w,0,1.69,.147,.761,.164,'11:00 – 23:00','#3f3026','#f7edd1')
  for(let i=0;i<11;i++){
    side.rect(0x9e2d2b,-.793+i*.151,.414,.021,.01,.491)
    const x=-1.674+i*.331
    w.bar(0x77342f,[x,3.063,.024],[x,2.845,2.271],.019,4)
  }
  for(const s of turns)soffitLamp(w,s*.875,2.682,.806,.534,.223)
}
