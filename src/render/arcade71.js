import {pharmacyRamp,pharmacyRails} from '../geo/arcade71.js'
import {residenceSeed} from './home-lights.js'
import {Wall} from './masonry.js'
import {panel} from './retail-base.js'
import {caption,doors,steps,venueWall,flank} from './venue-parts.js'
import {course} from './grade-bands52.js'

const ivory=0xebebe0,cement=0x938f86,slate=0x433e40,amber=0xd4a15f,brick=0xbc6445
function pane(w,u,y,v,width,h,n=2,bars=false){
  w.rect(ivory,u,y,v,width,h)
  panel(w,8+Math.floor(u+20)%6,u,y,v+.014,width-.15,h-.139,0xc0caca)
  for(let i=1;i<n;i++)w.rect(ivory,u+(i/n-.5)*width,y,v+.036,.055,h)
  if(!w.detail)return
  w.box(0xd2ccc1,u,y-h/2,v+.044,width+.086,.052,.171)
  if(bars)for(let k=1;k<width*5;k++)w.rect(0x696768,u-width/2+.196*k,y,v+.073,.023,h)
}
function mainFlight(w,d){
  const u=d.arcade71.u,{height:h,shift,start:a,depth:b,count:n,half}=d.stairs
  const p=shift+half
  w.box(cement,u,h*.5,shift,2*a,h,half*2)
  doors(w,u,h,.081,1.48,2.073,ivory)
  const span=(b-a)/n
  for(let k=0;k<n;k++){
    const x=u+a+(k+.5)*span,y=h*(1-k/n)
    w.box(0x766e65,x,y*.5-.013,shift,span+.002,y+.026,half*2)
    if(w.detail)w.box(0xb9b2a1,x,y-.02,shift,span+.032,.04,half*2+.018)
  }
  for(const z of [p,shift-half]){
    for(const v of [.472,.925])w.bar(slate,[u+a,h+v,z],[u+b,v,z],.024)
    for(const t of [0,.5,1])w.cylinder(slate,u+a+(b-a)*t,h*(1-t),z,.024,.931,.024,5)
  }
  for(const v of [.472,.925]){
    w.bar(slate,[u-a,h+v,p],[u+a,h+v,p],.024)
    w.bar(slate,[u-a,h+v,p],[u-a,h+v,.138],.024)
  }
  w.cylinder(slate,u-a,h,p,.026,.938,.026,5)
  if(w.detail)caption(w,u,h+.401,p+.034,1.802,.744,'ЦВЕТЫ   АСТЕР','#e4deca','#386533')
}

function pharmacies(w,plus,planet){
  const u=(plus.arcade71.u+planet.arcade71.u)*.5
  const s=plus.stairs
  steps(w,u,s,false)
  accessibleRoute(w,u,s)
  for(const d of [plus,planet]){
    const x=d.arcade71.u,a=d===plus
    doors(w,x,s.height,.086,1.598,2.196,0xa39e8f)
    if(w.detail)caption(w,x,2.667,.144,1.359,.414,a?'8 — 20':'24 ЧАСА',a?'#385290':'#178663')
  }
  w.box(0xdbd6c6,u,3.892,2.074,7.303,.403,4.413)
  for(const x of [u-3.308,u+3.291])w.box(0xddd4c6,x,1.827,3.721,.485,3.731,.534)
  w.rect(0x704e41,u,3.779,4.296,7.347,.241)
  caption(w,u,4.073,4.328,4.859,.789,'ЭМГУДО 24','#48483b','#c4f372')
  const right=flank(w,u+3.666,2.059,-Math.PI/2)
  caption(right,0,4.012,.02,3.987,.636,'✚   АПТЕКА','#286d5c','#b2f3ee')
}

function street(w,m,i,L,face){
  const {arcade,plus,planet}=w.g.world.sites.arcade71.gates
  course(face,m,1,i===5?amber:brick,L,2.066,0,4.132)
  if(i===2||i===3||i===4)return
  course(face,m,7,0xa19b94,L,.463,.012,.936)
  for(const y of [1.414,1.876,2.339,2.802,3.229])course(face,m,1,amber,L,y,.019,.173)
  w.box(slate,L*.5,4.075,.045,L,.115,.143)
  if(i!==0)return
  for(const [x,a] of [[3.06,4.26],[9.374,4.369],[15.787,4.381],[21.149,1.751]])
    pane(w,x,2.234,.058,a,1.678,a>3?5:2)
  for(const x of [4.1,13.43,20.52,36.98,44.31])w.rect(0x595450,x,.715,.04,1.419,.278)
  if(w.detail){
    w.rect(0x633f32,6.037,3.686,.087,12.074,.133)
    for(let k=0;k<11;k++)w.rect(slate,.58+k*1.092,3.872,.097,.038,.374)
  }
  for(const [u,a,t,b,f] of [
    [13.072,4.194,'WILDBERRIES','#ede4d9','#782356'],
    [18.706,7.062,'Головные уборы','#e9dfd7','#9e2f45'],
    [23.919,3.367,'ШАРЫ','#eceae2','#9d3e51'],
    [27.393,3.592,'ЦВЕТЫ','#e5e9db','#3a7845'],
    [31.329,4.331,'СТРИЖКА ХИТ','#a82a32','#ffffff'],
    [39.123,11.169,'Аптека Плюс','#e1dfdd','#2b5297']
  ])caption(w,u,3.626,.158,a,.726,t,b,f)
  mainFlight(w,arcade)
  w.rect(0x4794a4,29.415,2.068,.064,3.447,2.242)
  if(w.detail){
    for(const [y,t] of [[2.52,'СТРИЖКА'],[1.608,'УКЛАДКА']])caption(w,29.415,y,.094,2.514,.494,t,'#478494')
    for(let i=0;i<2;i++){
      const y=2.859-i*.682
      w.box(0xdbd4c7,32.161,y,.226,.854,.593,.432)
      w.rect(0x786e64,32.077,y,.454,.491,.484)
    }
  }
  face(m,1,amber,38.94,2.084,.052,12.217,2.352)
  for(const u of [34.72,38.897,43.054])pane(w,u,2.234,.077,3.129,1.681,4)
  pharmacies(w,plus,planet)
}

function pitched(w,L){
  const pt=(u,h,d)=>w.point(u,h,d)
  const n=Math.max(2,Math.round(L/.64))
  for(let k=0;k<n;k++){
    const u=L*k/n,end=L*(k+1)/n
    w.batch.quad(k%3?slate:0x544e4c,pt(u,3.54,.777),pt(end,3.54,.777),pt(end,6.192,.002),pt(u,6.192,.002))
    if(w.detail)w.bar(0x756763,[u,3.531,.78],[u,6.195,.017],.023,4)
  }
  w.box(0x655554,L/2,3.571,.343,L,.126,.938)
  const nwin=L<10?2:4
  for(let i=0;i<nwin;i++){
    const a=L<10?3.264+i*3.377:2.368+i*4.552
    w.box(0x685e59,a,4.81,.385,1.825,2.489,.919)
    w.box(slate,a,6.043,.443,2.071,.175,1.322)
    pane(w,a,4.847,.852,1.476,1.932,2)
  }
}

function postWing(w,m,i,L,face){
  const H=w.b.h
  course(face,m,1,0xcda596,L,H/2,0,H)
  if(i===1)return
  course(face,m,7,0x776b66,L,.35,.013,.708)
  pitched(w,L)
  if(i!==2){
    for(let x=2;x<L-1.6;x+=3.824)pane(w,x,2.001,.061,2.271,1.721,3,true)
    return
  }
  const {mail}=w.g.world.sites.arcade71.gates
  const {stairs:s,arcade71:{u}}=mail
  const {start:a,height:h,half,ramp:r}=s
  steps(w,u+(half+r.edge)*.5,{...s,half:(half-r.edge)*.5},false)
  const left=u-half,right=u+r.edge
  w.box(cement,(right+left)*.5,h*.5,a*.5,right-left,h,a)
  const q=(x,y,v)=>w.point(x,y,v)
  w.batch.quad(0x857162,q(left,h,a),q(right,h,a),q(right,.012,r.depth),q(left,.012,r.depth))
  for(const x of [left,right]){
    w.batch.quad(0x716463,q(x,0,a),q(x,h,a),q(x,.012,r.depth),q(x,0,r.depth))
    for(const y of [.072,.581,.917]){
      w.bar(0x898c8b,[x,h+y,.05],[x,h+y,a],.029)
      w.bar(0x898c8b,[x,h+y,a],[x,y,r.depth],.029)
    }
    for(let k=0;k<=3;k++)w.cylinder(0x868586,x,h*(1-k/3),a+(r.depth-a)*k/3,.022,.911,.022,5)
  }
  w.rect(0x203d6b,u,h+1.068,.068,1.453,2.136)
  w.rect(0x25588c,u,h+1.104,.082,1.332,2.033)
  w.rect(0xc9a854,u+.423,h+1.529,.112,.341,.201)
  w.box(ivory,u-.31,h+1.037,.122,.043,.272,.056)
  w.box(0x828580,2.514,3.317,.892,4.72,.429,2.238)
  for(const y of [3.279,3.389,3.503])w.rect(0x494848,2.514,y,2.023,4.713,.044)
  caption(w,2.558,3.074,2.036,3.337,.309,'ПОЧТА РОССИИ','#233864')
  for(const x of [5.533,7.399])pane(w,x,1.984,.076,1.602,1.709,3,true)
  caption(w,6.456,3.18,.134,3.575,.422,'WILDBERRIES','#ceac9f','#852257')
}

function barberEntry(w,d){
  const {u}=d.arcade71,h=d.stairs.height
  steps(w,u,d.stairs)
  doors(w,u,h,.068,1.68,2.198,ivory)
  for(const s of [-1,1])w.box(0xdac6a9,u+s*2.013,1.828,.702,.527,3.659,1.522)
  w.box(0x574744,u,3.718,.853,4.769,.36,1.889)
  caption(w,u-1.116,3.739,1.819,1.928,.571,'OZON','#584645','#dae5fe')
  caption(w,u+1.044,3.739,1.82,2.263,.571,'БАРБЕР','#584645')
  if(w.detail)caption(w,u+1.412,2.622,.14,.87,.427,'ОТКРЫТО','#3d3031')
}

function apartment(w,m,i,j,k,face,x,y,v,width,h,bay=false){
  const seed=residenceSeed(w.b.id,i,j,k)
  if(w.detail)w.rect(0x958477,x,y,v+.012,width+.098,h+.096)
  face(m,(bay?30:20)+seed%10,ivory,x,y,v+.03,width,h,1,seed)
  if(!w.detail)return
  if(bay)for(const d of [-.25,0,.25])w.rect(0xece7db,x+width*d,y,v+.047,.054,h)
  if(k<4)w.box(0xd0cbc1,x,y-h*.5,v+.077,width+.061,.059,.127)
}
function flats(w,m,i,L,face){
  const h=w.b.h,low=4.129
  const blocks=i===10?11:i===12?6:3
  const pitch=L/blocks
  course(face,m,1,brick,L,low*.5,0,low)
  if(i===17){
    for(const y of [1.459,1.909,2.357,2.81,3.253])course(face,m,1,amber,L,y,.019,.191)
    course(face,m,7,0x938685,L,.456,.023,.913)
    pane(w,2.236,2.208,.067,3.211,1.671,4)
    barberEntry(w,w.g.world.sites.arcade71.gates.barber)
  }
  const height=(h-low)/8
  for(let j=0;j<blocks;j++){
    const x=(j+.5)*pitch
    const bay=(i===10?[0,1,4,5,7,8,9]:i===12?[1,2]:[]).includes(j)
    const v=bay?.394:.041
    for(let k=0;k<8;k++){
      const y=low+height*k
      const color=bay?brick:i===12&&j>2?amber:ivory
      face(m,1,color,x,y+height/2,v,pitch,height)
      const width=bay?pitch-.116:1.858
      apartment(w,m,i,j,k,face,x,y+1.792,v,width,1.663,bay)
      if(bay)w.rect(0xe4d2b2,x,y+.095,v+.011,pitch,.163)
    }
    if(!bay)continue
    for(const edge of [x-pitch/2,x+pitch/2])w.box(ivory,edge,(h+low)*.5,.191,.188,h-low,.502)
  }
}

function oraya(w,m,i,L,face){
  const pink=0xd38a77,tile=0xe0d5bf,H=w.b.h
  const side=i===2||i===5
  const piers=w.b.porches.filter(p=>p.i===i).map(p=>p.u)
  course(face,m,1,tile,L,H*.5,0,H)
  if(i===4){
    for(const x of [1.341,13.474,20.87,L-1.228])face(m,1,pink,x,H*.5,.014,2.053,H)
    for(const x of [4.525,8.314,16.912])for(let f=0;f<5;f++)
      apartment(w,m,i,Math.floor(x),f,face,x,2.121+3.073*f,.024,1.571,1.601)
    return
  }
  if(side){
    for(const x of [.921,L-.921])face(m,1,pink,x,H*.5,.014,1.842,H)
    face(m,1,pink,L*.5,H*.5,.014,.807,H)
    if(i===5)return
    const d=w.g.world.sites.arcade71.gates.notary
    const {u}=d.arcade71
    course(face,m,0,0xb7a695,L,1.605,.022,3.211)
    course(face,m,7,0x69423a,L,.366,.038,.738)
    for(const s of [-1,1]){
      const x=u+1.195*s
      w.box(0xbdaa95,x,1.748,.438,.194,3.496,.977)
      w.box(0x764d43,x,.481,1.462,.151,.958,1.116)
    }
    w.box(0x605850,u,3.491,.531,2.822,.151,1.463)
    steps(w,u,d.stairs,true)
    doors(w,u,d.stairs.height,.08,1.388,2.29,slate)
    caption(w,u,3.213,1.273,2.726,.676,'НОТАРИУС','#663736')
    if(w.detail)caption(w,u-1.947,3.698,.055,.73,.363,'68','#183c75')
    return
  }
  course(face,m,7,cement,L,.478,.02,.953)
  for(const u of piers){
    const from=Math.max(0,u-2.441),to=Math.min(L,u+2.441)
    face(m,1,pink,(from+to)/2,H*.5,.024,to-from,H)
    for(let k=1;k<5;k++)pane(w,u,k*3.077+1.75,.066,1.068,1.526,1)
  }
  const ends=[0,...piers,L]
  for(let j=1;j<ends.length;j++){
    const a=ends[j-1]+(j===1?.438:2.564),end=ends[j]-(j===ends.length-1?.45:2.564)
    const n=Math.round((end-a)/2.914)
    for(let k=0;k<n;k++){
      const u=a+(k+.5)*(end-a)/n
      for(let f=0;f<5;f++){
        const y=2.121+3.073*f
        apartment(w,m,i,j*5+k,f,face,u,y,.024,1.571,1.601)
      }
    }
  }
  if(i===1&&w.detail)caption(w,31.716,6.937,.096,1.081,.805,'68','#184470')
}

export function arcadeWall71(g,b,e,i,detail,face){
  if(b.id===13190&&![10,12,17].includes(i))return false
  if(b.id===5901&&![0,1,2,4,5].includes(i))return false
  const fn=b.id===19132?street:b.id===13190?flats:b.id===20026?postWing:oraya
  const m=new Wall(g.use('district'),e.x,e.z,e.angle)
  fn(venueWall(g,b,detail,e),m,i,e.length,face)
  return true
}

function accessibleRoute(w,u,s){
  const pt=(x,y,d)=>w.point(u+x,y,d)
  for(const [a,b,v,end,high,low] of pharmacyRamp){
    const t=Math.max(.017,low)
    if(high===low)w.box(0x92908c,u+(a+b)*.5,high*.5-.012,(v+end)*.5,b-a,high+.022,Math.abs(end-v))
    else{
      const k=end>v?1:-1,l=k===1?a:b,r=k===1?b:a
      w.batch.quad(0xbab4a9,pt(l,high,v),pt(l,t,end),pt(r,t,end),pt(r,high,v))
      for(const x of [a,b])w.batch.quad(0x8e8881,pt(x,high,v),pt(x,t,end),pt(x,-.027,end),pt(x,-.027,v))
    }
  }
  for(const [a,b,c,d,high,low] of pharmacyRails.concat([
    [-s.half,0,-s.half,s.start,s.height,s.height],
    [-s.half,s.start,-s.half,s.depth,s.height,0]
  ])){
    const length=Math.hypot(a-c,b-d),n=Math.ceil(length/1.76)
    const col=a<0?slate:0xbabbb9
    for(const y of w.detail?[.255,.593,.929]:[.929])
      w.bar(col,[u+a,high+y,b],[u+c,low+y,d],.025,4)
    for(let i=0;i<=n;i++){
      const t=i/n
      w.cylinder(col,u+a+(c-a)*t,high+(low-high)*t,b+(d-b)*t,.023,.936,.023,4)
    }
  }
}
