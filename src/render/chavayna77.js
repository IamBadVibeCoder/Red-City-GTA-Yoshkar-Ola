import {Wall} from './masonry.js'
import {course} from './grade-bands52.js'
import {venueWall,glint} from './venue-parts.js'

const iron=0x323336,red=0xb66045,silver=0xaea99d,coping=0x514f4e
function ribbon(s,x,y,d,width,h,span=1.31,colour=0x80939e){
  s.rect(iron,x,y,d,width,h)
  glint(s,x,y,d+.017,width-.148,h-.136,colour)
  const n=Math.round(width/span)
  for(let i=1;i<n;i++)s.rect(iron,x+width*(i/n-.5),y,d+.042,s.detail?.095:.15,h)
  if(s.detail){
    s.rect(iron,x,y+.287*h,d+.034,width,.059)
    s.box(coping,x,y-h/2,d+.031,width+.044,.076,.148)
  }
}

// The arched returns at the northwest corner share a spring line. Their
// fans follow the same ellipse as the glazing, including the end posts.
function arch(g,s,e){
  const u=e.length*.5,width=e.length-2.27,r=width*.5,base=.672,h=6.294,rise=2.296
  const n=s.detail?24:12
  const pane=new Wall(g.use('curtain'),e.x,e.z,e.angle)
  pane.arch(0x738a97,u,base,.095,width,h,rise,n)
  const y=base+h-rise
  s.ring(iron,u,y,.154,r+.116,r-.036,n,0,Math.PI,rise/r)
  for(const z of [-1,1])s.rect(iron,u+r*z,base+(h-rise)*.5,.161,.166,h-rise+.11)
  const posts=s.detail?10:6
  for(let j=1;j<posts;j++){
    const t=j*2/posts-1
    const l=h-rise+rise*Math.sqrt(1-t*t)
    s.rect(iron,u+t*r,base+l*.5,.152,.113,l)
  }
  for(const line of [2.509,y])s.rect(iron,u,line,.154,width,.095)
  s.box(coping,u,base,.103,width+.443,.166,.28)
}

function avenue(g,s,e,i){
  const L=e.length,u=L*.5
  const corner=i===14||i===16
  if(i>=11&&i<=18){
    s.rect(coping,u,12.549,.031,L,1.738)
    if(s.detail)for(let k=1;k<L/1.49;k++)s.rect(iron,k*1.49,12.553,.062,.032,1.726)
  }
  if(corner){
    s.rect(silver,u,7.44,.032,L-2.044,7.482)
    arch(g,s,e)
    ribbon(s,u,9.992,.123,L-2.052,3.126,1.327)
    return
  }
  if(i===12){
    ribbon(s,u,9.99,.085,L-1.383,3.155,1.42)
    ribbon(s,14.06,5.988,.065,25.137,2.351)
    ribbon(s,17.598,2.503,.065,30.235,3.416)
    for(const x of [3.659,8.192,12.725,17.258,21.791,26.324,30.857]){
      s.box(red,x,2.171,.292,.591,4.323,.609)
      if(s.detail)s.rect(0x894435,x+.237,2.182,.614,.11,4.229)
    }
    s.box(silver,16.554,4.421,.589,30.546,.789,1.191)
  }else if(i===18){
    ribbon(s,u,9.97,.126,L-1.729,3.131,1.373)
    ribbon(s,u,5.885,.094,L-1.386,2.535,1.639)
    ribbon(s,u,2.153,.095,L-1.372,3.331,1.639)
    s.box(0xdac6a6,u,4.138,.231,L-.431,.675,.46)
    for(let k=0;k<9;k++){
      const x=.616+k*(L-1.232)/8
      s.box(red,x,4.112,.384,.694,8.268,.8)
      if(s.detail)s.rect(0xae4a32,x,4.118,.803,.546,8.238)
    }
  }else if(i===11||i===8||i===7||i===4){
    ribbon(s,u,9.86,.073,L-2.4,2.936,1.531)
    ribbon(s,u,5.986,.074,L-2.4,2.193,1.526)
  }
}

function loading(s,x,width){
  s.rect(0x5d4840,x,1.541,.063,width+.398,3.116)
  s.rect(0x78615c,x,1.37,.092,width,2.718)
  s.rect(iron,x,1.371,.121,.078,2.709)
  s.box(0xa19788,x,3.019,.971,width+.744,.34,2.039)
  s.rect(0x62584f,x,2.934,2.004,width+.744,.092)
  if(!s.detail)return
  for(const k of [-1,1]){
    s.rect(0xc0ad96,x+k*.151,1.299,.145,.082,.268)
    s.box(0x746d67,x+k*(width*.5+.086),1.436,.115,.187,2.884,.298)
  }
}
function formerCinema(s,b,i,L){
  const u=L*.5
  if(b.id===530){
    if(i===7){
      loading(s,5.312,2.461)
      loading(s,L-2.717,3.329)
      for(const x of [1.761,7.908,10.275,15.796]){
        s.box(0xab513b,x,b.h/2,.36,.723,b.h,.79)
        s.rect(0x813e2e,x+.268,b.h/2,.764,.137,b.h)
      }
    }else if(i===5||i===21||i===0||i===22){
      for(const y of [2.978,7.824]){
        const width=Math.min(L-.873,3.071)
        ribbon(s,u,y,.037,width,2.688,1.2,0x514d48)
        if(s.detail&&y<4)for(let j=-5;j<=5;j++)
          s.rect(0x958d7e,u+j*.241,y,.129,.054,2.674)
      }
    }else if(i===19){
      ribbon(s,u,6.998,.064,L-6.546,2.54,1.775,0x615956)
      for(const x of [5,10,15,20])s.box(red,x,b.h*.5,.269,.674,b.h,.561)
    }else if(i===10||i===11)loading(s,u,2.536)
  }else if(b.id===6459&&i===0||b.id===22186&&i===9){
    for(let x=2.475;x<L-1.48;x+=4.695){
      s.rect(iron,x,1.423,.074,3.209,2.879)
      s.rect(0x787777,x,1.395,.102,3.045,2.754)
      if(s.detail)for(let k=-4;k<=4;k++)s.rect(0x5e5555,x+k*.311,1.408,.125,.043,2.736)
    }
  }
}

export function chavaynaWall77(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=venueWall(g,b,detail,e),L=e.length
  const tint=b.id===528?red:b.id===530?0xb36249:0x91867b
  course(face,w,7,0x71655f,L,.173,.016,.604)
  const n=Math.ceil((b.h-.462)/3.349),h=(b.h-.462)/n
  for(let k=0;k<n;k++)course(face,w,0,tint,L,.462+(k+.5)*h,0,h)
  s.rect(coping,L*.5,b.h-.077,.088,L,.154)
  if(b.id===528)avenue(g,s,e,i)
  else formerCinema(s,b,i,L)
}
