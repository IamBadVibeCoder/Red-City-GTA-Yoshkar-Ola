import {counterTop} from './branches.js'
import {sign} from './finish.js'
import {print,text} from './press.js'
const blue=0x284892,white=0xece9df,base=0xc6c5bd,sky=0x167da7
const dark=0x202c42,angle=Math.PI/2
const covers=[0x4768a1,0x7d427f,0x497953,0xd18c35,0x9f324a,0x5c99ac,0xede0c5,0xca653e]
const names=['За рулём','Хозяюшка','Огород','Утро','Караван','Рыбак','Вести','Викторина']

function paper(room,x,y,z,yaw,index,scale=1){
  const n=index%8
  print(room,'post-press'+n,96,124,(c,w,h)=>{
    c.fillStyle='#fffaed';c.fillRect(0,0,w,h)
    c.fillStyle='#'+covers[n].toString(16);c.fillRect(2,2,w-4,56)
    c.fillRect(9,65,41,20)
    text(c,names[n],w/2,16,85,'bold 17px Georgia',n===6?dark:white)
    c.fillStyle='#d3b792'
    c.beginPath();c.arc(76-5*n,57,14,0,Math.PI*2);c.fill()
    c.fillStyle='#323c4b'
    for(let i=0;i<6;i++)c.fillRect(53,76+3*i,34-4*(i%3),1.2)
    for(let i=0;i<3;i++)c.fillRect(9,99+5*i,77-11*i,2)
  },x,y,z,.191*scale,.249*scale,yaw)
}

function shelf(room,x,z,yaw,title,seed){
  const k=room.kit,c=Math.cos(yaw),s=Math.sin(yaw)
  const part=(color,u,v,y,w,h,d)=>k.box(color,x+u*c+v*s,y,z-u*s+v*c,w,h,d,yaw)
  part(base,0,-.189,1.127,1.423,2.25,.04)
  part(white,0,0,.378,1.423,.758,.437)
  part(blue,0,.19,.68,1.437,.072,.097)
  part(sky,0,0,2.12,1.437,.293,.48)
  sign(room,x+s*.242,2.12,z+c*.242,1.436,.285,yaw,sky,title)
  for(const a of [-1,1])part(0x9babb0,a*.7,0,1.371,.034,1.55,.427)
  for(let i=0;i<4;i++){
    const y=.809+.296*i
    part(0x6a899a,0,0,y,1.387,.028,.461)
    for(let j=0;j<6;j++){
      const u=(j-2.5)*.216
      part(white,u,.026,y+.139,.199,.248,.197)
      paper(room,x+.128*s+u*c,y+.139,z+.128*c-u*s,yaw,seed+j+i*5)
      part(0xe4ddbb,u,.23,y,.084,.043,.012)
    }
  }
  room.block(x,z,Math.abs(c)>.5?1.44:.5,Math.abs(c)>.5?.5:1.44)
}

function notice(room,x,z,yaw){
  const k=room.kit
  k.box(0x999e9b,x,1.64,z,1.9,1.13,.061,yaw)
  k.box(white,x-.031,1.64,z,1.87,1.09,.028,yaw)
  sign(room,x-.049,2.067,z,1.856,.19,yaw,blue,'Почта России')
  for(let i=0;i<6;i++)for(let row=0;row<2;row++)paper(room,x-.05,1.336+row*.416,z+(i-2.5)*.301,yaw,i+row*4,1.48)
}

export function postOffice(room){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  const {settlement,code}=room.profile
  const side=w*.5,back=-d*.5
  const post=1.148
  for(const s of [-1,1]){
    k.box(blue,s*(side-.029),h-.148,0,.058,.282,d)
    k.box(blue,s*(side-.029),.71,0,.058,.09,d)
    k.box(0xb9bdb8,s*2.15,1.49,back+.118,1.912,1.214,.202)
    for(let i=0;i<4;i++){
      const y=1.068+i*.289
      k.box(0xd9d8d1,s*2.15,y,back+.238,1.883,.018,.128)
      if(settlement)for(let j=-2;j<=2;j++){
        if((j+2*i+s)%4===0)continue
        const x=s*2.15+j*.353,dy=.168+.024*((j+2+i)%4)
        k.box(i%2?0xa57c59:0xb7946d,x,y+.012+dy/2,back+.245,.32,dy,.148)
        k.box(white,x+.066,y+.086,back+.323,.114,.069,.009)
      }
    }
  }
  k.box(blue,0,h-.148,back+.04,w,.282,.088)
  k.box(0xd5d3c8,post,h*.5,z,.469,h,.52)
  k.box(blue,post,h-.236,z,.481,.463,.53)
  for(let i=0;i<3;i++)paper(room,post,1.068+i*.396,z+.264,0,3*i+1,1.32)
  room.block(post,z,.5,.56)
  shelf(room,-1.92,z+.1,0,'ПЕЧАТНАЯ ПРОДУКЦИЯ',2)
  shelf(room,-side+.346,z+1.068,angle,'ПЕРИОДИКА',4)
  shelf(room,-side+.346,z+2.505,angle,'ОТКРЫТКИ',1)
  shelf(room,side-.346,z+1.016,-angle,'КАНЦТОВАРЫ',4)
  notice(room,side-.09,z+2.903,-angle)
  // Two open service windows share a counter, with a square pier between them.
  for(const [x,n,w0] of [[-.17,2,2.1],[2.233,3,1.614]]){
    k.box(0x9b9c9b,x,.052,z,w0-.055,.104,.579)
    k.box(base,x,.557,z,w0,.968,.654)
    k.box(blue,x,.68,z+.336,w0,.072,.062)
    k.box(blue,x,1.028,z,w0+.023,.067,.75)
    k.box(white,x,1.069,z,w0-.035,.013,.696)
    counterTop(room,x-.486,1.08,z)
    for(let i=0;i<4;i++)k.box(i%2?white:0xbfc6bf,x+.475,1.079+i*.026,z+.12,.257,.025,.167,i*.087)
    const pole=x-w0/2+.033
    k.box(0x92a4b8,pole,1.977,z,.038,1.857,.042)
    k.box(sky,pole+.21,2.106,z,.416,.337,.059)
    sign(room,pole+.21,2.108,z+.031,.389,.326,0,sky,String(settlement?n-1:n))
    if(n===3)k.box(0x768895,x,.51,z-.624,.518,1.019,.06)
    room.block(x,z,w0,.769)
  }
  const labelY=settlement?2.45:1.261
  k.box(blue,-.249,labelY,back+.076,1.427,.601,.142)
  sign(room,-.249,labelY,back+.151,1.391,.564,0,blue,settlement||'Медведево','ОТДЕЛЕНИЕ '+code)
  // Forms desk next to the notice board and a hanging pen.
  k.box(base,side-.33,.45,z+2.903,.439,.885,1.631)
  k.box(blue,side-.365,.947,z+2.903,.612,.06,1.791)
  room.block(side-.365,z+2.903,.658,1.788)
  for(let i=0;i<3;i++)k.box(white,side-.367,1.002,z+2.5+.386*i,.292,.047,.237,-angle)
  k.rod(dark,side-.605,.984,z+2.97,.012,.162,.012,0,0,angle)
}
