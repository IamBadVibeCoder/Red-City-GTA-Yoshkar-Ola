import {Wall} from './masonry.js'

// Covered entrances remain visible above the buried car park. The
// shutter closes the back of the recess, never the public street.
export function parkingPortals58(g,b,detail){
  const {x,z,angle,width,depth,top}=b.below58
  const w=new Wall(g.use(detail?'details':'plain'),x,z,angle)
  const half=width*.5
  for(const k of [-1,1]){
    w.box(0xb7b8ad,half*k,top*.5-.04,-depth*.5,.204,top+.08,depth+.104)
    w.box(0x696b65,half*k,.157,-depth*.5,.242,.4,depth+.12)
    if(detail)for(let j=0;j<6;j++)w.rect(j%2?0xa73d27:0xd9d4bf,half*k,.433+.277*j,.047,.175,.273)
  }
  w.box(0x686b66,0,top-.116,.118-depth*.5,width+.333,.248,depth+.367)
  w.box(0x564f43,0,top*.5-.037,-depth,width,.074+top,.171)
  w.rect(0x777d7c,0,top*.46,-depth+.089,width-.426,top*.878)
  w.box(0xb5b7ad,0,top+.059,.12-depth*.5,width+.373,.128,depth+.39)
  if(detail){
    for(let i=0;i<16;i++)w.rect(0x5b625e,0,.151+i*.145,-depth+.099,width-.391,.017)
    w.box(0xe2ded0,0,top-.294,-depth*.5,1.247,.099,.251)
    w.rect(0x395683,0,top-.089,.317,.367,.318)
    w.rect(0xfaf2d7,-.096,top-.088,.323,.044,.248)
    w.ring(0xfaf2d7,-.02,top-.049,.323,.085,.044,9,-Math.PI/2,Math.PI/2)
  }
}
