import {bakery,bottle,breadRack,espresso,plant,register,takeaway} from './food-display.js'
import {glass,closeGlass} from './food-cases.js'
import {pan} from './food-line.js'
import {shortBuffet} from './restaurant-line.js'
import {board} from './food-supermarket-front.js'
import {display} from './retail-fixtures.js'
import {print,text} from './press.js'

const sides=[-1,1],ink=0x2b2b2b,ivory=0xf1eddf,brass=0xcc9846,steel=0xa6a7a5,oak=0xc19871
const gold=0xf2c424,blue=0x537b9f

function bistro(r,x,z,white){
  const k=r.kit,paint=white?ivory:oak
  k.rod(paint,x,.771,z,.846,.056,.846)
  for(const a of sides)for(const b of sides)
    k.box(oak,x+.183*a,.386,z+.183*b,.052,.77,.052,0,.104*a,.115*b)
  for(const s of sides){
    const u=z+.689*s
    for(const a of sides)for(const b of sides)
      k.rod(oak,x+.171*a,.226,u+.159*b,.031,.453,.031,0,.112*a,.124*b)
    k.box(paint,x,.467,u,.432,.053,.404)
    k.box(paint,x,.686,u+.185*s,.404,.401,.052,0,0,.134*s)
  }
  k.box(ivory,x-.204,.897,z,.153,.177,.084)
  k.box(steel,x-.204,.851,z,.169,.086,.096)
  r.block(x,z,.883,1.851)
}

function velvet(k,x,y,z){
  const crumb=0x983023
  k.rod(ivory,x,y+.012,z,.397,.024,.397)
  k.rod(crumb,x,y+.09,z,.344,.132,.344)
  k.rod(ivory,x,y+.158,z,.279,.012,.279)
  for(let i=0;i<3;i++){
    const u=x+Math.sin(2.094*i)*.044,v=z+Math.cos(2.094*i)*.044
    k.ball(0xac241c,u,y+.193,v,.069,.061,.071)
    k.rod(0x578238,u,y+.222,v,.04,.008,.035)
  }
}

// Salad and hot-food pans share a single sheet of glass with the pastry
// display. Open sides and a sloping front keep the contents legible.
function showcase(r,u,width,kuyar){
  const f=display(r,u,r.zCounter),half=width*.5
  const n=Math.round(width/.45),stride=width/n
  f.box(steel,0,.879,0,width,.114,.848)
  for(let i=0;i<n;i++){
    const x=(i+.5)*stride-half
    const section=r.profile.villageCafe==='lunch'?(u<0?0:2)+(i>=n/2?1:0):null
    pan(f,x,.188,stride,section!==null?[8,0,6,10][section]:kuyar&&i===0?8:[6,5,7,0,2,1][i%6])
    pan(f,x,-.176,stride,[1,3,2,0][i%4])
    f.box(ink,x,.902,.446,.173,.092,.012)
    for(let j=0;j<2;j++)f.box(ivory,x,.928-j*.033,.453,.13-.046*j,.01,.004)
  }
  for(const s of sides){
    f.box(steel,s*half,1.171,.358,.024,.543,.022,0,0,-.309)
    f.box(steel,s*half,1.426,-.039,.026,.031,.642)
  }
  f.box(steel,0,1.431,.284,width,.047,.044)
  f.lamp(0xffe6bc,0,1.403,.274,width-.038,.02,.026)
  glass(r,[[half,.922,.439],[half,1.43,.284],[-half,1.43,.284],[-half,.922,.439]].map(a=>f.point(...a)))
  glass(r,[[half,1.43,.284],[half,1.43,-.359],[-half,1.43,-.359],[-half,1.43,.284]].map(a=>f.point(...a)))
}

// The pastries are in individual oak cubbies in Ruem and on two continuous
// wall shelves in Znamensky. Tiny cards share the same printed material.
function bakingWall(r,lunch){
  const back=-r.depth*.5,k=r.kit,span=lunch?6.48:4.29
  const cells=lunch?11:7,step=span/cells
  if(lunch){
    const rows=Math.floor(r.height/.267)
    for(let i=1;i<rows;i++)k.box(0xc9c5bc,0,i*.267,back+.038,r.width,.008,.009)
    for(let i=1;i<r.width/.27;i++)
      k.box(0xc9c5bc,-r.width/2+.27*i,r.height*.5,back+.037,.008,r.height,.009)
  }else{
    k.box(0xa27658,0,1.172,back+.081,span,2.344,.083)
    for(let i=0;i<=cells;i++)
      k.box(oak,span*(i/cells-.5),1.171,back+.244,.04,2.337,.429)
  }
  for(let row=0;row<(lunch?2:5);row++){
    const y=lunch?1.189+.466*row:.297+row*.486
    k.box(lunch?0xc19465:oak,0,y,back+.251,span,.049,.429)
    for(let i=0;i<cells;i++){
      const centre=step*(i+.5)-span/2
      if(!lunch&&row===0){
        for(let j=0;j<4;j++)bottle(k,centre+.107*(j-1.5),y+.025,back+.273,i+j)
        continue
      }
      if(!lunch&&row===4)continue
      const color=[0xbd6732,0xd18c3e,0xe6a24e,0xcc7741][(i+row)%4]
      if(!lunch)k.box(0x664a3e,centre,y+.049,back+.245,step-.089,.029,.371,0,0,.093)
      for(let j=0;j<3;j++){
        const x=centre+(j-1)*.151
        k.ball(color,x,y+.124,back+.25,.139,.118,.251,0,0,.137)
        k.box(0xf4c375,x,y+.185,back+.249,.079,.011,.021,-.231)
      }
      k.box(ink,centre,y+.018,back+.492,.15,.092,.009)
      k.box(ivory,centre,y+.023,back+.498,.106,.017,.007)
    }
  }
  r.block(0,back+.239,span,.517)
}

function menu(r,x,z,i,title,sub){
  const h=r.height
  for(const j of sides)r.kit.rod(ink,x+j*.488,h-.113,z,.023,.228,.023)
  r.kit.box(ink,x,h-.627,z,1.713,.919,.08)
  print(r,'lunch'+i,294,154,(g,W,H)=>{
    g.fillStyle='#ffda34';g.fillRect(0,0,W,H)
    g.fillStyle='#fff9e8'
    g.beginPath();g.ellipse(W*.745,H*.74,61,57,0,0,2*Math.PI);g.fill()
    for(let j=0;j<7;j++){
      g.fillStyle=['#a66a3e','#d17f2a','#698739','#dfbe74'][(i+j)%4]
      g.beginPath();g.ellipse(W*.746+Math.sin(3.49*j)*31,H*.74+Math.cos(3.49*j)*28,16,14,j,0,2*Math.PI);g.fill()
    }
    text(g,title,13,28,W-26,'bold 33px Arial',ink,'left')
    text(g,sub,14,77,136,'bold 18px Arial',ink,'left')
    text(g,'доброланч',14,133,126,'900 21px Arial',ink,'left')
  },x,h-.627,z+.042,1.668,.863,0,false)
}

function dining(r,unit){
  const z=r.zCounter,k=r.kit,h=r.height,back=-r.depth/2
  const lunch=unit==='lunch',pies=unit==='plies'
  const span=lunch?8.12:pies?5.39:4.65
  const work=span*.5-.592
  k.box(lunch?0x484644:pies?blue:oak,0,.436,z,span,.873,.821)
  k.box(ink,0,.053,z,span,.103,.839)
  for(let j=0;j<3;j++)k.box(pies?oak:steel,0,.276+j*.269,z+.419,span,.036,.023)
  k.box(0x403930,0,.887,z,span+.04,.063,.844)
  register(k,-.317,.919,z+.053)
  showcase(r,.592+work*.5,work,!pies&&!lunch)
  if(lunch)showcase(r,-.592-work*.5,work,false)
  else bakery(r,-.592-work*.5,.931,z,work-.055,2)
  r.block(0,z,span+.033,.927)
  if(lunch||pies)bakingWall(r,lunch)
  else{
    breadRack(r,-1.286,back+.263,2.223)
    r.block(-1.286,back+.262,2.245,.49)
    board(r,'Горячие обеды',.093,2.473,back+.071,4.223,.54,0x985032)
    const stock=display(r,1.282,back)
    stock.box(oak,0,.483,.212,2.217,.957,.404)
    stock.box(ivory,0,.963,.212,2.266,.057,.43)
    stock.block(0,.229,2.263,.467)
    espresso(k,1.056,1,back+.251,0xa84b2a)
    for(let i=0;i<4;i++)bottle(k,1.728+.127*i,1,back+.27,i)
  }
  if(lunch){
    shortBuffet(r,span*.5)
    for(let i=0;i<3;i++)menu(r,(i-1)*1.734,z-.961,i,['Завтрак','Горячие обеды','Из печи'][i],['Омлет и сырники','Борщ и гуляш','Пирожки к чаю'][i])
    for(const s of sides)for(let i=0;i<3;i++){
      const x=s*(2.894+.446*i)
      k.rod(ink,x,(h+2.493)/2,z+.26,.018,h-2.493,.018)
      k.ball(0xfff8df,x,2.343,z+.26,.291,.291,.291)
      k.lamp(0xfff4da,x,2.249,z+.256,.177,.102,.161)
    }
    k.box(gold,-r.width*.5+.802,h/2,back+.066,1.547,h,.106)
    board(r,'доброланч',-r.width*.5+.817,2.259,back+.131,1.432,.421,gold,0,ink)
  }else if(pies){
    velvet(k,-1.724,1.468,z+.092)
    const side=r.width/2
    k.box(blue,side-.053,h/2,1.928,.076,h,1.174)
    for(const a of [-1,1])k.box(oak,side-.053,h/2,.132+a*1.042,.078,h,.638)
    board(r,'Почти как дома',side-.124,1.945,.129,1.336,.479,0xe8dfce,-Math.PI/2,0x765040)
    board(r,'Плюшки  •  Ватрушки',0,2.616,back+.067,3.682,.474,0xf2e5d7,0,0x985949)
  }
  for(const s of sides){
    bistro(r,s*(r.width*.5-.997),.686,lunch||pies)
    if(lunch)bistro(r,s*(r.width*.5-.997),2.955,true)
  }
  closeGlass(r)
}

function bake(r,bulko){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=r
  const back=-d*.5,span=bulko?6.62:4.627
  const black=bulko?ink:0x61362a
  const rack=bulko?5.88:3.72
  k.box(oak,0,.502,z,span,1.004,.787)
  k.box(black,0,.05,z,span,.098,.809)
  k.box(0x855937,0,1.007,z,span+.08,.074,.873)
  k.box(0x9b6b46,0,.507,z+.398,span,.051,.041)
  r.block(0,z,span+.081,.889)
  register(k,.214,1.047,z+.086)
  bakery(r,-span*.264,1.05,z,span*.418,bulko?3:2,bulko)
  if(bulko)bakery(r,span*.287,1.05,z,span*.334,2)
  else{
    espresso(k,span*.358,1.047,z-.052,black)
    takeaway(k,1.084,1.047,z+.166,black,2)
  }
  for(let j=0;j<2;j++)breadRack(r,(j-.5)*rack/2,back+.239,rack/2,j)
  r.block(0,back+.239,rack,.475)
  k.box(black,0,2.54,back+.073,rack,.839,.095)
  const title=bulko?'булко':'Настоящая пекарня'
  board(r,title,0,2.541,back+.126,bulko?1.69:2.035,.575,bulko?ink:0xe1b587,0,bulko?0xffdb78:black)
  if(!bulko){
    for(const s of sides)board(r,s<0?'Пироги на заказ':'Свежая выпечка',s*1.432,2.52,back+.139,.794,.309,black)
  }else for(const s of sides){
    board(r,s<0?'пекарня':'кондитерская',s*1.87,2.573,back+.139,1.787,.422,ink,0,0xf5c455)
    for(let j=0;j<2;j++){
      const x=s*(1.134+j*1.466)
      k.rod(ink,x,(h+2.517)/2,z+.15,.018,h-2.517,.018)
      k.flare(brass,x,2.464,z+.15,.326,.212,.326)
      k.lamp(0xffdf8d,x,2.363,z+.15,.253,.023,.271)
    }
  }
  for(const s of sides){
    bistro(r,s*(w*.5-.952),.869,!bulko)
    const x=s*(w/2-.499)
    plant(k,x,0,back+.535,.852)
    r.block(x,back+.535,.474,.476)
  }
}

export function villageCafe(r){
  const unit=r.profile.villageCafe
  if(unit==='bulko'||unit==='buns')bake(r,unit==='bulko')
  else dining(r,unit)
}
