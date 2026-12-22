import {display} from './retail-fixtures.js'
import {monitor,plaque} from './hardware-desk.js'
import {autumn} from './graphics.js'
import {text} from './press.js'

export const pi=Math.PI,sides=[-1,1]
export const white=0xf5f2e7,ink=0x20232b,chrome=0xb9c0c3,gray=0x565960,red=0xc9382d,blue=0x244887,tan=0xb58a5b
export function segment(k,c,x1,y1,z1,x2,y2,z2,w){
  const u=x2-x1,v=y2-y1,f=z2-z1,L=Math.hypot(u,v,f)
  k.box(c,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,w,w,L,Math.atan2(u,f),0,-Math.atan2(v,Math.hypot(u,f)))
}
export function line(k,c,x,z,x1,z1,thickness=.053,h=.01){
  // Give distant lines a thin side silhouette at oblique viewing angles.
  k.box(c,.5*(x+x1),h+.011,.5*(z+z1),thickness*1.295,.016,Math.hypot(x1-x,z1-z)+.008,Math.atan2(x1-x,z1-z))
}
export function arc(k,c,x,z,r,from=0,to=2*pi,w=.061,h=.011){
  const n=Math.ceil((to-from)*Math.max(4,r*3.71))
  for(let i=0;i<n;i++){
    const a=from+i*(to-from)/n,b=from+(i+1)*(to-from)/n
    line(k,c,x+r*Math.cos(a),z+r*Math.sin(a),x+r*Math.cos(b),z+r*Math.sin(b),w,h)
  }
}

function frame(room){
  if(room.profile.code==='nola')return
  const {width:w,depth:d,height:h,profile:p,kit:k}=room
  const curve=p.code==='olympic43'||p.mode==='rink'&&p.code!=='ice'||p.code==='arena'||p.code==='water'||p.code==='aqua'||p.code==='horse'
  const high=h>4.8,arch=curve?Math.min(h*.365,w*.108):0
  const span=curve?(p.mode==='swim'?8:10):4
  const step=Math.ceil(d/(curve?4.7:4.2))
  const beam=p.mode==='gymnastics'?0x218b83:p.mode==='swim'&&p.code!=='delfin'?0x184b81:
    p.code==='beam'||p.code==='halo'||p.code==='inter'||p.mode==='dance'&&p.code==='move'?0x26282a:
      high?0xd0d0ca:0x55595a
  const top=x=>h-.114-arch*(2*x/w)**2
  const width=w/span,brace=curve?.477:high?.45:.189
  const box=(x,y,b,c,z,t)=>k.box(beam,(x+b)*.5,(y+c)*.5,z,Math.hypot(b-x,c-y),t,t*1.41,0,Math.atan2(c-y,b-x))
  for(let j=0;j<step;j++){
    const z=d*((j+.5)/step-.5)
    if(high||p.mode==='strength'){
      if(high)for(const s of sides){
        const x=s*(w/2-.133)
        const y=top(x)
        if(s>0&&Math.abs(z)<1.953&&['hoops','pitch','tennis','rink'].includes(p.mode)){
          k.box(beam,x+s*.082,y*.5,z,.096,y,.248)
          continue
        }
        k.box(beam,x,y/2,z,.24,y,.248)
        k.box(p.accent,x,.697,z,.268,1.394,.299)
        segment(k,beam,x,y-1.153,z,x-s*1.173,top(x-s*1.173)-.512,z,.126)
      }
      for(let i=0;i<span;i++){
        const x=i*width-w/2,b=x+width,y=top(x),c=top(b)
        box(x,y,b,c,z,high?.133:.092)
        if(high){
          box(x,y-brace,b,c-brace,z,.094)
          const parts=high&&p.mode==='swim'?2:4
          for(let a=0;a<parts;a++){
            const l=a/parts,m=(a+1)/parts
            box(x+l*width,y+(c-y)*l-brace*(a%2),x+m*width,y+(c-y)*m-brace*(1-a%2),z,.043)
          }
          if(curve){
            // Short eaves let the arch meet the end wall without painting a
            // stadium panorama on the roof or adding a second ceiling mesh.
            k.box(0x758087,(x+b)*.5,(y+c)*.5+.1,z,
              Math.hypot(b-x,c-y)+.029,.072,d/step+.004,0,Math.atan2(c-y,b-x))
          }
        }
      }
    }
    const columns=Math.max(2,Math.round(w/(high?4.83:3.64)))
    for(let i=0;i<columns;i++){
      const x=w*((i+.5)/columns-.5)
      const y=top(x)-(high?brace+.189:.219)
      if(p.code==='halo'){
        const r=(i+j)%3===1?.862:.667
        for(let l=0;l<24;l++){
          const a=pi*l/12
          k.lamp(0xfff3d9,x+r*Math.sin(a),y,z+r*Math.cos(a),r*.272,.048,.052,a)
        }
        for(const s of sides)k.rod(ink,x+s*r,y+.114,z,.016,.228,.016)
      }else if(p.code==='lime'){
        for(const s of sides){
          const lamp=i%2?0xa8ecc0:0xff9a94
          k.lamp(lamp,x+s*1.013,y,z,.097,.063,2.073)
          k.lamp(lamp,x,y,z+s*1.014,2.067,.063,.097)
        }
        k.lamp(white,x,y,z,1.128,.052,.082,(i+j)%2?pi/4:-pi/4)
      }else{
        const len=high?1.497:1.946
        k.box(beam,x,y+.157,z,.027,.293,.027)
        k.box(beam,x,y,z,len+.042,.104,.298)
        for(const s of sides)k.lamp(p.mode==='dance'?0xffedce:0xf9fcfa,x,y-.057,z+s*.068,len,.029,.084)
      }
    }
  }
}

function glazing(room){
  const {width:w,depth:d,height:h,profile:p}=room
  if(p.blind||p.code==='pass')return
  const f=display(room,-w/2,0,pi/2)
  const n=Math.max(2,Math.floor(d/3.344))
  const bottom=p.mode==='strength'||p.mode==='dance'?.947:h>4.8?2.16:1.1
  const height=Math.min(p.code==='arena'?3.02:4.037,h*.61,h-bottom-.61)
  const y=bottom+height*.5
  for(let j=0;j<n;j++){
    const u=d*((j+.5)/n-.5)
    const b=d/n-.733
    f.box(0x746e6b,u,y,.043,b+.087,height+.09,.083)
    autumn(room,...f.point(u,y,.094),b,height,j%2?-1:1,pi/2)
    for(const s of [-1,0,1])f.box(0xe7e6dc,u+s*b*.5,y,.1,.049,height+.037,.041)
    for(const s of [-.5,.161,.5])f.box(0xe1e2d9,u,y+s*height,.101,b,.046,.039)
    f.box(0xbdb7a1,u,bottom-.053,.14,b+.179,.068,.28)
    if(p.code==='lob'){
      for(const s of sides)for(let q=0;q<7;q++){
        f.box(q%2?0xdd631d:0xef8243,u+s*(b/2-q*.08),y-.166,.173,.093,height+.772,.101,.317)
      }
    }
    if(!['strength','climb','lodge','dance'].includes(p.mode))
      f.box(0xbebdbc,u-b*.5-.349,h*.445,.107,.223,h*.889,.196)
  }
}

export function medals(f,u,y,v){
  for(const s of sides)f.box(gray,u+.497*s,y*.5+.569,v,.041,1.157+y,.399)
  f.box(ink,u,y*.5,v,.958,y,.355)
  for(const s of sides){
    f.box(0x64666a,u+.236*s,y*.5,v+.183,.457,y-.075,.021)
    f.box(chrome,u+.062*s,y*.619,v+.227,.031,.146,.039)
  }
  f.box(ink,u,y+.527,v-.183,1,.987,.033)
  for(let j=0;j<=2;j++){
    f.box(gray,u,y+.514*j,v,1.087,.049,.417)
    if(j===2)break
    for(let i=0;i<3;i++){
      const x=u+(i-1)*.321,z=v+.014,a=y+j*.514
      const color=[0xbab8a1,0xe9b84c,0xc17a40][i]
      const b=i===1?.263:.203
      f.box(ink,x,a+.068,z,.173,.104,.146)
      f.box(color,x,a+.066,z+.078,.113,.044,.008)
      f.rod(color,x,a+.125,z,.172,.07,.155)
      f.rod(color,x,a+b-.043,z,.041,.105,.041)
      f.flare(color,x,a+b+.083,z,.224,.183,.212,0,pi)
      f.rod(color,x,a+b+.18,z,.236,.024,.218)
      for(const s of sides){
        f.box(color,x+s*.098,a+b+.041,z,.097,.017,.024,0,.78*s)
        f.box(color,x+s*.122,a+b+.119,z,.023,.099,.022)
      }
    }
  }
}

function trainerDesk(room){
  const {zCounter:z,profile:p,width:w,depth:d}=room
  const f=display(room,0,z),wall=display(room,0,-d/2)
  const swatch=p.code==='halo'?0x514b49:p.code==='chrome'?0x777a7b:p.code==='inter'?0xaca4a1:p.accent
  const l=Math.min(3.21,.43*w)
  f.block(0,.01,l,.889)
  f.box(swatch,0,.499,0,l,.986,.772)
  f.box(chrome,0,.962,0,l+.108,.114,.818)
  f.box(0xf1eddc,0,1.012,0,l+.142,.035,.837)
  f.lamp(0xffead9,0,.112,.393,l-.088,.023,.02)
  monitor(f,.588,1.028,.051)
  f.box(0xd0d3d4,-.448,1.049,.011,.425,.046,.294)
  f.box(p.accent,-.446,1.078,.011,.432,.019,.303)
  for(let j=0;j<4;j++)f.box(j===3?p.accent:white,-.77,1.038+j*.019,-.041,.103,.018,.074)
  f.box(ink,-.547,1.129,.156,.016,.013,.149,.372)
  const broad=p.code==='halo'||p.code==='chrome'
  if(broad)for(let i=-1;i<=1;i++)plaque(wall,i*1.894,2.254,.13,1.882,.669,'АСТРОН',i===0?0x4c5664:red)
  else plaque(wall,0,2.317,.13,Math.min(4.5,w*.66),.671,room.scene.name.toLocaleUpperCase('ru'),p.accent)
  plaque(f,0,.557,.401,1.861,.435,'АБОНЕМЕНТЫ',swatch)
  if(w>7.81){
    medals(wall,-2.564,.828,.281)
    wall.block(-2.554,.286,1.134,.61)
    if(!['strength','lodge','dance'].includes(p.mode)){
      medals(wall,2.534,.828,.281)
      wall.block(2.534,.284,1.131,.618)
    }
    const x=p.code==='ice'?-1.039:-1.913
    room.hosts=[{x,z:z+1.689,job:'coach',speed:0,variant:room.seed%2?16:9,yaw:pi*.516,headPitch:0}]
  }
}

function benches(room){
  const {width:w,depth:d,profile:p}=room
  if(w<7.8||d<8.5)return
  const stadium=p.mode==='hoops'||p.mode==='pitch'||p.mode==='rink'||p.mode==='swim'
  const rows=p.code==='ice'?8:stadium&&p.code!=='delfin'?3:1
  const n=p.code==='ice'?32:stadium?Math.min(14,Math.max(5,Math.round((d-5.22)/.657))):4
  const x=['water','aqua'].includes(p.code)?-8.24:-w/2+.116,z=stadium?.2:d*.257
  const f=display(room,x,z,pi/2)
  const row=rows-1
  const c=p.code==='ice'?0x436da4:p.mode==='rink'?0x786999:p.mode==='pitch'||stadium?blue:p.code==='halo'?red:p.accent
  for(let j=0;j<rows;j++){
    const y=.306*(row-j),v=.276+.771*j
    if(j<row)f.box(0xa6a6a4,0,y*.5,v+.111,n*.623,y,.764)
    for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*.622
      const color=p.code==='field'?(i%4?red:white):p.mode==='swim'&&p.code!=='delfin'?0xe1a533:c
      f.box(color,u,y+.423,v,.491,.092,.442)
      f.box(color,u,y+.698,v-.204,.471,.513,.073,0,0,-.183)
      f.box(chrome,u,y+.197,v,.071,.383,.062)
      f.box(ink,u,y+.069,v,.095,.076,.321)
      if(i===n-1)f.box(white,u,y+.826,v-.117,.101,.071,.016)
    }
  }
  f.block(0,.37+.771*row*.5,n*.628,.862+.771*row)
  room.waiting=[]
  for(const [i,idx] of [1,n-2].entries()){
    const u=(idx-(n-1)*.5)*.622,[gx,,gz]=f.point(u,0,.323+.771*row)
    room.waiting.push({x:gx,z:gz,variant:(room.seed+i)%2?4:11,yaw:pi/2,speed:0,seated:.465,phase:i*4+.994,cheer:stadium})
  }
}

export function clubhouse(room){
  if(!room.profile.goalPlane&&room.profile.code!=='more64'){frame(room);glazing(room)}
  trainerDesk(room)
  if(!room.profile.goalPlane)benches(room)
}

// Visible wayfinding placed at eye height near the object. Short at-a-glance
// instructions leave the action prompt free to reflect the current phase.
export function coachSign(f,u,y,v,w,number,title,sub){
  f.box(ink,u,y,v,w,.627,.086)
  f.label('trial-'+title,352,128,(c,W,H)=>{
    c.fillStyle='#182a36';c.fillRect(0,0,W,H)
    c.fillStyle='#fdce47';c.fillRect(3,3,69,122)
    text(c,number,37,67,53,'bold 41px Arial',ink)
    text(c,title,208,43,261,'bold 32px Arial',white)
    text(c,sub,208,84,252,'bold 21px Arial',0xd1dde5)
  },u,y,v+.046,w-.011,.604,false)
}
