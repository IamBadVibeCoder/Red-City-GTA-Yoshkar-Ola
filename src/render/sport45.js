import {side,cladding,soffitLamp,officeGlass} from './academic-base.js'
import {caption,doors,steps,glint} from './venue-parts.js'

const pi=Math.PI,sides=[-1,1]
const chalk=0xefece7,steel=0xb3bbbf,iron=0x444b50,night=0x213040,glass=0x354e6a,cream=0xe1ccab
const azure=0x1d5794,marine=0x16417e,red=0xb03125,tin=0x777e85
const quad=(f,c,...points)=>f.batch.quad(c,...points.map(a=>f.point(...a)))
function base(w,h,c=steel,foot=tin,tile=3){
  const u=w.len*.5
  if(w.detail)cladding(w,c,u,h*.5-.09,0,w.len+.02,h+.18,tile,.98)
  else w.rect(c,u,h*.5-.09,0,w.len+.02,h+.18)
  w.rect(foot,u,.156,.033,w.len+.02,.493)
  w.rect(0x76808a,u,h-.286,.033,w.len+.02,.081)
  w.rect(chalk,u,h-.127,.042,w.len+.02,.254)
}
function grid(w,x,y,d,L,H,gap=1.061,tone=0x858d90){
  if(!w.detail)return
  const n=Math.max(1,Math.round(L/gap)),m=Math.max(1,Math.round(H/gap))
  for(let i=1;i<n;i++)w.rect(tone,x+L*(i/n-.5),y,d,.016,H)
  for(let i=1;i<m;i++)w.rect(tone,x,y+H*(i/m-.5),d+.001,L,.017)
}
function pane(w,u,y,d,W,H,n,m,tint=0xb3cbdb,frame=chalk){
  w.rect(frame,u,y,d,W+.097,H+.124)
  glint(w,u,y,d+.02,W,H,tint)
  if(!w.detail)return
  for(let i=1;i<n;i++)w.rect(frame,u+W*(i/n-.5),y,d+.053,.061,H+.048)
  for(let i=1;i<m;i++)w.rect(frame,u,y+H*(i/m-.5),d+.054,W+.049,.055)
  w.box(frame,u,y-H*.5-.052,d+.036,W+.175,.074,.164)
}
function windows(w,x,y,W,H,columns=1,d=.082){
  w.rect(chalk,x,y,d,W+.103,H+.101)
  officeGlass(w,8+Math.floor(x+y)%7,x,y,d+.032,W,H,0xb7c5ca,.92)
  if(w.detail){
    w.rect(chalk,x,y+H*.247,d+.064,W,.062)
    for(let i=1;i<columns;i++)w.rect(chalk,x+W*(i/columns-.5),y,d+.062,.061,H)
    w.box(steel,x,y-H*.5-.062,d+.066,W+.173,.098,.172)
  }
}
function awning(w,x,y,W,L,c){
  w.box(c,x,y+.151,L*.5,W,.302,L)
  if(!w.detail)return
  w.box(tin,x,y+.286,L,W+.04,.05,.077)
  for(let i=0;i<5;i++){
    const u=x+(i-2)*W*.186
    w.rect(steel,u,y+.149,L+.019,.038,.286)
    soffitLamp(w,u,y-.008,L*.683,.261,.317)
  }
}
// A continuous standing seam vault. Its two closed end walls use the
// same section as the roof so neither end disappears from a high view.
function vault(w,l,r,top,front,back,n,h,roof,wall,trim){
  for(let i=0;i<n;i++){
    const u=l+(r-l)*i/n,v=l+(r-l)*(i+1)/n,y=top(i/n),z=top((i+1)/n)
    quad(w,i%2?roof:roof-0x020202,[u,y,front],[v,z,front],[v,z,back],[u,y,back])
    quad(w,wall,[u,h,front],[v,h,front],[v,z,front],[u,y,front])
    quad(w,wall,[v,h,back],[u,h,back],[u,y,back],[v,z,back])
    if(trim){
      quad(w,trim,[u,y-.39,front+.029],[v,z-.39,front+.029],[v,z+.11,front+.029],[u,y+.11,front+.029])
      quad(w,trim,[v,z-.39,back-.029],[u,y-.39,back-.029],[u,y+.11,back-.029],[v,z+.11,back-.029])
    }
    if(i>0&&w.detail)w.box(0x87909b,u,y+.015,(front+back)*.5,.047,.061,front-back)
  }
}
function arched(w,u,y,d,W,H,tint=glass){
  const r=W/2
  w.arch(chalk,u,y,d,W+.23,H+.137,r+.11,12)
  w.arch(tint,u,y+.054,d+.023,W,H-.042,r,12)
  if(!w.detail)return
  for(let i=1;i<Math.floor(H/1.49);i++)w.rect(steel,u,y+i*1.52,d+.06,W,.064)
  const n=Math.max(1,Math.round(W/.911))
  for(let i=1;i<n;i++){
    const a=W*(i/n-.5),h=H-r+Math.sqrt(r*r-a*a)
    w.rect(steel,u+a,h/2+y,d+.058,.065,h)
  }
}

function endWall(w,food){
  const x=w.len*.5
  // Blue fanlight in both end walls of the athletics hall.
  const n=w.detail?34:16
  const high=t=>27.9-17.606*t*t
  for(let i=0;i<n;i++){
    const a=2*i/n-1,b=2*(i+1)/n-1,u=x+39.72*a,v=x+39.72*b
    const y=high(a),z=high(b)
    quad(w,i%2?glass:0x3f5877,[u,9.71,.204],[v,9.71,.204],[v,z,.204],[u,y,.204])
    quad(w,chalk,[u,y,.233],[v,z,.233],[v,z+.51,.233],[u,y+.51,.233])
    if(i%2===0||w.detail)w.rect(steel,u,4.832+y/2,.253,i%4?.086:.17,y-9.574)
  }
  for(let i=0;i<8;i++){
    const y=9.796+i*2.424,W=79.37*Math.min(1,Math.sqrt((27.9-y)/17.606))
    w.rect(steel,x,y,.264,W,.119)
  }
  w.box(chalk,x,9.344,.136,81,.511,.364)
  caption(w,x,30.119,.292,16.76,2.053,'АРЕНА МАРИЙ ЭЛ','#e2e5e8','#ab2b2b')
  for(const s of sides)for(let j=0;j<7;j++){
    const a=x+s*(23.129+j*4.771)
    if(s<0&&food&&Math.abs(a-13.14)<2.06)continue
    for(const y of [2.431,6.357])windows(w,a,y,.998,1.98)
  }
  for(const s of sides){
    const u=x+6.536*s
    w.rect(steel,u,3.737,.124,11.632,7.44)
    arched(w,u,1.215,.153,9.798,5.92)
    w.rect(tin,u,1.153,.209,10.122,1.293)
  }
  if(food){
    const u=13.14
    doors(w,u,.02,.169,1.922,2.39,iron,glass)
    awning(w,u,2.877,3.861,1.182,tin)
    caption(w,u,3.598,.148,3.453,.582,'АРЕНА','#384359','#f7f5ea')
  }
}
function tower(w,x){
  w.box(0xbbbfc6,x,7.988,-2.664,9.281,15.954,5.49)
  w.box(chalk,x,15.941,-2.651,9.517,.329,5.646)
  grid(w,x,8,.112,9.24,15.66,.974)
  arched(w,x,1.133,.148,3.315,12.273)
  for(const s of sides)arched(w,x+s*2.988,1.218,.142,1.147,10.693)
  w.box(chalk,x,14.611,.122,9.343,.281,.277)
}
function frontArena(w,entry){
  const u=entry?18.55:w.len*.5
  for(const s of sides){
    const lo=s<0?.035:u+5.733,hi=s<0?u-5.733:w.len-.066
    const count=Math.floor((hi-lo)/4.141)
    for(let i=0;i<count;i++){
      const a=lo+(hi-lo)*(i+.5)/count
      windows(w,a,2.142,3.452,2.078,4)
      windows(w,a,6.329,.994,2.134)
    }
    const label=s<0?'АРЕНА':'МАРИЙ ЭЛ'
    caption(w,(lo+hi)*.5,8.489,.098,Math.min(11.743,(hi-lo)*.879),1.201,label,'#dcdedf','#a62b26')
  }
  w.box(0xb9c0c6,u,8.153,-2.579,11.349,16.326,5.398)
  w.box(chalk,u,16.338,-2.578,11.583,.415,5.534)
  grid(w,u,8.116,.143,11.337,16.162,.963)
  arched(w,u,4.739,.19,4.733,9.726)
  for(const s of sides)arched(w,u+3.99*s,4.737,.19,1.873,8.922)
  const d=w.b.doors.find(d=>d.id===1287)
  const y=entry&&d.stairs?d.stairs.height:.016
  if(entry&&d.stairs)steps(w,u,d.stairs)
  for(let j=0;j<4;j++){
    const x=u+(j-1.5)*2.399
    w.arch(chalk,x,y,.193,2.154,3.237,1.069,10)
    w.arch(iron,x,y,.216,1.949,3.061,.974,10)
    if(entry)doors(w,x,y,.248,1.844,2.228,steel,glass)
    else w.rect(glass,x,1.135,.24,1.69,2.108)
    if(w.detail)w.ring(chalk,x,3.697,.216,.188,0,10)
  }
  if(!entry)return
  awning(w,u,3.951,12.326,4.708,chalk)
  w.box(chalk,u,4.45,4.655,12.29,.877,.192)
  caption(w,u,4.619,4.781,11.144,.529,'ЛЕГКОАТЛЕТИЧЕСКИЙ МАНЕЖ','#e9edee','#22344e')
  caption(w,u,4.173,4.781,6.46,.298,'АРЕНА МАРИЙ ЭЛ','#e9edee','#a73537')
  if(w.detail)for(const s of sides)w.cylinder(steel,u+s*5.844,0,1.567,.069,3.968)
}
function athletics(g,b,detail){
  const end=side(g,b,detail,b.p,1),eaves=9.454
  g.use('plain').horizontal(tin,b,eaves-.069)
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i),len=w.len
    base(w,eaves,0xc0c4c6)
    grid(w,len/2,eaves/2,.016,len,eaves,1.13)
    if(i===1||i===15)endWall(w,i===1)
    else if(i===8||i===22)frontArena(w,i===8)
    else if([4,12,18,26].includes(i))tower(w,len/2)
    else if(len>20){
      const n=Math.floor(len/4.253)
      for(let j=0;j<n;j++){
        const u=(j+.5)*len/n
        windows(w,u,2.462,.901,1.981)
        windows(w,u,6.358,.901,1.981)
      }
    }
  }
  const top=t=>eaves+(b.h-eaves)*(1-(2*t-1)**2)
  vault(end,-.069,end.len+.239,top,.079,-190.439,detail?24:12,eaves-.137,0x899097,0xbec5ce,chalk)
}
function iceEntrance(w){
  const x=w.len/2
  const n=w.detail?7:4,cols=26
  const point=(u,t)=>[u,4.062+9.787*t,1.266+3.866*Math.sin(t*1.571)]
  for(let i=0;i<cols;i++){
    const a=i/cols*w.len,b=(i+1)/cols*w.len
    for(let j=0;j<n;j++){
      const t=j/n,v=(j+1)/n
      const color=i>3&&i<22&&i%5>=1&&i%5<=2?j%2?chalk:0xd9dfe7:j%2?0x285687:0x255180
      quad(w,color,point(a,t),point(b,t),point(b,v),point(a,v))
      if(w.detail){
        quad(w,marine,point(a,t),point(a+.033,t),point(a+.033,v),point(a,v))
        quad(w,marine,point(a,t),point(b,t),point(b,t+.004),point(a,t+.004))
      }
    }
  }
  for(const u of [0,w.len])for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n,y=point(u,a)[1],h=point(u,b)[1]
    const q=[[u,y,-.131],point(u,a),point(u,b),[u,h,-.131]]
    quad(w,glass,...(u===0?q.reverse():q))
  }
  w.box(0x315483,x,13.857,2.486,w.len+.069,.189,5.408)
  w.box(0xdce1df,x,3.898,.552,w.len,.125,1.267)
  w.box(marine,x,1.934,.022,w.len,3.866,.163)
  for(let i=0;i<7;i++){
    const a=12.21+(i-3)*3.383
    doors(w,a,.047,.141,2.792,2.993,azure,0x8dbdf5)
    w.rect(0x1b488a,a,3.425,.174,2.777,.714)
  }
  awning(w,x,3.878,26.98,1.357,0xe1ebeb)
  w.rect(azure,x,4.039,1.365,26.981,.305)
  if(w.detail)for(let j=-3;j<=3;j++)soffitLamp(w,x+j*3.747,3.849,1.007,.461,.361)
  caption(w,x+1.518,18.469,-3.729,16.026,1.926,'ЛЕДОВЫЙ ДВОРЕЦ','#e9edf0','#183766')
  for(const s of sides){
    const a=x+1.51+9.643*s
    w.ring(chalk,a,18.418,-3.716,1.394,0,18)
    for(let i=0;i<6;i++)w.rect(azure,a+.751*Math.sin(i*pi/3),18.444+.751*Math.cos(i*pi/3),-3.68,.189,.671)
  }
}
function hockey(g,b,detail){
  const h=12.197
  g.use('plain').horizontal(steel,b,h-.086)
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i),u=w.len*.5
    base(w,h,chalk,marine)
    if(i===33){iceEntrance(w);continue}
    const high=i===8||i===20||i===24||i===28
    const trim=i>8&&i<28?1.077:1.689
    pane(w,u,h/2,.065,w.len-.112,h-trim*2,Math.max(1,Math.round(w.len/1.617)),high?5:4,0x649bd6,marine)
    if(i===0||i===31)w.box(chalk,u,10.003,.129,w.len+.118,.41,.437)
    if(i>=9&&i<=19&&w.len>8){
      w.rect(chalk,u,5.627,.148,1.403,10.992)
      w.box(chalk,u,h-.512,.144,w.len+.123,.522,.616)
    }
  }
  const f=side(g,b,detail,b.p,33)
  vault(f,-14.789,52.31,t=>h+(b.h-h)*(1-(2*t-1)**2),-4.01,-88.081,detail?22:14,h-.126,0xcdd4da,0xe7e6df,chalk)
}
function dolphin(g,b,detail){
  const teal=0x397f84
  g.use('plain').horizontal(tin,b,b.h-.042)
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,b.p,i),u=w.len*.5
    base(w,b.h,0xe3e2dd,0x6a4846)
    w.rect(teal,u,.941,.033,w.len+.022,1.375)
    for(const y of [8.888,9.639])w.rect(teal,u,y,.043,w.len+.017,.441)
    grid(w,u,b.h*.5,.062,w.len,b.h,1.091)
    if(i===0){
      const door=5.47
      for(const x of [4.996,5.963,7.731,8.678]){
        windows(w,x,7.194,.593,1.645)
        if(x<7)windows(w,x,4.432,.882,.462)
      }
      w.box(chalk,19.572,5.238,.075,11.581,5.788,.154)
      grid(w,19.572,5.238,.166,11.544,5.777,1.108)
      for(const x of [16.868,22.129])pane(w,x,5.448,.181,3.719,4.928,4,3)
      w.box(tin,19.572,2.369,.162,11.844,.131,.423)
      w.rect(teal,7.51,1.351,.09,7.173,2.69)
      grid(w,7.51,1.351,.108,7.17,2.69,.738)
      doors(w,door,.035,.149,2.021,2.278,0x564f45,night)
      w.box(chalk,4.04,1.399,.373,.578,2.799,.843)
      w.box(chalk,11.013,1.399,.373,.578,2.799,.843)
      caption(w,6.943,1.714,.146,.436,.599,'59В','#2e5387','#fcf5e1')
      awning(w,7.525,2.813,8.186,2.372,chalk)
      w.box(0xdcdad0,7.525,3.256,2.314,8.178,.767,.129)
      caption(w,7.457,3.428,2.42,2.671,.37,'БАССЕЙН','#edebe6','#b46421')
      caption(w,7.494,3.049,2.421,3.734,.442,'ДЕЛЬФИН','#edebe6','#1c4271')
      if(detail)for(let j=0;j<20;j++)w.rect(0x9e9e9a,7.525+(j-9.5)*.394,3.241,2.399,.017,.766)
    }else{
      const n=i===2?6:8
      for(let j=0;j<n;j++){
        const x=w.len*(j+.5)/n
        if(i===1||i===2&&j<4)pane(w,x,5.648,.103,w.len/n-.559,4.731,4,3)
        else for(const y of [3.176,6.391])windows(w,x,y,1.861,1.923,2)
      }
    }
  }
}

function spartak(g,b,detail){
  const h=4.738
  g.use('plain').horizontal(steel,b,h-.059)
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i),m=w.len/2
    base(w,h,chalk,marine)
    w.rect(marine,m,.67,.039,w.len+.013,1.101)
    w.rect(azure,m,h-.511,.038,w.len+.03,.961)
    if(w.len<7)continue
    for(let j=0,n=Math.round(w.len/4.15);j<n;j++){
      const u=(j+.5)*w.len/n
      if(i===2&&Math.abs(u-53.24)<5.983)continue
      windows(w,u,2.352,w.len/n-.858,2.134,3)
      w.box(azure,u-w.len/n*.5+.053,1.997,.108,.13,3.99,.269)
    }
    w.box(azure,m,3.922,.212,w.len+.038,.122,.614)
    if(i!==2)continue
    for(const [x,W,depth,top] of [[16.576,20.782,37.048,9.225],[56.23,38.33,34.495,12.422],[94.302,20.423,35.682,9.168]]){
      const l=x-W/2,r=x+W/2
      const shade=top>10?azure:0xd9dfe4
      vault(w,l,r,t=>h+(top-h)*Math.sqrt(1-(2*t-1)**2),-6.187,-depth,detail?20:12,h-.126,0xcecec6,shade,marine)
      for(const u of [l,r])quad(w,tin,[u,h,-depth],[u,h,-6.199],[u,h+.084,-6.199],[u,h+.084,-depth])
      w.rect(azure,x,4.43,-6.065,W+.16,.713)
      if(top>10)for(let j=-4;j<=4;j++)pane(w,x+j*3.48,7.323,-6.122,3.08,1.327,2,1)
    }
    const a=53.24,d=b.doors.find(d=>d.id===623)
    if(d.stairs)steps(w,a,d.stairs,false)
    const y=d.stairs?.height??0
    w.rect(chalk,a,1.947,.064,10.659,3.801)
    for(const s of sides){
      const x=a+1.663*s
      w.rect(marine,x,y+1.281,.141,2.113,2.57)
      w.rect(steel,x,y+2.727,.152,2.166,.315)
      for(const k of sides){
        w.rect(azure,x+.512*k,y+1.267,.183,1.001,2.517)
        w.box(iron,x+.09*k,y+1.124,.244,.041,.301,.104)
      }
    }
    caption(w,a,1.994,.132,.858,.498,'СПАРТАК','#974338','#f4e0c3')
    vault(w,a-5.786,a+5.786,t=>3.335+1.363*Math.sqrt(1-(2*t-1)**2),3.185,.06,detail?12:8,3.334,0xc4d2d6,0xcddbe3,0x818e98)
    for(const s of sides){
      w.box(iron,a+s*5.708,3.32,1.643,.129,.143,3.251)
      w.box(iron,a+s*5.708,1.67,1.571,.136,3.342,.133)
    }
    if(detail)for(let i=0;i<4;i++)w.ring(tin,a,3.346,3.213-i,5.821,5.751,16,0,pi,.24)
    w.rect(azure,a,5.191,-6.067,10.733,1.079)
    caption(w,a,5.193,-6.033,9.637,.861,'ФОК СПАРТАК','#215587','#f5ede6')
  }
}

function olymp(g,b,detail){
  const low=4.277,h=7.712,rose=0xb87866
  g.use('plain').horizontal(tin,b,low-.027)
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i),u=w.len*.5
    const high=i===8||i===1||i===2||i===3
    const y=high?h:low
    base(w,y,0xf5ddb7,0x805444)
    w.box(chalk,u,y-.113,.134,w.len+.098,.241,.331)
    w.box(steel,u,y+.066,.119,w.len+.193,.131,.336)
    if(i===1||i===3){
      for(let j=0;j<9;j++)pane(w,w.len*(j+.5)/9,5.449,.067,2.513,2.322,3,2)
    }
    if(i===6||i===10){
      const x=i===6?w.len-2.041:1.946
      w.arch(chalk,x,.027,.064,1.52,3.555,.754)
      w.arch(rose,x,.048,.077,1.236,3.432,.62)
      w.rect(0x553b31,x,1.264,.098,1.175,2.466)
      w.ring(chalk,x,2.978,.103,.25,0,12)
    }
    if(i!==8)continue
    // The central pediment reaches across the two lower side wings.
    vault(w,-5.368,17.244,t=>h+2.99*(1-Math.abs(2*t-1)),.341,-49.723,2,h-.247,0x6a6870,cream,chalk)
    for(const s of sides){
      const x=s>0?14.875:-2.532
      w.rect(cream,x,6.02,.049,5.185,3.866)
      w.rect(chalk,x,7.554,.086,5.207,.233)
    }
    const x=7.86
    for(const s of sides){
      const a=x+2.539*s
      w.box(rose,a,2.625,.115,.777,5.27,.241)
      w.box(chalk,a,5.306,.157,.898,.176,.38)
      w.box(cream,a,5.538,.124,.817,.151,.339)
      for(const at of [.692,1.942]){
        const v=x+s*(3.125+at)
        if(v+.492>w.len)continue
        for(const y of [1.617,4.941])windows(w,v,y,.958,1.654,2)
      }
    }
    w.ring(chalk,x,5.617,.119,2.943,1.907,24,0,pi)
    w.ring(rose,x,5.617,.151,2.752,2.247,24,0,pi)
    w.ring(chalk,x,5.617,.208,2.014,1.858,24,0,pi)
    arched(w,x,3.607,.247,3.746,3.919,0x384554)
    w.rect(rose,x,2.914,.143,4.492,1.321)
    for(const s of sides)windows(w,x+1.516*s,1.583,.724,1.632,2,.225)
    w.box(chalk,x,2.856,.381,2.793,.322,.745)
    w.box(steel,x,3.092,.418,3.077,.129,.891)
    w.rect(0x453831,x,1.318,.214,1.808,2.615)
    for(const s of sides){
      w.rect(0x574737,x+s*.432,1.29,.226,.837,2.532)
      w.box(0xc0ad75,x+s*.086,1.051,.286,.037,.39,.093)
    }
    caption(w,x-2.507,2.254,.258,.542,.727,'ОЛИМП','#7f2826','#fcf7e0')
  }
}

const exteriors={olymp,spartak,dolphin,athletics,icePalace:hockey}
export function sportHall(g,b,detail){
  return exteriors[b.sportHall](g,b,detail)
}
