import {plane} from './retail-base.js'
import {caption,steps,doors,glint} from './venue-parts.js'
import {entryWalk} from './entry-walk45.js'

const ivory=0xe3dbc6,white=0xf5f2e7,rim=0xd6d0bf,rock=0x817d76,foot=0x777672,
  iron=0x494848,glass=0x497caa,ink=0x23447b,blue=0x2769aa,sky=0x4089c2,
  trim=0xb3b4b1,copper=0x9b483b,cement=0xc9c0ae,black=0x332a28

function row(w,x,y,d,width,h,count,color,split=.61){
  const pitch=width/count
  w.rect(iron,x,y,d,width,h)
  if(!w.detail)return
  for(let i=0;i<count;i++){
    const u=x+pitch*(i+.5-count*.5)
    glint(w,u,y,d+.016,pitch-.039,h-.044,color)
    w.rect(white,u-pitch*.5,y,d+.035,.062,h+.021)
    if(split)w.rect(white,u,y+h*(split-.5),d+.035,pitch,.058)
  }
  w.rect(white,x+width*.5,y,d+.036,.055,h+.01)
  for(const s of [-1,1])w.rect(white,x,y+s*h*.5,d+.036,width,.063)
}

// The blue drum rises above both curved shopping wings. Its lower two
// storeys carry two separate signs facing the two approaches.
function emblem(w,x,y,d,width,crimson){
  const r=width*.497
  w.ring(white,x,y,d,r,0,26)
  w.ring(iron,x,y,d+.008,r,r*.94,26)
  w.ring(crimson?0xbe3c38:ink,x,y,d+.012,r*.94,r*.642,26)
  w.ring(ink,x,y,d+.016,r*.66,0,22)
  caption(w,x,y+width*.052,d+.028,width*.545,width*.398,'21','#21375a','#4fa7de')
  caption(w,x,y-width*.232,d+.039,width*.511,width*.182,'ВЕК','#21375a','#6eb5de')
}
function drum(w){
  const l=w.width,a=w.id,h=w.b.h
  const projected=a===19||a===21?.626:.428
  const z=projected+.009
  w.rect(ink,0,9.748,0,l+.012,17.509)
  row(w,0,2.553,.018,l,3.124,2,0x325171,.51)
  for(let i=0;i<3;i++)row(w,0,8.209+3.173*i,.019,l,3.182,2,sky,.49)
  w.box(ivory,0,5.384,projected*.5,l+.354,2.473,projected+.209)
  row(w,0,5.483,z+.129,l+.292,1.81,3,0x899aa7,0)
  for(const top of [4.23,6.531])w.box(white,0,top,projected*.5,l+.476,.173,projected+.32)
  if(a===19||a===21){
    w.rect(ink,0,5.167,z+.229,l+.301,1.045)
    emblem(w,0,5.351,z+.253,2.593,true)
  }
  w.rect(ivory,0,17.638,.028,l+.065,3.118)
  w.box(ivory,0,h+.66,-.394,l+.117,1.632,1.029)
  w.box(white,0,h+1.483,-.334,l+.192,.151,1.218)
  w.rect(ink,0,h+.162,.139,l+.129,.536)
  if(a===20)emblem(w,0,h+.121,.19,2.768,false)
}
function cooler(w,x,y){
  if(!w.detail)return
  w.box(0xc9beb4,x,y,.197,.844,.531,.476)
  w.ring(rock,x-.097,y,.439,.229,0,12)
  for(let i=-1;i<=1;i++)w.rect(cement,x-.097,y+.119*i,.447,.42,.032)
  w.rect(white,x+.237,y,.447,.104,.38)
}
function entrance(w,d){
  const {key,u}=d.century61,x=u-w.width*.5
  if(key==='alibi'){
    doors(w,x,0,.098,1.951,2.248,iron,0x56514e)
    w.box(black,x,2.446,.235,2.623,.36,.526)
    caption(w,x,2.446,.526,2.385,.329,'BAR ALIBI','#281f1c','#edc386')
    w.ring(black,x-2.329,1.918,.062,.859,0,21)
    w.ring(rim,x-2.329,1.918,.065,.767,.72,21)
    caption(w,x-2.329,1.918,.081,1.429,.378,'ALIBI','#281f1c','#f4e3ba')
    return
  }
  const shop=key==='west',y=d.stairs.height
  steps(w,x,d.stairs,true,shop?0xb5b0a7:copper)
  if(shop){
    doors(w,x,y,.036,1.715,2.227,white,0xbbc5c6)
    caption(w,x,3.413,.115,2.976,.535,'ОНЛАЙН ТРЕЙД.РУ','#19478a','#fffefd')
    return
  }
  doors(w,x,y,.047,3.86,2.668,white,0x96a6a6,4)
  row(w,x,3.939,.043,3.876,.427,4,0x909a96,0)
  for(const a of [-1,1]){
    w.box(ivory,x+a*2.444,2.139,.747,.353,4.313,.448)
    w.box(foot,x+a*2.444,.457,.747,.384,.936,.472)
  }
  w.box(ivory,x,4.287,.61,5.22,.216,1.372)
}
const names={
  13:['ХРУСТАЛИК','#264e4e'],14:['ДИПЛОМАТ','#844139'],15:['ЯБЛОКО','#373330'],
  16:['ВИТАЛИЙ КЛАССИК','#465943'],17:['ИМПЕРИЯ СУМОК','#4b473a'],
  23:['ЛЕНАРА','#98302d'],24:['MILAVITSA','#98302d'],25:['MOSKA','#4a453f'],
  26:['ГЕРКУЛЕС','#325b59'],27:['ПАТРИОТ','#426947']
}
function facade(w,d){
  const i=w.id,l=w.width,h=w.b.h,count=Math.max(2,Math.round(l/1.056))
  w.rect(ivory,0,h/2,.006,l+.018,h)
  w.rect(foot,0,.491,.014,l+.019,.989)
  if(!d){
    const n=Math.max(1,Math.round(l/3.577))
    const step=l/n
    for(let j=0;j<n;j++){
      const u=step*(j+.5-n*.5)
      row(w,u,2.536,.047,step-.641,2.41,3,0x918d85,.723)
      w.box(ivory,u+step*.5,2.067,.328,.298,4.12,.747)
      w.box(rock,u+step*.5,.445,.329,.311,.899,.768)
    }
  }else entrance(w,d)
  // Two differently curved ribbons, with a reveal over the second floor.
  const projected=i===13||i===27?.24:.432
  w.box(ivory,0,4.804,.29,l+.124,1.122,.824)
  w.box(white,0,4.238,.377,l+.156,.124,1.081)
  const [name,fg]=names[i]
  caption(w,0,4.849,.714,Math.min(l-.367,name.length*.344),.527,name,'#e3dbc6',fg)
  row(w,0,6.182,.041,l,1.522,count,0x939b9c,0)
  w.box(ivory,0,7.652,projected*.5,l+.169,1.522,projected)
  w.box(white,0,6.947,projected*.5,l+.232,.102,projected+.105)
  for(let j=0;j<3;j++){
    const y=9.117+j*3.403
    row(w,0,y,projected,l+.059,1.658,count,0x95a3af,0)
    if(w.detail)w.box(white,0,y-.892,projected*.499,l+.152,.128,projected+.127)
    if(j<2){
      w.box(ivory,0,y+1.712,projected*.5,l+.115,1.754,projected)
      if((j?i%3:i%2)===0)cooler(w,-l*.145,y+1.492)
    }
  }
  w.box(ivory,0,17.936,projected*.5,l+.167,2.455,projected)
  w.box(ink,0,18.424,projected*.5,l+.179,.621,projected+.051)
  w.box(white,0,h-.049,projected*.5,l+.206,.136,projected+.147)
}
function rear(w,d){
  const i=w.id,l=w.width,h=w.b.h
  const round=i<5||i===28
  const n=Math.max(1,Math.round(l/3.812)),pitch=l/n
  w.rect(i===12?ivory:0xd9d3c6,0,h/2,0,l+.008,h)
  if(i!==12)w.rect(foot,0,.504,.011,l+.016,1.016)
  if(round){
    for(let a=0;a<5;a++)row(w,0,2.621+3.489*a,.038,l-.299,3.174,2,0x7d8f9a,.663)
  }else for(let a=d?1:0;a<5;a++){
    for(let j=0;j<n;j++){
      if(i===8&&j%6===5)continue
      const x=pitch*(j+.5-n/2)
      row(w,x,2.419+3.489*a,.036,Math.min(pitch-.429,2.218),1.686,2,0x898e94,.701)
      if(i===8&&!((j+a)%7))cooler(w,x,1.129+3.489*a)
    }
  }
  if(d)entrance(w,d)
  w.box(white,0,h-.123,.046,l+.082,.167,.296)
}
export function centuryExterior61(g,b,detail){
  g.use('plain').horizontal(0x9c9b94,b,b.h)
  for(let i=0;i<b.p.length/2;i++){
    const w=plane(g,b,i,detail)
    const d=b.doors.find(v=>v.century61?.i===i)
    if(i>=18&&i<=22)drum(w)
    else if(i>=13&&i<=27)facade(w,d)
    else rear(w,d)
  }
  if(detail)for(const d of b.doors)entryWalk(g,d,b,false)
}
