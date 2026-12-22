import {counterTop,greens} from './branches.js'
import {sign} from './finish.js'
import {boards,clockFace} from './station-board.js'
import {stationLife} from './station-life.js'
import {baggage,tea,passenger,claim} from './station-props.js'

const ivory=0xf0f0ea,slate=0x323736,steel=0x9ca6a3,gold=0xc9a16d,red=0xad3636
const turn=Math.PI/2

export function terminal(room){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  const rear=-d/2,screens=[]
  // Brown seating area, cream-coloured transit lane, raised tactile border.
  for(const s of [-1,1]){
    k.box(0xdcd1ba,s*(w/2-1.11),.004,0,2.2,.007,d)
    k.box(0xd9a332,s*(w/2-2.31),.009,0,.24,.016,d)
    for(let i=0;i<4;i++)k.box(0xf3c150,s*(w/2-2.4+i*.06),.018,0,.028,.011,d)
    const col=s*5.56
    for(const m of [-1,1]){
      const zc=2.54*m
      k.box(ivory,col,h/2,zc,.392,h,.392)
      k.box(steel,col,.111,zc,.416,.222,.416)
      room.block(col,zc,.413,.413)
      k.box(slate,col,2.43,zc+.27,1.22,.69,.109)
      sign(room,col,2.43,zc+.334,1.169,.623,0,0x356681,'Рейсы',m===1?'Казань':'Волжск')
    }
    const a=rear+1.052
    screens.push([s*6.828,2.241,a+.094,2.944])
    k.box(0xe4ddca,s*6.825,1.8,a-.2,3.271,3.6,.29)
    room.block(s*6.825,a,3.29,.658)
  }
  for(let n=-2;n<=2;n++){
    const x=2.002*n
    k.box(0xf0eee4,x,.536,z,1.973,1.053,.545)
    k.box(0x676863,x,1.026,z,2,.084,.813)
    k.box(steel,x,2.27,z,1.97,.112,.131)
    k.box(ivory,x+.958,1.654,z,.096,1.24,.148)
    k.box(ivory,x,.655,z+.283,1.719,.715,.068)
    k.box(0xf8f8ef,x,2.467,z,1.968,.359,.133)
    sign(room,x,2.467,z+.073,1.85,.316,0,red,'Касса '+(n+3))
    if(n===0||n===2)counterTop(room,x-.56,1.067,z)
    else sign(room,x,1.465,z+.054,.78,.203,0,0x646967,'Перерыв')
    k.box(0xc9c6ba,x,1.791,rear+.111,1.74,2.274,.18)
    k.box(0x567985,x,1.991,rear+.208,1.305,.969,.028)
    for(let i=0;i<9;i++)k.box(0xb7c2c6,x,1.528+i*.117,rear+.239,1.309,.047,.034)
  }
  room.block(0,z,10.06,.806)
  // Two banks of linked moulded seats, with a central aisle to the cashiers.
  for(const s of [-1,1])for(let row=0;row<4;row++){
    const u=s*3.21,v=5.178-row*1.684
    k.box(steel,u,.357,v,3.31,.104,.119)
    for(const i of [-1,1]){
      k.box(ivory,u+i*1.251,.186,v,.101,.371,.12)
      k.box(ivory,u+i*1.251,.039,v,.148,.074,.713)
    }
    for(let i=0;i<6;i++){
      const x=u+(i-2.5)*.566
      k.box(0xc9d2d3,x,.441,v,.538,.064,.519)
      k.box(0xc9d2d3,x,.686,v+.275,.538,.513,.055,0,0,.121)
      k.box(0xa6b8bf,x,.693,v+.309,.061,.428,.035,0,0,.121)
    }
    room.block(u,v,3.394,.723)
  }
  for(const s of [-1,1]){
    const x=s*(w/2-.186)
    k.box(0xedd67b,x,1.807,-2,.176,1.41,3.339)
    sign(room,x-s*.092,1.83,-2,3.136,1.235,-s*turn,0xbd8b34,'Информация','Правила перевозки')
    k.box(steel,x,1.119,2,.116,2.238,1.154)
    k.box(0x828d91,x-s*.069,1.094,2,.026,2.158,1.08)
    sign(room,x-s*.109,2.455,2,1.097,.326,-s*turn,red,'Служебное')
  }
  const board=boards(room,'bus',screens)
  clockFace(room,board,0,3.091,z+.126,.674)
  const table={x:-6.828,z:rear+2.271,pov:[-6.828,2.122,rear+4.313,-6.828,2.023,rear+1.146,40]}
  const x=9.401,u=rear+1.671
  k.box(0xf4c933,x,1.774,u-.239,1.756,1.272,.174)
  sign(room,x,2.154,u-.147,1.677,.442,0,0xbf8c26,'Бюро находок')
  for(let i=0;i<4;i++){
    const a=x+(i-1.5)*.381
    k.box(ivory,a,1.63,u-.136,.321,.421,.014)
    for(let j=0;j<4;j++)k.box(steel,a,1.765-j*.047,u-.127,.266,.017,.007)
  }
  k.box(ivory,x,.479,u,1.701,.959,.738)
  k.box(slate,x,.962,u,1.782,.064,.827)
  k.box(steel,x-.473,1.096,u+.117,.421,.198,.278)
  room.block(x,u,1.789,.828)
  const pickup=claim(room,x+.201,.997,u+.214,false)
  const actor=passenger(room,28,-1.795,3.567)
  tea(room,-2.36,.476,3.506)
  baggage(room,-5.17,3.53,0x4a7263)
  passenger(room,17,2.361,1.884,0,true)
  passenger(room,13,-4.059,.192)
  passenger(room,26,3.493,5.25)
  baggage(room,5.301,5.13,0x855640,true)
  const traveller={x:actor.x,z:2.646,actor,pov:[-1.11,1.221,2.108,-1.99,1.045,3.535,36]}
  stationLife(room,{board,traveller,pickup,table})
}

function wheel(k,x,y,z,size,index,face=true){
  if(!face)return k.add('casing',index%2?0x2e2f30:0x282728,x,y,z,size,.214,size,0,0,turn)
  k.rod(0x262525,x,y,z,size,.227,size,0,0,turn)
  for(const s of [-1,1])k.rod(0x383736,x,y,z+.086*s,size*.963,.063,size*.963,0,0,turn)
  const tint=[0xa5abb1,0x797e82,0x9e8d77,0xc0c0ba][index%4]
  k.rod(tint,x,y,z+.116,size*.842,.048,size*.842,0,0,turn)
  k.rod(0x343b3c,x,y,z+.143,size*.741,.027,size*.741,0,0,turn)
  const n=5+index%4
  for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n
    k.box(tint,x+.178*size*Math.sin(a),y+.178*size*Math.cos(a),z+.163,.063,size*.399,.034,0,-a)
  }
  k.rod(tint,x,y,z+.186,.129,.054,.129,0,0,turn)
  k.rod(slate,x,y,z+.219,.063,.016,.063,0,0,turn)
}
export function tyres(room){
  const {width:w,depth:d,kit:k,zCounter:z}=room
  const wall=-d/2
  k.box(0x293d54,0,1.43,wall+.172,w,2.78,.34)
  for(const i of [0,1]){
    const y=1.279+i*.77
    k.box(0x929ca2,0,y-.349,wall+.317,w,.06,.36)
    for(let j=0;j<14;j++){
      const x=(j-6.5)*.766
      wheel(k,x,y,wall+.39,.667,j+7*i)
      k.box(0xf5ebcf,x-.152,y-.313,wall+.599,.156,.075,.017)
    }
  }
  k.box(0x2a292c,0,2.936,wall+.216,w,.846,.416)
  const labels=['Шины','Диски','63 колеса','Сервис','Хранение']
  for(let i=0;i<labels.length;i++)sign(room,(i-2)*2.141,2.943,wall+.429,2.082,.511,0,0x242326,labels[i])
  for(const s of [-1,1]){
    for(let j=0;j<2;j++){
      const x=s*(2.004+j*2.166)
      for(let i=0;i<10;i++)wheel(k,x,.678,-.514+i*.252,.801,i,false)
      for(let j of [-1,1])k.box(0x214d82,x+.231*j,.268,.619,.067,.178,2.994)
      for(const u of [-1,1]){
        k.box(0x275487,x+u*.415,.339,.619,.106,.161,3.127)
        for(let l of [-1,1])k.box(0x284873,x+u*.415,.293,.619+l*1.511,.089,.581,.102)
      }
      room.block(x,.619,.941,3.186)
    }
    const x=s*(w/2-.672)
    for(let j=0;j<3;j++){
      k.add('casing',0x2b2c2d,x,.151+j*.276,3.32,1.02,.264,1.02)
    }
    room.block(x,3.32,1.015,1.015)
  }
  k.box(0x252829,0,.443,z,3.509,.884,.821)
  k.box(gold,0,.925,z,3.616,.091,.873)
  sign(room,0,.487,z+.417,2.11,.48,0,0x303030,'63 Колеса')
  room.block(0,z,3.61,.876)
  counterTop(room,-.934,.982,z)
  greens(k,1.54,.974,z,.81)
}
