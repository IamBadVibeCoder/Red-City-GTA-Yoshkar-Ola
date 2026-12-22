import {ticket} from './hardware-desk.js'
import {mug} from './hardware-goods.js'
import {panel,cushion,printWall,linen,ink,wood,honey,gold,metal,rug,fabrics} from './decor-soft.js'

const paper=0xece9df,cream=0xe0cba8,dark=0x433732

function nightstand(f,u,c,detail){
  f.box(c,u,.251,.414,.483,.471,.56)
  f.box(c,u,.507,.397,.516,.046,.591)
  for(const s of [-1,1]){
    f.box(c,u,.267+s*.106,.719,.458,.191,.038)
    f.box(detail,u,.267+s*.106,.749,.162,.026,.037)
  }
  f.rod(detail,u,.551,.447,.177,.034,.177)
  f.rod(detail,u,.691,.447,.035,.288,.035)
  f.flare(cream,u,.884,.447,.289,.246,.289)
  f.rod(0xffe6a3,u,.766,.447,.227,.018,.227,0,0,0,false)
}
function quilt(g,f,c,v,w,top,live){
  const half=w*.53
  // The runner follows the mattress over the edge with a rolled seam.
  const path=[[.039,top,.009],[.136,top+.016,.01],[.47,top+.019,.009],[.529,top+.018,.011],
    [.598,top+.012,.015],[.672,top-.023,.024],[.697,top-.149,.045],
    [.709,top-.273,.101],[.716,top-.291,.122]]
  let last
  for(const [dz,h,spread] of path){
    const row=[]
    for(let i=0;i<24;i++){
      const u=(i/23-.5)*2
      const hem=Math.sin(i*1.41)*Math.abs(u)
      const x=u*(half+.13*spread)
      const z=v+dz+spread*.158*hem
      row.push(g.point(live,c,...f.point(x,h+.007*hem-.015*u*u-.016*spread*hem,z)))
    }
    if(last)for(let j=0;j<row.length-1;j++)g.quad(last[j],row[j],row[j+1],last[j+1])
    last=row
  }
}
export function bedroom(g,f,seed,live=false,narrow=false,classic=false,bare=false){
  const room=g.room,p=room.profile
  const matras=p.code==='matras',orm=p.code==='ormatek'
  const w=narrow?1.014:1.596,head=narrow?.976:1.169
  const cloth=[0xbba785,0x985e55,0x44615e,0x737882,0xd3c5a5,0xaead9f][seed%6]
  const color=bare?ink:orm?(seed%2?ink:paper):matras?(seed%2?paper:0xbda381):classic?(seed%2?0xf0dbb6:0x5d321e):cloth
  const trim=classic?gold:orm?0xb82228:metal
  const pad=!bare&&!narrow&&(!matras||seed%2===0)
  for(const s of [-1,1])for(const t of [.234,2.079])f.rod(color,s*w*.476,.156,t,.071,.314,.072)
  f.box(color,0,.313,1.173,w+.042,.134,2.026)
  if(bare){
    f.box(ink,0,.341,1.166,w+.054,.073,2.021)
    for(let j=0;j<15;j++){
      f.box(0xd0ac7e,0,.399,.268+.126*j,w-.046,.029,.081)
    }
    f.box(ink,0,.431,1.15,.048,.045,2.001)
    for(let i=0;i<6;i++)for(const a of [-1,1])
      f.rod(ink,(i-2.5)*.229,.633,.124,.019,.51,.018,0,a*.471)
    f.rod(ink,0,.872,.124,.061,w,.061,0,Math.PI/2)
  }else if(pad){
    cushion(g,f,0,.283,1.16,w+.073,.247,2.106,color)
    cushion(g,f,0,.655,.192,w+.079,head,.178,color)
    if(classic||matras){
      for(let j=0;j<3;j++)for(let i=0;i<6;i++){
        const x=(i-2.5)*.235+(j%2?.052:0)
        f.rod(trim,x,.76+.151*j,.291,.033,.026,.035,0,0,Math.PI*.5)
      }
    }else{
      for(let i=-3;i<=3;i++)cushion(g,f,i*.229,.869,.276,.225,.628,.086,color)
    }
  }else{
    f.box(color,0,.821,.157,w+.018,.116,.078)
    f.box(color,0,.398,.157,w+.018,.124,.064)
    for(let j=-3;j<=3;j++)f.box(color,j*w*.132,.606,.142,.077,.456,.057)
    f.box(color,0,.401,2.184,w+.043,.157,.075)
  }
  for(const s of [-1,1]){
    f.box(color,s*w*.5,.549,.154,.059,head*.68,.099)
    if(classic){
      f.box(gold,s*w*.5,.904,.156,.059,.074,.106)
      f.ball(gold,s*w*.5,1.236,.161,.102,.127,.106)
      f.rod(gold,s*.406,1.237,.176,.039,.821,.042,0,Math.PI*.5-s*.181)
    }
  }
  if(!bare){
    const h=.214
    cushion(g,f,0,.527,1.214,w-.055,h,1.921,paper)
    const n=narrow?1:2
    for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*.679
      const cov=orm?paper:matras?(i%2?0x0c7176:0xaa282a):cream
      cushion(g,f,x,.728,.615,.612,.192,.398,cov,false,.115)
      if(!matras&&!narrow)cushion(g,f,x,.719,.961,.408,.132,.319,cloth,false,.113)
    }
    const pack=matras&&seed%3===0&&!live
    if(pack)f.box(0xd8d5c9,0,.644,1.543,w*.842,.013,.261)
    else quilt(g,f,orm?0xb1202c:cloth,1.571,w,.641,live)
    f.box(0x9d958c,0,.403,2.191,w-.049,.037,.023)
    if(matras){
      for(const s of [-1,1])f.box(0x6a6e6c,s*w*.343,.553,2.173,.139,.058,.022)
    }
  }
  if(classic)for(const s of [-1,1])nightstand(f,s*1.136,color,trim)
  if(Math.abs(Math.sin(f.yaw))>.9)printWall(f,0,1.91,.068,1.167,.656,seed)
  ticket(f,0,.29,2.27,seed,true)
  const span=classic?2.849:w+.128
  f.block(0,1.149,span,2.237)
}

export function wrapped(g,f,seed){
  const rack=seed%2?0xb4a68d:0x8e9ba8
  for(let i=0;i<7;i++){
    const y=.124+.219*i
    cushion(g,f,0,y,.708,1.924,.215,1.258,i%2?paper:rack,false,.007,.004)
    f.box(0x939496,0,y+.016,1.344,1.822,.009,.009)
    f.box(0xbfc6bf,.449,y,1.344,.188,.119,.012)
    ticket(f,.449,y,1.358,i,true)
  }
  f.block(0,.723,2.06,1.447)
}

export function sofa(g,f,seed,live=false,sitter=false,chaise=false){
  const n=seed%2===0?3:2,span=n===3?2.003:1.676,width=span+.348
  const cloth=fabrics[seed%8],seat=fabrics[(seed+3)%8]
  const tint=g.room.profile.code==='kyrli22'?[0x859997,0x474950,0xb59b94,0x374854][seed%4]:
    g.room.profile.code==='big53'?[0x428c98,0xe7b326,0x638795,0x62697c][seed%4]:
    seed%3===1?0xc0ad9c:cloth
  const soft=seed%3!==1
  for(const s of [-1,1])for(const v of [.292,1.097])f.box(dark,s*width*.422,.082,v,.081,.167,.081,0,.036*s)
  cushion(g,f,0,.211,.687,width,.227,1.021,tint,live)
  cushion(g,f,0,.55,.213,width,.733,.258,tint,live,-.06)
  for(const s of [-1,1])cushion(g,f,s*(width*.5-.087),.468,.715,.185,.347,1.055,tint,live)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*span/n
    const reclined=chaise&&i===0
    const length=reclined?1.291:.814
    if(reclined){
      cushion(g,f,x,.219,1.427,span/n,.217,.527,tint,live)
      for(const s of [-1,1])f.box(dark,x+s*span/n*.344,.083,1.591,.071,.168,.075)
    }
    cushion(g,f,x,.39,.39+.5*length,span/n-.007,.19,length,tint,live)
    cushion(g,f,x,.744,.377,span/n-.01,.564,.265,tint,live,-.171)
    if(soft)for(const s of [-1,1])f.rod(0xc3bdb3,x+span/n*s*.202,.774,.513,.028,.022,.028,0,0,Math.PI*.5-.171)
  }
  const guest=(1-(n-1)*.5)*span/n
  if(sitter){
    // Leave the short visitor's bent leg a full shoe behind the aisle.
    const [x,,z]=f.point(guest,0,.964)
    f.block(guest,1.446,.548,.498)
    ;(g.room.waiting??=[]).push({x,z,phase:2.357,yaw:Math.PI-f.yaw,speed:0,
      variant:[17,12,24,1,29,30][seed%6],seated:.476,phone:seed%3===0})
  }
  for(const s of [-1,1]){
    if(sitter&&s>0&&n===2)continue
    cushion(g,f,s*(span*.5-.243),.695,.735,.456,.414,.196,seat,false,-.236,s*.196,.087)
  }
  ticket(f,.241,.209,1.21,seed,true)
  f.block(0,.681,width+.062,1.243)
  if(chaise)f.block(-(n-1)*span/(2*n),1.473,span/n+.021,.529)
}

export function settee(g,f,seed){
  const c=seed%2?wood:honey
  for(let j=0;j<7;j++){
    f.box(c,0,.458,.339+j*.074,1.535,.053,.065)
    f.box(c,0,.589+j*.083,.283-j*.017,1.582,.071,.046,0,0,-.195)
    panel(g,f,0,.594+j*.083,.31-j*.017,1.562,.063,c,true,-.195)
  }
  for(const s of [-1,1]){
    for(const v of [.282,.797])f.box(c,s*.728,.336,v,.079,.625,.067,0,0,v>.54?-.136:.214)
    f.box(c,s*.728,.651,.538,.121,.081,.635)
    f.box(c,s*.72,.809,.211,.048,.638,.059,0,0,-.197)
    f.box(c,s*.717,.405,.559,.062,.047,.616)
  }
  cushion(g,f,0,.498,.601,1.328,.078,.453,fabrics[seed%8])
  f.block(0,.531,1.623,.891)
}

export function dining(g,f,seed){
  const c=seed%2?honey:wood
  const metal=seed%3===0?ink:c
  f.box(c,0,.753,.941,1.482,.071,.811)
  for(const s of [-1,1]){
    for(const v of [.616,1.259])f.box(metal,s*.641,.367,v,.06,.731,.061,0,s*.088)
    for(const n of [-1,1]){
      const x=s*.427,v=.937+n*.647
      for(const b of [-1,1])for(const a of [-1,1])f.box(metal,x+b*.19,.211,v+a*.178,.041,.434,.041,0,-s*.079,a*.078)
      cushion(g,f,x,.456,v,.448,.091,.456,fabrics[seed%8])
      cushion(g,f,x,.697,v+n*.206,.441,.442,.077,fabrics[seed%8],false,.122*n)
    }
    mug(f,s*.329,.793,1.073,seed)
  }
  f.flare(linen,0,.908,.957,.181,.227,.181)
  for(let j=-2;j<=2;j++){
    f.rod(0x4f6348,j*.022,1.094,.95,.011,.227,.011,0,-j*.147)
    f.ball(j%2?0xa35054:cream,j*.043,1.19,.95,.088,.097,.097)
  }
  rug(f,0,.928,2,2.074,seed)
  f.block(0,.954,1.591,1.91)
}

export function showcase(g,f,seed,live=false,classic=false){
  const body=classic?0x694021:seed%2?0xcfb694:0x434847
  const facing=classic?honey:seed%3?body:0xc2b7a4
  const trim=classic?gold:metal
  const cap=classic?2.186:2.011
  for(const s of [-1,1]){
    const x=s*1.172
    f.box(body,x,cap*.499,.291,.698,cap-.045,.493)
    for(let i=0;i<3;i++){
      f.box(facing,x,.206+i*.229,.559,.664,.215,.034)
      f.box(trim,x,.21+i*.229,.592,.189,.026,.024)
      panel(g,f,x,.207+i*.229,.578,.624,.185,facing,live)
    }
    f.box(0x373f41,x,1.396,.541,.592,1.134,.028)
    for(let i=0;i<3;i++){
      const y=.861+i*.376
      f.box(body,x,y,.562,.598,.034,.217)
      f.rod(i%2?cream:metal,x,y+.122,.613,.246,.058,.248,0,0,Math.PI/2)
      f.rod(0xb99d73,x,y+.122,.657,.155,.029,.154,0,0,Math.PI/2)
    }
    if(classic){
      f.box(honey,x,cap+.037,.329,.741,.099,.621)
      f.box(trim,x,cap+.081,.337,.757,.029,.642)
      for(const a of [-1,1])f.rod(honey,x+.311*a,1.362,.641,.062,1.231,.061)
    }
  }
  f.box(body,0,.306,.362,1.657,.482,.562)
  for(const s of [-1,1]){
    f.box(facing,.411*s,.313,.648,.804,.421,.03)
    panel(g,f,.411*s,.313,.665,.786,.394,facing,live)
    f.box(trim,.415*s,.389,.681,.227,.025,.033)
  }
  f.box(body,0,.563,.356,1.701,.057,.669)
  f.box(ink,0,.609,.362,.583,.047,.254)
  f.box(ink,0,1.092,.328,1.42,.825,.074)
  f.box(0x343b41,0,1.096,.372,1.356,.774,.021)
  f.lamp(0xbfc6d7,.623,.724,.385,.011,.006,.003)
  f.box(body,0,1.761,.271,1.707,.064,.369)
  for(let j=0;j<8;j++){
    const u=j*.082-.696
    f.box(fabrics[(j+seed)%8],u,1.947,.261,.079,.311,.273)
    f.box(paper,u,1.936,.401,.054,.04,.019)
  }
  ticket(f,-.53,.252,.689,seed,true)
  f.block(0,.358,3.126,.761)
}
