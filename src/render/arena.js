import {hallTitle,hallFence} from './druzhba-gate44.js'
import {gymAxis,gymPosts} from '../geo/druzhba-gate44.js'
import {ice,icePosts} from '../geo/venues.js'
import {panel} from './retail-base.js'
import {venueWall,flank,caption,doors,steps,pavement,glint} from './venue-parts.js'

const white=0xe6e5dc,grey=0xaaaeb2,roof=0x9fb0bd,blue=0x135792,frame=0x154776,
  dark=0x0f2d53,nickel=0x949695,accent=0x194171,halfPi=Math.PI/2

function panels(w,l,r,h,d,tone,n){
  w.rect(tone,(l+r)/2,h/2,d,r-l,h)
  w.rect(0x434344,(l+r)/2,.258,d+.015,r-l,.526)
  if(!w.detail)return
  for(let i=0;i<=n;i++)w.rect(grey,l+(r-l)*i/n,h/2+.24,d+.021,.026,h-.47)
  for(let i=1;i<=9;i++)w.rect(0x9ca6a8,(l+r)/2,.478+i*1.013,d+.024,r-l,.023)
}
// The two halls have matching glazed returns but different long elevations.
// The rink is blue below the clerestory. Along the boulevard it is silver.
function side(w,k,gym=false){
  const half=gym?55.194:49.536,base=gym?0xa9bbc9:0x1b5498
  const p=half*2
  w.rect(base,0,4.997,.035,p,10.05)
  w.rect(0x424e59,0,.25,.047,p,.5)
  w.rect(white,0,6.59,.055,p,4.95)
  w.box(nickel,0,10.198,.033,p+.265,.151,.409)
  const n=gym?12:11,L=p/n
  for(let i=0;i<n;i++){
    const u=-half+L*i,x=u+L/2
    if(i>0&&i<n-1){
      w.rect(frame,x,6.612,.076,L,3.124)
      const m=w.detail?5:3
      for(let j=0;j<m;j++)glint(w,u+L*(j+.5)/m,6.608,.086,L/m-.054,3.002,0x679abb)
      w.rect(frame,x,6.991,.111,L,.068)
    }else w.rect(base,x,6.59,.079,L,4.953)
    if(!w.detail)continue
    for(let j=1;j<=6;j++)w.rect(gym?0x90a7bb:0x195191,u+L*j/6,2.31,.069,.019,3.607)
    for(const y of [1.32,2.44,3.56])w.rect(gym?0x90a7bb:0x195191,x,y,.078,L,.025)
    w.cylinder(0x899da7,u,.452,.147,.079,9.793,.073,6)
    w.box(0x808d96,u,.52,.201,.18,.16,.297)
    if(Math.abs(u)>3&&i%2===0){
      w.box(frame,u,3.091,.193,.556,.142,.258)
      w.rect(0xffeed9,u,3.056,.335,.436,.079)
    }
  }
  if(gym)return
  if(k===1){
    w.rect(frame,-19.338,3.553,.091,5.796,6.844)
    w.rect(0x919a9f,-19.338,3.323,.124,5.377,6.546)
    for(let i=0;i<14;i++)w.rect(0x687a84,-19.338,.263+i*.443,.153,5.387,.032)
    w.box(blue,-19.338,6.918,.424,6.77,.237,1.134)
    return
  }
  w.box(blue,0,2.227,.146,7.638,4.369,.157)
  w.rect(white,0,2.153,.244,7.086,3.969)
  doors(w,0,.151,.299,2.89,2.48,frame,0x688594)
  for(const u of [-2.339,2.339]){
    w.rect(frame,u,1.642,.28,1.236,1.657)
    panel(w,10,u,1.642,.309,1.098,1.558,0x85c0dd)
    w.rect(blue,u,1.982,.333,1.137,.057)
  }
  w.box(grey,0,.073,.374,3.174,.161,.747)
  w.box(frame,0,2.721,.792,6.653,.189,1.193)
  w.rect(0x2d67a6,0,2.712,1.413,6.665,.159)
  w.box(accent,0,3.494,.251,5.85,.877,.192)
  caption(w,0,3.49,.359,5.776,.809,'ЛЕДОВЫЙ ДВОРЕЦ','#174d88')
  caption(w,-3.176,2.163,.321,.642,.316,'55А','#134478')
  for(const k of [-1,1])w.bar(nickel,[k*2.849,2.758,1.318],[k*2.849,3.068,.183],.038,5)
}
function hallRoof(w,gym){
  const r=gym?18.794:19.076,centre=gym?.88:.463,back=gym?-116.04:-100.008
  const H=u=>10.252+2.015*(1-((u-centre)/r)**2)
  const at=(u,d)=>w.point(u,H(u),d)
  const n=w.detail?20:10
  for(let i=0;i<n;i++){
    const l=centre+r*(i*2/n-1),h=l+2*r/n
    w.batch.quad(roof,at(l,back),at(l,-8.401),at(h,-8.401),at(h,back))
    for(const d of [back+.081,-8.464])w.batch.quad(grey,at(l,d),at(h,d),w.point(h,9.846,d),w.point(l,9.846,d))
    if(w.detail)w.bar(0xa6a7a5,[l,H(l),back+.099],[l,H(l),-8.448],.041,4)
  }
  w.box(roof,centre,10.715,-4.983,2*r,.151,8.113)
}
function front(w,gym){
  for(const side of [-1,1]){
    const X=gym?(side<0?-13.994:14.683):side===-1?-14.171:14.668
    panels(w,X-4.72,X+4.72,10.811,-.984,white,8)
    w.rect(blue,X,10.129,-.861,9.453,1.533)
    w.rect(blue,X+side*3.414,5.287,-.858,2.616,10.623)
    w.rect(blue,X-side*4.227,5.287,-.875,.977,10.623)
    w.rect(blue,X,1.094,-.804,9.432,1.168)
    w.box(white,X,3.798,.687,9.446,.567,3.566)
    w.box(blue,X,9.815,-1.031,9.537,1.721,.113)
  }
  w.box(blue,0,4.977,-1.401,20.44,10.081,.906)
  w.box(white,0,3.77,.637,20.281,.561,3.671)
  w.box(0xececeb,0,1.94,-.422,19.667,3.611,.879)
  w.rect(0x143368,0,1.119,.043,19.672,1.061)
  w.rect(0x222e39,0,.289,.076,19.674,.543)
  const n=18,L=19.041/n,H=5.626
  for(let i=0;i<n;i++){
    const u=(i+.5-n/2)*L
    const d=.363-1.157*(u/9.517)**2
    const f=flank(w,u,d,Math.atan(-2.314*u/9.517**2))
    const len=L/Math.cos(w.angle-f.angle)
    f.rect(blue,0,6.975,.001,len+.01,6.22)
    glint(f,0,6.882,.04,len-.036,H,0x217bc4)
    f.rect(frame,len*.5,6.882,.089,.056,H)
    for(const y of [5.159,5.726,6.701,7.264,8.405,8.926])f.rect(frame,0,y,.104,len+.002,.054)
    f.rect(0x185193,0,9.922,.105,len+.006,.59)
    if([1,5,12,16].includes(i)){
      for(const k of [-1,1])f.rect(0x204371,k*(len*.5-.068),7.824,.139,.047,1.071)
      f.rect(0x17467a,0,8.341,.144,len,.059)
    }
  }
  for(const u of [-7.453,-4.341,-1.386,1.386,4.341,7.453]){
    if(Math.abs(u)<2)doors(w,u,.522,.117,2.43,2.646,dark,0x496483)
    else{
      w.rect(frame,u,2.085,.073,1.706,1.319)
      panel(w,11,u,2.088,.099,1.599,1.209,0x536e87)
      w.rect(dark,u,2.15,.122,.043,1.211)
    }
  }
  w.rect(0xf0cd48,.784,1.796,.19,.198,.185)
  for(const u of gym?gymPosts:icePosts){
    w.cylinder(white,u,.014,2.117,.231,3.572,.23,10)
    w.cylinder(grey,u,-.032,2.117,.254,.188,.254,10)
  }
  steps(w,0,w.b.doors.find(d=>gym?d.id===900:d.osm===1634896824).landing,gym)
  for(const k of [-1,1]){
    w.cylinder(grey,k*3.574,.492,.71,.097,.385,.196,7)
    w.cylinder(0x534d3f,k*3.574,.877,.71,.174,.009,.174,7)
    w.rect(dark,k*3.324,2.825,.151,.72,.258)
  }
  hallTitle(w,gym)
  caption(w,3.324,2.824,.178,.72,.247,gym?'55':'55 А','#154f92')
}
export function arena(g,b,detail){
  const gym=b.venue==='gymnastics'
  const w=venueWall(g,b,detail,gym?gymAxis:ice)
  hallRoof(w,gym)
  hallFence(g,b,detail,gym)
  front(w,gym)
  if(gym){
    w.box(0xa7bacc,.815,4.989,-60.659,37.215,10.047,110.59)
    w.box(0xb9c6d6,.471,8.804,-5.868,37.673,3.751,9.39)
    w.box(0x46638b,.422,2.044,-3.12,37.689,4.111,4.211)
    for(const k of [-1,1]){
      const f=flank(w,k>0?19.561:-18.36,-60.659,-halfPi*k)
      side(f,k,true)
      const v=-k*57.393
      f.box(blue,v,5.291,0,4.522,10.75,.209)
      for(const y of [5.401,8.343]){
        f.rect(frame,v,y,.113,2.77,1.973)
        for(let i=-1;i<2;++i)glint(f,v+i*.895,y,.129,.842,1.89,0x729ba7)
        f.rect(dark,v,y+.491,.149,2.73,.049)
      }
    }
    panels(flank(w,.954,-115.98,Math.PI),-18.545,18.596,10.219,.003,0xaabfce,26)
    return
  }
  w.box(0xdde1e0,.488,4.998,-50.511,37.802,10.024,98.295)
  w.box(white,.488,8.842,-5.794,37.731,3.753,9.081)
  const d=b.doors[0],left=venueWall(g,b,detail,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  side(left,-1)
  side(flank(w,19.402,-50.517,-halfPi),1)
  panels(flank(w,.492,-99.729,Math.PI),-18.912,18.912,10.219,.003,0xe7e2d9,27)
  pavement(w,-18.845,3.137,19.625,3.137,10.251)
  pavement(w,-19.772,-58,-19.772,7.119,3.265,0xcac1b2,-.01)
  pavement(left,-3.847,2.604,3.839,2.604,5.646,0xe6decb,-.003)
  for(const z of [4.526,7.036])pavement(w,-18.477,z,19.361,z,.212,0x9c7969,-.002)
}
