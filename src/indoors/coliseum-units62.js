import {display,desk} from './retail-fixtures.js'
import {marker} from './essen-displays54.js'
import {bakery,espresso} from './food-display.js'
import {seat} from './food-seats.js'
import {text} from './press.js'

const bronze=0x87523b,ebony=0x312c29,green=0x326b4d,pale=0xe7ede3,gold=0xeac079,
  brown=0x633626,white=0xf5f2e9,both=[-1,1],half=Math.PI/2

function lockers(r,x,z){
  const k=display(r,x,z)
  k.box(green,0,1.065,0,1.664,2.126,.523)
  k.block(0,.026,1.697,.635)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const u=(i-1.5)*.406,y=.369+.494*j
    k.box(pale,u,y,.267,.389,.476,.034)
    k.box(0xb9bfb7,u-.121,y,.307,.042,.085,.037)
    k.box(ebony,u-.117,y,.333,.011,.036,.021)
    k.box(0x758680,u+.154,y+.196,.291,.037,.027,.014)
  }
  k.box(white,0,2.15,0,1.687,.064,.589)
  for(const s of both){
    k.rod(0xa9826a,s*.444,2.263,0,.207,.181,.207)
    for(let i=-1;i<=1;i++)k.ball(i?0x749343:0x60884c,s*.444+i*.128,2.418-i*i*.064,0,.235,.268,.231)
  }
}
function bookSign(f,plus,y,z,width){
  const label=plus?'Книга +':'ДОМ КНИГИ'
  const note=plus?'КНИЖНО-КАНЦЕЛЯРСКИЙ МАГАЗИН':'КНИГОПОРТ'
  const shade=plus?ebony:green
  f.box(shade,0,y,z,width,.793,.083)
  f.label('book-brand62'+label,472,118,(g,W,H)=>{
    g.fillStyle=plus?'#232325':'#285740'
    g.fillRect(0,0,W,H)
    text(g,label,W/2,43,W*.829,plus?'italic 74px Georgia':'bold 62px Arial',plus?gold:white)
    text(g,note,W*.5,92,W*.898,'bold 19px sans-serif',white)
  },0,y,z+.046,width-.094,.784,false)
}
export function coliseumBooks62(r,shelves,title){
  const {height:h,depth:d,width:w,kit:k}=r
  const {code,accent}=r.retailStyle
  const plus=code==='plus62',u=w*.5,back=-d*.5
  const rear=display(r,0,back+.069)
  shelves(r,rear,w-1.514,1,code)
  bookSign(rear,plus,h-.494,.449,plus?3.261:3.595)
  desk(r,accent,plus?bronze:white,2.739)
  for(const s of both){
    const f=display(r,s*(u-.063),0,-s*half)
    const length=d-1.14
    shelves(r,f,length,s<0?4:11,code,s===1)
    title(f,0,2.577,.347,3.862,s>0?'КАНЦТОВАРЫ':'ХУДОЖЕСТВЕННАЯ ЛИТЕРАТУРА',accent)
    const island=display(r,s*(plus?2.36:2.694),-.014,-s*half)
    shelves(r,island,plus?3.152:3.765,s>0?15:19,code,s>0,true)
    shelves(r,display(r,s*(plus?2.36:2.694),-.014,s*half),plus?3.152:3.765,s>0?17:6,code,s<0,true)
    if(!plus&&s===1)continue
    const end=s*2.554,near=d*.5-2.502
    shelves(r,display(r,end,near),1.867,s<0?9:13,code,plus,true)
    shelves(r,display(r,end,near,Math.PI),1.867,s<0?4:8,code,!plus,true)
  }
  if(!plus){
    lockers(r,2.554,d*.5-2.502)
    const sign=display(r,0,d*.5-2.611)
    bookSign(sign,false,h-.799,0,2.895)
    bookSign(display(r,0,d*.5-2.655,Math.PI),false,h-.799,0,2.895)
    const rear=display(r,2.554,d*.5-2.502,Math.PI)
    title(rear,0,1.768,.304,1.521,'КНИГОПОРТ',green)
    for(let i=0;i<5;i++){
      rear.box(pale,0,.243+i*.251,.363,1.581,.033,.183)
      for(let j=0;j<7;j++)rear.box([0x714037,gold,0x997531,white][(i+j)%4],(j-3)*.204,.365+i*.251,.35,.167,.207,.064)
    }
    rear.block(0,.353,1.575,.21)
    for(const s of both)k.rod(0x887d68,s*1.225,h-.205,d*.5-2.611,.016,.41,.016)
  }
}

function chocolates(f){
  // Two tiers with curved fronts and separate bins for loose chocolates.
  const foil=[0xc3a372,0x71412d,0xbd5032,0xf6d589,0xefe1c0,0x593323,0xdfb66f]
  f.box(bronze,0,.28,.369,3.315,.545,.741)
  f.block(0,.443,3.417,.93)
  for(let j=0;j<2;j++){
    const y=.53+.536*j
    f.box(brown,0,y+.254,.046,3.298,.51,.077)
    f.box(bronze,0,y,.392,3.384,.071,.796)
    f.lamp(0xffe6ab,0,y+.437,.218,3.249,.027,.213)
    for(let i=-4;i<=4;i++){
      const x=i*.361
      f.box(foil[(i+7+j*3)%foil.length],x,y+.093,.398,.338,.144,.556)
      for(let m=-1;m<=1;m++)for(let n=0;n<3;n++)
        f.ball(foil[(i+11+j*5+n+m*m)%foil.length],x+m*.096,y+.171,.265+.152*n,.099,.098,.132)
      f.box(white,x,y+.094,.694,.147,.072,.014)
    }
    for(let m=-5;m<=4;m++){
      const x=(m+.5)*.361
      for(let i=0;i<6;i++){
        const angle=(i+.5)*Math.PI/12
        f.box(m===4||m===-5?gold:0x999993,x,y+.489*Math.sin(angle),.214+.524*Math.cos(angle),.024,.136,.021,0,0,angle)
      }
    }
    f.box(gold,0,y+.48,.267,3.323,.031,.038)
  }
  f.box(bronze,0,1.577,.154,3.426,.086,.306)
}
function titlePlate(f,title,x){
  f.label('chocolate-'+title,142,56,(g,W,H)=>{
    g.fillStyle='#dbc49f'
    g.fillRect(0,0,W,H)
    text(g,title,W/2,H*.5,W*.91,'bold 34px Georgia',brown)
  },x,1.889,.125,.825,.299,false)
}
export function trio62(r){
  const {kit:k,width:w,depth:d,zCounter:z}=r
  desk(r,brown,bronze,4.421)
  bakery(r,1.036,1.023,z,1.949,3,true,false)
  espresso(k,-1.471,1.023,z,brown)
  const back=display(r,0,-d*.5+.042)
  back.box(brown,0,1.507,.057,w-.118,3.009,.105)
  marker(r,'Три шоколада',0,2.519,-d*.5+.199,3.147,.756,0,0x583028,'Конфеты, чай и кофе')
  for(const s of both){
    back.box(bronze,s*1.512,1.024,.196,2.828,2.014,.317)
    back.block(s*1.512,.226,2.871,.527)
    for(let i=0;i<4;i++){
      const y=.396+i*.401
      back.box(brown,s*1.512,y,.306,2.803,.036,.337)
      for(let j=0;j<12;j++){
        const x=s*(.267+j*.225)
        back.box([ebony,0x9d8041,0x633636,green][(i+j)%4],x,y+.17,.307,.199,.298,.227)
        back.box(gold,x,y+.191,.427,.118,.074,.014)
      }
    }
  }
  chocolates(display(r,w*.5-.026,.419,-half))
  const left=display(r,-w*.5,0,half)
  for(const s of both){
    left.box(brown,s*1.178,2.231,.052,1.038,1.263,.084)
    left.box(0xdac6a0,s*1.178,2.231,.099,.96,1.149,.043)
    for(const i of both)left.ball(s===1?bronze:green,s*1.178+i*.139,2.331,.141,.327,.441,.065,0,i*.585)
    titlePlate(left,s===1?'КОФЕ':'ЧАЙ',s*1.178)
  }
  r.waiting=[]
  seat(r,'terroir',2)
}
