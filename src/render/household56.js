import {plane,panel,stock,body,byDoor,entrance,iron,graphite} from './retail-base.js'

// Красноармейская, 43. The returns and reveals belong to the same mesh
// as the wall. Neither a backing wall nor a sign runs through a portal.
const plaster=0xe6e5e0,shade=0x9d9e9c,frame=0xe7e6df,beige=0xc9bbac,indigo=0x283745
const lobby=.724,cut=1.69
export function serviceDoor(g,d){
  if(d.id!==7435&&d.id!==7436&&d.id!==2214)return false
  entrance(g,d,true,cut)
  return true
}
function words(w,u,y,d,width,h,text,ink='#fffcf4',bg=null,far=false){
  if(!w.detail&&!far)return
  const [x,,z]=w.point(u,0,d)
  w.g.sign(text,x,y,z,-w.sin,w.cos,width,h,bg,ink)
}
function glazed(w,left,right,bottom,top,n,blue=false){
  const step=(right-left)/n,mid=(right+left)*.5,width=right-left
  const h=top-bottom,y=(top+bottom)*.5,edge=blue?indigo:frame
  w.rect(iron,mid,y,.049,width+.095,h+.124)
  for(let i=0;i<n;i++){
    const u=left+(i+.5)*step
    panel(w,8+i%8,u,y,.07,step-.039,h-.064,blue?0x859ec8:0xe9f3fd)
    if(w.detail)w.rect(edge,u-step*.5,y,.107,.068,h)
  }
  w.rect(edge,mid,top,.126,width+.07,.093)
  w.rect(edge,mid,bottom,.124,width+.07,.116)
  w.rect(edge,mid,bottom+h*(blue?.28:.54),.115,width,.065)
  if(blue)w.rect(0x26374a,mid,bottom+h*.108,.09,width,h*.194)
}
function core(w,h,start){
  const L=w.width
  w.rect(plaster,0,(start+h)*.5,.034,L,h-start)
  const n=Math.round((h-start)/3.45),spacing=(h-start)/n
  for(let j=0;j<n;j++){
    const base=start+j*spacing,span=L-.94
    glazed(w,-span*.5,span*.5,base+.466,base+spacing-.819,Math.round(span/1.294),true)
    if(w.detail)w.rect(0xc5c4c0,0,base+spacing-.46,.06,L,.019)
  }
  w.rect(iron,0,h-.039,.092,L,.078)
}
function shaft(w,h){
  const u=-w.width*.365,top=h+2.55,base=8.91,height=top-base,mid=(top+base)*.5
  w.box(0xdcdedc,u,mid,-1.62,6.12,height,5.25)
  w.box(iron,u,top+.036,-1.62,6.187,.087,5.32)
  if(!w.detail)return
  for(let x=-3;x<=3;x++)w.rect(0xd3d5d4,u+x*.868,mid,1.015,.014,height)
  for(let y=9.6;y<top;y+=.687)w.rect(0xd1d3d4,u,y,1.016,6.118,.015)
  for(const x of [-2.32,2.21])w.cylinder(iron,u+x,top+.511,-3.66,.041,1.071,.035,5)
}
function recess(w,u,width,H,wall){
  const left=u-width/2,right=u+width/2,L=w.width
  for(const [a,b] of [[-L/2,left],[right,L/2]]){
    w.rect(wall,(a+b)/2,H/2,0,b-a,H)
    w.rect(graphite,(a+b)/2,.162,.024,b-a,.324)
  }
  w.rect(0x55585a,u,H/2,-cut-.066,width,H)
  for(const x of [left,right])w.box(0xcacbc6,x,H/2,-cut/2,.13,H,cut+.18)
  w.box(shade,u,H,-cut/2,width,.107,cut+.25)
  w.box(0x888987,u,.032,-cut/2,width,.118,cut+.16)
  if(!w.detail)return
  for(const s of [-1,1])w.box(0xffeed9,u+s*width*.294,H-.059,-.76,.352,.027,.221)
  w.box(0x979994,u,.057,.379,width+.07,.137,.794)
  w.rect(0x323d42,u,.102,.794,width-.018,.042)
}
// On Комсомольская the bays have the spacing 1, 2, 2, 1, not a strip window.
function east(w,h){
  const L=w.width,H=4.127,base=5.072
  recess(w,-1.259,7.987,H,0xb6c5d2)
  w.rect(plaster,0,(h+H)*.5,.013,L,h-H)
  w.rect(iron,0,h-.038,.051,L,.076)
  for(let j=0;j<4;j++){
    const y=base+1.43+j*(h-base)/4
    for(const f of [-.434,-.212,-.109,.109,.212,.434]){
      const x=L*f
      w.rect(graphite,x,y,.041,1.382,2.572)
      panel(w,8+(j+(x<0?2:0))%8,x,y,.068,1.273,2.453,0xa9bad2)
      if(!w.detail)continue
      w.rect(indigo,x,y+.506,.092,1.315,.073)
      w.box(0xb8bec3,x,y-1.304,.063,1.466,.079,.164)
    }
  }
  glazed(w,-9.957,-6.191,1.17,3.21,4)
  w.box(0xeceae1,-1.259,H+.02,.134,8.17,.169,.565)
  words(w,-1.259,4.633,.131,5.25,.871,'Дом Быта','#b72d29',null,true)
  if(!w.detail)return
  for(let i=-9;i<=9;i++)if(i< -5.3||i>2.8)w.rect(0xabb7c2,i,2,.079,.023,3.966)
  for(let j=.87;j<4;j+=.921)for(const [x,span] of [[-7.733,4.731],[6.48,7.071]])
    w.rect(0xabb7c2,x,j,.078,span,.023)
}
function pharmacy(w,split){
  const edge=w.width/2,width=edge-split,x=(edge+split)*.5
  w.rect(beige,x,4.54,.034,width,8.926)
  w.rect(0x746e66,x,9.275,.077,width,.285)
  w.rect(0x555653,x,.168,.042,width,.336)
  glazed(w,split+1.9,edge-2.014,5.244,7.53,5)
  glazed(w,split+2.35,edge-1.042,.403,3.52,6)
  for(let i=0;i<4;i++){
    const u=split+3.095+i*1.092
    panel(w,18+(i%2)*8,u,1.641,.126,1.063,2.31)
    w.rect(frame,u-.546,1.655,.141,.064,2.476)
  }
  w.box(0xba391f,x,3.807,.147,width,.874,.267)
  words(w,x,3.813,.307,width-.225,.697,'ЭМГУДО  АПТЕКА  ВИТА','#fff9ec','#c44224',true)
  words(w,x,4.654,.123,width-.362,.591,'улыбка радуги  косметика','#bf3740',null,true)
  const colors=[0xb42238,0xe68c32,0xc0ad35,0x74a545,0x4794b8,0x783c81]
  for(let i=0;i<6;i++)w.rect(colors[i],split+.717+i*.604,4.351,.145,.526,.072)
  if(!w.detail)return
  for(let i=1;i<9;i++)w.rect(0xbfb1a5,split+width*i/9,4.71,.045,.02,8.347)
  for(let j=1;j<=10;j++)w.rect(0xbfb1a5,x,j*.82,.046,width,.017)
  w.rect(0x706d63,split+1.092,1.22,.08,1.214,2.432)
  w.rect(0x555f64,split+1.092,1.19,.108,1.109,2.347)
  w.rect(0xf5f2e4,split+1.492,1.11,.141,.058,.264)
  w.box(0xc7c5b9,edge-1.23,6.188,.347,1.157,.88,.681)
  w.ring(0x515352,edge-1.347,6.188,.699,.326,0,12)
  for(let j=-2;j<=2;j++)w.rect(0xaaa79c,edge-1.347,6.188+j*.108,.708,.524,.029)
}

function ramp(w){
  if(!w.detail)return
  const x=lobby-2.941
  // Parallel to the window. Keep the landings and all handrails outside
  // the signed route to the threshold and well back from the kerb.
  for(const s of [-1,1]){
    const u=lobby+s*2.424
    for(const z of [.287,1.581])w.box(iron,u,.53,z,.046,.908,.044)
    for(const y of [.569,.957])w.bar(iron,[u,y,.113],[u,y,1.682],.034)
  }
  const span=9.16
  w.box(0x9e9a94,x-span/2,.024,.782,span,.138,1.522)
  for(let i=0;i<6;i++)w.box(iron,x-i*span/5,.552,1.496,.047,.94,.045)
  for(const y of [.309,.669,1.039])w.bar(iron,[x,y,1.494],[x-span,y,1.494],.029)
  const bin=lobby+2.993
  w.cylinder(graphite,bin,.452,1.372,.177,.779,.204)
  w.cylinder(iron,bin,.858,1.372,.228,.061)
  w.cylinder(0x1e2022,bin,.892,1.372,.169,.018)
  for(let j=0;j<7;j++){
    const u=5.28+j*.445
    w.bar(iron,[u,.035,1.375],[u,.815,.514],.024)
    w.bar(iron,[u,.815,.514],[u,.035,.347],.024)
  }
  for(const [y,z] of [[.031,1.375],[.819,.514]])w.bar(iron,[5.192,y,z],[8.017,y,z],.029)
  words(w,6.617,.714,.663,2.618,.298,'ВЕЛОПАРКОВКА','#faf5db','#536043')
}
function gallery(w,h){
  const half=w.width/2,H=3.553,split=8.316
  recess(w,lobby,5.706,H,plaster)
  w.rect(plaster,0,(h+H)*.5,.008,w.width,h-H)
  w.rect(iron,0,h-.049,.051,w.width,.098)
  w.box(0xceccc8,lobby,H,.076,5.942,.123,.319)
  const start=-half+.704,step=(split-.523-start)/4
  for(let i=0;i<4;i++){
    const x=start+i*step
    glazed(w,x+.467,x+step-.46,5.192,7.991,6)
    const span=i?.884:.45
    w.rect(0x424858,x,6.59,.102,span,2.867)
    if(w.detail)for(let k=-2;k<=2;k++)
      w.rect(0x666d77,x+k*span*.177,6.59,.123,.046,2.854)
  }
  w.rect(0x454954,split-.722,6.59,.102,.592,2.86)
  const end=lobby-3.211
  glazed(w,-half+.755,end,.491,3.407,13)
  glazed(w,lobby+3.209,split-.438,.491,3.407,6)
  // The lower right panes carry the food-market window display.
  words(w,5.905,1.629,.151,3.851,2.208,'Витрина кулинармаркета',undefined,deliDisplay)
  for(let j=0;j<=6;j++)w.rect(frame,3.963+j*.646,1.667,.202,.064,2.323)
  for(const x of [-11.778,-7.137])w.rect(plaster,x,1.92,.201,.341,3.308)
  w.rect(frame,-9.285,2.772,.166,13.775,.091)
  w.rect(frame,5.899,2.772,.206,3.889,.091)
  words(w,4.637,8.739,.151,5.238,.948,'Галамарт','#fffcf4',null,true)
  words(w,-3.791,4.522,.113,3.643,.815,'ПРОСТАЯ ЕДА','#303339',null,true)
  words(w,-3.804,4.017,.109,2.355,.359,'КУЛИНАРМАРКЕТ','#3d4347')
  words(w,1.724,4.375,.119,4.664,.806,'MOBIROUND.ru','#262934',null,true)
  if(w.detail)for(const u of [-13,-8.747,5.793])w.ring(iron,u,4.438,.091,.114,.072,8)
  pharmacy(w,split)
  ramp(w)
}
function shops(w,h){
  const L=w.width
  body(w,h,0)
  stock(w,0,.086,L,.238,3.326,-1)
  w.rect(0xd0cec5,0,.256,.127,L,.526)
  for(const [x,width,name,bg] of [[-27.65,7.56,'Наша аптека','#296448'],[-11.125,6.271,'Меховое ателье','#65473a'],
    [-4.3,5.563,'Айкрафт','#21586a'],[8.693,5.854,'SLAVIA','#733437'],[13.794,3.784,'Билайн','#363330'],
    [24.421,4.735,'Go! English','#3b576f'],[30.015,4.889,'M-tour','#175c74']]){
    if(!byDoor(w,x,width/2+1.93))words(w,x,3.739,.18,width,.652,name,'#fff9ec',bg)
  }
  for(let j=-15;j<=15;j++){
    const x=j*2.177
    if(!byDoor(w,x,2.349))w.rect(0xbcb8af,x,1.815,.17,.165,3.45)
  }
}
function secondary(w,h,low){
  const L=w.width,n=Math.ceil(L/4.61),span=L/n
  body(w,h,0)
  if(!low)stock(w,0,.068,L,.284,3.076,4)
  const count=Math.max(0,Math.round((h-(low||4.35))/3.495))
  for(let i=0;i<count;i++){
    const base=(low||4.35)+i*(h-(low||4.35))/count
    for(let k=0;k<n;k++){
      const x=-L/2+(k+.5)*span
      if(w.detail)glazed(w,x-span*.417,x+span*.417,base+.651,base+2.679,3)
      else panel(w,8+k%8,x,base+1.605,.06,span*.827,1.983,0xa6b8bf)
    }
  }
}

export function services(g,b,detail){
  const inside=[[6],[3],[0,3],[0,1,2],[0,1,5]]
  for(const [j,p] of b.parts.entries()){
    g.use('plain').horizontal(0x888987,p,p.h)
    for(let i=0;i<p.p.length/2;i++){
      if(inside[j].includes(i))continue
      const w=plane(g,p,i,detail),h=p.h
      w.b=b
      if(j===0&&i===2)east(w,h)
      else if(j===0&&[3,4].includes(i)){
        core(w,h,b.parts[i===4?4:1].h)
        if(i===4)shaft(w,h)
      }else if(j===4&&i===3)gallery(w,h)
      else if(j===1&&i===1)shops(w,h)
      else if(j===1&&i===0){
        w.rect(0xb6c5d2,0,h/2,0,w.width,h)
        glazed(w,-1.534,1.538,1.212,3.306,3)
        w.rect(0xddaa4c,0,h-.467,.067,w.width,.773)
      }else if(j===4||w.width<4){
        w.rect(j===4&&i===4?beige:plaster,0,h/2,0,w.width,h)
        w.rect(graphite,0,.16,.031,w.width,.32)
        w.rect(iron,0,h-.052,.035,w.width,.104)
      }else secondary(w,h,j===0&&i===7?b.parts[3].h:j===0&&i===5?b.parts[2].h:0)
    }
  }
}


// A single small swatch in the normal shop-sign atlas. It is generated
// once per batch, clipped to one cell and split by the actual window bars.
function deliDisplay(c,x,y){
  c.save()
  c.translate(x,y)
  c.beginPath()
  c.rect(0,0,256,64)
  c.clip()
  c.scale(2.16,1)
  c.fillStyle='#353435'
  c.fillRect(0,0,120,64)
  function disk(x,y,r,color){
    c.fillStyle=color
    c.beginPath()
    c.arc(x,y,r,0,2*Math.PI)
    c.fill()
  }
  for(const [x,y,r] of [[4,15,12],[32,35,13],[15,64,12],[115,37,11]]){
    const red=c.createRadialGradient(x-4,y-4,2,x,y,r)
    red.addColorStop(0,'#e4593f')
    red.addColorStop(.7,'#ad2c20')
    red.addColorStop(1,'#611f1a')
    disk(x,y,r,red)
    disk(x-4,y-6,1.2,'#ee9677')
  }
  for(const [x,y,r,inside,fruit] of [[59,23,22,'#647948','#94b976'],[90,1,18,'#b17f31','#ce9948'],[80,60,17,'#b48d37','#e8bf5e']]){
    disk(x,y,r+2,'#c4b789')
    disk(x,y,r,inside)
    for(let i=0;i<32;i++){
      const angle=Math.PI*2*i/32,cos=Math.cos(angle),sin=Math.sin(angle)
      disk(x+cos*r*.71,y+sin*r*.71,r*.192,fruit)
      disk(x+cos*r*.46,y+sin*r*.46,.762,'#453829')
    }
    disk(x,y,r*.267,'#e3cf90')
  }
  for(let i=0;i<10;i++){
    const a=2*Math.PI*i/10
    disk(107+Math.cos(a)*11,63+Math.sin(a)*11,5.18,'#e5b434')
  }
  disk(107,63,8,'#563927')
  const glare=c.createLinearGradient(0,0,4,64)
  glare.addColorStop(0,'rgba(120,156,182,.47)')
  glare.addColorStop(.68,'rgba(32,38,44,.18)')
  glare.addColorStop(1,'rgba(30,33,36,.46)')
  c.fillStyle=glare
  c.fillRect(0,0,120,64)
  c.restore()
}
