import {print,text} from './press.js'

// Novaya 2. Only the visitor side of this small counter is documented.
// The white partition separates the checking table from the stock area.
export function surokCounter(room){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  const side=w*.5,back=-d*.5
  const ivory=0xefece7,blue=0x264f98,black=0x302d28
  const shelf=(x,y,v,width,depth,c)=>k.box(c,x,y,v,width,.042,depth)
  room.block(-.147,z,1.975,.689)
  room.block(-.947,z-.557,.372,.482)
  shelf(-.147,.867,z,1.979,.716,ivory)
  k.box(ivory,-.148,.437,z+.316,1.957,.864,.047)
  for(const a of [-1,1])k.box(ivory,-.147+a*.953,.432,z,.043,.862,.645)
  k.box(ivory,-.943,.439,z-.553,.378,.872,.459)
  k.box(ivory,-.263,1.099,z-.04,.051,.451,.603)
  k.box(ivory,-.676,1.31,z-.04,.879,.035,.604)
  k.box(black,-.747,.959,z-.158,.555,.108,.269)
  k.box(black,-.747,1.121,z-.236,.549,.337,.064)
  k.box(0x9fafc2,-.747,1.127,z-.199,.51,.288,.017)
  for(let i=0;i<5;i++)k.box(0xedefde,-.766,1.222-i*.05,z-.187,.437,.015,.008)
  k.box(black,-.792,.901,z+.117,.45,.018,.116)
  k.box(black,-.424,.92,z+.15,.07,.07,.201,-.25)
  k.box(black,-.398,.971,z+.061,.123,.119,.099,-.25)
  // Blue seat facing the entrance, then a short return around the stock.
  room.block(1.235,z-.671,1.04,.461)
  k.box(0xc9a374,1.235,.209,z-.671,1.04,.418,.46)
  k.box(blue,1.235,.434,z-.671,1.061,.06,.471)
  const screen=side-1.42
  room.block(screen,back+.597,.081,1.171)
  k.box(ivory,screen,1.186,back+.607,.081,2.371,1.176)
  k.box(0xe4ded6,screen+.669,1.188,back+.122,1.295,2.37,.034)
  for(const y of [.029,2.351])k.box(0x817872,screen+.654,y,back+.154,1.339,.042,.055)
  k.box(0xd5ccba,-1.571,1.119,back+.075,1.036,2.238,.066)
  k.box(ivory,-1.571,1.095,back+.12,.89,2.19,.051)
  k.box(0x888585,-1.206,1,back+.181,.14,.037,.077)
  const v=z+1.709,x=side-.391
  room.block(x,v,.71,1.338)
  shelf(x,.873,v,.689,1.347,0xc39969)
  for(const a of [-1,1]){
    k.box(black,x-.241,.427,v+a*.569,.043,.858,.043)
    k.box(black,x-.241,.038,v+a*.569,.135,.064,.107)
  }
  for(let i=0;i<13;i++)k.box(0xd5cdbe,side-.157,.41,v+.029+i*.063,.135,.63,.055)
  k.box(0xf6efdc,side-.174,.116,v+.552,.151,.032,1.159)
  print(room,'ozon-surok48',182,612,(c,W,H)=>{
    c.fillStyle='#bc1769'
    c.fillRect(0,0,W,H)
    c.translate(0,H)
    c.rotate(-Math.PI/2)
    text(c,'ОТКРОЙ НОВОЕ',H*.54,W*.51,H*.83,'bold 53px Arial','#faf7f6')
  },side-.068,h*.49,v-.366,.748,h*.974,-Math.PI/2,false)
  k.box(blue,x+.16,1.038,v+.291,.04,.287,.268)
  k.box(0xebe4de,x+.134,1.038,v+.291,.018,.15,.152)
  k.box(0x242323,x+.12,1.038,v+.291,.01,.119,.118)
}
