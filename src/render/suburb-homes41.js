import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'

// Address guards let us reproduce an observed elevation even if the
// entrance count is disputed or the available view shows only one side.
const buff=0xd6c9b0,porcelain=0xdedbcf,soot=0x6a6661,iron=0x8c867c
const lesnaya={tint:0xd9d3c4,stone:0x81796a,gable:true,roof:0x797367,stacks:true}
const mosolova={tint:0xe5ded0,stone:0x7d6856,hip:0x756355,stacks:true}
const gardens={tint:0xdfdbcc,stone:0x8b7c6f,hip:0x867869,stacks:true}
const yellow={tint:0xdfb472,stone:0x744332,lower:0xab5840,glass:0xcb7650,ochre:0xf0cd88,
  hood:0x487452,door:0x535550,base:true,firstApron:0xb15b43}
const modern={...yellow,ribbon:true}
const fronts={
  // Руэм, Шумелёва.
  7397:{address:'улица Шумелёва, 23',sections:6,tint:0xdbcdb1,stone:0x793d32,glass:0xa12832,base:true,roofRail:true},
  7403:{address:'улица Шумелёва, 13',sections:4,tint:0xdcd9c8,stone:0x9d8c6b,glass:0xddd4bb,endBay:3,endColors:[0xe2d7a2,0xdedbca,0x806950,0x6e6255]},
  7407:{address:'улица Шумелёва, 11',tint:0xd5ccba,stone:0x877465,glass:0x488491,pipe:0xb79a54},
  7409:{address:'улица Шумелёва, 20',sections:6,tint:buff,stone:0x867060,glass:porcelain},
  7411:{address:'улица Шумелёва, 12',sections:4,tint:0xe0dccf,stone:0x5ca7a4,glass:porcelain,endBay:3,endColors:[0xd8d6ca,0x485f99,0xe4d9af,0xe2dbb9]},
  8937:{address:'улица Шумелёва, 25',sections:6,tint:0xdcd6c6,stone:0x874737,glass:porcelain,capGrid:1},
  8942:{address:'улица Шумелёва, 22',sections:4,tint:0xcec4ae,stone:0x635548,glass:0xc2bbb1,panel:true,door:0x3e5a56,pipe:0x957649},
  8944:{address:'улица Шумелёва, 27',sections:6,tint:buff,stone:0x836555,glass:0xdbdcd2,base:true,roofRail:true},
  8945:{address:'улица Шумелёва, 26',sections:6,tint:0xd2c7af,stone:0x78483d,glass:0xbcae9b,pipe:0x8a7758},
  10456:{address:'улица Шумелёва, 28',...yellow,glass:0xd49d52,loggias:{1:[1,2,4,5,10,11,13,14],3:[1,2,6,7,10,11,14,15]},bays:[1,2,5,11,14],belt:true},
  13267:{address:'улица Шумелёва, 32',...yellow,glass:0xbf674b,base:true,loggias:{0:[1,2,3,4,6,7,9,10,13,14,16,17,18,19],2:[1,2,5,6,10,11,13,14,17,18]},bays:[0,7,10,14],belt:true},
  13268:{address:'улица Шумелёва, 29',...modern,base:false,lower:0x6d6152,glass:0xbf6650},
  13265:{address:'улица Шумелёва, 30',...yellow,tint:0xd9a85d,lower:0x9c5e46,glass:0xe1b75c,hood:0x833e2e,pipe:0xb69256},
  13266:{address:'улица Шумелёва, 31',...yellow,tint:0xe1af68,glass:0xd5a058,stripes:0xb7623b,wide:true,endWindow:3},
  30824:{address:'улица Победы, 4',tint:0xc88161,stone:0x896047,glass:0xdaac72,lower:0xe4cc85,ochre:0xd8b37c,
    rim:0x755545,streetWindows:1,loggias:{0:[1,2,7,8],2:[1,2,7,8]}},
  // Мосолова, Лесная.
  30038:{address:'Зелёная улица, 1А',tint:0xc27349,stone:0x634737,hip:0x4e5053},
  21043:{address:'Лесная улица, 14',...yellow,tint:0xdc9d62,glass:0xd6a164,lower:0xa95642,belt:true},
  23205:{address:'Лесная улица, 16',...yellow,tint:0xdaa25e,glass:0xd6ac60,bays:[0,2,8,14,18],belt:true,
    loggias:{0:[1,2,7,8,13,14,17,18],2:[1,2,6,7,11,12,16,17]}},
  23206:{address:'Лесная улица, 17',...yellow,glass:0xd9a450,tint:0xe0b05f,stripes:0xb45f3e},
  23208:{address:'Лесная улица, 18',tint:0xc96545,stone:0x593e32,glass:0xce7750,ochre:0xe3aa64,rim:0x925044,hood:0x655a53},
  29981:{address:'Лесная улица, 20',...yellow,tint:0xd7a859,glass:0xbd6947,rim:0x962d26,lower:0xb75937,hood:0x724537},
  8943:{door:0x373f4a,hood:0x899190},
  7399:{address:'Лесная улица, 10',...lesnaya},7406:{address:'Лесная улица, 8',...lesnaya},7410:{address:'Лесная улица, 9',...lesnaya},7400:{address:'улица Мосолова, 6',...mosolova},
  7401:{address:'улица Мосолова, 7',...mosolova,stone:0xb69276,hip:0x794e38},
  16931:{address:'Лесная улица, 11',...modern,glass:0xba694c,door:0x5f5855},
  16932:{address:'Лесная улица, 15',...modern,glass:0xb38554,stripes:0xc79150},
  16933:{address:'Лесная улица, 13',...modern,glass:0xd99863,rim:0x795b41},
  // Знаменский, Черепанова.
  1276:{address:'улица Черепанова, 10',tint:0xd2c6af,stone:0x624130,glass:0xcecabb,base:true},
  1280:{address:'улица Черепанова, 2',tint:0xd5d3c9,stone:0x8b4639,glass:porcelain},
  1285:{address:'улица Черепанова, 36',...yellow,tint:0xe4b866,stone:0xb65f42,lower:0xd49754,glass:0xc15e41,hood:0xa95136,
    door:0xd3cabc,loggias:{1:[2,3,7,8,14,15,20,21],3:[0,4,6,10,12,16,18,22]},gables:3},
  13297:{address:'улица Черепанова, 6',...yellow,tint:0xd19c44,glass:0xb5613a,roofRail:true,
    rim:0x9a4030,loggias:{0:[1,2,4,5,7,8,10,11,13,14],2:[1,2,5,6,9,10,13,14]},bays:[0,2,8,14]},
  13299:{address:'улица Черепанова, 6А',...yellow,glass:0xd5754c,tint:0xd2764d,ochre:0xf0d08d,
    lower:0xc96041,loggias:{2:[2,5],3:[1,4,7,10,13,16,19],5:[1,4,6,10,12,16]},diamond:true,door:0x56352e,hood:0x72392e},
  21037:{address:'улица Черепанова, 4А',...yellow,tint:0xd76b41,glass:0xd97848,ochre:0xebb969,
    rim:0x4b8c56,hood:0x47835b,ribbon:true},
  13916:{address:'Первомайская улица, 29А',...modern,tint:0xc35e34,glass:0xb65730,roofRail:true},
  9645:{address:'улица Черепанова, 7',...gardens,hip:0x785138},
  9660:{address:'улица Черепанова, 9',...gardens,hip:0x776b5e,tint:0xe9dbc6},
  9665:{address:'улица Черепанова, 1',...gardens,hip:0x767261,tint:0xe3dbc7},
  23410:{address:'улица Черепанова, 4',...yellow,tint:0xd79449,glass:0xbc5c38,diamond:true,
    loggias:{0:[2,3,7,8,11,12],2:[1,2,5,6,9,10,12,13]},base:false},
  30093:{address:'улица Строителей, 7',...yellow,tint:0xb4643d,glass:0xb35230,rim:0x90472c,
    loggias:{1:[1,2,6,7,11,12],3:[1,2,6,7,11,12]},diamond:true,hood:0xb4b5ac},
  // Новая, Победы.
  5952:{address:'Новая улица, 11Б',...yellow,tint:0xe8c898,glass:0xe3d3b6,lower:0xcc8675,base:false,hood:0x97433b},
  30357:{address:'Новая улица, 11А',...modern,tint:0xbf8e64,stone:0x834934,glass:0xe4bc67,lower:0xa56a49},
  5974:{address:'Новая улица, 3',...gardens,gable:true,hip:null,roof:0x994934},
  17628:{address:'улица Победы, 8',...gardens,base:true,tint:0xe0b28f,glass:0x45758f,loggias:{2:[3,4,5,6]}},
  17716:{address:'улица Победы, 10',...gardens,base:true,tint:0xd5ccae,glass:0xafaa8d,loggias:{2:[1,2,6,7]}},
  17724:{address:'Новая улица, 6',...gardens,gable:true,hip:null,roof:0x8e6953},
  5909:{address:'Новая улица, 7',...gardens,tint:0xeee7d7,hip:0x745942,rim:0xaf654a},
  5920:{address:'улица Победы, 2',...gardens,base:true,glass:0xbcb19c,loggias:{2:[2,3,7,8,12,13]}},
  5922:{address:'Новая улица, 10',...gardens,tint:0xb7af9d,base:true,glass:0x628ca6,loggias:{1:[3,4,5,6]}},
  5923:{address:'Новая улица, 9',...gardens,tint:0xe1d7bc,base:true,glass:0xb25c46,loggias:{3:[4,5,9,10]},hood:0x8b3c37},
  5927:{address:'улица Победы, 3',...gardens,hip:0x894637,tint:0xe1d5bc,stone:0x9a8b7b},
  5955:{address:'улица Победы, 1',...gardens,tint:0xbcb4a7,base:true,glass:0x375779,loggias:{0:[2,3,7,8,12,13]}},
  5962:{address:'улица Победы, 4',...gardens,tint:0xd5d0ba,hip:0x908f86},
  5969:{address:'улица Победы, 6',...gardens,base:true,hip:0xa4a69e,glass:0x938f86,loggias:{2:[3,4,5,6]},check:2}
}
export const suburbFronts=Object.fromEntries(Object.entries(fronts).map(([id,m])=>[id,{...m,suburb:true}]))

// One vertical pair of openings and a stack of cantilever balconies on
// the short south faces. Keep the same lit windows in the distant mesh.
export function suburbEnd(w,s,b,m,i,L,floor,face){
  const u=L*.603,width=3.78,h=1.559
  for(let k=0;k<b.levels;k++){
    const seed=residenceSeed(b.id,i,0,k),a=residenceSeed(b.id,i,1,k)
    const y=b.h-(b.levels-k)*floor
    face(w,20+seed%10,0xffffff,L*.342,y+floor*.509,.065,1.926,h,1,seed)
    if(!k){
      face(w,20+a%10,0xffffff,u,y+floor*.509,.065,2.074,h,1,a)
      continue
    }
    const col=m.endColors[k-1],d=s ? .834 : .078
    face(w,30+a%10,0xfffcf6,u,y+floor*.636,d,width-.13,h,1,a)
    if(s){
      s.box(iron,u,y+.04,.405,width+.14,.147,.891)
      s.box(col,u,y+.572,.782,width,1.019,.063)
      for(const side of [-1,1])s.box(col,u+width*.496*side,y+.561,.419,.038,1.034,.823)
      s.rect(porcelain,u,y+1.106,.833,width,.079)
      if(k===b.levels-1)s.box(soot,u,b.h-.104,.43,width+.067,.114,.891)
    }else w.rect(col,u,y+.56,.073,width,1.04)
  }
}

function pediment(s,x,y,half,d,colour,rise){
  const a=[x-half,y,d],b=[x+half,y,d],tip=[x,y+rise,d]
  // The eave extends in front of both the wall and projecting bays.
  // Its underside hides the sky when looking up from the sidewalk.
  s.box(colour,x,y-.08,d/2,half*2,.18,d+.055)
  s.batch.quad(colour,s.point(...a),s.point(...b),s.point(...tip),s.point(...tip))
  for(const end of [a,b]){
    s.bar(porcelain,end,tip,.092,4)
    const rear=[end[0],y,-1.34],ridge=[x,y+rise,-1.34]
    const q=end===a?[a,tip,ridge,rear]:[tip,b,rear,ridge]
    s.batch.quad(0x875348,...q.map(p=>s.point(...p)))
  }
}

export function suburbTrim(g,s,b,m,i,L,floor){
  const h=b.h
  if(m.endBay===i){
    const text='ШУМЕЛЁВА '+b.addr.split(', ')[1]
    const [x,y,z]=s.point(1.462,3.588,.13)
    g.sign(text,x,y,z,-s.sin,s.cos,2.053,.377,'#264579','#fffdf2')
    for(const u of [L*.28,L*.60]){
      s.rect(soot,u,.329,.082,.792,.326)
      for(let j=0;j<4;j++)s.rect(iron,u,.221+j*.071,.103,.773,.025)
    }
  }
  if(m.roofRail&&L>30){
    const count=Math.ceil(L/4.49)
    for(let n=0;n<=count;n++)s.box(soot,L*n/count,h+.242,-.083,.037,.532,.035)
    s.box(soot,L/2,h+.499,-.083,L,.033,.031)
  }
  if(m.stacks&&L>23&&i<2){
    const n=Math.max(2,Math.floor(L/10.32))
    for(let j=0;j<n;j++){
      const u=L*(j+.45)/n,d=-4.57
      s.box(iron,u,h+1.176,d,.938,2.368,.673)
      s.box(soot,u,h+2.403,d,1.011,.086,.776)
    }
  }
  if(m.capGrid===i){
    for(let j=1;j<5;j++)s.rect(iron,L*j/5,h/2,.085,.033,h-.21)
    for(let j=1;j<b.levels;j++)s.rect(iron,L*.5,h-j*floor,.086,L,.049)
  }
  if(m.belt&&L>24){
    for(let n=0;n<3;n++)s.rect(0xb96544,L*.5,h-floor*(n+1),.072,L,.192)
  }
  if(m.streetWindows===i){
    for(let k=0;k<b.levels;k++){
      const colour=k<2?0xd4ad6a:0xb45d43
      for(const x of [.126,.35,.65,.874]){
        s.rect(colour,x*L,(k+.571)*floor,.081,2.218,floor)
        s.rect(0x413837,x*L,(k+.623)*floor,.119,1.695,1.789)
        s.rect(k%3?0x605752:0x48515a,x*L,(k+.623)*floor,.158,1.536,1.644)
        s.rect(0x322c28,x*L,(k+.623)*floor,.205,.076,1.69)
      }
    }
  }
  if(m.check===i){
    for(const dir of [-1,1])for(let n=0;n<12;n++){
      const u=n*.515+.393
      s.rect(0x914c36,dir<0?u:L-u,h/2+.24*(n%2),.128,.237,.207)
    }
  }
  if(m.bays&&i===m.bays[0]){
    const pitch=L/Math.round(L/3.568)
    for(const n of m.bays.slice(1))pediment(s,n*pitch,h-.06,pitch,1.024,m.ochre,1.091)
  }
  if(m.gables===i){
    const pitch=L/4
    for(let k=0;k<4;k++){
      const u=pitch*(k+.5)
      pediment(s,u,h-.039,pitch*.386,1.041,m.tint,2.225)
      for(const sign of [-1,1])s.rect(0x664a37,u+.541*sign,h+.793,1.047,.456,.655)
    }
  }
}

export function suburbPipe(g,b,detail){
  for(const line of b.suburbPipe)run(g,line,detail)
}

function run(g,{f,posts,colour,spans,height,single,radius,pedestals},detail){
  const w=new Wall(g.use(detail?'details':'plain'),f.x,f.z,f.angle)
  for(const {t,y} of posts){
    if(pedestals){
      if(y>height){
        for(const sign of [-1,1])w.box(0x696b6d,t,y*.5,sign*.354,.171,y,.217)
        w.box(0x55595d,t,y-radius-.117,0,.218,.153,1.3)
      }else{
        const h=height-radius
        w.box(0x88847b,t,.13,0,.531,.26,1.24)
        w.box(0x99978c,t,h*.5+.13,0,.418,h-.26,1.094)
        w.box(0x6a6b63,t,h-.084,0,.48,.164,1.112)
      }
      continue
    }
    const r=single?.056:.083
    if(detail){
      w.cylinder(0x655b4b,t,0,0,r,y,r,6)
      w.cylinder(0x8a8278,t,0,0,.136,.196,.13,6)
      if(!single)w.box(0x635548,t,y-radius-.053,0,.124,.088,Math.max(.684,radius*4+.158))
    }else w.rect(0x675f53,t,y*.5,0,r*2,y)
  }
  const offset=Math.max(.185,radius+.052)
  for(const d of single?[0]:[-offset,offset]){
    if(pedestals&&detail){
      insulatedLine(w,d,spans,radius,colour)
      continue
    }
    for(const [a,z,y] of spans){
      if(z-a>.02){
        if(detail)w.bar(colour,[a,y,d],[z,y,d],radius,6)
        else w.box(colour,(a+z)/2,y,d,z-a,2*radius,2*radius)
      }
      if(y>height)for(const u of [a,z]){
        if(detail)w.bar(colour,[u,height-radius*.57,d],[u,y+radius*.57,d],radius,6)
        else w.rect(colour,u,(height+y)/2,d,2*radius,y-height)
      }
    }
  }
}

// Continuous rings keep the four elbows closed from below. A vertical
// stack and a horizontal tube would otherwise leave a notch at each bend.
function insulatedLine(w,d,spans,r,color){
  const [[start,,low],[a,b,high],[,end]]=spans
  let last
  function section(x,y,tangent){
    const c=-Math.sin(tangent)*r,s=Math.cos(tangent)*r
    const ring=[]
    for(let i=0;i<10;i++){
      const u=i*Math.PI/5
      ring.push(w.point(x+c*Math.cos(u),y+s*Math.cos(u),d+r*Math.sin(u)))
    }
    if(last)for(let i=0;i<10;i++){
      const j=(i+1)%10
      w.batch.quad(color,last[i],last[j],ring[j],ring[i])
    }
    last=ring
  }
  const bend=.427
  function elbow(x,y,from,dir){
    for(let i=0;i<=6;i++){
      const h=(from+dir*i/6)*Math.PI*.5
      section(x+bend*Math.cos(h),y+bend*Math.sin(h),h+dir*Math.PI*.5)
    }
  }
  section(start,low,0)
  elbow(a-bend,low+bend,-1,1)
  elbow(a+bend,high-bend,2,-1)
  elbow(b-bend,high-bend,1,-1)
  elbow(b+bend,low+bend,2,1)
  section(end,low,0)
}
