import {stairGalleries,deck} from './museum-stairs.js'
import {display} from './retail-fixtures.js'
import {shoppingGlass} from './mall-glass.js'
import {marker} from './essen-displays54.js'
import {css,text} from './press.js'

const pi=Math.PI,turn=.5*pi,both=[-1,1]
const chalk=0xefe9dc,ash=0xb9b2a1,navy=0x254375,blue=0x476790,steel=0x737576
const red=0x9f252a,wood=0x855536,black=0x2d3037,buff=0xd6ac78,yellow=0xf1ba38
const trim={
  'Билайн':yellow,'MobiRound':0x5c912f,'Rafa Service':0xb92b31,'Галамарт':0xbd421f,
  'Вита Экспресс':0xd54732,'МТС':red,'Сервис дом':0x79501b,'Студия гравировки':0x28663a,
  'Сабджой':0x156353,'Хлебница':0x7d4227,'Яблоко':black,'Эль Кафе':0x683129,
  'S Parfum&Cosmetics':black,'Пышки из Питера':0x8e3947,'Шаурма 12':0xab3b2b,
  'Стиль':0x663158,'ФотоDom':0x742f79,'Флэш-Плюс':0x992d2d,'Взгляд':navy,'Тортуга':0x432d24,
  'Магазин черенков и саженцев винограда':0x4d7134
}
const short=t=>t.name==='Магазин черенков и саженцев винограда'?'Черенки винограда':t.name
const floor=t=>(t.level||1)-1
function plate(r,f,y,label,u,h,v,w,d,c,sub=''){
  marker(r,label,...f.point(u,h+y,v),w,d,f.yaw,c,sub)
}

// Recessed doors of the small offices. Paint the number and the handle
// separately so they remain visible while walking parallel to the corridor.
function office(r,f,t,y,span,smena,index){
  const c=trim[t.name]??[navy,black,blue,0x55585a,red][index%5]
  const wall=smena?0xeed4a7:0xe9e9e3
  const side=index%2?-1:1,leaf=side*.51
  const deco=smena?wood:steel
  f.box(wall,0,y+1.489,-.111,span+.007,2.978,.19)
  f.box(smena?0xbb935c:0xa7a29b,0,y+.055,-.002,span,.112,.038)
  f.box(deco,leaf,y+1.089,.012,1.321,2.177,.073)
  f.box(smena?0x996c49:0xd9d8d1,leaf,y+1.037,.051,1.194,2.06,.051)
  if(smena){
    for(const a of both){
      f.box(wood,leaf+.474*a,y+1.003,.082,.046,1.953,.03)
      for(const h of [.466,1.478]){
        f.box(0x714b32,leaf,y+h,.081,.87,.737,.027)
        f.box(0x9e704d,leaf,y+h,.103,.779,.653,.03)
      }
    }
  }else{
    f.box(0x687d8c,leaf,y+1.563,.086,.767,.799,.036)
    f.box(0xa6b8bf,leaf,y+1.563,.108,.715,.718,.017)
    f.box(chalk,leaf,y+1.565,.12,.021,.719,.023)
    for(let i=0;i<6;i++)f.box(0x818389,leaf,y+.171+.029*i,.089,.641,.014,.025)
  }
  f.box(steel,leaf-.466,y+1.021,.12,.067,.21,.066)
  f.box(chalk,leaf-.376,y+1.07,.171,.221,.038,.03)
  const plaque=-side*.752
  f.box(c,plaque,y+1.538,.049,.987,.392,.067)
  plate(r,f,y,short(t),plaque,1.538,.085,.937,.332,c,t.suite55?'КАБИНЕТ  '+t.suite55:'')
  if(t.suite55)plate(r,f,y,t.suite55,leaf,1.903,.138,.482,.184,c)
  f.box(c,0,y+2.434,.048,span-.161,.391,.166)
  plate(r,f,y,short(t),0,2.434,.137,Math.min(span-.281,3.407),.359,c)
  if(span>4.22){
    f.box(steel,side*(span*.5-.377),y+1.386,.054,.379,.539,.075)
    f.box(chalk,side*(span*.5-.377),y+1.386,.101,.324,.491,.032)
    for(let j=0;j<5;j++)f.box(ash,side*(span*.5-.377),y+1.482-j*.046,.123,.241,.013,.012)
  }
}

function pane(r,f,t,y,span,smena,index){
  const color=trim[t.name]??[0x874329,navy,0xad6e34,0x355d56,0x71354a][index%5]
  const light=0xf5ebca,w=span-.151
  const food=['bakery','fast_food','cafe','bar'].includes(t.type)
  const phone=['mobile_phone','electronics_repair','computer','telecommunication'].includes(t.type)
  const golden=['optician','pawnbroker','craft'].includes(t.type)
  f.box(chalk,0,y+1.418,-1.329,span,2.85,.146)
  f.box(chalk,0,y+2.512,-.566,w,.644,1.301)
  f.box(0xa29d94,0,y+.048,-.594,w,.095,1.31)
  f.box(color,0,y+2.491,.013,w,.515,.147)
  plate(r,f,y,short(t),0,2.49,.092,w-.09,.483,color)
  for(const a of both){
    f.box(chalk,a*(span*.5-.047),y+1.435,-.626,.111,2.885,1.379)
    f.box(smena?black:steel,a*(w*.5-.036),y+1.116,.016,.081,2.198,.116)
    f.box(chalk,a*.564,y+1.156,.027,.049,2.132,.071)
    f.box(steel,a*.446,y+1.128,.066,.028,.611,.06)
    f.box(color,a*.263,y+1.298,.062,.409,.064,.022)
  }
  f.lamp(light,0,y+2.16,-.321,w-.141,.053,.213)
  f.box(steel,0,y+.071,.032,w,.089,.089)
  f.box(chalk,0,y+2.191,.046,w,.087,.116)
  f.box(ash,0,y+1.108,.019,.045,2.177,.041)
  const width=w-.383
  f.box(0xb4a28d,0,y+.485,-.815,width,.84,.506)
  f.box(color,0,y+.521,-.548,width,.602,.044)
  f.box(chalk,0,y+.95,-.815,width+.046,.113,.533)
  const n=Math.max(2,Math.floor(width/.53))
  if(food){
    f.box(black,0,y+1.739,-1.159,width,.628,.055)
    plate(r,f,y,'МЕНЮ',0,1.895,-1.119,width*.5,.221,black)
    for(let j=0;j<n;j++){
      const u=((j+.5)/n-.5)*width
      f.box(chalk,u,y+1.031,-.733,.432,.031,.266)
      f.box([0xc37a3f,0xdfb06a,0x785439,0xecc781][j%4],u,y+1.114,-.733,.347,.13,.19)
      f.box(0xbdaa77,u,y+1.594,-1.127,.37,.09,.014)
    }
  }else{
    const finish=[0x86525f,0xd3c79c,0x818ca0,0x337262,0x427398,0x474954,0xc0ad9c,0xad7241]
    for(const height of [1.223,1.636]){
      f.box(steel,0,y+height,-1.084,width,.047,.253)
      for(let j=0;j<n;j++){
        const u=((j+.5)/n-.5)*width
        const hue=finish[(j*3+index+(height>1.5?1:0))%finish.length]
        f.box(phone?black:hue,u,y+height+.165,-1.052,phone?.144:.335,.29,.098)
        if(phone)f.lamp(hue,u,y+height+.167,-.996,.112,.22,.009)
        else if(golden)f.box(buff,u,y+height+.186,-.992,.142,.058,.021)
        else f.box(chalk,u,y+height+.188,-.991,.181,.037,.008)
      }
    }
  }
  r.windows.push([f.point(0,0,0)[0],f.point(0,0,0)[2],y,w,f.yaw])
}

function directory(r,n,x,z,yaw,items,col){
  const f=display(r,x,z,yaw),y=r.balcony.rise*n
  const w=2.315,h=1.316
  f.box(steel,0,y+1.658,0,w+.09,h+.077,.059)
  f.label('house55-'+n,417,246,(g,W,H)=>{
    g.fillStyle=css(col);g.fillRect(0,0,W,H)
    text(g,(n+1)+' ЭТАЖ',W*.5,19,312,'bold 25px Arial')
    const count=Math.max(4,Math.ceil(items.length/2))
    const gap=(H-43)/count
    for(const [index,u] of items.entries()){
      const t=u.tenant,l=index<count?9:213,b=37+gap*(index%count)
      g.fillStyle=index%2?'#f8f2e4':'#d6e1ea';g.fillRect(l,b,193,gap-3)
      if(t.suite55)text(g,t.suite55,l+21,b+gap*.5-1,37,'bold 15px Arial',col)
      text(g,short(t),l+(t.suite55?43:6),b+gap*.5-1,t.suite55?144:180,'bold 15px Arial',black,'left')
    }
  },0,y+1.658,.035,w,h)
}

function walls(r,n,smena){
  const {kit:k,dy:y,block}=deck(r,n)
  const {depth:d,width:w,profile:p,balcony:b}=r
  const c=smena?navy:blue
  const tenants=r.directory.filter(u=>floor(u.tenant)===n)
  tenants.sort((a,b)=>(parseInt(a.tenant.suite55)||1000)-(parseInt(b.tenant.suite55)||1000))
  const half=p.hall,side=w/2-half,gap=d-8.481
  const span=Math.min(5.383,gap/Math.ceil(tenants.length/2))
  for(const s of both){
    block(s*(half+.5*side),0,side+.083,d)
    const row=tenants.filter((u,i)=>i%2===Number(s>0))
    const endcap=(d-span*row.length)/2
    for(const a of both){
      const z=a*(d-endcap)*.5
      const center=s*(half+.146)
      k.box(p.color,center,b.rise*.5,z,.307,b.rise,endcap+.032)
      k.box(0x937861,s*(half-.023),.104,z,.057,.204,endcap)
      if(endcap>5.18){
        const trim=smena?0xc6a06b:0xa7b7bb
        k.box(trim,s*(half-.034),1.034,z,.062,.073,endcap)
        for(let i=0;i<Math.floor(endcap/2.721);i++){
          const local=z+2.721*(i-(Math.floor(endcap/2.721)-1)*.5)
          k.box(smena?wood:steel,s*(half-.064),1.881,local,.071,1.174,1.694)
          k.box(0x92a6ae,s*(half-.112),1.881,local,.057,1.07,1.591)
          k.box(chalk,s*(half-.141),1.881,local,.048,1.08,.054)
          k.box(chalk,s*(half-.142),2.073,local,.048,.067,1.59)
        }
      }
    }
    const normal=-turn*s
    for(const [i,unit] of row.entries()){
      const z=((row.length-1)/2-i)*span
      const f=display(r,s*half,z,normal),t=unit.tenant
      if(n===0||!smena&&n===1)pane(r,f,t,y,span,smena,i+2*n)
      else office(r,f,t,y,span,smena,i+2*n)
      r.portals.push({...unit,x:s*(half-1.026),z,ground:y,r:1.324})
    }
    k.box(smena?0xb19478:ash,s*(half-.342),.015,0,.135,.017,d-.14)
  }
  const end=-d*.5+.116
  if(n){
    directory(r,n,0,end,0,tenants,c)
    for(const s of both){
      const x=3.494*s
      k.box(c,x,1.578,end,2.687,.78,.066)
      marker(r,s>0?'ЛЕСТНИЦА':'ВЫХОД',x,y+1.58,end+.037,2.587,.718,0,c,(n+1)+' ЭТАЖ')
      const z=d*.5-.165
      k.box(smena?wood:steel,x,1.697,z,2.347,1.701,.092)
      k.box(0xa9bbc0,x,1.697,z-.069,2.225,1.614,.064)
      for(const j of [-1,0,1])k.box(chalk,x+j*.594,1.697,z-.119,.063,1.619,.059)
      k.box(chalk,x,1.989,z-.129,2.267,.053,.057)
    }
    marker(r,r.scene.name,0,y+1.783,d*.5-.094,3.43,.492,pi,c)
  }else directory(r,n,4.027,end,0,tenants,c)
}

function lights(r,n,smena){
  const {kit:k}=deck(r,n),d=r.depth,h=r.balcony.rise-.254
  // Leave the full stair wells open, including the follow camera's arc.
  for(const s of both){
    const x=s*4.417
    for(let j=-Math.floor((d-2)/6.43);j<=Math.floor((d-2)/6.43);j++){
      const z=j*3.215
      k.box(0x858784,x,h-.035,z,.277,.072,1.665)
      k.lamp(0xfff5dc,x,h-.082,z,.204,.044,1.584)
    }
    if(!smena){
      for(const i of [0,1])k.box(i?0xb2b1a7:steel,s*(.71+i*.237),h-.059,0,.086,.118,d-.17)
      for(const z of [.342*d,-.342*d])k.box(steel,0,h-.039,z,9.183,.074,.09)
    }
  }
  for(let j=-3;j<=3;j++){
    const z=d*.131*j
    k.box(steel,0,h-.057,z,1.269,.113,.631)
    k.lamp(0xfffbe7,0,h-.121,z,1.183,.02,.537)
  }
}

function seats(r,n,smena){
  const {kit:k,dy:y,block}=deck(r,n),accent=smena?wood:blue
  for(const s of both){
    const x=3.273*s,z=(r.depth*.5-3.136)*s
    if(!n&&s>0)continue
    for(let i=-1;i<=1;i++){
      k.box(accent,x,.459,z+i*.61,.564,.153,.591)
      k.box(accent,x+.266*s,.773,z+i*.61,.115,.556,.589)
    }
    for(const t of both){
      k.box(steel,x,.216,z+t*.664,.074,.422,.075)
      k.box(steel,x,.041,z+t*.664,.558,.073,.075)
    }
    block(x,z,.736,1.878)
    if(s===1||n===1)(r.waiting??=[]).push({x,z:z-.61,yaw:s*turn,speed:0,seated:.54,ground:y,
      phone:s>0,variant:n*7+(s>0?7:2),phase:.538+n})
    const t=-s
    const boxZ=z+1.312*t
    k.box(0x4c4940,x,.315,boxZ,.357,.614,.357)
    k.box(steel,x,.618,boxZ,.386,.034,.389)
    block(x,boxZ,.379,.392)
  }
}

export function serviceHalls55(r){
  const smena=r.profile.code==='smena55',levels=smena?3:4
  const signs=smena?['','1 этаж','2   •   Бытовые услуги','3   •   Офисы']:
    ['','1 этаж','2   •   Галамарт','3   •   Мастерские','4   •   Ателье']
  const b=stairGalleries(r,{
    levels,width:2.144,offset:2.486,start:3.481,end:-3.068,steps:18,
    pale:smena?0xc7b49b:0xc2bdb2,iron:smena?0x5f5647:steel,bronze:smena?wood:0x455b70,
    accent:smena?red:navy,step:smena?0xc8b599:0xccc6bc,slab:smena?0xd4bf9e:0xd6d2c8,ceiling:0xe9e8e2,
    titles:signs.slice(1),down:['','К выходу','Второй этаж','Третий этаж'],
    labels:[r.scene.name+' · Вход',signs[2]],
    focus(p){
      const i=Math.round((p.ground||0)/this.rise)
      if(!i)return
      this.labels[1]=signs[i+1]
      this.upstairs=r.portals.find(q=>q.tenant&&q.ground===i*this.rise)||this.upstairs
    }
  })
  for(let i=0;i<levels;i++){
    walls(r,i,smena)
    lights(r,i,smena)
    seats(r,i,smena)
  }
  shoppingGlass(r)
  b.focus({ground:b.rise})
}
