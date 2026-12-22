import {caption,doors,steps,venueWall} from './venue-parts.js'
import {texture,glazing} from './suburb-venues41.js'

const white=0xe7e2db,blue=0x2d5a80,iron=0x453e37,claret=0x7d3938,cream=0xe8caaa
const sides=[-1,1]

// The clinic and Kuyar post office use different elevations on all sides.
// In the taller mixed-use blocks leave the existing upper floors intact.
function surgery(w,L,H,i){
  texture(w,L,H,0xc5786a)
  w.rect(0xa5655d,L/2,.287,.022,L,.58)
  for(const y of [.72,1.3,2.88,3.35])w.rect(cream,L/2,y,.024,L,.138)
  w.box(white,L/2,H-.075,.115,L,.169,.302)
  for(const k of sides){
    const u=L/2+(L/2-.186)*k
    w.rect(cream,u,2.154,.031,.286,3.182)
    if(w.detail){
      w.cylinder(0x966350,u,.21,.103,.057,H-.28,.057,6)
      w.bar(0x966350,[u,.21,.103],[u,.107,.316],.057)
    }
  }
  const spans=i===0?[9.019,11.921,14.73]:i===2?[2.044,5.25,8.483,11.78,14.879]:[3.144,7.618]
  for(const u of spans){
    w.rect(cream,u,1.965,.044,1.716,1.89)
    glazing(w,u,1.95,.069,1.322,1.68,2,white,0xd7cec5,11)
    if(w.detail)for(let k=-2;k<=2;k++)
      w.rect(0xb8a9a0,u+k*.233,1.947,.118,.016,1.631)
  }
}

function surgeryPorch(w,d,h){
  const c=0x8e5144,roof=0x738a7b
  // Gabled canopy over the two supports, with a closed white soffit.
  w.box(white,0,3.507,.98,4.717,.576,2.013)
  const l=w.point(-2.358,3.79,1.989),r=w.point(2.358,3.79,1.989),p=w.point(0,4.697,1.989)
  w.batch.quad(white,l,r,p,p)
  for(const s of sides){
    w.box(white,1.98*s,2.151,1.59,.131,2.384,.131)
    w.box(c,1.98*s,.753,1.59,.179,.919,.179)
    w.bar(white,[0,4.742,2.059],[s*2.514,3.771,2.059],.091,6)
    w.batch.quad(roof,w.point(0,4.742,2.042),w.point(0,4.742,-1.34),
      w.point(s*2.534,3.771,-1.34),w.point(s*2.534,3.771,2.042))
  }
  w.rect(white,0,h+1.092,.07,1.518,2.284)
  w.rect(0x512e28,0,h+1.079,.088,1.369,2.159)
  w.rect(0x39211d,.236,h+1.08,.097,.022,2.153)
  w.box(0xb69970,.028,h+1.093,.138,.062,.357,.065)
  caption(w,0,h+2.435,.099,1.96,.288,d.tenants[0].name,'#5e3a32')
  caption(w,1.16,1.834,.089,.51,.322,'45А','#70473e')
  // The walking surface and rail collisions use the same end points.
  const a=d.stairs.half,b=a+d.clinicRamp.depth
  const p0=.887-d.clinicRamp.half,p1=.887+d.clinicRamp.half
  const pt=(u,z)=>w.point(a+u*(b-a),h*(1-u),z)
  w.batch.quad(0xd89286,pt(0,p1),pt(1,p1),pt(1,p0),pt(0,p0))
  w.batch.quad(0xb26b60,w.point(a,0,p1),w.point(b,0,p1),pt(1,p1),pt(0,p1))
  for(const z of [p0,p1]){
    for(const y of [.419,.85])w.bar(claret,[a,h+y,z],[b,y,z],.032)
    for(let i=0;i<=24;i++)w.cylinder(claret,a+(b-a)*i/24,h*(1-i/24),z,i%4?.013:.027,.864,undefined,5)
  }
}
function villagePost(w,L,H,i){
  const pine=0x9b8067
  texture(w,L,H,pine,4)
  w.rect(0x695a4c,L/2,.181,.024,L,.376)
  w.box(blue,L/2,H-.081,.138,L,.152,.318)
  for(const u of [.113,L-.113])w.rect(0xb8b3a5,u,H/2,.033,.194,H)
  const openings=i===0?[2.21,5.462,8.038,13.814]:i===2?[2.441,7.918,12.987]:[L*.5]
  for(const u of openings){
    w.rect(blue,u,1.883,.047,1.677,1.823)
    glazing(w,u,1.834,.066,1.291,1.528,2,white,0x899897,9)
    w.box(blue,u,2.82,.115,1.821,.121,.207)
    if(w.detail)for(let j=-2;j<=2;j++)w.rect(iron,u+j*.211,1.83,.106,.019,1.546)
  }
}
function bluePorch(w,d,h){
  // The available photograph only shows the vestibule and postbox.
  const ochre=0xb9a358
  w.box(blue,0,h+1.273,.139,2.083,2.546,.247)
  w.box(0x416580,0,h+2.553,.446,2.258,.213,1.04)
  w.rect(ochre,.129,h+1.109,.271,1.157,2.224)
  for(let i=-5;i<=5;i++)w.rect(0x99884b,.129+i*.096,h+.498,.281,.012,.97)
  for(const s of sides){
    const u=.129+s*.243
    w.rect(0x736638,u,h+1.513,.286,.442,1.027)
    w.rect(0x3f4544,u,h+1.513,.298,.408,.978)
    w.rect(0xd9d3bb,u-.043,h+1.55,.309,.185,.327)
  }
  w.box(iron,.544,h+.948,.324,.131,.037,.081)
  w.box(0x32669c,-.861,h+1.074,.379,.465,.604,.293)
  w.rect(0x283a4b,-.862,h+1.217,.532,.332,.048)
  w.rect(white,-.858,h+.99,.534,.211,.086)
  for(let j=0;j<3;j++)w.rect(0xddd8c5,-.711,h+1.604+j*.227,.283,.277,.194)
  caption(w,0,h+2.578,.977,2.091,.318,d.tenants[0].name,'#274f80')
  if(d.tenants[1])caption(w,1.275,1.722,.123,.988,.264,d.tenants[1].name,'#923486')
  caption(w,-1.244,2.067,.12,.354,.266,'28','#264775')
}
function kiosk(w,L,H,i,k){
  const zven=k==='zven',oak=k==='corner'
  const c=zven?0x9f4339:oak?0xb7af81:0x527859
  texture(w,L,H,zven?0x897c70:oak?0xe1d6b3:0xc2cec1,zven?1:5)
  w.rect(0x62584d,L*.5,.24,.026,L,.484)
  w.rect(c,L*.5,H-.213,.03,L,.438)
  w.box(0xb8b7ab,L*.5,H-.042,.068,L,.088,.173)
  if(zven){
    for(const y of [.913,2.72])w.rect(cream,L*.5,y,.04,L,.09)
    if(i===1)glazing(w,1.291,1.795,.071,1.702,1.488,2,white,0xe5ddd3,16)
    else if(L>8)for(const u of [L*.273,L*.727])glazing(w,u,1.887,.07,2.121,1.418,3,white)
  }else if(oak&&i===3||!oak&&i===2){
    for(const u of oak?[5.304,8.159]:[2.251,9.33])
      glazing(w,u,1.818,.063,2.46,1.867,3,white,0xdfd7cf,16)
  }else if(L>6)glazing(w,L*.574,1.895,.07,2.179,1.26,3,white)
}

export function frontierElevation(g,b,e,i,detail){
  const k=b.frontierShell
  const w=venueWall(g,b,detail,e)
  if(k==='fap')surgery(w,e.length,b.h,i)
  else if(k==='kuyarMail')villagePost(w,e.length,b.h,i)
  else kiosk(w,e.length,b.h,i,k)
}

function display(w,d,k,h){
  const zven=k==='zven',ozon=k==='pickup',mail=k==='mail',hall=/Hall$/.test(k)
  const medical=k==='kuyarFap',oak=k==='corner'
  const c=zven||k==='green'?0xa12e2e:mail||ozon?0x19579f:hall?0x415766:oak?0x89503c:0x33644c
  const bg='#'+c.toString(16)
  const title=d.tenants[0].name,number=d.tenants[0].addr.split(', ').at(-1)
  const width=hall?3.124:zven?3.854:medical||ozon?2.176:3.014
  const top=h+2.32,canopy=hall||medical?1.202:.824
  w.rect(c,0,h+1.111,.146,1.948,2.313)
  doors(w,0,h,.156,1.821,2.226,white,0xc3c3ae)
  w.box(iron,0,top-.116,canopy*.5,width,.117,canopy)
  w.box(c,0,top+.138,canopy,width,.484,.063)
  if(zven){
    w.box(0xf1ba46,0,top-.108,canopy,width,.058,.081)
    caption(w,.217,top+.263,canopy+.039,2.467,.167,'Мясокомбинат',bg)
    caption(w,.225,top+.079,canopy+.041,2.762,.234,title,bg)
    w.ring(0xffc64a,-1.485,top+.132,canopy+.057,.215)
    w.ring(c,-1.485,top+.132,canopy+.063,.141)
  }else caption(w,0,top+.127,canopy+.05,width-.038,.396,title,bg)
  caption(w,-1.182,2.063,.244,.421,.261,number,'#264e7a')
  if(d.tenants[1])caption(w,0,top+.481,canopy+.052,width,.271,d.tenants[1].name,'#f3e5cd','#302823')
  if(hall){
    w.box(0x56493a,1.193,1.474,.167,.441,.683,.083)
    for(let i=0;i<3;i++)w.rect(0xe4d9b7,1.192,1.699-i*.215,.217,.34,.177)
  }
  if(medical){
    w.rect(0x158963,1.204,1.948,.18,.495,.494)
    for(const s of sides)w.rect(white,1.204,1.948,.193,s>0?.332:.096,s>0?.096:.332)
  }
}
export function frontierEntry(g,d){
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  const k=d.frontierUnit,h=d.stairs.height
  steps(w,0,d.stairs,d.stairs.count===3&&k!=='fap',k==='fap'?0xc98779:k==='kuyarMail'?0xbc9273:0xaaa79c)
  if(k==='fap')surgeryPorch(w,d,h)
  else if(k==='kuyarMail')bluePorch(w,d,h)
  else display(w,d,k,h)
}
