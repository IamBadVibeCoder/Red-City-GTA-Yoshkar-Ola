import {display} from './retail-fixtures.js'
import {pi,claret,cream,ink,metal,walnut,gold,pine,oak,bronze,rail,demo,pivot,sides,showcase,link} from './collection-kit.js'
import {plaque} from './hardware-desk.js'

function woven(g,W,H,n){
  g.fillStyle=n===2?'#813335':'#f0dfc0'
  g.fillRect(0,0,W,H)
  const palette=['#792235','#b32327','#322024','#bf6d39','#397568']
  const step=Math.round(W/26)
  g.fillStyle='#fffbcc4a'
  for(let i=0;i<W;i+=3)g.fillRect(i,0,.7,H)
  for(let y=2;y<H-6;y+=step*6){
    for(let x=W*.5-2*step*6;x<W;x+=6*step){
      for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
        const d=Math.abs(j)+Math.abs(k)
        if(d>3||d===2&&n%2===0)continue
        const hue=d===3?0:d>0?(n+1)%5:3
        g.fillStyle=n===2&&d!==3?'#ece2c5':palette[hue]
        g.fillRect(x+step*k,y+step*(j+3),step-.69,step-.73)
      }
    }
  }
  g.fillStyle=palette[0]
  for(const x of [2,W-5])g.fillRect(x,0,3,H)
}

function coins(f,x,y,v,count=14){
  const silver=[metal,0xdedbc8,0xb9ab8c]
  for(let j=0;j<count;j++){
    const a=pi*(.15+.71*j/(count-1))
    const dx=Math.cos(a)*.222,dy=Math.sin(a)*.252
    f.rod(silver[j%3],x+dx,y-dy,v,.045,.02,.045,0,0,pi/2)
  }
  for(let j=-2;j<=2;j++){
    const w=j*.031,h=.144-.041*Math.abs(j)
    f.rod(ink,x+w,y-.265-h/2,v,.007,h,.007)
    f.ball(silver[(j+3)%3],x+w,y-.271-h,v,.035,.057,.032)
  }
}

// Abstract museum forms on black stands. No attempt to reconstruct a
// historical pattern exactly, or assign meanings to decorative motifs.
export function garment(f,u,v,variant,vestment=false){
  const robes=[0x697958,0x29302a,0x762332]
  const front=vestment?robes[variant%3]:variant%2?0x304e67:cream
  const trim=vestment?gold:claret
  const span=vestment?.526:.466
  f.rod(ink,u,.087,v,.649,.114,.526)
  f.rod(walnut,u,.867,v,.057,1.578,.057)
  f.rod(ink,u,1.766,v,.184,.128,.147)
  f.box(front,u,1.417,v,span,.668,.275)
  f.box(front,u,.712,v,span+.142,.834,.336)
  for(const s of sides){
    const x=u+s*(span*.5+.106),height=vestment?1.371:.663
    f.rod(front,x,1.675-height*.48,v,.214,height,.227,0,s*.128)
    f.rod(trim,x+.048*s,1.725-height,v,.218,.048,.231,0,s*.128)
    f.box(trim,u+s*.056,1.446,v+.147,.031,.553,.012)
    f.box(trim,u+s*span*.386,.721,v+.173,.011,.739,.011)
    f.box(vestment?gold:claret,u+s*(span/2-.021),1.701,v+.028,.194,.082,.14,0,-s*.163)
  }
  f.rod(trim,u,1.715,v,.327,.055,.296)
  f.rod(trim,u,1.139,v,span+.163,.122,.381)
  for(const y of [.331,.391,.431])f.box(trim,u,y,v+.174,span+.138,.019,.016)
  if(vestment){
    for(let i=-1;i<=1;i++)for(let j=0;j<4;j++){
      const x=u+i*.156,y=.53+j*.16
      f.box(gold,x,y,v+.177,.012,.104,.015)
      f.box(gold,x,y+.013,v+.177,.082,.012,.015)
    }
  }else{
    f.label('sash-'+variant,106,144,(g,W,H)=>woven(g,W,H,variant),u,.778,v+.183,span*.78,.533)
    coins(f,u,1.717,v+.165,12)
    if(variant%2===0){
      f.ball(pine,u,1.884,v,.243,.317,.266)
      f.rod(cream,u,2.025,v,.251,.183,.264)
      f.rod(claret,u,1.974,v,.259,.044,.27)
      f.box(cream,u,1.794,v-.092,.561,.631,.083)
    }
  }
}

export function figures(room){
  const f=display(room,-room.width/2,.083,pi/2)
  const holy=room.profile.code==='bells'
  const color=holy?0xddd4bd:0xd9c19c
  const width=5.872
  f.box(color,0,1.293,.106,width,2.586,.117)
  f.box(walnut,0,.089,.549,width,.178,.95)
  f.box(gold,0,2.659,.549,width,.184,.949)
  f.lamp(0xffe6bc,0,2.55,.877,width-.28,.047,.063)
  for(const s of [-1,0,1]){
    garment(f,s*1.78,.589,s+1,holy)
    for(const a of sides)f.rod(metal,s*1.78+.79*a,1.322,.947,.036,2.456,.039)
  }
  rail(f,1.342,width)
  f.block(0,.758,width+.19,1.483)
  room.objects.push({x:-room.width/2+2.493,z:.083,ground:0,prompt:'Осмотреть витрину',
    caption:holy?'Под лампой золотая нить кажется светлой. Отойдёшь к окну, а она уже цвета старой меди.':
      'На платьях швы прячутся под узором. С изнанки видно, сколько раз мастерица меняла цвет нити.'})
}

export function silver(room){
  const f=display(room,room.width/2,0,-pi/2)
  for(const side of sides){
    const x=side*2.35
    showcase(f,x,.484,1.796,2.341)
    f.box(cream,x,1.492,.328,1.626,1.459,.056)
    for(let i=-1;i<=1;i++)for(let j=0;j<2;j++)coins(f,x+.488*i,2.126-.637*j,.372,12+i)
  }
  f.box(claret,0,.374,.509,1.798,.748,.764)
  f.box(pine,0,.769,.501,1.881,.048,.864)
  const jewel=pivot(room,f,'Подвеска',0,1.609,.601,a=>{
    for(const s of sides){
      a.rod(s>0?0xd4cab9:ink,0,0,s*.019,.729,.036,.729,0,0,pi/2)
      a.rod(0x463637,0,0,s*.046,.577,.032,.577,0,0,pi/2)
      a.rod(claret,0,0,s*.073,.267,.026,.267,0,0,pi/2)
      for(let i=0;i<18;i++){
        const theta=i*2*pi/18
        const x=Math.cos(theta),y=Math.sin(theta)
        a.ball(cream,x*.224,y*.224,s*.066,.078,.073,.069)
        a.ball(metal,x*.327,y*.327,s*.053,.052,.049,.051)
        a.rod(gold,x*.079,y*.079,s*.096,.029,.017,.031,0,0,pi/2)
      }
    }
    for(let i=-4;i<=4;i++){
      const x=i*.061,y=.379-.038*Math.abs(i)
      a.rod(0x403936,x,-y-.119,0,.011,.257,.012)
      for(let j=0;j<5;j++)a.ball(j%2?cream:metal,x,-y-.051*j,0,.036,.048,.044)
      a.ball(0x514144,x,-y-.25,0,.039,.079,.041)
    }
  })
  f.rod(ink,0,.872,.601,.039,.218,.041)
  f.block(0,.581,1.965,1.341)
  demo(room,f,2.277,'Повернуть подвеску',[
    'Учебная копия. С одной стороны медальон тёмный, с другой видна светлая окантовка.',
    'Мелкие подвески дают тихий перезвон, даже когда главная бляшка едва качается.'
  ],2.631,(t,n)=>{
    jewel.rotation.y=f.yaw+pi*(n-1+(1-Math.cos(t*pi))*.5)
  })
}

export function loom(room){
  const {width:w,profile:p}=room
  const f=display(room,w/2,-.051,-pi/2)
  if(p.code==='loom'){
    const wall=display(room,w/2-.033,.024,-pi/2)
    for(let i=0;i<11;i++)for(let j=0;j<12;j++){
      const u=(i-5+.464*(j%2))*.611
      wall.box((j+i)%2?0xc38658:0xb47752,u,.178+j*.288,.051,.591,.28,.068)
    }
  }
  for(let n=0;n<6;n++){
    const u=(n-2.5)*1.201
    f.box(walnut,u,1.736,.144,.921,1.446,.057)
    f.label('thread-'+n%3,117,185,(g,W,H)=>woven(g,W,H,n%3),u,1.735,.181,.874,1.397)
  }
  for(const s of sides){
    for(const z of [.77,1.74])f.box(oak,s*.75,.866,z,.114,1.721,.126)
    for(const y of [.13,.93,1.586])f.box(pine,s*.736,y,1.272,.121,.092,1.744)
    f.box(walnut,s*.185,.149,1.592,.128,.052,.871,0,0,.078)
  }
  for(const z of [.574,2.035]){
    f.rod(pine,0,.914,z,.138,1.746,.143,0,pi/2)
    f.rod(cream,0,.916,z,.162,1.323,.162,0,pi/2)
  }
  f.box(oak,0,1.642,1.253,1.669,.115,.095)
  for(let i=-29;i<=29;i++){
    const u=i*.0211
    f.box(i%3?cream:claret,u,.968,1.274,.011,.01,1.389)
    f.rod(0x735640,u,1.168,1.258,.009,.449,.013)
  }
  f.label('loom-fabric',178,105,(g,W,H)=>woven(g,W,H,1),0,.746,2.088,1.154,.476)
  f.box(gold,0,.409,2.669,.681,.079,.463)
  for(const side of sides)for(const s of sides)f.rod(oak,s*.286,.201,2.659+.176*side,.045,.386,.044)
  const shuttle=pivot(room,f,'Челнок',0,1.045,1.516,a=>{
    a.ball(walnut,0,0,0,.421,.074,.142)
    a.rod(gold,0,.014,0,.091,.239,.088,0,pi/2)
    a.rod(claret,0,.022,0,.087,.19,.085,0,pi/2)
  })
  const beater=pivot(room,f,'Бердо',0,1.591,1.494,a=>{
    a.box(oak,0,-.453,0,1.461,.064,.043)
    for(const s of sides)a.box(bronze,s*.628,-.219,0,.039,.414,.056)
    for(let j=-16;j<=16;j++)a.box(walnut,.032*j,-.218,0,.006,.42,.01)
  })
  f.block(0,1.262,1.932,1.962)
  f.block(0,2.671,.719,.522)
  f.block(0,.13,7.157,.279)
  const phrases=p.code==='loom'?
    ['Слышно, как челнок идёт от края к краю, а следом бердо уплотняет нить.','В старом доме половицы скрипели в такт. В музее станок играет один.']:
    ['Сначала ткут само полотно. На нём уже вышивают узор. Посмотрите на образцы за станком.','Ромбы на одном из образцов похожи на рябь от дождя на воде.']
  demo(room,f,3.126,'Запустить станок',phrases,4.52,t=>{
    const a=8*pi*t
    const u=.463*Math.sin(a)
    shuttle.position.set(...f.point(u,1.042,1.696))
    beater.rotation.x=-.643*Math.pow(Math.sin(a),6)
  },1.093)
  plaque(f,1.919,.914,1.31,1.092,.328,'РУЧНОЙ СТАН',claret,'ОСНОВА И УТОК')
  f.rod(walnut,1.919,.379,1.31,.026,.756,.035)
  f.block(1.919,1.31,1.14,.176)
}
