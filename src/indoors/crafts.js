import {autumn} from './graphics.js'
import {sign} from './finish.js'
import {print,text} from './press.js'

const pine=0xcca06a,bark=0x996543,steel=0x343a43,linen=0xf3ebd5
const dyes=[0xe58146,0x307668,0xae3541,0x467e9e,0xe3b752,0x59527a]
const right=-Math.PI*.5

function ribbon(room,x,y,z,w,h,yaw,red=true){
  print(room,'stitch'+red,320,44,(c,W,H)=>{
    c.fillStyle=red?'#f2e6d1':'#4b4c52';c.fillRect(0,0,W,H)
    c.fillStyle=red?'#b02c37':'#e5e9e7'
    for(let i=0;i<80;i++)for(let j=-5;j<=5;j++){
      const n=Math.abs(i%10-5)+Math.abs(j)
      if(n===4||n===1||n===7||Math.abs(j)===5&&i%2===0)c.fillRect(i*4,20+j*4,4,4)
    }
  },x,y,z,w,h,yaw)
}

function glazing(room){
  const {kit:k,width:w,depth:d}=room
  const side=w*.5,edge=d*.5
  const window=(x,z,l,a,i,door=false)=>{
    const dx=Math.sin(a),dz=Math.cos(a)
    k.box(steel,x,1.43,z,l,2.85,.102,a)
    k.box(0xd8d8d1,x+dx*.064,1.45,z+dz*.064,l-.104,2.71,.045,a)
    autumn(room,x+dx*.092,1.43,z+dz*.092,l-.19,2.54,i%2?1:-1,a)
    k.box(0xe4e1d6,x+dx*.102,1.23,z+dz*.102,l-.15,.077,.034,a)
    if(door){
      k.box(0xdee0dd,x+dx*.121,2.32,z+dz*.121,l-.06,.09,.036,a)
      k.box(steel,x+dx*.16,1.14,z-i*.32,.043,.461,.062,a)
    }
  }
  for(const s of [-1,1]){
    window(side-.063,s*.48,.96,right,s,true)
    const span=(edge-1)/3
    for(let i=0;i<3;i++)window(side-.063,s*(1+span*(i+.5)),span,right,i)
    window(s*w*.246,edge-.065,w*.493,Math.PI,s)
    const px=side-.22,pz=s*(edge-1.11)
    k.box(0xc9cbc5,px,.37,pz,.197,.54,1.56)
    for(let i=0;i<21;i++)k.box(0xe3e2d9,px-.101,.37,pz-.71+i*.071,.058,.489,.048)
    k.rod(0xe1e0db,px,.25,pz-s*.859,.039,.187,.039,0,0,Math.PI/2)
    room.block(px,pz,.28,1.64)
  }
  sign(room,side-.219,2.61,0,1.05,.284,right,0x176642,'Выход')
  k.box(0x343336,side-.85,.012,0,1.35,.024,1.77)
  for(let i=0;i<11;i++)k.box(0x585756,side-.85,.026,(i-5)*.15,1.18,.006,.056)
}

function handcraft(k,x,y,z,i){
  const color=dyes[i%6]
  if(i%3===0){
    // Painted ceramic cats with upright ears and two feet.
    k.ball(color,x,y+.086,z,.143,.199,.151)
    k.ball(color,x,y+.184,z,.155,.132,.155)
    for(const s of [-1,1]){
      k.flare(color,x+s*.051,y+.237,z,.051,.056,.055,0,s*.276)
      k.ball(0x28252b,x+.067,y+.187,z+s*.026,.018,.024,.014)
      k.ball(linen,x+.025,y+.022,z+s*.038,.1,.047,.061)
    }
    k.ball(linen,x+.061,y+.101,z,.031,.067,.067)
    k.ball(0xb13635,x+.083,y+.171,z,.023,.02,.026)
  }else if(i%3===1){
    const h=.125+(i%7)*.014
    k.rod(i%2?pine:bark,x,y+h/2,z,.138,h,.138)
    k.rod(bark,x,y+h+.008,z,.149,.019,.149)
    k.rod(pine,x,y+h+.027,z,.046,.023,.046)
    for(const s of [-1,1])k.rod(color,x,y+h/2+s*.028,z,.142,.019,.142)
  }else{
    k.rod(bark,x,y+.027,z,.11,.053,.108)
    k.ball(color,x,y+.101,z,.161,.165,.161)
    k.rod(color,x,y+.177,z,.089,.129,.089)
    k.rod(linen,x,y+.216,z,.093,.017,.093)
    k.rod(bark,x,y+.243,z,.117,.012,.117)
    k.rod(0x38252a,x,y+.25,z,.086,.005,.086)
  }
}
function rack(room,x,z,num){
  const {kit:k}=room
  k.box(0xd5b98f,x-.19,1.12,z,.042,2.18,1.32)
  k.box(bark,x,.21,z,.417,.412,1.32)
  for(const s of [-1,1])k.box(pine,x,1.12,z+s*.641,.421,2.22,.043)
  for(let row=0;row<6;row++){
    const y=.43+.357*row
    k.box(pine,x,y,z,.437,.028,1.32)
    k.lamp(0xffdfac,x+.14,y-.016,z,.031,.009,1.24)
    if(row===5)break
    for(let i=0;i<6;i++){
      const pos=z+(i-2.5)*.201,j=num*30+6*row+i
      if(row===1&&num%2===1){
        k.box(dyes[j%6],x,y+.114,pos,.122,.207,.18)
        ribbon(room,x+.064,y+.12,pos,.18,.041,-right)
      }else handcraft(k,x+.04,y+.014,pos,j)
      if(i%2===0)k.box(linen,x+.221,y-.016,pos,.015,.048,.095)
    }
  }
  k.box(0x653c32,x,2.438,z,.411,.365,1.31)
  sign(room,x+.209,2.44,z,1.284,.338,-right,0x653c32,['Керамика','Береста','Игрушки','Подарки','Текстиль'][num])
  ribbon(room,x+.212,2.28,z,1.293,.068,-right)
  room.block(x,z,.486,1.36)
}

export function crafts(room){
  const {width:w,depth:d,kit:k,zCounter:z}=room
  glazing(room)
  const left=-w*.5
  for(let i=0;i<5;i++)rack(room,left+.298,z+.858+i*1.35,i)
  const end=-d*.5
  k.box(0x535861,0,1.37,end+.084,w-.13,2.74,.116)
  k.box(0xf4eee2,0,1.36,end+.156,w-.35,2.41,.054)
  sign(room,0,2.26,end+.2,w-.45,.551,0,0x9a3035,'Марийские сувениры','Йошкар-Ола')
  ribbon(room,0,1.875,end+.189,w-.45,.174,0,false)
  k.box(bark,0,.485,z,2.21,.97,.673)
  k.box(pine,0,.977,z,2.28,.071,.79)
  for(let i=0;i<20;i++)k.box(i%2===0?0xc19467:0xcda677,(i-9.5)*.109,.521,z+.346,.101,.833,.029)
  ribbon(room,0,.79,z+.365,2.18,.2,0)
  k.box(steel,-.618,1.063,z,.277,.083,.194)
  k.box(steel,-.618,1.153,z,.052,.273,.072)
  k.box(steel,-.618,1.344,z,.471,.313,.054)
  for(let i=0;i<4;i++)k.box(dyes[i],.023,1.034+i*.043,z+.091,.24,.039,.28,i*.066)
  for(let i=0;i<3;i++)handcraft(k,.402+.214*i,1.012,z+.11,i+3)
  room.block(0,z,2.28,.79)
}
