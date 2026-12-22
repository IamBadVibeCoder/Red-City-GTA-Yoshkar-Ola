import {Wall} from './masonry.js'
import {plane,panel} from './retail-base.js'
import {tileUV} from './district-textures.js'
import {entryWalk} from './entry-walk45.js'

const ivory=0xefe9dc,chrome=0x898c8b,iron=0x343338,brown=0x4c3730,slate=0x5c514c
const yellow=0xf6d694,clay=0xcc6441,soot=0x57392f,blue=0x1c5487,ruby=0xaa2021
const sides=[-1,1]
function brick(w,x,y,d,width,h,color){
  if(!w.detail)return w.rect(color,x,y,d,width,h)
  const n=Math.max(1,Math.round(width/3.35)),m=Math.max(1,Math.round(h/3.22)),step=width/n,rise=h/m
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const a=x-width*.5+i*step,b=y-h*.5+j*rise
    w.g.use('district').quad(color,w.point(a,b,d),w.point(a+step,b,d),w.point(a+step,b+rise,d),
      w.point(a,b+rise,d),tileUV(0),.934)
  }
}
function board(w,x,y,d,width,h,text,bg,ink='#fff9e9',far=false){
  if(!w.detail&&!far)return
  const p=w.point(x,y,d)
  w.g.sign(text,...p,-w.sin,w.cos,width,h,bg,ink)
}
function bay(w,x,y,z,width,h,dark=false,split=2){
  const c=dark?brown:ivory
  w.box(c,x,y,z,width+.138,h+.159,.117)
  panel(w,8+Math.abs(Math.round(x*4.37+y))%8,x,y,z+.064,width,h,dark?0xb3ada3:0xe9e6d9)
  if(!w.detail)return
  for(let i=1;i<split;i++)w.rect(c,x+width*(i/split-.5),y,z+.077,.067,h)
  if(h>2)for(const dy of [-.224,.204,.397])w.rect(c,x,y+h*dy,z+.078,width,.046)
  else if(split>2)w.rect(c,x,y+h*.223,z+.078,width,.046)
  w.box(dark?0x81624c:0xb8ac96,x,y-h*.5-.061,z+.033,width+.241,.054,.217)
}
function doors(w,x,y,d,dark=false,n=2){
  const c=dark?0x593426:ivory
  w.box(iron,x,y+1.123,d,n*.91+.16,2.273,.106)
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)*.5)*.91
    w.box(c,u,y+1.076,d+.084,.886,2.166,.077)
    if(!dark){
      panel(w,9+j,u,y+1.506,d+.131,.772,1.108,0xb7bdbe)
      w.rect(0xbdb7ae,u,y+.369,d+.134,.705,.566)
    }else w.rect(0x413029,u,y+1.076,d+.132,.793,1.994)
    if(n===4&&(j===0||j===3))continue
    const a=u+(u<=x?.335:-.335)
    w.box(chrome,a,y+1.138,d+.196,.048,.347,.082)
    if(w.detail){
      w.rect(0xc9ae7c,u,y+1.646,d+.137,.273,.116)
      w.box(0x96836a,u,y+.036,d+.16,.892,.053,.141)
    }
  }
}
function handrail(w,x,top,start,depth,c){
  const low=start===depth?top:.077
  const run=depth-start,n=Math.max(1,Math.ceil(run/1.53))
  for(let i=0;i<=n;i++)w.box(c,x,top+(low-top)*i/n+.452,start+run*i/n,.041,.904,.041)
  if(start>.115)w.box(c,x,top+.451,.089,.041,.91,.041)
  for(const a of [.506,.901]){
    if(start>.115)w.bar(c,[x,top+a,.07],[x,top+a,start],.032)
    w.bar(c,[x,top+a,start],[x,low+a,depth],.032)
  }
}
function stairs(w,d,c){
  const {start,depth,count,half,height:h}=d.stairs,step=(depth-start)/count
  w.box(0x978c83,0,h*.5,start*.5,half*2,h,start)
  w.box(c,0,h-.038,start*.5,half*2,.076,start)
  for(let i=0;i<count;i++){
    const a=depth-(i+.5)*step,y=h*(i+1)/count
    w.box(0x847970,0,y*.5,a,half*2,y,step+.003)
    w.box(c,0,y-.024,a+.013,half*2+.029,.048,step+.036)
  }
  const rail=c===0xae8b82?chrome:iron
  if(!w.detail)return
  for(const sign of sides){
    const x=sign*half
    if(sign===-1&&d.slope57){
      w.box(rail,x,h+.452,start,.04,.904,.04)
      w.box(rail,x,.52,depth,.04,.904,.04)
      for(const a of [.506,.901])w.bar(rail,[x,h+a,start],[x,.077+a,depth],.032)
    }else handrail(w,x,h,start,depth,rail)
  }
  const s=d.slope57
  if(!s)return
  if(d.corner57){
    w.box(c,-half-.83,h*.5,start*.5,1.66,h,start)
    w.box(rail,-half-1.66,h+.45,start,.04,.9,.04)
    for(const a of [.506,.901]){
      w.bar(rail,[-half-1.66,h+a,start],[-half,h+a,start],.032)
      w.bar(rail,[-half-1.66,h+a,start],[-half-1.66,h+a,0],.032)
    }
  }
  const q=new Wall(w.batch,s.x,s.z,Math.atan2(-s.nx,s.nz)),l=s.depth,r=s.half
  q.batch.quad(c,q.point(-r,.006,l),q.point(r,.006,l),q.point(r,h,0),q.point(-r,h,0))
  for(const sign of sides){
    const u=sign*r
    q.batch.quad(0x8c827a,q.point(u,0,l),q.point(u,.006,l),q.point(u,h,0),q.point(u,0,0))
    handrail(q,u,h,0,l,rail)
  }
}
function archRoof(w,x,y,rise,r,depth){
  for(let i=0;i<8;i++){
    const at=(a,z)=>[x+Math.cos(a*Math.PI/8)*r,y+Math.sin(a*Math.PI/8)*rise,z]
    const a=at(i,depth),b=at(i+1,depth)
    w.batch.quad(0x81684a,w.point(...a),w.point(...b),w.point(...at(i+1,.05)),w.point(...at(i,.05)))
    w.bar(iron,a,b,.034)
  }
  for(const sign of sides){
    const u=x+sign*r
    w.bar(iron,[u,y,.06],[u,y,depth],.048)
    w.bar(iron,[u,y-.658,.06],[u,y,depth-.08],.034)
  }
}
function yola(w,x){
  w.rect(ivory,x,1.683,.288,1.697,2.775)
  for(let i=0;i<5;i++){
    w.rect(i%2?0xa3302a:0xebd2a4,x+.469*Math.cos(i),.876+.203*i,.314,.347,.283)
    w.rect(i%2?0x629458:0xb74a34,x-.409*Math.cos(i+.3),.907+.237*i,.319,.406,.239)
  }
  board(w,x,2.445,.334,1.644,.442,'Йола','#fffcf0','#c32533')
  board(w,x,2.062,.334,1.644,.266,'Маркет','#fffcf0','#598343')
}
function medFront(w){
  const x=15.12-w.width*.5
  const t=0xe6d9ce,p=0xbaa999
  w.box(t,x,3.257,.064,14.015,6.51,.342)
  w.box(0x8c7972,x,6.543,.026,14.144,.091,.47)
  // Ceramic panels end at the pitched frontispiece. The wall behind
  // the lettering is the same yellow brick as the sides of the entrance.
  const a=w.point(x-4.34,6.488,.237),b=w.point(x+4.34,6.488,.237),top=w.point(x,7.939,.237)
  w.batch.quad(t,a,b,top,top)
  w.batch.quad(0xaea097,w.point(x-4.34,6.488,-.121),w.point(x+4.34,6.488,-.121),w.point(x,7.939,-.121),w.point(x,7.939,-.121))
  for(const dir of sides)w.bar(0xa19792,[x+dir*4.34,6.515,.06],[x,7.998,.06],.185,6)
  brick(w,x,2.754,.249,10.588,5.138,yellow)
  w.rect(slate,x,.295,.286,14.056,.59)
  for(const sign of sides){
    const u=x+sign*4.49
    bay(w,u,2.641,.321,1.182,2.737,false,2)
    if(w.detail)yola(w,x+sign*6.15)
    for(let i=0;i<10;i++)w.rect(p,x+sign*6.158,.687+i*.614,.241,1.657,.018)
    board(w,x+sign*5.494,4.658,.351,3.423,.49,sign<0?'Торговый центр':'Сатулымо рӱдер','#eee3d7','#9f2429',true)
  }
  const drug=25.22-w.width*.5
  for(const u of [drug-.051,drug+2.55]){
    bay(w,u,4.124,.068,1.28,1.917)
    if(u>drug)bay(w,u,1.879,.068,1.28,1.77)
  }
  for(const u of [-12.87,-10.51])bay(w,u,2.929,.065,1.49,3.542)
  board(w,x+6.151,2.119,.374,1.661,.532,'Пряжа','#764385','#fff8f1')
  board(w,x+6.151,1.756,.378,1.661,.237,'Фурнитура','#f2d5e0','#73325a')
  w.box(0xb4acad,x,4.263,1.511,8.209,.181,2.939)
  w.box(0xeae3da,x,4.73,2.931,8.503,.904,.214)
  board(w,x,4.724,3.059,7.719,.867,'М Е Д В Е Д Е В О','#eae6e3','#ad2135',true)
  doors(w,x,.56,.387,false,4)
  if(!w.detail)return
  for(let j=0;j<20;j++)w.rect(p,x+(j-9.5)*.694,5.954,.239,.014,1.071)
  for(const u of [5.381,6.047])w.rect(p,x,u,.24,13.879,.019)
  for(const sign of sides){
    const u=x+sign*3.308
    w.cylinder(0xdac989,u,.56,2.38,.133,3.826,.139,12)
    w.cylinder(0xbfb89b,u,.56,2.38,.177,.193,.18,12)
    w.cylinder(0xece4c9,u,4.103,2.38,.181,.201,.18,12)
  }
  board(w,x,3.433,.338,3.596,1.011,'Йола-маркет','#fcf7ed','#bb293c')
  const plates=[['ФотоMania','#ce2826'],['Непоседа','#a72865'],['Экономка','#11456f'],['Уют','#31713e'],['Подарки','#ee7334'],['Ассорти','#812c68']]
  for(let i=0;i<6;i++)board(w,x+(i%2?-1:1)*2.424,3.739-.464*(i>>1),.341,1.118,.407,...plates[i])
  w.box(blue,x+2.5,1.567,.481,.906,2.007,.708)
  board(w,x+2.5,2.391,.86,.784,.219,'Банк','#195690')
  w.rect(iron,x+2.5,1.847,.863,.659,.58)
  w.rect(0x8bc4e3,x+2.5,1.841,.873,.512,.438)
  w.box(0x144e93,x+2.5,1.471,.884,.803,.184,.302)
  w.box(chrome,x+2.5,1.158,.865,.574,.111,.157)
  w.rect(iron,x+2.5,1.158,.957,.482,.065)
}
function med(g,b,detail){
  for(let i=0;i<4;i++){
    const w=plane(g,b,i,detail),L=w.width
    brick(w,0,b.h*.5,0,L,b.h,0xc96b50)
    w.rect(slate,0,.267,.029,L,.534)
    w.box(0x958779,0,b.h-.092,.007,L+.07,.175,.273)
    for(const dir of sides)w.rect(0xc7b5a7,dir*(L*.5-.275),b.h*.5,.035,.55,b.h)
    if(i===2)medFront(w)
    else if(i!==3){
      for(const side of sides)for(let j=0;j<3;j++)bay(w,side*(3.448+j*3.588),3.051,.083,1.427,2.713)
    }else if(detail){
      w.bar(0xd2a13b,[-L/2,2.637,.133],[L/2,2.637,.133],.055)
      for(let j=0;j<6;j++)w.box(slate,(j-2.5)*4.689,2.58,.121,.071,.104,.292)
    }
  }
  g.use('plain').horizontal(0x827a73,b,b.h)
}
function drugstore(w){
  doors(w,0,.56,.122,false,1)
  w.rect(0xb7443c,0,.96,.272,.791,.686)
  archRoof(w,0,2.892,.288,1.065,1.589)
  w.box(ruby,2.672,2.861,.204,5.021,.76,.158)
  board(w,1.831,2.861,.301,3.098,.691,'АПТЕКА','#ae2530','#fffaf0',true)
  board(w,4.347,2.861,.302,1.713,.423,'Максавит','#b52128','#fffdf7',true)
  for(const a of [-1,1])w.bar(ruby,[5.02,3.884,.054],[5.02,3.884,.708],.061)
  w.box(ruby,5.022,3.881,.717,.816,.281,.432)
  w.box(ruby,5.022,3.881,.717,.291,.821,.432)
}
function dormer(w,x){
  w.box(soot,x,8.205,-1.286,1.462,1.714,2.117)
  w.box(yellow,x,8.197,-.179,1.413,1.689,.161)
  bay(w,x,8.232,-.093,.932,1.165,true)
  w.box(0x95836b,x,9.108,-1.087,1.631,.114,2.346)
  w.box(slate,x,9.224,-1.087,1.748,.127,2.471)
}
function court(w,i){
  const W=w.width,H=7.186
  brick(w,0,H*.5,0,W,H,yellow)
  w.rect(0x8c7669,0,.397,.036,W,.795)
  if(i===3){
    const c=10.3-W*.5
    brick(w,c,2.275,.017,14.119,3.126,clay)
    for(const dir of sides)for(const off of [2.847,5.578]){
      bay(w,c+dir*off,2.313,.098,1.703,1.548,true)
      if(w.detail)w.box(0x9b442c,c+dir*(off-1.228),2.174,.093,.141,2.973,.141)
    }
    for(const [j,x] of [5.927,8.124,10.36,13.264,16.18,20.645].entries()){
      const u=x-W*.5
      bay(w,u,5.432,.097,j===2?2.16:1.757,1.578,true,j===2?3:2)
      if(j===5)brick(w,u,2.362,.024,2.106,3.214,clay)
    }
    if(w.detail){
      const sites=[[-3.688,2.781,'Ремонт обуви','#f7eee2','#683c26'],
        [3.564,2.481,'Оксана','#eac3c2','#543237'],[6.22,2.572,'Пряжа','#f6efdb','#5a463e'],[8.611,2.025,'Учебный центр','#efede1','#774427']]
      for(const [u,l,t,bg,fg] of sites){
        w.box(0xb9a894,c+u,3.966,.238,l+.057,.941,.266)
        board(w,c+u,3.966,.389,l,.827,t,bg,fg)
      }
      for(const u of [-.26,2.65]){
        w.box(0x877466,u,5.903,.197,.778,.542,.328)
        w.box(0xe4ddca,u,5.955,.291,.762,.536,.398)
        w.ring(chrome,u-.123,5.944,.507,.212,.021,9)
        w.ring(0xc8beac,u-.123,5.944,.516,.153,.117,9)
      }
      board(w,10.744,3.844,.225,2.107,.74,'EngLand','#bc3f32')
    }
  }else if(i===2){
    brick(w,-3.29,5.507,.013,6.127,2.58,clay)
    brick(w,4.729,4.911,.013,3.927,3.945,clay)
    for(let i=0;i<3;i++){
      bay(w,.404+i*1.272,2.31,.084,.646,1.574,true,1)
      if(i<2)bay(w,.404+i*1.272,5.409,.084,.646,1.574,true,1)
    }
    board(w,-4.126,4.623,.119,3.256,.413,'Коммунистическая, 15','#184575')
  }else{
    const n=i?7:4
    brick(w,W*.5-2.133,2.244,.018,3.666,2.708,clay)
    for(let j=0;j<n;j++){
      const u=(j-(n-1)*.5)*W/n
      bay(w,u,5.439,.083,1.798,1.616,true)
      if(j%3!==0)bay(w,u,2.294,.096,1.694,1.53,true)
      if(w.detail&&j%2){
        w.rect(iron,u,.523,.104,1.364,.44)
        w.box(0x887968,u,.323,.224,1.466,.076,.443)
        for(let l=-3;l<=3;l++)w.rect(0x706967,u+l*.179,.52,.123,.025,.423)
      }
    }
  }
  w.box(0xb48f65,0,6.914,.033,W+.076,.237,.185)
  w.box(soot,0,7.166,.041,W+.261,.206,.384)
  if(w.detail){
    const n=Math.floor(W/.296)
    for(let k=0;k<n;k++)w.rect(0x977152,(k-(n-1)*.5)*W/n,6.908,.139,.168,.132)
    if(i===3)for(const x of [-7.244,-.16,11.866])w.cylinder(0x845447,x,.038,.254,.067,7.038)
  }
  // The roof is clipped to the original footprint below its short eaves.
  const l=W/2+.116,z=.154,back=-2.478,cut=l-2.638
  w.batch.quad(soot,w.point(-l,7.256,z),w.point(l,7.256,z),w.point(cut,9.943,back),w.point(-cut,9.943,back))
  if(i===3||i===1){
    const n=i===3?6:7
    for(let j=0;j<n;j++)dormer(w,i===3?-5.629+j*2.997:-9.91+j*3.295)
  }
}
function tower(w){
  const u=2.38-w.width*.5
  w.box(yellow,u,6.347,-1.942,4.358,6.736,4.807)
  for(const s of sides){
    w.box(0xe2ba77,u+s*1.845,4.793,.381,.676,9.586,.818)
    brick(w,u+s*1.845,4.793,.801,.676,9.586,yellow)
  }
  brick(w,u,6.214,.47,3.016,6.108,clay)
  bay(w,u,5.384,.526,2.519,1.672,true,3)
  w.box(0xa0372c,u,7.815,.551,2.958,1.773,.186)
  board(w,u,7.935,.658,2.794,.759,'Новый','#bd3929','#f4e3b2',true)
  board(w,u,7.304,.658,2.321,.28,'Торговый центр','#bf392a')
  w.box(0xbc935d,u,9.399,-1.963,4.676,.398,5.914)
  w.box(soot,u,9.682,-1.963,4.987,.163,6.089)
  if(w.detail)for(let k=-8;k<=8;k++)w.rect(0x976c41,u+k*.256,9.418,1.014,.146,.271)
  const p=w.point(u,12.363,-1.963)
  for(let i=0;i<4;i++){
    const q=n=>w.point(u+(n===0||n===3?-2.546:2.546),9.758,n===0||n===1?1.103:-5.029)
    w.batch.quad(i%2?0x713326:0x814333,q(i),q((i+1)%4),p,p)
  }
}
function novo(g,b,detail){
  for(let i=0;i<4;i++)court(plane(g,b,i,detail),i)
  const w=plane(g,b,3,detail),z=-2.469,L=w.width/2-2.438
  w.box(soot,0,9.88,z-4.478,2*L,.121,9.047)
  tower(w)
  const wrap=plane(g,b,2,detail),x=wrap.width*.5-1.941
  brick(wrap,x,6.232,.101,4.025,6.035,clay)
  bay(wrap,x,5.427,.16,2.312,1.741,true,3)
  for(const u of [x-2.06,x+2.113])wrap.box(yellow,u,6.272,.071,.519,6.231,.372)
}
function facadeDoor(g,d,detail){
  const w=new Wall(g.use('plain'),d.x,d.z,Math.atan2(-d.nx,d.nz))
  Object.assign(w,{g,detail,retail:g.use('retail')})
  const key=d.medCentres57.key
  stairs(w,d,key==='med'?0xae8b82:0xbfb5a6)
  if(key==='drug')drugstore(w)
  else if(key==='parcel'){
    doors(w,0,.78,.093,true,1)
    archRoof(w,0,3.057,.403,1.469,1.631)
    w.box(blue,0,3.968,.153,4.366,1.071,.267)
    board(w,0,3.968,.308,4.247,1,'Ozon','#2359ac','#fdf8ed',true)
    board(w,-.75,2.127,.211,.452,.292,'Ozon','#cc1d68')
    for(const s of sides)w.rect(0xe72671,s*1.89,3.965,.324,.236,.984)
  }else if(key==='novo'){
    doors(w,0,.78,.094,true)
    board(w,0,3.622,.841,3.483,.849,'Забава','#357742','#f7c851',true)
    board(w,-1.847,2.361,.833,.635,.37,'15','#23528a')
  }
}
export function medvedevExterior(g,b,detail){
  if(b.id===10494)novo(g,b,detail)
  else med(g,b,detail)
  for(const d of b.doors)if(d.medCentres57){
    facadeDoor(g,d,detail)
    if(detail)entryWalk(g,d,b,false)
  }
}
