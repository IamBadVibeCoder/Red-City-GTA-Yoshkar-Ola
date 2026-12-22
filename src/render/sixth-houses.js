// The sixth district, by construction series. Local x follows the footprint.
// The exposed sides of a through passage are part of the survey polygons.
import {Earcut} from 'three/src/extras/Earcut.js'
import {aperture} from '../geo/soviet.js'
import {side,face,cladding,soffitLamp} from './academic-base.js'
import {caption,venueWall,doors,steps} from './venue-parts.js'
import {residenceSeed} from './home-lights.js'

const ivory=0xefe9d6,chalk=0xe7dcbf,clay=0xb45539,base=0x8c8173
const coal=0x57524d,rust=0xa46349,pipe=0xd49837,sand=0xdfbd72
const finishes={
  vault:[0xcac1a9,0x806952,0xd4c4a8,3],
  tile:[0xf7f5e8,0x8c8077,0xd2c7af,1],
  coral:[0xf6e5bb,0x843d2d,0xc45c39,1],
  ochre:[0xdeb771,0x6a483d,0xa45134,1],
  silicate:[0xf6f3e8,0x995640,0xd5ccb3,1],
  panel:[0xdedbcf,0x836452,0xc17b62,2],
  step:[0xd1cbbb,0x6f5844,0xcbae82,3]
}
const shaded=[0xf3ebd8,0xbfb698,0xacaead,0xc3b7a0,0xdedbc8,0xcecdca,0xe9cea5,0xd6dfdc]
const glazing=[23,21,24,25,26,29,20,21,23]

function masonry(w,c,u,y,d,width,h,tile,shadow){
  if(tile!==1||!w.detail)return (w.detail?cladding:face)(w,c,u,y,d,width,h,tile,shadow)
  const n=Math.max(1,Math.round(width/3.476)),m=Math.max(1,Math.round(h/2.888))
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)
    face(w,c,u+((i+.5)/n-.5)*width,y+((j+.5)/m-.5)*h,d,width/n,h/m,tile,shadow)
}
function openings(w){
  const u=[]
  for(const d of w.b.doors){
    if(d.nz*w.cos-d.nx*w.sin<.97)continue
    const a=d.x-w.x,c=d.z-w.z
    if(Math.abs(c*w.cos-a*w.sin)>1.4)continue
    const x=a*w.cos+c*w.sin
    if(x>=0&&x<w.len)u.push({x,d,w:d.extra?3.06:4.59})
  }
  return u
}
function pane(w,cx,y,d,width,h,seed,m=0){
  const tone=shaded[seed%8],key=glazing[seed%9]
  const jamb=seed%13<3?0xb9ac94:ivory
  if(w.detail)w.rect(0x665f55,cx,y+.038,d-.017,width+.181,h+.182)
  w.rect(jamb,cx,y,d,width+.08,h+.088)
  face(w,tone,cx,y,d+.011,width-.037,h-.046,key,.878,seed)
  if(!w.detail)return
  for(let n=1;n<m;n++)w.rect(jamb,cx+(n/m-.5)*width,y,d+.021,.071,h)
  if(seed%8===1)w.rect(jamb,cx,y+h*.223,d+.024,width,.051)
  w.rect(0xb7af9c,cx,y-h*.5-.064,d+.053,width+.182,.083)
}
function window(w,i,j,x,pitch,a,bottom=0){
  const {b,detail}=w
  const key=b.sixthHome,step=w.step
  const width=Math.min(pitch*.68,key==='vault'?1.61:key==='ochre'?2.075:1.886)
  const low=Math.max(a.length>0&&a.some(v=>Math.abs(v.x-x)<v.w/2+width/2)?1:0,bottom)
  if(key==='coral'&&j%3===0){
    const W=Math.min(pitch-.07,width+.534)
    masonry(w,clay,x,b.h*.505,.031,W,b.h*.984,0,.873)
  }
  for(let k=low;k<b.levels;k++){
    const seed=residenceSeed(b.id,i,j,k)
    const y=k*step+step*.676
    const W=seed%5===1?width*.84:width
    pane(w,x,y,.071,W,1.535,seed,W>1.55?2:1)
    if(detail&&k>0&&k<6&&seed%19===1&&pitch>2.42){
      const p=x+(j%2?-.221:.221)
      w.box(0xdcd6c7,p,y-1.159,.251,.768,.476,.384)
      w.rect(0x9a8f7f,p-.095,y-1.164,.448,.437,.389)
      w.rect(0x486367,p+.231,y-1.12,.45,.127,.067)
    }
  }
}

// Steel frames and insulated or open balconies share one backing prism.
// Recessed bays stay behind concrete buttresses. The irregular ochre and
// white wedges repeat on the street face of no. 120, including in the LOD.
function gallery(w,i,j,x,width,street,clearance){
  const {b,step,detail}=w,key=b.sixthHome
  const cut=key==='vault',tiled=key==='tile',coral=key==='coral'
  const first=(cut||tiled)&&!clearance?0:1
  const y0=.498+step*first,cap=.498+step*b.levels
  const out=cut?.691:tiled?.454:coral?.294:key==='ochre'?.216:.313
  const body=key==='coral'?0xeac88b:finishes[key][2]
  w.box(0x766856,x,(y0+cap)/2,out*.45,width,cap-y0,out*.89)
  for(const k of [-1,1]){
    w.box(coral?ivory:body,x+k*(width/2-.078),(y0+cap)/2,out*.47,.185,cap-y0+.027,out+.119)
  }
  const W=width-.144,low=step*(cut?.475:.441),glazed=step-low
  for(let k=first;k<b.levels;k++){
    const seed=residenceSeed(b.id,i,j,k),y=k*step+.498
    const gold=cut&&street
    const wall=gold?0xffefcf:cut?shaded[seed%4+1]:coral&&k%3===2?chalk:body
    const open=seed%13===2
    const u=out+(open?.019:0)
    face(w,wall,x,y+low/2,u,W+.04,low+.014,coral?0:tiled?1:3,.814)
    if(gold){
      const a=x-W*.5,e=x+W*.5,r=k%2===1
      const high=y+low-.11,mid=y+low*.43
      w.batch.quad(k%3===1?0xc99747:0xdbb975,
        w.point(a,r?mid:y+.07,u+.016),w.point(e,r?y+.07:mid,u+.016),
        w.point(e,r?mid:high,u+.016),w.point(a,r?high:mid,u+.016))
    }
    const n=Math.max(2,Math.round(W/.905))
    if(open&&detail){
      const c=y+low+.5*glazed
      w.rect(0x3e3732,x,c,out-.05,W,glazed)
      face(w,0x8c9088,x-W*.082,c,out-.034,.57*W,.85*glazed,22,.474,seed)
      w.box(base,x,y+low,out+.023,W,.09,.181)
      if(seed%2)w.box(0x8c4f39,x+.161*W,y+low+.104,out+.043,.65,.208,.146)
    }else{
      pane(w,x,y+low+glazed*.5,out+.012,W-.085,glazed-.097,seed,n)
    }
    if(detail&&k<5){
      w.rect(0x998770,x,y+.017,out+.049,W,.064)
      if(tiled||seed%5===4)for(let f=1;f<n;f++)
        w.rect(0xb5a98b,x+W*(f/n-.5),y+.5*low,out+.036,.032,low)
    }
  }
  w.box(coal,x,cap,.37*out,width+.13,.079,.218+1.3*out)
  w.box(0x8a8275,x,y0-.038,out*.514,width+.061,.106,out+.078)
}

function service(w,open){
  const scheme=w.b.sixthHome
  for(const {x,d} of open){
    if(d.extra){
      const cast=scheme==='vault'||scheme==='step'
      const c=cast?0xe5d28f:scheme==='tile'?chalk:scheme==='coral'?rust:0x9d694a
      w.rect(c,x,1.31,.052,3.271,2.646)
      w.box(0x615d58,x,2.673,.471,3.424,.164,1.578)
      for(const k of [-1,1])w.box(c,x+k*1.551,1.32,.206,.161,2.638,.42)
      if(!w.detail)continue
      w.box(0x675948,x+1.078,1.433,.057,.486,.555,.102)
      w.rect(0xffefd7,x+1.078,1.441,.122,.384,.486)
      w.rect(0x9c928a,x+1.078,1.5,.131,.302,.038)
      soffitLamp(w,x,2.571,.991,.471,.163)
    }else{
      const dim=scheme==='ochre',gum=d.id===2080
      const color=gum?0x9e3933:dim?0xbf4328:scheme==='tile'?0x759a67:base
      const width=Math.min(8.211,Math.max(3,Math.min(w.len-x,x)*2-.18))
      w.rect(color,x,3.053,.063,width,.901)
      w.box(0x564f42,x,3.517,.254,width+.174,.098,.721)
      if(gum){
        // The small return wall is the entrance to the retail annex.
        w.rect(0xf6e8d0,x,1.379,.051,width+.033,2.727)
        if(w.detail)caption(w,x,2.48,1.112,2.341,.208,'САШЕНЬКА • РЕМОНТ','#653c2e','#fff4d8')
      }
      if(width>5.85)for(const k of [-1,1]){
        const end=(width-2.783)*.5
        pane(w,x+k*(1.243+end*.5),1.751,.085,end,1.604,114+d.id%13,3)
      }
    }
  }
}

function facade(w,i){
  const {b,detail,len}=w,key=b.sixthHome
  const [stone,plinth,trim,tile]=finishes[key]
  const cut=key==='vault',tileBlock=key==='tile'
  const step=w.step=(b.h-.812)/b.levels
  const axial=cut?Math.abs(w.sin)<.68:tileBlock?i!==13&&i!==4:len>7
  const street=cut&&w.cos>.25
  const half=len*.5
  const ports=openings(w)
  const tunnel=cut&&(b.id===330?i===10:i===4)||tileBlock&&(b.id===29837?i===13:i===4)||
    b.id===8154&&i===2||b.id===8155&&i===2||b.id===29716&&i===4||b.id===29717&&i===4||
    b.id===28836&&(i===33||i===23)||b.id===28835&&i===7||b.id===28837&&i===17
  masonry(w,stone,half,b.h*.5,0,len+.012,b.h+.027,tile,.894)
  if(tunnel){
    face(w,0x766e62,half,2.025,.018,len+.011,4.094,3,.632)
    face(w,0x978c7a,half,.823,.029,len+.025,1.687,3,.617)
    if(detail&&len>3){
      w.rect(0x48433f,half,.489,.037,len,.047)
      w.rect(0x6d6154,half,2.601,.037,len,.077)
      w.rect(0x544e42,half,1.856,.038,.057,3.717)
      for(const k of [.13,.87]){
        w.box(0x8e7947,k*len,.351,.098,.212,.703,.202)
        w.rect(0x332c27,k*len,.443,.206,.214,.169)
      }
    }
    return
  }
  const plinthH=key==='ochre'?1.088:cut?.699:.506
  masonry(w,plinth,half,plinthH*.45,.023,len,plinthH*1.14,3,.771)
  w.rect(coal,half,b.h-.069,.029,len+.014,.16)
  if(len<.61)return
  if(detail){
    w.box(0xae9e87,half,b.h-.207,.037,len+.023,.123,.241)
    w.rect(0x7d786c,half,plinthH+.056,.037,len,.075)
    if(cut||key==='step'){
      for(let f=1;f<b.levels;f++)w.rect(0x938771,half,.47+step*f,.013,len,.029)
      for(let f=1;f<len/3.78;f++)w.rect(0xaa9c83,f*3.78,b.h*.5,.014,.028,b.h-.58)
    }
  }
  if(key==='coral'){
    for(const k of [.132,len-.132])w.rect(clay,k,b.h*.5,.018,.222,b.h)
    w.rect(clay,half,1.94,.027,len,2.914)
  }
  if(key==='ochre'||tileBlock){
    const W=Math.min(.514,len*.148)
    for(const k of [.5*W,len-.5*W])w.box(trim,k,b.h*.5,.019,W,b.h-.18,.12)
  }
  if((cut||tileBlock)&&detail){
    w.bar(pipe,[0,3.744,.824],[len,3.744,.824],.057,5)
    // Both ends terminate in a return elbow with a collar.
    for(const a of [0,len]){
      w.bar(pipe,[a,3.744,.824],[a,3.744,.023],.054,5)
      w.cylinder(0x72583d,a,3.744,.824,.073,.131,.073,5)
    }
    for(let k=1.6;k<len;k+=4.71){
      w.box(coal,k,3.719,.415,.066,.059,.84)
      w.rect(0x715b3b,k,3.744,.896,.094,.153)
    }
  }
  if(len<2.8)return
  const columns=Math.max(1,Math.round(len/(cut?3.386:3.102)))
  const pitch=len/columns
  const exposed=key==='ochre'&&len<11&&len>5.6
  const serial=cut?(street?1:0):key==='step'?1:key==='ochre'?0:2
  for(let j=0;j<columns;j++){
    const pair=cut||tileBlock||key==='silicate'
    const n=pair?2:1,span=pitch*n
    const x=(j+n*.5)*pitch
    const clear=ports.some(p=>Math.abs(p.x-x)<span/2+p.w*.5+.348)
    const recessed=key==='coral'&&len>15&&(j%6===1||j%6===2)
    const loggia=(axial||exposed)&&n+j<=columns&&(
      recessed||exposed&&j===0||j%(pair?4:5)===serial&&len>5.9
    )
    if(loggia){
      gallery(w,i,j,x,span*(cut?.957:.856),street,clear)
      j+=n-1
    }else{
      const px=(j+.5)*pitch
      window(w,i,j,px,pitch,ports,clear&&ports.length?1:0)
    }
  }
  service(w,ports)
}

function flatSpan(g,s){
  // Earcut emits a downward winding on the x,z plane. Reverse just the
  // roof, keeping the soffit visible to a low car camera.
  const p=s.p,idx=Earcut.triangulate(p),plain=g.use('plain')
  const point=i=>[p[2*i],s.base,p[2*i+1]]
  for(let i=0;i<idx.length;i+=3){
    const c=point(idx[i+2])
    plain.quad(0x786c5e,point(idx[i]),point(idx[i+1]),c,c)
  }
}
function curvedSpan(g,b,s,detail){
  // The axis is 11.7 m long with unequal openings at either end. A point
  // at t=0 is the inner edge of b331. Interpolate both radius and centre.
  const n=detail?22:14,top=s.base+1.39,plain=g.use('plain')
  const cross=[aperture(s,0),aperture(s,1)]
  const at=(end,k)=>{
    const a=cross[end],angle=Math.PI*k/n,r=-a.r*Math.cos(angle)
    return [a.x+a.c*r,s.base+a.r*s.riseFactor*Math.sin(angle),a.z+a.s*r]
  }
  const lift=p=>[p[0],top,p[2]]
  for(let k=0;k<n;k++){
    const a=at(0,k),b0=at(0,k+1),c=at(1,k+1),d=at(1,k)
    // Facade normals point NW and SE. The barrel faces the pavement.
    plain.quad(0xbdb29e,b0,a,lift(a),lift(b0))
    plain.quad(0xd0bfa5,d,c,lift(c),lift(d))
    plain.quad(0x837868,a,b0,c,d)
  }
  for(const i of [1,3]){
    const w=side(g,b,detail,s.p,i)
    w.ring(0xc9baa1,w.len/2,s.base,.025,w.len/2+.116,w.len/2,n,0,Math.PI,s.riseFactor)
    if(detail){
      w.bar(pipe,[-.4,top+.033,.211],[w.len+.404,top+.033,.211],.068,6)
      for(const u of [-.4,w.len+.4]){
        w.bar(pipe,[u,3.744,.211],[u,top+.033,.211],.068,6)
        w.bar(pipe,[u,3.744,.211],[u,3.744,.835],.068,6)
      }
      w.box(0x655b46,w.len*.5,top-.036,.087,.629,.169,.261)
      w.rect(0xffddb4,w.len*.5,top-.036,.225,.501,.119)
    }
  }
  return top
}
function passage(g,b,s,detail){
  const plain=g.use('plain'),top=s.riseFactor?curvedSpan(g,b,s,detail):s.base
  if(!s.riseFactor)flatSpan(g,s)
  plain.horizontal(0x696159,s,b.h)
  const step=(b.h-.812)/b.levels
  for(let i=0;i<s.p.length/2;i++){
    const w=side(g,b,detail,s.p,i),len=w.len
    if(len<.012)continue
    const [stone,,,tile]=finishes[b.sixthHome]
    masonry(w,stone,len*.5,(top+b.h)*.5,-.029,len+.018,b.h-top+.013,tile,.88)
    if(len>5.18||len<1)continue
    w.rect(0x706459,len*.5,b.h-.08,.018,len,.179)
    if(!s.riseFactor){
      w.box(0x8a7863,len*.5,top+.056,-.03,len,.147,.219)
      if(detail)soffitLamp(w,len*.5,top-.017,-.439,Math.min(.717,len*.647),.214)
    }
    for(let k=1;k<b.levels;k++){
      const y=k*step+step*.67
      if(y-top<.86)continue
      const seed=residenceSeed(b.id,i,4,k)
      pane(w,len*.5,y,.074,Math.min(len*.58,1.678),1.482,seed,2)
    }
  }
}

function labelled(w,x,y,d,width,h,title,color,ink='#fff9ea'){
  w.box(Number.parseInt(color.slice(1),16),x,y,d,width,h,.113)
  if(w.detail)caption(w,x,y,d+.066,width-.062,h-.026,title,color,ink)
}
function chainStore(g,d,detail){
  const w=venueWall(g,d.b,detail,{...d,angle:Math.atan2(-d.nx,d.nz)})
  const h=d.stairs?.height||0
  const pharmacy=d.id===7621,market=d.id===2410,windows=d.id===7622
  if(d.stairs)steps(w,0,d.stairs,true,market?0x49443f:0xb4aea4)
  const frame=market?0x283637:ivory
  const W=market?3.34:pharmacy?2.287:1.886
  w.rect(frame,0,h+1.201,.153,W+.344,2.553)
  doors(w,0,h,.195,W,2.416,frame,0xc0caca,market?4:2)
  if(market){
    const fir='#18635f'
    w.box(0x444949,0,3.051,.647,13.37,.132,1.66)
    labelled(w,0,3.52,1.444,13.45,.971,'✥   ПЕРЕКРЁСТОК',fir)
    for(const k of [-1,1]){
      w.cylinder(ivory,k*d.stairs.half,1.534,.892,.103,3.064,.108,8)
      if(detail)soffitLamp(w,k*.772,2.967,1.147,.936,.135)
    }
    if(detail)for(let i=0;i<38;i++){
      const len=(i*17%19)*.015+.054
      w.rect(0xe4c99b,-6.14+i*.323,2.979-len*.5,1.369,.014,len)
    }
  }else if(pharmacy){
    w.box(0x544e42,0,3.521,.613,4.184,.126,1.342)
    labelled(w,0,3.96,1.243,4.329,.816,'АПТЕКА  Максавит','#bf3535')
    w.box(0xa83a28,2.448,3.949,1.242,.936,.282,.299)
    w.box(0xa83a28,2.448,3.949,1.242,.298,.933,.306)
    if(detail){
      for(const k of [-1,1]){
        const end=d.stairs.depth,side=d.stairs.half*k
        w.bar(0xa12b24,[side,1.793,.036],[side,1.793,.861],.043,5)
        w.bar(0xa12b24,[side,1.793,.861],[side,.911,end],.043,5)
      }
      soffitLamp(w,0,3.435,.814,1.351,.184)
    }
  }else if(windows){
    labelled(w,0,2.972,.186,4.838,.938,'ЭКСПРЕСС   ДВЕРИ','#e96826')
    w.box(0xeb752c,-1.371,1.692,.207,.689,1.748,.113)
    if(detail)for(let k=0;k<4;k++)caption(w,-1.371,2.316-k*.416,.272,.593,.409,'ОКНА'[k],'#eb752c')
    for(let i=0;i<3;i++)w.rect(0xf5ebd7,.471,1.491-.123*i,.275,.412,.082)
  }else labelled(w,0,2.859,.193,3.872,.715,'НАША АПТЕКА','#37804f')
  if(market||pharmacy){
    for(const k of [-1,1]){
      const rx=k*W*.341
      w.rect(market?0x2d6553:0xc03733,rx,h+1.482,.278,.462,.621)
      if(detail)for(const y of [1.32,1.387,1.453,1.521])w.rect(0xf6e6c6,rx,h+y,.282,.361,.028)
    }
  }
  if(pharmacy&&detail){
    const c=0xe74944
    w.rect(c,2.448,3.949,1.405,.767,.081)
    w.rect(c,2.448,3.949,1.408,.087,.766)
  }
}

// Krasnoarmeyskaya 118A has a curved fourteen-storey core and two shorter
// wings. The lower two storeys form a continuous powder-blue retail base.
function highrise(g,b,detail){
  const plain=g.use('plain'),pitch=3.074
  // The hardstanding meets the inside of the curved service drive. Keep
  // the existing green verge between that drive and the roundabout.
  const edge=b.p.slice(30,50)
  const apron={p:[...edge,-2061.4,-1219.2,-2066.4,-1205.4,-2074.9,-1193.7,-2080.2,-1178.1,-2082.75,-1170.4]}
  g.use('tar').horizontal(0xe4e1d8,apron,-.025,4.4)
  const paving=g.use('paving')
  for(let i=2;i<edge.length;i+=2){
    const x=edge[i-2],z=edge[i-1],u=edge[i],v=edge[i+1]
    paving.strip(0xd5ccba,x,z,u,v,3.127,-.0172+i*.00014,3.21,.368,1.462)
  }
  for(const [section,s] of b.sixthParts.entries()){
    const n=section===2?14:10
    plain.horizontal(0x665c56,s,s.h)
    for(let i=0;i<s.p.length/2;i++){
      const w=side(g,b,detail,s.p,i),len=w.len
      if(len<.01)continue
      const inner=section===2?(i===4||i===12):section===0?i===16:i===18
      if(inner){
        if(section===2)masonry(w,0xd4c9af,len/2,37.18,0,len,12.445,1,.841)
        continue
      }
      const m=len*.5
      masonry(w,0xdfd7bf,m,s.h*.5,0,len+.029,s.h+.1,1,.886)
      w.rect(0xa8cacc,m,3.124,.033,len,6.359)
      w.rect(0x90adac,m,.411,.061,len,.872)
      w.rect(coal,m,s.h-.073,.035,len,.168)
      if(len<1.17)continue
      const open=openings(w)
      const red=0xad5034,blue=0xa9d0d5
      if(detail&&len>5.28){
        const x=len*.198
        w.box(0xd3cfc5,x,3.897,.318,.826,.511,.547)
        w.rect(0x877e71,x-.139,3.897,.604,.414,.429)
        w.rect(0x5c8290,x+.244,3.897,.604,.165,.074)
      }
      const front=section===2?i<4:section===0?i<16:i<8
      const cols=Math.max(1,Math.round(len/3.625)),dx=len/cols
      for(let j=0;j<cols;j++){
        const x=(j+.5)*dx,L=dx-.406
        const stripe=(cols>=3&&j%4===0)||(section===2&&cols===2&&j===0)
        const balcony=!stripe&&L>2.612&&(front||j%3!==0)
        const band=balcony?red:ivory
        if(stripe){
          w.rect(red,x,s.h*.5+3.1,.053,dx-.093,s.h-6.1)
          w.rect(0xd0b398,x,s.h*.5+3.1,.067,dx-.612,s.h-6.1)
          if(front&&L>2.43&&(i+j)%3===0){
            w.ring(red,x,s.h-.196,.101,dx*.499,dx*.371,9,0,Math.PI,.801)
            w.arch(chalk,x,s.h-.232,.101,dx*.751,dx*.318,dx*.318,9)
            w.ring(ivory,x,s.h+.052,.146,.442,.344,10)
            w.ring(0x49515e,x,s.h+.052,.168,.334,0,10)
          }
        }
        if(balcony){
          w.box(0x554843,x,3.118+s.h*.5,.091,L+.053,s.h-6.246,.198)
          for(const k of [-1,1])w.box(chalk,x+L*k/2,s.h*.5+3.079,.115,.208,s.h-6.18,.295)
        }
        const clear=open.some(o=>Math.abs(o.x-x)<(o.w+dx)*.5)
        for(let f=clear?1:0;f<n;f++){
          const seed=residenceSeed(b.id,i,j,f),y=f*pitch+.271
          if(f<=1){
            const width=Math.min(dx-.518,f===1&&front?3.654:1.887)
            if(width>.852)pane(w,x,y+1.773,.106,width,1.552,seed,width>2.24?3:2)
          }else if(balcony){
            const glaze=front&&seed%17!==1||seed%4!==2
            const color=(seed%5===1||f===2)?0xc5c1b6:band
            face(w,color,x,y+.596,.212,L,1.209,0,.741)
            if(glaze)pane(w,x,y+2.118,.228,L-.107,1.766,seed,4)
            else{
              face(w,0x927c71,x,y+2.094,.205,L*.677,1.414,25,.471,seed)
              w.rect(coal,x,y+1.186,.248,L,.072)
            }
          }else if(dx>1.311){
            const width=Math.min(L-.175,stripe?1.434:1.762)
            pane(w,x,y+1.581,.119,width,1.532,seed,2)
          }
        }
        if(detail&&dx>1.5){
          w.rect(blue,x+dx*.5-.036,3.135,.119,.086,6.25)
          w.rect(0xcbe5de,x,3.222,.144,dx,.093)
        }
      }
      for(const {x,d} of open)if(d.extra){
        w.rect(blue,x,1.397,.088,2.869,2.837)
        w.box(0x726454,x,2.625,.394,3.28,.197,1.375)
      }
    }
  }
  for(const d of b.doors)if(d.sixthShop)chainStore(g,d,detail)
}

function kioskWing(g,b,detail){
  const annex=b.sixthTop.annex,part=g.use('plain'),gum=b.id===29716
  const h=annex.h,market=b.id===30235,shade=gum?0x9a442e:market?0x175c59:0x9f3921
  part.horizontal(0x797265,annex,h)
  for(let i=0;i<annex.p.length/2;i++){
    const w=side(g,b,detail,annex.p,i),len=w.len
    if(len<.01)continue
    const half=len*.5,open=openings(w)
    masonry(w,gum?0xeedbc1:market?0xeee8da:0xb1704d,half,h*.5,0,len+.012,h,market?3:1,.795)
    w.rect(gum?0x914735:market?0x424342:0x673c29,half,.466,.014,len,.966)
    w.rect(gum?0xece3d6:shade,half,h-.196,.041,len,.49)
    w.box(0x564f42,half,h-.041,.049,len+.118,.108,.299)
    if(len<1.6)continue
    const windows=Math.max(1,Math.round(len/2.839)),unit=len/windows
    for(let n=0;n<windows;n++){
      const x=unit*(n+.5)
      if(open.some(v=>Math.abs(v.x-x)<unit/2+1.052))continue
      const W=unit-.476
      pane(w,x,1.825,.091,W,1.563,83+i*3+n,3)
      if(!detail)continue
      w.rect(0x594e45,x,1.046,.208,W+.153,.089)
      for(let j=0;j<3;j++){
        const color=[0xc9a96b,0x836044,0xa18143,0x6d8279,0x9d4541][(n+j)%5]
        w.rect(color,x+W*(j-1)*.317,1.216,.164,W*.249,.274)
        w.rect(0xefe3c9,x+W*(j-1)*.317,1.157,.179,W*.178,.083)
      }
    }
    service(w,open.filter(o=>!o.d.sixthShop))
  }
}
function penthouse(g,b,p,detail){
  g.use('plain').horizontal(0x756653,p,p.h)
  for(let i=0;i<p.p.length/2;i++){
    const w=side(g,b,detail,p.p,i)
    if(w.len<.01)continue
    const x=w.len*.5
    masonry(w,0xe6ddc7,x,(p.h+b.h)*.5,0,w.len,p.h-b.h,1,.857)
    w.rect(coal,x,p.h-.071,.024,w.len,.147)
    if(w.len>3.7)w.rect(coal,x,b.h+1.35,.034,.544,.244)
  }
}
export function sixthHomes(g,b,detail){
  if(b.sixthParts)return highrise(g,b,detail)
  const plain=g.use('plain')
  const top=b.sixthTop||b,first=b.sixthTop?.first||0
  plain.horizontal(0x736b5f,top,b.h)
  for(let i=0;i<top.p.length/2;i++){
    const w=side(g,b,detail,top.p,i)
    if(w.len>.001)facade(w,first+i)
  }
  if(b.sixthTop)kioskWing(g,b,detail)
  for(const d of b.doors)if(d.sixthShop)chainStore(g,d,detail)
  if(b.sixthAttic)penthouse(g,b,b.sixthAttic,detail)
  for(const s of b.spans||[])passage(g,b,s,detail)
}
