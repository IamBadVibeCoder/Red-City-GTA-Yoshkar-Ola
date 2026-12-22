import {display} from './retail-fixtures.js'
import {text,css} from './press.js'
import {plaque} from './hardware-desk.js'
import {instruments,painting,pingPong} from './open-day-toys.js'

const pi=Math.PI,white=0xf8f2de,blue=0x315b9d,brown=0x734227,red=0xc54334,green=0x779c50
const colors=[red,0xf5bd31,blue,green,0x985e9b,0x2f9189]

function songBoard(c,w,h,summer){
  const tree=(x,y,r)=>{
    c.fillStyle='#645642';c.fillRect(x-4,y,8,56)
    c.fillStyle='#507754'
    for(let i=0;i<3;i++){
      const v=y-4-i*r*.53,l=r*(1-i*.17)
      c.beginPath();c.moveTo(x,v-r*1.21);c.lineTo(x-l,v+11);c.lineTo(x+l,v+11);c.fill()
    }
  }
  c.fillStyle='#d9edf1';c.fillRect(0,0,w,h)
  c.fillStyle=summer?'#8fc06c':'#f8eadd';c.fillRect(0,175,w,84)
  c.fillStyle='#ca995b';c.fillRect(135,104,144,89)
  c.fillStyle=summer?'#b74b2c':'#509a41';c.beginPath()
  c.moveTo(117,111);c.lineTo(208,33);c.lineTo(298,111);c.fill()
  c.fillStyle='#7d391b';c.fillRect(185,132,34,61)
  for(const x of [156,249]){
    c.fillStyle='#186694';c.fillRect(x-14,126,31,37)
    c.strokeStyle='#fffded';c.lineWidth=3;c.strokeRect(x-14,126,31,37)
    c.fillStyle='#fff9ce';c.fillRect(x,126,3,37);c.fillRect(x-14,145,31,3)
  }
  tree(64,148,42);tree(311,169,31);tree(381,137,45);tree(122,201,23)
  if(summer){
    c.fillStyle='#ffda65';c.beginPath();c.arc(132,39,23,0,2*pi);c.fill()
  }else for(let j=0;j<44;j++){
    c.fillStyle='#feffff'
    c.beginPath();c.arc(11+j*91%408,7+j*67%181,2.4,0,pi*2);c.fill()
  }
}

function cabinets(room,f,light){
  const k=room.kit
  const p=room.profile
  for(const s of [-1,1]){
    const x=s*(room.width/2-1.153)
    f.box(0xdcc094,x,.341,.284,1.267,.677,.541)
    f.box(0xb89668,x,.041,.295,1.279,.082,.574)
    f.block(x,.286,1.27,.552)
    for(const i of [-1,1]){
      f.box(light?white:0xe9ce9e,x+i*.314,.354,.562,.612,.534,.029)
      f.box(brown,x+i*.068,.479,.601,.055,.024,.044)
    }
    f.box(0xd0a76e,x,.656,.443,1.267,.054,.369)
    for(let j=0;j<3;j++){
      const u=x+(j-1)*.419,c=light?white:colors[(j+3+(s>0?1:0))%6]
      f.box(c,u,1.067,.31,.411,.78,.228)
      f.box(brown,u+.091,1.117,.434,.022,.094,.027)
      f.ball(c,u,1.482,.303,.404,.185,.217)
    }
    if(!light)for(let j=0;j<5;j++)f.rod(colors[j],x+(j-2)*.116,.713,.528,.084,.093,.083)
    else f.box(p.accent,x,.702,.503,.624,.038,.158)
  }
  const u=-room.width/2+1.123,z=.096
  room.block(u,z,1.159,1.539)
  k.box(light?white:0xe9c89b,u,.28,z,.875,.56,1.37)
  for(let i=0;i<3;i++){
    const c=light?white:[red,0xf2c638,blue][i]
    k.box(c,u+.449,.114+.173*i,z,.062,.157,1.355)
    k.box(brown,u+.471,.114+.173*i,z,.044,.043,.15)
  }
  if(light){
    for(let j=0;j<6;j++){
      k.box(white,u,.721+.137*j,z,.579,.112,1.272)
      for(let i=0;i<=6;i++){
        const color=colors[(j+i)%6],v=z+.152*(i-3),y=.728+.137*j
        k.box(color,u+.292,y,v,.027,.093,.113)
      }
    }
  }else{
    for(let i=0;i<3;i++){
      const v=z+(i-1)*.374
      k.box(brown,u,.657,v,.297,.14,.192)
      k.rod(blue,u,.719,v,.034,.291,.034)
      for(let j=0;j<5;j++)k.rod(colors[(i+j)%6],u,.755+j*.042,v,.191-j*.027,.041,.191-j*.027)
    }
  }
}

function flags(room){
  const {width:w,depth:d,height:h,kit:k}=room
  const drop=h-.18
  for(let j=0;j<3;j++){
    const z=-d*.284+j*d*.253
    for(let i=-9;i<=9;i++){
      const x=i*(w-.61)/19,y=drop-.281*Math.cos(i*.174)
      k.box(0x39787a,x,y,z,(w-.61)/19+.006,.009,.012,0,.112*Math.sin(i*.174))
      const c=colors[(j*4+i+12)%6]
      for(let t=0;t<6;t++)k.box(c,x,y-.029-.062*t,z,.324-.053*t,.064,.013,0,.035*Math.sin(i))
    }
  }
}

function athletic(room){
  const {kit:k,width:w,depth:d}=room
  const f=display(room,w/2,-.33,-pi/2)
  flags(room)
  for(let i=0;i<7;i++)f.box([0xe5e2a2,0xecdebd,0xecbd9e,0xceedc5][i%4],0,.73+i*.254,.023,d-.234,.25,.041)
  const x=w/2-.514,z=d/2-1.802
  for(let n=0;n<3;n++){
    const y=.238+n*.42
    k.box(brown,x,y,z,.537,.052,2.001)
    for(let j=0;j<5;j++){
      const v=z+(j-2)*.371
      k.ball(colors[(j+n)%6],x,y+.196,v,.353,.349,.342)
    }
  }
  for(const s of [-1,1])k.box(blue,x,.671,z+s*.977,.042,1.325,.044)
  room.block(x,z,.55,2.049)
  const gx=-w/2+1.326,gz=-1.173
  room.block(gx,gz,1.36,2.063)
  for(let i=0;i<16;i++){
    const a=pi*(i+.5)/16
    k.box(0x75b834,gx+.61*Math.cos(a),.18+.61*Math.sin(a),gz,.112,.128,2.041,0,a-pi/2)
  }
  for(const s of [-1,1])k.box(0x53a94a,gx+s*.604,.122,gz,.144,.244,2.081)
  const back=display(room,0,-d/2)
  back.label('patyr',464,164,(c,w,h)=>{
    c.fillStyle='#f8eacf';c.fillRect(0,0,w,h)
    for(let i=0;i<55;i++){
      const x=17+i*97%436,y=12+i*59%147
      c.strokeStyle='#edb571';c.lineWidth=1.6
      if(y>32&&y<129)continue
      if(i%2)c.strokeRect(x-6,y-6,13,13)
      else{c.beginPath();c.arc(x,y,7,0,pi*2);c.stroke()}
    }
    text(c,'Изи патыр',232,72,401,'bold 53px Georgia',0x783c2e)
    text(c,'Маленький богатырь',232,112,382,'bold 25px Arial',0x935421)
  },0,2.147,.044,4.389,1.637)
  painting(room,'sports')
}

function stage(room,f){
  const {depth:d,width:w}=room
  const side=display(room,w/2,0,-pi/2)
  for(let u=-d/2+.107;u<d/2;u+=.192)side.box(0x8e5732,u,1.637,.018,.021,3.291,.032)
  for(const s of [-1,1]){
    for(let j=0;j<11;j++)f.box(j%2?0x872d27:0x9c3732,s*(2.149+j*.138),1.797,.139,.166,3.174,.122,.441*s)
  }
  f.box(0x6a2228,0,3.073,.176,7.208,.511,.161)
  f.label('party',432,224,(c,w,h)=>songBoard(c,w,h,true),0,1.973,.038,4.241,2.196)
  for(const s of [-1,1]){
    const x=2.12*s
    f.rod(dark,x,.763,.672,.045,1.493,.045)
    f.rod(dark,x,.028,.672,.407,.037,.407)
    f.box(dark,x,1.603,.671,.539,.764,.406)
    for(const i of [0,1])f.rod(i?0x646473:0x373639,x,1.461+.298*i,.889,.317-.167*i,.041,.317-.167*i,0,0,pi/2)
    f.block(x,.671,.559,.449)
  }
  pingPong(room)
}
const dark=0x272533

function forest(room){
  const {kit:k,width:w,depth:d}=room
  for(const s of [-1,1]){
    const x=s*(w/2-.642),z=d*.263
    k.rod(brown,x,.826,z,.178,1.644,.164)
    k.ball(0x90ad48,x,1.643,z,.837,1.323,.736)
    for(let i=0;i<19;i++){
      const a=i*2.39,y=1.659+.428*Math.sin(i*1.419),r=.411-.179*Math.abs(y-1.659)
      k.ball(i%3?0xe6a348:0xe16a2a,x+r*Math.cos(a),y,z+r*Math.sin(a),.174,.221,.151)
    }
    room.block(x,z,.871,.827)
  }
  painting(room,'forest')
}

function music(room){
  const right=display(room,room.width/2,1.923,-pi/2)
  for(let i=-2;i<=2;i++)right.box(0x958177,-2.163,1.984+i*.106,.013,3.519,.013,.024)
  for(let i=-4;i<=4;i++){
    const u=-2.163+i*.353,y=1.984+.159*Math.sin(i*1.912),c=colors[(i+5)%6]
    right.rod(c,u,y,.036,.171,.035,.116,0,.271,pi/2)
    right.box(c,u+.074,y+.197,.042,.026,.419,.038)
    right.box(c,u+.152,y+.369,.042,.191,.058,.027,0,-.192)
  }
  for(let i=0;i<5;i++){
    const u=(i-2)*.573
    right.box(blue,u,.167,.341,.365,.316,.329)
    right.box(blue,u,.458,.171,.372,.374,.043)
    right.label('clef',64,63,(c,w,h)=>{
      c.fillStyle=css(blue);c.fillRect(0,0,w,h)
      c.fillStyle='#f2ede1'
      c.beginPath();c.ellipse(26,46,9,6,-.284,0,2*pi);c.fill()
      c.fillRect(32,13,3,33);c.fillRect(33,13,13,4)
    },u,.466,.197,.285,.283)
    right.block(u,.346,.378,.423)
  }
  instruments(room)
}

// Original wall painting for the play room on Festivalnaya. The central
// easel and its four interactive cards remain a playable activity.
function animals(c,w,h){
  c.save()
  c.scale(w/432,h/204)
  c.fillStyle='#efe9e1'
  c.fillRect(0,0,432,204)
  const oval=(x,y,a,b,color,angle=0)=>{
    c.fillStyle=color
    c.beginPath()
    c.ellipse(x,y,a,b,angle,0,2*Math.PI)
    c.fill()
  }
  const face=(x,y,spread)=>{
    for(const s of [-1,1]){
      oval(x+spread*s,y,2.7,3.8,'#413137')
      oval(x+spread*s-.4,y-.6,.89,1.23,'#fff6df')
    }
  }
  const dark='#77503d',amber='#efaa4b',gold='#ffd07c',blue='#6ba9ce'
  const grass=['#7ca446','#539444','#b3c453']
  for(let i=0;i<47;i++)oval(5+i*9,183-(i%6)*3,8,18,grass[i%3],(i%4-2)*.41)
  for(const [x,y,a] of [[53,111,.109],[35,96,-.638],[75,68,.787],[50,66,-.3]])oval(x,y,6,55,dark,a)
  for(let i=0;i<26;i++){
    const a=2.4*i,r=Math.sqrt(i)
    oval(54+10*r*Math.cos(a),57+7.13*r*Math.sin(a),6,11,grass[i%3],a)
  }
  for(const s of [-1,1]){
    oval(181+s*13,155,10,19,amber)
    oval(294+s*17,159,12,17,blue)
    oval(294+s*17,170,11,6,'#a4cee6')
  }
  oval(181,131,23,31,amber)
  oval(181,143,12,14,gold)
  for(let i=0;i<13;i++){
    const a=i/13*2*Math.PI
    oval(181+31*Math.cos(a),96+27*Math.sin(a),12,12,'#ba6e3c')
  }
  oval(181,96,29,27,amber)
  oval(181,109,14,9,gold)
  oval(181,103,6,4,dark)
  face(181,94,12)
  oval(294,128,34,32,blue)
  for(const s of [-1,1]){
    oval(294+33*s,91,21,29,blue)
    oval(294+35*s,91,15,20,'#e3a9bc')
  }
  oval(294,94,30,29,blue)
  oval(296,117,6,21,'#89bad7',-.211)
  oval(304,132,11,6,'#89bad7',-.14)
  face(294,93,13)
  for(const [x,y,color]of [[112,52,'#ea817e'],[222,39,'#dc9bc0'],[372,61,'#deb44c']]){
    oval(x-6,y,6,10,color,-.65)
    oval(x+6,y,6,10,color,.65)
    oval(x,y+3,1.9,8,dark)
  }
  c.restore()
}
function boom(room,f){
  f.label('playwall69',584,271,animals,0,1.785,.028,7.408,3.009)
  const k=room.kit,white=0xf5eee4
  for(const x of [-2.947,2.947]){
    f.block(x,.245,2.065,.532)
    for(let j=0;j<4;j++)f.box(white,x,.054+j*.348,.209,2.032,.053,.404)
    for(let j=0;j<=5;j++)f.box(white,x+(j-2.5)*.401,.584,.214,.047,1.135,.391)
    for(let j=0;j<10;j++){
      const u=x+(j%5-2)*.401,y=.259+Math.floor(j/5)*.351
      f.box(j%2?0xd7e3de:0xd9d3c8,u,y,.228,.329,.288,.352)
      f.box(0x9b9792,u,y+.025,.409,.09,.024,.021)
    }
  }
  const a=-room.width*.5+.842
  k.box(0x9fbc99,a+.72,.009,-.881,2.369,.017,2.654)
  for(let j=-1;j<=1;j++)k.box(0xe2dfcc,a+.72,.021,-.978+.657*j,2.287,.008,.222)
  k.box(white,a,.106,-1.821,1.127,.211,1.104)
  room.block(a,-1.821,1.165,1.131)
  for(const s of [-1,1]){
    k.box(0xead8b8,a+s*.318,.826,-1.821,.052,1.464,1.144,0,s*.422)
    for(const b of [-1,1])k.rod(0x966d42,a+s*.252,.91,-1.821+b*.577,.042,1.839,.042,0,s*.422)
  }
  k.box(0xeee7d3,a,.713,-2.404,1.197,1.229,.042)
  k.ball(0x5085a6,a+.779,.232,-1.532,.471,.472,.473)
}
export function fair(room){
  const {profile:p,depth:d,width:w}=room
  const front=display(room,0,-d/2)
  if(p.code==='boom69'){
    boom(room,front)
    painting(room,'baby')
    return
  }
  if(p.mode==='club'){stage(room,front);return}
  if(p.code==='sports'){athletic(room);return}
  const letters=p.code==='baby'||p.code==='studio'
  cabinets(room,front,letters)
  if(!letters)front.label('illustration',432,224,(c,w,h)=>songBoard(c,w,h,false),0,1.989,.052,3.624,1.897)
  else{
    front.box(white,0,1.78,.045,4.052,1.725,.093)
    for(let j=0;j<3;j++){
      for(let i=0;i<9;i++){
        const x=(i-4)*.402,y=1.54+j*.351,c=colors[(i+2*j)%6]
        front.box(c,x,y,.118,.328,.315,.046)
        const letter='АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ'[9*j+i]
        front.label('abc'+letter,44,44,(ctx,W,H)=>{
          ctx.fillStyle=css(c);ctx.fillRect(0,0,W,H)
          text(ctx,letter,22,22,40,'bold 36px Arial',white)
        },x,y,.144,.292,.283)
      }
    }
    front.box(0xdde1e0,0,1.169,.126,4.123,.067,.219)
  }
  if(['palms','orchestra','musicbox'].includes(p.code))music(room)
  else if(p.code==='forest')forest(room)
  else painting(room,letters?'baby':p.code==='folk'?'folk':'picture')
  if(p.code==='folk'){
    const f=display(room,w/2,1.921,-pi/2)
    for(let j=-1;j<2;j++){
      const u=j*.784
      f.box(white,u,1.873,.042,.65,1.197,.038)
      for(let i=-4;i<=4;i++)for(const s of [-1,1]){
        const v=1.886+s*(.228+.051*(i%2))
        f.box(red,u+.058*i,v,.074,.063,.071,.016,0,pi/4)
      }
    }
  }
}

export function language(room){
  if(room.profile.code==='england57'){
    const f=display(room,room.width/2,.726,-pi/2)
    for(let i=0;i<16;i++)f.box(i%2?0xa36944:0xc58a5d,i*.144-3.532,1.601,.039,.127,3.202,.061)
    for(let j=0;j<12;j++){
      const a=j*pi/6
      f.box(0x262b32,.338+.898*Math.sin(a),1.826+.898*Math.cos(a),.062,.121,.047,.061,0,a)
    }
    f.box(0x292b31,.542,1.848,.091,.494,.032,.049,0,.088)
    f.box(0x292b31,.278,2.117,.089,.036,.617,.047,0,.217)
    plaque(f,2.069,1.781,.075,1.404,.597,'EngLand',0xaa282f,'ENGLISH CLUB')
    return
  }
  if(room.profile.code==='ok23')return
  const f=display(room,room.width/2,2.296,-pi/2)
  f.box(0x30783c,0,1.695,.042,1.472,2.582,.068)
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const size=.39+i*.369
    f.box(dark,s*1.626,1.839,.025+.018*(3-i),size,size,.019,0,.785)
    f.box(white,s*1.626,1.839,.036+.018*(3-i),size-.159,size-.159,.019,0,.785)
  }
  const front=display(room,0,-room.depth/2)
  plaque(front,1.998,1.948,.065,2.611,1.112,'HOW MUCH?',0x28583b,'COUNTING THE FARE')
  painting(room,'english')
}
