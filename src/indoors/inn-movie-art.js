import {CanvasTexture} from 'three'

// Directly authored title strip. No media file is requested by the projector.
export function filmTitles(){
  if(!globalThis.document)return null
  const slab=document.createElement('canvas')
  slab.width=512
  slab.height=128
  const c=slab.getContext('2d')
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillStyle='#fffcf2'
  c.font='italic bold 48px Georgia'
  c.fillText('Утренняя смена',256,48,480)
  c.font='bold 15px Arial'
  c.fillText('Й О Ш К А Р - О Л А      •      2 0 2 6',256,96,460)
  return new CanvasTexture(slab)
}

// A woman leaves a stop just before the first bus arrives. The driver
// pauses for her. They cross the bridge as the sky clears. Shadows, windows,
// wheels, rain and background layers run directly on the cinema panel.
export const cityPassage=`
  uniform sampler2D titleStrip;
  float rounded(vec2 p,vec2 c,vec2 size,float r){
    vec2 d=max(abs(p-c)-size+r,0.);
    return 1.-smoothstep(r-.002,r+.002,length(d));
  }
  float stroke(vec2 p,vec2 a,vec2 b,float radius){
    vec2 d=b-a;
    vec2 s=p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.);
    return 1.-smoothstep(radius-.001,radius+.001,length(s));
  }
  vec3 taxi(vec3 rgb,vec2 p,bool passenger,float spin){
    vec3 glass=vec3(.118,.199,.311);
    vec3 tire=vec3(.016,.017,.024);
    vec3 paint=vec3(.53,.052,.034);
    vec3 yellow=vec3(1.,.51,.069);
    // Warm headlamp shining on wet pavement.
    vec2 beam=p-vec2(.416,.113);
    beam.y+=beam.x*.069;
    float glow=clamp(1.-abs(beam.y)/(.043+.071*max(0.,beam.x)),0.,1.);
    rgb+=step(0.,beam.x)*vec3(.54,.232,.088)*glow*max(0.,.81-beam.x);
    if(abs(p.x)>.48||p.y>.428)return rgb;
    rgb=mix(rgb,tire,.63*rounded(p,vec2(-.017,.009),vec2(.436,.019),.017));
    vec2 top=vec2(p.x+.014+.02*(p.y-.282),p.y);
    float taper=.259-.712*(p.y-.21);
    float roof=box(top,vec2(-.023,.251),vec2(taper,.077));
    rgb=mix(rgb,paint,roof);
    float pane=roof*box(top,vec2(-.023,.247),vec2(taper-.019,.065));
    rgb=mix(rgb,glass,pane);
    vec2 driver=p-vec2(.074,.247);
    rgb=mix(rgb,tire,pane*max(disc(driver,vec2(0.,.018),.027),
      rounded(driver,vec2(-.018,-.044),vec2(.056,.05),.042)));
    rgb=mix(rgb,tire,pane*stroke(driver,vec2(-.006,-.022),vec2(.073,-.03),.013));
    if(passenger){
      vec2 n=p-vec2(-.131,.231);
      rgb=mix(rgb,tire,pane*disc(n,vec2(-.006,.022),.034));
      rgb=mix(rgb,yellow,pane*stroke(n,vec2(-.048,-.034),vec2(.026,.002),.016));
    }
    rgb=mix(rgb,tire,pane*box(p,vec2(-.049,.256),vec2(.012,.065)));
    rgb=mix(rgb,yellow,rounded(p,vec2(-.017,.345),vec2(.066,.022),.009));
    rgb=mix(rgb,tire,step(.49,fract(p.x*48.))*box(p,vec2(-.017,.346),vec2(.047,.009)));
    float shell=rounded(p,vec2(0.,.152),vec2(.425,.075),.044);
    rgb=mix(rgb,paint*mix(.56,1.,smoothstep(.082,.211,p.y)),shell);
    rgb+=vec3(.256,.073,.021)*shell*box(p,vec2(0.,.192),vec2(.42,.007));
    rgb=mix(rgb,tire,box(p,vec2(0.,.076),vec2(.406,.011)));
    rgb=mix(rgb,vec3(.94,.843,.414),rounded(p,vec2(.387,.166),vec2(.036,.024),.014));
    rgb=mix(rgb,vec3(1.,.106,.02),box(p,vec2(-.398,.162),vec2(.027,.021)));
    vec2 wheel=vec2(abs(p.x)-.278,p.y-.073);
    rgb=mix(rgb,tire,disc(wheel,vec2(0.),.081));
    rgb=mix(rgb,vec3(.61,.55,.49),disc(wheel,vec2(0.),.049));
    float a=atan(wheel.y,wheel.x)+spin;
    rgb=mix(rgb,tire,disc(wheel,vec2(0.),.041)*step(.096,cos(5.*a)));
    return mix(rgb,vec3(.671,.646,.579),disc(wheel,vec2(0.),.017));
  }
  vec3 passage(vec2 p,float t){
    // Local time 0..15. Brake, wait for the passenger, accelerate.
    float stop=smoothstep(.15,4.35,t);
    float depart=smoothstep(7.43,14.7,t);
    float travel=depart*depart*4.38;
    float cars=-.522+stop*1.468+depart*.232+smoothstep(12.1,15.,t)*1.354;
    float road=p.x+travel;
    float sun=smoothstep(7.4,14.9,t);
    vec3 night=vec3(.021,.031,.067);
    vec3 cream=vec3(.982,.671,.342);
    vec3 rgb=mix(vec3(.453,.296,.298),vec3(.149,.208,.331),p.y);
    rgb+=vec3(.31,.22,.11)*sun;
    // Two depths of silhouettes behind the stop.
    vec2 b=vec2((p.x+.217*travel)*3.61,p.y);
    float roof=.653+.266*rnd(vec2(floor(b.x),1.));
    if(b.y<roof){
      rgb=mix(night,vec3(.38,.275,.334),.451+.449*rnd(vec2(floor(b.x),17.)));
      vec2 win=vec2(b.x*5.,p.y*11.);
      rgb=mix(rgb,cream,.631*box(fract(win),vec2(.5),vec2(.311,.298))*step(.734,rnd(floor(win))));
    }
    if(p.y<.347)rgb=night*.86;
    if(p.y<.293)rgb+=vec3(.089,.094,.133)*smoothstep(0.,.318,p.y);
    rgb+=vec3(.249,.204,.167)*box(vec2(fract(road*1.307),p.y),vec2(.64,.082),vec2(.207,.006));
    // Shelter, seats, sign and puddles.
    vec2 s=vec2(road-1.11,p.y);
    float posts=box(vec2(abs(s.x),s.y),vec2(.449,.536),vec2(.014,.232));
    rgb=mix(rgb,night,posts);
    rgb=mix(rgb,night,rounded(s,vec2(.0,.771),vec2(.544,.047),.041));
    rgb=mix(rgb,cream,box(s,vec2(0.,.731),vec2(.404,.006)));
    rgb=mix(rgb,night,box(s,vec2(.083,.412),vec2(.281,.019)));
    rgb=mix(rgb,night,box(s,vec2(.234,.363),vec2(.019,.046)));
    rgb=mix(rgb,night,box(s,vec2(-.095,.363),vec2(.019,.046)));
    float rider=smoothstep(4.,6.,t);
    vec2 u=s-vec2(.204-.467*rider,.335-.088*rider);
    if(t<6.017){
      float stepLength=.031*sin(rider*19.);
      rgb=mix(rgb,night,stroke(u,vec2(-.018,.149),vec2(-.018+stepLength,0.),.019));
      rgb=mix(rgb,night,stroke(u,vec2(.017,.149),vec2(.015-stepLength,0.),.019));
      rgb=mix(rgb,vec3(.042,.056,.092),rounded(u,vec2(0.,.192),vec2(.067,.119),.035));
      rgb=mix(rgb,night,disc(u,vec2(-.004,.325),.045));
      rgb=mix(rgb,vec3(1.,.472,.043),stroke(u,vec2(-.049,.3),vec2(.057,.27),.017));
      rgb=mix(rgb,vec3(.719,.249,.044),stroke(u,vec2(.024,.274),vec2(.091,.205),.018));
    }
    float bus=smoothstep(11.7,15.,t);
    if(bus>0.){
      vec2 q=p-vec2(2.607-bus*3.93,.327);
      float body=rounded(q,vec2(0.,.174),vec2(.738,.185),.04);
      rgb=mix(rgb,vec3(.865,.689,.45),body);
      rgb=mix(rgb,vec3(.104,.276,.36),body*box(q,vec2(0.,.108),vec2(.747,.044)));
      rgb=mix(rgb,vec3(.115,.155,.221),body*box(vec2(fract(q.x*4.78),q.y),vec2(.5,.244),vec2(.428,.065)));
    }
    rgb=taxi(rgb,p-vec2(cars,.137),t>=6.,(cars+travel)*12.2);
    vec2 rain=vec2(p.x-p.y*.117,p.y)*vec2(76.,6.);
    rain.y+=t*6.37+4.*rnd(vec2(floor(rain.x),73.));
    rgb+=vec3(.186,.168,.146)*step(.623,rnd(floor(rain)))*
      box(fract(rain),vec2(.5),vec2(.063,.194))*(1.-sun);
    return rgb;
  }
`
