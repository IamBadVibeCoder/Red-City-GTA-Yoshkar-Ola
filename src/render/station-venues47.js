import {entryFrame,panes} from './arrival-parts.js'
import {caption,doors,steps,glint} from './venue-parts.js'
import {plane} from './retail-base.js'

const bronze=0x9a5d2f,sand=0xe6c79c,iron=0x424348,cream=0xefe9dc,grey=0x8b8680

function screen(w,u,y,width,h,d=.116){
  if(w.detail)glint(w,u,y,d,width,h,0xa7b0b4)
  else w.rect(0x697176,u,y,d,width,h)
  const n=Math.max(2,Math.round(width/1.53)),m=Math.max(1,Math.round(h/1.42))
  for(let i=0;i<=n;i++)w.rect(iron,u+(i/n-.5)*width,y,d+.02,.078,h)
  for(let i=0;i<=m;i++)w.rect(iron,u,y+(i/m-.5)*h,d+.021,width,.061)
}

function freshWall(w,i){
  const W=w.width,H=w.b.h
  const corner=i<=6||i>=30||i>=9&&i<=16
  const front=i<=18||i>=30
  w.rect(front?sand:cream,0,H/2,0,W,H)
  w.rect(0x805038,0,.341,.015,W,.719)
  w.box(0x784c33,0,H-.22,.047,W+.021,.211,.155)
  if(!front){
    if(w.detail&&W>5)for(let k=-1;k<=1;k++)panes(w,k*W*.294,6.465,.081,1.224,1.627,grey)
    return
  }
  if(corner){
    w.rect(0xc29d6e,0,H+.493,0,W,1.183)
    w.box(0x805638,0,H+1.062,.083,W+.094,.201,.233)
    if(i===2){
      screen(w,-5.64,6.913,18.05,5.631)
      screen(w,12.449,5.196,4.463,8.982)
      screen(w,-5.64,2.246,18.05,3.716)
      caption(w,-3.2,11.771,.141,9.936,.548,'ТЕРРИТОРИЯ ОТДЫХА','#3e342b','#efce85')
      caption(w,5.83,11.895,.167,7.939,1.179,'МЮЛЛЕР ХОЛЛ','#493931','#f9dca0')
      caption(w,5.72,7.206,.216,5.484,2.295,'Müller Hall','#493931','#f9dca0')
    }else if(i===12){
      for(const k of [-1,1])screen(w,k*5.734,4.318,3.573,7.364)
      screen(w,0,9.051,15.137,1.126)
      caption(w,0,10.448,.167,11.684,.769,'Всегда свежие решения!','#e3c28e','#295924')
      caption(w,0,12.643,.171,8.871,2.105,"O'fresh",'#e6e1d1','#49772b')
      for(let j=-2;j<=2;j++)w.box(iron,j*1.745,11.73,0,.085,1.635,.112)
    }else w.rect(0x798684,0,5.282,.082,W,8.406)
  }else if(i===7||i===17){
    for(let j=-1;j<=1;j++){
      const u=j*W/3
      screen(w,u,6.128,W/3-.54,3.325)
      screen(w,u,2.135,W/3-.54,2.854)
    }
    const sign=(u,y,width,h,t,ink)=>caption(w,u,y,.198,width,h,t,'#e1c697',ink)
    if(i===7){
      sign(-4.81,8.924,6.229,.964,'Галамарт','#a1391e')
      sign(3.21,8.924,5.133,1.042,'БРИСТОЛЬ','#9c231e')
      sign(.1,10.789,11.376,.994,'товары для дома','#64584e')
    }else{
      sign(3.228,8.992,8.145,1.594,'smart','#2c477f')
      sign(-.89,10.651,10.887,1.11,'супермаркет','#6a6056')
      sign(.837,4.101,12.32,.877,'СтройМаркет12','#574433')
    }
  }
  if(w.detail){
    const n=Math.ceil(W/1.18)
    for(let j=0;j<n;j++)w.box(iron,W*((j+.5)/n-.5),11.421,-.024,.032,.583,.033)
    w.box(iron,0,11.736,-.024,W+.01,.062,.047)
  }
}

function freshDoor(w,d){
  if(d.id===2028||d.id===2029){
    doors(w,0,.041,.197,2.429,2.588,iron)
    caption(w,0,3.643,.235,4.411,.623,d.id===2029?'Fix Price':'Здравсити',d.id===2029?'#24638a':'#589247')
    return
  }
  const tone=d.id===2027?0x664322:bronze
  const top=d.id===2027?9.73:7.219
  doors(w,0,.074,.213,3.987,3.245,iron)
  w.box(tone,0,top,.133,7.91,.677,.459)
  for(const sign of [-1,1]){
    w.box(tone,sign*3.57,top*.5,.124,.826,top,.512)
    w.box(tone,sign*2.881,2.033,4.271,.485,4.145,.498)
    w.box(0x633f2c,sign*2.881,1.579,4.271,.508,.09,.516)
  }
  w.box(iron,0,4.063,2.358,6.659,.193,4.437)
  w.box(tone,0,4.235,4.556,6.652,.473,.226)
  for(const sign of [-1,1]){
    w.bar(tone,[sign*3.3,4.24,4.482],[0,5.129,4.482],.148,6)
    w.bar(tone,[sign*3.3,4.21,.163],[sign*3.3,4.24,4.482],.123,4)
  }
  if(w.detail)for(let i=-6;i<=6;i++)w.box(0x725244,i*.445,3.955,2.357,.069,.073,4.424)
}

function yanalova(w,b,i){
  const h=b.h,width=w.width,police=b.id===3132,freight=b.id===600
  const side=b.id===19427?2:1
  w.rect(police?0xeacb8b:cream,0,h*.5,0,width,h)
  w.rect(police?0x646057:freight?0x874631:0x996453,0,police?1.614:.38,.019,width,police?3.23:.769)
  w.box(cream,0,h-.031,.043,width+.268,.184,.314)
  w.box(0x777674,0,h+.053,.04,width+.32,.1,.335)
  if(!freight&&!police){
    w.rect(0xa67264,0,3.187,.023,width,.324)
    w.rect(0x9b6b58,0,2.066,.023,width,.29)
    if(w.detail)for(let j=1;j<width/.731;j++)w.rect(0x978e87,j*.731-width/2,1.832,.047,.014,3.637)
  }
  const n=Math.floor(width/(freight?3.684:3.099))
  for(let j=0;j<n;j++){
    const u=((j+.5)/n-.5)*width
    if(i===side&&(freight?Math.abs(u)<4.2:Math.abs(u+(police? .517:.611))<2.1))continue
    for(let k=0;k<b.levels;k++){
      const y=1.84+k*3.261
      panes(w,u,y,.053,freight?1.582:1.946,1.624,cream,0xb4bdc4)
      if(police&&!k&&w.detail)for(let l=-4;l<=4;l++)w.rect(0x686865,u+l*.209,y,.157,.021,1.601)
    }
  }
}

export function stationNeighbour(g,b,detail){
  const mall=b.id===28932
  g.use('plain').horizontal(0x716b61,b,b.h)
  for(let i=0;i<b.p.length/2;i++){
    const w=plane(g,b,i,detail,'venue')
    if(mall)freshWall(w,i)
    else yanalova(w,b,i)
  }
  for(const d of b.doors){
    const w=entryFrame(g,d,detail)
    if(mall){freshDoor(w,d);continue}
    const h=d.stairs?.height??.031
    if(d.stairs){
      steps(w,0,d.stairs,false,grey)
      w.box(0xe4aa8f,0,3.469,.053,6.986,6.883,.108)
      panes(w,0,5.163,.126,3.965,1.861)
      const roof=w.point(0,8.872,.129)
      w.batch.quad(0xe4aa8f,w.point(-3.49,6.73,.129),w.point(3.49,6.73,.129),roof,roof)
      for(const k of [-1,1])w.bar(iron,[3.57*k,6.84,.169],[0,8.935,.169],.101,6)
      w.ring(cream,0,7.548,.186,.513,0,12)
      w.ring(iron,0,7.548,.198,.407,0,12)
    }
    doors(w,0,h,.193,2.119,2.196,iron)
    caption(w,0,h+2.599,.331,3.914,.451,b.id===3132?'ПРОКУРАТУРА':b.id===600?'ГРУЗОВОЙ ТЕРМИНАЛ':'ЦЕНТР ПЕРЕВОЗОК','#465971')
  }
}
