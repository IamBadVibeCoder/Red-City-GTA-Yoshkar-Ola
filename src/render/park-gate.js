import {gate,colonnade,sideRails,threshold} from '../geo/park-gate.js'
import {Wall} from './masonry.js'

const white=0xf5f2e8,dove=0xe6e1d3,shadow=0xbeae92,butter=0xe1cc89,stone=0x877465
const face=b=>new Wall(b,gate.x,gate.z,gate.angle)
function structure(w,n){
  w.box(white,0,8.75,0,18.2,2.28,3.52)
  w.box(butter,0,10.05,0,18.23,1.08,3.42)
  w.box(white,0,11.02,0,12.41,1.18,3.4)
  w.box(butter,0,11.28,0,12.43,.418,3.466)
  w.box(white,0,11.735,0,12.61,.25,3.64)
  for(const k of [-1,1]){
    w.box(butter,7.595*k,3.833,0,2.59,7.666,2.931)
    w.box(stone,7.595*k,.381,0,2.68,.78,3.06)
  }
  for(const [u,d] of colonnade)
    w.cylinder(white,u,.04,d,.584,7.59,.465,n)
  w.box(white,0,9.857,0,18.69,.251,3.816)
}
export function parkGateDistance(b){structure(face(b),5)}

// Thin metal script above the cornice. Unit-height strokes in an inclined
// local coordinate frame allow daylight between the individual letters.
const glyphs={
  П:[1.18,'0,.75 .05,.93 .21,1.02 .95,.95 1.18,1.03','.31,.98 .3,.2 .25,.06 .12,.04 .06,.1','.94,.96 .86,.17 .94,.06 1.08,.12 1.19,.25'],
  а:[.8,'.6,.54 .45,.66 .25,.64 .12,.54 .07,.27 .12,.1 .3,.04 .51,.17 .63,.48 .63,.64 .57,.19 .64,.05 .81,.18'],
  р:[.79,'0,.16 .16,.63 .17,.42 .1,-.28','.17,.35 .36,.63 .55,.65 .66,.49 .62,.2 .42,.04 .21,.08 .34,.17 .62,.05 .8,.2'],
  к:[.78,'.02,.18 .14,.64 .17,.5 .08,.04','.17,.33 .42,.35 .57,.64 .69,.61','.36,.34 .51,.26 .61,.05 .79,.17'],
  К:[1.22,'0,.77 .06,.92 .23,1 .42,.93 .37,.18 .24,.01 .08,.07 .05,.18','.39,.51 .68,.57 .91,.94 1.05,1.01 1.15,.91 1.08,.81','.48,.52 .72,.4 .88,.07 1.04,.02 1.2,.18'],
  у:[.84,'0,.22 .13,.59 .19,.64 .12,.19 .2,.04 .39,.08 .6,.39 .64,.64 .57,.06 .49,-.19 .34,-.3 .16,-.25 .22,-.15 .85,.22'],
  л:[.88,'0,.18 .06,.04 .19,.07 .4,.6 .57,.62 .6,.16 .65,.06 .77,.07 .88,.19'],
  ь:[.78,'0,.19 .16,.63 .12,.19 .21,.05 .47,.05 .62,.16 .59,.33 .43,.39 .18,.26 .59,.14 .78,.2'],
  т:[1.12,'0,.18 .11,.62 .16,.64 .08,.04 .2,.45 .37,.64 .5,.59 .44,.05 .55,.44 .76,.64 .89,.52 .85,.13 .91,.06 1.12,.21'],
  ы:[1.1,'0,.2 .14,.62 .1,.18 .18,.06 .46,.06 .58,.25 .51,.38 .32,.36 .13,.24 .64,.22 .84,.61 .81,.15 .92,.04 1.1,.19']
}
function letters(w){
  const copy='Парк Культуры'
  const k=11.15/Array.from(copy).reduce((n,c)=>n+(c===' '?.56:glyphs[c][0]),0)
  let x=-5.66
  for(const ch of copy){
    if(ch===' '){x+=.56*k;continue}
    const [advance,...strokes]=glyphs[ch]
    for(const stroke of strokes){
      let prev
      for(const token of stroke.split(' ')){
        const [u,v]=token.split(',').map(Number)
        const a=x+(u+.13*v)*k,c=12.442+v*1.03
        if(prev){
          const dx=a-prev[0],dy=c-prev[1],t=.058/Math.hypot(dx,dy)
          const pt=(u,v,i,j)=>w.point(u+t*(.57*i*dx-j*dy),v+t*(.57*i*dy+j*dx),.393)
          w.batch.quad(0xbd492b,pt(...prev,-1,-1),pt(a,c,1,-1),pt(a,c,1,1),pt(...prev,-1,1))
        }
        prev=[a,c]
      }
    }
    x+=advance*k
  }
  for(let i=-3;i<=3;i++)w.box(0x736d61,i*1.922,12.57,.266,.03,1.43,.033)
  for(const h of [12.42,13.23])w.box(0x736d61,0,h,.284,11.544,.029,.03)
}

// Low relief figures in a shallow recess between cornice bands.
function basRelief(w,u,side){
  const d=side*1.562
  function raised(x,y,width,h){
    w.rect(0xa6a292,u+x+.018,y-.033,d,width+.04,h+.057)
    w.rect(white,u+x,y,d+side*.013,width,h)
  }
  w.box(0xc4bda8,u,6.53,side*1.508,2.58,1.23,.079)
  for(let i=-2;i<=2;i++){
    const x=i*.478,top=i===0?6.981:6.784+.067*(i%2)
    raised(x,top,.131,.163)
    raised(x,top-.271,.23,.365)
    const k=i===0?1:i<0?-1:1
    for(const sign of [-1,1]){
      const arm=x+sign*.289
      const ax=x+sign*.059,ay=top-.169
      const leg=5.986
      w.bar(dove,[ax,ay,d],[arm,ay+sign*k*.188,d],.049,4)
      w.bar(dove,[ax,top-.38,d],[x+.138*sign,leg,d],.054,4)
    }
  }
}

export function parkGateModel(g,detail){
  const w=face(g.use('venue'))
  for(const [left,right] of sideRails){
    for(let i=0;i<3;i++)w.box(0x29302a,(left+right)/2,.29+.674*i,.98,right-left,.061,.071)
    const count=detail?22:9
    for(let i=0;i<=count;i++)w.box(0x1e2926,left+(right-left)*i/count,.874,.98,.036,1.869,.037)
  }
  const tile=g.use('paving')
  const stripe=(u,a,b,width,color,y)=>{
    const p=threshold(u,a),q=threshold(u,b)
    tile.strip(color,p.x,p.z,q.x,q.z,width,y,3.8,.038)
  }
  stripe(.02,-39.01,-13.21,12.899,0xded1b9,-.0167)
  stripe(.02,-13.22,4.14,25.72,0xdac6a6,-.0158)
  for(const k of [-1,1]){
    stripe(k*4.925,-39.11,4.12,.581,0xc17a61,-.0067)
    stripe(k*5.448,-39.11,4.12,.195,0xbb7d62,-.0067)
    stripe(k*7.69,-13.22,4.13,2.88,0xc88972,-.0119)
  }
  structure(w,detail?17:9)
  w.box(dove,0,7.669,0,18.325,.169,3.641)
  w.box(dove,0,8.015,0,18.375,.108,3.652)
  w.box(0xfff9eb,0,10.661,0,18.31,.199,3.621)
  for(const [u,d] of colonnade){
    w.cylinder(stone,u,-.024,d,.648,.261,.648,detail?15:8)
    w.cylinder(dove,u,.236,d,.633,.118,.582,detail?15:8)
    w.cylinder(dove,u,7.103,d,.491,.259,.601,detail?14:7)
    w.box(white,u,7.496,d,1.29,.251,1.341)
    if(detail){
      w.cylinder(shadow,u,7.06,d,.492,.055,.492,13)
      w.cylinder(white,u,7.309,d,.616,.093,.65,13)
      w.cylinder(0x998473,u,.23,d,.65,.046,.635,13)
    }
  }
  letters(w)
  for(const k of [-1,1]){
    const u=7.595*k
    for(const [y,height,width,depth] of [[.85,.161,2.839,3.23],[2.537,.182,2.774,3.136],[4.18,.34,2.625,3.01],[4.967,.31,2.625,3.01],[5.574,.147,2.799,3.17],[5.8,.183,2.714,3.107],[7.218,.169,2.781,3.148],[7.453,.273,2.907,3.21]])
      w.box(white,u,y,0,width,height,depth)
    w.box(white,8.77*k,10.29,0,.68,.685,3.531)
    w.box(white,6.379*k,10.29,0,.413,.682,3.531)
    for(const d of [-1,1]){
      w.box(dove,u,6.51,d*1.478,2.585,1.123,.059)
      if(!detail)continue
      basRelief(w,u,d)
      for(let j=-5;j<=5;j++)for(const y of [4.17,4.961]){
        const x=u+j*.233
        w.rect(0xa29f95,x,y,d*1.508,.138,.199)
        w.bar(white,[x-.064,y-.082,d*1.556],[x+.059,y+.073,d*1.556],.053,4)
      }
    }
  }
  if(!detail)return
  w.box(shadow,0,9.406,0,18.32,.137,3.639)
  w.box(dove,0,9.625,0,18.47,.257,3.717)
  w.box(shadow,0,8.211,0,18.258,.057,3.598)
  w.box(white,0,8.326,0,18.361,.175,3.635)
  for(const k of [-1,1]){
    for(let i=-21;i<=21;i++)w.box(white,i*.42,9.375,k*1.825,.21,.215,.146)
    for(let i=-16;i<=16;i++){
      const u=i*.543
      for(const z of [-1,1])w.bar(dove,[u,8.577,k*1.77],[u+.204*z,8.878,k*1.77],.073,4)
    }
  }
  // Square recessed ceiling panels above all three passages.
  for(let i=0;i<13;i++)w.box(0xd0ccb8,(i-6)*.893,7.567,0,.061,.089,3.033)
  for(let j=-2;j<=2;j++)w.box(0xc8bc9c,0,7.557,j*.734,11.47,.111,.056)
  w.box(0x762d23,-7.568,1.851,1.486,.852,.62,.074)
  for(let i=0;i<6;i++)w.rect(0xf4dea0,-7.556,1.967-i*.044,1.526,i?.598:.369,.016)
}
