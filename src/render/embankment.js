import {waterJets,archangelJets} from './fountains.js'
import {coupleBasin,gabriel} from '../geo/basin.js'
import {Wall,ivory,red,green,gold,metal,turn,tube,oval,lathe} from './masonry.js'
export {square} from './patriarch-paving.js'
export {bridges} from './river-bridges.js'
const darkBrick=0x6a3d32
const bronze=0x594b39, patina=0x455448, copper=0xac844e, accent=0x96724b, black=0x302a29
function monument(f,x,y,female=false,staff=false){
  const high=staff?1.38:female?.94:1
  const p=(u,v,d)=>f.point(x+u,y+v*high,d)
  const stroke=(c,a,b,r,t=r,n=6)=>tube(f.batch,c,p(...a),p(...b),r,t,n)
  const orb=(c,u,v,d,w,h,s,n=8)=>oval(f,c,x+u,y+v*high,d,w,h*high,s,n)
  const profile=(c,data)=>lathe(f,c,x,y,0,data.map(([v,...a])=>[v*high,...a]),14)
  const robe=staff?0x343b37:female?0x544736:0x493932
  // Long outer mantle with radial, tapered folds around the hem.
  profile(robe,[[0,.44,.28],[.1,.46,.295],[.92,.337,.22],[1.27,.28,.206],[1.56,.375,.235],[1.69,.303,.21],[1.74,.116,.15]])
  for(let i=0;i<13;i++){
    const a=turn*i/13,u=Math.cos(a),v=Math.sin(a)
    stroke(i%2?bronze:patina,[.446*u,.05,.273*v],[.28*u,1.34,.182*v],.045,.012,4)
  }
  profile(0x41392d,[[1.7,.117],[1.88,.112]])
  orb(0x837259,0,1.926,.053,.166,.207,.168,10)
  orb(bronze,0,1.956,-.018,.194,.236,.154)
  orb(accent,0,1.903,.211,.041,.068,.035)
  for(const s of [-1,1]){
    stroke(black,[.041*s,1.96,.207],[.116*s,1.984,.168],.014,.016,4)
    stroke(0x544534,[.048*s,1.931,.207],[.099*s,1.938,.187],.012,.013,4)
    stroke(copper,[0,1.694,.176],[.279*s,1.58,.185],.026)
    stroke(bronze,[.26*s,1.62,.15],[.42*s,.1,.152],.037,.064)
  }
  if(!female){
    orb(staff?0x696759:0x625343,0,1.8,.164,.143,staff?.241:.126,.085)
    for(const s of [-1,1])stroke(0x392f2a,[.023*s,1.847,.227],[.127*s,1.798,.175],.026,.018)
  }
  if(female){
    orb(patina,0,2.073,-.03,.22,.172,.208)
    stroke(0x4e5243,[-.14,2.12,-.06],[-.26,1.55,-.15],.085,.134)
    stroke(0x4e5243,[.14,2.12,-.06],[.31,1.55,-.15],.085,.146)
    stroke(accent,[-.12,2.071,.149],[0,2.13,.14],.032)
    stroke(accent,[.12,2.071,.149],[0,2.13,.14],.032)
    stroke(copper,[-.37,1.64,.166],[.29,1.19,.141],.042,.05)
  }else if(!staff){
    profile(bronze,[[2.016,.205],[2.1,.238],[2.228,.141],[2.29,.033],[2.35,.043],[2.38,0]])
    profile(copper,[[2.04,.24],[2.09,.24]])
    stroke(black,[.08,1.71,.222],[-.3,1.12,.138],.04,.054)
  }else{
    profile(0x333a34,[[2.01,.229],[2.176,.214],[2.26,.06],[2.31,.016]])
    stroke(accent,[0,2.22,0],[0,2.45,0],.024)
    stroke(accent,[-.062,2.371,0],[.062,2.371,0],.023)
    for(const s of [-1,1])stroke(0x383a34,[s*.18,2.017,-.032],[s*.22,1.651,-.204],.091,.119)
    stroke(accent,[0,1.703,.172],[0,1.404,.26],.016)
    stroke(accent,[0,1.45,.255],[0,1.242,.288],.021)
    stroke(accent,[-.082,1.382,.281],[.082,1.382,.281],.022)
    stroke(0x827154,[.559,.02,.43],[.558,1.517,.43],.021)
    stroke(copper,[.441,1.52,.434],[.633,1.522,.434],.033)
  }
  for(const s of [-1,1]){
    const inner=female?s<0:s>0
    const elbow=staff&&s<0?[-.635,1.28,.101]:[.415*s,1.21,.113]
    const hand=staff?(s<0?[-.93,1.58,.411]:[.552,1.441,.425]):inner?[.473*s,1.01,.321]:[.311*s,1.028,.304]
    stroke(robe,[.271*s,1.593,0],elbow,.141,.143)
    stroke(bronze,elbow,hand,.174,.084)
    orb(0x50493b,...elbow,.158,.158,.158)
    orb(accent,...hand,.081,.087,.086)
    if(staff&&s<0){
      const [u,v,d]=hand
      for(let j=0;j<4;j++)stroke(accent,[u+j*.025,v,d],[u+(j-2)*.049,v+.134-j*.011,d+.062],.017,.014)
    }
  }
}

function fountainSpray(group,f){
  const emitters=[]
  for(let i=0;i<4;i++){
    const a=Math.PI*(.25+.5*i)
    const [x,y,z]=f.point(Math.cos(a)*1.77,.479,3.21+Math.sin(a)*1.77)
    emitters.push([x,z,y,1.012])
  }
  return waterJets(group,emitters,80)
}
// The fountain is on axis with the theatre entrance. The figures stand on
// shore, with a separate bronze boat and four jets in the granite basin.
export function lovers(b,world,group){
  const {angle,offset,r}=coupleBasin
  const f=new Wall(b,1116.8,-280,angle)
  const base=0x815345
  f.cylinder(base,0,.01,offset,2.61,.39,2.61,32)
  f.cylinder(0x724438,0,.35,offset,r,.12,r,32)
  f.cylinder(0x457786,0,.465,offset,2.39,.015,2.39,32)
  f.box(0x845447,0,.31,0,2.77,.63,2.01)
  f.box(0x5c4942,0,.69,0,2.81,.18,2.08)
  f.box(0x403130,0,.816,0,2.31,.135,1.56)
  monument(f,-.485,.878)
  monument(f,.485,.878,true)
  f.cylinder(0x826440,-.31,1.79,.32,.067,.38,.064)
  // Open boat shell with copper trim and a high, curling prow.
  const stations=[[1.03,0,1.224],[1.27,.332,1.1],[1.93,.516,1.08],[2.32,.561,1.16],[3.32,.631,1.22],[4.12,.55,1.096],[4.75,.402,1.43],[5.3,0,1.86]]
  for(let i=1;i<stations.length;i++){
    const [z,w,h]=stations[i],[Z,W,H]=stations[i-1]
    for(const s of [-1,1]){
      const a=f.point(s*W,H,Z),v=f.point(s*w,h,z),c=f.point(s*w*.7,.63+(h-1)*.52,z),d=f.point(s*W*.7,.63+(H-1)*.52,Z)
      b.quad(i%2?0x617264:0x657969,a,v,c,d)
      b.quad(patina,d,c,f.point(0,.473,z),f.point(0,.473,Z))
      tube(b,0xb09a69,a,v,.031)
    }
    b.quad(0x3e473c,f.point(-W*.71,.729,Z),f.point(W*.71,.729,Z),f.point(w*.71,.729,z),f.point(-w*.71,.729,z))
  }
  f.bar(patina,[0,1.55,5.21],[0,2.1,5.139],.144,10)
  oval(f,0x897751,0,2.16,5.24,.17,.182,.241,10)
  f.bar(0xa78852,[0,2.126,5.399],[0,2.105,5.734],.083,5)
  return fountainSpray(group,f)
}

export function patriarch(b){
  const f=new Wall(b,1016.5,-315,.872)
  f.box(0x755f52,0,.101,0,2.7,.212,2.29)
  lathe(f,0x9d8168,0,.19,0,[[0,1.29,1.027],[.48,1.25,1.022],[1.15,1.043,.792],[1.27,.91,.73],[1.28,0]],8)
  f.box(0x423930,0,.852,1.017,.792,.426,.11)
  for(let j=0;j<4;j++)f.rect(0xb49972,0,.738+j*.063,1.074,.49+j*.017,.013)
  monument(f,0,1.45,false,true)
}

export function cat(b){
  const f=new Wall(b,-85,306.5,.34),brass=0xb48a47
  for(let i=0;i<6;i++)f.box(brass,0,.474,.23-i*.088,1.72,.058,.068)
  for(let i=0;i<7;i++)f.box(brass,0,.543+i*.069,-.212-i*.012,1.72,.055,.048)
  for(const s of [-1,1]){
    f.bar(brass,[.712*s,.026,.186],[.711*s,.482,.191],.034)
    f.bar(brass,[.711*s,.028,-.161],[.711*s,.97,-.29],.034)
    f.box(brass,s*.711,.453,0,.07,.07,.471)
  }
  f.box(0x65594f,0,-.061,0,2.67,.168,1.79)
  f.box(0x8e8067,0,.042,0,2.64,.049,1.77)
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const u=s*1.037,d=-.64+i*.291
    f.cylinder(0x46512f,u,.064,d,.152,.116,.19,7)
    f.cylinder(0xb87531,u,.166,d,.15,.117,.086,6)
  }
  const aged=0x6a655b,nose=0xcca067
  f.box(aged,.147,.513,.106,.611,.021,.386)
  oval(f,aged,.34,.727,-.056,.196,.269,.153)
  oval(f,aged,.327,.988,-.053,.168,.143,.152)
  for(const s of [-1,1]){
    f.cylinder(aged,.327+s*.109,1.064,-.096,.069,.112,.006,5)
    oval(f,bronze,.33+s*.058,1.014,.085,.037,.01,.017)
    oval(f,nose,.33+s*.041,.97,.086,.051,.035,.032)
  }
  oval(f,nose,.337,.988,.123,.028,.021,.021)
  for(const s of [-1,1])for(let j=0;j<3;j++){
    f.bar(0x92745a,[.33+s*.076,.965,.111],[.33+s*.21,.949+.014*j,.154],.003,3)
  }
  oval(f,aged,.59,.9,-.216,.061,.061,.059)
  oval(f,copper,.721,.802,-.166,.047,.061,.047)
  oval(f,aged,.327,.759,.218,.088,.087,.089)
  oval(f,aged,.427,.635,.289,.091,.081,.087)
  f.bar(aged,[.457,.87,-.098],[.592,.896,-.214],.057)
  f.bar(aged,[.592,.896,-.214],[.718,.81,-.164],.051)
  f.bar(aged,[.197,.844,-.063],[.193,.697,.145],.066)
  f.bar(aged,[.396,.642,.03],[.433,.643,.28],.085)
  f.bar(aged,[.433,.643,.28],[.433,.423,.361],.069)
  oval(f,copper,.433,.409,.377,.071,.056,.079)
  f.bar(aged,[.26,.614,.01],[.321,.763,.23],.084)
  f.bar(aged,[.321,.763,.23],[.082,.912,.248],.071)
  oval(f,copper,.064,.91,.259,.074,.076,.064)
  for(let j=0;j<4;j++)oval(f,nose,.016+j*.033,.939,.308,.019,.021,.015)
  const tail=[[.476,.57,.036],[.561,.504,.2],[.532,.374,.321],[.42,.302,.35],[.313,.329,.36],[.275,.42,.338]]
  for(let i=1;i<tail.length;i++)f.bar(aged,tail[i-1],tail[i],.046)
}

export function annunciation(b,world,group){
  const f=new Wall(b,gabriel.x,gabriel.z,-.38)
  const pool=0x51797c,granite=0x9d8274
  f.cylinder(granite,0,-.46,0,gabriel.r,.81,gabriel.r,48)
  f.cylinder(pool,0,.349,0,12.19,.018,12.19,48)
  f.cylinder(granite,0,.36,0,3.83,.77,3.89,32)
  f.cylinder(0x845d49,0,1.1,0,gabriel.tier,.21,gabriel.tier,32)
  f.cylinder(pool,0,1.311,0,3.62,.02,3.62,32)
  for(let i=0;i<18;i++){
    const a=turn*i/18
    const at=(d,h)=>[Math.cos(a)*d,h,Math.sin(a)*d]
    f.cylinder(0x706752,...at(3.35,1.308),.062,.07,.041,6)
  }
  f.cylinder(0x3d413d,0,1.3,0,.973,.792,.652,8)
  const bronze=0x333333
  lathe(f,bronze,0,2.04,0,[[0,.646,.5],[.43,.57,.45],[1.53,.39,.27],[2.312,.502,.304],[2.59,.18,.176]],12)
  oval(f,bronze,0,4.889,.066,.213,.294,.237)
  oval(f,0x423c33,0,4.76,.144,.171,.16,.178)
  for(const s of [-1,1]){
    for(let k=0;k<8;k++){
      const x=s*(.453+k*.093)
      tube(b,0x393a3a,f.point(.206*s,4.339,-.176),f.point(x,2.881-.102*k,-.831-.056*k),.119,.061,5)
      tube(b,0x363639,f.point(.383*s,4.041,-.131),f.point(x,4.286+k*.115,-.54-k*.061),.152,.049,5)
    }
  }
  f.bar(bronze,[-.39,4.291,0],[-.691,4.642,.483],.131)
  f.bar(bronze,[-.691,4.642,.483],[-.887,5.097,.741],.094)
  f.bar(0x4d4640,[-.887,5.011,.741],[-.973,5.923,.678],.031)
  f.bar(bronze,[.39,4.291,0],[.632,3.996,.161],.138)
  f.bar(bronze,[.632,3.996,.161],[.877,4.023,.787],.123)
  oval(f,0x75664c,.877,4.167,.791,.238,.238,.237)
  if(group)return waterJets(group,archangelJets(f))
}
