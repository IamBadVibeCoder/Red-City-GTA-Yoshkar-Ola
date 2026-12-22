import {localGoods} from './goods.js'
import {localMenu} from './refreshment.js'
import {print,css,text} from './press.js'
import {desk,display} from './retail-fixtures.js'
import {board} from './food-supermarket-front.js'

const blue=0x304495,green=0x6ab727,light=0xdce299,black=0x353639,white=0xf5f2e7,tin=0x949696
const both=[-1,1]
const hues=[0x087fc8,0xf5eddf,0xe34958,0xdfa227,0x65badd,0x4d9769,0x7758b1,0xf0f0eb,0xe58747]
const departments=[
  ['Для дома',['mop','gloves','bulb'],'home'],
  ['Косметика и уход',['cream','soap'],'soap'],
  ['Канцтовары',['pen','notebook','pencils','sketch'],'paper'],
  ['В дорогу',['thermos','shopper'],'mugs'],
]
function logo(r,x,y,z,w,h){
  print(r,'two-tone',349,75,(g,W,H)=>{
    g.fillStyle='#fffef5';g.fillRect(0,0,W,H)
    text(g,'FIX',W*.215,H*.542,W*.373,'900 67px Arial',blue)
    text(g,'price',W*.665,H*.462,W*.568,'bold 72px Arial',green)
    g.fillStyle=css(blue);g.beginPath();g.arc(W*.946,H*.296,8.6,0,Math.PI*2);g.fill()
  },x,y,z,w,h,0,false)
}

function packs(ctx,w,h,kind,variant){
  const bottles=kind==='soap',book=kind==='paper'
  const columns=(bottles?9:book?7:8)-variant
  const gap=w/columns,dy=h/2
  ctx.fillStyle=book?'#c0c5d0':'#303539'
  ctx.fillRect(0,0,w,h)
  for(let j=0;j<2;j++)for(let i=0;i<columns;i++){
    const col=hues[(Math.floor((i+j)/(variant+2))+j*4+(bottles?1:book?2:0)+variant*3)%hues.length]
    const v=j*dy,x=i*gap
    const l=7+(Math.floor(i/3)*4+j+variant*6)%15
    const gx=ctx.createLinearGradient(x,0,x+gap,0)
    gx.addColorStop(0,'#0000006b');gx.addColorStop(.24,'#ffffff3b')
    gx.addColorStop(.79,'#00000000');gx.addColorStop(1,'#00000067')
    const y=v+l
    ctx.fillStyle=css(col)
    if(bottles){
      ctx.beginPath()
      ctx.moveTo(x+2,v+dy-1);ctx.lineTo(x+2,y+12)
      ctx.lineTo(x+gap*.36,y+5);ctx.lineTo(x+gap*.36,y)
      ctx.lineTo(x+gap*.64,y);ctx.lineTo(x+gap*.64,y+5)
      ctx.lineTo(x+gap-1,y+12);ctx.lineTo(x+gap-1,v+dy-1)
      ctx.closePath();ctx.fill()
      ctx.fillStyle=css(hues[(i+2+variant)%hues.length])
      ctx.fillRect(x+gap*.29,y-4,gap*.41,6)
    }else{
      ctx.fillRect(x+1,y,gap-2,dy-l-1)
    }
    const ink=col===0xf5eddf||col===0xf0f0eb?blue:white
    ctx.fillStyle=css(ink);ctx.fillRect(x+3,y+13+variant,gap-6,9)
    ctx.fillStyle=css(col);ctx.fillRect(x+7,y+16+variant,gap-14,3)
    ctx.fillStyle=css(ink)
    if(book){
      for(let k=0;k<4;k++)ctx.fillRect(x+5,y+25+k*3,gap*.61,1)
      ctx.fillStyle='#363235';ctx.fillRect(x+3,y,2,dy-l)
    }else{
      ctx.beginPath()
      ctx.arc(x+gap*(variant===1?.37:.5),y+31,variant===2?6.5:4.5,0,Math.PI*2)
      ctx.fill()
    }
    ctx.fillStyle=gx;ctx.fillRect(x,v+2,gap,dy-2)
  }
}
function rackFace(f,span,n,department,profile){
  const variant=department[2],edge=profile.dark?blue:green
  f.box(edge,0,.112,0,span,.194,.476)
  f.box(black,0,1.079,-.112,span,1.879,.14)
  const size=span/n
  for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*size
    if(i===n-1||i%2===0)f.box(tin,x-size*.5,1.099,.151,.02,1.902,.374)
    for(let j=0;j<3;j++){
      const style=(i+j+(i>>1))%3
      f.label('goods-row'+variant+style,238,122,(g,w,h)=>packs(g,w,h,variant,style),
        x,.514+j*.617,.303,size-.012,.585)
    }
  }
  for(let j=0;j<7;j++){
    const y=.209+j*.3085
    f.box(black,0,y,.147,span,.032,.448)
    f.box(j?green:blue,0,y,.378,span,.054,.037)
    for(let i=0;i<n;i++)f.box(j===4?0xf9d85d:white,(i-n*.5+.64)*size,y,.405,.198,.043,.011)
  }
  f.box(blue,0,2.087,.108,span,.113,.569)
}
function endcap(r,x,z,group){
  const k=r.kit,type=group[2]
  k.box(green,x,1.114,z,.935,2.053,.14)
  for(let row=0;row<5;row++){
    const y=.206+row*.36
    k.box(black,x,y,z+.189,.984,.039,.452)
    k.box(green,x,y,z+.417,.978,.044,.024)
    k.box(white,x+.24,y,z+.436,.223,.039,.017)
    for(let i=0;i<5;i++){
      const u=x+(i-2)*.176
      const color=hues[(row*2+Math.floor(i/3)+(type==='paper'?3:type==='soap'?5:0))%hues.length]
      if(type==='soap'){
        k.rod(color,u,y+.149,z+.239,.138,.26,.138)
        k.rod(row%2?white:blue,u,y+.289,z+.239,.077,.052,.082)
        k.box(white,u,y+.151,z+.31,.092,.078,.016)
      }else if(type==='mugs'){
        k.rod(color,u,y+.148,z+.23,.127,.225,.129)
        k.rod(black,u,y+.264,z+.23,.129,.033,.129)
      }else{
        const h=type==='paper'?.263:.188
        k.box(color,u,y+h*.5+.031,z+.257,.146,h,.173)
        k.box(row%2?white:blue,u,y+.116,z+.351,.114,.057,.015)
        if(type==='paper'){
          k.box(tin,u-.057,y+.16,z+.357,.013,.26,.013)
          k.box(white,u+.006,y+.213,z+.359,.089,.028,.012)
        }else k.box(tin,u,y+.168,z+.358,.088,.012,.014)
      }
    }
  }
}
function price(r,x,z,item,group,all){
  const k=r.kit
  k.box(blue,x,1.999,z+.158,1.077,.374,.108)
  board(r,group[0],x,2.001,z+.221,1.048,.342,blue,0,'#fff',true)
  if(!item)return
  k.box(light,x,1.239,z+.457,.756,.436,.079)
  print(r,'fix-cost'+item.id,198,120,(g,W,H)=>{
    g.fillStyle='#fffde7';g.fillRect(0,0,W,H)
    text(g,item.title,W*.5,20,W-6,'bold 18px Arial',black)
    text(g,item.unit,W*.5,43,W-6,'14px Arial',black)
    text(g,item.price+' ₽',W*.5,83,W-6,'900 52px Arial',blue)
  },x,1.239,z+.503,.72,.401,0,false)
  let index=0
  const o={x,z:z+1.248,ground:0,prompt:'Проверить цену · '+group[0],read(){
    const row=all[index++%all.length]
    return row.title+' · '+row.unit+' · '+row.price+' ₽'
  }}
  ;(r.objects??=[]).push(o)
}
function lane(r,x,z0,z,group,stock){
  const length=z-z0,back=(z0+z)*.5
  const n=Math.max(1,Math.ceil(length/1.837))
  for(const s of both)rackFace(display(r,x+s*.134,back,s*Math.PI/2),length,n,group,r.profile)
  endcap(r,x,z,group)
  const shown=group[1].map(id=>stock.find(p=>p.id===id)).filter(Boolean)
  price(r,x,z,shown[0],group,shown)
  r.block(x,back+.253,1.098,length+.518)
}

function cash(r){
  const {kit:k,zCounter:z,height:h,depth:d}=r
  const span=Math.min(3.229,r.width*.451)
  desk(r,blue,tin,span)
  k.box(green,0,.493,z+.402,span,.308,.081)
  logo(r,0,.511,z+.449,1.082,.231)
  k.box(blue,0,1.619,-d/2+.088,Math.min(5.516,r.width-.26),2.507,.137)
  logo(r,0,2.072,-d/2+.176,3.319,.707)
  for(const s of both){
    const x=s*(span*.5+.417)
    const high=Math.min(h-.401,2.722)
    k.box(black,x,1.107,-d/2+.275,.627,1.977,.327)
    for(let j=0;j<4;j++)for(let a=0;a<3;a++){
      const u=x+(a-1)*.172,y=.431+.439*j
      k.box(hues[(j+a)%7],u,y,-d/2+.499,.136,.228,.149)
      k.box(white,u,y+.027,-d/2+.579,.094,.069,.023)
    }
    k.box(green,x,high,-d/2+.31,.883,.362,.151)
    r.block(x,-d/2+.29,.691,.613)
  }
  const py=Math.min(h-.321,2.639)
  k.box(blue,0,py,z,1.596,.355,.105)
  board(r,'КАССА',0,py,z+.063,1.484,.315,blue,0,'#fff',true)
  for(const s of both)k.box(black,s*.67,(h+py)/2,z,.028,h-py,.03)
}

// A food bay has its own sign and checkout path. The household till
// remains available through the central register beside this display.
function grocery(r){
  const x=r.width/2-.744,z=3.032-r.depth/2
  const f=display(r,x,z,-Math.PI/2)
  const m=localMenu({room:r,tenant:r.tenant})
  const boxes=[
    ['fp-peas',0x618b28,'ГОРОШЕК'],['fp-corn',0xffca36,'КУКУРУЗА'],
    ['fp-oats',0xe88e40,'ОВСЯНОЕ'],['fp-cocoa',0xc05b48,'КАРТОШКА']
  ]
  f.box(blue,0,1.202,0,1.974,2.273,.114)
  f.box(green,0,2.325,.158,1.97,.45,.396)
  f.label('food-sign',270,63,(g,w,h)=>{
    g.fillStyle=css(green);g.fillRect(0,0,w,h)
    text(g,'Бакалея',w/2,h*.492,w*.931,'bold 41px Arial')
  },0,2.326,.359,1.91,.427,false)
  for(let j=0;j<4;j++){
    const [id,c,title]=boxes[j],tin=j<2,item=m.find(a=>a.id===id)
    const y=.326+j*.455,h=tin?.281:.32
    f.box(white,0,y,.19,1.96,.038,.353)
    f.box(green,0,y-.017,.367,1.98,.088,.028)
    for(let i=0;i<8;i++){
      const u=(i-3.5)*.24
      if(tin){
        f.rod(0x9ca5a5,u,y+.162,.227,.221,h,.221)
        f.rod(c,u,y+.16,.227,.224,h-.043,.224)
      }else f.box(c,u,y+.181,.229,.218,h,.217)
      f.label('sku-'+id,85,54,(g,w,h)=>{
        g.fillStyle=css(c);g.fillRect(0,0,w,h)
        text(g,title,w/2,h*.377,w-3,'bold 14px Arial',j===1?blue:white)
        g.fillStyle=css(j===1?0x9b6b32:0xf9d45d)
        for(let l=0;l<3;l++){g.beginPath();g.arc(w*.5+(l-1)*15,36,6,0,Math.PI*2);g.fill()}
      },u,y+.164,.341,tin?.146:.196,.145)
    }
    if(item)for(const s of both)f.label('sku-value'+id,108,49,(g,w,h)=>{
      g.fillStyle='#ffde57';g.fillRect(0,0,w,h)
      text(g,item.price+' ₽',w/2,h*.533,w-8,'bold 41px Arial',black)
    },s*.483,y-.015,.391,.28,.11)
  }
  f.block(0,.204,2.01,.421)
  ;(r.objects??=[]).push({x:x-1.024,z,ground:0,station:'screen',menu:'fixed',seller:r.tenant,
    prompt:'Бакалея и сладости',read(g){g.ui.counter(this);return ''}})
}

export function valueShop(r){
  const {kit:k,width:w,depth:d,height:h,profile:p}=r
  const stock=localGoods(r.tenant)
  cash(r)
  const wide=Math.max(1,Math.min(3,Math.floor((w-.25)/6.028)))
  const gap=(w/2-.969)/(wide+.264)
  const length=d-1.153
  const n=Math.ceil(length/1.693)
  const zRear=-d/2+4.668,zFront=d/2-3.717
  for(const s of both){
    const face=display(r,s*(w/2-.248),0,-s*Math.PI/2)
    rackFace(face,length,n,departments[s>0?1:0],p)
    r.block(s*(w/2-.309),0,.816,length+.155)
    const band=Math.min(3.119,h-.209)
    k.box(green,s*(w/2-.203),2.399,0,.186,.522,d-.132)
    if(h>3.32)k.box(blue,s*(w/2-.208),band,0,.212,.226,d-.128)
    for(let j=0;j<5;j++){
      const z=length*((j+.5)/5-.5)
      board(r,departments[(j+(s>0?1:0))%4][0],s*(w/2-.305),2.419,z,length/5-.058,.377,green,-s*Math.PI*.5,'#fff',true)
    }
    for(let row=0;row<wide;row++){
      const x=s*(row+.807)*gap
      const i=row*2+(s>0?1:0)
      const group=departments[i%4]
      if(zFront-zRear>1.18){
        if(zFront-zRear>8.914)lane(r,x,zRear,(zRear+zFront)*.5-1.316,departments[(i+2)%4],stock)
        lane(r,x,zFront-zRear>8.914?(zRear+zFront)*.5+1.324:zRear,zFront,group,stock)
      }
    }
  }
  grocery(r)
  const rows=Math.max(2,Math.round(d/3.032))
  for(let col=0;col<=wide*2;col++)for(let i=0;i<rows;i++){
    const x=(col-wide)*gap,z=((rows-1)/2-i)*d/rows
    if(p.dark){
      k.box(black,x,h-.027,z,.842,.082,.791)
      k.lamp(0xfafdfb,x,h-.077,z,.784,.033,.776)
    }else k.lamp(0xfdf8ef,x,h-.145,z,.107,.081,d/rows-.148)
  }
  for(const s of both){
    const x=s*(w/2-.848),z=-d*.291
    k.box(blue,x,2.565,z,1.354,.513,.123)
    board(r,'ВЫГОДНО',x,2.569,z+.072,1.287,.488,0xb32e27,0,'#fff',true)
  }
}
