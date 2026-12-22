import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,DoubleSide} from 'three'
import {print,css,text} from './press.js'
import {sign} from './finish.js'

// The centre passage runs towards -Z. Positive local depth goes into either
// shop. Shops are connected to the same tenants as the street directory.
const pearl=0xf6f2e9,steel=0x9ca5a6,ink=0x202327,night=0x41444b
const burgundy=0x632239,mobile=0xcf2025,warm=0xffefcf
const floorTint=0xb6aca1
const muted=[0x20212a,0x76513b,0x1d1b1e,0xbbb2a4,0x78282d,0x8c7c75,0x392724,0x3e4d60]
const color=(i,j)=>muted[(i*3+j*5)%muted.length]
const size=.5*Math.PI

function shop(room,side,center,pitch,tenant,caption,theme){
  const k=room.kit,angle=-side*size
  const face=2.542,back=room.width*.5-face,height=room.height
  const box=(c,u,y,z,w,h,d)=>k.box(c,side*(face+z),y,center+side*u,d,h,w)
  const lit=(c,u,y,z,w,h,d)=>k.lamp(c,side*(face+z),y,center+side*u,d,h,w)
  const label=(title,u,y,z,w,h,c=theme,note)=>sign(room,side*(face+z),y,center+side*u,w,h,angle,c,title,note)
  const portal=room.directory.find(e=>e.tenant.name===tenant)
  if(portal)room.portals.push({...portal,x:side*2.016,z:center,r:1.524})
  const horizontal=pitch*.5
  const cap=height-.847
  box(pearl,0,cap*.5,back-.089,pitch,cap,.144)
  box(0xe4ddce,0,cap+.397,.397,pitch,.844,1.336)
  box(theme,0,cap+.391,-.271,pitch-.016,.794,.137)
  box(ink,0,cap+.008,-.25,pitch,.037,.179)
  lit(warm,0,cap-.011,-.204,pitch-.137,.021,.062)
  for(const a of [-1,1]){
    box(0xd0cecb,a*(horizontal-.053),height*.5,back*.5,.109,height,back)
    box(steel,a*(horizontal-.031),cap*.5,.04,.063,cap,.079)
    lit(0xfafaf2,0,height-.094,1.742+.639*a,4.696,.026,.172)
  }
  if(tenant==='Slavia'){
    print(room,'maroon shop',534,79,(c,w,h)=>{
      c.fillStyle=css(theme);c.fillRect(0,0,w,h)
      text(c,'салон сумок',w*.208,h*.48,w*.35,'600 21px Arial','#f3e8ec')
      text(c,'Slavia',w*.699,h*.55,w*.526,'italic bold 59px Georgia','#fff0e8')
    },side*(face-.362),cap+.395,center,pitch-.16,.774,angle,false)
  }else if(tenant==='МТС'){
    label(tenant,1.296,cap+.414,-.358,2.088,.736)
    label(caption,-1.046,cap+.392,-.355,2.289,.405)
    lit(pearl,.076,cap+.404,-.359,.026,.504,.043)
  }else{
    label(tenant,.49,cap+.409,-.353,3.588,.685)
    label(caption,-2.066,cap+.375,-.354,1.711,.337)
  }
  // Visitors can approach a recessed shop door. Keep the middle of
  // the passage and the four metre threshold at the lobby unobstructed.
  for(const k of [-1,1]){
    const len=horizontal-1.026
    room.block(side*(face+back*.5),center+k*(1.026+len*.5),back,len)
  }
  room.block(side*(face+(back+.64)*.5),center,back-.64,2.055)
  return {box,lit,label,center,side,back,face,pitch,angle,cap,room}
}

function vitrines(q,panes){
  const {box,lit,pitch,side,face,center,cap}=q
  const half=pitch*.5
  for(const k of [-1,1]){
    const u=k*(half+1.062)*.5,len=half-1.062
    for(const a of [1.052,half-.054]){
      box(steel,k*a,cap*.5,-.029,.058,cap,.076)
      lit(0xdbe7ec,k*a,cap*.5,-.073,.009,cap,.012)
    }
    for(const y of [.084,cap-.066])box(steel,u,y,-.021,len,.078,.073)
    const x=side*(face-.074),a=center+side*(u-len*.5),b=center+side*(u+len*.5)
    panes.push(x,.108,a,x,.108,b,x,cap-.076,b, x,.108,a,x,cap-.076,b,x,cap-.076,a)
    box(steel,k*1.059,1.04,-.093,.045,.528,.069)
    box(pearl,k*1.059,1.052,-.15,.033,.568,.032)
  }
  box(0xb9b5b0,0,.026,.277,2.045,.044,.618)
}

// Slender cases with real side walls and side-lit mobile phone shelves.
function phones(q){
  const {box,lit,back,pitch,label,center,side,face,room}=q
  const base=back-.376
  // Tile the kiosk in red and white. Keep the walkable strip level.
  box(0xc5aa94,0,.011,back*.5,pitch,.019,back)
  box(mobile,0,.31,base,pitch,.365,.494)
  box(pearl,0,.578,base,pitch,.173,.511)
  for(let j=0;j<3;j++){
    const u=2.059*(j-1)
    box(0x75797c,u,1.41,base+.061,1.976,1.551,.123)
    box(0xb9c4c6,u,1.402,base-.023,1.842,1.389,.056)
    lit(pearl,u,2.105,base-.241,1.848,.056,.141)
    box(j%2?0xa9bbc0:0xc1574a,u,2.331,base,1.927,.198,.411)
    for(let i=0;i<3;i++){
      const y=.761+i*.443
      box(pearl,u,y,base-.129,1.851,.039,.398)
      lit(0xffefd5,u,y+.026,base-.325,1.786,.018,.021)
      for(let f=0;f<6;f++){
        const a=u+(f-2.5)*.291
        box(ink,a,y+.152,base-.121,.131,.249,.029)
        lit([0x529dd3,0xdc8664,0x675ead,0xcacdd6,0x709a9d,0xa54243][(i+j+f)%6],
          a,y+.156,base-.146,.113,.211,.018)
        box(pearl,a,y+.058,base-.274,.147,.072,.036)
      }
    }
  }
  label('Мобильная связь',0,2.338,base-.212,1.865,.197,0x2d5066)
  // A second illuminated wall makes the boutique visible from the entrance.
  const k=room.kit,z=center-pitch*.5+.203,x=side*(face+back*.56)
  k.box(pearl,x,1.319,z,back-.54,2.637,.342)
  k.box(mobile,x,.475,z+.185,back-.547,.423,.047)
  for(let i=0;i<3;i++){
    const y=.829+i*.419
    k.box(0xd4e1e4,x,y+.188,z+.179,back-.597,.374,.076)
    k.box(pearl,x,y,z+.277,back-.568,.048,.313)
    k.lamp(0xfff3e6,x,y+.025,z+.41,back-.633,.026,.047)
    for(let j=0;j<12;j++){
      const X=x+(j-5.5)*.229
      k.box(ink,X,y+.148,z+.258,.121,.235,.061)
      k.lamp([0x7d8fbc,0xde765f,0x9b6b9f,0x6da4b2][(i+j)%4],X,y+.146,z+.294,.11,.182,.014)
    }
  }
  sign(room,x,2.248,z+.176,2.482,.24,0,mobile,'Смартфоны')
  for(const u of [-2.338,2.311]){
    box(pearl,u,.513,.867,1.481,1.021,.686)
    box(mobile,u,.324,.509,1.479,.318,.041)
    box(ink,u,1.052,.896,1.421,.032,.66)
    for(let j=0;j<5;j++){
      const x=u+(j-2)*.253
      box(0xa6a7a5,x,1.093,.838,.155,.07,.159)
      box(ink,x,1.219,.844,.129,.229,.047)
      lit(j%2?0x729bd1:0xdd6269,x,1.22,.813,.111,.199,.013)
    }
  }
}
function bag(q,u,y,d,c,width){
  const {box}=q
  box(c,u,y+.149,d,width,.288,.177)
  box(c,u,y+.273,d-.019,width+.018,.062,.197)
  box(0xc8a268,u,y+.233,d-.124,.051,.041,.018)
  for(const s of [-1,1])box(c,u+width*.224*s,y+.359,d-.054,.027,.161,.029)
  box(c,u,y+.431,d-.054,width*.48,.023,.03)
}
function bags(q){
  const {box,lit,back,label}=q
  for(const u of [-2.084,2.137]){
    const cosmetics=u<0
    box(pearl,u,1.244,.794,1.971,2.454,.088)
    for(let j=0;j<4;j++){
      const y=.247+j*.518
      box(steel,u,y,.494,1.981,.031,.556)
      lit(0xfff4db,u,y+.489,.342,1.944,.027,.044)
      for(let i=0;i<4;i++){
        const x=u+(i-1.5)*.468
        bag(q,x,y+.019,.492,color(i,j+(cosmetics?1:0)),.347+.023*((i+j)%3))
      }
    }
  }
  box(burgundy,-1.849,1.17,back-.346,2.416,2.34,.177)
  box(pearl,1.286,1.156,back-.409,3.72,2.31,.177)
  label('Косметика',-1.868,2.177,back-.456,1.974,.31,burgundy)
  for(let j=0;j<4;j++){
    box(0xe0dfe1,-1.855,.433+j*.39,back-.576,2.091,.028,.273)
    for(let i=0;i<14;i++){
      const u=-1.85+(i-6.5)*.14,h=.144+.038*((i+j)%4)
      box([0xffe6d5,0xfcfbed,0x93465b,0x3a3644][(i+j)%4],u,.45+h*.5+j*.39,back-.579,.084,h,.113)
    }
  }
  for(let j=0;j<3;j++){
    box(steel,1.294,.524+j*.557,back-.684,3.516,.044,.419)
    lit(pearl,1.294,1.044+j*.557,back-.704,3.423,.022,.087)
    for(let i=0;i<7;i++)bag(q,1.29+(i-3)*.463,.553+j*.557,back-.679,color(i,j),.388)
  }
  box(0x9c8176,1.141,.51,1.874,2.732,1.02,.743)
  box(pearl,1.141,1.043,1.874,2.814,.071,.822)
  bag(q,.51,1.079,1.866,0x9e5735,.454)
  bag(q,1.098,1.079,1.906,0x232233,.4)
}

function clothes(q,index){
  const {box,lit,back,pitch}=q
  const shade=muted[index%8]
  box(0xb3a99a,0,.013,back*.5,pitch,.021,back)
  box(0x585350,0,2.319,back-.467,pitch-.437,.042,.583)
  lit(pearl,0,2.258,back-.469,pitch-.482,.041,.149)
  for(let j=0;j<7;j++){
    const u=(j-3)*.78,c=color(j,index)
    box(steel,u,1.896,back-.644,.017,.32,.021)
    box(c,u,1.272,back-.681,.436,.891,.207)
    box(c,u,1.664,back-.676,.624,.214,.2)
    for(const k of [-1,1])box(c,u+k*.263,1.411,back-.664,.102,.557,.149)
    box(pearl,u+.135,1.593,back-.79,.047,.093,.017)
  }
  for(const u of [-2.11,2.112]){
    box(shade,u,.221,.735,1.759,.439,.981)
    box(pearl,u,.451,.733,1.831,.054,1.058)
    if(u<0){
      for(let j=0;j<3;j++)for(let i=0;i<4-j;i++)
        box(color(j,i+index),u+(j-1)*.517,.532+i*.102,.613,.482,.1,.542)
    }else{
      const k=q.room.kit,X=q.side*(q.face+.69),Z=q.center+u*q.side
      for(const sign of [-1,1]){
        k.rod(0xd8c6b8,X,.73,Z+sign*.106,.085,.512,.085)
        k.box(0x251e22,X-.048*q.side,.508,Z+sign*.106,.253,.061,.099)
      }
      k.box(color(index,7),X,1.047,Z,.226,.416,.36)
      k.box(color(index,7),X,1.452,Z,.238,.413,.373)
      k.box(color(index,7),X,1.668,Z,.231,.182,.522)
      for(const s of [-1,1])k.rod(color(index,7),X,1.403,Z+s*.249,.105,.597,.105,0,0,s*.081)
      k.rod(0xd8c6b8,X,1.795,Z,.102,.123,.102)
      k.ball(0xe6d7ce,X,1.962,Z,.226,.312,.219)
    }
  }
}
function coffee(q){
  const {box,lit,label,back}=q
  box(0x56352a,0,1.17,back-.284,5.984,2.34,.438)
  for(const u of [-1.888,0,1.888]){
    label(u<0?'Эспрессо':u?'Какао':'Капучино',u,1.949,back-.526,1.716,.471,ink)
    box(0x5d4538,u,.537,1.079,1.886,1.075,.739)
    for(let j=0;j<9;j++)box(0xb08261,u+(j-4)*.21,.528,.697,.17,1.005,.047)
  }
  box(pearl,0,1.112,1.06,5.737,.084,.832)
  box(ink,-.914,1.54,1.212,1.471,.749,.553)
  for(let i=0;i<3;i++){
    const u=-1.36+i*.456
    box(steel,u,1.518,1.091,.331,.428,.396)
    lit(warm,u,1.625,.869,.148,.061,.083)
    box(ink,u,1.332,.823,.31,.069,.346)
  }
  for(let i=0;i<12;i++){
    const {room,side,face,center}=q
    room.kit.flare(pearl,side*(face+1.009),1.324,center+side*(.57+i*.18),.136,.334,.136,0,0,Math.PI)
  }
}
function lounge(q,title){
  const {box,lit,label}=q
  box(0x24212a,0,1.264,.851,q.pitch-.23,2.536,.142)
  box(0x342e36,0,1.373,.714,1.718,2.746,.142)
  for(const k of [-1,1]){
    for(let i=0;i<12;i++)box(0x614135,k*(1.077+i*.168),1.292,.718,.049,2.539,.101)
    lit(warm,k*.899,1.245,.644,.023,2.494,.084)
  }
  box(steel,.617,1.149,.589,.053,.452,.057)
  label(title||'Вход',0,1.746,.611,.792,.427,night)
}

function displayGlass(room,positions){
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  const surface=new MeshBasicMaterial({color:0xb8cdda,transparent:true,opacity:.117,side:DoubleSide,depthWrite:false})
  surface.forceSinglePass=true
  const mesh=new Mesh(geometry,surface)
  mesh.name='Стекло витрин'
  room.scene.add(mesh)
  room.extra.push(mesh)
}

function overhead(room,z,title,note){
  const {height:h,kit:k}=room
  const y=h-.761
  for(const s of [-1,1])k.box(steel,s*.69,h-.257,z,.021,.514,.017)
  k.box(ink,0,y,z,1.893,.667,.122)
  for(const k of [-1,1])sign(room,0,y,z+k*.066,1.841,.614,k===1?0:Math.PI,0x4d2730,title,note)
}

export function forum(room){
  const {depth:d,width:w,height:h,kit:k}=room
  const slots=[
    [['МТС','Связь',mobile],['Спортмастер','Спорт',0x1c568a],['Мегахенд','Одежда',0x9e631f],
      ['Модис','Одежда',0x364973],['XIII','18+',0x292731]],
    [['Slavia','Сумки',burgundy],['Pin-up','Одежда',0x81323e],["O'Stin",'Одежда',0x22252d],
      ['Coffee Like','Кофейня',0x482d25],['YoCigar','18+',0x33211e]]
  ]
  const pitch=6.544,panes=[]
  const roof=h-.046
  for(const side of [-1,1]){
    const list=slots[side===-1?0:1]
    k.box(0x544d4d,side*2.279,.014,0,.032,.017,d-3.68)
    k.box(0x917d69,side*2.195,.017,0,.048,.012,d-3.68)
    for(let i=0;i<list.length;i++){
      const [name,caption,tone]=list[i]
      const z=d*.5-3.937-(i+.5)*pitch
      const q=shop(room,side,z,pitch,name,caption,tone)
      if(i!==0||side!==-1)vitrines(q,panes)
      if(name==='МТС')phones(q)
      else if(name==='Slavia')bags(q)
      else if(name==='Coffee Like')coffee(q)
      else if(caption==='18+')lounge(q,caption)
      else clothes(q,i+(side>0?2:0))
    }
    const finish=d*.5-3.937-5*pitch
    const x=side*(w*.5+2.55)*.5,L=w*.5-2.55
    for(const [z,k] of [[d*.5-3.937,1],[finish,-1]]){
      const dz=z+k*.043
      room.kit.box(0x887763,x,h*.5,dz,L,h,.112)
      for(let i=0;i<18;i++)room.kit.box(0xcdbaa3,x+(i-8.5)*L/18,h*.5,dz+k*.066,.048,h,.066)
      room.block(x,dz,L,.179)
    }
    for(let i=0;i<4;i++){
      const X=side*(2.973+i*.752)
      k.box(0x5e4d40,X,.467,finish-1.697,.677,.857,.826)
      k.box(0xd6ac7d,X,.914,finish-1.697,.727,.046,.928)
    }
    room.block(side*4.091,finish-1.697,3.05,.914)
  }
  displayGlass(room,panes)
  // Wall vents and paired false-ceiling lights along the pedestrian axis.
  for(let i=0;i<9;i++){
    const z=(i-4)*d/10
    k.box(steel,-1.576,roof-.034,z,.536,.071,.528)
    for(let j=0;j<8;j++)k.box(ink,-1.576,roof-.076,z+(j-3.5)*.052,.441,.014,.026)
  }
  for(let i=-3;i<=3;i++){
    const z=i*5.046
    k.box(floorTint,0,.011,z,.821,.01,.821,Math.PI/4)
    for(const k of [-1,1])room.kit.box(0xa49484,k*.527,.012,z,.194,.013,.194,Math.PI/4)
  }
  overhead(room,d*.5-10.882,'Спортивная обувь','Прямо по галерее')
  overhead(room,-3.563,'Кофейня','Справа')
  overhead(room,-13.117,'Информация','Центральная стойка')
}
