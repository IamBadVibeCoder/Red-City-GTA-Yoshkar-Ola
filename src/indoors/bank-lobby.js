import {css,text} from './press.js'
import {display} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {laptop} from './tech-stock.js'

const ivory=0xf1ebe2,coal=0x282e35,steel=0x9ea0a2

function vase(g,u,y,v,flowers=false){
  g.rod(flowers?0x9eb7b2:0xb9ada1,u,y+.092,v,.117,.184,.117)
  for(let i=0;i<7;i++){
    const a=2.401*i,r=.074+.03*(i%2),x=u+r*Math.cos(a),z=v+r*Math.sin(a)
    const h=.125+.046*((i+1)%3)
    g.rod(0x648849,(u+x)*.5,y+.163+h*.5,(v+z)*.5,.008,h+.021,.008,
      Math.PI/2-a,0,Math.atan2(r,h))
    g.ball(i%2?0x41653e:0x67954b,x,y+.151+h,z,.061,.161,.044,Math.PI/2-a,0,.694)
    if(flowers)g.ball(0xfffce9,x,y+.193+h,z,.052,.098,.053,Math.PI/2-a,0,.253)
  }
}

function leaflet(g,u,y,v,tone){
  for(let i=0;i<3;i++){
    const dx=u+i*.009
    g.box(0xdcd9d6,dx,y+.082,v+.011*i,.114,.163,.012,0,0,-.157)
    if(i===2){
      g.box(tone,dx,y+.119,v+.026,.099,.063,.008,0,0,-.157)
      for(let j=0;j<3;j++)g.box(0x8c949a,dx,y+.044+j*.012,v+.036-j*.002,.091,.005,.006)
    }
  }
  g.box(steel,u,y+.012,v,.144,.024,.099)
}

// Padded wraparound backs. Curved seat shells for both groups share one
// vertex-coloured geometry, irrespective of chair count and colour.
function chair(g,m,u,v,tone,lean){
  const c=Math.cos(lean),s=Math.sin(lean)
  const point=(color,x,y,z)=>m.point(color,...g.point(u+c*x+s*z,y,v-s*x+c*z))
  const ring=(radius,y,full,lift=false)=>{
    const a=[]
    for(let i=0;i<=14;i++){
      const t=(i/14-.5)*(full?Math.PI*2:3.58)
      const lip=Math.max(0,Math.cos(t))
      a.push(point(tone,radius*Math.sin(t),y+(lift?.253*lip:0),-radius*Math.cos(t)))
    }
    return a
  }
  const rings=[ring(.34,.394,false),ring(.359,.597,false,true),ring(.348,.628,false,true),ring(.291,.62,false,true),ring(.286,.416,false)]
  for(let j=1;j<rings.length;j++){
    const a=rings[j-1],b=rings[j]
    for(let k=0;k<a.length-1;k++)m.quad(a[k],b[k],b[k+1],a[k+1])
  }
  for(const k of [0,14]){
    m.quad(rings[0][k],rings[1][k],rings[3][k],rings[4][k])
    m.tri(rings[1][k],rings[2][k],rings[3][k])
  }
  const base=ring(.295,.35,true),middle=ring(.331,.397,true),top=ring(.293,.447,true)
  const center=point(tone,0,.448,0)
  for(let k=0;k<14;k++){
    m.quad(base[k],middle[k],middle[k+1],base[k+1])
    m.quad(middle[k],top[k],top[k+1],middle[k+1])
    m.tri(center,top[k],top[k+1])
  }
  for(const a of [-1,1])for(const b of [-1,1])
    g.rod(0xb39472,u+a*.173,.182,v+b*.171,.048,.367,.048,0,a*.12,-b*.111)
}

function coffee(g,u,v){
  g.box(0x343338,u,1.176,v,.418,.522,.275)
  g.box(0x64615c,u,1.295,v+.143,.398,.26,.045)
  g.lamp(0xb3d2c2,u,1.327,v+.169,.178,.081,.013)
  g.box(steel,u,1.167,v+.166,.14,.08,.113)
  g.box(0x282627,u,.937,v+.187,.354,.047,.221)
  g.rod(ivory,u,1.017,v+.216,.091,.118,.091)
  g.rod(0x422c20,u,1.078,v+.216,.071,.008,.071)
}

function featurePanel(g,style,l){
  if(style.leaves)g.label('monstera',248,173,(c,W,H)=>{
    c.fillStyle='#f3f5e1';c.fillRect(0,0,W,H)
    for(let j=0;j<5;j++){
      c.save();c.translate(29+47*j,72+32*Math.sin(5.1*j));c.rotate((j%2?-.672:.531)+.111*j)
      c.lineWidth=2;c.strokeStyle='#508458';c.beginPath();c.moveTo(0,49);c.lineTo(0,-29);c.stroke()
      for(let i=0;i<5;i++)for(const s of [-1,1]){
        c.fillStyle=i%2?'#639348':'#447837'
        const w=i<3?10+i*5:31-(i-2)*6
        c.beginPath();c.ellipse(s*w*.65,-29+i*12,w*.789,5,s*.51,0,Math.PI*2);c.fill()
      }
      c.restore()
    }
  },0,1.796,-.493,l+.663,2.426,false)
  else if(style.diagonal){
    const w=l+.188
    g.box(0x103572,0,1.763,-.495,w,2.658,.055)
    for(let i=0;i<3;i++)g.box([0x075994,0x1066b8,0x268aca][i],w*(.19-i*.165),1.764,-.457,.256,2.746,.013,0,-.276)
    g.label('service',164,127,(c,W,H)=>{
      c.fillStyle='#0156af';c.fillRect(0,0,W,H)
      text(c,'Консультации',W/2,H*.37,W*.845,'600 23px Arial','#ffffff')
      text(c,'Вклады и карты',W/2,H*.661,W*.836,'500 18px Arial','#cae7ff')
    },0,2.151,-.392,.995,.682,false)
  }else if(style.fins){
    for(let i=-9;i<=9;i++)g.box(style.green?0x8a9e85:style.trim,i*l/19,1.619,-.468,.071,2.992,.123)
    g.box(0xeee9dc,0,2.032,-.376,1.756,.435,.086)
    g.label('welcome',312,78,(c,W,H)=>{
      c.fillStyle='#f6f1ed';c.fillRect(0,0,W,H)
      text(c,'Добро пожаловать',W/2,H*.52,W*.91,'700 27px Arial',style.accent)
    },0,2.037,-.329,1.722,.388)
  }else{
    g.box(style.trim,0,1.408,-.465,l+.183,2.813,.088)
    for(let i=0;i<4;i++)g.box(0x97918b,(i-1.5)*l*.277,1.408,-.417,.014,2.813,.017)
    g.lamp(0xfde5b5,0,2.79,-.397,l+.163,.033,.024)
  }
}

// The furniture by the entrance keeps the original footprint. A second
// lounge fits the long side walls, beyond the public counter queue.
export function bankSeat(room,x,z,length,side){
  const g=display(room,x,z,-side*Math.PI/2)
  const style=room.profile.lobby,mode=style.seats
  const high=mode==='high',low=mode==='low'
  const color=side===1&&style.pendant?0x99a7b3:style.seat
  const mesh=room.seatMesh??=surface(room,'Мягкие кресла')
  featurePanel(g,style,length)
  const span=length/2-.446
  for(const s of [-1,1]){
    const u=s*span
    if(!low&&!high)chair(g,mesh,u,0,color,-s*.714)
    else{
      const cover=high?1.337:.884
      for(const a of [-1,1])for(const b of [-1,1])
        g.box(style.trim,u+a*.262,.089,b*.235,.053,.176,.05,0,.081*a)
      g.box(color,u,.294,0,.75,.274,.682)
      g.box(color,u,.424,.076,.693,.099,.554)
      g.box(color,u,cover/2+.116,-.289,.763,cover-.22,.129)
      g.box(color,u,.697,-.202,.663,.435,.14,0,0,-.098)
      for(const a of [-1,1]){
        g.box(color,u+a*.349,.492,.032,.099,.312,.644)
        if(high)g.box(color,u+a*.349,.956,-.116,.082,.72,.456)
      }
    }
  }
  furnishings(room,style,side,mesh)
  if((mode==='round'||room.waiting?.length)&&side===1)mesh.finish()
  const y=low?.452:.714
  const w=Math.min(.761,length-1.723)
  g.rod(steel,0,.032,0,.412,.064,.412)
  g.rod(ivory,0,y*.5,0,.091,y,.084)
  g.rod(mode==='round'?ivory:style.trim,0,y,0,w,.063,w)
  if(style.laptop||style.flowers)laptop(g,-.069,y+.034,.097,0)
  else leaflet(g,-.093,y+.034,.051,style.accent)
  vase(g,.137,y+.033,-.131,style.flowers)
  if(style.pendant){
    const drop=room.height-2.352
    g.rod(coal,0,room.height-drop/2,0,.02,drop,.02)
    g.flare(0xb88c5b,0,2.211,0,.482,.321,.482)
    g.rod(0xffdb99,0,2.053,0,.461,.018,.461,0,0,0,false)
  }
}

function foliage(g,u,v){
  g.rod(0x858780,u,.029,v,.396,.058,.396)
  g.rod(0xd0cec6,u,.316,v,.417,.575,.417)
  g.rod(0x564633,u,.608,v,.392,.018,.392)
  for(let i=0;i<18;i++){
    const yaw=2.401*i,h=.319+.183*(i%4),lean=.194+(i%3)*.255
    const x=Math.sin(yaw),z=Math.cos(yaw)
    const r=Math.sin(lean)*h*.5
    g.rod(0x436a42,u+x*r,.605+h*.5,v+z*r,.013,h*1.14,.013,yaw,0,lean)
    g.ball([0x759650,0x356342,0x598643][i%3],u+x*(r+.062),.641+h*.826,v+z*(r+.062),
      .161,.538,.062,yaw,0,lean+.3)
  }
}

function furnishings(room,style,side,mesh){
  const {width:w,depth:d,height:h}=room
  const broad=w>=10.3&&d>=11.75
  const g=display(room,side*w/2,broad?.584:.387,-side*Math.PI/2)
  const span=broad?2.871:1.961
  const color=style.diagonal?0x103572:style.green?0x708e70:style.flowers?0xf9f4ed:style.trim
  g.box(color,0,1.732,.064,span,2.994,.121)
  for(const s of [-1,1]){
    g.box(style.trim,s*(span*.5+.021),1.728,.085,.043,3.008,.158)
    g.lamp(0xffefd7,s*(span*.5-.022),1.729,.141,.032,2.97,.018)
  }
  // An original illustration of the river, never a photograph of the bank.
  const river=style.green||style.fins
  if(style.leaves)featurePanel(display(room,side*(w*.5-.631),.584,-side*Math.PI/2),style,2.068)
  else g.label('service-art-'+side,320,228,(c,W,H)=>{
    const sky=c.createLinearGradient(0,0,0,H)
    sky.addColorStop(0,river?'#639598':'#214879')
    sky.addColorStop(.58,river?'#dcebbe':'#8fc1d4')
    sky.addColorStop(1,river?'#5e968b':'#235077')
    c.fillStyle=sky;c.fillRect(0,0,W,H)
    c.fillStyle='#ffecb4'
    c.beginPath();c.arc(side===1?237:97,75,29,0,Math.PI*2);c.fill()
    for(let i=-1;i<13;i++){
      const x=i*31,y=122-(i*7%5)*7
      c.fillStyle=i%2?'#396876':'#507d7d';c.fillRect(x,y,31,146-y)
      c.beginPath();c.moveTo(x,y);c.lineTo(x+15.5,y-23+i%4);c.lineTo(x+31,y);c.fill()
      c.fillStyle='#d9e8ca'
      for(let j=0;j<3;j++)for(let m=0;m<2;m++)c.fillRect(x+5+j*8,y+7+11*m,4,7)
      c.fillStyle='#ffffff61';c.fillRect(x*.93+16,155+i*4,24+i*1.76,3)
    }
    c.fillStyle='#224259';c.fillRect(0,145,W,6)
  },0,1.984,.13,span-.188,1.853,false)
  if(!broad)return
  g.block(0,.691,2.792,1.344)
  const half=.905
  for(const a of [-1,1])chair(g,mesh,a*half,.658,style.seat,-a*.275)
  const v=.77
  g.rod(steel,0,.032,v,.57,.055,.57)
  g.rod(ivory,0,.355,v,.105,.651,.105)
  g.rod(style.flowers?ivory:style.trim,0,.747,v,.889,.065,.889)
  if(style.laptop||style.flowers)laptop(g,-.083,.782,v+.083,1)
  else leaflet(g,-.163,.784,v+.094,style.accent)
  vase(g,.196,.78,v-.146,style.flowers)
  if(d>=13)for(const a of [-1,1]){
    const u=a*1.704
    foliage(g,u,.554)
    g.block(u,.48,.531,.66)
  }
  if(side===-1&&w<13)return
  const [x,,z]=g.point(half*side,0,.689)
  const waiting=room.waiting??=[]
  const index=(room.seed+(room.door.id||0))%6
  const variant=(side===1?[27,7,30,17,24,29]:[28,16,31,26,13,22])[index]
  waiting.push({x,z,variant,speed:0,yaw:-side*1.288,
    phone:side===1&&index!==2,phase:side===1?1.13:2.08,seated:.449})
  if(style.pendant||style.green||style.flowers){
    g.rod(coal,0,h-.381,v,.024,.76,.024)
    g.flare(style.flowers?0xb44945:0x9b7856,0,h-.862,v,.534,.276,.534)
    g.rod(0xffde9c,0,h-.997,v,.512,.018,.512,0,0,0,false)
  }
}

function backWall(room,style){
  const {width:w,depth:d,height:h}=room
  const back=display(room,0,-d*.5)
  const width=Math.min(5.266,w-.549)
  if(style.halva||style.localDesk){
    const halva=style.halva
    const panel=halva?width:2.217,mark=halva?'ХАЛВА':'Россельхозбанк'
    if(halva)back.box(style.accent,0,1.518,.055,width,2.973,.087)
    else{
      // Architectural pilaster against the rear wall, clear of the playable aisle.
      back.box(ivory,-width*.958,h*.5,.162,.544,h,.293)
      back.box(0x9b958c,-width*.958,.144,.171,.563,.287,.311)
    }
    const tone=halva?style.accent:0x316745
    back.label('lobby',512,102,(c,W,H)=>{
      c.fillStyle=css(tone);c.fillRect(0,0,W,H)
      text(c,mark,W/2,H*.511,W*.924,halva?'700 83px Arial':'600 59px Arial',0xffffff)
    },0,2.443,.132,panel*.811,halva?.86:.416,false)
    for(const s of [-1,1]){
      const x=s*(width*.5+1.052)
      back.box(0xd0ccb9,x,2.165,.047,.742,.937,.077)
      back.box(halva?0x233885:0xe9e9df,x,2.165,.095,.674,.873,.027)
      back.box(style.accent,x,1.911,.119,.659,.324,.016)
      for(let j=0;j<4;j++)back.box(ivory,x,1.851+j*.043,.136,.474,.012,.008)
    }
    return
  }
  const color=style.diagonal?0x0d3866:style.fins?0xb5c2b5:style.trim
  back.box(color,0,h*.5,.087,width,h-.035,.167)
  if(style.fins){
    for(let j=-15;j<=15;j++)
      back.box(style.green?0x7d977a:style.trim,j*width/31,h*.5,.185,.054,h-.064,.072)
  }else{
    for(let i=-2;i<=2;i++)
      back.box(style.diagonal?0x165ca1:0x938677,i*width*.198,h*.5,.169,.018,h-.063,.017)
    if(style.diagonal)for(let i=-2;i<=2;i++)
      back.box([0x0871b8,0x5f9acb,0x284784][(i+2)%3],i*.486,h*.5,.187,.412,h-.106,.027,0,-.346)
  }
  const panel=Math.min(width-.481,4.14)
  const tone=style.green||style.flowers?0xf9f8f6:style.accent
  const foreground=tone===style.accent?0xffffff:style.accent
  back.box(tone,0,2.626,.267,panel,.911,.108)
  back.label('lobby',512,114,(c,W,H)=>{
    c.fillStyle=css(tone);c.fillRect(0,0,W,H)
    text(c,room.scene.name,W/2,H*.417,W*.894,'700 61px Arial',foreground)
    text(c,'Услуги для частных клиентов',W/2,H*.793,W*.878,'500 19px Arial',foreground)
  },0,2.627,.328,panel-.045,.873,false)
  back.lamp(0xffedd2,0,2.174,.31,panel,.035,.032)
  if(w<7)return
  for(const s of [-1,1]){
    const x=s*(w/4+width/4),span=w/2-width/2-.178
    back.box(style.trim,x,1.032,.139,span,1.911,.267)
    for(let j=0;j<6;j++){
      const a=x+(j-2.5)*span/6
      back.box(style.trim,a,.491,.284,span/6-.023,.813,.073)
      back.box(0x8b7b68,a,.827,.322,.087,.02,.018)
    }
    back.box(s===1?ivory:0xddd4c6,x,1.452,.19,span-.076,1.077,.183)
    back.lamp(0xffedd6,x,1.951,.311,span-.087,.025,.02)
    back.box(0xb3a38f,x,.933,.232,span,.06,.432)
    if(style.play&&s===1){
      for(let j=0;j<5;j++)for(let row=0;row<(j===2?3:j%2+1);row++){
        const a=x+(j-2)*.173,b=1.048+row*.16
        back.box([0x8cbb58,0xdf744b,0x5babc0,0xdfb654][(j+row)%4],a,b,.345,.148,.154,.146)
        back.box(0xf7ecdb,a,b,.417,.047,.054,.009)
      }
    }else if(style.coffee&&s===-1)coffee(back,x,.319)
    else{
      for(let j=-2;j<=2;j++){
        const a=x+j*span*.142
        if(j===0)vase(back,a,.963,.348,style.flowers)
        else leaflet(back,a,.963,.361,style.accent)
      }
    }
  }
}

export function bankDesk(room,length){
  const style=room.profile.lobby,z=room.zCounter
  const g=display(room,0,z),trim=style.trim
  backWall(room,style)
  g.box(coal,0,.073,0,length-.089,.146,.724)
  g.box(trim,0,.494,0,length,.832,.758)
  g.box(style.edge||style.accent,0,.718,.382,length,.086,.023)
  g.box(ivory,0,.971,0,length+.12,.102,.87)
  g.lamp(0xffe6c6,0,.912,.416,length,.023,.019)
  for(let i=-1;i<=1;i++)g.box(0xa19788,i*length*.25,.427,.384,.016,.478,.022)
  if(style.halva){
    for(const s of [-1,1]){
      const x=s*length*.269
      g.box(0x283978,x,1.031,.15,.818,.018,.509)
      g.box(0x28272b,x,1.128,-.207,.083,.194,.082)
      g.box(0x262427,x,1.318,-.196,.603,.373,.068)
      g.box(0x323336,x,1.316,-.152,.376,.216,.038)
    }
  }else laptop(g,-.548,1.022,.03,1)
  leaflet(g,length*.384,1.022,.165,style.accent)
  if(!style.halva)vase(g,length*.306,1.022,-.093,style.flowers)
  g.box(0x41444a,.125,1.033,.084,.359,.018,.249)
  g.box(0xf9f8ed,.125,1.047,.084,.328,.012,.215)
  for(let i=-2;i<=2;i++)g.box(0x959eaa,.125,1.055,.084+i*.023,.223,.003,.004)
  g.box(0x303a49,.317,1.049,.084,.014,.013,.141,.217)
  // Same service desk dimensions and approach as the undressed game room.
  room.block(0,z,length+.12,.87)
}
