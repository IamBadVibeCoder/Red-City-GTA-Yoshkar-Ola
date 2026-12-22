import {board} from './food-supermarket-front.js'

const white=0xefe9dd,black=0x242632,ash=0xbcbcc0,slate=0x4c505c
const sides=[-1,1]
const venues={
  'Аура':['washer',8.271,10.19,3.389,0x2084bc,0xcacccd,0xe6eced,0xe1e0df],
  'Warpoint':['headset',20.61,23.842,4.132,0x263e92,0x565260,0x272738,0x191926],
  'Фан Кидс':['activity',24.91,28.328,4.488,0x296e99,0x83c653,0x418061,0x283235]
}
export function activityProfile(t){
  if(t?.building!==29579||t.source!=='mall46'||!Object.hasOwn(venues,t.name))return
  const [code,w,d,h,accent,tiles,color,ceiling]=venues[t.name]
  return {family:'westClub',evidence:'part',code,w,d,h,accent,tiles,color,ceiling,
    blind:true,linear:true,grid:code==='washer'?.602:1.482,rib:code==='washer'?0xa9aeb2:0x494958}
}
function laundry(r){
  const k=r.kit
  for(const s of sides){
    const x=s*3.59
    for(let i=0;i<5;i++){
      const z=2.541-i*1.231
      for(let j=0;j<2;j++){
        const y=.562+j*1.102
        k.box(0x838991,x,y,z,.949,1.087,1.139)
        k.box(0xbfced2,x-s*.479,y,z,.041,1.043,1.092)
        k.box(0x256fa8,x-s*.514,y+.392,z,.057,.151,1.092)
        for(let l=0;l<5;l++)k.box(l===1?0x46c9bd:white,x-s*.543,y+.392,z+.268-.113*l,.027,.059,.074)
        for(const [a,d,c] of [[.552,.817,slate],[.613,.759,ash],[.638,.681,black],[.657,.53,0x354956]])
          k.rod(c,x-s*a,y-.067,z,d,.058,d,0,Math.PI/2)
        k.box(white,x-s*.673,y+.015,z+.204,.039,.037,.103)
        k.box(0x313336,x-s*.58,y-.116,z-.453,.105,.27,.078)
      }
    }
    const a=3.552*s
    k.box(0x2981bb,a,2.447,.066,.923,.406,6.081)
    board(r,s>0?'СТИРКА':'СУШКА',s*3.081,2.441,.067,4.667,.375,0x2981bb,-s*Math.PI/2)
    r.block(s*3.566,.079,1.409,6.204)
    k.lamp(0xdff6ff,s*1.644,3.216,0,.303,.055,8.589)
  }
}
function vr(r){
  const k=r.kit
  for(const s of sides){
    const neon=s<0?0xff393c:0x4c66ff
    for(let j=-2;j<=2;j++){
      const x=s*(2.168+Math.abs(j)*3.312)
      if(j>=0){
        k.box(black,x,r.height-.227,0,.186,.384,r.depth-.087)
        k.lamp(neon,x,r.height-.429,0,.125,.024,r.depth-.289)
      }
      const z=j*4.226
      k.box(0x333140,s*10.182,1.852,z,.165,3.699,4.079)
      k.lamp(neon,s*10.081,2.944,z,.036,.127,4.237)
      for(let i=0;i<2;i++)k.box(0xfaf5ef,s*10.082,1.769,z+(i-.5)*2.042,.059,.066,2.938,0,0,(i===0?1:-1)*.726)
      k.box(white,s*7.446,.016,z,4.916,.013,.067)
    }
    for(const z of [-8.452,8.452])k.box(white,s*5.037,.018,z,9.951,.014,.067)
    for(const x of [4.966,9.857])k.box(white,s*x,.016,0,.063,.012,16.913)
    // Headsets and wireless controllers on the charging bar.
    const desk=s*6.885
    k.box(black,desk,.669,-9.736,4.568,1.322,1.143)
    k.box(slate,desk,1.341,-9.736,4.669,.091,1.177)
    k.lamp(neon,desk,1.151,-9.149,4.583,.126,.05)
    for(let j=-2;j<=2;j++){
      const x=desk+j*.823
      k.ball(0x10121a,x,1.584,-9.692,.569,.348,.47)
      k.box(0xe4e8e7,x,1.529,-9.526,.453,.214,.193)
      k.box(black,x,1.523,-9.413,.371,.126,.059)
      k.lamp(neon,x,1.469,-9.379,.269,.028,.017)
      for(const a of sides)k.rod(ash,x+a*.299,1.463,-9.457,.093,.162,.083,0,.429*a)
    }
    r.block(desk,-9.736,4.702,1.244)
    k.box(0x24283a,s*5.453,2.296,11.754,6.866,1.77,.149)
    board(r,s<0?'КРАСНАЯ КОМАНДА':'СИНЯЯ КОМАНДА',s*5.453,2.319,11.666,5.831,.868,neon,Math.PI)
  }
}
function play(r){
  const k=r.kit
  const fruit=[0xf1df38,0x219fd8,0xda5475,0xa9dc48,0xfb902f]
  for(const s of sides){
    const x=s*7.858
    const size=6.874
    for(let i=0;i<4;i++){
      const z=8.763-i*5.615
      const color=fruit[(i+(s>0?1:0))%5]
      k.box(color,x,.234,z,size,.455,5.334)
      k.box(0x57b8d2,x,.493,z,size-.234,.106,5.104)
      for(const y of [.634,2.381,3.606]){
        for(const a of sides){
          k.box(color,x+a*(size-.225)/2,y,z,.142,.152,5.442)
          k.box(color,x,y,z+a*2.479,size,.152,.147)
        }
      }
      for(const a of sides)for(const b of sides)
        k.rod(fruit[(i+2)%5],x+a*(size-.225)/2,2.058,z+b*2.479,.149,3.252,.149)
      const net=x-s*(size-.213)/2
      for(let j=0;j<18;j++)k.box(0x708e82,net,2.066,z+2.357-j*.277,.021,3.097,.018)
      for(let j=0;j<11;j++)k.box(0x708e82,net,2.179+j*.281-1.482,z,.018,.021,4.951)
      if(i%2===0){
        // A ball pool with a padded rim, individual balls and slide.
        k.box(0x9b4085,x,.629,z+1.452,size-.827,.221,.606)
        k.box(0xf69b28,x,1.438,z-1.029,1.841,.18,2.943,0,0,.661)
        for(const a of sides)k.box(0xf1e43c,x+a*.934,1.548,z-1.029,.21,.331,2.943,0,0,.661)
        for(let j=0;j<108;j++)k.ball(fruit[(31*j+i)%5],x+((j*37)%109)/19.5-2.798,.674+(j%3)*.112,z+((j*17)%47)/17-.581,.285,.283,.284)
      }else{
        k.box(fruit[(i+2)%5],x,2.215,z,size-.265,.188,4.904)
        for(let j=0;j<7;j++){
          const a=x+(j-3)*.818
          k.rod(fruit[(j+i)%5],a,1.427,z,.443,1.38,.443,0,.089*Math.cos(i*j))
          k.rod(0x23434d,a,2.001,z,.041,.405,.041)
        }
      }
      r.block(x,z,size,5.494)
    }
    for(const dx of [0,5.649,9.031]){
      k.box(0x344c48,s*(dx+1.438),4.278,0,.171,.358,27.88)
      for(let j=-3;j<=3;j++)k.lamp(0xffffef,s*(dx+1.438),4.097,j*3.654,.141,.032,3.269)
    }
    board(r,'ФАН КИДС',x,2.546,14.028,6.146,1.343,0x26825b,Math.PI)
  }
}
export function westClub(r){
  if(r.profile.code==='washer')laundry(r)
  else if(r.profile.code==='headset')vr(r)
  else play(r)
}
