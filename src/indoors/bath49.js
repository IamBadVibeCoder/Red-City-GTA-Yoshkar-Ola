import {vestibuleMirror} from './fashion-mirror.js'
import {desk,display} from './retail-fixtures.js'
import {sign} from './finish.js'
import {print,text} from './press.js'

const ivory=0xefe9e2, brown=0x44332f, chrome=0xbcbab1, steel=0x78797b, leather=0x342e2c
const half=Math.PI/2

// Public rooms of the fourth city bath. The lobby and the pool rails
// follow different photographs. Their relative positions are inferred.
export const bathPlan49={
  family:'bath',code:'gsb10',w:6.6,d:10.2,h:3.3,tiles:0x805038,checker:'bath',
  tileSpan:.6,accent:brown,color:ivory,ceiling:ivory,grid:.6,linear:true,blind:true,
  rib:0xc9c6c1,evidence:'hall'
}

// Share a few glazed ceramic strips in the print atlas, including joints,
// hairline bevels and the separator between the two dark bands.
function glazed(cols){
  return (ctx,w,h)=>{
    ctx.fillStyle='#77726b'
    ctx.fillRect(0,0,w,h)
    const dx=(w-4)/cols,dy=(h-4)/22
    for(let i=0;i<cols;i++)for(let j=0;j<22;j++){
      const dark=j<3||j===4||j===21
      const x=2+i*dx,y=2+(21-j)*dy
      ctx.fillStyle=dark?'#3f302e':'#f1ebe2'
      ctx.fillRect(x+.49,y+.49,dx-.98,dy-.98)
      ctx.fillStyle=dark?'#ffffff33':'#ffffff77'
      ctx.fillRect(x+.55,y+.67,dx-1.1,1.34)
      ctx.fillStyle=(j*31+i*5)%9<2?'#44220a0f':'#44220a05'
      ctx.fillRect(x+.68,y+.75,dx-1.39,dy-1.5)
      ctx.fillStyle='#39261915'
      ctx.fillRect(x+dx-1.87,y+1.5,1.19,dy-2.25)
    }
  }
}
function panels(wall,length){
  const n=Math.max(1,Math.round(length/1.26)),width=length/n,cols=Math.round(width/.15)
  for(let i=0;i<n;i++)wall.label('glaze'+cols,cols*22+4,488,glazed(cols),
    (i-(n-1)*.5)*width,1.65,.002,width+.0001,3.3)
}
function relief(ctx,w,h){
  ctx.fillStyle='#dad9d4'
  ctx.fillRect(0,0,w,h)
  const g=ctx.createRadialGradient(w/2,h/2,w*.27,w/2,h/2,w*.475)
  for(const [p,c] of [[0,'#e5e3dd'],[.46,'#dedcd7'],[.73,'#cfceca'],[.86,'#fffdf7'],[1,'#dad9d4']])
    g.addColorStop(p,c)
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
}
function roof(r){
  const {kit:k,height:h}=r
  for(let i=-5;i<=5;i++)for(let j=-8;j<=8;j++)
    print(r,'bath-embossed',116,116,relief,i*.6,h-.024,j*.6,.588,.588,0,true,half)
  for(const [x,z] of [[.28,3.78],[.28,1.69],[-1.79,-.982],[1.76,-.982],
    [-1.654,-3.955],[1.654,-3.955],[-2.413,3.14]]){
    k.box(steel,x,h-.074,z,1.307,.09,.171)
    k.box(ivory,x,h-.11,z,1.349,.081,.224)
    for(const s of [-1,1])
      k.rod(0xf6f6f1,x,h-.183,z+s*.055,.062,1.318,.062,0,half,0,false)
  }
  for(const z of [-2.514,2.44]){
    k.rod(ivory,.36,h-.066,z,.201,.073,.201)
    k.rod(0xc6bfb8,.36,h-.119,z,.157,.047,.157)
    k.lamp(0xa32a22,.352,h-.143,z,.018,.009,.014)
  }
}
// Bent chrome loops around the upholstered bench. Each loop intersects the
// seat rail in two places, exactly as with the linked waiting chairs.
function seats(side,color){
  side.block(0,.381,2.13,.77)
  for(let i=-1;i<=1;i++){
    side.box(0x282522,i*.665,.377,.405,.641,.093,.611)
    side.box(color,i*.665,.461,.421,.651,.121,.586)
    side.box(color,i*.665,.746,.127,.651,.488,.124,0,0,-.116)
    side.box(color,i*.665,.993,.099,.612,.046,.078)
  }
  for(let j=0;j<4;j++){
    const u=(j-1.5)*.665,n=14
    for(let i=0;i<n;i++){
      const t=(i+.5)*Math.PI*2/n
      side.rod(chrome,u,.391+.356*Math.sin(t),.401+.356*Math.cos(t),.032,.169,.032,0,0,-t)
    }
  }
  side.box(steel,0,.33,.32,2.047,.066,.055)
}
function hooks(side){
  side.box(0xaf7754,0,1.666,.039,1.13,.15,.077)
  for(let j=-2;j<=2;j++){
    const u=j*.222
    side.rod(steel,u,1.712,.136,.024,.191,.024,0,0,-.49)
    side.rod(steel,u,1.653,.107,.026,.13,.026,0,0,half)
    side.ball(chrome,u,1.8,.089,.036,.036,.036)
    side.ball(chrome,u,1.665,.171,.035,.035,.035)
  }
}
function silver(ctx,w,h){
  // Soft reflected window detail without a second mobile render pass.
  const g=ctx.createLinearGradient(0,0,w*.35,h)
  g.addColorStop(0,'#534643')
  g.addColorStop(.145,'#b4b1a6')
  g.addColorStop(.53,'#959790')
  g.addColorStop(1,'#59493e')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#f6faf3'
  ctx.fillRect(w*.56,h*.193,w*.44,h*.48)
  ctx.fillStyle='#2c3936'
  ctx.fillRect(w*.45,h*.17,w*.11,h*.743)
  ctx.fillRect(w*.46,h*.76,w*.54,h*.17)
  ctx.fillStyle='#22563a'
  ctx.fillRect(w*.57,h*.037,w*.61,h*.094)
  ctx.translate(w*.792,h*.089)
  ctx.scale(-1,1)
  text(ctx,'ВЫХОД',0,0,w*.52,'bold 17px Arial','#c8cfbf')
}
function porch(r){
  const {kit:k,height:h,block}=r
  // A full-height opening of 1.94 m is clear even for the reverse walk.
  const z=.38
  for(const s of [-1,1]){
    k.box(ivory,s*2.166,h*.5,z,2.27,h,.153)
    block(s*2.166,z,2.27,.153)
    for(const f of [-1,1])panels(display(r,s*2.166,z+f*.077,f>0?0:Math.PI),2.27)
    k.box(0xd3d2c9,s*1.012,1.234,z,.083,2.47,.226)
    k.box(brown,s*1.051,2.874,z,.05,.79,.167)
  }
  k.box(ivory,0,2.877,z,2.076,.846,.157)
  k.box(brown,0,2.567,z,2.07,.15,.182)
  k.box(0xd3d2c9,0,2.432,z,2.088,.099,.224)
  // Door leaf secured to the left jamb.
  k.box(ivory,-1.058,.464,z-.539,.084,.898,1.01)
  k.box(0xb8c3c0,-1.058,1.626,z-.539,.058,1.417,.96)
  for(const a of [-1,1])k.box(ivory,-1.058,1.635,z-.539+a*.47,.081,1.51,.071)
  k.box(ivory,-1.058,2.317,z-.539,.081,.089,1.027)
  k.rod(chrome,-.957,1.191,z-.864,.037,.371,.037)
  block(-1.058,z-.539,.137,1.026)
  k.box(0x453e39,1.695,1.699,z+.093,.725,1.361,.027)
  vestibuleMirror(r,1.695,z+.123)
  print(r,'vestibule-glass',162,308,silver,1.695,1.699,z+.109,.695,1.328,0,false)
  k.box(ivory,2.876,h*.5,2.789,.847,h,4.627)
  block(2.876,2.789,.847,4.627)
  panels(display(r,2.45,2.789,-half),4.628)
  seats(display(r,2.448,3.347,-half),leather)
}
function wetRoom(r){
  // The privately hired pool is separate from the public two-hour ticket.
  // Show its tiled steps and rails through the partition at reception.
  const {kit:k,height:h,block}=r
  const x=-1.396
  for(const [z,len] of [[1.112,1.31],[4.687,.822]]){
    k.box(ivory,x,h/2,z,.17,h,len)
    panels(display(r,x+.086,z,half),len)
    panels(display(r,x-.086,z,-half),len)
  }
  block(-2.307,2.788,1.991,4.633)
  hooks(display(r,x+.094,1.113,half))
  for(const [y,high] of [[.476,.951],[2.914,.772]])k.box(ivory,x,y,3.022,.17,high,2.518)
  for(const [y,high] of [[.225,.45],[.675,.15],[3.225,.15]])
    k.box(brown,x+.086,y,3.022,.018,high,2.52)
  for(const s of [-1,1]){
    k.box(0xd0c8b7,x+.052,1.731+s*.774,3.022,.119,.052,2.52)
    k.box(0xd0c8b7,x+.052,1.731,3.022+s*1.234,.119,1.524,.067)
    k.box(steel,x+.051,1.731,3.022+s*.432,.094,1.524,.029)
  }
  // Restrained highlights at the top of each pane.
  for(let i=0;i<3;i++)k.box(0xdbdad3,x+.062,2.396,2.188+i*.83,.016,.023,.738)
  sign(r,x+.102,2.866,3.023,1.44,.371,half,brown,'Сауна','По отдельной записи')
  k.box(0xb37244,-2.36,.018,2.79,1.808,.035,4.584)
  for(let i=0;i<4;i++){
    const rise=(i+1)*.172,z=2.078+i*.317
    k.box(0xb26b42,-2.373,rise*.5,z,1.224,rise,.317)
    k.box(0xd58c56,-2.373,rise,z,1.239,.028,.347)
    k.box(0x86513e,-2.373,rise-.024,z-.161,1.239,.017,.031)
  }
  k.box(ivory,-2.365,.443,4.062,1.735,.886,1.938)
  k.box(0x709a9e,-2.365,.89,4.064,1.667,.021,1.876)
  for(let i=0;i<11;i++)k.box(i%2?0xaac7bf:0x8eafb4,-2.39+Math.cos(i)*.367,.904,3.207+i*.17,.616,.003,.026,Math.sin(i)*.217)
  for(const s of [-1,1]){
    const a=-2.365+s*.769
    k.box(ivory,a,.506,3.694,.162,1.012,2.724)
    for(let i=0;i<17;i++)k.box(0x9d948d,a,1.013,2.408+i*.161,.166,.003,.006)
    for(const z of [2.623,3.796])k.rod(chrome,a,1.384,z,.041,.752,.041)
    k.rod(chrome,a,1.837,3.209,.041,1.021,.041,0,0,half)
    for(const f of [-1,1])k.rod(chrome,a,1.797,3.209+f*.546,.041,.126,.041,0,0,-f*.78)
  }
  k.box(ivory,-2.365,.931,3.183,1.594,.181,.177)
}
function timetable(price){
  return (ctx,w,h)=>{
    ctx.fillStyle='#efeada'
    ctx.fillRect(0,0,w,h)
    const row=(str,y,font,ink='#2e2925')=>text(ctx,str,w*.5,y,w*.883,font+'px Arial',ink)
    row('БАНЯ № 4',41,'bold 38')
    row('РЕЖИМ РАБОТЫ',94,'bold 25')
    row('ОКТЯБРЬ — МАЙ',138,'bold 22','#673322')
    row('Четверг и пятница    13 – 21',171,'23')
    row('Суббота и воскресенье    10 – 21',201,'23')
    row('ИЮНЬ — СЕНТЯБРЬ',242,'bold 22','#673322')
    row('Пятница    13 – 21',276,'23')
    row('Суббота и воскресенье    10 – 21',307,'23')
    row('ОБЩЕЕ ОТДЕЛЕНИЕ',357,'bold 25')
    row('Взрослый билет на 2 часа',397,'23')
    row(price+' ₽',453,'bold 45','#673322')
  }
}
function reception(r){
  const {kit:k,depth:d,width:w,shop:{price}}=r
  desk(r,0x85573f,0xcea779,2.641)
  const rear=-d/2
  k.box(brown,0,2.415,rear+.136,2.766,.634,.115)
  sign(r,0,2.415,rear+.199,2.698,.589,0,brown,'Баня № 4','Билеты в общее отделение')
  for(const s of [-1,1]){
    const x=s*2.35
    k.box(brown,x,1.211,rear+.124,1.333,2.427,.148)
    k.box(0xe2ddd1,x,1.178,rear+.197,1.181,2.354,.061)
    k.box(0xc0caca,x,1.57,rear+.232,1.057,1.372,.015)
    k.box(chrome,x+s*.47,1.016,rear+.281,.047,.29,.059)
  }
  const b=display(r,-w/2+.1,-1.278,half)
  b.box(0x784c35,0,1.62,.023,1.042,1.27,.055)
  b.label('hours-gsb',404,488,timetable(price),0,1.62,.056,.958,1.183,false)
  const lines=[
    'Взрослый билет на два часа — '+price+' ₽.',
    'С октября по май баня открыта в четверг и пятницу с 13 до 21, в выходные с 10 до 21.',
    'С июня по сентябрь в четверг выходной. В пятницу и выходные часы те же.'
  ]
  let i=0
  r.objects=[{x:-2.42,z:-1.278,ground:0,prompt:'Прочитать объявление',read:()=>lines[i++%lines.length]}]
  seats(display(r,w/2-.117,-1.336,-half),0xb0734d)
  r.waiting=[{x:w/2-.558,z:-1.336,variant:19,speed:0,phase:2.08,seated:.515,yaw:-half,phone:true}]
  hooks(display(r,w/2-.11,-3.268,-half))
  // Lidded thermos with two cups beside the waiting bench.
  const table=display(r,w/2-.417,-2.801)
  table.block(0,0,.62,.62)
  table.rod(steel,0,.247,0,.041,.441,.041)
  table.rod(steel,0,.056,0,.458,.063,.458)
  table.rod(0x996c49,0,.475,0,.62,.058,.62)
  table.rod(chrome,.103,.678,.061,.14,.338,.14)
  table.rod(leather,.103,.872,.061,.131,.065,.131)
  for(const s of [-1,1])table.rod(0xf6da85,-.125,.553,s*.093,.091,.102,.091)
}
export function bath49(r){
  const {width:w,depth:d}=r
  for(const s of [-1,1]){
    panels(display(r,s*(w/2-.062),0,-s*half),d)
    panels(display(r,0,s*(d/2-.062),s>0?Math.PI:0),w)
  }
  roof(r)
  porch(r)
  wetRoom(r)
  reception(r)
}
