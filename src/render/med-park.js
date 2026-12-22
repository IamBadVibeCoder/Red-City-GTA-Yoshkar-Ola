import {parkMemorial,parkFire,tank,gun} from '../geo/medvedevo.js'
import {Wall,lathe,oval,tube} from './masonry.js'
import {display,plume} from './memorial.js'

const granite=0x5e5956,stone=0xb6aea0,lead=0x373c3c,black=0x252928
const warm=0xd2c3ad,ash=0xa7a29a,olive=0x525d45,gilt=0xc39c56
const coat=0x535454,bronze=0x64625c

function tablet(w,k,detail){
  const u=k*7.116
  w.box(stone,u,1.406,-.819,7.489,2.822,.587)
  const p=w.point(k*3.371,2.801,-.51),q=w.point(k*10.86,2.801,-.51),t=w.point(k*3.371,4.087,-.51)
  w.batch.quad(stone,p,q,t,t)
  w.batch.quad(warm,t,q,[q[0],q[1],q[2]-.583],[t[0],t[1],t[2]-.583])
  w.rect(lead,u,1.637,-.421,6.918,1.904)
  w.box(granite,u,.393,-.343,7.429,.207,.739)
  if(!detail)return
  for(let i=0;i<6;i++)w.rect(0x9e9689,u,2.63-i*.439,-.48,7.402,.016)
  for(let j=1;j<12;j++){
    const a=3.383+.614*j,h=3.927-.103*j
    w.rect(0xa19788,k*a,h*.5,-.478,.012,h-.064)
  }
  // Individually modelled low-relief standards on the two dark plaques.
  for(let j=0;j<7;j++){
    const x=u+(j-3)*.755,y=1.417+.061*Math.cos(j*11)
    const cap=j===3?1.631:1.021+.131*(j%3)
    w.bar(0x716e67,[x-.113*k,.884,-.39],[x+.212*k,.884+cap,-.39],.029,4)
    w.ring(0x747169,x,y+.407,-.375,.113,0,6)
    w.batch.quad(0x757571,w.point(x-.173,y+.254,-.38),w.point(x+.133,y+.311,-.38),
      w.point(x+.219,y-.351,-.38),w.point(x-.172,y-.366,-.38))
    w.bar(0xa49d89,[x-.094,y+.077,-.348],[x+.249,y+.243,-.348],.019,4)
    w.rect(0x6a6b63,x,.862,-.387,.658,.023)
  }
  for(const a of [-1,1])for(let i=0;i<7;i++)w.rect(ash,u+3.038*a,1.688+i*.078,-.384,.522-.061*(i%3),.028)
}

function figures(w,detail){
  const n=detail?9:5
  const arm=(c,a,b,r,t)=>tube(w.batch,c,w.point(...a),w.point(...b),r,t,n)
  // Two quiet figures share one cast base. Angular folds simplify at range.
  for(const k of [-1,1]){
    const x=k*.411,l=k===1,h=l?4.493:4.162
    for(const i of [-1,1]){
      const a=x+i*.207
      w.box(lead,a,1.299,.142+i*.116,.321,.372,.61)
      arm(coat,[a,1.305,.098],[x+i*.185,2.724,.061],.161,.231)
    }
    lathe(w,l?coat:bronze,x,1.286,0,[[l?.593:.012,.454,.416],[1.317,.392,.319],
      [h-2.297,.483,.383],[h-1.989,.526,.338],[h-1.809,.238,.211]],n)
    arm(coat,[x,3.346,.057],[x-.027*k,h-.303,.108],.244,.163)
    const face=x-.059*k
    oval(w,bronze,face,h-.216,.131,.217,.289,.231,n)
    if(l){
      w.cylinder(coat,face,h-.044,.124,.262,.111,.184,n)
      w.box(lead,face,h-.059,.356,.342,.052,.203)
      w.box(lead,x,2.726,.064,.827,.095,.688)
      w.box(bronze,x,2.715,.437,.145,.116,.048)
    }else{
      lathe(w,coat,face,h-.524,.094,[[0,.312,.206],[.341,.251,.211],[.507,.214,.22],[.633,.04,.05]],n)
    }
    if(detail){
      w.box(lead,face,h-.231,.356,.049,.097,.083)
      w.rect(lead,face,h-.34,.343,.094,.021)
      for(const i of [-1,1])w.rect(lead,face+i*.078,h-.172,.354,.085,.037)
      for(let j=-2;j<3;j++){
        const a=x+.152*j,t=l?1.89:1.348
        arm(j%2?coat:bronze,[a,t,.42-.028*j*j],[x+j*.106,2.668,.344-.018*j*j],.056,.025)
      }
    }
  }
  arm(bronze,[-.799,3.311,.116],[-.947,2.725,.271],.181,.119)
  arm(bronze,[-.947,2.725,.271],[-.218,3.021,.441],.121,.109)
  arm(lead,[.825,3.622,.005],[.925,2.595,.101],.178,.123)
  arm(lead,[.073,3.637,.01],[-.621,3.529,.103],.14,.122)
  oval(w,bronze,-.223,3.042,.467,.137,.077,.077,n)
  oval(w,bronze,.915,2.515,.113,.108,.146,.094,n)
  arm(coat,[.921,2.597,.227],[.851,1.124,.281],.056,.056)
}

function eternalFire(b,group){
  const f=new Wall(b,parkFire.x,parkFire.z,parkMemorial.angle)
  f.box(0x82766c,0,.076,0,3.59,.195,2.996)
  f.box(warm,0,.203,0,3.402,.099,2.852)
  const corner=i=>f.point(Math.cos(i*Math.PI/5)*(i%2?.678:1.219),.268,Math.sin(i*Math.PI/5)*(i%2?.678:1.219))
  for(let i=0;i<10;i++){
    const t=f.point(0,.588,0)
    b.quad(i%2?gilt:0xe5c898,corner(i),corner(i+1),t,t)
  }
  f.cylinder(gilt,0,.469,0,.229,.101,.237,14)
  f.cylinder(black,0,.573,0,.204,.023,.215,14)
  if(group)return plume(group,f.point(0,1.064,0))
}
function carriage(b,detail){
  const f=new Wall(b,gun.x,gun.z,gun.angle)
  f.box(ash,0,.084,0,5.331,.184,3.213)
  f.box(granite,0,.23,0,5.15,.146,2.957)
  for(const k of [-1,1]){
    const z=k*.799
    tube(b,black,f.point(-.344,.791,z-.119),f.point(-.344,.791,z+.119),.486,.486,12)
    f.ring(olive,-.344,.791,z+.134*k,.322,0,9)
    f.ring(0x3c4437,-.344,.791,z+.151*k,.119,0,9)
    f.bar(olive,[-.309,.793,z*.613],[1.939,.354,z*1.217],.083,5)
    f.box(olive,1.981,.385,z*1.217,.334,.14,.192)
  }
  f.box(olive,-.367,.992,0,.647,.368,1.141)
  f.box(olive,-.709,1.281,0,.088,.744,1.338)
  f.bar(olive,[.567,1.129,0],[-2.997,1.59,0],.086,8)
  if(detail){
    f.bar(olive,[.476,1.164,0],[-1.385,1.443,0],.113,8)
    f.bar(black,[-2.935,1.587,0],[-3.05,1.603,0],.106,8)
    f.box(0x637052,.36,1.125,0,.504,.315,.295)
  }
}

export function medVictory(batch,group){
  const w=new Wall(batch,parkMemorial.x,parkMemorial.z,parkMemorial.angle)
  const detail=!!group
  w.box(0x978b7d,0,.084,.631,22.036,.199,6.652)
  for(let step=0;step<6;step++){
    const width=7.966-.62*step
    w.box(0x81796f,0,.218+.152*step,.123,width,.166,5.156-step*.478)
    w.box(ash,0,.291+.152*step,.124,width+.032,.031,5.208-step*.478)
  }
  w.box(lead,0,1.132,0,2.658,.185,1.947)
  w.box(0x958777,0,.034,4.784,14.578,.102,2.325)
  w.box(0xc3b3a5,0,.097,4.716,14.662,.046,2.343)
  for(const k of [-1,1])tablet(w,k,detail)
  figures(w,detail)
  if(detail)for(let i=0;i<16;i++){
    const x=-1.118+.151*i,z=1.521+.076*Math.sin(i),y=.98+.052*Math.sin(i*3)
    w.bar(0x486144,[x,y,z],[x+.29,y+.028,z+.364],.013,4)
    w.cylinder(i%3?0x9c302a:0xc34a32,x,y,z,.057,.086,.093,6)
  }
  display(batch,tank,false)
  carriage(batch,detail)
  return eternalFire(batch,group)
}
