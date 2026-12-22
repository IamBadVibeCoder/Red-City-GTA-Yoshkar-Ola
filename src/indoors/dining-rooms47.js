import {display} from './retail-fixtures.js'
import {picture,marker} from './restaurant-art.js'
import {plant} from './food-display.js'

const sides=[-1,1],pi=Math.PI,cream=0xffedd3,chalk=0xfff1dc
const brass=0xb08a45,red=0x9d3525,black=0x312c29,green=0x195955

function loaf(f,x,y,z,n){
  f.ball(n%3?0xc47731:0x9f542a,x,y,z,.367,.23,.198)
  for(let i=-1;i<=1;i++)f.ball(0xebaf61,x+i*.074,y+.073,z+.059,.031,.053,.058,-.29,0,.406)
}
function alcove(f,x,j){
  const tone=j%2?0xa4765d:0xc79578
  f.box(tone,x,1.31,.081,1.766,1.568,.093)
  f.ball(tone,x,2.079,.078,1.768,1.773,.102)
  for(const s of sides)f.box(cream,x+s*.935,1.297,.14,.132,1.632,.167)
  for(let i=0;i<17;i++){
    const a=pi*(i+.5)/17
    f.box(cream,x+.934*Math.cos(a),2.079+.934*Math.sin(a),.149,.132,.178,.168,0,a)
  }
  for(let i=0;i<3;i++){
    const y=.747+i*.517
    f.box(0x98633f,x,y,.203,1.775,.065,.319)
    f.lamp(0xffcd6f,x,y-.048,.188,1.634,.027,.063)
    for(let n=-1;n<=1;n++)loaf(f,x+n*.519,y+.142,.239,n+j+i)
  }
  f.block(x,.204,1.775,.322)
}
function bakery(r,back,frame){
  const {kit:k,width:w,depth:d,height:h}=r
  const side=display(r,-w/2,0,pi/2),street=display(r,w/2,0,-pi/2)
  for(const j of [-1,0,1]){
    const x=j*3.082
    alcove(side,x,j)
    frame(r,street,x,2.413,0xe2d2bd)
    // Meringue pendants above the two banks of tables. Their lower lips
    // are opaque at every LOD so that the light source stays inside.
    for(const s of sides){
      const u=s*2.514,drop=2.633+(j+1)*.088
      k.rod(brass,u,(h+drop)/2,x,.031,h-drop,.031)
      k.ball(chalk,u,drop,x,.766,.585,.766)
      k.rod(chalk,u,drop-.128,x,.697,.145,.697)
      for(let i=0;i<11;i++){
        const a=i*pi*2/11
        k.box(chalk,u+.319*Math.sin(a),drop-.202-(i%3)*.033,x+.319*Math.cos(a),.191,.125,.049,a,0,(i%3-1)*.093)
      }
      k.lamp(0xffe6b2,u,drop-.262,x,.389,.132,.389)
    }
  }
  for(const s of sides){
    const c=s*3.819
    for(let i=-5;i<=5;i++){
      const x=c+i*.195
      back.rod(i%2?0xd4b89d:0xdbbfa6,x,.872,.154,.193,1.18,.208)
      back.ball(0xdbbfa6,x,1.461,.155,.191,.204,.201)
    }
    back.box(0xd0ae95,c,.257,.337,2.239,.473,.571)
    back.block(c,.31,2.27,.657)
    picture(back,'dish-coffee',c,2.271,.165,1.164,.827,s>0?1:0,brass)
  }
}
function mosaic(f,x){
  f.box(cream,x,1.736,.144,.497,3.376,.211)
  f.label('dita.tiles',72,468,(g,w,h)=>{
    g.fillStyle='#ffe9c3'
    g.fillRect(0,0,w,h)
    for(let row=0;row<39;row++)for(let col=0;col<6;col++){
      const rank=(row+Math.floor(Math.abs(2.5-col)))%9
      g.fillStyle=['#a43525','#c05734','#e8a147','#f1c97e','#f6e1ba','#4b8c76','#2d6158','#6c8c58','#efd3a1'][rank]
      g.fillRect(1+12*col,1+12*row,11,11)
    }
  },x,1.736,.257,.495,3.376)
  for(const y of [.133,3.38])f.box(brass,x,y,.162,.562,.085,.261)
}
function fireplace(f){
  f.box(0x8c362a,0,.711,.157,1.911,1.348,.165)
  f.label('dito.tiles',232,156,(g,w,h)=>{
    g.fillStyle='#efd4b1'
    g.fillRect(0,0,w,h)
    for(let i=-2;i<9;i++)for(let j=0;j<12;j++){
      g.save()
      g.translate(j*24+(i%2)*12,i*24)
      g.rotate(pi*.25)
      g.fillStyle=(j+i)%2?'#9b3123':'#ac4232'
      g.fillRect(-8,-8,16,16)
      g.restore()
    }
  },0,.689,.249,1.819,1.227)
  for(const s of sides)f.box(cream,s*1.014,.711,.251,.207,1.349,.391)
  for(const y of [.09,1.309,1.39])f.box(chalk,0,y,.291,2.363,.1,.497)
  f.box(0x373231,0,2.084,.228,1.506,.902,.273)
  f.box(0x475c59,0,2.084,.377,1.358,.778,.034)
  f.box(0x8a8882,.672,1.667,.378,.037,.023,.02)
  f.rod(green,.941,1.597,.319,.201,.322,.201)
  for(let j=0;j<5;j++)f.rod(brass,.941+(j-2)*.053,1.897,.326,.027,.536,.027,0,(j-2)*.19)
  f.block(0,.271,2.363,.533)
}
function trattoria(r,back,frame){
  const {kit:k,width:w,height:h}=r
  const f=display(r,-w/2,0,pi/2),windows=display(r,w/2,0,-pi/2)
  fireplace(f)
  for(const j of [-1,0,1]){
    const u=j*3.266
    frame(r,windows,u,2.47)
    for(const s of sides){
      const x=s*2.371
      k.rod(black,x,(h+2.722)/2,u,.026,h-2.722,.026)
      k.box(brass,x,2.739,u,.983,.055,.061)
      for(let i=-1;i<=1;i++){
        k.rod(0x642923,x+.393*i,2.679,u,.297,.175,.297)
        k.ball(chalk,x+.393*i,2.551,u,.244,.269,.244)
        k.lamp(0xffdf8d,x+.393*i,2.43,u,.131,.044,.131)
      }
    }
  }
  for(const s of sides){
    mosaic(f,1.72*s)
    mosaic(windows,1.609*s)
    const x=3.319*s
    f.box(0xe9cc78,x,1.263,.2,2.085,2.411,.325)
    for(const y of [.114,.978,2.476])f.box(0xe4bb62,x,y,.227,2.237,.089,.415)
    for(const n of sides){
      const u=x+n*.478
      f.box(0xf4dd96,u,1.722,.384,.878,1.297,.062)
      f.box(0xe3be66,u,1.722,.419,.736,1.093,.029)
      f.ball(brass,u-n*.339,1.711,.468,.065,.067,.067)
    }
    f.block(x,.218,2.237,.438)
    picture(back,'dish-pizza',s*3.939,1.916,.148,1.587,1.061,s>0?1:0,0x6a462f)
  }
}
function takeout(r,back,frame){
  const {kit:k,width:w,depth:d,height:h}=r
  const left=display(r,-w/2,0,pi/2),right=display(r,w/2,0,-pi/2)
  for(let i=-1;i<=1;i++){
    const u=i*3.557
    frame(r,right,u,2.349)
    picture(left,'dish-fusion',u,1.995,.138,2.015,1.316,i+1,black)
    for(const s of sides){
      const x=2.476*s
      k.rod(black,x,(h+2.58)/2,u,.035,h-2.58,.035)
      k.rod(red,x,2.576,u,.438,.261,.438)
      k.lamp(0xffd798,x,2.436,u,.407,.04,.407)
    }
  }
  for(const s of sides){
    const x=s*3.838
    back.box(black,x,.518,.381,1.914,1.039,.739)
    back.box(0x9c6637,x,1.056,.393,1.964,.074,.762)
    if(s<0){
      marker(back,'ЗАКАЗЫ С СОБОЙ',red,x,2.094,.181,2.266,.439)
      for(const i of [-1,0,1])for(let n=0;n<i+3;n++)
        back.box(n%2?0xaf8157:0xad7554,x+.535*i,1.139+n*.097,.384,.471,.091,.456)
    }else plant(back,x,1.095,.329,1.287)
    r.block(x,-d/2+.391,1.964,.775)
  }
}

export function diningRooms47(r,back,frame){
  switch(r.profile.house){
    case 'muka':return bakery(r,back,frame)
    case 'dito':return trattoria(r,back,frame)
    case 'laiver':return takeout(r,back,frame)
  }
}
