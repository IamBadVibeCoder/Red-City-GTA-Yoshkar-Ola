import {display} from './retail-fixtures.js'
import {css,text} from './press.js'
import {white,chrome,ink,blue,pi,red,gray,sides,tan} from './sport-floor.js'

function crest(f,u,y,c,caption){
  f.label('crest'+caption,135,182,(g,w,h)=>{
    g.fillStyle=css(c)
    g.fillRect(0,0,w,h)
    g.fillStyle='#ffebae'
    g.fillRect(11,14,113,3)
    g.save()
    g.translate(66,72)
    for(let i=0;i<8;i++){
      g.fillRect(-6,13,12,32)
      g.fillRect(-13,24,26,10)
      g.rotate(pi*.25)
    }
    g.restore()
    text(g,caption,w/2,146,w-16,'bold 22px Arial',white)
    g.fillRect(11,163,113,3)
  },u,y,.298,1.19,1.789,false)
  f.box(chrome,u,y+.932,.178,1.281,.073,.288)
}

function courtEnd(room){
  const {width:w,depth:d,height:h,profile:p}=room
  const f=display(room,w/2,0,-pi/2)
  const ice=p.mode==='rink',hoop=p.mode==='hoops',pitch=p.mode==='pitch'
  const upper=ice?5.93:hoop?5.54:Math.min(h*.766,7.27)
  // Soft wall panels, fan flags and horizontal protective rails.
  f.box(p.accent,0,upper-.257,.036,d,.436,.066)
  f.box(white,0,upper-.568,.048,d,.12,.064)
  f.box(ice?red:blue,0,upper-.741,.046,d,.059,.059)
  if(hoop||p.mode==='tennis'){
    const n=Math.floor(d/.984)
    for(let j=0;j<n;j++){
      const u=d*((j+.5)/n-.5)
      f.box(j%3?p.accent:0x305785,u,.829,.064,d/n-.022,1.65,.115)
      f.box(chrome,u,1.702,.086,d/n,.091,.111)
    }
    for(const s of sides){
      const x=s*3.077
      for(const v of sides)f.box(tan,x+v*.444,1.629,.328,.085,3.246,.173)
      for(let j=0;j<12;j++)f.rod(0xd0a571,x,.298+j*.222,.375,.047,.885,.047,0,pi/2)
      f.block(x,.231,.962,.421)
    }
  }
  for(const s of sides){
    const x=(ice||pitch?4.7:1.786)*s
    crest(f,x,hoop?3.664:upper*.574,s===1?red:blue,s===1?'МАРИЙ ЭЛ':'ЙОШКАР-ОЛА')
    if(!ice&&!pitch)continue
    for(let j=0;j<Math.floor(d/4);j++){
      const v=(j+1)*1.856*s
      f.box(chrome,v,upper*.5,.087,.063,upper-.061,.084)
      if(j===0)continue
      const y=ice?1.896:2.178
      f.box(ice?0xafb8c2:0xbac6bd,v-s*.928,y,.036,1.804,1.658,.05)
      for(let i=1;i<4;i++)f.box(0xced0d0,v-s*.928,y+(i-2)*.429,.064,1.779,.045,.026)
    }
  }
}

// Backdrop for local practice events. The row of gables, archways, tower
// and embankment are drawn on one sign, independent of the exterior mesh.
function embankment(room,f){
  const {width:w,profile:p,height:h}=room,large=w>28
  const base=h*.557
  f.label('play-local',512,133,(g,W,H)=>{
    const grad=g.createLinearGradient(0,0,W,H)
    grad.addColorStop(0,'#908686')
    grad.addColorStop(.7,css(p.accent))
    grad.addColorStop(1,'#153e55')
    g.fillStyle=grad;g.fillRect(0,0,W,H)
    g.fillStyle='#ffbea0';g.beginPath();g.arc(59,54,30,0,2*pi);g.fill()
    const cream='#f9efd6'
    for(let i=0;i<8;i++){
      const x=22*i-4,level=i===4?36:78-8*(i%3)
      g.fillStyle=cream
      g.fillRect(x,level,21,111-level)
      g.beginPath();g.moveTo(x,level+3);g.lineTo(x+10,level-(i===4?25:14));g.lineTo(x+21,level+3);g.fill()
      g.fillStyle='#5e6272'
      for(let j=0;j<2;j++)for(let q=0;q<2;q++)g.fillRect(x+4+j*9,88-13*q,4,8)
      g.beginPath();g.arc(x+10,107,6,pi,2*pi);g.fill();g.fillRect(x+4,107,12,8)
    }
    g.fillStyle=cream;g.fillRect(0,112,W,2)
    g.fillStyle='#143544';g.fillRect(0,116,W,21)
    text(g,'ЙОШКАР-ОЛА',339,47,281,'italic bold 40px Arial',white)
    text(g,'ОСЕННИЙ  КУБОК    •    2026',333,86,273,'bold 18px Arial',0xffdba6)
  },0,base,.121,large?12.331:7.339,large?3.191:1.929,false)
  for(const s of sides){
    const extent=w/2-3.432
    const u=s*(3.429+extent/2)
    f.box(p.accent,u,.819,.031,extent,1.638,.058)
    f.box(chrome,u,1.713,.033,extent,.093,.063)
    f.box(red,u,1.877,.032,extent,.059,.069)
    const n=Math.floor(extent/3.219)
    for(let i=0;i<n;i++){
      const x=s*(w/2-(i+.334)*extent/n)
      f.box(0xcacccd,x,h*.296,.12,.246,h*.591,.246)
    }
    const u0=s*(w/2-3.027)
    for(let i=0;i<4;i++){
      const x=u0+i*.543*s
      f.block(x,.331,.552,.691)
      f.box(gray,x,1.092,.296,.539,2.142,.539)
      for(const y of [.584,1.632]){
        f.box((i===0||i===3)?p.accent:0x9ca9b4,x,y,.593,.512,1.024,.033)
        f.box(chrome,x+.16,y+.079,.624,.038,.16,.041)
        for(let l=0;l<3;l++)f.box(ink,x,y+.287+l*.053,.613,.319,.021,.022)
      }
    }
  }
}

function swimmers(room){
  const {width:w,depth:d,profile:p,height:h}=room
  const deck=display(room,w/2,0,-pi/2)
  const blue=p.code==='delfin'?0x267185:0x275885
  const n=Math.floor(d/4.276),gap=d/n
  // The repeated water frieze shares one cell of the indoor print atlas.
  for(let i=0;i<n;i++){
    const u=d*(i/n-.5)
    deck.label('lap',303,113,(g,W,H)=>{
      g.fillStyle=css(blue);g.fillRect(0,0,W,H)
      for(const [a,tint] of [[-.6,'#a2c6cc'],[.58,'#6e9fb7'],[1.9,'#4386a1']]){
        g.beginPath()
        g.moveTo(0,H)
        for(let x=0;x<=W;x+=3)g.lineTo(x,H*.54+a*18+17*Math.sin(a+x/W*2*pi))
        g.lineTo(W,H);g.fillStyle=tint;g.fill()
      }
    },u,h*.438,.125,gap-.16,Math.min(1.71,h*.283),false)
  }
  const clock=display(room,-w/2,-d*.327,pi/2)
  clock.label('lap-clock',173,173,(g,W)=>{
    g.translate(W/2,W/2)
    g.fillStyle='#153348';g.fillRect(-87,-87,174,174)
    g.fillStyle='#fbf1d8';g.beginPath();g.arc(0,0,79,0,pi*2);g.fill()
    for(let j=0;j<60;j++){
      const major=j%5===0
      g.fillStyle=major?'#d64939':'#353437'
      g.fillRect(major?-2:-1,-77,major?4:2,major?14:7)
      g.rotate(pi/30)
    }
    text(g,'60',0,-48,42,'bold 19px Arial',ink)
    g.rotate(.414)
    g.fillStyle='#d14126';g.fillRect(-1,-68,3,77)
    g.rotate(-1.921)
    g.fillStyle='#222a34';g.fillRect(-3,-48,6,56)
  },0,2.822,.331,1.173,1.173,false)
  clock.box(ink,0,2.822,.248,1.209,1.209,.151)
}

function warmUp(room){
  const {depth:d,width:w,profile:p}=room
  const f=display(room,w*.21,d/2,pi)
  if(p.mode==='strength'){
    // Rollers in a two-level spruce rack against the entrance wall.
    const u=-w*.117
    f.block(u,.446,2.65,.709)
    f.box(ink,u,.482,.149,2.641,.952,.089)
    for(const s of sides)f.box(gray,u+s*1.306,.517,.467,.057,1.034,.714)
    for(const y of [.104,.562,1.046]){
      f.box(gray,u,y,.468,2.616,.062,.741)
      if(y>1)continue
      for(let j=0;j<8;j++){
        const color=[p.accent,gray,blue,tan][(j+3)%4]
        f.rod(color,u+(j-3.5)*.318,y+.176,.461,.288,.627,.288,0,0,pi/2)
        f.rod(ink,u+(j-3.5)*.318,y+.176,.78,.093,.019,.093,0,0,pi/2)
      }
    }
    for(let j=0;j<3;j++){
      const x=w*.236+j*.937,z=d/2-2.009
      room.kit.box(j%2?p.accent:0x293853,x,.021,z,.784,.033,1.884)
      room.kit.box(0xa6a7a5,x,.044,z-.731,.133,.008,.021)
    }
  }
  if(p.mode==='paddock'){
    const f=display(room,-w*.251,-d/2)
    for(let j=0;j<3;j++){
      const x=1.531+j*1.345
      f.block(x,.438,1.286,.829)
      f.box(0x946043,x,.646,.396,1.362,1.277,.866)
      for(let i=0;i<10;i++)f.box(i%2?tan:0xab7656,x+(i-4.5)*.131,.626,.831,.117,1.26,.084)
      for(const y of [.224,1.142])f.box(0x543b28,x,y,.899,1.33,.115,.091)
      for(const s of sides)f.box(0x967456,x+.497*s,1.64,.302,.093,1.396,.118)
      f.box(tan,x,2.286,.324,1.23,.154,.181)
      f.rod(ink,x,1.833,.476,.092,.596,.091,0,0,pi/2)
      f.box(0xb8754e,x,1.92,.563,.606,.112,.356)
      for(const a of sides)f.box(0x543627,x+.268*a,1.673,.511,.095,.513,.476,0,.135*a)
    }
  }
}

export function detail(room){
  const {profile:p,width:w,depth:d,objects:[o]}=room
  if(p.mode==='swim')swimmers(room)
  if(!p.goalPlane&&!['nola','ice'].includes(p.code)&&['hoops','pitch','rink','tennis'].includes(p.mode))courtEnd(room)
  if(p.mode==='paddock'||p.mode==='strength')warmUp(room)
  if(p.code==='pass')return
  const f=display(room,0,-d/2)
  if(!p.goalPlane&&!['nola','ice'].includes(p.code)&&['hoops','pitch','rink','tennis'].includes(p.mode))embankment(room,f)
  const span=Math.min(w*.39,3.236),height=2.851
  for(let j=-15;j<=15;j++){
    f.box(p.wood?0x947563:j%2?0x4f565f:0x48515a,j*span/15,height/2,.048,span/15-.013,height,.063)
  }
  f.box(gray,0,height,.207,span*2+.32,.105,.389)
  f.lamp(0xffefd8,0,height-.051,.327,span*2,.029,.052)
  // The floor chevron and circle mark the spot to stand on from either side.
  const k=room.kit
  const x=o.x+(o.x<0?.887:-.887)
  for(const s of sides)k.box(0xffc342,x,.028,o.z+s*.111,.073,.016,.287,(o.x<0?1:-1)*s*.719)
}
