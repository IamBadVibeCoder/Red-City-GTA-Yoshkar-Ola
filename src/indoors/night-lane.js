// Coordinates are in metres, relative to the centreline of lane four.
// A bounded simulation runs only during a delivery. There are ten pins,
// one ball, two rails and no contacts with any street physics objects.
export const foul=2.304,rack=18.773,end=19.986
export const line=i=>(i-2.5)*1.59
export const active=line(3)
const spacing=.3048,rowLength=Math.sqrt(3)*.5*spacing
const radius=.109,step=1/144
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))

function place(p){
  p.x=rack+p.row*rowLength
  p.z=spacing*(p.index-p.row*.5)
  p.vx=p.vz=p.direction=p.speed=p.fall=0
  p.fallen=p.out=false
}
function tilt(p){
  const v=Math.hypot(p.vx,p.vz)
  if(v<.29||p.fallen)return
  p.fallen=true
  p.speed=clamp(v*4.6,4.61,12.41)
  p.direction=Math.atan2(p.vx,p.vz)
}
// The wider head/body sweep of a tipping pin can reach its neighbour
// before its centre crosses the next row. Use a short second contact
// point for that sweep. Base and shoulder share one linear velocity.
function contact(a,b,ball,tip){
  if(a.out||b.out)return
  const dx=b.x-a.x-(tip?Math.sin(a.direction)*tip:0)
  const dz=b.z-a.z-(tip?Math.cos(a.direction)*tip:0)
  const r=(ball?radius:tip?.041:.061)+.061
  const d2=dx*dx+dz*dz
  if(d2>=r*r||d2<.0000001)return
  const d=Math.sqrt(d2),nx=dx/d,nz=dz/d
  const closing=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz
  if(closing<=.008)return
  // Approximate mass ratio 6.8 kg to 1.55 kg. Pins lose more energy
  // on contact because part of the impulse goes into rotation.
  const share=ball?.186:.5
  const j=closing*(ball?1.46:1.41)
  a.vx-=nx*j*share
  a.vz-=nz*j*share
  b.vx+=nx*j*(1-share)
  b.vz+=nz*j*(1-share)
  if(!ball)tilt(a)
  tilt(b)
}
export function bowlingLane(){
  const pins=[]
  for(let row=0;row<4;row++)for(let index=0;index<=row;index++)pins.push({row,index})
  const ball={x:foul+radius,z:0,vx:0,vz:0,gutter:false,out:false,spin:0}
  let clock=0,residue=0
  function ready(next=false){
    for(const p of pins){
      if(next&&p.fallen)p.out=true
      else place(p)
    }
    clock=residue=0
    ball.x=foul+radius
    ball.vx=ball.vz=ball.z=ball.spin=0
    ball.gutter=ball.out=false
  }
  function launch(aim){
    ball.z=aim*.63
    ball.vx=8.61
    ball.vz=(aim-ball.z)*ball.vx/(rack-ball.x)
  }
  function tick(){
    clock+=step
    if(!ball.out){
      ball.x+=ball.vx*step
      ball.spin+=ball.vx*step/radius
      ball.vx=Math.max(.31,ball.vx-.134*step)
      ball.z+=step*ball.vz
      if(Math.abs(ball.z)>.552)ball.gutter=true
      if(ball.gutter){
        ball.z+=(Math.sign(ball.z)*.659-ball.z)*step*13.8
        ball.vz*=.892
      }
      if(ball.x>=end||clock>3.32)ball.out=true
    }
    if(ball.x<rack-.196)return
    for(const p of pins){
      if(p.out)continue
      if(!ball.gutter)contact(ball,p,true,0)
      if(!p.fallen)continue
      p.fall=Math.min(Math.PI*.5,p.fall+p.speed*step)
      p.speed+=step*4.47*Math.sin(p.fall)
      p.x+=p.vx*step
      p.z+=p.vz*step
      if(p.x>end||Math.abs(p.z)>.764){p.out=true;continue}
      const slow=1-step*(1.9+3.61*Math.sin(p.fall))
      p.vx*=slow;p.vz*=slow
    }
    for(let i=0;i<10;i++){
      const p=pins[i]
      if(p.out||!p.fallen)continue
      const extension=.238*Math.sin(p.fall)
      for(let j=0;j<10;j++)if(i!==j){
        const q=pins[j]
        contact(p,q,false,0)
        if(extension>.024)contact(p,q,false,extension)
      }
    }
  }
  function roll(dt){
    residue+=dt
    while(residue>=step&&clock<4){tick();residue-=step}
    return ball.out&&clock>=2.815
  }
  ready()
  return {ball,pins,ready,launch,roll,get down(){let n=0;for(const p of pins)if(p.fallen)n++;return n}}
}
