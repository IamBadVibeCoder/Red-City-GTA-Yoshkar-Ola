import {side,officeGlass} from './academic-base.js'
import {caption,doors,steps} from './venue-parts.js'

const pearl=0xf1eee4,beige=0xd0c8b7,chrome=0x919592,pine=0x367757,mint=0xb3c3ad

function opening(w,u,y,width,height,d=.093){
  w.rect(0x67696a,u,y,d,width+.223,height+.196)
  w.rect(pearl,u,y,d+.011,width+.125,height+.124)
  officeGlass(w,11,u,y,d+.031,width,height,0x9caab4,.923)
  if(!w.detail)return
  w.rect(pearl,u,y+.345,d+.051,width+.033,.063)
  for(const s of [-1,1])w.rect(pearl,u+s*width*.175,y,d+.059,.062,height+.077)
  w.box(chrome,u,y-height*.5-.041,d+.064,width+.173,.063,.133)
}

function panels(w,h){
  const n=w.len,m=n/2
  w.rect(beige,m,h/2,.016,n,h)
  w.rect(0xe4ddca,m,3.839,.025,n,.612)
  w.rect(0x88847e,m,.224,.029,n,.475)
  w.box(chrome,m,h,.037,n+.069,.109,.159)
  if(!w.detail)return
  const count=Math.ceil(n/.688)
  for(let i=1;i<count;i++)w.rect(0xb2aba0,i*n/count,h*.5,.035,.012,h-.064)
  for(let i=1;i<=h/.655;i++)w.rect(0xb2aba0,m,i*.655,.037,n,.014)
}

function energy(g,b,detail){
  const d=b.doors.find(d=>d.kyrli71?.key==='energy'),h=b.h
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i),n=w.len
    panels(w,h)
    if(i===d.kyrli71.i){
      const u=d.kyrli71.u,c=n*.5
      const top=.718
      w.box(beige,c,6.857,.334,n,6.274,.678)
      for(let j=0;j<9;j++)w.rect(0xb8b1a3,c,4.092+j*.652,.691,n,.016)
      for(let j=1;j<20;j++)w.rect(0xb8b1a3,n*j/20,6.881,.699,.014,6.185)
      for(const y of [5.016,8.981])w.rect(0xb5a991,c,y,.711,n,.479)
      for(const s of [-1,1]){
        for(const v of [s*1.417,s*4.449])opening(w,c+v,6.439,2.027,1.793,top)
        w.box(0x788864,c+s*3.068,5.632,.771,.657,3.892,.197)
        w.box(beige,c+s*3.068,1.84,.334,.657,3.684,.678)
      }
      w.ring(0x788864,c,7.577,.869,3.396,2.74,30,0,Math.PI,.838)
      if(detail)caption(w,c,8.371,.783,4.547,.781,'ТНС энерго','#ddd4c4','#145939')
      const a=d.stairs
      if(a)steps(w,u,a,true,0x92867d)
      const rise=a?.height||.025
      w.rect(0x776b57,c,1.863,.099,5.485,3.715)
      w.rect(0x817966,c+4.519,1.833,.106,2.243,3.642)
      doors(w,u,rise,.174,1.556,2.597,0x302a27,0x4d5653)
      for(const s of [-1,1])w.rect(pine,u+s*1.046,2.203,.163,.264,.428)
      w.box(beige,c,3.648,.344,n,.124,.782)
      w.box(chrome,c,h,.431,n,.092,.872)
      if(detail)for(const y of [4.494,6.445]){
        w.box(0xbebdb2,n-.677,y,.937,.715,.563,.407)
        w.ring(0x444440,n-.527,y,1.151,.214,0,13)
      }
    }else if(n>4){
      const count=Math.floor(n/3.104)
      for(let j=0;j<count;j++)for(const y of [2.192,5.787])
        opening(w,n*(j+.5)/count,y,1.984,1.661)
    }
  }
  g.use('plain').horizontal(0x999994,b,h)
}

function curtain(w,l,r,b,t,count,d=.079){
  const pitch=(r-l)/count,m=(l+r)/2,y=(b+t)/2
  for(let i=0;i<count;i++){
    const u=l+pitch*(i+.5)
    officeGlass(w,8+i%6,u,y,d,pitch,t-b,0xa9bbc2,.888)
    w.rect(chrome,u-pitch*.5,y,d+.017,.069,t-b)
  }
  for(const yy of [b,b+.417,t-.452,t])w.rect(chrome,m,yy,d+.021,r-l,.063)
}

function supermarket(g,b,detail){
  const h=b.h
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i),n=w.len,m=n/2
    w.rect(0xe4e3df,m,h*.5,.014,n,h)
    w.rect(0x858889,m,.244,.034,n,.489)
    w.box(0x959697,m,h,.063,n+.056,.154,.178)
    if(i===0){
      const door=b.doors.find(d=>d.kyrli71?.key==='spar')
      const u=door.kyrli71.u,a=door.stairs
      curtain(w,6.638,n-.627,.543,h-1.446,14)
      w.box(0xdcdad4,(n+6.324)/2,h-.779,1.073,n-6.324,1.576,2.157)
      w.box(0x898982,(n+6.324)/2,h-1.608,1.061,n-6.324,.11,2.173)
      for(const x of [6.541,10.48,22.17,29.789,n-.541]){
        w.cylinder(0x9a9d9e,x,(h-1.463)/2,1.952,.164,h-1.463)
        w.cylinder(0x78797b,x,1.346,1.952,.187,2.674)
      }
      if(a)steps(w,u,a,false,0xb0aba2)
      const red=0xcd2823,rise=a?.height||.04
      for(const s of [-1,1])w.box(red,u+s*4.344,2.473,1.015,.519,4.263,1.981)
      w.box(red,u,4.395,1.015,9.206,.529,1.981)
      doors(w,u,rise,.287,6.407,2.986,0x69767b,0x86979b,4)
      w.rect(0x6a7779,u,3.719,.328,7.966,.091)
      if(detail){
        caption(w,m-1.75,h+.638,1.713,14.218,1.765,'EUROSPAR','#e3e3da','#a71f22')
        w.ring(pine,m+6.582,h+.645,1.717,.966,.784,18)
        w.rect(pine,m+6.582,h+.516,1.748,.182,.786)
        w.batch.quad(pine,w.point(m+5.988,h+.521,1.765),w.point(m+7.176,h+.521,1.765),
          w.point(m+6.612,h+1.316,1.765),w.point(m+6.552,h+1.316,1.765))
        for(let j=0;j<7;j++)w.box(chrome,m-8.152+j*2.351,h+.287,1.556,.096,.845,.112)
        caption(w,3.309,5.889,.083,5.969,2.364,'SPAR  FRESH','#286157','#f5eee5')
      }
    }else if(i===4){
      const gym=b.doors.find(d=>d.kyrli71?.key==='gym')
      for(let j=0;j<6;j++)opening(w,(j+.5)*n/6,7.006,2.37,1.471)
      const u=gym.kyrli71.u
      doors(w,u,.02,.168,1.849,2.427,0x505052,0x969da2)
      w.box(0x5e6459,u,2.631,.726,3.216,.201,1.524)
      if(detail)caption(w,u,3.253,.185,4.242,.861,'АСТРОН','#364433','#f4f2dc')
    }else if(i===6){
      curtain(w,n-13.628,n-.143,.624,3.448,7)
      if(detail)caption(w,n-6.864,6.148,.109,11.971,2.513,'EVERY DAY  FRESH','#42685b','#faf6e9')
    }else if(i===1){
      for(let j=0;j<5;j++)opening(w,(j+.5)*n/5,6.918,2.432,1.354)
    }else if(i===5)for(let j=0;j<4;j++){
      w.rect(0x595d5c,6.326+5.67*j,1.738,.049,3.527,3.393)
      w.rect(0x99978c,6.326+5.67*j,1.728,.073,3.281,3.211)
    }
  }
  g.use('plain').horizontal(0x888d91,b,h)
}

function sports(g,b,detail){
  const orange=0xe57727,belt=0xb3392d,h=b.h
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,b.p,i),n=w.len,m=n/2
    w.rect(0xe5dcc4,m,h*.5,.014,n,h)
    w.rect(0x5a5756,m,.324,.029,n,.648)
    w.box(belt,m,h-.386,.073,n+.042,.79,.208)
    if(i===2||i===0){
      const offset=i===2?n-7.094:7.094
      for(const x of [7.094,n-7.094])w.rect(orange,x,h*.5,.041,14.18,h-.846)
      for(let j=0;j<10;j++){
        const u=(j+.5)*n/10
        opening(w,u,5.975,4.271,1.108,.061)
        if(u>14.2&&u<n-14.2&&j%3)opening(w,u,2.218,1.207,1.054,.061)
      }
      if(detail)for(let j=1;j<64;j++){
        const u=j*n/64
        if(u<14.2||u>n-14.2)w.rect(0xc45619,u,h*.5,.062,.015,h-.877)
      }
      if(i===2){
        const u=b.doors.find(d=>d.kyrli71.key==='astron').kyrli71.u
        w.rect(0xd0cebf,u,1.966,.126,4.334,3.913)
        doors(w,u,.024,.205,2.485,2.887,pearl,0x82929a)
        w.cylinder(belt,u,3.609,.39,2.556,.528,2.556,22)
        w.cylinder(0x494747,u,3.321,.39,2.499,.073,2.499,22)
        if(detail){
          caption(w,n-10.274,7.976,.219,11.38,.669,'ФИТНЕС-КЛУБ','#b3392d','#fff8ee')
          caption(w,n-2.835,7.976,.22,3.12,.668,'АСТРОН','#b3392d','#fff8ee')
        }
      }
      if(detail)for(const x of [offset<15?n-7.28:7.28,offset<15?n-11.969:n-10.92]){
        w.box(0x666462,x,1.437,.106,1.018,2.171,.119)
        w.box(0x8c8580,x,1.446,.167,.864,2.111,.039)
      }
    }else{
      w.rect(orange,m,5.673,.025,n,3.543)
      for(let j=0;j<5;j++)opening(w,(j+.5)*n/5,5.94,3.908,1.11)
      if(i===3){
        const d=b.doors.find(d=>d.kyrli71.key==='simple'),u=d.kyrli71.u
        curtain(w,n-10.97,n-.536,.605,3.338,6,.086)
        if(d.stairs)steps(w,u,d.stairs,true,0x94908c)
        doors(w,u,d.stairs?.height??0,.153,1.841,2.449,chrome,0x789592)
        w.box(0x65772c,n-5.7,3.663,.417,10.06,.166,1.055)
        if(detail)caption(w,n-5.7,3.674,.979,9.948,.731,'ПРОСТАЯ ЕДА','#548236','#fff8dd')
        for(let j=0;j<5;j++)opening(w,2.59+j*4.245,2.172,2.67,1.447)
      }
    }
  }
  g.use('plain').horizontal(0x999994,b,h)
}

const warmGrey=0xb3aea2,brick=0xb66e44,shadow=0x594537,ivory=0xece9df,blue=0xa7c2d0
function furnitureRibbon(w){
  // The porcelain bands turn around the main volume above street level.
  // Limit their projection to the suspended frieze, above the pavements.
  const n=w.len,h=w.b.h,left=3.176,right=n-.141,a=right-left
  const depth=x=>.073+.74*Math.sin(Math.PI*(x-left)/a)
  const strip=(tone,l,r,b,t,d)=>{
    w.batch.quad(tone,w.point(l,b,depth(l)+d),w.point(r,b,depth(r)+d),
      w.point(r,t,depth(r)+d),w.point(l,t,depth(l)+d))
  }
  const count=w.detail?45:14
  for(let i=0;i<count;i++){
    const l=left+i*a/count,r=left+(i+1)*a/count
    strip(0xa6a6a4,l,r,8.059,h,.01)
    strip(blue,l+.005,r-.005,8.201,8.957,.021)
    strip(ivory,l+.005,r-.005,8.974,11.027,.023)
    strip(0x696b6b,l+.005,r-.005,11.029,11.533,.017)
    strip(0xcdcac4,l+.005,r-.005,11.547,h,.017)
    if(w.detail)strip(0xbdb9ad,l,r,9.98,9.998,.026)
  }
  if(!w.detail)return
  const f=(t,x,width,color)=>caption(w,x,10.017,depth(x)+.324,width,1.102,t,'#eeeae0',color)
  f('АНГСТРЕМ',8.515,7.049,'#373631')
  f('askona',17.163,7.326,'#10877b')
  f('СОНУМ',25.983,7.446,'#504c44')
  f('ORMATEK',35.967,8.348,'#a8502d')
  for(let i=0;i<8;i++)w.box(chrome,13.984+i*2.824,h+.312,.502,.087,.781,.117)
  caption(w,23.817,h+.772,.904,18.617,1.678,'ПЛАНЕТА МЕБЕЛИ','#eee8de','#b22842')
  caption(w,23.817,h-.591,.953,10.464,1.269,'КИНОТЕАТР','#666366','#f8f6ee')
  const q=(x,y)=>w.point(x,h+y,.942)
  w.batch.quad(0x157a80,q(10.086,.034),q(10.827,1.974),q(12.681,.147),q(11.451,.853))
  w.batch.quad(0xc43254,q(11.451,.853),q(12.681,.147),q(13.594,1.996),q(12.281,1.199))
}

function furnitureFront(w,b){
  const n=w.len,d=b.doors.find(d=>d.kyrli71?.key==='front'),u=d.kyrli71.u
  const recess=u-5.307
  const left=3.154,span=n-left-.052,m=(n+left)/2
  w.rect(warmGrey,m,4.646,.046,span,7.393)
  w.rect(0x5d5547,m,.436,.058,span,.872)
  for(const [low,high,tint]of [[.857,1.933,0xbba16d],[1.951,2.898,blue],[2.921,3.682,brick],
    [3.695,4.903,blue],[4.914,5.572,0xc3a574],[5.597,6.401,blue],[6.419,7.382,brick],[7.395,8.241,blue]]){
    const l=left,r=high>7.38?n:recess
    w.rect(tint,(l+r)*.5,(low+high)*.5,.081,r-l,high-low)
  }
  if(w.detail)for(let i=0;i<27;i++)w.rect(0x928572,left+i*(recess-left)/27,4.621,.094,.012,7.117)
  w.box(0xd2d0c3,1.581,b.h/2,.081,3.167,b.h,.171)
  for(let j=0;j<3;j++){
    const x=1.585,y=2.623+3.536*j
    w.rect(j===2?0x493f3c:0x62615e,x,y,.192,2.561,2.954)
    for(let i=0;i<5;i++)w.rect(i%2?0xd4c796:0xb8a582,x,y+.858-i*.406,.206,1.963,.128)
  }
  // Old direct approaches remain usable while the two verified public
  // entrances lead to the common stairway and all three trading floors.
  if(d.stairs)steps(w,u,d.stairs,false,0x928c81)
  const rise=d.stairs?.height??.011
  const lintel=7.573
  w.rect(shadow,u,lintel/2,.124,10.651,lintel)
  curtain(w,u-4.311,u+4.311,.502,4.419,6,.162)
  w.box(brick,u,5.436,.283,9.416,1.939,.48)
  for(const s of [-1,1])w.box(ivory,u+s*4.867,lintel/2,.431,1.133,lintel,.946)
  w.box(ivory,u,6.999,.434,10.794,1.182,.956)
  w.box(0x463626,u,4.463,.33,8.662,.123,.619)
  doors(w,u,rise,.261,6.124,2.881,0x444342,0x8c979b,4)
  const start=u+5.454
  curtain(w,start,n-.096,.496,3.559,4,.193)
  if(w.detail){
    caption(w,(n+start)/2,3.92,.293,n-start-.234,.658,'ШАТУРА','#eae6d8','#5e411d')
    for(let i=0;i<3;i++)w.rect([0x92bb26,0x84a139,0x727873][i],start+i*1.632+.823,1.876,.226,1.451,2.333)
  }
  furnitureRibbon(w)
}
function furniture(g,b,detail){
  const h=b.h
  for(let i=0;i<5;i++){
    const w=side(g,b,detail,b.p,i),n=w.len,m=n/2
    w.rect(ivory,m,h/2,.016,n,h)
    w.rect(0x6a6053,m,.359,.041,n,.721)
    w.box(chrome,m,h,.063,n+.046,.162,.188)
    if(i===0)furnitureFront(w,b)
    else if(i===1){
      curtain(w,.073,n-.073,.498,3.419,5)
      w.rect(0x657077,m,5.954,.075,n,1.232)
      const u=2.85
      doors(w,u,.02,.162,1.635,2.622,0x544e42,0x82919c)
      if(detail)caption(w,m,4.278,.145,5.261,.865,'Шатура','#eceadb','#59432e')
    }else if(i===2){
      const light=n*.54
      w.rect(0xccc8be,m,h*.521,.037,n,h*.883)
      for(const y of [5.391,9.433]){
        w.rect(blue,light/2,y,.079,light,1.406)
        w.rect(brick,light/2,y+.839,.066,light,.303)
        for(let j=1;j<24;j++)w.rect(chrome,light*j/24,y,.091,.052,1.405)
      }
      curtain(w,.15,light,.398,3.66,23)
      for(let j=0;j<=4;j++)w.box(ivory,.164+j*(light-.326)*.25,4.187,.15,.317,8.371,.265)
      for(let j=0;j<3;j++){
        const x=light+5.331+j*10.428
        w.rect(j===1?0x75837a:0xb5b0aa,x,6.214,.082,9.544,9.165)
        if(detail)caption(w,x,6.411,.147,8.139,1.034,['МебельЕР','СИНЕМА ЭЛ','ORMATEK'][j],'#555453','#f6edde')
      }
      const main=b.doors.find(d=>d.kyrli71?.key==='east')
      const u=main.kyrli71.u
      if(main.stairs)steps(w,u,main.stairs,false,0x858280)
      doors(w,u,main.stairs?.height??.018,.186,3.577,2.944,0x4f4f4f,0x869196)
      w.box(brick,u,3.819,.764,6.389,.237,1.587)
      if(detail)caption(w,u,3.923,1.585,6.218,.577,'ПЛАНЕТА МЕБЕЛИ','#8d3926','#fff5dc')
      for(const v of [11.63,19.79])doors(w,v,.018,.178,1.481,2.335,0x58544e,0x9ca5a5)
    }else{
      const k=i===3?10:17
      for(let j=0;j<k;j++){
        const x=n*(j+.5)/k
        for(const y of [5.439,9.15])opening(w,x,y,2.148,1.463)
        if(detail)w.rect(0xaaa79c,j*n/k,h*.5,.054,.041,h-.141)
      }
      if(i===3)doors(w,11.24,.033,.243,1.937,2.501,0x484745,0x82898f)
    }
  }
  g.use('plain').horizontal(0x949696,b,h)
}

export function kyrliShops71(g,b,detail){
  if(b.id===10782)return furniture(g,b,detail)
  if(b.id===23154)return sports(g,b,detail)
  if(b.id===10532)return supermarket(g,b,detail)
  if(b.id===7956)return energy(g,b,detail)
}
