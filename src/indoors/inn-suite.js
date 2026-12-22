import {Kit} from './kit.js'
import {floor,sign} from './finish.js'
import {autumn} from './graphics.js'
import {display} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {PointLight} from 'three'
import {study} from './gallery-art.js'
import {sleepingPlace,seat,curtain,cushion} from './inn-fabric.js'
import {settee} from './inn-fit.js'
import {contacts} from './contacts.js'

const ivory=0xf9f4e9,cloth=0xf8f8f6,bronze=0xad8252,oak=0x875a3a,walnut=0x52382a,ink=0x282325
const goldLight=0xffe6b5

// The pickup keeps its own one-draw batch so taking it also removes the
// physical bottle. The reservation owns the persistent 'taken' flag.
function minibar(room){
  const k=new Kit(),x=2.16,z=1.38
  k.lighting=room.lighting
  for(const [color,y,h,w] of [[0x347689,.824,.027,.097],[0x83cfe1,.92,.17,.095],
    [0x205999,.915,.082,.098],[ivory,.951,.015,.1],[0xbbe8ed,1.015,.043,.081],
    [0x75b2d8,1.044,.035,.038],[0x1d7ad2,1.069,.023,.042]]){
    k.rod(color,x,y,z,w,h,w)
  }
  for(const y of [.85,.864,.97,.99])k.rod(0x9adddf,x,y,z,.099,.009,.099)
  k.finish(room.scene)
  return {x:1.124,z,item:'Вода',taken:false,take(){
    if(this.taken)return false
    this.taken=true
    k.dispose()
    return true
  }}
}

function shell(room,label){
  const {kit:k,width:w,depth:d,height:h,profile:p}=room
  floor(room)
  k.box(0xfaf7ef,0,h+.04,0,w,.08,d)
  for(const s of [-1,1]){
    k.box(p.color,s*(w/2+.065),h/2,0,.13,h,d)
    k.box(ivory,0,h/2,s*(d/2+.065),w,h,.13)
    k.box(walnut,s*(w/2-.022),.05,0,.044,.1,d)
    k.box(walnut,0,.05,s*(d/2-.022),w,.1,.044)
    k.box(ivory,s*(w/2-.172),h-.075,0,.344,.15,d)
    k.box(ivory,0,h-.075,s*(d/2-.152),w,.15,.304)
    k.lamp(goldLight,s*(w/2-.35),h-.068,0,.021,.044,d-.624)
    k.lamp(goldLight,0,h-.068,s*(d/2-.31),w-.71,.044,.021)
    k.lamp(goldLight,s*1.52,h-.013,-1.92,.17,.028,.17)
    k.lamp(goldLight,s*1.52,h-.013,1.34,.17,.028,.17)
  }
  // The door is on the interior corridor, across from the street-facing glass.
  const a=display(room,0,-d/2)
  a.box(walnut,0,1.159,.062,1.208,2.318,.124)
  a.box(p.code==='nikitin'?0x832029:0x916343,0,1.1,.128,1.027,2.201,.021)
  for(const s of [-1,1])a.box(oak,s*.476,1.1,.14,.039,2.16,.009)
  a.rod(bronze,0,1.579,.144,.041,.018,.041,0,0,Math.PI/2)
  a.box(bronze,.406,1.03,.15,.084,.31,.042)
  a.box(bronze,.357,1.022,.214,.166,.031,.044)
  a.box(ink,.407,1.115,.172,.074,.11,.015)
  a.lamp(0xb4e9aa,.407,1.149,.182,.047,.01,.004)
  sign(room,0,2.53,-d/2+.06,1.032,.225,0,walnut,label)
  const v=display(room,0,d/2,Math.PI)
  v.box(ink,0,1.673,.044,3.8,1.984,.088)
  v.box(ivory,0,1.674,.093,3.74,1.955,.018)
  for(let i=-1;i<=1;i++){
    autumn(room,i*1.21,1.675,d/2-.112,1.165,1.859,i)
    v.box(ivory,i*1.21,2.357,.132,1.201,.048,.077)
  }
  v.box(ivory,0,.67,.2,3.86,.06,.37)
  v.box(0xc9c1b6,0,.351,.122,2.23,.467,.186)
  for(let i=-20;i<=20;i++)v.box(0xfff9ef,i*.053,.35,.216,.041,.448,.058)
  room.block(0,d/2-.182,3.8,.363)
  for(const s of [-1,1]){
    curtain(room.fabric,v,0xece3d6,s*1.63,1.551,.334,2.918,false,.03)
    const rod=display(room,0,d/2-.393,Math.PI)
    curtain(room.fabric,rod,p.drape,s*1.985,1.566,.973,2.943,p.code==='tair')
    rod.block(s*1.985,.072,.957,.405)
  }
  v.rod(bronze,0,2.968,.531,.036,4.87,.036,0,Math.PI/2)
  if(p.code==='rubiton'){
    for(let i=0;i<34;i++){
      const a=i/17*Math.PI
      k.box(bronze,.584*Math.sin(a),2.712,.584*Math.cos(a),.11,.049,.041,a)
      k.lamp(goldLight,.584*Math.sin(a),2.683,.584*Math.cos(a),.111,.012,.032,a)
    }
    for(const s of [-1,1])k.rod(ink,s*.584,2.956,0,.009,.488,.009)
  }else if(['tair','amaks','lake'].includes(p.code)){
    k.box(ivory,0,h-.039,0,.71,.082,.71)
    k.lamp(0xfff9eb,0,h-.086,0,.652,.02,.652)
  }else{
    k.rod(walnut,0,h-.104,0,.018,.21,.018)
    k.rod(ivory,0,h-.343,0,.573,.271,.573)
    k.rod(bronze,0,h-.478,0,.574,.026,.574)
    k.lamp(goldLight,0,h-.493,0,.39,.01,.39)
  }
}

function wallPaper(k,p){
  if(['rgard','sloboda','zebra'].includes(p.code)){
    // Tropical leaves, ornate pears or narrow stripes, repeated as one print.
    const palms=p.code==='rgard',stripe=p.code==='zebra'
    const tile=(c,w,h)=>{
      c.fillStyle=palms?'#e4d7b5':stripe?'#dbbaba':'#52473e'
      c.fillRect(0,0,w,h)
      if(stripe){c.fillStyle='#be9898';c.fillRect(0,0,9,h);c.fillRect(w/2,0,9,h);return}
      c.save()
      c.translate(w*.5,h*.89)
      c.lineWidth=2.2
      for(let i=-2;i<=2;i++){
        c.save();c.rotate(i*.55)
        const height=91-Math.abs(i)*16
        c.strokeStyle=palms?'#54382b':'#daae7d'
        c.beginPath();c.moveTo(0,0);c.lineTo(0,-height);c.stroke()
        for(let j=1;j<=5;j++)for(const s of [-1,1]){
          c.fillStyle=palms?(j===5?'#b27644':(j+i)&1?'#345046':'#526452'):'#a49079'
          c.beginPath();c.ellipse(6*s,-j*height*.166,3.8,11,.62*s,0,Math.PI*2);c.fill()
        }
        c.restore()
      }
      c.restore()
    }
    for(let i=0;i<8;i++)for(let j=0;j<4;j++)k.label('wallpaper',128,128,tile,
      (i-3.5)*p.d/8,.4+j*.8,.012,p.d/8+.001,.801)
  }
  if(['train','nikitin','twenty'].includes(p.code)){
    k.box(0xdcd6cb,0,1.56,.014,6.37,2.978,.028)
    for(let j=0;j<20;j++)for(let i=-10;i<10;i++){
      const n=(j*31+i*131)&7
      k.box((p.code==='train'?0xe0d4be:0xe9e7df)+n*0x020202,(i+.29+.45*(j&1))*p.d/20,.156+j*.146,.028,p.d/20-.005,.14,.012+n*.002)
    }
  }
}

function bedding(room){
  const k=display(room,-room.width/2,.27,Math.PI/2),p=room.profile,m=room.fabric
  wallPaper(k,p)
  const hotel=p.code
  if(hotel==='revizor')k.box(0xc39666,0,1.97,.048,2.172,2.261,.096)
  const padded=hotel==='rubiton'||hotel==='azimut'||hotel==='people'
  const tone=hotel==='virginia'?0xc58b50:hotel==='revizor'||hotel==='nikitin'||hotel==='twenty'?0x382a23:oak
  if(padded){
    const n=p.single?1:4
    k.box(0x584337,0,.79,.057,(n*2+1)*.397,1.486,.094)
    for(let i=-n;i<=n;i++)cushion(m,k,hotel==='rubiton'?0x827d7b:p.single?0xa9a399:0x9d8b7b,.395*i,.9,.122,.401,1.367,.144)
  }else if(!p.bunk){
    const high=hotel==='nikitin'?1.595:hotel==='zebra'?.805:1.13
    k.box(tone,0,high*.5,.087,hotel==='virginia'?5.21:3.37,high,.133)
    if(hotel==='nikitin')k.lamp(goldLight,0,high+.012,.088,3.26,.014,.028)
  }
  const twin=p.twin&&!p.bunk
  if(twin)for(const s of [-1,1])sleepingPlace(m,k,p,s*.544)
  else sleepingPlace(m,k,p)
  if(p.bunk){
    sleepingPlace(m,k,p,0,1.316)
    for(const s of [-1,1])for(const v of [.144,2.122]){
      k.box(walnut,s*.498,1.165,v,.077,2.323,.072)
      k.box(walnut,s*.494,2.148,1.124,.043,.082,1.952)
    }
    for(const u of [-.437,.032])k.rod(walnut,u,.929,2.196,.036,1.857,.036)
    for(let i=0;i<5;i++)k.rod(walnut,-.203,.239+i*.299,2.204,.033,.495,.033,0,0,Math.PI/2)
  }
  k.block(0,1.082,twin?2.16:p.single?1.14:2.012,2.164)
  const rug=hotel==='train'?0x993927:hotel==='amaks'?0x962d26:hotel==='revizor'?0x564f4b:0xbdb6a4
  k.box(rug,0,.004,1.569,2.648,.012,2.284)
  for(const s of [-1,1])k.box(0xdfd7bd,s*1.268,.012,1.569,.019,.004,2.236)
  if(hotel==='amaks'||hotel==='rgard'){
    for(let i=-5;i<=5;i++)for(let j=0;j<8;j++){
      k.box(0xf1c896,i*.222,.012,.551+j*.277,.065,.003,.065,Math.PI/4)
    }
  }
  for(const s of [-1,1]){
    const u=s*(p.single?.937:1.361)
    k.box(tone,u,.265,.359,.526,.521,.52)
    k.box(0xcbab82,u,.54,.369,.539,.052,.548)
    for(const y of [.148,.382]){
      k.box(oak,u,y,.627,.504,.214,.027)
      k.box(bronze,u,y,.652,.162,.026,.034)
    }
    k.block(u,.371,.54,.55)
    k.box(ivory,u,.782,.182,.238,.084,.027)
    k.rod(ink,u+.062,.782,.199,.056,.011,.056,0,0,Math.PI/2)
    if(hotel==='rubiton'||hotel==='nikitin'){
      k.rod(ink,u,1.357,.196,.137,.047,.137,0,0,Math.PI/2)
      k.rod(ink,u,1.338,.295,.027,.175,.027,0,0,1.407)
      k.flare(ink,u,1.266,.405,.198,.169,.198,0,0,-.372)
      k.lamp(goldLight,u,1.182,.423,.127,.013,.087)
    }else if(hotel==='revizor'){
      k.rod(bronze,u,2.312,.351,.015,1.627,.015)
      k.rod(0xe4c28e,u,1.461,.351,.184,.491,.184)
      for(let i=0;i<12;i++)k.rod(0xb5905d,u,1.247+.041*i,.186,.011,.186)
    }else{
      k.rod(bronze,u,.589,.413,.18,.027,.18)
      k.rod(walnut,u,.702,.413,.022,.247,.022)
      k.flare(ivory,u,.948,.413,.28,.273,.28)
      k.lamp(goldLight,u,.806,.413,.19,.018,.19)
    }
    if(s===1){
      k.box(ink,u-.106,.592,.551,.18,.051,.098)
      for(let i=0;i<4;i++)k.box(0xaaa79c,u-.143+.027*i,.621,.551,.016,.009,.071)
    }
  }
  if(!['rubiton','revizor','rgard','sloboda','nikitin','people'].includes(hotel)&&!p.bunk){
    const n=hotel==='virginia'?4:hotel==='azimut'||hotel==='twenty'?2:1
    for(let i=0;i<n;i++){
      const w=n===4?.36:.734,h=n===4?.719+.11*Math.cos(i*1.91):.872
      const x=(i-(n-1)/2)*(w+.086)
      k.box(walnut,x,2.087,.064,w,h,.05)
      k.box(ivory,x,2.087,.093,w-.041,h-.041,.015)
      k.label('frame'+i,174,207,study(i+room.seed%13),x,2.087,.11,w-.143,h-.155)
    }
  }
}

function writingDesk(room){
  const p=room.profile
  const k=display(room,room.width/2,.48,-Math.PI/2)
  k.box(oak,0,.769,.34,2.58,.082,.68)
  for(const s of [-1,1])k.box(walnut,s*1.236,.362,.336,.074,.724,.658)
  k.block(0,.34,2.58,.68)
  k.box(walnut,.953,.362,.344,.521,.718,.604)
  k.box(0xddd8cd,.963,.371,.659,.471,.63,.039)
  k.box(ink,.959,.62,.681,.378,.037,.021)
  k.box(ink,.129,1.645,.105,1.314,.773,.141)
  k.box(0x141d2a,.129,1.646,.181,1.284,.734,.017)
  k.lamp(0xc54325,.679,1.284,.194,.027,.009,.011)
  // Welcome channel, original landscape behind the house name.
  k.label('welcome',360,208,(c,w,h)=>{
    study(room.seed%13)(c,w,h)
    c.fillStyle='#19213788';c.fillRect(0,0,w,h)
    c.fillStyle='#fff9e6';c.textAlign='center'
    c.font='27px Georgia';c.fillText(room.scene.name,w*.5,97,w*.91)
    c.font='14px Arial';c.fillText('Й О Ш К А Р - О Л А',w*.5,129)
  },.129,1.646,.191,1.251,.701,false)
  const chair=display(room,1.569,-.218,Math.PI/2+.24)
  seat(room.fabric,chair,p.seat,0,0,true)
  room.block(1.569,-.218,.695,.677)
  k.box(walnut,-.822,.834,.315,.619,.034,.412)
  k.rod(ink,-.944,.866,.277,.17,.029,.17)
  k.flare(ivory,-.944,.992,.277,.191,.244,.191)
  k.rod(ink,-.944,1.119,.277,.104,.019,.104)
  k.box(ink,-1.05,1.018,.277,.027,.144,.038)
  for(const y of [.953,1.085])k.box(ink,-1.013,y,.277,.08,.019,.034)
  for(let i=0;i<2;i++){
    const u=-.689,v=.205+i*.152
    k.rod(ivory,u,.899,v,.092,.096,.092)
    k.rod(0x786355,u,.948,v,.081,.003,.081)
    k.rod(ink,u,.949,v,.066,.003,.066)
    k.box(ivory,u+.048,.906,v,.044,.04,.021)
  }
  k.box(ink,.336,.826,.46,.061,.033,.188,.23)
  for(let i=0;i<5;i++)k.box(i===0?0xc22123:0x989d99,.321+.006*i,.849,.398+.027*i,.034,.009,.01,.23)
  k.box(ivory,.89,.816,.428,.21,.012,.18)
  k.box(ivory,.04,2.66,.163,1.129,.312,.313)
  k.box(0x584c41,.04,2.556,.326,1.027,.049,.015)
  for(let i=0;i<2;i++)k.box(0xb4ac98,.04,2.545+i*.019,.335,.989,.009,.014)
}

function wardrobe(room){
  const k=display(room,-1.621,-room.depth/2)
  k.box(walnut,0,1.289,.039,1.824,2.577,.077)
  for(const s of [-1,0,1])k.box(oak,s*.897,1.296,.36,.046,2.59,.685)
  for(const y of [.041,2.093,2.593])k.box(oak,0,y,.362,1.816,.069,.693)
  k.box(0x9e795b,-.45,1.054,.72,.858,2.051,.058)
  k.box(bronze,-.091,1.081,.781,.029,.357,.066)
  for(const y of [.543,1.306])k.box(oak,.453,y,.364,.868,.049,.678)
  k.rod(bronze,.46,1.923,.36,.047,.834,.047,0,0,Math.PI/2)
  for(let i=0;i<4;i++){
    const u=.152+.173*i
    k.rod(ink,u,1.846,.362,.014,.141,.014)
    for(const s of [-1,1])k.rod(i<2?oak:ink,u,1.742,.361+.115*s,.035,.272,.035,0,0,1.571+.296*s)
    k.rod(oak,u,1.649,.36,.033,.471,.033,0,0,Math.PI/2)
  }
  for(let i=0;i<3;i++)cushion(room.fabric,k,i===1?0xd4e5e9:cloth,.394,.682+.194*i,.433,.53,.215,.37,0,true)
  for(const x of [.237,.618]){
    k.box(0xbdad93,x,.127,.398,.181,.07,.309)
    k.rod(ivory,x,.195,.487,.187,.119,.162)
  }
  k.block(0,.369,1.84,.739)
  k.box(walnut,-.252,.392,1.08,1.111,.056,.536)
  for(const u of [-.701,.202])for(const v of [.871,1.29])k.box(ink,u,.187,v,.035,.368,.035)
  k.block(-.252,1.08,1.109,.523)
  k.box(0x414953,-.247,.596,1.075,.716,.352,.456)
  for(const u of [-.525,.039])k.box(ink,u,.596,1.075,.073,.359,.464)
  k.box(0x1b2532,-.247,.596,1.075,.727,.024,.467)
  for(const u of [-.347,-.147])k.box(bronze,u,.589,1.325,.039,.096,.037)
  k.box(walnut,-.247,.594,1.357,.245,.031,.033)
}

function washroom(room){
  const x=1.693,a=display(room,x,-room.depth/2)
  const tile=0xe6e1d7
  for(const y of [.04,2.884])a.box(tile,0,y,.896,1.789,.087,1.772)
  a.box(tile,-.862,1.476,.875,.133,2.952,1.75)
  a.block(-.862,.875,.133,1.75)
  a.box(0xbaa995,-.846,1.166,1.759,.185,2.33,.115)
  a.box(0xbaa995,.373,1.166,1.759,.083,2.33,.115)
  a.box(tile,.666,1.431,1.759,.533,2.863,.133)
  a.block(.644,1.759,.579,.133)
  a.box(tile,-.211,2.584,1.759,1.273,.548,.14)
  a.box(walnut,-.214,2.284,1.759,1.269,.096,.113)
  a.lamp(0xfaf8ea,0,2.826,.849,.472,.062,.409)
  a.box(0x978881,.016,1.447,.066,1.664,2.792,.091)
  for(let i=-1;i<=1;i++)for(let j=0;j<5;j++)a.box(tile,.013+i*.553,.361+j*.55,.125,.549,.544,.034)
  // Pale smoked glass with fixed highlights, no additional mirror pass.
  a.box(0x6e5143,-.245,1.655,.177,.994,1.074,.039)
  a.box(0x879a9e,-.245,1.656,.205,.937,1.009,.021)
  for(const s of [-1,1])a.lamp(goldLight,-.243+s*.431,1.656,.219,.031,.977,.013)
  a.box(walnut,-.21,.551,.421,1.083,.632,.536)
  a.box(ivory,-.21,.873,.421,1.123,.067,.59)
  a.rod(0xf6ffff,-.205,.958,.512,.571,.116,.331)
  a.rod(0x98a3a6,-.205,1.018,.512,.509,.014,.284)
  a.rod(0x484441,-.205,1.027,.512,.068,.005,.041)
  a.rod(0xaca599,-.203,1.011,.287,.043,.206,.043)
  a.rod(0xaea698,-.203,1.116,.374,.043,.199,.043,0,0,Math.PI/2)
  for(const s of [-1,1]){
    a.rod(s===1?0x966453:0x5d725b,.211+s*.046,.966,.349,.069,.128,.071)
    a.rod(ink,.211+s*.046,1.037,.349,.033,.025,.033)
  }
  a.block(-.21,.372,1.126,.739)
  a.box(0xaca599,.787,1.533,.847,.085,.029,.788)
  for(let i=0;i<3;i++)a.box(i===2?0xa9d0ce:ivory,.749,1.229,.587+.266*i,.055,.629,.231)
}

function sittingArea(room){
  const {profile:p,fabric:m}=room
  if(p.sofa){
    const k=display(room,-1.301,2.351,Math.PI/2)
    settee(m,k,p.seat)
    for(const s of [-1,1])cushion(m,k,s===1?ivory:p.runner,s*.583,.637,.04,.415,.403,.142,-.283)
  }else if(p.armchair){
    const k=display(room,-1.391,2.264,1.984)
    seat(m,k,p.code==='revizor'?0xf1dfd1:p.seat,0,0,true,.947)
    k.block(0,.01,.717,.704)
  }
}

export function suiteRoom(room){
  const {profile:p,depth:d,door}=room
  const label='Номер '+(p.floor*100+2+(door.id||0)%9)+' · '+p.floor+' этаж'
  room.fabric=surface(room,'Складки белья и драпировка')
  room.contacts=contacts(room)
  shell(room,label)
  bedding(room)
  writingDesk(room)
  washroom(room)
  wardrobe(room)
  sittingArea(room)
  room.contacts.spot(1.569,.015,-.218,.829,.822,.52)
  room.contacts.spot(2.22,.813,-.342,.809,.529,.48)
  const light=new PointLight(0xffdfad,3.54,5.63,1.4)
  light.position.set(-1.718,1.269,1.688)
  room.scene.add(light)
  room.lights.push(light)
  room.fabric.finish()
  room.contacts.finish()
  const pickup=minibar(room)
  room.suite={label,bed:{x:.08,z:.776,yaw:-Math.PI/2},pickup,
    start:{x:.422,z:-d/2+2.286,yaw:Math.PI},
    exit:{x:0,z:-d/2+.56,yaw:0},
    dispose(){pickup.take()}}
}
