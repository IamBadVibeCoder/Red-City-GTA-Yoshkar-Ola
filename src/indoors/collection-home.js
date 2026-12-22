import {display} from './retail-fixtures.js'
import {pi,claret,cream,ink,metal,walnut,gold,pine,oak,bronze,rail,demo,pivot,sides,showcase,link} from './collection-kit.js'
import {canvas,painting} from './collection-art.js'
import {plaque} from './hardware-desk.js'
import {upright} from './music-room.js'

export function instrument(f,u,y,v,c,guitar=false){
  const w=guitar?1.28:.93
  f.ball(c,u,y,v,.267*w,.291*w,.081)
  f.ball(c,u,y+.21*w,v,.227*w,.198*w,.08)
  f.box(c,u,y+.141*w,v,.122*w,.296*w,.071)
  f.box(ink,u,y+.434*w,v,.043*w,.491*w,.045)
  f.box(oak,u,y+.669*w,v,.076*w,.127*w,.044)
  if(guitar)f.rod(ink,u,y+.197*w,v+.035,.127,.013,.126,0,0,pi/2)
  else{
    for(const s of sides)f.box(ink,u+s*.044,y+.096,v+.042,.011,.106,.009,0,s*.236)
    f.box(ink,u,y-.051,v+.046,.041,.134,.016)
    f.box(pine,u,y+.036,v+.051,.091,.012,.02)
  }
  for(const s of sides)for(let j=0;j<3;j++)
    f.rod(metal,u+s*.054*w,y+w*(.621+j*.047),v,.021,.036,.023,0,pi/2)
  for(let j=-1;j<3;j++)f.box(cream,u+j*.009-.004,y+.309*w,v+.057,.0025,.726*w,.006)
}

function study(room){
  const f=display(room,-room.width/2,.016,pi/2)
  for(const s of sides){
    const u=s*2.479
    showcase(f,u,.48,1.56,2.351)
    for(let i=0;i<4;i++){
      const y=.721+i*.397
      f.box(walnut,u,y,.496,1.471,.036,.51)
      for(let j=0;j<18;j++){
        const color=[claret,walnut,ink,oak,0x34615e,0x673744][(j+3*i)%6]
        const x=u+(j-8.5)*.069,h=.316+.039*Math.cos(i*13+j)
        f.box(color,x,y+h*.5+.018,.509,.065,h,.202)
        f.box(pine,x,y+h-.056,.613,.063,.029,.008)
      }
    }
  }
  f.box(walnut,0,.81,.996,2.327,.124,.915)
  for(const s of sides){
    f.box(walnut,s*.844,.398,.996,.507,.773,.792)
    for(let i=0;i<4;i++){
      f.box(oak,s*.844,.132+i*.193,1.398,.461,.155,.029)
      f.rod(gold,s*.844,.132+i*.193,1.433,.047,.045,.047,0,0,pi/2)
    }
  }
  f.box(cream,.076,.879,1.171,.318,.009,.232,-.14)
  f.box(cream,-.17,.886,1.185,.318,.009,.204,.059)
  for(let j=0;j<9;j++)f.box(ink,-.166,.893,1.103+.018*j,.241,.001,.004,.059)
  f.rod(ink,.281,.939,1.004,.088,.122,.089)
  f.rod(cream,.31,1.067,1.004,.009,.227,.009,0,-.214)
  f.rod(bronze,.826,.907,.943,.259,.07,.212)
  f.rod(bronze,.826,1.16,.943,.035,.525,.035)
  f.rod(0x346353,.826,1.414,1.011,.287,.138,.3)
  f.lamp(0xffdf96,.826,1.325,1.022,.174,.059,.21)
  instrument(f,-.76,1.056,1.187,0x8e421e)
  canvas(f,-.211,1.975,1.595,0)
  rail(f,1.839,3.349);f.block(0,.965,3.466,1.919)
  room.objects.push({x:-room.width/2+2.931,z:.089,ground:0,prompt:'Заглянуть в тетрадь',
    caption:'На одной странице — ноты, на другой — след от донышка чашки. Почти целая нота.'})
}

export function music(room){
  upright(room)
  if(room.profile.code==='violin')return study(room)
  const f=display(room,-room.width/2,0,pi/2)
  for(let k=0;k<8;k++){
    const u=(k-3.5)*.829
    f.box(k%2?0x332832:0x49252c,u,1.421,.114,.816,2.501,.217)
    f.box(metal,u,1.92,.293,.156,.041,.176)
    instrument(f,u,1.172,.38,[0xbc6727,0x9c3122,0xdfb57b,0x30414d][k%4],true)
    f.box(ink,u,.404,.51,.664,.481,.418)
    for(const s of sides)f.rod(0x433e41,u+s*.151,.414,.733,.235,.024,.219,0,0,pi/2)
  }
  f.block(0,.438,6.712,.813)
  let tap=0
  room.objects.push({x:-room.width/2+1.876,z:.05,ground:0,prompt:'Прослушать ноту',read(g){
    const i=tap++%6
    if(!g?.settings?.audio||globalThis.document?.hidden)return 'Звук выключен'
    g.sound?.piano?.([-20,-15,-10,-5,-1,4][i])
    return 'Настройка · '+['Ми','Ля','Ре','Соль','Си','Ми'][i]
  }})
  const k=display(room,room.width/2,2.169,-pi/2)
  for(const s of sides){
    k.box(ink,s*.663,.82,.345,.759,1.599,.569)
    for(let i=0;i<3;i++){
      k.rod(0x333139,s*.663,.283+.522*i,.636,.416,.042,.418,0,0,pi/2)
      k.rod(metal,s*.663,.283+.522*i,.667,.175,.038,.171,0,0,pi/2)
    }
  }
  k.block(0,.341,2.11,.734)
}

function stove(f,u){
  f.box(cream,u,.723,.679,1.673,1.428,1.197)
  f.box(cream,u,1.719,.527,1.294,.871,.941)
  f.box(cream,u+.312,2.698,.419,.618,1.441,.67)
  f.box(0xdac6a0,u,1.476,.692,1.737,.124,1.258)
  f.box(0xdac6a0,u,2.15,.569,1.422,.108,1.017)
  f.rod(walnut,u,.853,1.269,.973,.13,.98,0,0,pi*.5)
  f.rod(ink,u,.853,1.299,.821,.203,.819,0,0,pi*.5)
  f.box(cream,u,.414,1.34,1.558,.721,.16)
  f.box(pine,u,.777,1.401,1.453,.118,.494)
  f.rod(walnut,u,.942,1.463,.272,.211,.271)
  f.rod(oak,u,1.041,1.462,.239,.022,.234)
}

function mantel(room,f){
  const u=-.202
  f.box(walnut,u,1.07,.433,.878,2.107,.488)
  f.box(pine,u,1.032,.691,.689,1.671,.054)
  f.box(0x3c2521,u,.892,.723,.418,1.107,.039)
  for(const y of [.123,1.424,2.143])f.box(oak,u,y,.467,.992,.136,.627)
  f.rod(gold,u,1.786,.729,.574,.082,.574,0,0,pi/2)
  f.rod(cream,u,1.786,.778,.494,.056,.494,0,0,pi/2)
  for(let i=0;i<12;i++){
    const a=pi*i/6
    f.box(ink,u+.211*Math.sin(a),1.786+.211*Math.cos(a),.812,.019,.041,.009,0,-a)
  }
  f.box(ink,u+.052,1.825,.831,.027,.161,.019,0,-.78)
  f.box(ink,u-.088,1.734,.832,.014,.243,.017,0,-1.047)
  const met=pivot(room,f,'Маятник',u,1.417,.764,a=>{
    a.rod(gold,0,-.411,0,.016,.831,.018)
    a.rod(bronze,0,-.813,0,.233,.056,.233,0,0,pi/2)
    a.rod(0xd9983c,0,-.815,.037,.184,.023,.184,0,0,pi/2)
  })
  return met
}

export function town(room){
  const f=display(room,room.width/2,-.141,-pi/2)
  const plank=0x9c6443
  for(let i=0;i<18;i++)f.rod(i%2?oak:plank,0,.114+i*.192,.134,.213,8.29,.21,0,pi/2)
  stove(f,-2.564)
  const met=mantel(room,f)
  const u=2.312
  f.box(pine,u,.779,.998,1.881,.102,1.046)
  for(const s of sides)for(const a of sides)f.rod(oak,u+.791*s,.372,1.04+.404*a,.068,.756,.072)
  f.box(walnut,u,.861,.999,.827,.091,.43)
  f.box(ink,u+.221,1.009,.99,.157,.29,.221)
  f.box(ink,u,1.185,.99,.621,.162,.183)
  f.box(ink,u-.262,1.118,.99,.094,.243,.146)
  f.rod(metal,u-.256,.976,.99,.011,.142,.011)
  f.rod(ink,u+.329,1.144,.99,.313,.039,.312,0,pi*.5)
  f.box(claret,u-.399,.919,.994,.411,.013,.251)
  canvas(f,u,1.912,1.31,0,.297)
  rail(f,1.972,8.225);f.block(0,1.018,8.337,2.118)
  const wall=display(room,-room.width/2,0,pi/2)
  for(let i=-1;i<=1;i++){
    const x=i*2.601
    wall.box(0x66162b,x,1.557,.139,2.567,2.836,.213)
    canvas(wall,x,1.751,1.793,i===-1?0:i===0?2:3,.262)
    showcase(wall,x,.736,2.131,1.053,ink)
    for(let j=-2;j<=2;j++)wall.box(cream,x+j*.339,.801,.813,.274,.261,.022,0,0,-.356)
  }
  let t=0
  room.demonstration={advance(dt){t+=dt;met.rotation.z=.137*Math.sin(t*4.143)},stop(){}}
  room.objects.push({x:room.width/2-3.064,z:-.268,ground:0,prompt:'Послушать бой часов',read(g){
    if(g?.settings?.audio&&!globalThis.document?.hidden){
      g.sound?.piano?.(0);g.sound?.piano?.(-12)
    }
    t=0
    return 'На часах без двадцати два. Швея остановила их, когда отдала последнюю работу и уехала на вокзал.'
  }})
}

export function bells(room){
  const f=display(room,room.width/2,0,-pi/2)
  for(const s of sides)for(let j=0;j<2;j++)for(let i=0;i<2;i++){
    const u=s*(1.696+j*.896),y=1.186+i*1.243
    f.box(ink,u,y,.173,.734,1.069,.079)
    f.box(cream,u,y,.221,.671,1.016,.031)
    f.label('old-photos-'+(j+2*i),103,92,(g,W,H)=>{
      painting(g,W,H,i+2*j)
      g.fillStyle='#563d29';g.globalCompositeOperation='color';g.fillRect(0,0,W,H)
    },u,y+.161,.243,.579,.531)
    for(let n=0;n<6;n++)f.box(ink,u,y-.186-n*.036,.244,.513,.012,.013)
  }
  for(const s of sides)f.box(walnut,s*.794,1.126,.641,.117,2.237,.151)
  f.box(walnut,0,2.247,.622,1.864,.189,.246)
  const bell=pivot(room,f,'Учебный колокол',0,2.104,.614,a=>{
    a.rod(bronze,0,-.199,0,.113,.422,.109)
    for(let i=0;i<12;i++){
      const r=.419+.486*(i/11)**3
      a.rod(i===3||i===9?gold:bronze,0,-.361-i*.061,0,r,.067,r)
    }
    a.ball(walnut,0,-1.099,0,.184,.195,.184)
  })
  f.block(0,.557,1.96,1.017)
  rail(f,1.399,2.592)
  f.block(0,1.402,2.719,.195)
  const ring=demo(room,f,2.481,'Послушать звон',[
    'Звон долго живёт в тишине. Дождитесь, пока стихнет самый низкий звук.',
    'В игровом зале звучит маленькая модель колокола.'
  ],4.34,t=>bell.rotation.z=.321*Math.sin(t*8*pi)*(1-t)**2)
  const read=ring.read
  ring.read=g=>{
    if(g?.settings?.audio&&!globalThis.document?.hidden){
      for(const [ratio,amp,time] of [[1,.131,3.362],[2.015,.04,2.876],[2.804,.035,2.671],[4.12,.021,1.791]]){
        const hz=238.66*ratio
        g.sound?.note?.(hz,hz,time,amp)
      }
    }
    return read(g)
  }
}

export function tale(room){
  const f=display(room,room.width/2,.153,-pi/2)
  f.label('village',476,221,(g,W,H)=>painting(g,W,H,1),0,1.929,.142,7.199,3.376)
  f.box(0x91694b,0,.423,1.204,6.91,.833,2.104)
  f.box(0x687342,0,.866,1.204,6.987,.075,2.116)
  f.box(0x527589,0,.917,1.077,.741,.027,2.417,-.626)
  for(const s of sides){
    for(let i=0;i<5;i++){
      const u=s*(1.412+i%3*.753),v=i>=3?1.701:.626
      f.box(walnut,u,1.076,v,.491,.351,.507)
      for(let j=0;j<4;j++)f.box(j%2?oak:pine,u,.939+j*.08,v+.256,.523,.065,.028)
      for(const a of sides){
        f.box(i%2?0x733331:0x594034,u+.135*a,1.336,v,.388,.058,.607,0,-a*.611)
        f.lamp(0xffcf6e,u+.113*a,1.084,v+.278,.083,.109,.013)
      }
      f.box(cream,u+.092,1.466,v-.127,.058,.235,.061)
    }
    for(let j=0;j<14;j++){
      const u=(.482+(j*7.529)%2.719)*s,v=.486+1.482*Math.abs(Math.cos(j*2.514))
      f.rod(walnut,u,1.077,v,.039,.384,.034)
      f.ball(j%3?0xc47827:0x4c603e,u,1.284,v,.282,.431,.271)
    }
  }
  for(const s of sides){
    f.box(oak,s*.326,1.095,1.422,.989,.085,.269)
    f.box(walnut,s*.624,.992,1.413,.078,.311,.176)
    f.rod(walnut,s*.768,1.271,1.69,.087,.709,.091)
  }
  for(let i=0;i<17;i++)f.box(pine,(i-8)*.081,1.182,1.422,.066,.044,.363)
  const bird=pivot(room,f,'Сказка · птица',0,1.484,1.689,a=>{
    a.ball(cream,0,0,0,.341,.231,.219)
    a.ball(gold,.113,.126,0,.211,.174,.196)
    a.ball(ink,.173,.146,.069,.046,.048,.052)
    a.ball(claret,.237,.106,.017,.155,.041,.067)
    for(const s of sides)a.ball(0x774230,-.063,.139,.11*s,.234,.418,.109,0,.441,.234*s)
  })
  rail(f,2.627,6.936);f.block(0,1.387,7.104,2.69)
  demo(room,f,3.561,'Начать сказку',[
    'За рекой жил мастер. Он вырезал птицу, положил на мостки и забыл сделать клетку.',
    'Птица полетела. Каждый вечер она возвращалась посмотреть на человека, который забыл самое важное.',
    'Под осень мастер забыл, как грустить. Птица решила остаться.'
  ],4.916,t=>{
    bird.position.set(...f.point(.617+1.907*Math.sin(2*t*pi),1.691+.633*Math.sin(t*pi),1.713+.117*Math.cos(4*pi*t)))
    bird.rotation.y=f.yaw+pi*(.5-.5*Math.cos(t*2*pi))
    bird.rotation.z=.147*Math.sin(t*21*pi)
  })
  bird.position.set(...f.point(.617,1.691,1.83))
  const a=display(room,-room.width/2,0,pi/2)
  stove(a,2.244)
  showcase(a,-2.62,.492,2.463,2.097)
  for(let j=0;j<3;j++){
    const y=.719+j*.44
    a.box(pine,-2.62,y,.491,2.376,.057,.551)
    for(let i=-2;i<=2;i++){
      const x=-2.62+i*.433
      a.ball(oak,x,y+.151,.577,.301,.249,.294)
      a.rod(pine,x,y+.264,.577,.204,.041,.213)
      a.rod(ink,x,y+.286,.577,.163,.012,.162)
    }
  }
  a.box(oak,0,.417,.894,1.416,.127,.373)
  for(const s of sides)a.box(walnut,s*.33,.644,.893,.081,1.212,.139,0,s*.381)
  for(let j=0;j<16;j++){
    const angle=pi*j/8
    a.box(pine,.594*Math.sin(angle),1.289+.594*Math.cos(angle),.996,.244,.056,.091,0,-angle)
    a.rod(oak,.309*Math.sin(angle),1.289+.309*Math.cos(angle),.996,.034,.588,.043,0,-angle)
  }
  a.rod(walnut,0,1.289,.996,.165,.261,.162,0,0,pi/2)
  rail(a,1.944,7.286);a.block(0,1.049,7.491,2.077)
  room.objects.push({x:-room.width/2+3.038,z:.018,ground:0,prompt:'Кто здесь прял?',
    caption:'Колесо крутила мельникова дочь. Зимой мельница спала, а колесо всё равно приходилось крутить.'})
}
