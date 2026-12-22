import {Wall} from './masonry.js'
import {bays,course} from './grade-bands52.js'
import {venueWall,doors,steps,glint,caption} from './venue-parts.js'
import {residenceSeed} from './home-lights.js'

const ivory=0xeeeae0,ink=0x383331,steel=0x858886,glass=0x657173
const ochre=0xcfa26b,umber=0x745440,butter=0xe6bf7d,tile=0xa44930
const slate=0x57595b,lemon=0xf5c11f
const frame=(g,b,e,detail)=>venueWall(g,b,detail,e)
function pane(w,u,y,d,width,h,n=2){
  w.rect(ivory,u,y,d,width,h)
  glint(w,u,y,d+.015,width-.122,h-.125,glass)
  for(let i=1;i<n;i++)w.rect(ivory,u+width*(i/n-.5),y,d+.026,.056,h)
  w.rect(ivory,u,y+h*.286,d+.027,width,.064)
  w.box(steel,u,y-h*.5,d+.054,width+.056,.053,.172)
}
function ac(w,x,y,d){
  w.box(0xcacbc3,x,y,d+.146,.826,.571,.302)
  w.ring(0x65696b,x-.096,y,d+.301,.23,0,12)
  for(let j=1;j<5;j++)w.ring(0xa6a59f,x-.096,y,d+.307,.046*j,.046*j-.012,12)
  w.rect(0x616d77,x+.287,y,d+.302,.156,.064)
}
function name(w,title,y,depth,width,bg,fg='#fff8e6',x=0,h=.468){
  caption(w,x,y,depth,width,h,title,bg,fg)
}
function tapSign(w,x,y,d,width,base='#282527'){
  w.box(ink,x,y,d-.065,width+.055,.605,.113)
  // Both colours share one atlas cell to keep the middle kerning intact.
  caption(w,x,y,d,width,.574,'Пивтека',(c,a,b)=>{
    c.save()
    c.translate(a,b)
    c.fillStyle=base
    c.fillRect(0,0,256,64)
    c.font='900 51px "Roboto Condensed Variable",sans-serif'
    c.textAlign='left'
    c.textBaseline='middle'
    const left=c.measureText('ПИВ').width,span=left+c.measureText('ТЕКА').width
    const scale=Math.min(239/span,2.77/width)
    c.translate(128-span*scale*.5,34)
    c.scale(scale,1)
    c.fillStyle='#ff4026'
    c.fillText('ПИВ',0,0)
    c.fillStyle='#ffb929'
    c.fillText('ТЕКА',left,0)
    c.restore()
  })
}
function label24(w,x,y,d){
  w.ring(ink,x,y,d,.273,0,16)
  w.ring(0xd94e29,x,y,d+.003,.272,.247,16)
  name(w,'24',y,d+.009,.374,'#222','#ffe25b',x,.264)
}
function baumana(w,b,e,i,detail,face,g){
  const L=e.length,H=b.h,jamb=new Wall(g.use('district'),e.x,e.z,e.angle)
  const street=i===7||i===0
  const n=Math.max(2,Math.round(L/3.36)),span=L/n
  const low=street?4.05:3.37,rise=(H-low)/8
  const holes=b.doors.map(d=>d.pivteka63||d.porch).filter(p=>p?.i===i)
  const left=i===7||i===5
  for(let j=0;j<n;j++){
    const u=(j+.5)*span,glazed=j%6===1||j%6===2
    const c=glazed?umber:j%6===0||j%6===4?tile:ochre
    face(jamb,glazed||c===tile?0:1,c,u,(H+low)*.5,0,span,H-low)
    const colonnade=i===0&&u<8.05||i===7&&(u<36||u>55.25)
    face(jamb,colonnade?1:0,street?(colonnade?ochre:umber):c,u,low*.5,.004,span,low)
    w.rect(0x6a483d,u,.204,.023,span,.408)
    const gap=holes.some(p=>Math.abs(p.u-u)<(p.key?2.16:1.75))
    if(street){
      w.box(0x5b483b,u,low+.02,.105,span,.159,.248)
      if(!gap&&detail)pane(w,u,1.708,.083,colonnade?1.274:1.737,2.088)
      if(colonnade){
        w.box(ochre,u-span*.5+.232,2,.099,.465,4.031,.235)
        w.box(butter,u,3.717,.119,span,.63,.227)
      }
    }else if(!gap)face(jamb,22,ivory,u,1.885,.027,1.426,1.546)
    for(let k=0;k<8;k++){
      const y=low+rise*(k+.502),d=glazed?.359:.022
      if(glazed){
        w.box(umber,u,y-.907,d*.5,span,1.164,d)
        w.box(0xb7a692,u,y-1.397,d+.015,span,.095,.102)
        if(detail)for(const sign of [-1,1])w.box(0x694e3b,u+sign*(span*.5-.062),y+.566,d*.5,.124,1.839,d)
      }
      face(jamb,20+(k+3*j+i)%9,ivory,u,y+(glazed?.413:.21),d+.023,
        glazed?span-.152:(left?1.539:1.682),glazed?1.627:1.513,.974,residenceSeed(b.id,i,j,k+1))
    }
    w.box(0xae5a39,u,H-.18,.057,span,.36,.176)
  }
  if(detail&&i===0){
    // Gas riser and dog-leg at the junction of the taller pilaster
    // and the orange pharmacy sign.
    for(const d of [6.68,6.91])w.bar(0xdcaf62,[d,1.907,.202],[d,4.926,.202],.035)
    w.bar(0xdcaf62,[5.651,1.907,.207],[6.91,1.907,.207],.037)
    w.bar(0xdcaf62,[5.651,1.907,.207],[5.651,4.926,.207],.038)
  }
  return true
}

// Steep red steel skirt on three exposed sides. The shop fronts below
// and the four roof windows above occupy the same wall in the street.
function vasileva(w,L,H,i,detail){
  const front=i===0,exposed=front||i===1||i===5,paint=0x9a3333
  const sill=3.639
  w.rect(0xc9b08c,L*.5,sill*.5,0,L,sill)
  w.rect(0x665342,L*.5,.259,.026,L,.518)
  if(!exposed){
    w.rect(paint,L*.5,(sill+H)*.5,0,L,H-sill)
    return true
  }
  const corner=(x,y,d)=>w.point(x+(x>0?d:-d),y,d)
  const a=corner(0,sill,.499),b=corner(L,sill,.499)
  const c=corner(L,H,0),d=corner(0,H,0)
  w.batch.quad(paint,a,b,c,d)
  w.box(0x713729,L*.5,sill-.022,.236,L+.973,.071,.539)
  w.box(ivory,L*.5,sill-.016,.516,L+.983,.082,.084)
  if(detail){
    for(let x=.17;x<L-.09;x+=.181)w.bar(0x79222d,[x,sill,.506],[x,H,.006],.011,4)
    for(let x=.3;x<L;x+=.657)w.rect(0xae9371,x,1.866,.035,.017,2.932)
    for(let x=0;x<L;x+=2.26)w.box(steel,x,H+.282,-.083,.035,.584,.035)
    for(const dy of [.276,.563])w.box(steel,L*.5,H+dy,-.083,L,.029,.035)
  }
  if(!front)return true
  if(detail)for(const x of [2.229,7.435,12.96,15.731])pane(w,x,1.996,.067,1.42,1.846)
  for(const x of [3.092,7.146,11.242,15.373]){
    w.box(0xd0a367,x,4.812,.263,2.016,2.404,.582)
    if(detail){
      pane(w,x,4.775,.561,1.313,1.661)
      w.box(0xae642f,x,3.743,.55,2.097,.256,.052)
    }else w.rect(glass,x,4.775,.562,1.301,1.638)
    for(const side of [-1,1]){
      const e=x+side*1.153
      w.bar(ivory,[e,5.935,.721],[x,6.178,.721],.072,5)
      w.batch.quad(0xad4a3c,w.point(x,6.181,.762),w.point(e,5.944,.762),
        w.point(e,5.944,-.053),w.point(x,6.181,-.053))
    }
    w.box(0xc29857,x,6.037,.272,1,.167,.592)
  }
  for(const u of [.31,L-.31]){
    w.bar(ivory,[u,sill,.449],[u,sill-.389,.103],.078)
    w.bar(ivory,[u,sill-.389,.103],[u,.379,.103],.073)
  }
  return true
}

export function pivtekaWall(g,b,e,i,detail,face){
  const w=frame(g,b,e,detail),L=e.length,H=b.h
  const wall=new Wall(g.use('district'),e.x,e.z,e.angle)
  if(b.id===29655)return baumana(w,b,e,i,detail,face,g)
  if(b.id===23162&&i===3){
    course(face,wall,3,0xc3a475,L,H*.5,0,H)
    bays(L,(u,l)=>{
      w.rect(0x4f342a,u,.32,.022,l,.64)
      w.rect(0x75908b,u,3.879,.021,l,.601)
      w.box(0xb72d27,u,H-.369,.071,l,.738,.171)
      if(detail)for(const x of [u-l*.5,u])w.rect(0x9e8d76,x,2.142,.019,.016,3.522)
    })
    if(detail){
      ac(w,2.492,3.469,.117)
      ac(w,12.148,3.469,.117)
      w.rect(0xcbc8bf,1.461,1.877,.04,1.42,2.85)
      pane(w,9.96,2.045,.087,4.267,2.831,4)
      doors(w,9.859,.41,.122,1.282,2.272,ivory,glass)
    }
    return true
  }
  if(b.id===6339&&i===5){
    w.rect(0xe4e1d3,L*.5,H*.5,0,L,H)
    w.rect(0x604e40,L*.5,.186,.018,L,.372)
    if(detail){
      for(let x=.104;x<L;x+=.225)w.rect(0xc9c5ba,x,1.846,.016,.028,2.916)
      pane(w,1.858,1.878,.053,2.154,1.717)
    }
    return true
  }
  if(b.mansard63)return vasileva(w,L,H,i,detail)
  if(b.id===8049&&i===3){
    for(let j=0;j<10;j++){
      const p=L/10,u=(j+.5)*p
      w.rect(0xe8c784,u,H*.5,0,p,H)
      w.rect(0x65443a,u,.507,.022,p,1.014)
      w.rect(0xd4c1a8,u,3.495,.012,p,.465)
      const width=(j===4||j===1)?0:1.747
      if(width&&detail)pane(w,u,1.78,.033,width,1.829)
      for(let k=0;k<2;k++)
        face(wall,20+(j+k)%8,ivory,u,4.722+3.267*k,.037,1.52,1.945,.94,residenceSeed(b.id,i,j,k+1))
      w.box(0xe1dbce,u,H-.27,.101,p,.397,.302)
    }
    return true
  }
  if(b.id===284&&i===10){
    face(wall,1,0xc8a067,L/2,1.571,.012,L,3.142)
    if(detail)pane(w,1.921,1.448,.12,1.84,1.792)
    // The top floors belong to the same slab. Keep the residential
    // window pattern uninterrupted above the brick entrance.
    for(let k=1;k<b.levels;k++){
      const pitch=(H-3.142)/(b.levels-1),y=3.142+(k-.5)*pitch
      face(wall,1,ochre,L*.5,y,0,L,pitch)
      for(const sign of [-1,1])face(wall,24,ivory,L*.5+sign*1.65,y,.025,1.61,1.57,.96,residenceSeed(b.id,i,sign+2,k))
    }
    return true
  }
}

function gagarina(w,p){
  const y=p.height
  w.box(slate,-.936,1.607,.084,7.955,3.213,.201)
  for(let j=0;j<11;j++)for(let k=0;k<5;k++){
    const dark=(k===1&&j%3===0)||(j<2&&k>2)
    w.rect(dark?0x494b4e:0x72787c,-4.55+j*.72,.354+.623*k,.193,.706,.608)
  }
  pane(w,1.909,1.893,.243,1.123,1.465)
  doors(w,0,y,.259,1.238,2.048,ink,glass)
  for(const s of [-1,1]){
    w.box(lemon,s*1.165,2.024,.972,.061,2.891,.065)
    w.bar(lemon,[s*p.half,y+.899,.042],[s*p.half,y+.899,p.start],.035)
    w.bar(lemon,[s*p.half,y+.899,p.start],[s*p.half,.898,p.depth],.035)
  }
  w.box(0xecc142,-.85,3.102,.635,7.523,.614,1.415)
  w.box(0xd7d1ca,-.85,2.771,.634,7.546,.09,1.423)
  tapSign(w,-.263,3.102,1.412,3.105,'#322b29')
}

export function pivtekaEntry(g,d){
  const w=frame(g,d.b,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)},true)
  const {key}=d.pivteka63,p=d.stairs,y=p?.height||.049
  if(p)steps(w,0,p,['red','gagarina','vasileva','pizhanka'].includes(key),key==='baumana'||key==='vita'?0xb9816d:0x99938c)
  else w.box(0xac9f87,0,.013,.473,2.129,.071,.951)
  if(key==='gagarina')return gagarina(w,p)
  const white=key!=='chekhova'&&key!=='antoshka'
  doors(w,0,y,.261,white?1.493:1.302,2.136,white?ivory:0x767a7b,glass)
  switch(key){
  case 'chekhova':
    pane(w,0,2.422,.224,1.327,.51)
    tapSign(w,.699,3.115,.273,3.093,'#38291f')
    break
  case 'baumana':
    w.rect(0x5d4031,0,2.92,.201,1.433,.93)
    tapSign(w,0,3.12,.337,3.249)
    break
  case 'dimitrova':
    w.box(0xd3c09b,-1.559,2.941,.226,6.786,.735,.594)
    tapSign(w,-1.563,2.94,.614,3.368,'#433227')
    name(w,'СЫРЫ  КОФЕ',2.954,.615,1.357,'#d7c19a','#7f2826',.955,.321)
    name(w,'НАПИТКИ',2.954,.615,1.212,'#d7c19a','#7f2826',-4.029,.321)
    break
  case 'vasileva':
    tapSign(w,-.392,3.237,.819,4.311)
    w.box(0x43332a,-.392,3.224,.366,4.299,.59,.731)
    w.box(0xd3c1a7,-.39,2.819,.376,4.449,.069,.778)
    break
  case 'vali':
    pane(w,-1.395,1.913,.12,1.171,2.412)
    pane(w,1.395,1.913,.12,1.171,2.412)
    pane(w,0,2.912,.207,1.526,.623)
    label24(w,2.251,2.955,.264)
    name(w,'НАЛИ ВАЛИ',1.598,.229,1.031,'#631d18','#fbad51',-1.398,.326)
    break
  case 'work':
    w.box(ink,-.573,2.915,.457,4.624,.862,.932)
    name(w,'НА РАБОТЕ',2.938,.955,3.702,'#292725','#ffce50',-.553,.573)
    label24(w,-.443,1.817,.357)
    break
  case 'red':
    for(const sign of [-1,1])w.box(umber,1.393*sign,1.554,.523,.199,3.094,1.079)
    w.box(umber,0,3.298,.512,3.195,.657,1.174)
    name(w,'Красное&Белое',3.307,1.114,3.012,'#aa1f26')
    break
  default:{
    const [label,bg,width]={
      vita:['АПТЕКА ВИТА','#bf542e',4.453],yola:['Йола-маркет','#a73425',2.751],
      ozon:['OZON','#263c75',2.433],ples:['Плёс','#594844',3.267],
      svet:['светофор','#433b32',3.526],pizhanka:['Пижанка','#2d529a',3.34],
      antoshka:['Антошка','#882722',2.677]
    }[key]
    if(key==='pizhanka')w.box(0x204895,0,3.112,.252,3.334,.518,.55)
    name(w,label,y+2.538,key==='pizhanka'?.541:.359,width,bg,'#fff7ed',0,.523)
    break
  }
  }
}
