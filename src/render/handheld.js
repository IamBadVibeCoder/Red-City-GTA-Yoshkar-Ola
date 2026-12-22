import {Batch} from './mesh.js'

// Non-firearm props use +Y along the handle. Each fits the closed hand
// around the origin. Drop models later align the long axis with -Z.
const dark=0x24262a,bronze=0xad7945,steel=0x606a76
function capBase(b,c,y,r,n){
  const point=i=>[r*Math.cos(i*2*Math.PI/n),y,r*Math.sin(i*2*Math.PI/n)]
  for(let i=0;i<n;i+=2)b.quad(c,[0,y,0],point(i),point(i+1),point(i+2))
}
function knife(b,far){
  if(far){
    b.box(0x513832,0,0,0,.03,.127,.038)
    b.box(0xb7bdc6,0,.14,0,.011,.16,.038)
    b.box(bronze,0,.064,0,.034,.012,.07)
    return
  }
  capBase(b,bronze,-.067,.017,8)
  b.cylinder(0x553831,0,-.067,0,.017,.127,.016,8)
  for(let i=0;i<8;i++)b.cylinder(i===0?bronze:0x382323,0,-.062+i*.015,0,.0176,.005,.0176,8)
  b.cylinder(steel,0,.052,0,.019,.011,.019,8)
  b.box(bronze,0,.063,-.004,.033,.01,.078)
  // Sloped, two-tone blade flats meet at a short clipped point.
  const profile=[[.068,.022,.005,-.014],[.174,.022,.005,-.014],
    [.216,.014,.002,-.009],[.253,-.003,-.0035,-.004]]
  for(let j=1;j<profile.length;j++){
    const [y,rear,mid,edge]=profile[j-1],[Y,R,M,E]=profile[j]
    const w=j===3?.0003:.004
    for(const s of [-1,1]){
      const quad=(c,p,q,r,t)=>s>0?b.quad(c,p,q,r,t):b.quad(c,t,r,q,p)
      quad(0xd6dde1,[0,y,edge],[0,Y,E],[w*s,Y,M],[.004*s,y,mid])
      quad(0x838d98,[.004*s,y,mid],[w*s,Y,M],[.002*s,Y,R],[.002*s,y,rear])
    }
    b.quad(steel,[-.002,y,rear],[.002,y,rear],[.002,Y,R],[-.002,Y,R])
  }
}
function bat(b,far){
  const n=far?5:12
  const bands=[[-.09,.021,0x44332d],[-.075,.014,0x28272a],[.113,.015,0xa96737],
    [.289,.019,0xc0864e],[.49,.034,0xb67945],[.698,.036,0xe2af77],[.707,.03]]
  for(let i=1;i<bands.length;i++){
    const [a,r,c]=bands[i-1],[d,t]=bands[i]
    b.cylinder(c,0,a,0,r,d-a,t,n)
  }
  if(far)return
  capBase(b,dark,-.09,.021,n)
  for(let i=0;i<10;i++)b.cylinder(0x514b4c,0,-.073+i*.018,0,.0156,.003,.0156,8)
  for(const [y,h,r,c] of [[.11,.012,.016,0xe0c188],[.51,.018,.0348,0x852d22],[.537,.006,.0351,0x572a22],
    [.622,.045,.036,0x87291d],[.667,.009,.0365,0xe2cdb0],[.676,.007,.0366,0x8c3323]])
    b.cylinder(c,0,y,0,r,h,r,n)
  for(const s of [-1,1]){
    b.box(0x794729,0,.583,s*.035,.024,.047,.003)
    b.box(0xdca971,0,.583,s*.037,.011,.032,.002)
  }
}
function grenade(b,far){
  const rows=[[-.046,.024],[-.036,.034],[-.004,.039],[.021,.036],[.039,.026],[.047,.017]]
  const n=far?5:10
  for(let i=1;i<rows.length;i++){
    const [lo,r]=rows[i-1],[hi,t]=rows[i]
    b.cylinder(0x58613b,0,lo,0,r,hi-lo,t,n)
    if(!far&&i<rows.length-1)b.cylinder(0x313623,0,hi-.002,0,t+.0009,.003,t+.0007,n)
  }
  b.box(steel,0,.056,0,.024,.021,.028)
  b.box(0x9a9d8b,0,.068,.015,.022,.006,.053)
  b.box(steel,0,.034,.041,.018,.071,.006)
  if(!far){
    capBase(b,0x353825,-.046,.024,n)
    b.cylinder(0xb99044,0,.016,0,.0375,.005,.0366,10)
    // The thin pull ring is a single, double-sided ribbon at hand LOD.
    const pt=(i,r)=>[.015,.044+Math.sin(i*Math.PI/6)*r,-.017+Math.cos(i*Math.PI/6)*r]
    for(let i=0;i<12;i++){
      const p=pt(i,.017),q=pt(i+1,.017),r=pt(i+1,.014),t=pt(i,.014)
      b.quad(0xd1d2c2,p,q,r,t);b.quad(0xd1d2c2,t,r,q,p)
    }
  }
}
export function handheld(id,far){
  const b=new Batch()
  if(id===4)knife(b,far)
  if(id===5)bat(b,far)
  if(id===11){
    const c=0x9ba5a9
    b.box(steel,0,.139,0,.022,.49,.038)
    b.box(0x812d16,0,.016,0,.028,.235,.043)
    b.box(c,0,.376,0,.03,.067,.117)
    b.box(dark,0,.37,0,.032,.018,.064)
    for(const s of [-1,1])b.box(c,0,.43,.045*s,.032,.074,.032)
    if(!far){
      for(let i=0;i<8;i++)b.box(dark,0,-.076+i*.023,0,.031,.007,.045)
      b.box(0xc8cece,0,.235,.015,.025,.17,.004)
    }
  }
  if(id===9)grenade(b,far)
  return b.geometry()
}

// Each long gun has a distinct silhouette at street distance. Preserve
// those outlines when changing to the inexpensive actor LOD.
export function longGun(b,rail,grip,id,y,end,far,clip,ground){
  const compact=id===6,scope=id===8
  const finish=compact?0x363e4b:scope?0x55624e:0x965736
  const cap=compact?0x151921:scope?0x302d28:0x522d21
  const body=compact?0x303743:0x303332
  const mag=scope?0x3b4142:compact?0x252932:0x6e3c2b
  const height=scope?.075:compact?.188:.152
  const width=compact?.035:.065,lean=scope?.006:compact?.013:-.029
  if(clip||far||ground){
    const base=clip?0:-.116
    grip(mag,.032,height,width,0,.051-height*.5,base,lean)
    if(!far){
      grip(cap,.037,.01,width+.003,0,.055-height,base+lean)
      for(const s of [-1,1])for(let i=-1;i<=1;i++)
        grip(steel,.002,height*.74,.003,s*.016,.05-height*.5,base+i*width*.275+.12*lean,lean*.74)
      b.box(compact?0x4480a5:scope?0x656e60:0xc07e39,0,.065-height,base+lean,.034,.016,width+.001)
    }
    if(clip)return
  }
  const front=compact?-.259:scope?-.42:-.377
  b.box(body,0,y-.012,-.056,.051,.076,.238)
  rail(steel,y,end,-.125,.027,.027)
  rail(finish,y,front,-.161,.067,.077)
  if(compact){
    b.box(cap,0,y+.021,-.088,.055,.029,.335)
    b.box(steel,0,y-.006,.105,.024,.02,.119)
    b.box(body,0,y-.044,.167,.031,.102,.016)
    rail(dark,y,end,end+.066,.049,.049)
  }else{
    b.box(finish,0,y-.018,.153,.045,.044,.198)
    grip(finish,.051,.093,.132,0,y-.036,.223,.022)
    grip(cap,.054,.107,.026,0,y-.04,.292,.022)
    if(scope){
      b.box(body,0,y+.048,-.044,.035,.038,.153)
      rail(dark,y+.089,-.238,.073,.042,.042)
      rail(0x45473c,y+.089,-.282,-.191,.069,.069)
    }else{
      rail(body,y+.037,-.338,-.082,.04,.031)
      b.box(dark,0,y+.017,end+.083,.014,.064,.021)
    }
  }
  if(far)return
  // The rear plate, cheek piece and sights take up much of the picture
  // at eye level. Give these parts the same depth as the fore-end.
  if(!compact){
    rail(scope?0x393e34:0x784329,y+.008,.088,.267,.048,.019)
    grip(0x222326,.051,.094,.007,0,y-.04,.307,.022)
    for(let i=0;i<6;i++)b.box(0x414244,0,y-.078+i*.014,.329-i*.0029,.045,.003,.004)
    for(const s of [-1,1]){
      b.box(0x948f81,s*.018,y+.01,.215,.004,.004,.007)
      b.box(steel,s*.024,y-.044,.262,.006,.007,.007)
    }
  }
  rail(0x101419,y,end-.001,end,.019,.019)
  for(const s of [-1,1]){
    b.box(steel,.026*s,y+.008,-.074,.003,.012,.135)
    b.box(dark,.028*s,y+.01,-.081,.004,.014,.067)
    for(const z of [-.013,-.156,.027])b.box(0x979884,.026*s,y-.012,z,.003,.007,.007)
    for(let i=0;i<(compact?5:7);i++){
      const z=front+.016+i*(compact?.017:.028)
      b.box(cap,.031*s,y+.009,z,.004,.012,.011)
      b.box(cap,.03*s,y-.013,z,.003,.013,.012)
    }
    if(!compact)b.box(cap,.025*s,y-.003,.217,.004,.017,.084)
  }
  if(scope){
    const h=y+.089
    rail(0x39464d,h,-.285,-.28,.059,.059)
    rail(0x223739,h,.093,.097,.043,.043)
    rail(0x3e5a65,h,.097,.098,.034,.034)
    rail(0x1e313a,h,.098,.0985,.021,.021)
    b.box(0x80a7af,-.007,h+.009,.0985,.011,.003,.001)
    for(const [z,d,r] of [[-.29,.019,.072],[-.189,.012,.058],[-.116,.016,.051],[.004,.018,.051],[.026,.067,.056]])
      rail(0x191d21,h,z,z+d,r,r)
    rail(0x608791,h,-.291,-.29,.052,.052)
    b.cylinder(steel,0,h,-.055,.019,.036,.019,10)
    b.cylinder(dark,0,h+.033,-.055,.02,.015,.02,10)
    b.box(dark,.04,y,-.021,.038,.014,.019)
    rail(0x24292c,y,end,end+.081,.04,.04)
    for(const z of [-.39,-.365,-.34])rail(0xaba187,y,z,z+.012,.071,.081)
    for(const s of [-1,1])b.box(dark,.024*s,y-.047,-.306,.011,.014,.222)
  }else if(compact){
    for(let i=0;i<7;i++)b.box(0x545d62,0,y-.08+i*.012,.175,.026,.004,.003)
    for(let i=0;i<10;i++)b.box(steel,0,y+.043,-.232+i*.027,.049,.008,.012)
    b.box(dark,0,y+.055,-.231,.015,.029,.016)
    for(const s of [-1,1]){
      b.box(dark,s*.011,y+.055,.025,.01,.029,.016)
      b.box(0xcfc288,s*.011,y+.066,.034,.004,.004,.002)
    }
    b.box(0xe4c89e,0,y+.071,-.222,.008,.007,.005)
    for(const s of [-1,1])b.box(steel,.027*s,y-.032,-.004,.004,.008,.114)
  }else{
    rail(body,y,end,end+.05,.041,.041)
    rail(steel,y+.026,-.426,-.332,.023,.021)
    b.box(steel,0,y+.035,-.054,.04,.024,.209)
    b.box(body,0,y+.049,-.152,.026,.015,.092)
    b.box(dark,0,y+.059,-.141,.03,.012,.019)
    for(const s of [-1,1])b.box(steel,.009*s,y+.046,end+.083,.004,.018,.014)
    for(const z of [-.332,-.317])rail(0x3f4339,y,z,z+.009,.071,.086)
  }
}
