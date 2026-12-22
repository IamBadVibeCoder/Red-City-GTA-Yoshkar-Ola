import survey from '../geo/semyonovka43.json' with {type:'json'}

// Tones follow separated wings and actual storeys. Fog meshes and close
// geometry get the same masonry. Bay indices refer to individual OSM edges.
const chalk={panel:true,tint:0xe6e1d4,stone:0x937669,glass:0xe8e5da,door:0x954539,rim:0x776b62}
const lip={tint:0xc07956,stone:0x653f35,lower:0x7d4d40,ochre:0xe0b065,glass:0xb27550,door:0x563832,rim:0x674b43}
const family={...lip,tint:0xc98a6e,ochre:0xe8bb89,glass:0xc78667,rim:0x804d3f,pipe:0x69402f}
const light={tint:0xead8a2,stone:0x914431,lower:0xb29c84,ochre:0xf2e5be,glass:0xe9d8b2,door:0x685044,rim:0xc7b99f}
const profiles={
  4289:{...chalk,loggias:{1:[0,1,6,7,8,13],3:[2,3,7,8,11,12]}},
  4290:{...chalk,loggias:{1:[1,2,5,6,9,10,13,14,17,18],3:[0,1,6,7,13,14,19,20]}},
  11077:{...lip,lower:0xc68562,tint:0xc67553,stone:0xb2aba0,glass:0xe3c581,base:true,
    loggias:{0:[1,2,4,5,8,9,13,14,16,17,20,21,22],2:[0,1,4,5,11,12,17,18,22,23]}},
  13873:{...family,tint:0xb98573,glass:0xd9c19a,ochre:0xe4b060,lower:0x935e4d,
    loggias:{0:[0,1,5,6],2:[0,3,4,7,8,10,11,14,15,18],4:[0,1,5,6,11,12,16,17],8:[3]}},
  29745:{...family,tint:0xe0c2a8,lower:0xc5654b,ochre:0xc26045,glass:0xda7555,
    loggias:{0:[1,2,4,5,8,9,14,15,17,18,21,22],2:[0,4,5,10,11,16,17,22]}},
  13875:{...family,tint:0xe9d9c0,ochre:0xb5664f,lower:0xb7785f,glass:0xe4e0d1,
    loggias:{0:[1,2,7,8],2:[0,1,4,5,8,9],3:[1,2,6,7,10,11,14,15],5:[0,4,5,10,11,14]}},
  23426:{...lip,tint:0xb4553d,ochre:0x855140,lower:0x8b503b,glass:0x885444,fullGlass:true,
    loggias:{0:[1,2,5,6,7,10,11],1:[0,1,2,3],2:[1,2,3,5],4:[0,1,4,5],6:[0,4,5,9,10]}},
  28912:{...lip,tint:0xb55d46,ochre:0xe6ac5d,glass:0xb36950,base:true,
    loggias:{0:[1,2,5,6,9,10,12,13,16,17,20,21],2:[0,4,5,10,11,16,17,21,22]}},
  28911:{...lip,tint:0xd66d44,glass:0x926147,ochre:0xe3a84f,
    loggias:{1:[1,2,6,7],3:[0,3,4,5,8,9],4:[0,3,4,6,7,10],6:[1,2,5,6,7,10,11,12],7:[0,1,3]}},
  29675:{...light,tint:0xe3dbc6,ochre:0xb06247,glass:0xdedbc8,lower:0x824c3e,
    loggias:{0:[0,1,2,4,5,6,9,10,11,13,14,15],2:[0,4,5,6,10,11,12,15,16]}},
  29676:{...lip,tint:0xd17859,ochre:0xb8684c,glass:0xcf7a61,
    loggias:{0:[0,1,3,4,6,8,10,11,13],2:[0,4,5,7,8,12,13]}},
  29861:{...lip,tint:0xb9593e,ochre:0xe3ae59,glass:0x967555,lower:0x663f35,
    loggias:{0:[0,1,2,3],1:[0,1,6,7,8,12],4:[0,1,2,5,6,7],5:[1,2,3,5,6,7,9,10,11,13,14,15,17,18]}},
  29862:{...lip,tint:0xcd905c,glass:0xbe6748,
    loggias:{0:[0,4,5,6,9,10,11,15,16,20],2:[1,2,5,6,7,9,10,11,13,14,15,18,19]}},
  30579:{...lip,tint:0xb77b5d,glass:0x90614b,lower:0xad694f,pipe:0x53392d,
    loggias:{0:[0,1,2,6,7,11,12,15,16,17],6:[0,1,4,5,7,8,9,12,13,15,16]}},
  29887:{...light,loggias:{0:[0,1,2,6,7,8],2:[0,1,2,3,5,6,7,8]}},
  30191:{...light,loggias:{0:[0,1,2,3,5,6,7,8],2:[0,1,2,6,7,8]}},
  29976:{...family,loggias:{0:[2,3,7,8,12,13],1:[1,2,7,8,12,13,16],3:[1,2,6,7,12,13,17,18],
    4:[0,1,4,5,9,10,11,15,16,20,21],5:[0,1,4,5,9,10,14,15,18,19],7:[0,1,5,6,10,11,12]}},
  29977:{...family,tint:0xd29476,loggias:{1:[0,4,5,9,10,14,15,19,20],3:[1,2,6,7,10,11,14,15,18,19]}},
  30192:{...family,tint:0xb5775e,glass:0xae6550,ochre:0xe2ad71,
    loggias:{1:[0,1,4,7,8,10,14,15,19,20,23,24],3:[1,2,5,6,9,10,11,15,16,17,21,22,24]}},
  30193:{...family,tint:0xb16449,glass:0xc27356,ochre:0xe6ae5d,
    loggias:{1:[1,2,3,6,7,8,11,12,13,16,17,18,21,22,23,26,27,28],3:[0,4,5,11,12,17,18,23,24,29]}},
  30442:{...lip,tint:0xc76c48,ochre:0xe9ac54,glass:0xbf724a,
    loggias:{0:[0,1,4,5],1:[2,3,7,8,12,13,17,18,22,23],3:[1,2,5,6,9,10,13,14,17,18,21,22,25,26,29],4:[0,1,4,5,8,9],5:[0,1,3,4]}},
  30564:{...light,tint:0xe5bd66,glass:0x926753,ochre:0xc97354,stone:0x928e89,lower:0xdeae57,
    loggias:{0:[0,1,6,7,11,12],2:[0,1,4,5,7,8,11,12],3:[2,3]}},
  30580:{...lip,tint:0xd6ac60,glass:0x97795d,ochre:0x906b4e,lower:0x855039,
    loggias:{2:[0,1,5,6],6:[0,3,4,5,9,10,11,15],8:[0,1,3,4,5,7,8,9,11,12,13,15,16],14:[0,1,3,4,5]}},
  30583:{...chalk,tint:0xe9e5d7,lower:0x625e58,stone:0x504d47,door:0x424141,fullGlass:true,
    loggias:{1:[0,1,2,3,4,6,7,8,9,10,11,13,14,15],3:[0,1,5,6,7,8,11],14:[0,1,2,3,4],15:[0,1,2]}}
}
for(const [id,address] of survey.profiles)profiles[id].address=address
export const molodyozhnayaFronts=profiles

// Keep the first floor free for the surveyed storefronts and their signs.
export function molodyozhnayaPaint(id,m,i,j,k,n){
  if(k===0&&m.lower)return m.lower
  switch(id){
    case 29745:return k<=2||k>=7?m.ochre:(j%8===2?0xd69453:m.tint)
    case 13873:return j%7===1?m.ochre:j%7===3?0xb58a6a:m.tint
    case 13875:return j%6===5?m.ochre:m.tint
    case 29887:case 30191:return k===1?0xbeb099:m.tint
    case 29675:return j%6===4?0xd3c49f:m.tint
    case 29676:return k===4||k===5?0xdeb36a:m.tint
    case 29861:case 28911:case 28912:case 30442:case 23426:
      return j%5===2?m.ochre:k===3?0x99583e:m.tint
    case 29976:case 29977:case 30192:
      return k>=6?m.ochre:k===1||j%7===4?0xb2745d:m.tint
    case 30193:return j%5===4||k>=7?m.ochre:m.tint
    case 30579:case 29862:return k%3===2?0xe0a963:k===1?0x965e45:m.tint
    case 30564:return j===0||j===n-1?m.ochre:m.tint
    case 30580:return j%6===0?m.ochre:m.tint
    default:return m.tint
  }
}

export function molodyozhnayaTrim(s,b,m,L,floor,i,step,port){
  const H=b.h
  if(b.id===29887||b.id===30191){
    // Paired narrow windows in the otherwise plain end walls at 20 and 18A.
    if(L<19&&L>12){
      for(const x of [.374,.633])for(let k=1;k<b.levels;k++){
        const u=L*x,y=H-floor*(k-.5)
        s.rect(0xe4ddca,u,y,.09,.928,1.56)
        s.rect(0x444649,u,y,.104,.806,1.44)
        s.rect(0xeee9e1,u,y,.113,.044,1.456)
      }
    }
  }
  if(b.id===29745||b.id===11077){
    for(let k=1;k<b.levels;k++){
      const y=H-(b.levels-k)*floor
      s.rect(b.id===29745?0xf9dfbb:0xe6ca8f,L*.5,y,.023,L,.089)
      if(k<4)s.rect(0xdeb48d,L*.5,y+.462,.026,L,.043)
    }
  }
  if(b.id===4289||b.id===4290){
    for(let j=1;j*step<L-.1;j++){
      const u=j*step
      const start=port.some(d=>Math.abs(u-d)<1.9)?floor+1:.57
      s.rect(0xb9b4a7,u,(H+start)*.5,.018,.039,H-start)
    }
    for(let k=1;k<b.levels;k++)s.rect(0xb9b4a7,L*.5,H-k*floor,.016,L,.047)
  }
  if(b.id===29675||b.id===30583||b.id===29861||b.id===30193){
    for(const j of [4,9,14,19,24,29]){
      const u=step*j
      if(u>L-step*.583)break
      const lo=floor+.946
      s.box(b.id===30583?0xdedbcf:m.ochre,u,(H+lo)*.5,.414,.216,H-lo+.211,.852)
    }
  }
}
