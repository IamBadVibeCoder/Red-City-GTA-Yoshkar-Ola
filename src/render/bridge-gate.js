import {Wall,stone,ivory,dark,gold,green,turn,spire,radial} from './masonry.js'
import {vault} from './gate.js'
import {eastGate,eastPortals} from '../geo/bridge-gate.js'
import {litLandmark} from './lit-landmark.js'

const brick=0xc85530,shade=0x9d4228,shadow=0x632923,brass=0xb48454,glass=0x273440,iron=0x4c3b35
const half=Math.PI*.5,main=eastPortals[1],origin=eastGate.at(main.u,.067)
const H=15.876,deck=29.697

function facade(b,u,d,turn=0){
  const p=eastGate.at(u,d)
  return new Wall(b,p.x,p.z,eastGate.angle+turn)
}
function block(f,color,x,bottom,top,d,length,width){f.box(color,x,(bottom+top)*.5,d,length,top-bottom,width)}
function opening(w,p,lo,hi,near){
  const {u,r,sill,back,front,top}=p
  const d=(back+front)*.5,depth=front-back
  for(const [l,h] of [[lo,u-r],[u+r,hi]]){
    const x=(l+h)*.5
    block(w,brick,x,0,top,d,h-l,depth)
    if(!near)continue
    block(w,0x927c70,x,0,1.091,d,h-l+.023,depth+.048)
    block(w,0xb6a194,x,.006,.492,d,h-l+.047,depth+.073)
    block(w,0xbaaba5,x,.527,1.055,d,h-l+.041,depth+.069)
    for(const z of [back-.04,front+.04]){
      const n=Math.ceil((h-l)/1.2)
      for(let j=1;j<n;j++){
        w.rect(iron,l+j*(h-l)/n,.26,z,.012,.481)
        w.rect(dark,l+(j-.45)*(h-l)/n,.786,z,.014,.489)
      }
    }
  }
  vault(w,u,r,sill,d,depth*.5,top,brick,0x773125,near?16:7)
  for(const sign of [-1,1]){
    const z=d+sign*depth*.5
    for(let i=0;i<(near?3:1);i++){
      const q=r+.151*i,E=z+sign*(.177-i*.061)
      const color=[shadow,shade,0xd3653d][i]
      w.ring(color,u,sill,E,q+.153,q,near?16:7,0,Math.PI)
      for(const k of [-1,1])w.rect(color,u+k*(q+.074),sill*.5,E,.154,sill)
    }
    if(!near)continue
    const x=u+sign*(r-.031)
    for(const k of [-1,1]){
      const v=d+k*(depth*.5-.124)
      w.batch.quad(shade,w.point(x,1.094,v),w.point(x,sill,v),w.point(x,sill,d),w.point(x,1.094,d),undefined,.32)
    }
    w.box(0x743124,u,top+.033,z,hi-lo+.094,.102,.136)
  }
}
function frame(f,x,y,width,h,d,near,tone=stone){
  if(!near){
    f.rect(tone,x,y+h*.477,d,width,h*.951)
    f.rect(glass,x,y+h*.469,d+.071,width*.689,h*.859)
    return
  }
  f.arch(tone,x,y,d,width,h,Math.min(width*.5,h*.468),near?6:3)
  f.arch(shadow,x,y+.056,d+.04,width*.81,h-.176,width*.404,near?5:3)
  if(near){
    f.arch(glass,x,y+.132,d+.082,width*.686,h-.28,width*.339,5)
    f.rect(iron,x,y+h*.454,d+.101,.043,h*.797)
    f.rect(iron,x,y+h*.614,d+.104,width*.641,.043)
    f.box(tone,x,y-.009,d+.124,width+.091,.105,.238)
  }
}
function pediment(f,x,y,d,w,h,color=stone){
  for(const k of [-1,1]){
    f.batch.quad(color,f.point(x,y+h,d),f.point(x+k*w*.5,y,d),f.point(x+k*w*.5,y-.177,d),f.point(x,y+h-.177,d))
  }
}
function frieze(f,width,near){
  f.box(0x963c2b,0,11.549,.034,width+.027,.234,.148)
  f.box(brass,0,11.444,.063,width+.16,.088,.229)
  f.box(stone,0,13.964,.064,width+.163,.186,.214)
  f.box(0xb77c5d,0,14.112,.119,width+.265,.138,.311)
  f.box(stone,0,15.77,.164,width+.425,.221,.381)
  f.box(0x386749,0,15.921,.187,width+.455,.111,.402)
  for(const j of [-3,-1,1,3]){
    frame(f,j*width*.111,11.752,.909,1.794,.042,near,shade)
  }
  if(near)for(let i=0;i<14;i++){
    const x=width*((i+.5)/14-.5)
    f.rect(shade,x,14.886,.059,1.024,1.247)
    f.rect(brass,x,14.902,.074,.831,1.157)
    f.rect(0xb0432e,x,14.912,.098,.678,.974)
    f.ring(stone,x,14.972,.118,.275,.205,5)
    f.rect(stone,x,14.785,.123,.119,.698)
  }
}
function base(b,near){
  const f=facade(b,0,0)
  opening(f,main,-9.912,9.318,near)
  for(const k of [-1,1]){
    const facadeD=k<0?main.back:main.front
    const front=facade(b,-.297,facadeD,k<0?Math.PI:0)
    frieze(front,19.23,near)
    const side=facade(b,k>0?9.318:-9.912,.075,-k*half)
    frieze(side,main.front-main.back,near)
    if(!near)continue
    for(const j of [-1,1]){
      const x=j*8.596
      front.rect(shade,x,6.176,.021,.583,10.132)
      front.rect(brick,x,6.153,.048,.444,10.091)
      for(let n=0;n<9;n++)front.rect(0xdc7046,x,1.569+n*1.14,.085,.65,.054)
      for(const y of [2.523,7.991])frame(front,j*6.663,y,.349,1.262,.065,true,shade)
    }
  }
}
function tiers(b,near){
  const {x,z}=origin,a=eastGate.angle
  const levels=[[11.869,H,20.36,2],[10.23,20.36,24.145,3],[8.46,24.145,deck,2]]
  for(const [width,bottom,top,count] of levels){
    const h=top-bottom
    b.box(brick,x,bottom+h*.5,z,width,h,width,a)
    b.box(shade,x,top-.618,z,width+.149,.302,width+.149,a)
    b.box(stone,x,top-.323,z,width+.447,.29,width+.447,a)
    b.box(0x466749,x,top-.062,z,width+.652,.196,width+.652,a)
    radial(b,x,z,width*.5,4,a,w=>{
      for(let i=0;i<count;i++){
        const u=(i-(count-1)*.5)*(count===3?2.667:3.942)
        const y=bottom+(top===deck?.669:.021),windowH=h-(top===deck?1.95:1.381)
        frame(w,u,y,top===deck?2.234:1.899,windowH,.052,near)
        const sill=y+windowH-.131
        pediment(w,u,sill,.131,2.525,top<21?.88:.59)
        if(near){
          for(const k of [-1,1])w.box(stone,u+k*1.128,(y+sill)*.5,.137,.154,sill-y,.151)
          w.box(stone,u,sill,.164,2.562,.133,.274)
          if(top>21)w.ring(stone,u,sill+.286,.198,.174,0,6)
        }
      }
      if(!near)return
      for(let j=-5;j<=5;j++){
        w.box(shade,j*width/11,top-.682,.124,.298,.408,.257)
        w.rect(0xda8252,j*width/11,top-.733,.261,.146,.257)
      }
    })
  }
  b.box(brick,x,deck+.551,z,7.757,1.119,7.757,a)
  radial(b,x,z,3.892,4,a,w=>{
    w.box(brass,0,deck+.07,.096,7.957,.164,.282)
    w.box(stone,0,deck+1.018,.117,8.084,.174,.391)
    if(near)for(let i=-5;i<=5;i++){
      w.rect(shadow,i*.669,deck+.573,.052,.542,.668)
      w.ring(stone,i*.669,deck+.573,.088,.261,.128,4)
    }
  })
}
function summit(b,near){
  const {x,z}=origin,rot=eastGate.angle+Math.PI/8
  b.cylinder(shade,x,30.77,z,3.425,4.267,3.425,8,rot)
  b.cylinder(0x773d29,x,30.723,z,3.722,.257,3.638,8,rot)
  b.cylinder(stone,x,31.049,z,3.576,.087,3.525,8,rot)
  b.cylinder(brick,x,34.932,z,3.458,1.927,3.626,8,rot)
  b.cylinder(brass,x,35.266,z,3.682,.22,3.629,8,rot)
  radial(b,x,z,3.174,8,eastGate.angle,w=>{
    frame(w,0,31.145,2.157,3.736,.047,near)
    w.bar(stone,[-1.431,35.069,.212],[0,36.64,.204],.097,4)
    w.bar(stone,[0,36.64,.204],[1.431,35.069,.212],.097,4)
    if(!near)return
    w.box(stone,-1.296,33.2,.094,.291,4.202,.294)
    w.rect(iron,0,33.466,.145,1.58,.074)
    w.rect(iron,0,32.378,.148,1.58,.059)
    for(const k of [-1,1])w.rect(iron,k*.331,32.995,.156,.064,3.37)
  })
  if(near)spire(b,x,35.99,z,3.594,18.947,rot,8,false)
  else b.cylinder(green,x,35.99,z,3.594,18.947,0,8,rot)
  for(const [y,r,width,h] of [[36.758,3.344,1.685,2.567],[41.492,2.452,1.168,1.683]]){
    radial(b,x,z,r,8,eastGate.angle,w=>{
      block(w,brick,0,y,y+h-.138,-.398,width,.826)
      if(near){
        frame(w,0,y+.153,width*.615,h*.67,.037,true,shade)
        pediment(w,0,y+h-.198,.214,width+.11,.543,stone)
        w.rect(0xd2ab70,0,y+h-.275,.146,width,.122)
      }
    })
  }
  if(near)for(let j=0;j<8;j++){
    const a=rot+j*turn/8
    for(let i=1;i<17;i++){
      const y=36.046+i*1.079,r=3.588*(1-i*1.079/18.947)
      b.box(i%2?stone:0x5e825b,x+r*Math.cos(a),y,z+r*Math.sin(a),.129,.226,.139,a)
    }
  }
  b.cylinder(brass,x,54.835,z,.092,2.141,.053,7)
  b.cylinder(gold,x,56.717,z,.228,.416,.144,7)
  const crown=facade(b,main.u,.067)
  crown.box(gold,0,57.156,0,.12,.593,.135)
  for(const k of [-1,1])crown.bar(gold,[0,57.041,0],[.44*k,57.237,0],.115,5)
}
function wingDoors(b,near){
  const f=facade(b,0,0)
  for(const k of [-1,1]){
    const p=eastPortals[k+1],left=k<0?p.u-p.r:9.318,right=k<0?-9.912:p.u+p.r
    opening(f,p,left,right,near)
    const edge=k<0?p.u+p.r:p.u-p.r
    const mid=(edge+(k<0?-9.912:9.318))*.5
    const width=Math.abs(edge-(k<0?-9.912:9.318))
    const w=facade(b,mid,p.front)
    for(const u of [-2.008,0,2.008]){
      frame(w,u,.984,1.489,2.72,.026,near)
      frame(w,u,5.641,1.56,3.248,.033,near)
    }
    w.box(stone,0,4.361,.115,width,.198,.247)
    w.box(stone,0,9.17,.102,width,.131,.262)
    w.box(green,0,p.top,-3.141,width+.142,.269,6.637)
    if(k<0){
      const X=mid-1.909,Y=p.top,d=p.front-3.113
      f.box(brick,X,Y+.708,d,2.83,1.789,2.712)
      f.box(ivory,X,Y+1.603,d,3.048,.193,2.964)
      for(const sign of [-1,1]){
        f.bay(X+sign*.607,Y+.087,d+1.376,.891,1.468)
        f.cylinder(green,X+sign*.999,Y+1.709,d+1.152,.453,1.953,0,4)
      }
      f.cylinder(green,X,Y+1.633,d,2.213,1.434,1.324,4)
      f.cylinder(ivory,X,Y+3.031,d,1.074,1.352,1.073,8)
      f.cylinder(green,X,Y+4.362,d,1.226,3.368,0,8)
      f.cylinder(iron,X,Y+7.553,d,.045,1.069,.031,4)
    }
    for(const side of [-1,1]){
      const z=side<0?p.back:p.front
      const d=facade(b,p.u,z,side<0?Math.PI:0)
      d.ring(stone,0,p.sill,.215,p.r+.27,p.r+.063,10,0,Math.PI)
      for(const sign of [-1,1])d.rect(stone,sign*(p.r+.15),p.sill*.5,.204,.234,p.sill)
      for(const x of [-1.262,0,1.262])frame(d,x,6.594,1.135,2.357,.037,near)
      if(!near)continue
      d.box(stone,0,9.157,.12,p.r*2+.047,.21,.259)
      d.box(brick,0,10.527,-.403,3.53,3.267,.941)
      d.arch(stone,0,10.536,.123,3.391,2.889)
      d.arch(brick,0,10.537,.162,2.947,2.683)
      d.bay(0,10.388,.205,1.84,2.461,stone,glass)
    }
  }
}
export function bridgeGate(b){
  base(b,true);tiers(b,true);summit(b,true);wingDoors(b,true)
}
bridgeGate.lights=group=>litLandmark(group,b=>{
  const {x,z}=origin
  radial(b,x,z,3.188,8,eastGate.angle,w=>{
    for(const k of [-1,0,1]){
      w.rect(0xffbb75,k*.398,32.759,.165,.312,2.47)
      w.rect(0xf7a757,k*.398,34.139,.165,.291,.229)
    }
  })
  for(const [width,y,n] of [[11.869,15.876,2],[10.23,20.36,3],[8.46,24.814,2]]){
    radial(b,x,z,width*.5,4,eastGate.angle,w=>{
      const top=y<17?20.36:y<21?24.145:deck
      w.rect(0xffdb94,0,top-.305,.356,width+.429,.436)
      for(let j=0;j<n;j++){
        const u=(j-(n-1)*.5)*(n===3?2.667:3.942)
        const h=n===3?1.8:2.396
        w.arch(j%2?0xab5e34:0xdb8959,u,y+.178,.218,1.076,h)
        for(const k of [-1,1])w.rect(0xe89656,u+k*1.132,y+h*.474,.232,.111,h)
      }
    })
  }
  for(const k of [-1,1]){
    const w=facade(b,-.297,k<0?main.back:main.front,k<0?Math.PI:0)
    for(let i=0;i<14;i++){
      const x=19.23*((i+.5)/14-.5)
      w.rect(0xe79748,x,14.907,.105,.625,1.018)
      w.rect(0xffda96,x-.56,14.91,.163,.161,1.187)
    }
    w.rect(0xffc68b,0,15.75,.376,19.37,.199)
    w.rect(0xc47247,0,13.964,.193,19.257,.118)
    w.ring(0xa34b2b,.17*k,main.sill,.259,main.r+.216,main.r+.122,17,0,Math.PI)
    for(const j of [-1,1]){
      const x=j*3.149
      for(const sign of [-1,1]){
        const end=sign===1?13.876:9.661
        w.batch.quad(0xd56f30,w.point(x-.444,end,.071),w.point(x+.444,end,.071),
          w.point(x+.111,11.688,.071),w.point(x-.111,11.688,.071),undefined,.139)
      }
    }
  }
})
export function farBridgeGate(b,world,group){
  base(b,false);tiers(b,false);summit(b,false);wingDoors(b,false)
  if(group)return bridgeGate.lights(group)
}
export function gateCourt(g){
  const w=facade(g.use('paving'),0,0)
  const strip=(u,d,U,D,y,width,color)=>{
    const [x,,z]=w.point(u,0,d),[a,,c]=w.point(U,0,D)
    w.batch.strip(color,x,z,a,c,width,y,3.602,.04)
  }
  strip(-20.803,11.36,31.259,11.36,-.011,3.573,0xeccdbf)
  strip(-.111,-20.347,-.111,10.899,-.01,9.521,0xe8c4ab)
  for(const p of eastPortals){
    strip(p.u,p.back-2,p.u,p.front+.48,-.005,p.r*2+.145,0xe8cebc)
    for(const k of [-1,1]){
      const x=p.u+k*(p.r-.206)
      strip(x,p.back-1.42,x,p.front+.179,-.001,.213,0xb35e45)
    }
  }
}
