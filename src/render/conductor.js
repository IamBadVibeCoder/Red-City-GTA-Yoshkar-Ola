import {Wall,lathe,tube} from './masonry.js'

// Fixed sculptural housing commissioned in 2026. A custom model only.
// Impact handling, stop behaviour, save format and hit shape use barrier.
export function baton(b,part=null){
  const red=0x9d3026,skin=0xc99468,edge=0xdcae86,shadow=0x9d7355
  const w=new Wall(b,0,0,0)
  if(part!=='arm'){
    w.box(red,-1.827,.515,0,.323,1.034,.322)
    w.box(0x501e17,-1.826,1.029,0,.346,.069,.364)
    w.box(0xcbbbad,-1.827,.071,0,.373,.126,.379)
    for(const k of [-1,1])w.box(0x39211d,-1.833,.831,k*.168,.211,.116,.016)
    w.box(0x242727,1.628,.452,-.123,.088,.914,.126)
    w.box(0x252928,1.628,.903,-.123,.182,.123,.179)

  }
  if(part==='base')return
  // Sleeve and pale cuff, oriented along the barrier's own axis.
  const profile=new Wall(b,0,0,0)
  profile.point=(y,u,z=0)=>[u,1.037+y,z]
  lathe(profile,0x272d33,0,0,0,[[-1.851,.194],[-1.659,.226],[-1.284,.181]],8)
  lathe(profile,0xe6e1d8,0,0,0,[[-1.302,.184],[-1.211,.181]],8)
  lathe(profile,skin,0,0,0,[[-1.228,.168],[-1.072,.174,.159,-.008],[-.834,.205,.211,.041],
    [-.598,.171,.196,.016],[-.446,.1,.152,-.012],[-.435,.041,.117,-.027]],10)
  const digit=(tone,a,m,d,r)=>{
    tube(b,tone,a,m,r,r*.874,7)
    tube(b,tone,m,d,r*.874,r*.643,7)
  }
  for(let i=0;i<3;i++){
    const x=-.506-i*.112
    digit(i%2?shadow:skin,[x,.999,-.026],[x-.014,.802+i*.023,-.122],
      [x-.007,.918+i*.022,-.23],.072)
  }
  // The thumb and index finger meet just above the baton.
  digit(edge,[-.922,1.099,-.187],[-.587,.956,-.237],[-.311,.938,-.182],.094)
  digit(edge,[-.801,1.219,-.074],[-.451,1.141,-.088],[-.233,1.012,-.141],.072)
  tube(b,0xf2eee3,[-.746,.978,-.151],[1.913,.976,-.127],.046,.017,8)
}
