import {print, text, css} from './press.js'
import {sign} from './finish.js'

const white=0xecebe5, coal=0x2a2b2c, steel=0x747c7e, leaf=0x29733e
const turn=Math.PI/2
export function greens(k,x,y,z,size=1){
  k.flare(0x9a6d4a,x,y+.136*size,z,.322*size,.27*size,.322*size,0,Math.PI)
  for(let i=0;i<10;i++){
    const a=2.4*i,r=size*(.047+i*.013),h=size*(.29+(i%3)*.07)
    k.ball([0x395b2e,0x546c38,0x789550][i%3],x+r*Math.cos(a),y+.24*size+h*.47,z+r*Math.sin(a),.12*size,h,.105*size,-a,-.27-i*.069)
  }
}
function clock(room,x,y,z){
  const k=room.kit
  k.rod(coal,x,y,z,.39,.057,.39,0,0,turn)
  k.rod(white,x,y,z+.03,.352,.013,.352,0,0,turn)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    k.box(coal,x+.15*Math.sin(a),y+.15*Math.cos(a),z+.038,.011,.029,.008,0,-a)
  }
  k.box(coal,x-.04,y+.019,z+.046,.113,.013,.01,0,-.57)
  k.box(coal,x+.039,y+.059,z+.048,.015,.154,.01,0,-.51)
}
function packageStack(room,x,z,rows,y=0){
  const {kit:k}=room
  for(let i=0;i<rows;i++){
    const a=i%3*.065-.057
    k.box(i%2?0xa0764a:0xbf955e,x+a,y+.1375,z,.475,.275,.397)
    k.box(0xd2b384,x+a,y+.138,z,.063,.278,.401)
    k.box(white,x+a+.135,y+.161,z+.202,.125,.095,.006)
    for(let b=0;b<6;b++)k.box(coal,x+a+.098+.014*b,y+.162,z+.205,.005*(1+b%2),.047,.005)
    y+=.275
  }
  if(rows>0)room.block(x,z,.59,.395)
}
function placard(room,x,y,z,angle){
  print(room,'hours',320,272,(c,w,h)=>{
    c.fillStyle='#007035';c.fillRect(0,0,w,h)
    text(c,'ИНФОРМАЦИЯ',w*.5,26,280,'bold 25px Arial')
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const left=10+i*76,top=48+j*110
      c.fillStyle='#f9f8e9';c.fillRect(left,top,70,102)
      for(let n=0;n<12;n++){
        c.fillStyle=n===0?'#313c43':'#ababab'
        c.fillRect(left+6,top+7+n*7,53-n%3*3,2)
      }
    }
  },x,y,z,1.26,1.07,angle)
}
function fitting(room,x,z){
  const k=room.kit,b=room.profile
  const w=1.18
  // The screen sits against the wall, clear of the main customer aisle.
  for(const s of [-1,1])k.box(b.marble?white:0xd9cfb8,x+s*w/2,1.106,z,.05,2.21,1.19)
  k.box(0xb9ae95,x,2.14,z+.57,w,.164,.071)
  for(let i=0;i<16;i++){
    const q=i/16
    k.box(i%2?b.curtain:b.curtain-0x080808,x+(q-.5)*w+.04,1.07,z+.51+(i%2)*.036,w/15,1.989,.083,0,q*.18-.103)
  }
  k.box(b.curtain,x,.027,z+.67,1.01,.035,.28)
  room.block(x,z,w+.055,1.28)
}
function sofa(room,x,z,s){
  const k=room.kit,c=room.profile.seat
  k.box(coal,x,.14,z,.62,.23,1.49)
  k.box(c,x,.32,z,.638,.184,1.52)
  k.box(c,x+s*.262,.64,z,.165,.49,1.52,0,-s*.095)
  for(const i of [-1,1])k.box(c,x,.433,z+i*.728,.643,.327,.105)
  room.block(x,z,.69,1.57)
}
export function counterTop(room,x,y,z){
  const k=room.kit
  k.box(coal,x,y+.018,z,.346,.036,.204)
  k.box(coal,x,y+.156,z,.076,.298,.061)
  k.box(coal,x,y+.334,z,.565,.344,.053)
  k.box(steel,x,y+.339,z+.03,.109,.024,.01)
  k.box(0x42546a,x,y+.334,z-.034,.536,.311,.009)
  k.box(0x282f34,x+.40,y+.049,z+.08,.151,.102,.219,0,.0,.19)
  for(let i=0;i<3;i++)k.box(i===2?leaf:0xbabfc5,x+.40,y+.108-i*.009,z+.035+i*.042,.116,.008,.021)
}
export function branch(room){
  const {kit:k,profile:b,width:w,depth:d,height:h,zCounter:z}=room
  const a=-d/2,s=b.side,r=w/2
  // Window with hanging blinds and a real recess in the counter wall.
  if(b.blinds||b.marble){
    const left=s*(r-.99)
    k.box(white,left,1.743,a+.058,1.58,1.56,.116)
    k.lamp(0xe5eef3,left,1.743,a+.125,1.491,1.492,.027)
    for(let i=0;i<15;i++)k.box(b.blinds||0xdfe7e1,left+(i-7)*.1,1.75,a+.168,.097,1.452,.022,i%2*.31)
    k.box(white,left,.952,a+.166,1.751,.062,.357)
    if(b.plants)greens(k,left,.987,a+.18,.62)
    for(let i=-6;i<=6;i++)k.box(white,left+i*.082,.514,a+.108,.073,.64,.153)
  }
  if(b.radiator||b.mat){
    for(let i=-5;i<=5;i++)k.box(white,r-.102,.53,.648+i*.08,.169,.681,.069)
    k.box(0x818682,r-.068,1.57,.79,.086,.084,.775)
    for(let i=0;i<4;i++)k.rod(0x8c8c8a,r-.125,1.603,.54+i*.164,.023,.119,.024)
  }
  if(b.feature)k.box(b.feature,0,h*.5,a+.026,w,h,.043)
  // Logo lettering is drawn from text. The counter, cabinet and display
  // are offset from each other as in the corresponding public gallery.
  const length=Math.min(3.21,w*.48),deskX=-s*.18
  const tone=b.marble?0xf0eee8:b.desk
  k.box(b.desk,deskX,.441,z,length,.88,.717)
  k.box(coal,deskX,.069,z,length+.012,.117,.729)
  k.box(tone,deskX,.91,z,length+.085,.068,.784)
  const hi=deskX+s*length*.264
  k.box(tone,hi,1.063,z+.068,length*.466,.313,.599)
  k.box(tone,hi,1.237,z+.064,length*.48,.048,.654)
  if(b.marble){
    k.box(tone,hi,.618,z+.395,length*.47,1.237,.057)
    for(let i=0;i<4;i++)k.box(steel,deskX-s*.56,.204+i*.14,z+.362,.966,.018,.012)
    for(let i=0;i<12;i++){
      const t=i*.81
      k.box(0xc5c6c4,hi+Math.sin(t*3)*.327,.64+Math.cos(t*2)*.475,z+.427,.011,.19,.012,0,t)
    }
  }
  if(b.black){
    for(let j=0;j<28;j++){
      const value=1-j/28
      k.box(0x202022,deskX-length*.5+(j+.5)*length/28,.053+.417*value,z+.364,length/28+.001,.833*value,.025)
    }
  }
  counterTop(room,hi+s*.175,1.26,z)
  room.block(deskX,z,length+.09,.859)
  const back=b.feature||b.color
  const brandColor=b.feature===0x198f24?'#fafafa':'#177532'
  print(room,'branch',484,144,(c,W,H)=>{
    c.fillStyle=css(back);c.fillRect(0,0,W,H)
    text(c,'СДЭК',W*.5,H*.44,W*.91,'italic 900 101px Arial',brandColor)
    text(c,'ЭКСПРЕСС-ДОСТАВКА',W*.5,H*.87,W*.96,'bold 23px Arial',brandColor)
  },0,2.026,a+.075,1.406,.443,0)
  if(b.screen){
    const u=-s*(r-.81)
    k.box(coal,u,2.244,a+.091,.928,.557,.145)
    sign(room,u,2.244,a+.171,.884,.508,0,b.screen,'Получение','заказов')
    k.box(steel,u,1.366,a+.07,.019,1.206,.025)
  }
  if(!b.blinds&&!b.marble)clock(room,s*(r-.71),2.37,a+.119)
  if(b.plants)greens(k,deskX-s*(length*.5-.25),.949,z,.77)
  const cabinSide=b.radiator?-s:s
  fitting(room,cabinSide*(r-.697),z+.067)
  if(b.cooler){
    const x=-cabinSide*(r-.389)
    k.box(white,x,.488,z,.391,.978,.39)
    k.rod(0x78a4bb,x,1.176,z,.304,.337,.304)
    k.box(steel,x,.803,z+.199,.29,.232,.02)
    room.block(x,z,.405,.421)
  }
  if(b.seat)sofa(room,-cabinSide*(r-.41),d*.217,-cabinSide)
  const x=cabinSide*(r-.43)
  if(b.partition){
    const u=-cabinSide*(r-.926)
    k.box(0x879ea5,u,1.197,1.48,.076,2.39,2.97)
    for(let i=0;i<3;i++)k.box(white,u,1.195,.017+i*1.45,.08,2.402,.076)
    room.block(u,1.48,.095,3)
  }else if(b.shelf){
    const u=r-.029
    k.box(0x268b3f,u,h*.5,.752,.056,h,3.54)
    for(let i=0;i<3;i++)k.box(white,r-.32,.8+i*.49,.96,.58,.084,2.16)
    room.block(r-.32,.96,.58,2.16)
  }else{
    k.box(0xb49773,x,.782,d*.218,.769,.064,1.5)
    for(let j of [-1,1])k.box(steel,x,.39,d*.218+j*.685,.643,.78,.051)
    room.block(x,d*.218,.774,1.527)
    if(b.plants)greens(k,x,.814,d*.218+.466,.71)
    else packageStack(room,x,d*.218+.419,1,.817)
    if(b.scale){
      k.box(steel,x,.85,d*.218-.414,.37,.09,.38)
      k.box(coal,x,.868,d*.218-.216,.196,.034,.049)
    }
  }
  if(b.strip)for(let i of [-1,1])k.box(0x809383,i*1.183,.008,0,.395,.009,d)
  packageStack(room,-cabinSide*(r-.496),a+.549,4)
  packageStack(room,-cabinSide*(r-1.071),a+.541,2)
  placard(room,cabinSide*(r-.15),1.684,d*.199,-cabinSide*turn)
  if(b.plants&&d>8)greens(k,-cabinSide*(r-.506),0,-.45,1.33)
}
