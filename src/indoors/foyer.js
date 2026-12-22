import {mezzanine} from './mezzanine.js'
import {print,text} from './press.js'
import {sign} from './finish.js'

const pi=Math.PI, cream=0xf5ebdf,gold=0xad874d,walnut=0x5d3527,emerald=0x23443c
function history(c,w,h,year){
  c.fillStyle='#be9e82'
  c.fillRect(0,0,w,h)
  text(c,year+' г.',w/2,20,127,'bold 24px Georgia','#fff0d6')
  let seed=year
  const dice=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
  for(let i=0;i<15;i++){
    const x=(i%3)*57+7,y=42+Math.floor(i/3)*49
    if(dice()<.305){
      c.fillStyle=dice()<.5?'#cebb9d':'#e5d5b9'
      c.fillRect(x,y,49,42)
      for(let j=0;j<7;j++){
        c.fillStyle='#544236';c.fillRect(x+5,y+5+j*5.2,32+dice()*9,j===0?2:1)
      }
    }else{
      c.fillStyle='#332b2a';c.fillRect(x,y,49,42)
      for(let j=0;j<3+dice()*4;j++){
        c.fillStyle=dice()<.5?'#6a625c':'#b0a698'
        const a=x+6+dice()*36,b=y+5+dice()*15
        c.fillRect(a-5,b+6,10,20)
        c.fillStyle='#e3daca';c.beginPath();c.arc(a,b+2,3.8,0,2*pi);c.fill()
      }
    }
  }
}
function chandelier(k,x,z,ceiling){
  const y=ceiling-1.11
  k.rod(0x48322a,x,ceiling-.079,z,.27,.15,.27)
  for(let i=0;i<24;i++){
    const a=pi*i/12,c=Math.cos(a),s=Math.sin(a)
    k.box(0x664638,x+c*.803,y,z+s*.803,.06,.142,.227,-a)
    k.box(gold,x+c*.803,y-.063,z+s*.803,.071,.02,.227,-a)
    if(i%3===0)k.rod(0x83684f,x+c*.642,y+.52,z+s*.642,.02,1.19,.02,-a,.293)
    k.rod(0x927055,x+c*1.173,y,z+s*1.173,.03,.77,.03,-a,pi/2)
    for(const radius of [1.01,1.52]){
      const px=x+c*radius,pz=z+s*radius
      k.rod(0x745d46,px,y,pz,.031,.358,.031)
      k.ball(gold,px,y+.125,pz,.135,.133,.135)
      k.ball(i%4===0?0xffdda7:0xfff0d7,px,y-.19,pz,.202,.202,.202,0,0,0,false)
    }
  }
}
function piano(room,level,x,z){
  const k=room.kit,y=level.rise
  const ivory=0xf5f2e9
  k.box(ivory,x,y+.696,z-.359,1.54,.18,.773)
  k.box(ivory,x-.31,y+.775,z-1.285,.92,.289,1.151)
  k.rod(ivory,x-.31,y+.775,z-1.865,.92,.289,.79)
  k.box(ivory,x+.368,y+.779,z-.804,.81,.294,.772)
  k.box(gold,x,y+.941,z-.766,1.467,.033,.917)
  for(let i=0;i<33;i++)k.box(0xddba73,x-.614+.0374*i,y+.96,z-.74,.014,.006,.872)
  k.box(0xfffff8,x-.055,y+1.388,z-1.081,1.711,.066,1.657,0,.532)
  k.rod(0x7d573c,x+.552,y+1.308,z-.502,.034,.967,.034,0,-.116)
  k.box(0xf7f0e2,x,y+.908,z-.376,.711,.361,.076,0,0,-.265)
  k.box(0x83562d,x,y+.742,z-.266,.81,.036,.152)
  for(const s of [-1,1]){
    k.box(ivory,x+.72*s,y+.75,z-.16,.112,.129,.333)
    k.box(ivory,x+.66*s,y+.365,z-.21,.109,.639,.103)
    k.rod(gold,x+.66*s,y+.057,z-.21,.133,.1,.132)
    k.box(ivory,x+.271*s,y+.241,z+.5,.06,.47,.288)
  }
  k.box(ivory,x-.259,y+.32,z-1.878,.116,.65,.116)
  k.box(ivory,x,y+.467,z+.511,.742,.109,.391)
  for(let i=0;i<52;i++){
    const px=x-.641+i*.025
    k.box(ivory,px,y+.799,z-.117,.0237,.04,.173)
    if(![1,4,8].includes(i%7))k.box(0x261d1e,px+.011,y+.835,z-.163,.015,.038,.103)
  }
  level.block(x,z-.979,1.632,2.371)
  level.block(x,z+.511,.78,.42)
  level.piano={x,z:z+1.031,ground:y}
}
function wardrobe(room){
  const k=room.kit,z=room.zCounter
  k.box(0x996c49,6.53,1.47,z-1.8,9.614,3,.18)
  k.box(0x805b49,6.491,.095,z,9.664,.178,.664)
  k.box(cream,6.491,.538,z,9.669,.785,.663)
  k.box(emerald,6.491,.941,z,9.674,.09,.799)
  room.block(6.491,z,9.674,.821)
  for(let i=0;i<=10;i++){
    const a=pi*i/20,x=11.265+.637*Math.sin(a),dz=z-.637+.637*Math.cos(a)
    for(const [color,y,h] of [[cream,.466,.94],[walnut,.071,.145],[emerald,.949,.095]])
      k.box(color,x,y,dz,.174,h,.703,a)
  }
  room.block(11.708,z-.313,1.126,1.341)
  for(let j=0;j<9;j++){
    const x=2.383+1.009*j
    k.rod(0xa6a7a5,x,2.15,z-.945,.033,2.3,.033)
    k.box(0xe4cdad,x,2.19,z-.735,.319,.183,.035)
    print(room,'n'+j,56,30,(c,w,h)=>{
      c.fillStyle='#f1d8ae';c.fillRect(0,0,w,h)
      text(c,100+j*10,w/2,h/2,w-5,'bold 22px Arial','#3c2616')
    },x,2.19,z-.711,.304,.163)
    k.rod(0xfff8ea,x,3.217,z-.763,.222,.036,.222,0,0,0,false)
    for(let i=0;i<6;i++)k.box(0xbb976a,x+.138*i-.347,1.836,z-1.06,.029,.035,.583)
    if(j%3!==1)for(let i=0;i<3;i++){
      const colour=[0x724641,0x3c353d,0x1d3242,0xa48d68][(i+j)%4]
      k.box(colour,x+.173*i-.27,1.306,z-1.06,.139,.884,.544)
      k.ball(colour,x+.173*i-.27,1.714,z-1.06,.172,.31,.567)
    }
  }
  k.box(0xc0ad98,6.31,2.82,z+.12,9.751,.377,.155)
  sign(room,6.32,2.82,z+.211,2.598,.362,0,0x503b31,'Гардероб')
}
function tickets(room){
  const k=room.kit,z=room.zCounter
  k.box(walnut,0,.463,z,3.146,.926,.641)
  k.box(0xd0b698,0,.547,z+.307,3.14,.716,.079)
  k.box(emerald,0,.952,z,3.281,.097,.823)
  k.box(walnut,0,1.901,z+.138,3.162,.109,.167)
  for(const x of [-1.527,-.534,.787,1.527]){
    k.box(gold,x,1.926,z+.138,.066,1.938,.168)
  }
  k.box(0x5d292f,0,2.569,z+.138,3.168,.562,.193)
  sign(room,0,2.569,z+.241,3.128,.515,0,0x642834,'Театральная касса')
  k.ball(0x203142,-.56,1.11,z+.18,.18,.19,.198)
  k.box(0x46363b,-.722,1.184,z,.339,.251,.161)
  k.box(0x19283b,.786,1.074,z+.146,.133,.138,.213)
  sign(room,0,.548,z+.351,2.91,.641,0,0x552c30,'По счётчику','Комедия в один звонок')
  room.block(0,z,3.281,.823)
}
export function foyer(room){
  const k=room.kit,h=room.height,w=room.width,d=room.depth
  const upper=mezzanine(room,{x:-8.05,width:3.26,start:3.305,end:-3.295,rise:3.51,count:22,
    left:-5.02,right:6.44,near:3.159,far:-2.916})
  upper.doors=[]
  wardrobe(room)
  tickets(room)
  for(const s of [-1,1]){
    for(let i=0;i<7;i++){
      const z=1.69*(i-3),x=s*(w/2-.133)
      for(let y=.46;y<h-.39;y+=.93)
        k.box(i%2?0xc6a78e:0xd9bba1,x,y,z,.187,.922,1.671)
      if(i===2)continue
      const year=1986+i+(s+1)*3
      print(room,'archives'+year,179,287,(c,w,h)=>history(c,w,h,year),
        x-s*.113,upper.rise+1.669,z,1.406,2.273,-s*pi/2)
    }
    const cx=s*Math.min(4.09,w*.16),cz=.678
    k.rod(0x714734,cx,.134,cz,2.252,.269,2.252)
    k.rod(0xf6e8d6,cx,.264,cz,2.324,.258,2.324)
    k.rod(walnut,cx,.452,cz,2.392,.116,2.392)
    k.rod(0xe9dbc9,cx,1.946,cz,.907,3.892,.907)
    k.rod(gold,cx,3.784,cz,1.044,.253,1.044)
    k.rod(cream,cx,5.691,cz,.858,3.765,.858)
    room.block(cx,cz,2.393,2.393)
    // The suspended lights in the double-height atrium and the marble trim.
    chandelier(k,s*2.365,.037,h)
    for(let i=0;i<9;i++){
      const x=s*(.757+i*1.333)
      k.box(0x9ca6a8,x,5.235,d/2+.01,1.344,3.384,.161)
      for(let j=0;j<7;j++)k.rod(j%2?0xe1d8ce:0xf2eee6,x-.562+j*.192,5.24,d/2-.16,.254,3.346,.127)
      k.box(0x80584a,x+.648,5.415,d/2-.258,.102,3.473,.106)
    }
    for(let i=0;i<4;i++){
      const x=s*(2.461+2.608*i)
      k.box(0xdac0a4,x,upper.rise+1.67,-d/2+.103,2.585,3.207,.182)
      k.box(0x63372a,x,upper.rise+1.199,-d/2+.213,1.865,2.403,.132)
      for(const side of [-1,1]){
        k.box(0x8e5e47,x+side*.464,upper.rise+1.212,-d/2+.292,.899,2.338,.044)
        k.box(gold,x+side*.13,upper.rise+1.145,-d/2+.337,.054,.442,.054)
      }
      upper.doors.push({x,z:-d/2+.786,ground:upper.rise})
      sign(room,x,upper.rise+2.606,-d/2+.254,1.359,.244,0,0x694637,'Партер')
    }

  }
  for(let i=-14;i<=14;i++)for(let j=-7;j<=7;j++){
    const x=i*.819,z=j*.819
    if(i%3===0&&j%3===0){
      k.rod(0xcbbfab,x,h-.035,z,.355,.043,.355)
      k.rod(0xfff1de,x,h-.061,z,.303,.039,.303,0,0,0,false)
    }else{
      print(room,'coffer',64,64,(ctx,w,h)=>{
        ctx.fillStyle='#f3eee6'
        ctx.fillRect(0,0,w,h)
        const g=ctx.createRadialGradient(31,35,3,33,30,16)
        g.addColorStop(0,'#e6e1d7');g.addColorStop(.7,'#e8e4dc');g.addColorStop(.84,'#c7c1bc');g.addColorStop(1,'#faf6f0')
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(32,32,16,0,pi*2);ctx.fill()
      },x,h-.016,z,.792,.792,0,true,pi*.5)
    }
  }
  sign(room,-8.029,3.336,3.346,2.432,.199,0,0x63443b,'Верхнее фойе')
  piano(room,upper,.34,-4.717)
}
