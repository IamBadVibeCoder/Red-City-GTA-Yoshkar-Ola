import {label,plane,panel,stock} from './retail-base.js'
import {white,coal,iron,lobby,transom,cladding} from './shop-signs.js'

// 99A, Karla Marksa. The kiosk expands into a fluted, shallow blue cornice.
// Keep the original uneven nineteen sides instead of replacing its outline
// with a circle. Only the wrapped cladding extends beyond the footprint.
export function crepe(w){
  const {g,b,detail}=w,cream=0xe7dcb6,blue=0x284fa0
  const p=b.p,n=p.length/2,ring=[]
  const a=Array.from({length:n},(_,i)=>plane(g,b,i,detail))
  const at=(i,h,q)=>{
    const A=a[(i+n-1)%n],B=a[i%n],k=q/Math.max(.5,1+A.cos*B.cos+A.sin*B.sin)
    return [p[2*(i%n)]-(A.sin+B.sin)*k,h,p[2*(i%n)+1]+(A.cos+B.cos)*k]
  }
  const band=(i,h,y,r,t,c)=>{
    w.batch.quad(c,at(i,h,r),at((i+1)%n,h,r),at((i+1)%n,y,t),at(i,y,t),undefined,.87)
  }
  for(const [i,f] of a.entries()){
    const W=f.width,door=i===17
    band(i,0,2.573,0,0,0x645e4b)
    const glass=door||[0,2,4,6,9,10,12,13,16,18].includes(i)
    if(glass){
      f.rect(0x5b625b,0,1.341,.021,W+.026,2.664)
      if(!door){
        stock(f,0,.052,W-.112,.121,2.452,5)
        for(const y of [.137,1.168,2.112,2.414])f.rect(white,0,y,.098,W-.015,.074)
        f.box(white,-W*.5,1.236,.047,.124,2.422,.144)
      }
    }else{
      band(i,0,2.45,.013,.719,cream)
      for(const j of [i,(i+1)%n]){
        // Close both ends of a flared pier where the glass is recessed.
        w.batch.quad(0xdac99a,at(j,0,0),at(j,0,.017),at(j,2.457,.735),at(j,2.456,-.019))
      }
      if(detail)for(let j=1;j<=4;j++){
        const d=.013+.706*j/5
        band(i,.49*j,.49*j+.019,d+.007,d+.012,0xb6ab8b)
      }
    }
    band(i,2.431,2.443,0,.723,0x927c62)
    band(i,2.442,2.949,.722,.858,cream)
    band(i,2.948,3.319,.858,.927,blue)
    band(i,3.316,3.768,.927,1.032,cream)
    band(i,3.767,3.838,1.032,1.043,0xa9a18b)
    band(i,3.838,3.822,1.043,-.196,0xb2ac9e)
    if(detail){
      w.batch.quad(0xaaa588,at(i,2.448,.73),at(i,2.45,.694),at(i,3.777,1.018),at(i,3.777,1.049))
    }
    const p0=at(i,3.821,0)
    ring.push(p0[0],p0[2])
  }
  w.batch.horizontal(0x8e8d83,{p:ring},3.821)
  lobby(w,5,1.721,2.375)
  // The tenant name follows the OSM listing. Lettering is an interpretation.
  w.box(blue,0,3.127,1.037,3.416,.388,.246)
  label(w,0,3.137,1.178,2.798,.347,'Блин Бери','#234d8e',true)
  if(detail){
    label(w,.462,1.747,.313,.351,.268,'Открыто','#804733')
    w.rect(0xc7a643,0,3.048,1.19,.084,.012)
    const sky=a[10]
    sky.box(0x9ba4a7,0,4.104,-1.33,.945,.594,1.117)
    for(const z of [-1.688,-.971])sky.cylinder(0x656159,0,4.344,z,.147,.513,.169,8)
  }
}

function tile(w,lo,hi){
  w.rect(0xbc837e,(lo+hi)*.5,1.588,.14,hi-lo,3.158)
  const n=Math.max(2,Math.round((hi-lo)/1.047))
  const width=(hi-lo)/n
  for(let i=0;i<8;i++){
    const y=.112+i*.401
    w.rect(0xdfb2a1,(lo+hi)*.5,y,.148,hi-lo,.027)
    if(w.detail)for(let j=0;j<n;j++)
      w.rect(0xdcb7a3,lo+(j+(i%2?.547:.082))*width,y+.197,.149,.023,.383)
  }
}
function motif(w,u,y,d,width){
  const n=Math.ceil(width/.228)
  for(let i=0;i<n;i++){
    const [x,t,z]=w.point(u+width*((i+.5)/n-.5),y,d)
    const e=.041
    w.batch.quad(0xa6372e,[x-w.cos*e,t,z-w.sin*e],[x,t-e,z],[x+w.cos*e,t,z+w.sin*e],[x,t+e,z])
  }
}
export function pod(w,s){
  const {lo,hi}=s,rust=0x87262d
  cladding(w,lo,hi,.014,6.447,0xf9ebe0,3)
  tile(w,lo,hi)
  w.rect(0x704739,(lo+hi)*.5,.193,.162,hi-lo,.401)
  const x=-2.845
  w.arch(0xb87569,x,.223,.171,3.277,4.833,1.518,12)
  w.arch(white,x,.275,.189,2.817,4.597,1.413,12)
  w.arch(0x505664,x,.338,.195,2.547,4.391,1.261,12)
  w.box(white,x,2.573,.209,.101,4.337,.075)
  for(const h of [1.476,2.703,3.402])w.rect(white,x,h,.24,2.649,.082)
  for(const u of [1.993,5.916]){
    transom(w,u,.16,1.477,.712,2.653,5,white)
    transom(w,u, .149,1.409,3.971,5.852,9,white)
    if(w.detail)for(let i=-3;i<=3;i++)w.rect(coal,u+i*.193,1.672,.239,.023,1.957)
  }
  lobby(w,5,1.262,2.373,rust)
  panel(w,61,3.846,1.495,.173,1.965,1.402)
  w.box(rust,2.786,2.879,1.059,8.497,.101,1.961)
  w.box(white,2.776,2.991,1.078,8.478,.194,1.925)
  w.box(rust,4.117,3.113,2.028,5.832,.839,.158)
  w.rect(white,4.117,3.113,2.119,5.744,.775)
  label(w,4.115,3.117,2.131,5.151,.486,'Кафе   Подкогольная','#903034',true)
  if(w.detail){
    for(const y of [2.786,3.443])motif(w,4.117,y,2.128,5.649)
    motif(w,-.031,2.965,2.046,2.374)
  }
  for(const u of [1.267,2.714,4.161,5.608,6.981])w.box(rust,u,1.429,1.945,.061,2.809,.061)
  for(const h of [.172,1.042])w.box(iron,4.137,h,1.945,5.729,.052,.059)
  if(w.detail)for(let j=1;j<34;j++)w.rect(coal,1.268+.168*j,.601,1.954,.019,.817)
  w.box(0x867977,.014,.053,1.322,1.682,.108,2.406)
  w.box(0x9d8e88,.014,.032,2.646,1.782,.061,.266)
}
