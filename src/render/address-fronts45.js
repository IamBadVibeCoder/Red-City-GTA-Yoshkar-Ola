import extra from '../geo/extra45.json' with {type:'json'}
import {tileUV} from './district-textures.js'
import survey from '../geo/sample45.json' with {type:'json'}

// Only buildings with a readable facade on the address card receive an
// override. The street elevation and the courtyard can have distinct bays.
const pale=0xe0ded2,ice=0xd3d9d9,clay=0xbb6a4e,sand=0xd2c7af
// Ground-floor balconies are omitted where they would span a footway
// near the first/last landing or the turn inside an L-shaped courtyard.
const court=[1,4,6,9,11,14,16,19,21,24,26,29],street=[1,2,6,7,11,12,16,17,21,22,26,27]
const prokhorova=Array.from({length:53},(_,i)=>i).filter(i=>i%6<3)
const west={1:court,3:street},east={3:court,1:street}
const uraeva={panel:true,tint:0xbdb6a4,stone:0xc2bdb2,glass:0xc78766,base:true,door:0x4f4c49,
  loggias:{0:[1,2,3],1:[0,1,2,5,6,7,10,11,12,15,16,17,20,21,22,25,26,27],4:street,6:street,7:court,9:court}}
const chekhov={tint:0xe0ca95,ochre:0xbc5e3b,stone:0x8e4a35,glass:0xd19a70,lower:0xb96544,rim:pale,
  door:0x823c2e,hood:0xefe9d4,hoodStyle:'chamfer',loggias:{0:street,2:court,3:street,6:street}}
const house16={tint:sand,stone:0x918a7f,base:true,glass:0xe1ce92,door:0x674331,
  loggias:{0:street,1:court.slice(1),2:court,3:street}}
const houseAv={tint:0xd8d5ca,stone:0x8a847a,glass:0xd4d4ca,loggias:west}
const rb={tint:0xd6c6ad,stone:0x8b5647,glass:0xdcdad1,door:0x48484b,lower:0xd9a69b}
const kursantov6={
  sections:6,tint:0xd9d4c6,stone:0xab5747,rim:0xba5b3e,pipe:0xb99654,door:0x626065,
  hood:0x676863,hoodStyle:'peak',glass:0xbeb9ac,base:true,
  loggias:{0:[1,6,11,16,21,26],2:street}
}
// Polevaya 5 keeps the retail elevation on the west and the two
// halves of the arch. Court and service elevations have different bays.
const pole5={tint:0xeee9e1,lower:0xc9603c,stone:0x914835,
  pipe:0x97795a,door:0x584e45,glass:0xca693f,hood:0x8e4a39,hoodStyle:'lip'}
const ten={panel:true,tint:0xd6cdb9,stone:0xa15638,glass:pale,ribbon:true}
export const fronts45={
  1323:{...pole5,poleBrick:[8,10],courtWindows:[8],loggias:{8:[0,3],10:[0,1]}},
  1322:{...pole5,poleBrick:[21],courtWindows:[4,15,19,21],loggias:{6:court,8:street,15:[0,2],19:[1,2],21:[1,3]}},
  78:{tint:0xe5ddd3,stone:0x963c32,glass:0xd4cabc,pipe:0xb99544,door:0x854237,
    hoodStyle:'slab',hood:0xa29884,loggias:{3:[1,2,6,7,10,11],4:court,6:street,7:street}},
  164:{panel:true,tint:0xcac0ad,stone:0x85848a,glass:0xd6d6c9,loggias:{0:street,4:court}},
  534:{tint:0xd27553,ochre:0xb75c3c,stone:0x863e2e,glass:pale,rim:0x923829,
    door:0x49362c,loggias:{0:[1,2],2:[0,1,3,4],5:[1,2],8:[1,3],10:[1,2]}},
  6302:{panel:true,tint:0xd8d2c4,stone:0x97523d,glass:ice,
    loggias:{1:court,2:court,4:street,7:street}},
  29766:{...ten,loggias:{0:court,2:street,5:street,7:court}},
  29767:{...ten,loggias:{1:street,3:court}},
  29768:{...ten,loggias:{0:street,2:street,4:street,8:court,10:court}},
  310:{...kursantov6},311:{...kursantov6},
  1062:{tint:sand,stone:0xb3735f,glass:ice,door:0x535356,pipe:0xb38a47,
    hoodStyle:'steel',hood:0x484548,base:true,loggias:{1:street,3:court}},
  62:{...chekhov},63:{...chekhov},209:{...uraeva},210:{...uraeva},
  297:{...uraeva,glass:clay,ochre:pale,diamond:true,loggias:{1:street,3:[1,4,6,11,14,16,19]}},
  13185:{tint:0xd9cdad,stone:0xba855d,glass:0xd8af6a,ochre:clay,lower:0xb05a41,loggias:west},
  13184:{tint:0xc7bca9,stone:0xb96f59,glass:pale,diamond:true,ochre:0xd69c46,base:true,
    pipe:0xbc8e39,loggias:{0:[1,2,3],2:[1,2,3]}},
  6310:{tint:0xd4d1c6,stone:0x9d443e,glass:0xc45632,ochre:0xc67553,base:true,door:0x5d3526,
    lower:0xc65d47,hood:0x497658,hoodStyle:'lip',loggias:{5:street,7:court}},
  540:{tint:0xc6beb1,stone:0x985248,glass:ice,door:0x494644,lower:0xdf988c,
    hood:0x584b44,hoodStyle:'lip',loggias:{0:street,2:court}},
  548:{tint:0xc2bcb3,stone:0xa85c45,glass:pale,base:true,hood:0x6a4940,loggias:{0:street,2:court}},
  6263:{...houseAv,stone:0x8c4d42,loggias:{0:street,2:court}},
  1028:{tint:0xd5d3c7,stone:0x8a8172,door:0x55595a,hood:0x4e5053,pipe:0xb99544,hoodStyle:'steel',
    glass:ice,loggias:{1:[0,6,11,16,21,26],3:street}},
  1037:{tint:0xd5d4cb,stone:0x946151,base:true,glass:0xdad7ca,courtWindows:[7],
    loggias:{0:street,3:street,5:[1,4,9,11,14,16],6:[1,4,6,9]}},
  1024:{...houseAv,loggias:{0:court,2:court}},
  1063:{...houseAv,stone:0x905043,rim:pale},
  23536:{...house16},23538:{...house16},
  163:{tint:0xcfc3ab,stone:0xb4a69e,base:true,glass:0xe3d9ae,firstApron:ice,
    loggias:{1:court,3:[0,1,2,5,6,7,8,11,12,13,16,17,18]}},
  165:{tint:0xd7c9a7,stone:0xc5847d,glass:ice,loggias:{0:street,2:street,4:street,6:court,8:court,10:court}},
  168:{tint:0xbfb49f,stone:0xa9bbc1,glass:0xc4bda9,pipe:0xb98c3f,door:0x55585a,hood:0x3e4140,
    hoodStyle:'steel',loggias:east},
  1169:{tint:0xc0b39e,stone:0x766f61,glass:ice,loggias:{0:street,2:court}},
  1128:{tint:0xc6b796,stone:0x777262,glass:0xd7d1c3,flatCap:0x85353b,rim:0x903837,loggias:{0:street,2:court}},
  19666:{courtWindows:[22,24,30,38],tint:0xd9cdb6,stone:0x917463,glass:0xd3bc9c,rim:0x9e4639},
  13314:{tint:0xc67550,stone:0x694841,glass:0xd6d0bd,lower:0x895f52,
    door:0x472e29,hood:0x62443f,hoodStyle:'arc',ochre:0xb65f42,
    loggias:{0:prokhorova,1:street,3:court,4:prokhorova,5:court,7:street}},
  1144:{tint:0xc7bbaa,stone:0x7d3936,glass:ice,base:true,loggias:{0:street,1:court,3:street.slice(0,8)}},
  1173:{...rb,lower:0xd88571,stone:0x783c36,door:0x53332b,loggias:{0:court,1:street,3:court,4:street}},
  29962:{tint:0xd7cdbc,stone:0x91b3a5,ochre:0xaf4f39,glass:0xd3cebf,rim:0xb4573d,door:0x613d2d,
    loggias:{0:street,1:street,3:court,5:court}},
  680:{tint:0xc8945b,stone:0x9f6254,glass:0xc0b6ad,loggias:{0:street,2:court},door:0x43332a,hood:0x635459,hoodStyle:'slab'},
  681:{tint:0xe8d794,stone:0x834739,glass:0xb6b8b2,loggias:{0:street,2:court},door:0x453531,hood:0x707070,hoodStyle:'slab'},
  371:{tint:0xdfd7bd,stone:0xad7061,glass:pale,loggias:{0:court,2:street},door:0x545e5d,hood:0x716966,hoodStyle:'slab'},
  10471:{tint:0xd3aa54,stone:0x8c8169,ochre:0xcb795f,glass:0xd6ae5b,base:true,door:0x59392c},
  7829:{tint:0xd5aa86,stone:0x8f6755,glass:0xdbbf8a,ochre:0xaf452e},
  29905:{tint:0xbd5937,stone:0x869ba4,glass:0xd5d0c4,ochre:0xb35133,
    door:0x583123,hood:0x5a4136,hoodStyle:'slope',courtWindows:[12,19,25,10,28,45],
    loggias:{19:[0,3,4],25:[0,1,3,4],28:[1,2],45:[1,2,4]}},
  6249:{...rb,door:0x353942,hoodStyle:'peak',hood:0x624939},
  6250:{tint:0xc6bdab,stone:0x8f8378,glass:pale,ochre:0xd3b456,diamond:true,ribbon:true},
  7955:{tint:0xc1714f,stone:0x82736a,glass:0xce8546,ochre:0xe0ac69,door:0x683728},
  300:{tint:0xc7bfb1,stone:0x9b8272,glass:0xb9a68f,door:0x373c3b},
  412:{...houseAv},413:{...houseAv},
  535:{tint:0xc9bea5,stone:0x907b69,glass:0xe3dac3,loggias:{0:street,1:court,3:street,5:court}},
  219:{tint:0xc7b9a2,stone:0x8b8172,glass:0xd6d0bc,base:true},
  522:{tint:0xbc6247,stone:0xbb776c,ochre:0xb75c3f,glass:0xdbcdb1},
  19242:{tint:0xe8e2d4,stone:0xb76f50,glass:0xe2be76,hood:0xa55946,hoodStyle:'lip'},
  5800:{tint:0xdeb571,stone:0x948e80,glass:0xc7c3ba,ochre:0xca825f,rim:0xb84729}
}
for(const [id,address]of [...survey.profiles,...extra.profiles])if(fronts45[id])fronts45[id].address=address

// These short reveals and caps stay against the wall or above head level.
// The model never places posts in the playable clear area beside a stair.
export function hood45(w,style,h){
  const c=style.hood,type=style.hoodStyle
  const crest=h+2.55
  if(type==='chamfer'||type==='peak'){
    const a=type==='peak'?.335:.79,top=crest+(type==='peak'?.364:.288)
    const points=[[-1.31,crest],[-a,top],[a,top],[1.31,crest]]
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],[u,v]=points[i]
      w.batch.quad(c,w.point(x,y,1.34),w.point(u,v,1.34),w.point(u,v,.018),w.point(x,y,.018))
      w.batch.quad(c,w.point(x,y-.154,1.34),w.point(u,v-.154,1.34),w.point(u,v,1.34),w.point(x,y,1.34))
      w.batch.quad(0x675a4b,w.point(u,v-.154,.018),w.point(u,v-.154,1.34),w.point(x,y-.154,1.34),w.point(x,y-.154,.018))
    }
    for(const k of [-1,1])w.box(c,k*1.314,crest-.081,.678,.037,.164,1.331)
  }else if(type==='slope'){
    w.box(0xd0c3aa,0,crest,.73,2.77,.228,1.52)
    w.batch.quad(c,w.point(-1.41,crest+.073,1.52),w.point(1.41,crest+.073,1.52),
      w.point(1.13,crest+.955,.261),w.point(-1.13,crest+.955,.261))
    for(const k of [-1,1]){
      const a=[k*1.41,crest+.073,1.52],b=[k*1.13,crest+.955,.261]
      w.batch.quad(c,w.point(...a),w.point(...b),w.point(k*1.13,crest+.955,.024),w.point(k*1.41,crest+.073,.024))
      w.bar(0x413635,a,b,.044,4)
    }
    w.box(0x403635,0,crest+.965,.147,2.373,.069,.28)
  }else if(type==='arc'){
    for(let k=0;k<8;k++){
      const a=(k-4)*Math.PI/14,b=a+Math.PI/14
      const x=1.46*Math.sin(a),y=crest+.98*(Math.cos(a)-.656)
      const u=1.46*Math.sin(b),v=crest+.98*(Math.cos(b)-.656)
      w.batch.quad(c,w.point(x,y,1.153),w.point(u,v,1.153),w.point(u,v,.017),w.point(x,y,.017))
      w.batch.quad(0x473433,w.point(x,y-.071,1.157),w.point(u,v-.071,1.157),w.point(u,v,1.157),w.point(x,y,1.157))
    }
    for(const k of [-1,1])w.bar(c,[k*1.098,h+1.929,.114],[k*1.098,crest,1.124],.039,6)
  }else{
    const width=type==='lip'?2.792:2.328
    const slab=type==='slab'
    w.box(slab?0x9e9589:0x8d8072,0,crest-.069,.628,width,.114,1.267)
    w.box(c,0,crest+.014,.64,width+.058,slab?.065:.093,1.319)
    w.rect(c,0,crest-.026,1.313,width+.08,slab?.113:.148)
    if(type==='steel')for(const k of [-1,1])w.bar(c,[k*.926,h+1.987,.162],[k*.926,crest-.128,1.179],.029,4)
  }
}

// Red cheek walls and pale caps follow the same lateral positions and
// sloping height as the two thin physical rails on the five-step stair.
export function coursedCheeks(w,stone,half,h,start,depth){
  // Match courtyardRail's upper limit and descent. Sample a small patch
  // of the existing masonry atlas, keeping each course level on the slope.
  const high=1.28,low=.931,kink=start+(depth-start)*(1-(high-low)/h)
  const [u,v]=tileUV(1),scale=.0976/3.15
  const side=(x,a,b,ya,yb)=>stone.quad(0xd07158,w.point(x,0,a),w.point(x,0,b),
    w.point(x,yb,b),w.point(x,ya,a),[u+a*scale,v,u+b*scale,v,u+b*scale,v+yb*scale,u+a*scale,v+ya*scale],.85)
  for(const sign of [-1,1]){
    const x=sign*half,a=x-.062,b=x+.062
    for(const f of [a,b]){
      side(f,0,kink,high,high)
      side(f,kink,depth,high,low)
    }
    w.box(0xc4b698,x,high-.022,kink*.5,.151,.044,kink)
    w.batch.quad(0xd3c4ab,w.point(a-.014,high,kink),w.point(b+.014,high,kink),
      w.point(b+.014,low,depth),w.point(a-.014,low,depth))
    for(const f of [a-.014,b+.014])w.batch.quad(0xb3a38b,w.point(f,high,kink),
      w.point(f,low,depth),w.point(f,low-.04,depth),w.point(f,high-.04,kink))
    w.rect(0x9e4735,x,low*.5,depth,.124,low)
    w.rect(0xc5b496,x,low-.02,depth+.005,.152,.04)
    for(let i=1;i<10;i++)w.rect(0xbe8069,x,i*.092,depth+.005,.124,.009)
  }
}
