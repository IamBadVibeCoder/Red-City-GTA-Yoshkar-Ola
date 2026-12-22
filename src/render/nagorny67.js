import {edge} from '../geo/blocks.js'
import {venueWall,doors,caption,glint} from './venue-parts.js'

const ivory=0xe7e5d7,white=0xf5f2e8,silver=0x9b9d9c,coal=0x333632
function triangle(w,c,a,b,d){
  const apex=w.point(...d)
  w.batch.quad(c,w.point(...a),w.point(...b),apex,apex)
}
function ac(w,u,y){
  if(!w.detail)return
  w.box(0xc8cac0,u,y,.19,.77,.514,.36)
  w.ring(0x606465,u-.078,y,.378,.202,0,9)
  w.ring(0x9a9993,u-.078,y,.382,.181,.14,9)
  for(const d of [-1,1])w.box(silver,u+.25*d,y-.281,.23,.04,.05,.451)
}
function sash(w,u,y,width=1.38,h=1.46,shade=0x3f4544){
  w.rect(white,u,y,.038,width,h)
  glint(w,u,y,.045,width-.129,h-.145,shade)
  w.rect(ivory,u-.126*width,y,.061,.071,h)
  if(w.detail)w.box(silver,u,y-h*.5,.089,width+.064,.052,.168)
}
function doorU(w){
  const door=w.b.doors[0]
  return (door.x-w.x)*w.cos+(door.z-w.z)*w.sin
}

// Two independent dormers face the parking apron. The shorter western
// extension has no second floor and retains its own flat roof.
function dormer(w,u){
  const top=7.04,a=u-2.374,b=u+2.374,y=5.717,z=.076
  const p=(x,Y,d)=>w.point(x,Y,d)
  const red=0x8f393a
  w.rect(0xe4dbba,u,4.708,z,b-a,2.018)
  triangle(w,0xe4dbba,[a,y,z],[b,y,z],[u,top,z])
  for(const k of [-1,1]){
    const x=u+2.374*k
    if(k===1)triangle(w,ivory,[x,3.669,z],[x,y,-3.45],[x,y,z])
    else triangle(w,ivory,[x,3.669,z],[x,y,z],[x,y,-3.45])
    const l=k===1?u:x,r=k===1?x:u
    const lY=k===1?top:y,rY=k===1?y:top
    w.batch.quad(red,p(l,lY,.236),p(r,rY,.236),p(r,rY,-6.12),p(l,lY,-6.12))
    w.bar(0x5c3533,[l,lY,.236],[r,rY,.236],.083,5)
    const mid=u+k*1.117
    w.rect(white,mid,4.73,.09,1.323,1.574)
    glint(w,mid,4.73,.102,1.201,1.428,k>0?0x617073:0x51534c)
    w.rect(ivory,mid-.08,4.73,.118,.074,1.532)
  }
}
function bakaleia(g,b,detail){
  const [main,annex]=b.volumes
  const e=edge(main.p,1),north=venueWall(g,b,detail,e)
  const L=e.length,span=edge(main.p,0).length
  const cap=0x9e4043,lip=0x753331,ridge=-span*.5,y=3.739
  const p=(...a)=>north.point(...a)
  for(const [d,h,D,H] of [[.22,y,ridge,b.h],[ridge,b.h,-span-.22,y]]){
    north.batch.quad(cap,p(-.214,h,d),p(L+.214,h,d),p(L+.214,H,D),p(-.214,H,D))
    if(detail)for(let x=0;x<L;x+=.414)north.bar(0x843738,[x,h,d],[x,H,D],.022,4)
  }
  for(const [d,h] of [[.219,y],[ridge,b.h],[-span-.218,y]])north.box(lip,L/2,h,d,L+.476,.138,.136)
  for(let i=0;i<4;i++){
    const a=edge(main.p,i),w=venueWall(g,b,detail,a),len=a.length
    w.rect(ivory,len/2,y/2,0,len,y)
    w.rect(0x8c8173,len/2,.143,.014,len,.286)
    if(detail)for(let Y=.49;Y<y;Y+=.204)w.rect(0xccc8be,len/2,Y,.014,len,.031)
    if(i===2||i===0){
      triangle(w,ivory,[0,y,0],[len,y,0],[len/2,b.h,0])
      if(!i){
        for(const x of [3.4,6.6,10.05])sash(w,x,1.903)
        sash(w,len/2,5.067,1.17,1.258)
      }
    }else{
      const grocery=i===1
      const u=grocery?b.kirpichnaya67.grocery:b.kirpichnaya67.barber-edge(annex.p,3).length
      for(const x of grocery?[6.94,9.568,13.245,16.104]:[2.62,5.83,8.48,15.46,18.19])sash(w,x,1.959,1.257,1.446)
      doors(w,u,.091,.092,1.8,2.446,ivory,0x444844)
      w.box(0x68675f,u,2.672,.53,2.49,.112,1.037)
      caption(w,u,2.952,.107,2.324,.494,grocery?'БАКАЛЕЯ':'ДЛЯ ВАС',grocery?'#23408d':'#682b40','#fffad8')
      if(grocery){
        ac(w,5.201,2.601)
        ac(w,11.876,2.55)
        caption(w,1.008,2.39,.068,.62,.403,'26Б','#27559c','#ffffff')
      }
    }
  }
  dormer(north,8.09)
  dormer(north,14.438)
  const south=venueWall(g,b,detail,edge(main.p,3))
  dormer(south,5.701)
  dormer(south,12.068)
  for(const i of [1,2,3]){
    const a=edge(annex.p,i),w=venueWall(g,b,detail,a)
    w.rect(0x914f36,a.length/2,annex.h/2,.002,a.length,annex.h)
    w.box(0x574341,a.length/2,annex.h-.09,.06,a.length+.14,.206,.16)
  }
  g.use('plain').horizontal(0x787777,annex,annex.h+.012)
}

function palace(w,i,L){
  const h=w.b.h,red=0xc33f3f,post=0xcfcfc6,glass=[0x30454f,0x495d69,0x33404a,0x4a5861]
  w.rect(0xd9d3c3,L/2,h/2,0,L,h)
  w.rect(0x817469,L/2,.281,.014,L,.562)
  if(i===2){
    const u=doorU(w)
    w.rect(coal,L/2,5.989,.011,L-.53,11.159)
    const cols=24,step=(L-.81)/cols
    for(let k=0;k<3;k++){
      const y=2.197+k*3.71
      for(let j=0;j<cols;j++){
        const x=.405+(j+.5)*step
        glint(w,x,y,.048,step-.084,3.238,glass[(j*19+3*k)%glass.length])
        if(w.detail){
          w.rect(0x89908d,x-step/2,y,.06,.044,3.268)
          w.rect(0x868986,x,y+.454,.058,step,.054)
        }
      }
      w.box(red,L/2,k===2?12.131:y+1.86,.112,L,k===2?1.686:.57,.299)
    }
    for(const x of [.22,L-.22])w.box(post,x,5.73,.164,.438,11.46,.325)
    const c=u-3.63
    w.box(0x928571,c,3.619,.986,17.92,.351,1.984)
    w.box(red,c,3.883,1.963,18.039,.591,.128)
    for(const x of [c-8.5,c-2.776,c+1.613,c+8.5])w.box(post,x,1.781,.186,.48,3.565,.438)
    doors(w,u,.04,.139,2.289,2.575,white,0x485a52)
    if(w.detail){
      caption(w,u-1.785,1.717,.131,1.169,.505,'ДК РА','#702429','#f9efcc')
      caption(w,u+2.646,1.693,.133,1.649,.442,'БИБЛИОТЕКА №4','#273947','#ffffff')
    }
  }else{
    const n=i?5:6
    for(let k=0;k<3;k++)for(let j=0;j<n;j++)
      sash(w,i===1?L-2.74-j*3.32:2.74+j*3.32,2.176+k*3.724,2.032,2.161)
    w.rect(red,L/2,12.119,.024,L,1.67)
  }
  w.box(silver,L/2,h-.112,.011,L+.11,.224,.16)
}

// Emergency station, south end on Danilova. The black utility door is
// closed. Visitors use the signed entrance on the long east wall.
function station(w,i,L){
  const h=7.61,brick=0xac574f
  w.rect(brick,L/2,h/2,0,L,h)
  w.rect(0x926b62,L/2,.287,.012,L,.574)
  if(L<2)return
  w.box(0x554539,L/2,h-.128,.08,L+.087,.192,.25)
  if(w.detail)for(let y=.63;y<h;y+=.272)w.rect(0x99504b,L/2,y,.014,L,.027)
  if(i===13){
    for(let j=0;j<6;j++){
      const u=2.383+3.073*j
      sash(w,u,5.786,1.228,1.791)
      if(j===1||j===2||j===4)sash(w,u,2.079,1.211,1.795)
    }
    for(const x of [3.51,6.51,7.53,10.48])ac(w,x,6.397)
    ac(w,10.48,5.759)
    w.rect(coal,11.601,1.023,.022,1.43,2.046)
    w.rect(silver,11.601,2.064,.047,1.539,.079)
  }else if(i===14||i===6){
    for(let x=1.838;x<L-1;x+=3.232)sash(w,x,5.78)
    const n=i===6?4:0
    for(let j=0;j<n;j++){
      const c=2.53+j*4.548
      w.rect(0x65312d,c,2.076,.016,4.056,4.152)
      w.rect(0xa0372c,c,1.979,.024,3.682,3.883)
      for(let k=-1;k<=1;k++)glint(w,c+1.079*k,2.586,.033,.946,.473,0x293941)
      if(w.detail)for(let y=.368;y<3.851;y+=.381)w.rect(0x852b25,c,y,.066,3.652,.035)
    }
    if(i===14){
      for(const x of [1.838,5.07,8.302,11.534,14.766])sash(w,x,2.178)
      const u=doorU(w)
      doors(w,u,.039,.096,1.541,2.344,white,0x536672)
      caption(w,u,2.869,.139,4.144,.627,'ПОЖАРНАЯ ЧАСТЬ №4','#7b1d1b','#fff7ed')
    }
  }else for(let u=1.789;u<L-1;u+=3.28){
    sash(w,u,5.806)
    sash(w,u,2.178)
  }
}
function stationRoof(g,b,detail){
  const w=venueWall(g,b,detail,edge(b.p,13)),p=(...point)=>w.point(...point)
  const slate=0x5c5b5e,h=7.6,top=b.h
  g.use('plain').horizontal(0x464646,b,h)
  for(const [x,a,L,r]of [[-.18,.16,20.781,12.76],[-.18,-37.72,20.781,10.815],[4.3,-12.56,16.279,25.39]]){
    const l=p(x,h,a),right=p(x+L,h,a),back=p(x+L,h,a-r),left=p(x,h,a-r)
    const m=p(x+L/2,top,a-3.68),n=p(x+L/2,top,a-r+3.68)
    w.batch.quad(slate,l,right,m,m)
    w.batch.quad(slate,right,back,n,m)
    w.batch.quad(slate,back,left,n,n)
    w.batch.quad(slate,left,l,m,n)
    if(detail)w.bar(0x777777,[x+L/2,top,a-3.68],[x+L/2,top,a-r+3.68],.089)
  }
  for(const u of [4.1,10.51,13.07])w.box(0xb99f85,u,9.144,-5.61,.829,1.979,.74)
}

function tower(w,i,L){
  const h=w.b.h,rise=(h-.744)/10
  w.rect(0x974942,L/2,h/2,0,L,h)
  w.rect(0x585352,L/2,.37,.017,L,.74)
  if(L<2)return
  const side=i===4||i===14
  if(side)w.rect(0xd0a36d,L/2,h*.607,.009,L,h*.539)
  if(w.detail)for(let j=0;j<7;j++)w.rect(0xc28868,L/2,1.379+j*1.082,.013,L,.067)
  for(const y of [8.016,10.615,h-1.071])w.rect(0x7d3937,L/2,y,.018,L,.326)
  const n=side?1:Math.max(1,Math.floor(L/3.05))
  for(let j=0;j<n;j++){
    const u=side?L-2.084:L*(j+.5)/n
    const balcony=i===1&&(j===0||j===1||j===3)||i===9&&j%2
    for(let k=0;k<10;k++){
      const y=2.584+k*rise
      if(balcony){
        w.rect(0x352e30,u,y,.027,L/n-.37,1.916)
        w.box(0xb6a28e,u,y-.938,.026,L/n-.336,.16,.214)
      }else if(L>2.32)sash(w,u,y,1.462,1.513,k%4===0?0x473d39:0x5e6563)
    }
  }
}

function market(w,i,L){
  const h=w.b.h
  w.rect(0x919190,L/2,h/2,0,L,h)
  w.rect(0x6a6967,L/2,.304,.019,L,.608)
  w.box(0x69696a,L/2,h-.071,.036,L+.131,.145,.12)
  if(w.detail)for(let u=.131;u<L;u+=.152)w.rect(0x757675,u,h/2,.011,.036,h)
  if(i===2){
    const u=doorU(w)
    w.box(0xa82a24,L/2,4.139,.09,L,1.639,.179)
    doors(w,u,.02,.094,2.568,2.422,white,0x545e5d)
    caption(w,u,4.141,.186,9.85,1.354,'ПЯТЁРОЧКА','#a32f28','#fff7e8')
    for(let j=-1;j<=1;j+=2)for(let k=0;k<4;k++)sash(w,u+j*(3.52+k*2.844),1.69,2.784,2.432)
  }else if(i===3){
    for(let j=0;j<4;j++)sash(w,6.34+j*.736,4.469,.71,.578)
    for(const x of [15.986,17.705])ac(w,x,4.295)
  }
}

export function nagornyElevation67(g,b,detail){
  if(b.kirpichnaya67)return bakaleia(g,b,detail)
  const facade=({palace,fire:station,tower,grocery:market})[b.ngElevation67]
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i)
    facade(venueWall(g,b,detail,e),i,e.length)
  }
  if(b.ngElevation67==='fire')stationRoof(g,b,detail)
  else g.use('plain').horizontal(0x777976,b,b.h+.006)
}
