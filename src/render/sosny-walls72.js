import {edge} from '../geo/blocks.js'
import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'
import {venueWall,caption,steps,doors} from './venue-parts.js'
import {equipment,panes} from './arrival-parts.js'
import {entrance66} from './ruem-walls66.js'
import {lesnayaWalls71} from './lesnaya-walls71.js'

const iron=0x535356,cream=0xe6d6ae,ochre=0xe6b25e,red=0xb87160
const soil=0x5c3a36,clay=0x9d5548,white=0xe7e2d6,light=0xeabf72
const green=0x446958

// The east gable in the view between numbers 14 and 16 has two grey
// service doors and a high square vent. It is not a wooden dwelling.
export function utilityWalls72(g,b,detail){
  const h=b.h
  g.use('plain').horizontal(iron,b,h-.053)
  for(let i=0;i<4;i++){
    const e=edge(b.p,i),L=e.length,m=L*.5,s=venueWall(g,b,detail,e)
    s.rect(0xbbbaba,m,h/2,0,L,h)
    s.rect(0x6d6461,m,.298,.012,L,.618)
    s.rect(0xdaa952,m,(h+3.46)*.5,.015,L,h-3.46)
    if(detail){
      for(let j=1;j<8;j++)s.rect(0xb2aba4,L*j/8,1.914,.021,.022,2.964)
      for(let j=0;j<5;j++)s.rect(0xe4b55f,m,3.588+j*.352,.023,L,.026)
    }
    if(i%2===0){
      const a=s.point(-.117,h,0),b1=s.point(m,h+1.694,0),c=s.point(L+.117,h,0)
      s.batch.quad(0xd8a75c,a,c,b1,b1)
      s.rect(0x77583b,m,h+.437,.049,1.62,1.224)
      s.rect(0x392b24,m,h+.437,.062,1.428,1.062)
      for(let j=0;j<7;j++)s.rect(0x604536,m,h-.013+j*.147,.087,1.403,.041)
      for(const x of [-.266,L+.266])s.bar(iron,[x,h-.044,.293],[m,h+1.727,.293],.109)
    }else{
      const half=edge(b.p,0).length*.5
      const pt=(u,v)=>s.point(u,h+1.694*v+.066,-half*v)
      s.batch.quad(green,pt(-.352,-.071),pt(L+.352,-.071),pt(L+.352,1.013),pt(-.352,1.013))
      s.box(iron,m,h,.239,L+.663,.157,.293)
      if(detail)for(let k=0;k<19;k++){
        const u=(k+.5)*L/19
        s.bar(0x557662,[u,h-.024,.286],[u,h+1.763,-half],.039)
      }
    }
    if(i!==0)continue
    for(const k of [-1,1]){
      const x=m+k*1.988
      s.box(iron,x,1.585,.057,2.053,3.003,.113)
      for(const j of [-1,1]){
        const u=x+j*.49
        s.rect(0x97918b,u,1.585,.128,.941,2.933)
        if(detail){
          s.box(iron,u-j*.343,1.34,.16,.053,.251,.051)
          for(let l=0;l<5;l++)s.rect(0x756f69,u,2.151+l*.108,.14,.746,.052)
        }
      }
      s.box(0x918b82,x,.12,.292,2.352,.24,.544)
      s.rect(0xefd06b,x-.36,1.83,.164,.26,.267)
    }
  }
}

function bay(w,v,face,u,width,start,b,side,cap,depth){
  const h=b.h-.17,foot=1.168+start*2.941
  if(!start){
    w.rect(0x35282a,u,.563,.107,width-.183,1.16)
    if(w.detail)w.rect(0x594444,u,.48,.139,width-.23,.11)
  }
  w.box(iron,u,foot,depth*.5,width+.013,.179,depth)
  for(const k of [-1,1]){
    const x=u+(width*.5-.098)*k
    w.box(ochre,x,(h+foot)*.5,depth*.5,.204,h-foot,depth+.019)
    w.box(cream,x+k*.092,h*.5+.042,depth+.081,.069,h-.112,.097)
  }
  for(let f=start;f<5;f++){
    const y=1.168+2.941*f
    for(let j=-1;j<2;j++){
      const W=(width-.288)/3,x=u+j*W,n=residenceSeed(b.id,side,Math.floor(x*3),f)
      const tone=f===0?0xc48265:(n%9===1?0xcc9065:0xd9a95d)
      face(v,1,tone,x,y+.596,depth+.058,W+.03,1.195)
      w.rect(n%13===1?0xb7b09c:white,x,y+2.017,depth+.071,W+.014,1.701)
      face(v,20+n%10,n%17?0xd4d7da:0x9ca5a5,x,y+2.019,depth+.096,W-.106,1.545,.88,n)
      if(w.detail){
        w.rect(white,x,y+2.025,depth+.126,.051,1.62)
        if(n%7===1)w.rect(white,x-.26*W,y+2.368,depth+.129,W*.49,.054)
      }
    }
    w.rect(cream,u,y+.063,depth+.128,width,.071)
    w.rect(cream,u,y+1.155,depth+.138,width,.112)
  }
  w.box(cap,u,h+.015,depth*.55,width+.168,.122,depth+.238)
}

function arch(w,b,u,depth){
  const h=b.h
  w.rect(clay,u,h-.113,depth,3.241,.396)
  w.arch(red,u,h-.128,depth+.003,3.531,1.049,.849,10)
  w.ring(clay,u,h-.132,depth+.027,1.821,1.668,14,0,Math.PI,.635)
  w.arch(0xca8b62,u,h-.246,depth+.043,2.857,.946,.892,12)
  w.rect(0x834c42,u,h+.176,depth+.065,1.628,.412)
  w.rect(0xbe7755,u,h+.173,depth+.087,1.436,.316)
}

function glass(w,v,face,b,i,u,f,W=1.48){
  const y=3.012+2.94*f,seed=residenceSeed(b.id,i,Math.floor(u*2),f)
  w.rect(white,u,y,.117,W+.098,1.628)
  face(v,20+seed%10,0xeee7d8,u,y,.138,W,1.514,.94,seed)
  if(!w.detail)return
  w.rect(white,u,y,.161,.051,1.527)
  if(W>1.92)for(const d of [-1,1])w.rect(white,u+d*.287*W,y,.162,.042,1.527)
  w.box(0xd6c9b5,u,y-.816,.166,W+.212,.088,.137)
  if(f>0&&seed%21===0)equipment(w,u+W*.318,y-1.189,.251,.557)
}

function chimney(w,b,u){
  const top=b.h+2.76
  w.box(0x9e543f,u,top-1.226,-4.873,.776,2.45,.827)
  w.box(0x472e29,u,top-.226,-4.873,.876,.155,.926)
  w.box(iron,u,top,-4.873,.904,.088,.935)
}

// The roofline and the narrow paired loggias are visible from the bend at
// the northern corner. The two shops sit under the end stacks, on different walls.
function northFront(w,v,b,face,shop){
  const u=shop.ruem66.u,cap=b.sosny72.cap,h=b.h
  // The corner has its own raised brick return and four short roof
  // slopes. The hip below it continues onto both wings of the house.
  w.box(red,3.015,h+.412,-2.951,6.042,1.083,5.942)
  w.box(cream,3.015,h+.824,-2.951,6.144,.103,6.061)
  w.box(iron,3.015,h+.965,-2.951,6.546,.132,6.399)
  const tip=w.point(3.018,h+2.883,-2.94)
  const corners=[[-.225,.249],[6.253,.249],[6.253,-6.152],[-.225,-6.152]]
    .map(([u,d])=>w.point(u,h+1.011,d))
  for(let i=0;i<4;i++){
    const a=corners[i],c=corners[(i+1)%4]
    w.batch.quad(cap,a,c,tip,tip)
    if(w.detail)w.bar(0x637868,[i===0||i===3?-.225:6.253,h+1.032,i<2?.249:-6.152],
      [3.018,h+2.885,-2.94],.043)
  }
  w.arch(clay,2.117,h+.13,.087,1.766,.701,.292,10)
  w.arch(0x744a45,2.117,h+.14,.129,1.066,.389,.262,10)
  const piers=[18.354,36.574,u-3.927]
  for(const [j,x]of piers.entries()){
    w.rect(red,x,8.982,.061,3.737,15.281)
    w.box(ochre,x,h+.414,-.809,3.606,2.127,1.869)
    w.box(red,x,h+.491,.129,2.329,1.951,.163)
    w.box(iron,x,h+1.516,-.804,3.81,.132,2.013)
    w.arch(0x935953,x,h+.032,.244,1.573,.789,.133,10)
    w.arch(0x64484a,x,h+.054,.246,1.122,.543,.098,10)
    for(const k of [-1,1]){
      const t=x+3.927*k,store=j===2&&k===1
      bay(w,v,face,t,3.948,store?1:0,b,3,cap,.971)
      w.rect(light,x+1.648*k,9.698,.097,.192,13.858)
    }
    for(let f=0;f<5;f++){
      if(f)w.rect(0xbb8761,x,1.664+f*2.941,.091,2.291,1.293)
      glass(w,v,face,b,3,x,f,1.329)
    }
    chimney(w,b,x-2.332)
    if(w.detail){
      chimney(w,b,x-3.498)
      const t=x-4.477
      for(const k of [-1,1]){
        w.box(cap,t+.242*k,h+1.318,-3.589,.403,2.124,.411)
        w.box(0x786457,t+.242*k,h+2.434,-3.589,.487,.096,.517)
      }
      if(!j)w.bar(iron,[t,h+1.22,-3.12],[t-.318,h+4.223,-3.12],.046)
    }
  }
  for(const x of [8.263,10.786,25.945,28.882,43.978,46.94,62.855]){
    for(let f=0;f<5;f++){
      if(!f&&x<11)continue
      if(f&&x===62.855)continue
      glass(w,v,face,b,3,x,f)
    }
  }
  bay(w,v,face,4.114,4.467,1,b,3,cap,.971)
  w.box(0x653421,3.634,2.137,.135,4.502,2.612,.241)
  panes(w,3.634,2.074,.271,3.991,1.908,0xc0ad8e,0x697869)
  w.box(0x305b3e,3.634,3.389,.355,5.697,.763,.483)
  w.rect(0x462e27,8.464,2.036,.117,2.875,3.244)
  if(w.detail){
    caption(w,3.634,3.386,.612,5.326,.556,'МАГАЗИН У ДОМА','#305b3e','#ffe9b9')
    equipment(w,9.943,2.72,.167)
    for(const k of [-1,1])w.rect(0x9e6352,8.464+k*1.387,2.078,.158,.206,3.293)
    w.rect(0xb38868,62.76,3.342,.166,1.794,.564)
    caption(w,62.762,3.346,.192,1.716,.511,'ЛЕСНАЯ 14','#ecd9c0','#483f46')
    equipment(w,61.479,4.631,.229)
  }
  entrance66(w,shop)
}

// Small sheet-metal covers over the basement windows.
function cellar(w,u){
  const x=.784,d=.691
  w.box(0x523435,u,.332,d/2,2*x,.639,d)
  const p=(a,b)=>w.point(u+a,.732-b*.46,b)
  w.batch.quad(0x8c4337,p(-x,.03),p(x,.03),p(x,d),p(-x,d))
  w.bar(0x9c5e51,[u-x,.444,d],[u+x,.444,d],.068)
}

export function sosnyWalls72(g,b,e,i,detail,face){
  const L=e.length,l=L/2,h=b.h
  const stairs=b.porches.filter(p=>p.i===i)
  const street=b.id===21043,cap=b.sosny72.cap
  const shop=b.doors.find(d=>d.ruem66?.i===i)
  if(stairs.length)return lesnayaWalls71(g,b,e,i,detail,face)
  const w=venueWall(g,b,detail,e),v=new Wall(g.use('district'),e.x,e.z,e.angle)
  const n=Math.max(2,Math.round(L/3.311)),step=L/n
  for(let j=0;j<n;j++){
    const u=(j+.5)*step
    for(let k=0;k<5;k++)face(v,1,k?ochre:red,u,(k+.5)*h/5,.002,step+.003,h/5+.017)
  }
  w.rect(soil,l,.572,.018,L,1.181)
  w.rect(red,l,3.589,.022,L,.903)
  for(const y of [2.023,3.787,4.132,7.094,10.031,12.964])
    w.rect(cream,l,y,.027,L,.1)
  w.box(iron,l,h-.051,.077,L+.219,.154,.241)
  if(L<16.8){
    for(const j of [1,-1]){
      const u=l+j*(l-1.951)
      w.rect(0xc8855b,u,(h+4.064)/2,.049,1.713,h-4.064)
      w.rect(cream,u+j*.789,(h+4.069)/2,.067,.078,h-4.064)
    }
    if(street&&i===1){
      for(let f=1;f<5;f++)glass(w,v,face,b,i,6.057,f,1.94)
      if(detail)equipment(w,2.22,2.951,.226)
      entrance66(w,shop)
    }
    return
  }
  // An exposed brick plinth continues below the hanging glass stacks.
  // Stair and shop openings split the regular upper-storey rhythm.
  if(street&&i===3)return northFront(w,v,b,face,shop)
  if(b.id===23205&&i===0){
    for(const y of [1.451,1.849,2.245,2.682,3.061])w.rect(0xd0a463,l,y,.058,L,.117)
    if(detail)for(const x of [22.25,54.14,67.18])cellar(w,x)
  }
  const stations=street?[10.424,27.174,43.775,61.25]:
    [L*.137,L*.381,L*.619,L*.863]
  const uShop=shop?.ruem66.u
  for(const [j,u]of stations.entries()){
    const width=street?7.04:7.85
    const store=shop&&Math.abs(u-uShop)<.1
    bay(w,v,face,u,width,store?1:0,b,i,cap,.971)
    if(detail&&j%2===0)chimney(w,b,u-2.316)
  }
  const spans=[0,...stations,L]
  for(let j=0;j<spans.length-1;j++){
    const from=spans[j]+(j?3.994:0),to=spans[j+1]-(j===spans.length-2?0:3.994)
    const span=to-from
    if(span<1.871)continue
    const centre=(from+to)/2
    if(span>7.23){
      w.rect(red,centre,10.038,.052,3.314,11.947)
      for(const k of [-1,1])w.rect(light,centre+k*1.603,10.038,.056,.17,11.95)
      for(let f=1;f<5;f++)w.rect(clay,centre,1.748+2.94*f,.061,2.261,.788)
      arch(w,b,centre,.079)
    }
    const count=span>7.23?3:span<6.852?1:2
    for(let k=0;k<count;k++){
      const u=from+(k+.5)*span/count
      for(let f=0;f<5;f++){
        if(!f&&shop&&(Math.abs(u-uShop)<8.45||u<7))continue
        glass(w,v,face,b,i,u,f,count===1&&span>3.9?1.976:1.398)
      }
    }
  }
  if(street&&i===2){
    w.box(0x542a24,4.523,3.02,.261,3.681,.64,.195)
    panes(w,4.52,2.067,.168,1.941,1.278,white,0x8e9ba2)
    if(detail){
      caption(w,4.523,3.024,.374,3.541,.562,'ПИВТЕКА','#542a24','#ffc970')
      equipment(w,2.12,2.778,.207)
    }
  }
  if(shop?.ruem66.key==='rodina'){
    const u=uShop,H=shop.stairs.height
    steps(w,u,shop.stairs,true)
    w.rect(iron,u,H+1.191,.127,2.738,2.453)
    panes(w,u-.697,H+1.186,.153,.864,1.955,0x694331,0x393e3d)
    doors(w,u+.547,H,.167,1.297,2.308,0x5c3928,0x8d8982,1)
    w.box(cream,u+.549,H+2.106,.198,1.266,.215,.131)
    w.rect(clay,u+3.448,1.112,.037,.337,2.532)
    w.rect(0x38582c,u+6.751,2.366,.169,2.663,1.673)
    w.rect(0x628e46,u+6.751,2.366,.183,2.543,1.553)
    w.box(0x37603a,u+6.799,3.349,.182,5.336,.695,.211)
    if(detail){
      caption(w,u+6.799,3.347,.302,5.146,.552,'МАГАЗИН У ДОМА','#37603a','#f7f6d5')
      caption(w,u+1.771,2.53,.152,.722,.253,'РОДИНА','#356235','#f5e1c4')
      equipment(w,u+4.916,4.118,.283)
      for(let j=0;j<4;j++)w.rect(0x7d913b,u+6.123+j*.41,2.4,.205,.052,1.263)
    }
  }else if(shop)entrance66(w,shop)
}

export function electricWalls72(g,b,detail){
  const h=b.h
  g.use('plain').horizontal(0x5b5752,b,h)
  for(let i=0;i<4;i++){
    const e=edge(b.p,i),s=venueWall(g,b,detail,e),L=e.length,m=L/2
    s.rect(0xccc6b1,m,h/2,.006,L,h)
    s.rect(0x807566,m,.157,.021,L,.341)
    s.box(0x99978c,m,h-.226,.064,L+.25,.244,.193)
    s.box(0x635e51,m,h-.038,.143,L+.325,.128,.352)
    if(detail){
      for(let j=2;j<34;j++)s.rect(0xc0bda9,m,j*.197,.023,L,.017)
    }
    for(const k of i===0?[-1,1]:i===3?[0]:[]){
      const x=m+(k?k*1.019:1.142)
      s.box(0x353533,x,1.639,.073,1.847,3.311,.123)
      for(const j of [-1,1]){
        const u=x+j*.427
        s.rect(j>0?0x284691:0x274185,u,1.297,.143,.837,2.401)
        s.rect(0x5c4540,u,2.924,.144,.841,.659)
        if(!detail)continue
        for(let l=0;l<6;l++)s.rect(0x80665a,u,2.669+l*.095,.169,.797,.025)
        s.box(iron,u+j*.326,1.226,.19,.082,.183,.092)
        if(j>0)s.rect(0xf9d579,u,1.711,.197,.167,.16)
      }
    }
    if(i===3&&detail){
      s.box(iron,1.061,4.489,.098,.519,.378,.235)
      for(let j=0;j<3;j++){
        s.box(0x423e37,1.109+j*.32,5.183,.173,.108,.27,.39)
        s.bar(iron,[1.109+j*.32,5.177,.273],[1.109+j*.32,3.66,.273],.027)
      }
    }
  }
}

// Concrete braces beside the blue transformer doors and opposite the
// nursery gate. The overhead cable stays above the access lane.
export function sosnyPoles(g,within,detail){
  const poles=g.world.sites.sosny72?.poles
  if(!poles)return
  const concrete=0xa69b8a,metal=0x5d5244
  for(const [j,{pole:p,foot:q}]of poles.entries()){
    if(!within(p.x,p.z))continue
    const a=Math.atan2(q.z-p.z,q.x-p.x),l=Math.hypot(q.x-p.x,q.z-p.z)
    const w=new Wall(g.use('plain'),p.x,p.z,a)
    w.box(concrete,0,3.911,0,.226,7.884,.221)
    w.bar(concrete,[l,.014,0],[.045,7.186,0],.142,4)
    for(const y of [6.821,7.29,7.654])w.box(metal,0,y,0,.336,.087,1.097)
    if(!detail)continue
    for(const k of [-1,1])for(const y of [6.88,7.34,7.713])
      w.cylinder(0x443b32,0,y,k*.411,.073,.135,.062,5)
    w.box(0x635444,0,1.41,0,.253,.202,.253)
    w.box(0x7f6f5c,0,.307,0,.293,.653,.274)
    const end=poles[j+1]?.pole
    if(!end)continue
    const dy=end.z-p.z,dx=end.x-p.x,d=Math.hypot(dx,dy)
    const span=new Wall(w.batch,p.x,p.z,Math.atan2(dy,dx))
    for(const k of [-1,1]){
      const at=t=>[t*d,7.668-.092*d*t*(1-t),k*.193]
      for(let i=0;i<10;i++)span.bar(0x393430,at(i/10),at((i+1)/10),.027,4)
    }
  }
}
