import {print,css,text} from './press.js'
import {board,aisleStop} from './food-supermarket-front.js'
import {localMenu} from './refreshment.js'
import {aisleDetails} from './food-supermarket-detail.js'

const pi=Math.PI,turn=pi/2,both=[-1,1]
const steel=0x9ca5a6,ivory=0xdedfdc,coal=0x343b3c,gold=0xf5bd20
// A department can contain several sections of the same catalogue. The
// checkout retains every option even when a particular aisle is narrower.
const departments={
  produce:['Овощи и фрукты','fruit','Овощи и фрукты'],
  bakery:['Своя пекарня','bread','Хлеб','Из печи'],
  dairy:['Молочные продукты','milk','Молоко','Кисломолочное'],
  meat:['Мясо и птица','meat','Птица и яйца','Мясо и фарш','Акашево · Птица'],
  deli:['Колбасы и сыры','deli','Йола · Нарезки','Колбасы','Сыры'],
  drinks:['Напитки','drink','Безалкогольные напитки'],
  cereals:['Бакалея','flour','Бакалея'],
  frozen:['Заморозка','frozen','Рыба','Заморозка'],
  lunch:['Кулинария','dinner','Салаты','Обеды','Фастфуд','Пицца'],
  sweet:['К чаю','food','Сладости','Чай и морс','Кофе','Десерты'],
  chips:['Снеки','snack','Снеки','Сладости'],
  local:['Сделано в Марий Эл','cheese','Йола · Нарезки','Акашево · Птица','Сыры','Колбасы'],
}
const alt={deli:'cheese',flour:'can',drink:'juice',food:'tea',cheese:'deli',juice:'drink'}
function itemPrice(r,item,x,y,z,width,height,local=false){
  if(!item)return
  print(r,'store-price'+item.id+local,156,160,(g,w,h)=>{
    const tone=local?0x277558:r.accent
    g.fillStyle=css(r.profile.code==='lenta'?gold:r.profile.trim)
    g.fillRect(0,0,w,h)
    g.fillStyle=css(tone)
    g.fillRect(0,0,w,37)
    text(g,local?'МАРИЙ ЭЛ':'ЦЕНА НЕДЕЛИ',w/2,19,w-13,'bold 17px sans-serif')
    g.fillStyle='#fffbec';g.fillRect(9,43,w-18,107)
    text(g,item.title,w/2,61,w-23,'bold 15px sans-serif','#242324')
    text(g,item.unit,w/2,78,w-25,'13px sans-serif','#534537')
    text(g,item.price+' ₽',w/2,120,w-28,'900 47px sans-serif','#181723')
  },x,y,z,width,height,0,false)
}
function department(r,key,x,z,z0){
  const [title,,...sections]=departments[key]
  const choices=r.range.filter(o=>sections.includes(o.section))
  if(!choices.length)return []
  const prompt='Выбрать · '+title
  aisleStop(r,x,z+.822,prompt,sections)
  if(z-z0>6.04)aisleStop(r,x,z0-.816,prompt,sections)
  return choices
}
function marker(r,title,x,z,y,w){
  const {kit:k,height:h,profile:p}=r
  for(const s of both)k.box(steel,x+s*w*.39,(h+y)/2,z,.014,h-y,.014)
  const tone=p.code==='magnit'?p.trim:p.accent
  k.box(tone,x,y,z,w,.493,.065)
  for(const s of both)board(r,title,x,y,z+.035*s,w-.035,.484,tone,s<0?pi:0,'#fff',true)
}

function rack(r,art,key,x,z0,z,index){
  const {kit:k,profile:p}=r
  const [name,face]=departments[key]
  const t=(z+z0)/2,len=z-z0
  const fresh=['meat','milk','deli','frozen','dinner','cheese'].includes(face)
  const warehouse=p.code==='warehouse'
  const high=(p.code==='lenta'&&!fresh&&key!=='bakery')||warehouse
  const height=warehouse?1.47:fresh?1.88:2.08
  const w=warehouse?1.82:fresh?1.58:1.324
  const brace=p.code==='lenta'?0x586579:warehouse?0x1b3756:0x98a0a1
  const cap=warehouse?gold:p.code==='lenta'?0xe08c26:fresh?coal:ivory
  const edge=p.code==='eurospar'?0xae8d66:fresh?0x60686a:0xb8b8b0
  const cases=department(r,key,x,z,z0)
  r.block(x,t,w+.085,len+.12)
  k.box(coal,x,.125,t,w+.073,.25,len+.119)
  k.box(edge,x,height*.5+.106,t,w-.065,height-.049,len)
  const count=Math.max(2,Math.round(len/(warehouse?2.45:3.37)))
  const span=len/count
  const uprights=high?(warehouse?3.81:5.09):height+.151
  for(let i=0;i<=count;i++){
    const zz=z0+i*span
    for(const s of both)k.box(brace,x+s*(w/2+.011),uprights*.5,zz,.068,uprights,.089)
    if(i===count)break
    for(const s of both){
      const kind=alt[face]&&(i+(s>0?1:0)+index)%3===0?alt[face]:face
      art.face(warehouse&&((i+index)%2===0)?'pile':kind,x+w*.5*s,1.065+(height-1.88)*.5,zz+span*.5,
        span,height-.163,turn*s)
      if(high){
        const h=warehouse?1.83:2.67
        art.face('pile',x+w*.49*s,height+.204+h*.5,zz+span*.5,span,h,turn*s)
      }
    }
  }
  const rackTop=height+.12
  aisleDetails(r,key,x,z,w,len,index,height)
  k.box(cap,x,rackTop,t,w+.132,.11,len+.093)
  if(high){
    const top=warehouse?3.535:4.913
    k.box(0x996c49,x,(top+rackTop)/2,t,w-.131,top-rackTop,len-.132)
    for(const s of both){
      for(const y of [rackTop,(top+rackTop)/2,top])k.box(cap,x+w*.5*s,y,t,.075,.117,len)
      art.face('pile',x,(top+rackTop)/2,t+s*(len*.5-.026),w,top-rackTop,s<0?pi:0)
    }
  }
  if(fresh){
    for(const s of both){
      k.lamp(0xe4f6fd,x+s*w*.517,height+.048,t,.041,.045,len)
      k.box(steel,x+s*w*.512,.221,t,.044,.064,len)
    }
  }else if(!warehouse)for(const y of [.804,1.439])k.box(0xd0cec5,x,y,t,w+.044,.022,len)
  for(const s of both){
    const yaw=s<0?pi:0,zz=t+s*(len*.5+.009)
    art.face(face,x,1.071+(height-1.88)*.5,zz,w,height-.167,yaw)
    k.box(p.accent,x,height+.078,zz,w,.144,.069)
    if(s>0){
      const item=cases[index%cases.length]
      const local=key==='local'
      const h=high?1.285:.5
      k.box(brace,x,height+.19+h*.46,zz,.04,h,.038)
      if(high){
        k.box(p.trim,x,height+.3+h/2,zz+.039,w+.041,h+.195,.11)
        itemPrice(r,item,x,height+.304+h/2,zz+.099,w-.083,h,local)
      }else itemPrice(r,item,x,height+.147+h/2,zz+.049,h,h,local)
    }
  }
  marker(r,name,x,z+.099,high?height+1.93:height+1.125,Math.min(3.43,Math.max(1.95,name.length*.19)))
}

// The front crates use individually modelled apples and peppers so the
// pile breaks silhouette. The back ones are on the same print as the racks.
function produce(r,art,x,z0,z,detailed){
  const {kit:k,profile:p}=r
  const zHalf=(z-z0)*.5,t=z-zHalf
  const wood=p.code==='magnit'||p.code==='eurospar'?0xc49365:0x825131
  const w=1.838
  const cases=department(r,'produce',x,z,z0)
  r.block(x,t,w+.079,zHalf*2+.047)
  k.box(coal,x,.136,t,w,.272,zHalf*2)
  k.box(wood,x,.447,t,w,.544,zHalf*2)
  for(const v of [.291,.457,.619])k.box(0x694634,x,v,t,w+.018,.019,zHalf*2+.02)
  const n=Math.max(3,Math.round(zHalf*2/1.53)),depth=zHalf*2/n
  for(const s of both){
    k.box(wood,x+s*.47,.792,t,.924,.133,zHalf*2,0,-s*.293)
    for(let i=0;i<n;i++){
      const u=x+s*.459,v=z-(i+.5)*depth
      k.box(coal,u,.981,v,.821,.056,depth-.077,0,-s*.293)
      if(detailed&&i<2){
        const tone=i===0?s<0?0xc52c1a:0xe8931a:s<0?0xa9bd34:0x72a63c
        for(let l=0;l<4;l++)for(let j=0;j<7;j++){
          const dx=(l-1.5)*.182,dy=1.091-.285*dx*s
          const color=tone+(j+l*2)%5*0x030403
          const dz=depth*((j+.5)/7-.5)
          k.ball(color,u+dx,dy+.017*Math.sin(j+2*l),v+dz,.204,.189,.201,0,0,.4*l)
          if(l>0&&l<3&&(j&1))k.ball(color,u+dx+.035,dy+.114,v+dz-.011,.181,.18,.194)
        }
      }else art.face('fruit',u,1.024,v,depth-.053,.863,turn*s,-1.276)
      k.box(wood,u,1.029,v+depth/2-.021,.863,.125,.054,0,-s*.293)
    }
    k.box(wood,x+.883*s,.937,t,.053,.208,zHalf*2)
    k.box(0x444846,x+s*.433,.923,z+.011,.897,.186,.035)
  }
  k.box(wood,x,1.17,t,.08,.173,zHalf*2)
  for(const s of both){
    const v=t+s*zHalf*.75
    k.box(steel,x,1.574,v,.047,.911,.047)
    itemPrice(r,cases[s<0?1:0],x,1.737,v+.023,.593,.543)
  }
  marker(r,'ОВОЩИ И ФРУКТЫ',x,z-.031,2.966,3.319)
}
// Freestanding slatted promo bins at the front of the store. A hanging
// price always refers to the same item returned by the local department.
function promo(r,art,key,x,end,index){
  const {kit:k,height:h}=r,yellow=0xfbc414
  const width=2.23,depth=2.164,t=end-depth*.5
  const choices=department(r,key,x,end,end-depth)
  const item=choices[(index+1)%choices.length]
  const beverages=key==='drinks',face=beverages?index?'drink':'juice':index?'bread':'food'
  r.block(x,t,width+.073,depth+.07)
  k.box(0x463825,x,.502,t,width-.033,.632,depth-.037)
  for(const s of both){
    for(let i=0;i<5;i++){
      const y=.246+.131*i
      k.box(yellow,x,y,t+depth*s*.5,width,.093,.051)
      k.box(yellow,x+width*s*.5,y,t,.051,.093,depth)
    }
    for(const a of [-1,0,1])k.box(steel,x+s*1.06,.431,t+a*.993,.052,.864,.053)
  }
  k.box(yellow,x,.838,t,width+.061,.059,depth+.061)
  const tone=beverages?[0x629596,0xebd2a3,0xba5842]:[0xad6843,0xecc057,0x71412c]
  for(let i=0;i<4;i++){
    const u=x+(i-1.5)*.527
    for(let j=0;j<4;j++){
      const v=t+(j-1.5)*.506,y=.881+.072*((i+j)%3)
      const color=tone[(i+index)%3]
      k.box(color,u,y+.121,v,.517,.268,.494)
      k.box(0xfaf1d4,u,y+.101,v,.521,.085,.497)
      if(beverages)for(const s of both)k.rod(i%2?0x266583:0xf6e794,u+.112*s,y+.26,v-.072,.097,.083,.101)
      else k.ball(color,u,y+.227,v,.441,.241,.414)
    }
  }
  const y=2.703+.064*index
  for(const s of both)k.box(steel,x+s*.519,(y+h)/2,t,.017,h-y,.017)
  k.box(yellow,x,y,t,1.391,.86,.036)
  for(const s of both){
    art.face(face,x,.941,t+1.037*s,width-.15,.165,s===1?0:pi)
    print(r,'promo'+item.id,233,146,(g,W,H)=>{
      g.fillStyle='#ffcc28';g.fillRect(0,0,W,H)
      g.fillStyle='#fffef6';g.fillRect(3,30,W-6,H-34)
      text(g,item.title,W/2,18,W-16,'bold 18px sans-serif','#352c37')
      text(g,item.price,W*.451,88,W*.709,'bold 100px sans-serif','#191921')
      text(g,'₽',W*.827,64,32,'bold 36px sans-serif','#191921')
      text(g,item.unit,W*.827,116,43,'bold 13px sans-serif','#424042')
    },x,y,t+s*.021,1.388,.855,s===1?0:pi,false)
  }
}

function endWall(r,art){
  const {width:w,depth:d,kit:k}=r
  const back=-d/2
  for(const s of both){
    const width=w/2-3.13,x=s*(width/2+2.855)
    const n=Math.ceil(width/3.37)
    const span=width/n
    k.box(coal,x,1.28,back+.605,width,2.56,1.135)
    k.box(steel,x,.143,back+1.18,width,.286,.079)
    r.block(x,back+.622,width,1.219)
    for(let i=0;i<n;i++){
      const u=x-width/2+(i+.5)*span
      art.face(s>0?i%2?'milk':'cheese':i%3?'meat':'deli',u,1.289,back+1.191,span,2.153,0)
      for(let j=0;j<3;j++){
        const a=u-span/2+span*j/3
        k.box(steel,a,1.292,back+1.207,.034,2.163,.031)
        k.box(coal,a+.065,1.203,back+1.253,.034,.488,.037)
      }
    }
    k.lamp(0xfff8ec,x,2.434,back+1.218,width,.083,.05)
    k.box(r.accent,x,2.791,back+1.14,width,.665,.164)
    for(const side of both){
      const a=x+side*width*.249
      const title=s>0?side>0?'МОЛОКО':'СЫРЫ':side>0?'КОЛБАСЫ':'МЯСО'
      board(r,title,a,2.797,back+1.228,Math.min(5.76,width*.49),.633)
      aisleStop(r,a,back+2.255,title,side===s?s>0?['Молоко','Кисломолочное']:departments.meat.slice(2):
        s>0?['Сыры']:['Колбасы','Йола · Нарезки'])
    }
    const edge=s*(w/2-.617),len=d-14.8,z=-1.482
    const count=Math.round(len/3.47)
    k.box(coal,edge,1.176,z,.975,2.356,len)
    r.block(edge,z,1.019,len+.044)
    for(let j=0;j<count;j++){
      const v=z+len*((j+.5)/count-.5)
      art.face(s>0?j%2?'deli':'dinner':j%2?'drink':'juice',edge-.499*s,1.154,v,len/count,2.043,-turn*s)
      k.box(steel,edge-.507*s,1.121,v-len/(2*count),.063,2.27,.048)
    }
    k.lamp(0xe1f2ff,edge-.5*s,2.205,z,.065,.065,len)
    board(r,s>0?'ГОТОВЫЕ БЛЮДА':'НАПИТКИ',edge-.511*s,2.517,z,6.17,.57,r.accent,-turn*s)
    for(const a of both){
      const title=s>0?'Готовые блюда':'Напитки'
      aisleStop(r,edge-1.376*s,z+a*len*.273,title,departments[s>0?'lunch':'drinks'].slice(2))
    }
  }
}
function counter(r,art){
  const {kit:k,zCounter:z}=r
  k.box(coal,0,.489,z,4.876,.961,.885)
  k.box(steel,0,.984,z,4.93,.058,.909)
  r.block(0,z,4.927,.931)
  for(const s of both){
    const x=s*1.433
    art.face('dinner',x,.977,z+.477,1.774,.548,0)
    k.box(steel,x,1.261,z+.356,1.824,.064,.274)
    k.box(steel,x,.665,z+.449,1.824,.049,.072)
    k.box(r.accent,x,.391,z+.442,1.778,.464,.036)
    k.box(steel,x+s*.878,.951,z+.453,.045,.597,.061)
    k.lamp(0xffe6c8,x,1.218,z+.497,1.654,.021,.027)
    k.box(0x523e36,s*1.68,1.5,z-1.734,1.626,1.953,.247)
    art.face('bread',s*1.68,1.5,z-1.588,1.581,1.848,0)
  }
  k.box(coal,.42,1.141,z+.019,.084,.307,.083)
  k.box(coal,.42,1.326,z+.019,.518,.295,.088)
  k.lamp(0x609496,.42,1.334,z+.065,.464,.244,.013)
  k.box(coal,.35,1.022,z+.187,.424,.04,.143)
  k.box(0xf0f0e2,-.25,1.156,z-.097,.219,.306,.193)
  k.box(r.accent,0,2.784,z-1.232,5.475,.779,.478)
  board(r,r.profile.code==='warehouse'?'ИНФОРМАЦИЯ':'КУЛИНАРИЯ И ВЫПЕЧКА',0,2.799,z-.989,5.321,.693)
}
export function groceries(r,art,front){
  const {profile:p,width:w,depth:d}=r
  r.range=localMenu({door:r.door,tenant:r.tenant,room:r})
  const back=-d/2+6.164,seam=(front+back)/2
  const span=(w/2-7.256)/(p.lines-1)
  const warehouse=p.code==='warehouse'
  let n=0
  for(let i=0;i<p.lines;i++)for(const s of both){
    const x=s*(i*span+3.36)
    const rear=s<0?['frozen','meat','deli','drinks','cereals','local','sweet']:['dairy','lunch','meat','frozen','bakery','chips','drinks']
    const near=s<0?['sweet','drinks','chips','cereals','bakery','deli','local']:['produce','bakery','cereals','sweet','chips','drinks','cereals']
    if(s<0&&p.code==='smart')[near[0],near[1]]=[near[1],near[0]]
    if(s<0&&p.code==='eurospar')[near[0],near[2]]=[near[2],near[0]]
    const key=near[i]
    if(key==='produce'&&!warehouse){
      const split=(front+seam+2)/2
      if(front-seam>12.2){
        produce(r,art,x,split+1.116,front,true)
        produce(r,art,x,seam+2.033,split-1.111,false)
      }else produce(r,art,x,seam+2.033,front,true)
    }else if(p.code==='lenta'&&i===1){
      for(let j=0;j<2;j++)promo(r,art,key,x,front-j*4.283,j)
      rack(r,art,key,x,seam+2.033,front-8.566,n++)
    }else rack(r,art,key,x,seam+2.033,front,n++)
    rack(r,art,rear[i],x,back,seam-2.041,n++)
  }
  endWall(r,art)
  counter(r,art)
}
