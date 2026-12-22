import {mezzanine} from './mezzanine.js'
import {display} from './retail-fixtures.js'
import {text} from './press.js'
import {bottle,plant} from './food-display.js'

const pi=Math.PI,espresso=0x29181c,mahogany=0x632923,bronze=0xb07842,seat=0xa62b29,silver=0xd6c6ab
const rise=3.35
const both=[-1,1]

// Bespoke placards, lightboxes and art. The original, abstract bird motifs
// are drawn onto the same texture sheet as the rest of the signs.
function neon(f,label,x,y,z,width,height,violet){
  const tone=violet?'#a562ff':'#ff351c'
  f.box(espresso,x,y,z,width+.044,height+.031,.036)
  f.label('neon-'+label,496,80,(ctx,w,h)=>{
    ctx.fillStyle=violet?'#37184f':'#651721';ctx.fillRect(0,0,w,h)
    ctx.shadowColor=tone;ctx.shadowBlur=15
    for(let i=0;i<3;i++)text(ctx,label,w/2,h*.536,w*.952,'500 39px sans-serif',i===2?'#ffede5':tone)
  },x,y,z+.024,width,height,false)
}
function panels(f,up){
  f.label('welcome',175,232,(ctx,w,h)=>{
    ctx.fillStyle='#be271c';ctx.fillRect(0,0,w,h)
    ;['WELCOME','TO','RELAB'].forEach((a,i)=>text(ctx,a,w*.5,h*(.236+i*.266),w*.826,'bold 41px sans-serif','#fff0cc'))
  },0,up+1.66,.08,.936,1.237,false)
  f.box(espresso,0,up+1.66,.04,.994,1.299,.069)
  for(const s of both)for(let i=0;i<2;i++){
    const x=s*(i*1.38+1.76)
    f.box(espresso,x,up+1.562,.045,1.042,1.441,.067)
    f.label('wing-'+i,147,197,(ctx,w,h)=>{
      ctx.fillStyle='#efdbbb';ctx.fillRect(0,0,w,h)
      ctx.fillStyle='#222437'
      for(let j=0;j<4;j++){
        ctx.save()
        ctx.translate(w*(.26+.453*(j%2)),h*(.2+.49*Math.floor(j/2)))
        ctx.rotate((j*3+i*5+4)*.693)
        ctx.beginPath();ctx.moveTo(-26,-6)
        ctx.bezierCurveTo(-8,-9,-18,-34,14,-37)
        ctx.lineTo(3,-9);ctx.lineTo(29,-17);ctx.lineTo(21,1)
        ctx.lineTo(12,5);ctx.lineTo(14,32);ctx.quadraticCurveTo(-4,19,-9,4)
        ctx.closePath();ctx.fill();ctx.restore()
      }
    },x,up+1.562,.086,.971,1.377)
    f.rod(espresso,x,up+2.759,.183,.118,.296,.118,0,0,-.394)
    f.lamp(0xffdf8a,x,up+2.61,.252,.073,.028,.052)
  }
  neon(f,'НЕ БОЙСЯ СВОИХ ЖЕЛАНИЙ',0,up+2.474,.062,3.98,.341,false)
}
function counter(f,rise,violet){
  const lamp=violet?0xeb62ec:0xff8754
  const body=.978
  f.block(0,1.94,5.92,.887)
  f.block(0,.222,5.88,.444)
  f.box(espresso,0,rise+body/2,1.94,5.82,body,.817)
  f.box(0xc67242,0,rise+1.012,1.94,5.9,.082,.914)
  for(let i=-22;i<=22;i++)f.box(i%2?mahogany:0x813331,.127*i,rise+.524,2.371,.095,.903,.047)
  f.lamp(lamp,0,rise+.956,2.404,5.82,.012,.017)
  f.rod(bronze,0,rise+.23,2.501,.037,5.78,.037,0,pi/2)
  f.box(espresso,0,rise+.452,.21,5.819,.899,.409)
  for(const side of both){
    const x=side*1.991
    f.box(0x543025,x,rise+1.67,.113,1.84,1.802,.185)
    for(let i=0;i<3;i++){
      const y=rise+.93+i*.508
      f.box(bronze,x,y,.274,1.842,.042,.343)
      f.lamp(0xffdc9b,x,y+.409,.215,1.754,.046,.023)
      for(let j=0;j<7;j++)bottle(f,x+(j-3)*.233,y+.023,.317,j+i)
    }
    for(const n of [1.507,2.477]){
      const u=n*side
      f.block(u,2.819,.446,.423)
      f.rod(espresso,u,rise+.366,2.819,.065,.692,.065)
      f.rod(espresso,u,rise+.026,2.819,.414,.048,.414)
      f.rod(seat,u,rise+.722,2.819,.414,.122,.414)
      f.box(espresso,u,rise+.887,3.011,.393,.392,.054)
      f.rod(bronze,u,rise+.23,2.416,.041,.201,.041,0,0,pi/2)
    }
  }
  neon(f,'УГАДЫВАЕМ ВАШИ ЖЕЛАНИЯ',0,rise+2.766,.132,4.264,.376,true)
  f.label('bar-logo',200,90,(ctx,w,h)=>{
    ctx.fillStyle='#8c1f1a';ctx.fillRect(0,0,w,h)
    text(ctx,'ReLab',w*.5,h*.523,w*.82,'bold 61px sans-serif')
  },0,rise+1.906,.196,1.751,.795,false)
  // Tubes, cut citrus, ice bucket, shaker and the angular worktop POS.
  f.box(espresso,-1.27,rise+1.079,2.1,.617,.047,.224)
  for(let i=0;i<8;i++){
    const x=-1.52+.071*i
    f.rod(i<3?0xf9cb31:0xed7851,x,rise+1.171,2.107,.046,.147,.046)
    f.rod(0xffe6d3,x,rise+1.253,2.107,.054,.021,.054)
  }
  f.rod(silver,-.622,rise+1.119,2.139,.25,.13,.25)
  for(let i=0;i<7;i++)f.ball(i%2?0xb7c530:0xea8734,-.622+.071*Math.sin(i),rise+1.191+i*.008,2.139+.067*Math.cos(i),.091,.084,.085)
  for(let i=0;i<3;i++){
    const x=1.327+.098*i
    f.flare(silver,x,rise+1.136,1.91,.083,.162,.083,0,pi)
    f.flare(0x88868b,x,rise+1.245,1.91,.084,.066,.084)
    f.rod(silver,x,rise+1.304,1.91,.045,.045,.045)
  }
  f.box(espresso,.834,rise+1.114,2.109,.158,.147,.106)
  f.box(espresso,.834,rise+1.243,2.124,.35,.226,.025,0,0,.316)
  f.lamp(0xf6725c,.834,rise+1.233,2.143,.197,.029,.014)
}
function table(room,x,z,up,busy){
  const k=room.kit,block=up?room.balcony.block:room.block
  block(x,z,1.37,2.052)
  k.box(0x914033,x,up+.727,z,1.327,.082,.792)
  k.rod(espresso,x,up+.356,z,.089,.701,.089)
  k.rod(espresso,x,up+.025,z,.418,.041,.418)
  for(const s of both){
    const y=z+.699*s
    for(const a of both)for(const b of both)
      k.box(espresso,x+.205*a,up+.217,y+.179*b,.042,.382,.041)
    k.box(s>0?seat:0xd9ae82,x,up+.428,y,.549,.103,.461)
    k.box(espresso,x,up+.803,y+.21*s,.549,.225,.035)
    for(const side of both)k.box(espresso,x+.235*side,up+.601,y+.212*s,.046,.468,.052)
    if(busy)room.waiting.push({variant:up?s===1?12:19:s===1?10:17,x,z:y,ground:up,yaw:s===1?0:pi,seated:.481,speed:0,
      phase:s===1?.396:2.989,table:{snack:true,side:s,height:.768,distance:.699}})
    else{
      k.rod(silver,x,up+.837,z+s*.219,.101,.148,.101)
      k.rod(0xf26136,x,up+.91,z+s*.219,.087,.013,.087)
    }
  }
  k.rod(bronze,x-.55,up+.889,z,.094,.242,.094)
  k.lamp(0xffcd6b,x-.55,up+1.023,z,.152,.091,.143)
  k.box(0x282644,x+.474,up+.899,z,.182,.264,.063,0,0,.094)
  k.box(bronze,x+.474,up+.954,z+.041,.132,.029,.012)
}
function concert(room,f,up){
  const k=room.kit
  for(const s of both){
    const x=1.678*s
    f.box(0x25212b,x,up+2,.16,.442,.752,.324)
    for(let i=0;i<5;i++)f.box(0x393543,x,up+1.745+.042*i,.327,.352,.019,.011)
    f.rod(0x393543,x,up+2.151,.322,.24,.021,.24,0,0,pi/2)
    f.rod(espresso,x,up+2.151,.344,.082,.027,.082,0,0,pi/2)
  }
  for(let i=-9;i<=9;i++){
    const shade=[0xd27d79,0xdb80a2,0xa84b58,0xb33e44][(i+9)%4]
    f.box(shade,i*.141,up+1.42,.09,.16,2.788,i%2?.162:.226)
  }
  for(const s of both)f.lamp(s===1?0xfb7b54:0x7d46eb,0,up+1.989+s*.292,.211,2.636,.014,.026)
  f.box(mahogany,0,up+2.797,.262,2.786,.098,.144)
  const [x,y,z]=f.point(0,up,.526)
  plant(k,x,y,z,1.344)
  f.block(0,.54,.633,.638)
}

export function relab(room){
  const k=room.kit,w=room.width*.5,d=room.depth*.5
  room.waiting=[]
  room.lighting.color.set(0xd67bab)
  const balcony=mezzanine(room,{
    x:w-1.42,width:1.88,start:2.536,end:-2.462,rise,count:19,left:3.37,right:5.786,near:1.842,far:-2.473,
    rail({ax,az,dx,dz,y,h,d,length,yaw,rake}){
      for(const mid of [.142,.799,1.017]){
        k.box(mid>1?bronze:espresso,ax+dx/2,y+h/2+mid,az+dz/2,length,mid>1?.052:.026,.062,yaw,rake)
      }
      const n=Math.ceil(d/.226)
      for(let i=0;i<=n;i++)k.box(espresso,ax+dx*i/n,y+.498+h*i/n,az+dz*i/n,.022,.991,.031)
    },
    slabTrim(a,b,c,d,up){
      const x=(a+b)*.5,z=(c+d)*.5
      k.box(0x482832,x,up+.004,z,b-a,.008,d-c)
      k.box(0x4f2027,x,up-.282,z,b-a,.03,d-c)
    },
    tread(x,z,y,width,step,up,i){
      k.box(i%2?mahogany:0x712e24,x,y/2,z,width,y,step)
      k.box(bronze,x,y-.016,z+step/2,width,.035,.034)
      if(i%3===0)k.lamp(0xea6444,x,y-.071,z+step/2,width-.012,.016,.018)
    },
  })
  // Second bar along the left wall, with a different orientation. The
  // mezzanine has its own obstacles and the projected cashiers keep both
  // floors clear at the shared XZ position.
  const upstairs={...room,block:balcony.block}
  counter(display(room,0,-d),0,false)
  counter(display(upstairs,-w,0,pi/2),rise,true)
  room.hosts=[{x:-w+1.037,z:0,ground:rise,variant:8,yaw:pi/2,phase:2.17,speed:0,
    seller:room.tenant,job:'outlet',apron:true,clerkName:'Бармен'}]
  panels(display(room,-w,0,pi/2),0)
  panels(display(upstairs,-.5,-d),rise)
  for(const x of [-w+1.562,-4.066])for(const s of both)table(room,x,s*2.08,0,x===-4.066&&s>0)
  table(room,1.954,1.818,0)
  table(room,4.676,1.047,0)
  for(const x of [-4.066,-.87,1.834])for(const s of both)table(room,x,s*2.519,rise,x===-4.066&&s<0)
  // On low detail show the pair seated on the current floor first.
  balcony.focus=p=>{
    const up=p.ground>rise*.5
    if(up!==!!room.waiting[0].ground)room.waiting.push(...room.waiting.splice(0,2))
  }
  concert(room,display(room,-5.355,-d),0)
  concert(room,display(upstairs,-.667,d,pi),rise)
  // Narrow hanging spotlights keep the middle of the opening clear.
  for(const up of [0,rise]){
    const top=up?room.height:rise-.297
    for(const z of [-2.84,.0,2.733]){
      k.box(espresso,-2.945,top-.041,z,11.774,.079,.063)
      for(let i=-2;i<=2;i++){
        const x=-2.914+2.35*i
        k.rod(espresso,x,top-.193,z,.164,.251,.164)
        k.lamp(i%2?0xd4a6ff:0xffe6c1,x,top-.322,z,.092,.028,.092)
      }
    }
    for(const x of [-4.311,1.135]){
      k.box(0x934940,x,top-.097,1.13,1.04,.177,.996)
      k.box(0x442732,x,top-.186,1.13,.91,.021,.881)
      for(let j=-4;j<=4;j++)k.box(0x72332d,x,top-.198,1.13+.084*j,.80,.022,.053)
    }
    const f=display(room,w,0,-pi/2)
    for(let i=0;i<32;i++){
      const n=(i-15.5)*.251
      f.box(i%2?0x7d3438:0xb73b39,n,up+1.488,.03,.256,2.957,i%2?.077:.111)
    }
    neon(f,up?'ВНИЗ   ·   ВЫХОД    →':'←    ВТОРОЙ БАР    ·    2 ЭТАЖ',0,up+2.425,.109,3.8,.464,true)
  }
  for(const s of both){
    k.box(0x301b22,w-1.42+1.053*s,rise*.46,-2.539,.208,rise*.92,.404)
    k.lamp(0xeb76ff,w-1.42+1.053*s,rise*.46,-2.33,.038,rise*.88,.018)
  }
  const upBar={x:-w+3.023,z:0,ground:rise,station:'screen',menu:'relab',seller:room.tenant,
    prompt:'ReLab · Меню наверху',read(g){g.ui.counter(this);return ''}}
  balcony.upstairs=upBar
  balcony.labels=['ReLab · Бар внизу','ReLab · Бар наверху']
  const advice=[
    'Бармен подмигивает. «Любите покислее? Тогда “Манго слинг”. Могу приготовить и наверху».',
    '«Почему здесь пробирки? У нас была лабораторная работа. Никто не хотел расходиться».',
    '«Если такси спросит, где вы, не говорите “на Воскресенской”. Добавьте “набережная”, а то уедет на проспект».',
  ]
  let turn=0
  // A small tasting stand below the stairwell. At both bars the cashier
  // opens the actual till menu. The signs beside the stairs are free.
  k.box(espresso,4.488,.453,-2.77,1.727,.905,.656)
  k.box(bronze,4.488,.929,-2.77,1.775,.061,.705)
  room.block(4.488,-2.77,1.775,.705)
  k.lamp(0xffdf8b,4.482,.985,-2.641,1.024,.049,.223)
  for(let i=0;i<9;i++){
    k.rod(0xf8ce46,4.08+.102*i,1.13,-2.641,.065,.247,.065)
    k.rod(0xffede3,4.08+.102*i,1.264,-2.641,.079,.029,.079)
  }
  neon(display(room,4.488,-2.92),'ПРОБИРКИ',0,.694,.499,1.027,.192,false)
  room.objects=[{x:4.488,z:-1.121,ground:0,prompt:'Про пробирки',read(){return advice[turn++%advice.length]}},upBar]
}
