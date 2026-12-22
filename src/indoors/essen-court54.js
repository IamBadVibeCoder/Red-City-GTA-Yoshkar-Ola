import {marker} from './essen-displays54.js'

const pi=Math.PI,sides=[-1,1]
const milk=0xefe9dc,warm=0xecd0a4,white=0xf5f2ea,rose=0xb13c68,metal=0xa7a29a

function ring(k,x,y,z,radius,segments){
  const half=pi/segments,length=2*radius*Math.tan(half)
  for(let i=0;i<segments;i++){
    const a=half*2*i,u=x+radius*Math.cos(a),v=z+radius*Math.sin(a)
    k.box(i%4===0?0xaf3264:rose,u,y,v,.062,.784,length+.023,-a)
    if(i%4===0)k.box(metal,u,y+.957,v,.031,1.126,.031)
  }
}

function tree(r,x,z){
  const k=r.kit,y=r.balcony.rise
  r.balcony.block(x,z,2.214,2.214)
  k.rod(0xe4c08a,x,y+1.815,z,.9,3.63,.9)
  // Laminated wood ribs splay outward from the bundled supports. The canopy
  // is below the roof structure and clear of all the freestanding signs.
  for(let i=0;i<12;i++){
    const a=i*pi/6,c=Math.cos(a),s=Math.sin(a)
    k.box(warm,x+.531*c,y+1.537,z+.531*s,.111,3.085,.127,-a)
    k.box(0xd0a875,x+1.452*c,y+3.606,z+1.452*s,2.316,.177,.153,-a,.616)
    k.box(warm,x+2.736*c,y+4.282,z+2.736*s,1.32,.132,.179,-a,.125)
    const col=[0x336242,0x59793d,0x415935,0x506334][i%4]
    k.ball(col,x+2.611*c,y+4.507,z+2.611*s,2.177,.724,2.17)
    k.ball(col,x+1.269*c,y+4.355,z+1.269*s,1.978,.863,1.955)
  }
  k.rod(milk,x,y+.226,z,1.93,.452,1.93)
  k.rod(rose,x,y+.26,z,1.946,.256,1.946)
}

function table(r,x,z,turn=false){
  const k=r.kit,y=r.balcony.rise
  const dx=turn?0:1,dz=1-dx
  r.balcony.block(x,z,2.79*dx+1.019*dz,2.79*dz+1.019*dx)
  k.rod(metal,x,y+.356,z,.161,.712,.161)
  k.rod(0xd3be9c,x,y+.76,z,1.01,.087,1.01)
  for(const s of sides){
    const u=x+s*dx*.94,v=z+s*dz*.94
    k.box(white,u,y+.309,v,.649,.453,.643)
    if(turn&&x===-36.82&&z===-23.26||turn&&x===-11.474&&z===-29.146){
      const guest={x,z:v,yaw:s>0?0:pi,ground:y,seated:.51,phase:x+3.156*s,speed:0,
        variant:x<-20?s>0?2:9:s>0?7:13,table:{snack:true,side:s,height:.801,distance:.94}}
      ;(r.waiting??=[]).push(guest)
      k.rod(0x95313c,x+.111*s,y+.887,z+.25*s,.112,.171,.112)
      k.rod(milk,x-.177*s,y+.816,z+.206*s,.247,.037,.247)
      k.box(0xc2863e,x-.183*s,y+.875,z+.206*s,.206,.081,.085,0)
    }
    k.box(0x95816f,u,y+.498,v,.626,.079,.625)
    k.box(white,u+.282*s*dx,y+.678,v+.282*s*dz,dx*.14+dz*.662,.531,dx*.662+dz*.14)
  }
}

export function essenCourt(r){
  const k=r.kit,h=r.height
  tree(r,-37.32,-18.48)
  for(const [x,z,radius] of [[-36,-29.03,3.6],[-37.32,-18.48,4.128],[-19.86,-21.59,3.95],
      [-9.63,-30.712,2.952],[-36.926,-8.836,2.644]])ring(k,x,h-1.535,z,radius,24)
  for(const x of [-43.135,-36.82,-18.64,-11.474]){
    for(const z of [-29.146,-23.26,-13.264])table(r,x,z,z<-22)
  }
  // Existing menus remain available right in front of the food outlets.
  marker(r,'ФУД-КОРТ',-21,8.729,-27,3.823,.64,0,rose)
  k.box(rose,-21,8.729,-27.087,3.881,.69,.156)
  for(const s of sides)k.box(metal,-21+s*1.67,(h+9.061)*.5,-27.087,.031,h-9.061,.031)
}

function crossLights(k,x,y,z,length){
  for(const s of sides)k.lamp(0xfff9ee,x,y,z,length,.068,.21,s*.588)
}

export function essenRoof(r){
  const k=r.kit,top=r.height,ceil=r.balcony.rise-.32
  // Skylight over the central opening. Truss beams lie below the existing
  // gridded roof and keep plenty of clearance over the upper landing.
  for(const x of [-3.675,-40.11]){
    k.lamp(0xa6c6d9,x,top-.109,-3.15,8.84,.077,50)
    for(let i=-1;i<=1;i++)k.box(white,x+i*4.469,top-.312,-3.146,.131,.314,50.08)
    for(let i=0;i<12;i++){
      const z=19.816-i*4.207
      k.box(milk,x,top-.351,z,9.061,.147,.117)
      for(const s of sides)k.box(white,x+s*2.236,top-.726,z,4.543,.093,.092,0,-s*.192)
    }
  }
  for(const y of [0,r.balcony.rise]){
    const h=y?top-.345:ceil-.023
    // Black strips along the gallery fronts, interrupted at the two main
    // junctions. No false strip across the stairwell or the atrium.
    for(const [x,z,w,d] of y?[
      [6,0,.526,36],[-13.663,6.99,.599,21],[14.54,-33,56.59,.589],[52.492,0,.546,71.96],
      [-45,-3,.632,60],[27.818,28.485,45.21,.579]
    ]:[
      [5.917,-2,.54,33],[-7.993,0,.516,40.31],[34.554,-29.446,52.928,.471],
      [34.554,28.7,51.25,.51],[71.688,-.6,.516,61],[-43.44,-.6,.526,57.89]
    ])k.box(0x353639,x,y+.013,z,w,.017,d)
    for(const x of [-40,-20,-9,4,22,44,66])for(let i=0;i<9;i++){
      const z=i*8-32
      if(y&&x===-40||!y&&x===-20&&z> -22&&z<22)continue
      k.lamp(0xfff4e2,x,h,z,.129,.058,3.183)
    }
    for(const z of [-26,23])for(let x=14;x<(y?53:71);x+=9.743)
      crossLights(k,x,h-.115,z,9.977)
  }
  // A suspended grey grille surrounds the stair. Only add the visible grid
  // on the ground floor, outside of the main escalator opening.
  for(const [a,b,c,d] of [[-10,-5.85,-23,22],[-1.481,8,-23,22],[-10,8,22,40],[-10,8,-31,-23]]){
    const x=(a+b)*.5,z=(c+d)*.5
    k.box(0x555656,x,ceil+.009,z,b-a,.036,d-c)
    for(let i=a;i<b;i+=.303)k.box(0xc9c4bd,i,ceil-.047,z,.034,.067,d-c)
    for(let i=c;i<d;i+=.303)k.box(0xb7b2aa,x,ceil-.045,i,b-a,.065,.037)
  }
}
