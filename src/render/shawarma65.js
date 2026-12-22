import {venueWall,flank,caption} from './venue-parts.js'

const steel=0x9ca9ad,chrome=0xd6dfdc,trim=0x516063,iron=0x343936,black=0x222120
const tones=[0x697778,0x849494,0xabb7b5,0xd7dfd9,0x849aaa,0x698194,0x98b0bf,0xc0ced2,0xe7ebe2,0xb4bbb7]
const depth=2.43

// Rounded aluminium end caps. The upper seams follow the same radius
// as the roof. Split the metal into bands rather than using a room wall.
function shell(v){
  v.box(black,0,.243,-1.2,4.48,.166,1.93)
  v.box(steel,0,.666,-1.215,5.04,.712,depth)
  v.box(trim,0,.322,-1.215,5.06,.099,depth+.019)
  v.box(chrome,0,.427,-1.215,5.06,.077,depth+.021)
  v.box(black,0,1.14,-1.215,5.054,.374,depth+.011)
  v.box(0xefa333,0,.945,-1.215,5.058,.039,depth+.018)
  for(const k of [-1,1]){
    for(const z of [-.141,-2.29]){
      v.cylinder(iron,k*2.19,0,z,.037,.348,.051,5)
      v.cylinder(iron,k*2.19,0,z,.129,.036,.129,6)
    }
    const u=k*1.436
    v.box(black,u,.186,-.228,.436,.372,.315)
    v.ring(black,u,.215,-.052,.215,0,10)
    v.ring(steel,u,.215,-.048,.13,0,9)
    v.ring(iron,u,.215,-.044,.07,0,6)
  }
  v.box(0x665d4e,0,1.738,-2.377,3.33,1.107,.046)
  const n=tones.length
  for(let i=0;i<n;i++){
    const a=1.316+1.364*i/n,b=1.316+1.364*(i+1)/n
    const width=h=>1.647+Math.sqrt(Math.max(0,.873**2-Math.max(0,h-1.807)**2))
    const left=width(a),right=width(b),c=tones[i]
    const opening=i<6?.918:0
    const q=(color,x,z,X,Z,y=x,Y=X)=>v.batch.quad(color,
      v.point(x,a,z),v.point(X,a,Z),v.point(Y,b,Z),v.point(y,b,z))
    q(c,-left,0,-opening,0,-right,-opening)
    q(c,opening,0,left,0,opening,right)
    q(tones[Math.min(i+1,n-1)],left,0,left,-depth,right,right)
    q(c,-left,-depth,-left,0,-right,-right)
    q(c,left,-depth,-left,-depth,right,-right)
    if(v.detail)for(const k of [-1,1])
      v.bar(steel,[k*left,a,.002],[k*right,b,.002],.016,4)
  }
  v.box(chrome,0,2.669,-1.215,3.309,.026,depth+.016)
  for(const x of [-1.614,-.991,.991,1.614])v.box(trim,x,1.967,.004,.014,1.313,.017)
  v.cylinder(steel,1.08,2.61,-1.81,.102,.41,.11)
  v.cylinder(trim,1.08,3.02,-1.81,.147,.079,.053)
  v.bar(trim,[-1.53,2.61,-1.15],[-1.53,3.29,-1.15],.027)
  v.bar(trim,[-1.53,3.29,-1.15],[-1.53,3.29,-.31],.026)
  v.box(0xf7edd7,-1.53,3.256,-.286,.178,.044,.118)
}

function service(v){
  // Raised shutter, counter and a dark recess. The attendant stands
  // inside the aperture and turns independently of the shell.
  v.box(iron,0,2.214,.473,1.961,.063,.982)
  v.box(chrome,0,2.25,.474,1.982,.046,.996)
  v.box(steel,0,2.186,.954,1.979,.054,.042)
  v.box(iron,0,1.326,-.098,1.997,.056,.684)
  v.box(chrome,0,1.359,-.097,2.012,.025,.697)
  for(const k of [-1,1]){
    v.box(black,k*.914,1.765,-.74,.043,.865,1.497)
    v.box(chrome,k*.917,1.765,.023,.042,.874,.039)
    v.bar(trim,[k*.938,1.53,.022],[k*.938,2.197,.829],.017,4)
  }
  if(v.detail){
    v.box(0x191d1b,-.662,1.49,-.13,.263,.236,.234)
    v.rect(0x73a090,-.662,1.525,-.009,.193,.081)
    for(let i=0;i<4;i++){
      const x=-.16+i*.111
      v.cylinder([0x992d1c,0xeee4cc,0xd68c34,0xd8d5c7][i],x,1.37,.057,.039,.159,.039)
      v.cylinder(chrome,x,1.529,.057,.028,.058,.009)
    }
    for(let i=0;i<12;i++){
      const x=(i-5.5)*.406
      v.ring(0xffcc88,x,1.131,.013,.162,0,9,0,Math.PI*2,.751)
      v.ring(0xb7672e,x,1.131,.017,.127,0,9,0,Math.PI*2,.737)
      v.ring(i%2?0x728235:0xa62f16,x+.053,1.146,.021,.063,0,7)
      v.ring(0xf3db96,x-.03,1.126,.025,.097,0,6,0,Math.PI*2,.462)
    }
  }
  caption(v,0,.68,.022,2.984,.438,'Ш А У Р М А','#bec9c9','#d72c19')
}

function verge(g,b,detail){
  const front=venueWall(g,b,detail,b.front65)
  const f=flank(front,0,9.19,-Math.atan(.0155))
  for(const [a,c] of b.rails65){
    const n=Math.ceil((c-a)/2.43),dx=(c-a)/n
    for(const y of [.158,.846])f.box(iron,(a+c)/2,y,0,c-a,.039,.035)
    for(let i=0;i<=n;i++){
      const x=a+i*dx,u=x+dx/2
      f.box(iron,x,.45,0,.057,.916,.057)
      if(i===n||!detail)continue
      for(let j=1;j<10;j++)f.box(iron,x+dx*j/10,.501,0,.015,.672,.016)
      for(const k of [-1,1])for(const h of [-1,1])
        f.bar(iron,[u,.5+h*.225,.015],[u+k*.195,.5,.015],.013,4)
    }
  }
  const sign=venueWall(g,b,detail,{...b.baySign,angle:front.angle-.734})
  sign.cylinder(steel,0,0,-.039,.036,2.23)
  sign.box(0xe4e2d9,0,1.954,0,.606,.592,.047)
  sign.box(0xe4e2d9,0,1.493,0,.606,.29,.05)
  caption(sign,0,1.954,.03,.551,.547,'P','#1755af','#ffffff')
  sign.ring(black,-.031,1.456,.029,.081,.063,12)
  sign.ring(black,-.053,1.587,.029,.023,0,8)
  sign.box(black,-.052,1.52,.033,.021,.104,.012)
  sign.box(black,.012,1.49,.033,.132,.022,.012)
  sign.bar(black,[.076,1.49,.033],[.131,1.413,.033],.014,4)
}

export function trailer65(g,b,detail){
  const v=venueWall(g,b,detail,b.shawarma65)
  shell(v)
  service(v)
  verge(g,b,detail)
}
