import {ticket,plaque} from './hardware-desk.js'
import {metal,ink,linen,wood,honey,gold,fabrics,panel,cushion,rug} from './decor-soft.js'
import {mug,pot} from './hardware-goods.js'

const half=Math.PI/2,white=0xe6e1d8
const shades=[0xa2443e,0xb49644,0xd3cd7d,0x809875,0x416f72,0x363f5a,0x886577,0xc99375]

export function fabricWall(g,f,seed,active=false){
  const prefix=g.room.profile.mode==='sewing'?'ПОДКЛАДКА':'ТКАНИ'
  f.box(0x484249,0,1.108,.066,2.079,2.189,.137)
  for(const s of [-1,1])f.box(honey,s*1.013,1.093,.261,.069,2.186,.541)
  for(let j=0;j<3;j++){
    const y=.153+.655*j
    f.box(white,0,y,.252,2.027,.058,.512)
    for(let i=0;i<8;i++){
      const u=(i-3.5)*.242
      const color=shades[(i+seed+j)%8]
      const dy=.601-(i*7%5)*.039
      f.rod(color,u,y+.031+.5*dy,.302,.232,dy,.234)
      f.rod(0x8a6c4a,u,y+.038+dy,.302,.057,.032,.057)
      if((j+seed)%2)f.rod(white,u,y+.148,.302,.239,.062,.24)
      if(!(i%3))ticket(f,u,y,.517,seed+j)
    }
  }
  plaque(f,0,2.234,.252,2.107,.194,prefix,g.room.profile.accent)
  if(active){
    for(let i=0;i<2;i++){
      const u=i*.414-.57
      f.rod(metal,u,1.542,.51,.035,.416,.036,0,half)
      panel(g,f,u,1.272,.542,.39,.576,white,true,-.077)
      f.box(white,u,1.005,.576,.351,.011,.007)
    }
  }
  f.block(0,.271,2.102,.589)
}

export function fittings(g,f,seed,active){
  const fabric=g.room.tenant.type==='haberdashery'
  f.box(0x3e4543,0,1.162,.097,1.869,2.307,.166)
  f.box(0xcfc8ba,0,1.079,.176,1.817,1.989,.043)
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    const u=(i-2.5)*.287,y=.323+j*.304
    const c=[metal,ink,gold,honey][(seed+i+j)%4]
    f.box(white,u,y,.221,.261,.278,.032)
    if(fabric){
      for(let b=0;b<3;b++){
        const x=u+(b-1)*.067
        f.box(shades[(seed+b+j)%8],x,y,.246,.058,.231,.011)
        f.box(metal,x,y,.254,.008,.207,.007)
        f.box(metal,x,y+.089,.261,.019,.036,.012)
      }
    }else{
      f.rod(c,u,y,.268,.024,.191,.026,0,half)
      for(const s of [-1,1])f.box(c,u+.079*s,y,.252,.023,.042,.049)
    }
  }
  f.box(ink,0,.251,.295,1.881,.485,.585)
  f.box(wood,0,.501,.319,1.918,.041,.637)
  if(active)panel(g,f,0,.274,.591,1.715,.37,white,true)
  plaque(f,0,2.217,.232,1.861,.237,fabric?'МОЛНИИ':'ФУРНИТУРА',g.room.profile.accent)
  f.block(0,.319,1.91,.677)
}

function pleats(g,f,u,span,top,base,depth,c,tied,active=false,n=56){
  let last
  for(let j=0;j<10;j++){
    const t=j/9,fall=Math.sin(t*Math.PI*.819),fold=Math.max(0,Math.sin(t*Math.PI*.85-.04))
    const row=[]
    for(let i=0;i<=n;i++){
      const s=i/n
      const x=u+(s-.5)*span
      const k=i*Math.PI*.336
      const x1=tied?x+Math.pow(fold,2.7)*(Math.sign(u)*span*.37-(x-u)*.74):x
      const y=top+(base-top)*t+fall*.035*Math.sin((x-u)*5.11)+Math.cos(k)*.017*t*t
      const v=depth+.069*Math.sin(k+.46*fall)+.011*Math.cos(k*2.347)-.026*Math.cos(t*9.3)+.043*t
      row.push(g.point(active,c,...f.point(x1,y,v)))
    }
    if(last)for(let i=0;i<n;i++)g.quad(last[i],row[i],row[i+1],last[i+1])
    last=row
  }
}
export function drapes(g,f,seed,active=false,short=false){
  const color=fabrics[seed%8],c=seed%2===0?honey:metal
  const tied=active||seed%3===0
  const top=short?2.301:2.688
  f.box(0xe4e2d9,0,1.495,.044,2.141,2.268,.079)
  f.box(0xa6b8bf,0,1.474,.084,2.017,2.139,.038)
  f.box(0x8e9b9e,0,.729,.102,2.06,.228,.027)
  for(let j=0;j<13;j++){
    const u=(j-6)*.151
    f.box(j%3===0?0xc1b79f:0x9ca6a6,u,.768,.119,.067,.506,.033)
  }
  pleats(g,f,0,1.959,top-.041,short?.81:.149,.194,seed%2?linen:0xcec4af,false,false,38)
  f.rod(c,0,top+.037,.42,.045,2.313,.047,0,half)
  for(const side of [-1,1]){
    f.ball(c,side*1.169,top+.037,.42,.103,.109,.106)
    const u=side*.784
    const span=.721
    pleats(g,f,u,span,top,.09,.38,color,tied,active,23)
    if(tied)f.box(gold,side*1.034,1.232,.451,.359,.079,.13,0,side*.08)
    for(let i=0;i<8;i++)f.box(c,u+(i-3.5)*.099,top+.011,.415,.029,.081,.072)
  }
  f.block(0,.247,2.321,.552)
}

export function textiles(g,f,seed,live){
  const base=0x9d8b72
  f.box(0x555452,0,1.172,.108,1.911,2.269,.207)
  for(let n=0;n<3;n++){
    const y=.181+.693*n
    f.box(base,0,y,.337,1.962,.083,.692)
    for(let i=0;i<3;i++){
      const x=(i-1)*.618
      for(let j=0;j<3;j++){
        const h=y+.137+j*.186
        const c=j===1?linen:shades[(i+n+seed)%8]
        const touch=live&&n===1&&j!==1
        cushion(g,f,x,h,.386,.587,.182,.593,c,touch)
        f.box(white,x,h,.681,.083,.101,.01)
      }
      ticket(f,x,y,.692,seed+n)
    }
  }
  for(const s of [-1,1])f.box(metal,s*.957,1.162,.31,.043,2.298,.632)
  plaque(f,0,2.329,.497,1.953,.207,'ПЛЕДЫ',g.room.profile.accent)
  f.block(0,.339,1.994,.734)
}

export function carpet(g,f,seed,live){
  rug(f,0,.074,1.769,2.394,seed,1.484,true)
  f.rod(wood,0,2.751,.071,.068,1.951,.069,0,half)
  for(let i=0;i<5;i++){
    const u=(i-2)*.344,h=.711+(i%3)*.131
    const c=shades[(seed+i)%8]
    f.rod(c,u,h*.5,.434,.312,h,.304)
    f.rod(dark,u,h,.434,.073,.018,.074)
    f.rod(white,u,h*.48,.434,.317,.057,.31)
  }
  if(live){
    panel(g,f,0,1.671,.093,.953,1.273,white,true)
    for(const s of [-1,1])for(let i=0;i<3;i++)f.box(0xe5bd8c,0,1.677,.106+i*.003,.972,.018,.014,0,s*(.317+i*.08))
  }
  f.block(0,.339,1.96,.666)
}
const dark=0x483633

export function sewDesk(g,f,seed,live){
  const c=seed%2?0xa63751:0x3e837d
  f.box(white,0,.814,.461,1.839,.079,.891)
  for(const s of [-1,1])f.box(metal,.809*s,.38,.451,.064,.781,.793)
  f.box(ink,0,.725,.464,1.684,.099,.31)
  f.box(white,0,.895,.495,.662,.084,.359)
  f.box(white,.236,1.081,.522,.142,.394,.337)
  f.box(white,0,1.259,.491,.592,.161,.276)
  f.box(c,.008,1.247,.633,.484,.063,.024)
  f.rod(metal,.352,1.258,.487,.113,.103,.116,0,half)
  f.rod(white,.127,1.396,.413,.017,.127,.019)
  f.rod(c,.126,1.411,.414,.062,.081,.061)
  f.rod(metal,-.212,1.058,.497,.021,.252,.024)
  f.box(metal,-.194,.953,.499,.073,.018,.123)
  const swatch=shades[seed%8]
  panel(g,f,-.232,.949,.761,.401,.537,swatch,live,half)
  panel(g,f,-.232,.826,1.028,.401,.252,swatch,live)
  for(let j=0;j<5;j++){
    const u=.469+.081*j
    f.rod(white,u,.866,.518,.077,.024,.074)
    f.rod(shades[(j+seed)%8],u,.946,.518,.064,.142,.064)
    f.rod(white,u,1.022,.518,.073,.023,.072)
  }
  ticket(f,.424,.821,.913,seed,true)
  f.block(0,.458,1.884,.951)
}
export function household(g,f,seed,live){
  f.box(metal,0,1.132,.069,1.927,2.219,.126)
  for(let j=0;j<5;j++){
    const y=.189+.426*j
    f.box(white,0,y,.349,1.955,.062,.639)
    for(let i=-2;i<=2;i++){
      const x=i*.346
      if(g.room.tenant?.druzhby68==='multi'){
        const tint=[0xe9b817,0x378951,0xf5ebda,0xc2232b][(seed+i+6+j)%4]
        f.rod(tint,x,y+.061,.443,.197,.056,.197)
        f.flare(tint,x,y+.172,.443,.163,.178,.163)
        f.flare(tint,x,y+.29,.443,.074,.067,.074)
        f.rod(0xeeeae4,x+.116,y+.076,.576,.068,.082,.068)
      }else if(j%2)mug(f,x,y+.033,.499,(i+2+seed)%6)
      else pot(f,x,y+.033,.448,(i+2+seed+j)%6)
    }
    ticket(f,.641,y,.677,seed+j)
  }
  panel(g,f,0,.564,.682,1.937,.078,honey,live)
  f.block(0,.335,1.985,.707)
}
