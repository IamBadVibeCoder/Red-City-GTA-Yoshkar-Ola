import {square,squarePosts,squareSeats,statue,flowerBeds} from '../geo/academic-square.js'
import {Wall,lathe,oval} from './masonry.js'
import {caption,venueWall,pavement} from './venue-parts.js'
import {bronze,brass,iron} from './academic-base.js'
import {nationalStage} from './shketan.js'
import {mariUniversity,volgaUniversity} from './universities.js'

const granite=0xa58372,shade=0x735145,trim=0xc19f87
function lamp(w,u,d){
  const c=0x43433f
  w.cylinder(c,u,.005,d,.104,4.274,.064,5)
  if(w.detail){
    w.cylinder(iron,u,.018,d,.178,.483,.142,6)
    w.cylinder(brass,u,.417,d,.147,.084,.144,6)
    w.cylinder(c,u,3.664,d,.132,.428,.114,5)
  }
  for(const k of [-1,1]){
    const x=u+.641*k
    if(w.detail){
      w.bar(c,[u,3.861,d],[x,4.391,d],.037,4)
      w.bar(c,[u,4.091,d],[x,4.277,d],.031,4)
      w.cylinder(iron,x,4.366,d,.171,.089,.174,5)
      w.cylinder(0xfee8bd,x,4.458,d,.161,.312,.219,5)
      w.cylinder(c,x,4.779,d,.254,.198,0,5)
    }else{
      w.bar(c,[u,3.975,d],[x,4.519,d],.052,3)
      w.cylinder(0xfee8bd,x,4.451,d,.174,.379,.217,4)
      w.cylinder(c,x,4.811,d,.241,.179,0,4)
    }
  }
}

function bed(w,u,d,L){
  w.box(0xb9a689,u,.065,d,L,.107,.923)
  w.box(0x624326,u,.104,d,L-.13,.069,.817)
  w.box(0x5d662f,u,.211,d,L-.164,.174,.718)
  if(!w.detail)return
  const n=Math.floor(L/.258)
  for(let i=0;i<n;i++){
    const x=u+L*((i+.5)/n-.5)
    const y=.365+Math.sin(i*1.186)*.072
    const z=d+.215*(i%2?1:-1)
    const c=i%3?0xbe4734:0xf0af32
    w.batch.quad(c,w.point(x-.119,.158,z-.118),w.point(x+.119,.195,z+.118),
      w.point(x+.165,y+.067,z+.117),w.point(x-.165,y+.033,z-.117),undefined,.318)
    w.batch.quad(c,w.point(x-.091,.152,z+.126),w.point(x+.091,.156,z-.126),
      w.point(x+.128,y+.079,z-.146),w.point(x-.128,y+.032,z+.146),undefined,.317)
    w.batch.quad(i%3?0xd95939:0xf5c556,w.point(x,y,z-.166),w.point(x-.186,y+.075,z),
      w.point(x,y+.046,z+.166),w.point(x+.186,y+.072,z),undefined,.652)
  }
}

// A fixed bronze silhouette in the square, with broad folds and a plinth.
// Its large outline is retained in the medium-distance batch.
function civicMarker(w){
  w.box(shade,0,.199,0,4.233,.424,4.151)
  w.box(granite,0,.559,0,3.974,.362,3.866)
  w.box(trim,0,.778,0,3.813,.111,3.819)
  w.box(0x997662,0,3.027,0,2.413,4.359,2.188)
  w.box(granite,0,3.129,.041,2.384,4.161,2.192)
  w.box(0xae8b77,0,5.306,.011,2.559,.174,2.341)
  w.box(bronze,0,5.473,0,2.028,.168,1.486)
  if(w.detail){
    caption(w,0,3.881,1.179,1.438,.342,'Л Е Н И Н','#a58372','#342c25')
    for(let i=0;i<5;i++){
      const y=1.008+i*.814
      w.rect(0x80594b,0,y,1.157,2.398,.011)
    }
    w.ring(bronze,0,1.86,1.283,.852,.554,19)
    for(let i=0;i<12;i++){
      const a=i/6*Math.PI
      w.bar(0x4c4940,[.633*Math.cos(a),1.86+.633*Math.sin(a),1.322],
        [.864*Math.cos(a+.333),1.86+.864*Math.sin(a+.333),1.335],.078,4)
    }
  }
  for(const k of [-1,1]){
    w.box(bronze,k*.267,5.695,.03,.379,.281,.616)
    w.cylinder(bronze,k*.236,5.814,0,.156,1.007,.214,5)
  }
  lathe(w,bronze,0,6.178,0,[[0,.808,.493],[.433,.751,.477],[1.197,.528,.411],[1.904,.643,.373],
    [2.149,.493,.348],[2.25,.236,.241]],8)
  for(const k of [-1,1]){
    w.bar(bronze,[k*.464,8.118,.017],[k*.647,7.165,.186],.191,5)
    w.bar(bronze,[k*.647,7.165,.186],[k*.41,6.912,.276],.154,5)
  }
  oval(w,bronze,0,8.613,.007,.252,.359,.281,7)
}

function bust(g,p,h){
  const f=new Wall(g.use('venue'),p.x,p.z,square.angle),c=0x5d5851
  f.box(0x80675a,0,.094,0,1.361,.215,1.105)
  f.box(c,0,h*.369,0,.761,h*.694,.611)
  f.box(granite,0,h*.681,0,.868,.117,.721)
  f.rect(brass,0,1.151,.321,.567,.391)
  lathe(f,bronze,0,h*.691,0,[[0,.307,.215],[.294,.381,.221],[.438,.258,.186],[.483,.117,.122]],6)
  oval(f,bronze,0,h*.691+.63,.042,.137,.188,.161,6)
}

function centralCourt(g,b,detail){
  const w=venueWall(g,b,detail,square)
  // Connect the mapped central square, the two stair flights and the
  // cross paths. Keep the four grass islands and both adjacent streets.
  pavement(w,-1.561,19.631,-2.131,59.716,17.114,0xe2d6c6,-.012)
  pavement(w,-48.317,23.631,40.838,24.124,3.714,0xe2d6c6,-.014)
  pavement(w,-58.179,56.776,47.931,57.683,5.428,0xe7d9ca,-.011)
  pavement(w,-41.946,50.232,-42.106,57.673,9.534,0xccb39f,-.008)
  pavement(w,-13.968,4.448,-19.05,4.432,5.846,0xb7aba0,-.013)
  pavement(w,13.964,4.448,19.05,4.432,5.846,0xb7aba0,-.013)
  for(const [u,d] of squarePosts)lamp(w,u,d)
  for(const [u,d] of squareSeats)pavement(w,u-1.446,d,u+1.446,d,2.641,0xc2b7ad,-.007)
  for(const [u,d,l] of flowerBeds)bed(w,u,d,l)
  for(const k of [-1,1]){
    pavement(w,-1.29+k*8.371,23.83,-1.906+k*8.368,57.13,.263,0xcca78b,.006)
  }
  civicMarker(venueWall(g,b,detail,statue))
  bust(g,{x:131,z:261.7},2.669)
  bust(g,{x:-48.2,z:331.6},2.875)
  // Plaque on the lawn by the crescent-shaped corner of the university.
  pavement(w,-107.22,87.34,-106.79,96.31,2.053,0xd3c0ae,-.015)
}

export function academicBuilding(g,b,detail){
  if(b.academic==='vol')return volgaUniversity(g,b,detail)
  if(b.academic==='mar')return mariUniversity(g,b,detail)
  nationalStage(g,b,detail)
  centralCourt(g,b,detail)
}
