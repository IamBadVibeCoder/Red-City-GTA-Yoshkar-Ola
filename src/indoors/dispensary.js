import {lobby51} from './sverdlova51.js'
import {print,text,css} from './press.js'
import {sign} from './finish.js'
import {glass,closeGlass} from './food-cases.js'
import {counterTop} from './branches.js'

const red=0xc42e32,mint=0x638d76,ivory=0xf0f0ea,slate=0x505b5e,steel=0xa9b8b8,turn=Math.PI*.5
const categories=['Гигиена','Уход','Перевязочные материалы','Оптика','Для детей','Витамины','Медтехника','Вода']
const colors=[0xf2bc51,0xd9643f,0x6177b5,0xa15587,0x198c71,0x56babe,0xb6bc59,0x2b83bd]
export function dispensaryPlan(d,t){
  if(t.sverdlova51==='passage'&&t.type==='pharmacy')
    return {family:'dispensary',code:'maxavit',w:6.784,d:10.331,h:3.24,passage51:true,side:1,
      accent:red,color:0xeee7db,tiles:0xd9d3c5,ceiling:0xf0f0ea,grid:.605,rib:steel,evidence:'part'}
  if(t.sverdlova51==='april'&&t.type==='pharmacy')
    return {family:'dispensary',code:'april32',w:7.391,d:8.83,h:3.284,side:-1,accent:0x26458d,
      color:0xeeefec,tiles:0xebe7d9,ceiling:0xefefee,grid:.602,rib:steel,evidence:'analogue'}
  if(t.retail47==='ekona'&&t.name==='Экона'&&d.b.addr==='улица Машиностроителей, 61')
    return {family:'dispensary',code:'ekona61',w:7.18,d:7.81,h:3.26,side:1,evidence:'hall',
      accent:0x20734f,color:0xe9e0ca,tiles:0xd9d3c7,grid:.618,linear:true,ceiling:0xeeeae4,rib:steel}
  if(t.retail47==='plus'&&t.name==='АптекаПлюс'&&d.b.addr==='улица Машиностроителей, 61')
    return {family:'dispensary',code:'plus61',w:6.11,d:8.13,h:3.26,side:-1,evidence:'analogue',
      accent:0x215487,color:0xefefeb,tiles:0xddd8cb,ceiling:0xe9ebe8,rib:steel}
  if(t.kyrli72==='drug'&&t.type==='pharmacy'&&d.b.id===970)
    return {family:'dispensary',code:'zdrav28',w:6.11,d:7.694,h:3.298,side:-1,evidence:'hall',
      accent:0x137cb3,color:0xeeefdd,tiles:0xe5e2cd,grid:.544,ceiling:0xecf0ed,rib:steel}
  if(t.torg58==='south'&&t.name==='Здравсити'&&d.b.addr==='Первомайская улица, 113')
    return {family:'dispensary',code:'zdrav113',w:6.23,d:7.3,h:3.26,side:1,evidence:'hall',
      accent:0x195085,color:0xefefeb,tiles:0xc0a16c,grid:.605,ceiling:0xe9ebe8,rib:steel}
  if(t.poleUnit==='health'&&t.name==='Здравсити'&&d.b.addr==='Полевая улица, 19А')
    return {family:'dispensary',code:'zdrav19',w:6.873,d:8.836,h:3.26,side:1,evidence:'chain',
      accent:0x195085,color:0xefefeb,tiles:0xcebc9d,ceiling:0xe9ebe8,rib:steel}
  const max=t.name==='Максавит',vita=t.name==='Вита Экспресс'
  const first=t.name==='Марифарм'&&d.b.addr==='улица Добролюбова, 83'
  const seed=Math.abs(Math.round(t.x*27-t.z*13))
  const accent=max?red:vita?0xf38126:first?mint:[0x158178,0x4777a3,0x9e3b53,0x499485,0x0b6586][seed%5]
  return {family:'dispensary',code:first?'mari83':max?'maxavit':vita?'vita':'pharm'+seed%5,
    w:first?7.34:vita?8.21:6.25+seed%9*.34,d:first?8.15:max?10.94:7.17+seed%12*.354,h:vita?3.56:3.24,
    accent,side:seed%2?-1:1,ceiling:vita?0x262727:0xe9ebe8,rib:vita?0x484848:steel,
    color:first?0xd9e4dc:0xf0efea,evidence:max||vita?'chain':'analogue'}
}

function stock(room,x,z,side,index){
  const {kit:k,accent}=room
  const w=1.28,yaw=-side*turn
  const line=x-side*.205
  const base=index%8
  const title=categories[base]
  room.block(x,z,.474,w)
  k.box(room.profile.code==='ekona61'?ivory:accent,x,.245,z,.445,.453,w)
  k.box(ivory,x+side*.189,1.312,z,.043,2.127,w)
  k.box(ivory,x,2.238,z,.438,.261,w)
  sign(room,line-side*.037,2.254,z,w-.058,.178,yaw,accent,title)
  for(const s of [-1,1])k.box(ivory,x,1.378,z+s*(w/2-.022),.423,1.896,.034)
  for(let j=0;j<6;j++){
    const y=.481+.275*j
    k.box(0xd0d5cf,x,y,z,.437,.024,w-.029)
    k.lamp(0xe8f7ea,line,y-.006,z,.028,.014,w-.036)
    for(let i=0;i<8;i++){
      const n=(j*31+Math.floor(i*.55)+index*17)%47
      const color=colors[n%8],pz=z+(i-3.5)*.148
      const height=.126+n%6*.019
      const px=x-side*.077
      if(n%7===1){
        k.rod(ivory,px,y+.084,pz,.112,.156,.112)
        k.rod(color,px,y+.099,pz,.116,.043,.116)
        k.rod(steel,px,y+.177,pz,.081,.035,.081)
      }else{
        k.box(n%5===1?color:ivory,px,y+.013+height*.5,pz,.148,height,.129)
        k.box(n%5===1?0xfffbef:color,px-side*.076,y+.016+height*.68,pz,.01,height*.265,.13)
        if(i%2===0)k.box(0x51646c,px-side*.076,y+.016+height*.311,pz,.012,.014,.078)
      }
    }
    for(let l=0;l<4;l++){
      k.box(j%3===0?0xf4ca45:0xfff9df,line-side*.02,y-.012,z+(l-1.5)*.303,.017,.05,.108)
    }
  }
  if(room.profile.code==='vita')return
  const gx=line-side*.066
  glass(room,[[gx,.45,z-.62],[gx,2.11,z-.62],[gx,2.11,z+.62],[gx,.45,z+.62]])
  k.box(steel,gx,1.3,z,.022,1.663,.013)
  k.box(slate,gx-side*.016,1.24,z+.061,.063,.193,.018)
}
function counter(room){
  const {kit:k,zCounter:z,accent,width:w,scene}=room
  const width=Math.min(w-1.46,4.16)
  const wall=-room.depth/2
  k.box(accent,0,.445,z,width,.89,.642)
  k.box(ivory,0,.938,z,width+.026,.096,.734)
  k.box(slate,0,.083,z,width+.015,.142,.66)
  k.box(steel,0,.224,z+.335,width,.024,.022)
  room.block(0,z,width,.755)
  counterTop(room,-.646,.989,z)
  for(const a of [-1,1]){
    k.box(steel,a*.516,1.607,z+.288,.031,1.241,.03)
    k.box(steel,a*.216,1.155,z+.288,.018,.343,.023)
    glass(room,[[a*.253,.991,z+.288],[a*.253,1.296,z+.288],[a*.516,1.296,z+.288],[a*.516,.991,z+.288]])
  }
  glass(room,[[-.516,1.296,z+.288],[.516,1.296,z+.288],[.516,2.177,z+.288],[-.516,2.177,z+.288]])
  k.box(steel,0,2.19,z+.288,1.092,.039,.037)
  k.box(steel,0,1.296,z+.288,1.092,.028,.038)
  k.box(steel,0,1.004,z+.266,.397,.018,.325)
  k.lamp(0xfffbef,0,.568,z+.334,.159,.49,.024)
  k.lamp(0xfffbef,0,.568,z+.334,.49,.159,.024)
  print(room,'counter-hours',422,138,(c,W,H)=>{
    c.fillStyle=css(accent);c.fillRect(0,0,W,H)
    text(c,'Интернет-заказы',W*.5,H*.33,W*.91,'700 41px Arial')
    text(c,'Получение на кассе',W*.5,H*.72,W*.91,'500 29px Arial')
  },.872,.575,z+.351,1.078,.36,0,false)
  for(let i=0;i<3;i++){
    const x=(i-1)*1.324
    k.box(0xc3c5bf,x,1.14,wall+.173,1.314,2.15,.332)
    for(let j=0;j<7;j++){
      const y=.393+.259*j
      k.box(0xeaece8,x,y,wall+.36,1.271,.242,.071)
      k.box(steel,x,y+.057,wall+.402,.2,.031,.024)
      k.box(ivory,x-.422,y,wall+.402,.261,.075,.016)
    }
  }
  sign(room,0,2.615,wall+.405,3.966,.546,0,accent,scene.name)
}
function bench(r,side){
  const {kit:k,width:w,depth:d,accent}=r
  const x=side*(w*.5-.45),z=d*.5-1.427
  k.box(slate,x,.314,z,.547,.152,1.65)
  for(const a of [-1,1]){
    const seat=['zdrav62','zdrav113'].includes(r.profile.code)?0x9acc3d:accent
    k.box(seat,x,.422,z+a*.401,.611,.141,.789)
    k.box(seat,x+side*.227,.651,z+a*.401,.137,.474,.789,0,-.139*side)
    for(const s of [-1,1])k.rod(steel,x+s*.218,.144,z+a*.69,.046,.262,.046)
  }
  r.block(x,z,.682,1.683)
  const v=z-1.234
  k.box(ivory,x,.527,v,.428,1.045,.466)
  k.box(slate,x-side*.209,.717,v,.064,.305,.412)
  for(const s of [-1,1])k.rod(s<0?0x3976a9:red,x-side*.251,.787,v+s*.1,.057,.118,.057)
  k.rod(0x80b6c6,x,1.255,v,.34,.434,.34)
  for(let i=0;i<3;i++)k.rod(0x96cadb,x,1.139+i*.119,v,.353,.03,.353)
  r.block(x,v,.47,.47)
}
export function dispensary(r){
  const {profile:p,kit:k,depth:d,width:w}=r
  if(p.code==='ekona61')return ekona(r)
  counter(r)
  for(const side of [-1,1]){
    const seat=!p.passage51&&side===p.side
    if(seat)bench(r,side)
    const n=p.passage51?4:Math.floor((d-1.33-(seat?2.45:0))/1.296)
    for(let i=0;i<n;i++)stock(r,side*(w/2-.268),-d/2+1.314+1.296*i,side,(side===-1?4:0)+i)
  }
  if(p.passage51)lobby51(r)
  else if(p.code==='maxavit'){
    for(let i=0;i<18;i++){
      const x=p.side*(1.343+i*(w/2-1.396)/18)
      k.box(i%2?0xc84350:0xb73b43,x,1.641,d/2-.209,(w/2-1.396)/17,2.05,.057,i%2?.16:-.074)
    }
  }else if(p.code==='vita'){
    for(const s of [-1,1]){
      const x=s*(w/2-1.664),z=.818
      if(Math.abs(x)<1.17||d<7.6)continue
      r.block(x,z,.518,1.742)
      k.box(r.accent,x,.193,z,.498,.378,1.712)
      for(let j=0;j<4;j++){
        const y=.367+j*.234
        k.box(ivory,x,y,z,.506,.039,1.699)
        for(let i=0;i<9;i++){
          const pz=z+(i-4)*.174
          k.box(colors[(i+j*3)%8],x,y+.102,pz,.424,.16,.149)
          k.box(ivory,x-s*.222,y+.122,pz,.035,.079,.13)
        }
      }
    }
  }
  closeGlass(r)
}

// Two white counters and narrow tiered product displays between and beside
// them, as seen at the branch on Mashinostroiteley. Keep the centre clear.
function ekona(r){
  const {kit:k,zCounter:z,width:w,depth:d}=r
  const rear=-d/2,ochre=0xc58a44
  const trays=(x,y,v,width,rows,n)=>{
    const step=width/n
    for(let j=0;j<rows;j++){
      const level=y+.221*j,p=v-.047*j
      k.box(ivory,x,level,p,width,.038,.259)
      for(let i=0;i<n;i++){
        const u=x+step*(i-(n-1)*.5),a=colors[(i+7*j)%8]
        k.box(i%3?ivory:a,u,level+.105,p,.926*step,.172,.177)
        k.box(i%3?a:ivory,u,level+.126,p+.093,.829*step,.071,.016)
        k.box(0x706967,u,level+.061,p+.092,.679*step,.014,.017)
        k.box(j%3?cream:ochre,u,level-.012,p+.141,.529*step,.041,.018)
      }
    }
  }
  const cream=0xffefc9
  for(const x of [0,-1.778]){
    k.box(ivory,x,.515,z,1.016,.972,.643)
    for(const y of [.48,.992])k.box(ochre,x,y,z+.189,1.039,.049,.364)
    counterTop(r,x-.206,1.011,z)
    for(const s of [-1,1])k.box(steel,x+s*.493,1.582,z+.271,.031,1.145,.021)
    glass(r,[[x-.48,1.369,z+.27],[x+.48,1.369,z+.27],[x+.48,2.139,z+.27],[x-.48,2.139,z+.27]])
    k.box(steel,x,2.139,z+.28,1.019,.043,.039)
    sign(r,x,2.041,z+.301,.449,.121,0,r.accent,x===0?'Касса':'Выдача')
  }
  for(const x of [-2.662,-.889,.892,1.654]){
    k.box(ivory,x,.393,z,.759,.758,.682)
    for(const s of [-1,1])k.box(ivory,x+.364*s,1.27,z-.047,.031,1.007,.542,0,0,-.183)
    trays(x,.768,z+.193,.713,4,5)
  }
  r.block(-.49,z+.023,5.123,.832)
  for(const side of [-1,1]){
    for(let i=0;i<3;i++)stock(r,side*(w/2-.269),z+1.079+i*1.296,side,(side===-1?4:0)+i)
  }
  k.box(0x9a8d7e,0,1.317,rear+.135,4.728,2.474,.234)
  k.box(ivory,0,.495,rear+.29,4.738,.932,.521)
  r.block(0,rear+.316,4.738,.621)
  for(const s of [-1,1])trays(s*1.167,.927,rear+.424,2.293,7,14)
  sign(r,0,2.863,rear+.207,2.341,.378,0,r.accent,r.tenant.name)
  closeGlass(r)
}
