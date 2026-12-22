import {css,print,text} from './press.js'

const ivory=0xefe9db,coal=0x23252b,metal=0xa7a49f,glass=0xb3c6c5
const trims={
  'М.Видео':0xc91830,'Перекрёсток':0x187646,'СИН':0xe9e9e9,'SportPlace':0x265079,
  'ДНС':0xe67519,'Детский мир':0x1465a5,'Спортмастер':0x235097,'Мегафон':0x11916a,
  'Билайн':0xf1ba38,'Sunlight':0xc0203d,'Наше Золото':0x9b1927,'МТС':0xc71d34,
  'Соренто':0xcf4728,"Rostic's":0xaa2130,'БлинБери':0xc71933,'Бургер Кинг':0x9c261d,
  'Мушу':0x62453c,'Subjoy':0x086543,'Линии Любви':0xba2363,'Твое':0x9e1b31,
  'Планета здоровья':0xc83142,'Стрижинка':0x3e91b8,'Книга+':0x88564a,
  'Остров Сокровищ':0x158798,'Kari':0xc01e62,'Familia':0xb42056,'Zolla':0xa11b2c,
  'Gloria Jeans':0xeae6df,'Befree':0x266447,'Super8':0x493785,'Яхонт':0xa12440,
  "Л'Этуаль":0x37314d,'Сплав':0x53523d,'VR Zone':0x45478e
}
function department(t){
  if(['clothes','shoes','sports','bag','outdoor','fashion_accessories'].includes(t.type))return 'apparel'
  if(['fast_food','bakery','restaurant','cafe'].includes(t.type))return 'kitchen'
  if(['jewelry','pawnbroker','optician'].includes(t.type))return 'gold'
  if(['mobile_phone','computer','electronics','cinema','indoor_playground'].includes(t.type))return 'screen'
  return 'shelves'
}
const fabrics=[0xbb6043,0xe5dcc3,0x243b52,0xc3b3a5,0x713743,0x495252,0x607a8d,0xc68a50]
// One small shared atlas for the lit shelves behind the glass. Geometry in
// front of the print supplies real depth when passing at an oblique angle.
function stock(g,W,H,kind,index){
  const dark=kind==='gold'||kind==='screen'
  g.fillStyle=dark?'#353239':'#dfd5c9'
  g.fillRect(0,0,W,H)
  function rect(color,x,y,w,h){g.fillStyle=css(color);g.fillRect(x,y,w,h)}
  function oval(c,x,y,rx,ry){
    g.fillStyle=css(c)
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()
  }
  if(kind==='apparel'){
    for(let i=0;i<11;i++){
      const x=5+i*14,c=fabrics[(index+i)%8]
      rect(0x5c5753,x,19,1,6)
      rect(c,x-4,24,10,45+(i%3)*6)
      rect(c,x-9,27,20,19)
      rect(0x393336,x+5,28,2,38)
      rect(ivory,x,31,2,7)
      rect(fabrics[(index+i*3)%8],x-5,95,11,8)
    }
    rect(coal,0,18,W,2)
  }else if(kind==='screen'){
    for(let j=0;j<2;j++)for(let i=0;i<3;i++){
      const x=4+50*i,y=12+j*45
      rect(coal,x,y,48,34)
      rect(index%2?0x56408c:0x175890,x+2,y+2,44,30)
      oval(0x53aac8,x+13,y+15,9,10)
      oval(index===2?0xf9533b:0xecbd6c,x+32,y+21,12,8)
      rect(ivory,x+7,y+6,25,2)
    }
  }else if(kind==='kitchen'){
    for(let i=0;i<4;i++){
      const x=39*i
      rect(i%2?0x8e3932:0x43332a,x,5,37,44)
      oval(0xffefd7,x+18,24,14,12)
      oval(0xd29146,x+18,24,11,9)
      for(let j=0;j<4;j++)oval(j%2?0x6a872f:0xad4428,x+13+j*3,20+j*3%9,3,2)
      rect(ivory,x+5,39,26,2)
      rect(coal,x,60,37,45)
      rect(0x847970,x+8,78,5,23)
    }
  }else{
    for(let i=0;i<5;i++){
      for(let j=0;j<(dark?7:20);j++){
        const x=2+j*(dark?22:8),y=8+19*i
        if(dark){
          oval(0xc9ae71,x+9,y+8,7.1,7)
          oval(0x674d3c,x+9,y+8,5.9,5.9)
          oval(ivory,x+9,y+2,1.9,1.9)
        }else rect(fabrics[(j*3+index+i*5)%8],x,y+j%5,7,17-j%5)
      }
      rect(coal,0,24+19*i,W,2)
      rect(ivory,0,26+19*i,W,1)
    }
  }
  for(const x of [0,77,153])rect(0x5a554c,x,0,2,H)
}

export function marker(r,name,x,y,z,width,h,yaw,color,sub=''){
  const ink=[0xe9e9e9,0xeae6df,0xf1ba38].includes(color)?0x172b52:0xfff9ed
  print(r,'essen54'+name+sub,228,48,(g,W,H)=>{
    g.fillStyle=css(color);g.fillRect(0,0,W,H)
    text(g,name,W*.5,sub?17:25,W*.953,sub?'bold 21px sans-serif':'bold 31px sans-serif',ink)
    if(sub)text(g,sub,W*.5,36,W*.926,'bold 13px sans-serif',ink)
  },x,y,z,width,h,yaw,false)
}

export function storefront(r,unit,x,z,w,y,yaw,idx){
  const k=r.kit,dx=Math.sin(yaw),dz=Math.cos(yaw)
  const t=unit.tenant,color=trims[t.name]??[0x332a28,0x282425,0x242737,0x564d3e][idx%4]
  const kind=department(t),food=kind==='kitchen',fancy=kind==='gold'
  const title=t.type==='pawnbroker'?t.name+' • ломбард':t.name
  const height=y?r.height-y:y+r.balcony.rise-.28
  const limit=y?r.balcony:r
  const width=w-.031,facade=width>8?Math.min(width-.47,9.3):width-.18
  function box(c,u,h,v,l,b,d,mode='box'){
    k[mode](c,x+dz*u+dx*v,y+h,z-dx*u+dz*v,l,b,d,yaw)
  }
  function block(u,v,l,d){
    const a=Math.abs(dx)
    limit.block(x+dz*u+dx*v,z-dx*u+dz*v,a*d+(1-a)*l,a*l+(1-a)*d)
  }
  // Narrow vestibules and lettering fitted to the actual span of the unit.
  box(0xece7db,0,(height+3.68)*.5,-.443,width+.073,height-3.68,.707)
  box(color,0,3.257,-.582,width,.953,1.427)
  marker(r,title,x+dx*.14,y+3.265,z+dz*.14,facade,.882,yaw,color)
  box(0xfff5dc,0,2.733,-.421,width-.14,.052,.82,'lamp')
  box(0x625e55,0,1.4,-1.581,width,2.8,.119)
  block(0,-.766,w+.044,1.8)
  const c=Math.max(2,Math.round((width-1.42)/4.59)),n=2*Math.ceil(c/2)
  const span=(width-1.42)/n
  for(const s of [-1,1]){
    box(metal,s*(width*.5-.038),1.409,-.784,.082,2.818,1.73)
    box(0x25292e,s*.716,1.4,.001,.056,2.8,.103)
    if(!food)box(ivory,s*.079,1.156,.064,.043,.645,.044)
    for(let j=0;j<n/2;j++){
      const u=s*(.71+(j+.5)*span),mode=(idx+j)%3
      print(r,'essen-shelf'+kind+mode,156,111,(g,W,H)=>stock(g,W,H,kind,mode),
        x+dz*u-1.501*dx,y+1.348,z-dx*u-1.501*dz,span-.035,2.678,yaw,true)
      box(fancy?0x613f29:metal,u,.296,-.583,span-.024,.57,.971)
      box(0xe7d9c5,u,.593,-.56,span-.053,.063,1)
      if(kind==='apparel'){
        const v=-.627
        const hue=fabrics[(idx+j+Number(s>0)*2)%8]
        box(hue,u,1.68,v,.465,.929,.27)
        box(hue,u,1.948,v,.759,.392,.236)
        box(0xc2b09b,u,2.303,v,.221,.28,.206)
        for(const a of [-1,1])box(coal,u+.116*a,.925,v,.141,.624,.154)
      }else if(fancy){
        for(let l=-1;l<=1;l++)box(0xe2c487,u+span*.273*l,.714,-.451,.113,.215,.106)
        box(glass,u,.916,-.549,span-.131,.024,.923)
      }else if(!food){
        for(let l=-1;l<=1;l++)box(fabrics[(idx+l+8)%8],u+span*.278*l,.787,-.485,span*.216,.329,.297)
      }
      if(j)box(0x63696a,u-s*span/2,1.34,.005,.033,2.68,.04)
    }
  }
  if(food){
    box(0xb39472,0,.532,-.377,width-.129,1.064,.842)
    box(0x493933,0,1.077,-.368,width-.112,.084,.962)
    box(0x212429,.474,1.257,-.275,.463,.291,.077)
  }else{
    r.windows.push([x,z,y,width,yaw])
    box(0x47474a,0,.065,.044,width,.079,.063)
    for(const s of [-1,1])box(color,.365*s,1.103,.033,.504,.043,.031)
  }
  r.portals.push({...unit,x:x+dx*1.168,z:z+dz*1.168,ground:y,r:1.689})
}

export function island(r,unit,x,z,y,i){
  const name=unit.tenant.name,color=trims[name]??[0x413b32,0x4c3651,0x8b6434][i%3]
  const k=r.kit,wide=name==='VR Zone',w=wide?4.514:3.481
  const skin=wide?0x222431:ivory
  k.box(color,x,y+.424,z,w,.848,1.763)
  k.box(skin,x,y+.882,z,w+.084,.066,1.857)
  for(const s of [-1,1]){
    marker(r,name,x,y+.481,z+s*.889,Math.min(3.03,w-.454),.554,s>0?0:Math.PI,color)
    if(name==='Subjoy'){
      k.box(metal,x+w*.486*s,y+1.273,z,.044,.796,1.776)
      for(let j=0;j<5;j++){
        const u=x+(j-2)*.58
        k.box(0x807d72,u,y+.974,z+s*.359,.548,.123,.626)
        k.box([0x9ca744,0xd78e50,0x67934c,0xa34b2b,0xe4c282][j],u,y+1.043,z+s*.353,.497,.031,.57)
      }
      marker(r,'Subjoy',x,y+1.734,z+s*.146,3.257,.458,s>0?0:Math.PI,color,'СЭНДВИЧИ   •   САЛАТЫ')
    }else if(!wide){
      k.box(metal,x+w*.486*s,y+1.122,z,.039,.423,1.776)
      for(let j=0;j<5;j++){
        const u=x+(j-2)*.571
        k.box(coal,u,y+1.066,z+s*.522,.171,.296,.071,0,0,-s*.233)
        k.lamp([0x99ccd1,0x94cdbc,0xe6e1d8][(i+j)%3],u,y+1.085,z+s*.569,.15,.207,.01)
      }
    }else{
      const a=x+s*1.492
      k.box(0x131320,a,y+1.36,z,.737,.909,.204)
      k.box(coal,a,y+1.452,z+.454,.807,.473,.489)
      k.lamp(0x7160dd,a,y+1.503,z+.704,.591,.049,.015)
    }
  }
  if(name==='Subjoy'){
    k.box(color,x,y+1.725,z,w,.538,.275)
    k.box(glass,x,y+1.342,z,w,.041,1.769)
  }else if(!wide)k.box(glass,x,y+1.315,z,w,.039,1.769)
  else{
    k.box(0x45478e,x,y+2.617,z,w,.698,.297)
    marker(r,name,x,y+2.625,z+.158,3,.575,0,0x45478e)
    for(const s of [-1,1])k.box(coal,x+s*2.091,y+1.616,z,.072,2.318,.072)
  }
  ;(y?r.balcony:r).block(x,z,w+.077,1.91)
  r.portals.push({...unit,x,z:z+1.777,ground:y,r:1.665})
}
