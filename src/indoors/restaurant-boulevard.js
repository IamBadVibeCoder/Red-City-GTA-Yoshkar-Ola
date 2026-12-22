import {diningRooms47} from './dining-rooms47.js'
import {desk,display} from './retail-fixtures.js'
import {bottle,plant,espresso,bakery,kitchen} from './food-display.js'
import {board,picture,marker} from './restaurant-art.js'
import {autumn} from './graphics.js'
import {match} from './restaurant-decor.js'
import {text} from './press.js'

const pi=Math.PI,sides=[-1,1]
const black=0x232326,red=0xc6231f,ivory=0xffeed9,oak=0xb78452,teal=0x28645b

function frame(r,f,u,w,fabric){
  autumn(r,...f.point(u,1.835,.094),w,2.284,u>0?1:-1,f.yaw)
  const c=fabric?ivory:black
  for(const s of [-1,0,1])f.box(c,u+s*w*.5,1.836,.121,.052,2.369,.087)
  for(const y of [.686,2.701,2.983])f.box(c,u,y,.114,w+.131,.052,.082)
  f.box(oak,u,.671,.115,w+.236,.091,.239)
  if(fabric)for(const s of sides)for(let i=0;i<5;i++){
    const x=u+s*(w/2-.117+i*.077)
    f.box(fabric,x,1.733,.166+.034*(i%2),.118,2.881,.133)
  }
}

function counter(r){
  const {depth:d,profile:p,zCounter:z}=r
  const back=display(r,0,-d/2),front=display(r,0,z)
  const cafe=p.house==='muka'||p.house==='shkaf'||p.house==='shavi'
  const galley=p.house==='guang'||p.house==='yoma'
  const color=galley?black:cafe?0xbb9a69:p.house==='premiere'?0x733125:0xb8a789
  desk(r,color,cafe?0x564134:black,4.089)
  for(let i=-16;i<=16;i++)front.box(galley?0x5c4442:0x73583f,i*.119,.426,.378,.037,.571,.024)
  front.lamp(0xffda99,0,.842,.388,3.985,.031,.072)
  const theme=p.house==='premiere'?0x382d29:p.accent
  marker(back,r.tenant.name,theme,0,2.888,.134,3.869,.566)
  board(r,back,0,1.798,.175,2.017,1.102)
  back.box(black,0,1.792,.078,2.141,1.208,.133)
  for(const s of sides){
    const u=s*1.711
    back.box(color,u,.482,.282,1.224,.944,.56)
    back.box(black,u,.982,.282,1.294,.078,.561)
    back.block(u,.287,1.294,.579)
    if(s<0&&galley)kitchen(r,u,1.021,-d/2+.319,1.269,'sushi')
    else if(s<0)espresso(back,u,1.021,.187,p.accent)
    else plant(back,u,1.021,.292,.731)
    for(let i=0;i<2;i++){
      const y=1.871+i*.407
      back.box(black,u,y,.161,1.207,.035,.311)
      back.lamp(0xffedb6,u,y-.033,.153,1.182,.026,.076)
      for(let j=0;j<5;j++)bottle(back,u+(j-2)*.191,y+.019,.183,i+j)
    }
  }
  if(p.house==='shkaf'||p.house==='muka'){
    bakery(r,-1.307,1.017,z-.047,1.062,2,true,false)
  }
  return back
}

function premiere(r,back){
  const {kit:k,width:w,depth:d,height:h}=r
  const f=display(r,-w/2,0,pi/2),right=display(r,w/2,0,-pi/2)
  for(let j=-1;j<=1;j++){
    const u=j*d*.302
    frame(r,right,u,1.903)
    for(const s of sides){
      const x=s*2.636
      k.box(black,x,h-.074,u,3.77,.061,.084)
      for(const a of sides){
        k.rod(black,x+a*.639,h-.197,u,.154,.206,.151)
        k.lamp(0xffe6bc,x+a*.639,h-.314,u,.111,.044,.117)
      }
    }
  }
  // Comic-like food panels, painted from basic shapes into a shared atlas.
  for(let i=0;i<9;i++){
    const col=i%3,row=Math.floor(i/3),x=(col-1)*2.281,y=2.587-row*.817
    f.box(black,x,y,.078,2.224,.783,.091)
    f.label('burger·'+i,294,94,(g,W,H)=>{
      g.fillStyle=['#a54824','#e0a551','#93492f'][row];g.fillRect(0,0,W,H)
      for(let a=0;a<37;a++){
        g.fillStyle=['#7b371f','#ffa925','#849139','#473324'][a%4]
        g.beginPath()
        g.ellipse(151+129*Math.sin(1.71*a+i),48+41*Math.cos(a*2.13+i),24,9,a*.49,0,2*pi)
        g.fill()
      }
      if(row===1&&col===1){
        g.fillStyle='#542028';g.fillRect(0,0,W,H)
        text(g,'ТЕАТР ВКУСА',W/2,H/2,W-16,'bold 38px Georgia','#ffdaa2')
      }else if(col!==1){
        for(const [color,b,h] of [['#f7af52',18,17],['#639538',29,8],['#c93928',43,9],
          ['#f5cb40',54,9],['#593526',65,11],['#f5a441',78,10]]){
          g.fillStyle=color;g.beginPath();g.ellipse(144,b,104,h,-.024,0,2*pi);g.fill()
        }
        g.fillStyle='#fff0c8'
        for(let l=0;l<19;l++)g.fillRect(68+Math.sin(l)*5+l*8,13+Math.cos(l*1.54)*6,6,2)
      }
    },x,y,.131,2.183,.737)
  }
  for(const s of sides){
    const divider=display(r,s*2.028,d/2-1.312,pi/2)
    for(let i=-6;i<=6;i++){
      const y=1.112-.091*Math.abs(i)
      divider.box(i%2?black:red,i*.1,y,0,.069,2*y,.072)
    }
    divider.block(0,0,1.291,.116)
    picture(back,'dish-fast',s*3.638,1.835,.116,1.739,1.173,s>0?1:0,black)
  }
}

function glassBlocks(f,u,w){
  f.box(black,u,1.783,.084,w+.098,3.179,.092)
  f.label('glassPrisms',170,310,(g,W,H)=>{
    g.fillStyle='#6b726e';g.fillRect(0,0,W,H)
    for(let i=0;i<6;i++)for(let j=0;j<11;j++){
      const x=i*28+2,y=j*28+1,a=g.createLinearGradient(x,y,x+24,y+25)
      for(const [frac,c] of [[0,'#e1e9d8'],[.11,'#899e9a'],[.39,'#c7cdca'],[.7,'#87928e'],[.95,'#f5f5e1']])a.addColorStop(frac,c)
      g.fillStyle=a;g.fillRect(x,y,26,26)
      g.strokeStyle='#fcffea66';g.strokeRect(x+5,y+5,16,16)
    }
  },u,1.783,.141,w,3.071)
}

function shavi(r,back){
  const {kit:k,width:w,depth:d,height:h}=r
  for(const s of sides){
    const f=display(r,s*w/2,0,-s*pi/2)
    glassBlocks(back,s*3.671,1.801)
    k.box(black,s*2.313,h*.488,-d/2+.11,.077,h*.975,.132)
    for(let j=-1;j<=1;j++){
      const u=j*3.481
      if(s>0)frame(r,f,u,2.889)
      else{
        f.box(0xd8b78e,u,1.211,.062,2.872,2.261,.113)
        picture(f,'hills',u,1.568,.146,2.213,1.331,j===0?1:0,black)
        f.lamp(0xffdeb1,u,2.401,.129,.538,.139,.217)
      }
      const x=s*2.883
      k.rod(black,x,h-.531,u,.019,1.058,.019)
      for(let i=0;i<4;i++)k.rod(i%2?0xd39b2d:0xf2bc43,x,h-.832-i*.074,u,.641-i*.085,.084,.641-i*.085)
      k.lamp(0xffe37b,x,h-1.118,u,.243,.047,.247)
    }
    plant(back,s*5.339,0,.441,1.675)
    back.block(s*5.339,.359,.593,.749)
  }
}

function lantern(k,x,y,z,h,bar){
  const c=bar?0xee6524:0xd32923
  k.rod(black,x,(h+y)/2,z,.013,h-y,.013)
  if(bar)k.rod(c,x,y,z,.312,.438,.312)
  else k.ball(c,x,y,z,.559,.547,.551)
  for(let i=-2;i<=2;i++){
    const w=bar?.317:.537-.034*i*i
    k.rod(bar?0xb2321d:0x9d1f1b,x,y+.086*i,z,w,.012,w)
  }
  for(const s of sides)k.rod(black,x,y+.243*s,z,.119,.078,.117)
  k.lamp(0xff9f58,x,y-.208,z,bar?.216:.167,.034,bar?.216:.177)
}

function waveArt(f,u,y,w,h,variant){
  f.box(black,u,y,.095,w+.076,h+.078,.061)
  f.label('koi·'+variant,350,240,(g,W,H)=>{
    g.fillStyle=['#4a1c17','#172c3c','#322c2c'][variant]
    g.fillRect(0,0,W,H)
    g.fillStyle=variant?'#d35432':'#eb9d54'
    g.beginPath();g.arc(240,67,61,0,2*pi);g.fill()
    for(let i=0;i<17;i++){
      g.lineWidth=7
      g.strokeStyle=['#3c7272','#487f8d','#e9cea1'][i%3]
      g.beginPath();g.arc(8+23*i,263-54*Math.sin(.53*i),57,pi,2*pi);g.stroke()
    }
    g.translate(144,99)
    g.rotate((variant-1)*.49)
    for(let j=0;j<2;j++){
      g.fillStyle=j?'#f7deb6':'#be2619'
      g.beginPath();g.ellipse(0,0,86-j*12,32-j*9,0,0,2*pi);g.fill()
    }
    g.fillStyle='#d3361c'
    for(let j=0;j<9;j++){
      g.beginPath();g.ellipse(j*14-57,7*Math.sin(4.4*j),12,8,j*1.25,0,2*pi);g.fill()
    }
    g.beginPath();g.moveTo(-78,0);g.lineTo(-121,-29);g.lineTo(-113,0);g.lineTo(-121,31);g.fill()
    g.fillStyle='#211c21';g.beginPath();g.arc(61,-6,5,0,pi*2);g.fill()
  },u,y,.132,w,h)
}

function eastern(r,back){
  const {kit:k,width:w,depth:d,height:h}=r
  const bar=r.profile.house==='yoma'
  for(const s of sides){
    const wall=display(r,s*w/2,0,-s*pi/2)
    if(bar){
      waveArt(back,s*4.116,1.741,2.653,2.626,s<0?2:1)
      for(let i=-1;i<=1;i++)waveArt(wall,i*3.361,1.847,3.286,2.593,i+1)
      wall.box(0x39211d,0,.409,.127,d,.811,.247)
    }else{
      for(let i=-1;i<=1;i++)frame(r,wall,i*3.341,3.104)
      for(let j=-2;j<=2;j++)back.box(black,s*3.771,1.64+.412*j,.132,2.391,.069,.209)
      for(const a of sides)back.box(black,s*3.771+a*1.084,1.76,.116,.052,2.439,.122)
      for(let j=0;j<6;j++)plant(back,s*3.771+(j-2.5)*.331,1.671,.129,.498)
    }
    for(let i=0;i<4;i++){
      const x=s*(bar?2.611:2.278)
      k.box(black,x,h-.131,(i-1.5)*2.851,w*.494,.069,.078)
      const n=bar?3:2
      for(let j=0;j<n;j++){
        const a=i*n+j
        lantern(k,x+.746*Math.cos(a*1.79),h-.623-.435*Math.sin(a*1.027)**2,
          (i-1.493)*2.567+.786*Math.sin(a*1.98),h,bar)
      }
    }
  }
  if(!bar){
    const f=display(r,0,d/2,pi)
    marker(f,'Вася из Гуанчжоу',0x6e392d,0,3.202,.121,4.702,.544)
  }
}

function wardrobe(f){
  f.box(0x312c29,0,1.728,.123,3.421,2.868,.187)
  f.label('pinkLetters',310,240,(g,W,H)=>{
    g.fillStyle='#443931';g.fillRect(0,0,W,H)
    for(let n=0;n<41;n++){
      g.fillStyle=['#a96a4a','#6e5231','#453637','#856844'][n%4]
      g.beginPath();g.ellipse(151+119*Math.cos(n*27),117+81*Math.sin(n*1.26),27,52,1.24*n,0,2*pi);g.fill()
    }
    g.fillStyle='#f65494aa'
    for(let n=0;n<39;n++)g.fillRect(35+n*6,117,1.8,27+79*Math.cos(n*2.67)**2)
    text(g,'LOVE',154,102,276,'italic 900 101px Arial','#ed5096')
  },0,1.728,.221,3.196,2.649)
}

function parlour(r,back){
  const {kit:k,width:w,depth:d,height:h}=r
  const cafe=r.profile.house==='shkaf'
  for(const s of sides){
    const f=display(r,s*w/2,0,-s*pi/2)
    if(cafe&&s<0)wardrobe(f)
    else frame(r,f,0,cafe?2.594:2.91,cafe?0x63554c:teal)
    if(cafe){
      f.box(0x5c392c,0,.49,.21,2.45,.981,.407)
      f.block(0,.209,2.45,.408)
      for(let j=0;j<2;j++){
        f.box(oak,0,.47+j*.498,.223,2.51,.067,.422)
        for(let l=0;l<18;l++){
          const x=(l-8.5)*.123,h=.264+.057*Math.sin(l+j)
          f.box([0x672b19,0x59604d,0xc39965,0x78483d][(l+j)%4],x,.091+j*.499+h/2,.346,.107,h,.186)
          f.box(ivory,x,.159+j*.499,.442,.089,.022,.015)
        }
      }
      for(const a of sides)plant(f,a*.92,1.002,.224,.695,true)
    }
    for(const j of sides){
      const x=j*3.372
      if(cafe){
        for(const a of sides)for(const b of sides)
          picture(f,a*b>0?'hills':'city',x+.535*a,1.836+.431*b,.084,.9,.691,s>0?0:1,0xb18448)
      }else{
        frame(r,f,x,2.319,teal)
        f.lamp(0xffe6b1,x-1.536,2.039,.176,.216,.239,.159)
      }
    }
    if(!cafe&&s<0)match(back,s*3.841,2.153,.143)
    else picture(back,'city',s*(w*.342),1.969,.114,1.797,1.268,s<0?1:0,0xb49565)
    plant(back,s*(w*.36),0,.363,1.173)
    back.block(s*(w*.36),.309,.507,.608)
    for(let i=-1;i<=1;i++){
      const x=s*2.654,z=i*3.334,y=h-.79
      k.rod(black,x,h-.403,z,.019,.834,.019)
      if(cafe){
        k.ball(0xebd2b5,x,y,z,.188,.301,.188)
        for(let j=0;j<9;j++){
          const a=j*2*pi/9,u=.41*Math.cos(a),v=.41*Math.sin(a)
          k.box(0xc8b695,x+u/2,y,z+v/2,.424,.024,.021,-a)
          k.rod(ivory,x+u,y+.081,z+v,.039,.159,.039)
          k.lamp(0xfff1de,x+u,y+.194,z+v,.058,.097,.063)
          k.ball(0xe4ddca,x+u,y-.118,z+v,.053,.233,.057)
        }
      }else{
        k.rod(0xe4d2b8,x,y,z,.513,.343,.513)
        k.lamp(0xffdeb1,x,y-.178,z,.316,.044,.317)
      }
    }
    if(!cafe)k.lamp(0xb7e6e3,s*(w/2-.209),h-.17,0,.079,.053,d)
  }
}

export function boulevardCafe(r){
  switch(r.profile.house){
    case 'premiere':premiere(r,counter(r));break
    case 'muka':case 'dito':case 'laiver':diningRooms47(r,counter(r),frame);break
    case 'shavi':shavi(r,counter(r));break
    case 'guang':case 'yoma':eastern(r,counter(r));break
    case 'friends':case 'shkaf':parlour(r,counter(r));break
    default:return false
  }
  return true
}
