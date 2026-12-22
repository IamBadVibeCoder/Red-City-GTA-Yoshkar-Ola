import {print,text} from './press.js'
import {sign} from './finish.js'
import {rect} from './food-print.js'
import {bakery,espresso,register,pendant,steel,black,ivory} from './food-display.js'

const red=0xc51f2b,green=0x70a432,maple=0xe0ba8a
const hues=[0x629f66,0xe9122c,0x1485af,0xeeb641,0x375692,0xa6c452,0xc3406b,0x7d4835]
const products=[
  ['Молоко','Сливки','Ряженка','Кефир','Йогурт','Сметана','Творог','Сырок'],
  ['Морс','Сок','Яблоко','Вода','Мята','Груша','Чай','Тархун'],
  ['Кофе','Греча','Рис','Пшено','Сахар','Мука','Каша','Чай'],
  ['Мыло','Шампунь','Порошок','Гель','Бальзам','Паста','Пена','Щётки'],
  ['Зефир','Конфеты','Пряники','Какао','Вафли','Халва','Печенье','Мармелад'],
]
const labels=['Молочные продукты','Напитки','Бакалея','Для дома','Сладости']
const y90=Math.PI/2

// One illustrated facing per bay on a shared atlas. Shelf edges, the depth
// of cartons, fridge mullions and handles remain physical obstructions.
export function stock(room,x,z,length,side,kind,fridge=false,rows=4){
  const k=room.kit,step=fridge?.356:.355,w=fridge?.58:.426
  const bays=Math.max(1,Math.ceil(length/1.94))
  const dy=step*rows,h=dy+.26
  const near=x-side*w*.5
  k.box(fridge?0x3d474e:ivory,x,h/2,z,w,h,length)
  for(let j=0;j<=rows;j++){
    const y=.18+step*j
    k.box(0xd6d9d4,near,y,z,.106,.042,length)
    k.box(fridge?0x8c9498:red,near-side*.059,y,z,.016,.018,length)
  }
  for(let i=0;i<bays;i++){
    const b=z+length*((i+.5)/bays-.5)
    const type=kind
    const lx=length/bays-.051
    if(fridge){
      k.box(steel,near-side*.07,h*.5,b+lx*.5,.109,h,.089)
      k.lamp(0xdefff9,near-side*.094,h*.5,b+lx*.5-.056,.03,h-.09,.019)
      k.box(steel,near-side*.18,1.08,b+lx*.446,.042,.56,.052)
      for(const s of [-1,1])k.box(steel,near-side*.133,1.08+.247*s,b+lx*.446,.105,.042,.052)
    }else{
      k.box(steel,near-side*.03,h/2,b+lx*.5,.1,h,.036)
    }
    for(let j=0;j<rows;j++){
      const index=(j*3+i*5+type)%8
      const yy=.18+step*(j+.5)
      const id=(index+j)%3
      k.box(hues[index],near-side*.022,yy,b,.038,.29,lx)
      print(room,'stock'+type+id,406,88,(ctx,W,H)=>{
        rect(ctx,0x323836,0,0,W,H)
        const cols=type<2?11:8,cell=W/cols
        for(let l=0;l<cols;l++){
          const a=Math.floor(l/3),ii=(id*2+a)%8,c=hues[(ii+3*type)%8]
          const narrow=type===1||type===3
          const color=type===0?0xf9f1e4:c
          const x=l*cell,y=narrow?16:6+(a*7)%14
          if(narrow){
            rect(ctx,c,x+cell*.27,y-9,cell*.46,9)
            rect(ctx,ivory,x+cell*.321,y-14,cell*.356,5)
          }
          rect(ctx,color,x+1,y,cell-2,H-y-9)
          rect(ctx,'#ffffff3d',x+cell*.094,y,cell*.074,H-y-13)
          rect(ctx,type===0?c:ivory,x+2,y+13,cell-4,17)
          text(ctx,products[type][ii],x+cell*.5,y+22,cell-6,'bold 12px Arial',type===0?ivory:0x15141b)
          rect(ctx,type===0?c:0xecce77,x+cell*.36,y+39,cell*.28,9)
          rect(ctx,'#00000028',x+cell-4,y,3,H-y-13)
          if(l%3===1){
            rect(ctx,l===1?0xfedb50:ivory,x+3,H-13,cell-6,13)
            text(ctx,''+(39+ii*17),x+cell*.5,H-6,cell-11,'bold 10px Arial',black)
          }
        }
      },near-side*.049,yy,b,lx,step-.033,-side*y90)
    }
  }
}

function carton(room,x,y,z,kind,product){
  const k=room.kit,c=hues[product]
  k.box(c,x,y,z,.17,.266,.144)
  print(room,'carton'+kind+product,92,122,(ctx,W,H)=>{
    rect(ctx,ivory,0,0,W,H)
    rect(ctx,c,0,0,W,30)
    text(ctx,'ВЫБОР',W/2,16,76,'bold 14px Arial')
    text(ctx,products[kind][product],W/2,52,84,'bold 21px Arial',0x2d2d37)
    for(let i=0;i<5;i++){
      ctx.fillStyle=kind===2?'#cf9633':'#739747'
      ctx.beginPath()
      ctx.ellipse(26+i*10,74+6*(i%2),4,10,i*.64,0,Math.PI*2)
      ctx.fill()
    }
    rect(ctx,c,0,H-26,W,26)
    text(ctx,kind===1?'0,5 л':(2+product)*100+' г',W/2,H-13,76,'bold 14px Arial')
  },x,y,z+.074,.155,.237)
}

function produce(room,x,z,len,seed){
  const k=room.kit
  room.block(x,z,1.19,len)
  k.box(0x484739,x,.327,z,1.15,.654,len-.054)
  k.box(maple,x,.651,z,1.2,.045,len)
  const n=Math.max(2,Math.min(4,Math.round(len/.76)))
  for(let i=0;i<n;i++)for(const s of [-1,1]){
    const a=x+s*.286,b=z+len*((i+.5)/n-.5)
    k.box(0x3e5b34,a,.741,b,.555,.166,len/n-.035)
    const c=[0x9ec737,0xc42f19,0xe8a338,0xdafb68,0x69904b,0xce6532][(i+(s===1?2:0)+seed)%6]
    for(let row=0;row<5;row++)for(let j=0;j<4;j++)k.ball(c,a+(j-1.5)*.117,.842+.022*((row+j)%3),b+(row-2)*(len/n-.092)/5,.137,.139,.157)
    k.box(0xfbe9bc,a+s*.283,.748,b,.014,.096,.164)
  }
  for(const s of [-1,1])k.box(steel,x,1.41,z+s*len*.44,.054,1.38,.054)
  k.box(green,x,2.025,z,1.282,.294,len)
  sign(room,x,2.025,z+len/2+.011,1.237,.264,0,green,'Фрукты и овощи')
}

function cafe(room,x,z,len){
  const k=room.kit
  k.box(green,x+1.12,1.59,z,.107,2.96,len+.3)
  k.box(0xae2737,x+.68,.283,z,.72,.56,len)
  k.box(0xa41f32,x+.952,.855,z,.198,.762,len)
  sign(room,x+1.055,1.98,z,len-.45,.47,-y90,0x598632,'Кафе')
  room.block(x+.68,z,.82,len)
  const n=Math.max(1,Math.floor(len/1.36))
  for(let i=0;i<n;i++){
    const b=z+len*((i+.5)/n-.5)
    k.rod(black,x-.287,.041,b,.537,.061,.537)
    k.rod(black,x-.287,.412,b,.075,.775,.075)
    k.box(maple,x-.287,.821,b,.737,.054,.784)
    room.block(x-.287,b,.76,.81)
    pendant(k,x-.287,room.height,b,ivory,2.01)
  }
}

function checkout(room){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  const size=Math.min(6.7,w*.52)
  room.block(0,z,size,.91)
  k.box(maple,0,.487,z,size,.974,.88)
  k.box(0x57524b,0,.103,z+.029,size,.168,.893)
  k.box(0xd9d4c9,0,1.02,z,size+.07,.093,.956)
  k.box(black,-.725,1.077,z,1.04,.018,.48)
  k.box(red,.07,.545,z+.442,1.191,.482,.017)
  sign(room,.07,.545,z+.463,1.136,.376,0,red,'Магнит')
  register(k,.326,1.067,z)
  for(let i=0;i<5;i++){
    const a=.1+i*.054
    k.box(i%2?red:ivory,a,1.166,z+.31,.051,.172,.037)
  }
  const span=Math.min(2.1,size*.221)
  if(size>4.45){
    bakery(room,size*.5-span*.5-.024,1.075,z,span,2,false,false)
    espresso(k,-size*.5+.421,1.067,z,black)
  }
  const y=Math.min(h-.326,3.126)
  k.box(black,0,y+.021,z,size+.064,.128,1.547)
  for(let i=0;i<9;i++)k.box(maple,0,y-.082,z+(i-4)*.169,size+.106,.168,.097)
  for(const s of [-1,1])k.box(steel,s*size*.43,(h+y)/2,z,.046,h-y,.047)
  k.box(green,0,y-.182,z+.804,2.328,.421,.084)
  sign(room,0,y-.182,z+.855,2.276,.371,0,green,'Готовая еда')
  k.box(red,0,1.85,-d/2+.035,size,.76,.056)
  sign(room,0,1.85,-d/2+.07,Math.min(3.21,size-.123),.642,0,red,'Магнит')
}

export function supermarket(room,seed){
  const {kit:k,width:w,depth:d,height:h}=room
  const left=-w/2,right=w/2,back=-d/2
  checkout(room)
  const len=d-2.36
  for(const s of [-1,1]){
    const span=s<0?len*.56:len*.54
    const center=back+1.18+span/2
    const x=s*(w/2-.386)
    stock(room,x,center,span,s,s<0?0:1,true,6)
    room.block(x,center,1.02,span)
    k.box(0x5c4645,x,2.642,center,.772,.558,span)
    sign(room,x-s*.413,2.642,center,Math.min(4.09,span-.1),.473,-s*y90,red,s<0?'Молоко и сыры':'Напитки')
    const rem=len-span-.081
    if(s===1&&rem>3.1&&w>12)cafe(room,right-1.258,center+span*.5+rem*.5+.049,rem)
    else{
      const z=center+span*.5+rem*.5+.08
      stock(room,x,z,rem,s,s===1?3:2,false,5)
      room.block(x,z,.798,rem)
    }
  }
  const available=d-6.38,cols=Math.min(5,Math.max(1,Math.floor((w/2-2.119)/3.176)))
  const gap=(w/2-2.824)/cols
  const count=available>9?2:1,span=(available-1.777*(count-1))/count
  for(const side of [-1,1]){
    for(let i=0;i<cols;i++){
      const x=side*gap*(i+.739)
      const kind=(seed+3*i+(side>0?2:1))%5
      for(let j=0;j<count;j++){
        const z=back+3.981+span/2+j*(span+1.777)
        if(i===0&&side===-1&&j===count-1){
          produce(room,x,z,Math.min(3.92,span),seed)
          continue
        }
        room.block(x,z,1.116,span)
        k.box(0xd7d1c4,x,.917,z,.975,1.834,span)
        for(const s of [-1,1])stock(room,x-s*.31,z,span,s,kind,false,5)
        k.box(ivory,x,.982,z+span*.5+.016,1.075,1.916,.065)
        k.box(green,x,1.696,z+span*.5+.057,1.08,.382,.061)
        sign(room,x,1.696,z+span*.5+.095,1.024,.329,0,green,labels[kind])
        for(let shelf=0;shelf<3;shelf++){
          k.box(steel,x,.286+.391*shelf,z+span*.5+.135,1.078,.05,.251)
          for(let l=0;l<5;l++){
            const a=x+(l-2)*.188
            carton(room,a,.443+.391*shelf,z+span*.5+.154,kind,(seed+l+shelf)%8)
          }
        }
      }
    }
  }
  const n=Math.max(2,Math.floor(w/4.15))
  for(let i=0;i<n;i++){
    const x=left+w*((i+.5)/n)
    k.box(0x706f6c,x,h-.213,0,.151,.198,d)
    for(let j=0;j<Math.ceil(d/4);j++)k.lamp(0xfefff6,x,h-.338,back+(j+.5)*d/Math.ceil(d/4),.266,.057,1.795)
  }
}
