import {black,brass,ivory,nut,oak,plant} from './food-display.js'
import {arch} from './food-service.js'
import {landscape,pattern,poster} from './food-print.js'
import {sign} from './finish.js'

const pi=Math.PI,dark=0x422516,gold=0xd6ac60
function hearth(room,x,z,code){
  const k=room.kit,white=code!=='castle'
  k.box(white?ivory:0x735040,x,1.294,z,2.035,2.587,.724)
  k.box(white?ivory:0x564537,x,2.816,z,1.027,.728,.705)
  k.box(black,x,.996,z+.372,1.114,.694,.036)
  k.rod(black,x,1.332,z+.39,1.113,.049,1.113,0,0,pi/2)
  arch(k,x,1.332,z+.464,.619,white?0xb1442e:0x6d5144)
  k.box(dark,x,.655,z+.482,1.682,.099,.439)
  for(let i=0;i<5;i++){
    const a=x+(i-2)*.138
    k.rod(nut,a,.782,z+.416,.138,.548,.138,0,0,pi/2)
    k.lamp(i%2?0xfef594:0xe3752d,a,.927,z+.473,.078,.115+.069*(i%3),.038)
  }
  room.block(x,z+.131,2.043,1.114)
  if(code==='sandal'){
    for(let i=0;i<8;i++)k.ball(i%2?0xbb5850:0xd08b4f,x+.843+.058*(i%2),2.483-i*.118,z+.514,.144,.146,.119)
    for(let i=0;i<5;i++)k.box(0x9d3828,x-.87,.743+i*.407,z+.375,.29,.098,.033)
  }else if(code==='mari'){
    k.box(ivory,x,.742,z+1.035,1.454,.167,.677)
    for(const s of [-1,1])k.box(white?ivory:dark,x+s*.631,.371,z+1.035,.166,.742,.613)
    room.block(x,z+1.033,1.451,.685)
    pattern(room,'cloth',x,.482,z+1.382,.468,.699)
    const a=x-.153,b=z+1.028
    k.rod(brass,a,.858,b,.33,.079,.33)
    k.flare(brass,a,1.067,b,.437,.327,.437,0,pi)
    k.flare(gold,a,1.287,b,.434,.122,.434)
    k.rod(brass,a,1.36,b,.311,.041,.311)
    k.rod(brass,a,1.438,b,.119,.133,.119)
    k.box(gold,a,1.01,b+.229,.038,.049,.182)
    for(let i=0;i<9;i++)k.rod(i%2?oak:gold,x+.287+.051*(i%2),1.37-.049*i,b,.17,.041,.17)
  }
}

function trim(room,x,z,width,y,h,c,side){
  const k=room.kit
  k.box(c,x,y,z,.077,h,width)
  k.box(ivory,x-side*.05,y,z,.027,h-.106,width-.113)
  landscape(room,x-side*.069,y,z,width-.162,h-.148,-side*pi/2,side>0?1:0)
}

function fixtures(room,code,side){
  const {kit:k,width:w,depth:d,height:h}=room
  const x=side*(w/2-.133)
  const n=Math.max(2,Math.floor(d/2.766)),span=d/n
  for(let i=0;i<n;i++){
    const z=d*((i+.5)/n-.5)
    if(['pod','castle','deep','sandal','izba'].includes(code)){
      const id=code==='pod'?'cream':'brick'
      if(code==='sandal'||code==='izba'){
        for(let l=0;l<Math.floor(h/.237);l++)k.rod(l%2?0x95602e:0xb4753e,x, .127+l*.237,z,.249,span,.249,0,0,pi/2)
        k.box(0x216251,x-side*.129,1.701,z,.126,1.79,1.124)
        k.box(0x53432c,x-side*.204,1.701,z,.028,1.605,.943)
        for(const y of [1.761,2.115])k.box(0x276d52,x-side*.23,y,z,.06,.073,.959)
        k.box(0x276d52,x-side*.23,1.446,z,.051,1.098,.057)
        k.lamp(0xffcc79,x-side*.257,1.461,z+.19,.024,.059,.046)
      }else{
        for(let j=0;j<2;j++)for(let l=0;l<2;l++)pattern(room,id,x,h*(l+.5)/2,z+span*(j-.5)/2,span*.5,h*.5,-side*pi/2)
        if(code==='castle'){
          k.box(dark,x-side*.049,1.721,z,.07,2.337,1.654)
          pattern(room,'stained',x-side*.099,1.721,z,1.528,2.221,-side*pi/2)
          for(const j of [-1,0,1])k.box(nut,x-side*.135,1.721,z+j*.465,.066,2.265,.042)
        }
      }
    }else if(code==='maniloff'||code==='nairi'){
      k.box(dark,x,.479,z,.077,.959,span)
      trim(room,x,z,.761,1.87,.626,dark,side)
      k.lamp(0xffe6bd,x-side*.139,2.427,z,.104,.047,.467)
    }else if(code==='inspector'){
      pattern(room,'olive',x,h*.5,z,span,h,-side*pi/2)
      trim(room,x-side*.049,z,.721,1.814,.571,dark,side)
      k.box(dark,x-side*.06,2.779,z,.058,.176,span)
    }else if(code==='chalet'){
      pattern(room,'olive',x,h*.5,z,span,h,-side*pi/2)
      for(let j=-1;j<=1;j++)for(let l=0;l<2;l++)
        trim(room,x-side*.057,z+j*.594,.517,1.499+l*.407+j*.058,.365,gold,side)
    }else if(code==='sitora'){
      pattern(room,'carpet',x-side*.052,1.814,z,span-.341,1.726,-side*pi/2)
      for(const s of [-1,1])k.box(brass,x-side*.061,1.814+s*.886,z,.065,.044,span-.227)
    }else if(code==='mari'){
      if(side<0){
        if(i%3===0){
          const full=span*Math.min(3,n-i)
          landscape(room,x,h*.482,z+(full-span)/2,full-.067,h*.894,pi/2,i%2)
        }
      }else{
        for(let j=-2;j<=2;j++)for(let t=0;t<3;t++){
          const a=z+j*.391,b=1.293+t*.45+Math.abs(j%2)*.219
          for(let l=0;l<6;l++){
            const angle=pi*l/3
            k.box(0x9c6137,x-side*.084,b+.216*Math.sin(angle),a+.216*Math.cos(angle),.057,.267,.029,0,0,-angle)
          }
        }
      }
    }else if(code==='blin'||code==='five'){
      if(code==='blin'&&side>0){
        k.box(0xf0af24,x,h*.5,z,.042,h,span)
        k.box(black,x-side*.052,1.659,z,.069,1.148,.624)
        poster(room,x-side*.093,1.657,z,-pi/2,i%2?'blin':'coffee',.568,1.054)
      }else{
        if(i%2===0)trim(room,x,z,1.649,1.848,1.101,nut,side)
        else poster(room,x-side*.081,1.771,z,-side*pi/2,'coffee',.74,1.052)
      }
    }else if(code==='khleb'){
      if(side>0)pattern(room,'wallpaper',x,h*.5,z,span,h,-side*pi/2)
      if(i%2===1&&side>0)trim(room,x-side*.064,z,1.135,1.771,.696,oak,side)
      if(i>0&&i%2===0)poster(room,x-side*.062,1.652,z,-side*pi/2,'bread')
    }else if(code==='chicago'||code==='guests'){
      k.box(code==='chicago'?0x275037:dark,x,1.405,z,.044,2.809,span)
      for(const s of [-1,1])k.box(brass,x-side*.049,1.475+s*1.01,z,.06,.046,span-.194)
      trim(room,x-side*.088,z,1.412,1.79,1.063,brass,side)
    }else if(code==='terroir'&&side>0){
      k.box(0x205d41,x,h*.5,z,.052,h,span)
    }else if(i%2===0&&room.profile)trim(room,x,z,1.625,1.71,.884,oak,side)
  }
}

function chandelier(room,x,z,metal,crystal){
  const k=room.kit,h=room.height
  const y=Math.min(2.94,h-.47)
  k.rod(metal,x,(h+y)/2,z,.036,h-y,.036)
  k.flare(metal,x,y,z,.249,.29,.249)
  for(let i=0;i<8;i++){
    const a=i*pi/4,s=Math.sin(a),c=Math.cos(a)
    k.box(metal,x+.28*s,y-.109,z+.28*c,.03,.044,.57,a)
    k.rod(metal,x+.551*s,y-.011,z+.551*c,.075,.22,.075)
    k.rod(0xffe6ae,x+.551*s,y+.117,z+.551*c,.093,.122,.093,0,0,0,false)
    if(crystal){
      k.flare(ivory,x+.551*s,y+.192,z+.551*c,.222,.153,.222)
      k.ball(0xe7d8bd,x+.344*s,y-.206,z+.344*c,.059,.219,.059)
    }
  }
}

function timber(room){
  const {kit:k,width:w,depth:d,height:h}=room
  const n=Math.max(2,Math.floor(d/3.6))
  for(let i=0;i<n;i++){
    const z=d*((i+.5)/n-.5)
    k.box(dark,0,h-.204,z,w,.416,.344)
    for(const s of [-1,1]){
      const x=s*w*.42
      k.box(nut,x,h/2,z,.38,h,.38)
      for(const a of [-1,1])k.box(nut,x+a*.517,h-.711,z,.183,1.59,.188,0,a*.845)
      for(let j=0;j<7;j++)k.lamp(0xffc073,x-s*.198,1.683+j*.263,z,.031,.056,.059)
      room.block(x,z,.389,.395)
    }
    if(i>0)chandelier(room,0,z,black,false)
  }
  for(let i=0;i<26;i++)k.box(i%2?0x7d492a:0x714026,w*((i+.5)/26-.5),h-.114,0,w/26-.012,.048,d)
}

function drapes(room,color){
  const {kit:k,width:w,depth:d,height:h}=room
  for(const s of [-1,1]){
    const x=s*(w/4+.716)
    k.box(color,x,2.734,d/2-.174,w/2-1.452,.259,.162)
    for(const a of [-1,1])for(let i=0;i<5;i++){
      const u=x+a*(w/4-.873-i*.094)
      k.rod(i%2?0xddd2bb:ivory,u,1.672,d/2-.342,.119,2.173,.119,0,-a*.026)
      k.box(color,u,1.432,d/2-.397,.121,.121,.062)
    }
  }
}

function divider(room,code,side){
  const {kit:k,width:w,height:h}=room
  if(w<8.1)return
  const x=side*(w/2-.899),z=room.zCounter+1.143
  for(const s of [-1,0,1])k.box(black,x+s*.591,h*.5,z,.033,h,.035)
  for(let i=0;i<5;i++)k.box(black,x,.39+.592*i,z,1.246,.037,.279)
  for(let i=0;i<4;i++)plant(k,x+.271*(i%2?1:-1),.406+.592*i,z,.516,code==='blin')
  room.block(x,z,1.246,.298)
}

function highStools(room){
  const {kit:k,width:w,depth:d,height:h}=room
  const x=w/2-.496,len=d-1.339
  k.box(dark,x,.529,0,.606,1.058,len)
  k.box(nut,x,1.085,0,.661,.084,len+.023)
  room.block(x,0,.723,len)
  for(let i=0;i<6;i++){
    const z=len*((i+.5)/6-.5),u=x-.591
    for(const a of [-1,1])for(const b of [-1,1]){
      k.box(0xe5c28a,u+a*.159,.338,z+b*.156,.036,.676,.036,0,-a*.051,b*.074)
    }
    k.box(0xe5c28a,u,.691,z,.392,.062,.395)
    k.box(0xe5c28a,u-.19,.222,z,.036,.046,.33)
    room.block(u,z,.411,.421)
    if(i%2===0){
      plant(k,x,1.128,z,.443)
      pendantAt(k,x-.123,h,z)
      poster(room,x+.269,1.928,z,-pi/2,i===0?'blin':'coffee',.689,.928)
    }
  }
  const b=len*.35
  k.rod(gold,x+.201,2.416,b,.78,.073,.78,0,pi/2)
  k.rod(ivory,x+.164,2.416,b,.674,.022,.674,0,pi/2)
  k.box(black,x+.147,2.499,b+.029,.023,.163,.018,0,0,.344)
  k.box(black,x+.147,2.416,b-.103,.023,.018,.212)
}

function pendantAt(k,x,h,z){
  k.rod(black,x,(h+2.142)*.5,z,.018,h-2.142,.018)
  k.flare(black,x,2.073,z,.317,.197,.317)
  k.rod(0xffedb5,x,1.973,z,.303,.019,.303,0,0,0,false)
}

function indoorTree(room){
  const {kit:k,width:w,height:h,depth:d}=room
  const x=w/2-1.993,z=-d/2+1.398
  k.rod(dark,x,1.216,z,.531,2.47,.54,0,-.139)
  room.block(x,z,.797,.774)
  for(let i=0;i<5;i++){
    const a=pi*.4*i
    k.rod(nut,x+.645*Math.sin(a),2.484,z+.65*Math.cos(a),.177,1.97,.176,a,0,.802)
    for(let j=0;j<10;j++){
      const r=1.392+.249*Math.cos(j)
      k.ball([0x4d762f,0x405b36,0x647639][j%3],x+r*Math.sin(a+j*.124),h-.651+.115*Math.sin(j),z+r*.812*Math.cos(a+j*.124),.633,.388,.396,a)
    }
  }
  const bx=x-1.326
  k.rod(gold,bx,2.926,z,.022,1.008,.022)
  k.rod(gold,bx,1.682,z,.664,.032,.664)
  k.rod(gold,bx,2.239,z,.576,.043,.576)
  for(let i=0;i<16;i++){
    const a=i*pi/8
    k.rod(brass,bx+.289*Math.sin(a),1.957,z+.289*Math.cos(a),.014,.563,.014)
    k.rod(brass,bx+.148*Math.sin(a),2.327,z+.148*Math.cos(a),.014,.327,.014,a,0,-1.035)
  }
  k.rod(oak,bx,1.914,z,.022,.557,.022,0,pi/2)
  k.ball(0x839d3e,bx,2.029,z,.119,.201,.154)
  k.ball(0xe2c752,bx,2.126,z,.104,.093,.106)
  room.block(bx,z,.662,.662)
}

function fireplace(room){
  const k=room.kit,x=room.width*.5-1.469,z=-room.depth*.5+.321
  k.box(ivory,x,.683,z,1.926,1.366,.53)
  k.box(0x522f26,x,.637,z+.258,1.431,1.113,.083)
  k.box(ivory,x,1.403,z,2.115,.103,.778)
  k.rod(brass,x,1.863,z+.188,.805,.146,.805,0,0,pi/2)
  k.rod(ivory,x,1.863,z+.263,.73,.011,.73,0,0,pi/2)
  k.box(black,x,1.968,z+.278,.031,.232,.023)
  k.box(black,x+.109,1.863,z+.278,.222,.018,.023)
  for(const s of [-1,1])plant(k,x+s*.723,1.459,z,.499)
  room.block(x,z,2.121,.77)
}

export function detailRoom(room,code,seed){
  const {kit:k,width:w,depth:d,height:h}=room
  for(const side of [-1,1])fixtures(room,code,side)
  if(code==='castle')timber(room)
  if(['mari','sandal','castle','izba'].includes(code))hearth(room,w/2-1.69,-d/2+.496,code)
  if(['chalet','mari','chicago','sitora','inspector'].includes(code)){
    drapes(room,code==='sitora'?0x31613c:code==='mari'?0xddc49c:dark)
    for(const s of [-1,1])chandelier(room,s*w*.194,0,gold,true)
  }
  if(code==='five'||code==='blin'){
    for(const side of [-1,1])divider(room,code,side)
    if(code==='five')for(const s of [-1,1]){
      const x=s*(w/4+.674),z=d/2-.259
      arch(k,x,1.596,z,1.356,0xe3d3b6,.216)
      for(const a of [-1,1])k.box(ivory,x+a*1.356,1.068,z,.216,1.144,.179)
    }
  }
  if((code==='lentil'||code==='maniloff')&&w>10.62)fireplace(room)
  if(code==='river')indoorTree(room)
  if(code==='terroir')highStools(room)
  if(code==='izba'||code==='nairi'){
    for(let i=0;i<4;i++)k.box(dark,0,h-.204,d*((i+.5)/4-.5),w,.293,.276)
    if(code==='izba')chandelier(room,0,0,dark,true)
  }
  if(code==='africa'){
    for(let i=0;i<18;i++)k.rod(i%2?0xa46244:0xe9a64e,0,h-.184,-d/2+(i+.5)*d/18,.376,w,.374,0,pi/2)
    for(let s of [-1,1])pendantAt(k,s*1.891,h,.46)
  }
  if(code==='inspector'){
    const n=Math.ceil(w/2.1),m=Math.ceil(d/2.1)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)pattern(room,'carpet',w*((i+.5)/n-.5),.008,d*((j+.5)/m-.5),w/n,d/m,0,-pi/2)
  }
  if(code==='ram'){
    for(let i=0;i<4;i++)plant(k,-2.61+i*.149,1.061,room.zCounter,.436)
  }
  if(code==='chicago'){
    const z=-d/2+.258
    sign(room,0,Math.min(h-.289,3.257),z,4.104,.539,0,0x245338,'Большое Чикаго')
  }
  if(!room.profile&&room.shop.category==='cafe'&&w>10.9&&d>8.3&&seed%3===0){
    const x=-w/2+1.71,z=-d/2+.28
    k.box(nut,x,.476,z,1.81,.952,.494)
    for(let i=-1;i<=1;i++)plant(k,x+i*.558,.954,z,.798,i===0)
    room.block(x,z,1.81,.494)
  }
}
