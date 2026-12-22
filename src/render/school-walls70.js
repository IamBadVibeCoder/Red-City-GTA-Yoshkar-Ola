import {edge} from '../geo/blocks.js'
import {outerWalls,panes,white,steel} from './arrival-parts.js'
import {venueWall,glint} from './venue-parts.js'

const orange=0xf36327,gold=0xf7c41b,blue=0x284fa0,ash=0xdde1df,shadow=0x465573
// Recessed classroom glazing. The narrow tiled sill is flush with
// the panel so each window needs a single lower strip.
function classroom(w,u,y,width,tone){
  const W=width
  w.rect(0x5e6671,u,y,.053,W+.144,2.273)
  w.rect(white,u,y,.071,W,2.134)
  if(!w.detail){
    w.rect(shadow,u,y,.11,W-.105,2.01)
    return
  }
  glint(w,u,y,.101,W-.134,2.008,tone)
  for(const k of [-1,1])w.rect(white,u+k*W/6,y,.123,.049,2.034)
  w.rect(white,u,y+.538,.127,W-.121,.057)
  w.rect(white,u,y-1.11,.161,W+.104,.092)
}
// The two high gym walls face the field and the lower entrance court.
// The longer north teaching block has three regular bands of windows.
function panels(w,e,h,i){
  const L=e.length,x=L*.5
  if(i===1){
    w.rect(orange,x,h/2,.006,L,h)
    w.rect(blue,x,1.719,.023,L,3.438)
    w.rect(0x7d8082,x,h-.056,.029,L,.126)
    if(w.detail){
      for(let j=1;j<21;j++)w.rect(0xb94428,j*L/21,h-1.566,.026,.019,3.03)
      for(let j=1;j<6;j++)w.rect(0xc14b2d,x,h-3.114+j*.51,.027,L-.013,.012)
    }
    return
  }
  const hall=i===0||i===25||i===12||i===11||i===13
  const color=i===0||i===11||i===10?gold:i===6?white:ash
  w.rect(color,x,h/2,.006,L,h)
  w.rect(blue,x,2.14,.017,L,3.737)
  w.rect(steel,x,.205,.018,L,.42)
  w.rect(i===0?gold:orange,x,4.031,.02,L,.388)
  w.rect(i===1||i===6?gold:orange,x,h-.452,.018,L,.681)
  w.box(0x7d8082,x,h-.034,.047,L+.104,.126,.173)
  w.box(0x818994,x,h-.004,-.096,L,.21,.194)
  if(L<2.34)return
  const n=Math.max(1,Math.floor(L/(hall?4.56:3.72)))
  const pitch=(L-.67)/n
  if(w.detail){
    const seam=hall?0xb49f7b:0xa4adac
    const m=Math.round(L/.99)
    for(let j=1;j<m;j++)w.rect(seam,L*j/m,h*.5+.17,.025,.014,h-.51)
    for(let j=1;j<16;j++)w.rect(seam,x,.38+j*(h-.52)/16,.025,L,.016)
  }
  for(let j=0;j<n;j++){
    const u=.335+pitch*(j+.5)
    if(i===12||i===13||i===25) {
      if(i!==25||j%2)w.rect(ash,u,7.51,.037,pitch-.15,6.392)
      continue
    }
    const stair=(i===16&&(j===2||j===n-3))||(i===6&&j===0)||i===14||i===21
    if(stair){
      w.rect(gold,u,h*.5+.207,.034,pitch,h-.418)
      for(let f=0;f<3;f++)panes(w,u,1.92+3.46*f,.05,1.167,1.85,white,shadow,false)
    }else if(hall){
      // Narrow high windows above the gym floor.
      w.rect(white,u,7.26,.044,pitch-.21,4.47)
      panes(w,u,7.27,.063,pitch-.66,3.76,white,0x93aeb3)
      if(w.detail)w.rect(white,u,7.27,.172,pitch-.59,.074)
    }else{
      const strong=i===3||i===23||i===10
      const inset=strong&&j%3===0
      if(inset)w.rect(i===10?gold:orange,u,7.54,.034,pitch-.038,6.446)
      const width=strong?2.124:Math.min(pitch-.39,2.38)
      for(let f=0;f<3;f++){
        const y=2.302+3.538*f
        classroom(w,u,y,width,(j+2*f)%3?0x9caeb7:0x9eadae)
      }
    }
  }
  if(w.detail&&L>14)for(const d of [1.01,L-1.09]){
    w.cylinder(0x959b9a,d,.216,.213,.071,h-.283,.071,6)
    w.bar(0x959b9a,[d,.23,.208],[d,.113,.39],.071,5)
  }
}
export function schoolWings70(g,b,detail){
  const w=venueWall(g,b,detail,edge(b.p,0))
  outerWalls(w,b,b.h,ash,panels,0x50565c)
  if(!detail)return
  // Small repeated roof vents sit above the corridors.
  for(const [u,z]of [[4,-17],[26,-17],[23,-52],[23,-65],[23,-82],[35,-90],[54,-90],
    [61,-90],[73,-90],[82,-90],[88,-90],[101,-93]]){
    w.box(0xa3a5a1,u,b.h+.138,z,.786,.293,.838)
    w.box(0x666d6e,u,b.h+.324,z,.902,.089,.924)
  }
}

// The projecting yellow sign has a small two-colour sail above its text.
// Yellow circles are on the glass, below the transom.
export function schoolBadge(w,base){
  const pt=(u,y)=>w.point(u,y,1.89)
  w.batch.quad(0xd3412d,pt(-.23,6.66),pt(.508,6.81),pt(.24,7.88),pt(.13,7.908))
  w.batch.quad(0xf6ede5,pt(-.41,6.74),pt(-.31,6.677),pt(.115,7.832),pt(.03,7.88))
  w.batch.quad(0x2353a7,pt(-.61,6.701),pt(-.34,6.49),pt(.42,6.49),pt(.58,6.684))
  for(const s of [-1,1]){
    w.ring(0xffdb2d,s*.472,base+1.354,.356,.105,0,14)
    w.rect(0xffce22,s*.928,base+1.208,.351,.049,2.18)
    w.rect(0xffce22,s*.465,base+2.285,.353,.932,.048)
    w.rect(0x89251d,s*.316,base+2.641,.35,.594,.284)
    for(let i=0;i<3;i++)w.rect(0xebbc79,s*.316,base+2.556+i*.07,.354,.434,.014)
  }
}
