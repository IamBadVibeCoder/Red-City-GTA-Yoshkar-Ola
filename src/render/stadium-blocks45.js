import survey from '../geo/stadium-blocks45.json' with {type:'json'}
import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'
import {storefronts} from './retail.js'

const white=0xe7e2d4,brick=0xb55240,wine=0x85352e
const yellow=0xe3b564,cream=0xf6e6c6,iron=0x41574f
const boulevard={tint:yellow,stone:0x9c7563,glass:white,door:0x63433a,flatCap:iron,hood:iron,hoodStyle:'lip'}
const pobedy={tint:0xe0b496,stone:0x794133,glass:white,pipe:0xb18448,door:0x553832,hoodStyle:'slab',hood:0x8c8271}
const mansard={tint:white,stone:0x82675d,glass:white,mansard:0x994535,sections:3}
export const stadiumFronts={
  // South and west of the stadium, facing Mashinostroiteley.
  215:{tint:0xe5cc98,stone:wine,glass:cream,hip:0x775548,sections:4,door:0x664335,hoodStyle:'peak',hood:wine},
  225:{tint:0xdeb677,stone:0x783c36,glass:wine,sections:4,door:0x50342b,hood:0x714338,hoodStyle:'steel',pipe:0xc1963d},
  226:{tint:0xd9cdae,stone:0x88796b,glass:0xb8b8b2,sections:4,door:0x53463c,hood:0x968c78,hoodStyle:'slab',pipe:0xbd973f},
  227:{tint:0xd7daca,stone:0xa05344,glass:white,rim:0xcb857a,sections:4,door:0x513832,hood:wine,hoodStyle:'peak'},
  229:{tint:0xe7daae,stone:0x877b72,glass:0xc8c5bd,sections:4,door:0x503a2e,hood:0x81796a,hoodStyle:'slab'},
  3256:{tint:white,stone:0xa88b60,glass:0xd0a157,stripes:0xc6975b,hood:white,hoodStyle:'steel'},
  10537:{tint:0xb85d41,stone:0x713625,glass:white,ochre:yellow,ribbon:true},
  20101:{tint:0xe1b664,stone:0x584b3e,glass:0xc36949,ochre:brick,bands:true,ribbon:true},
  30188:{tint:0xe3b578,stone:0x5d4938,glass:0xd8d7ce,loggias:{4:[1,4],0:[1,4],1:[2]}},
  10496:{...boulevard},10497:{...boulevard},10498:{...boulevard},29802:{...boulevard},
  // Ryabinina and the side streets at each end of Pobedy.
  749:{tint:0xe0cfa5,stone:wine,glass:0xb4bfcd,sections:4},
  758:{tint:0xdcd2ba,stone:0x837970,glass:white,sections:4},
  797:{tint:0xbad4bc,stone:wine,glass:0x49816a,sections:4},
  771:{tint:0xd3c5a5,stone:0x8d7c65,glass:cream,sections:3},
  772:{tint:0xe7e3d1,stone:wine,glass:0xc4c5c6,ochre:0xcf954a,bands:true},
  794:{tint:0xe5d6b3,stone:0x95784f,glass:cream,sections:3},
  19282:{tint:0xd3a458,stone:0x907451,door:0x553931,hood:cream,hoodStyle:'arc'},
  885:{tint:white,stone:0x8a7863,glass:cream,panel:true,sections:6},
  292:{...pobedy,sections:4},293:{...pobedy,sections:4},
  1219:{tint:white,stone:0x995441,glass:white,sections:4,rim:0x994731},
  1249:{tint:0xdaceb6,stone:0x945844,glass:0xb66752,sections:3},
  3110:{tint:0xd58455,stone:wine,glass:cream,ochre:0xd09c5a,sections:3},
  3951:{tint:0xd68d4d,stone:0xcebba5,glass:brick,ochre:brick,bands:true},
  1268:{tint:0xb7694a,stone:0x85543e,hip:wine},
  3409:{tint:0xb95d3d,stone:0x694331,glass:white,ochre:yellow,bands:true},
  1228:{tint:0xd9b363,stone:0x87725f,glass:white,sections:5},
  795:{...mansard},5836:{...mansard},
  926:{tint:0xe1d6b6,stone:0x90756a,hip:0x8d463b},
  1197:{tint:white,stone:0x9a8d7e,glass:0xe1d9bf,flatCap:0x514b44,door:0x534434,hood:0x484a44,hoodStyle:'lip'}
}
for(const [id,address] of survey.profiles)if(stadiumFronts[id])stadiumFronts[id].address=address

const colour=0xbe6558
function gateway(g,e,s,detail){
  // The mapped passage is only 2.26 m wide. The loggia is wider than
  // the opening and joins the two facades above the existing lintel.
  const u=e.length+1.12
  s.box(yellow,u,8.4,.063,4.99,9.2,.184)
  s.arch(0xe5bf76,u,4.08,.191,4.739,9.63,1.71,14)
  s.box(0xd7ae68,u,13.039,.213,2.774,.273,.356)
  s.rect(0xf0d4a0,u,13.04,.399,2.637,.154)
  s.arch(cream,u,4.11,.204,3.994,8.58,1.729,14)
  s.arch(0x706158,u,4.14,.215,3.641,8.25,1.611,14)
  s.arch(0x56595b,u,4.16,.228,3.423,8.04,1.529,14)
  for(const y of [6.52,9.47,11.06]){
    s.rect(y>9?0xa9a08c:0x96836d,u,y,.25,3.55,.913)
    s.box(0xd0bda0,u,y+.49,.271,3.67,.092,.114)
  }
  for(const side of [-1,1])s.rect(0x7d6953,u+side*2.236,8.29,.21,.128,8.93)
  s.ring(iron,u,12.42,.206,2.41,2.187,18,0,Math.PI,.613)
  if(!detail)return
  for(let j=-2;j<=2;j++)s.rect(0xc0ad92,u+j*.65,7.99,.264,.05,6.47)
  for(let j=-9;j<=9;j++)s.rect(0x6d665d,u+j*.176,11.06,.273,.031,.853)
  s.box(0x8f7561,u,4.093,.308,4.691,.553,.226)
  g.sign('ФОРСАЖ-К',...s.point(u,4.11,.445),e.nx,e.nz,3.74,.499,'#946f58','#fff0e4')
}
function balcony(s,u,y,width,variant){
  const c=[0xc9bb9e,0x776a51,white][variant]
  s.box(0x877d6e,u,y-.852,.389,width,.163,.893)
  s.box(c,u,y-.357,.393,width-.022,.839,.836)
  s.rect(0x3e4b54,u,y+.683,.809,width-.141,1.226)
  for(const j of [-1.5,-.5,.5,1.5])s.rect(c,u+j*width*.316,y+.683,.822,.067,1.299)
  s.box(c,u,y+1.309,.411,width,.092,.851)
}
function parade(g,b,e,i,detail,face,round){
  const L=e.length,mid=L/2,s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const from=b.id===10498?1.42:0,to=L-(b.id===10497?1.49:0)
  const bays=round?1:Math.round((to-from)/3.18),step=(to-from)/bays
  const display=detail&&!round&&storefronts(g,b,e)
  const doors=b.doors.filter(d=>d.nx*e.nx+d.nz*e.nz>.97)
    .map(d=>(d.x-e.x)*e.nz-(d.z-e.z)*e.nx)
  s.rect(0xc99177,mid,1.91,0,L,3.82)
  s.rect(0x87674e,mid,.316,.012,L,.632)
  s.rect(yellow,mid,8.41,0,L,9.18)
  if(detail)for(let k=1;k<10;k++)s.rect(0xd9b9a2,mid,.316+k*.352,.023,L,.037)
  for(const [y,c,h] of [[3.79,cream,.17],[3.937,0xb29264,.11],[12.592,cream,.139],[12.844,iron,.284]])
    s.box(c,(from+to)/2,y,.074,to-from,h,.209)
  for(let j=0;j<bays;j++){
    const u=from+step*(j+.5)
    const width=round?.55*L:j%5===2?2.16:1.381
    if(!doors.some(a=>Math.abs(a-u)<1.186+width/2)&&!(display&&display(s,u,step,3.142))){
      s.rect(0xded0b7,u,1.745,.049,width+.196,2.236)
      face(w,22+j%6,0xe5ddd7,u,1.745,.064,width,2.037,.812)
      if(detail)s.box(cream,u,.673,.118,width+.173,.101,.267)
    }
    for(let k=0;k<3;k++){
      const y=4.884+k*2.934,light=residenceSeed(b.id,i,j,k+1)
      s.rect(0x845d41,u,y,.026,width+.117,1.78)
      face(w,20+light%10,0xebe9df,u,y,.04,width,1.625,.97,light)
      if(k<2){
        const cy=y+1.466
        if(round){
          s.rect(cream,u,cy,.048,L,1.21)
          s.rect(yellow,u,cy,.062,L-.141,.949)
        }else if(b.id!==29802){
          s.rect(colour,u,cy,.051,width+.075,1.213)
          s.rect(0xe5b974,u,cy,.066,width-.46,.747)
          s.rect(colour,u,cy,.081,width-.696,.486)
          if(detail)s.rect(0xe2c1a8,u,cy,.058,.031,1.213)
        }
      }
      if(detail&&!round&&j%6===1&&k>0)balcony(s,u,y,2.197,(j+k)%3)
    }
  }
  if(b.id===10497){
    gateway(g,e,s,detail)
    if(detail){
      s.box(0x993932,L-6.355,3.473,.151,9.937,1.033,.247)
      g.sign('ГОРОД ИНСТРУМЕНТА',...s.point(L-6.355,3.492,.293),e.nx,e.nz,7.815,.716,'#95352c','#fff0db')
    }
  }
}
function podium(g,b,e,i,detail,face){
  const L=e.length,u=L/2,s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const n=Math.max(2,Math.round(L/2.383)),pitch=L/n
  const display=detail&&storefronts(g,b,e)
  const doors=b.doors.filter(d=>d.nx*e.nx+d.nz*e.nz>.98).map(d=>(d.x-e.x)*e.nz-(d.z-e.z)*e.nx)
  s.rect(0xb3946f,u,1.8,0,L,3.6)
  s.rect(0x655e54,u,.157,.028,L,.314)
  s.box(0x584136,u,3.039,.078,L,1.04,.179)
  s.box(0x353330,u,3.564,.123,L,.072,.337)
  if(detail)for(let j=0;j<6;j++)s.rect(0x46382f,u,2.611+j*.163,.181,L,.018)
  for(let j=0;j<n;j++){
    const x=(j+.5)*pitch
    if(doors.some(a=>Math.abs(a-x)<pitch*.5+1.015)||display&&display(s,x,pitch,2.725))continue
    s.rect(0x393834,x,1.4,.061,pitch,2.211)
    face(w,29,0x8ea1ac,x,1.4,.079,pitch-.149,2.106,.812)
    if(detail)s.rect(0x292c2d,x,1.4,.098,.039,2.132)
  }
  if(detail&&!i)g.sign('ПИЦЦЕРИЯ',...s.point(u,3.057,.211),e.nx,e.nz,4.9,.569,'#564135','#fff0dc')
}
export function stadiumElevation(g,b,e,i,detail,face){
  if(b.id===30188&&b.levels===1)podium(g,b,e,i,detail,face)
  else if(b.id===10496&&(i===5||i<=4||i>=9)||b.id===10497&&i===3||b.id===10498&&i===6||b.id===29802&&i===1)
    parade(g,b,e,i,detail,face,e.length<2)
  else return false
  return true
}
