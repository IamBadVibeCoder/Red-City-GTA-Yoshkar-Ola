import {CanvasTexture,Mesh,PlaneGeometry,ShaderMaterial} from 'three'

// One immutable alpha strip for the destination display and closing credits.
// All moving artwork, rain, reflections and character poses use the same
// projector shader. No frame uploads, secondary camera or network assets.
function credits(title){
  if(!globalThis.document)return null
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=1024
  c.height=384
  g.textAlign='center'
  g.fillStyle='white'
  g.font='bold 73px Georgia, serif'
  g.fillText(title,512,97,984)
  g.font='27px sans-serif'
  g.fillText('Й О Ш К А Р - О Л А     •     О С Е Н Ь      2 0 2 6',512,159)
  g.font='bold 96px monospace'
  g.fillText('В ПАРК',512,325,512)
  return new CanvasTexture(c)
}

const night=`
varying vec2 uv0;
uniform sampler2D letters;
uniform float time;
const vec3 black=vec3(.004,.006,.02),neon=vec3(1.,.6,.176);
const vec3 olive=vec3(.071,.23,.168),sapphire=vec3(.016,.052,.203);
const vec3 red=vec3(.623,.055,.024),white=vec3(1.,.886,.686);
float oval(vec2 p,float a,float b){
  return 1.-smoothstep(.97,1.03,length(p/vec2(a,b)));
}
float rect(vec2 p,float x,float y,float a,float b,float r){
  vec2 q=abs(p-vec2(x,y))-vec2(a,b)+r;
  return 1.-smoothstep(r-.00145,r+.00145,length(max(q,.0))+min(max(q.x,q.y),0.));
}
float lineArt(vec2 p,vec2 a,vec2 b,float w){
  vec2 v=p-a;
  vec2 d=b-a;
  return 1.-smoothstep(w-.00145,w+.00145,length(v-d*clamp(dot(v,d)/dot(d,d),0.,1.)));
}
float rnd(float n){return fract(sin(n*89.193)*317.771);}
float lettersAt(vec2 uv,vec2 origin,vec2 size,float y,float h){
  vec2 q=(uv-origin)/size+.5;
  if(max(abs(q.x-.5),abs(q.y-.5))>.5)return 0.;
  return texture2D(letters,vec2(q.x,y+q.y*h)).a;
}
// Portrait of a stray passenger. The ear flick, eyes and whiskers animate
// separately. The same geometry also appears in the departing trolleybus.
vec3 cat(vec3 bg,vec2 p,float t){
  p.y-=.016*sin(t*3.);
  vec2 q=vec2(abs(p.x),p.y);
  vec3 ginger=vec3(.974,.31,.043),rust=vec3(.622,.116,.018);
  float ear=q.x-.219+.146*q.y+.02*sin(6.7*t)*q.y;
  if(q.y>=0.&&q.y<.353&&abs(ear)<(.353-q.y)*.482){
    bg=ginger;
    if(abs(ear)<(.32-q.y)*.314)bg=vec3(.862,.136,.098);
  }
  float face=oval(p,.294,.243);
  vec3 coat=mix(ginger,rust,.77*smoothstep(.04,.289,q.x));
  if(abs(p.x)<(q.y-.068)*.242||abs(p.x-.082*sign(p.x))<(q.y-.129)*.274)coat=rust;
  if(q.x>.196&&abs((q.y+.074)-.352*(q.x-.196))<(q.x-.196)*.14)coat=rust;
  bg=mix(bg,coat,face);
  vec2 e=q-vec2(.124,.014);
  float lid=1.-.934*smoothstep(.078,.989,cos((t-15.)*2.507));
  bg=mix(bg,black,oval(e,.057,.058*lid+.006));
  bg=mix(bg,olive*1.833,oval(e,.048,.052*lid));
  e.x+=.006-.012*sign(p.x)*sin(2.4*t);
  bg=mix(bg,black,oval(e,.021,.047*lid));
  bg=mix(bg,white,oval(e-vec2(.01,lid*.022),.009,.011*lid));
  float meow=(1.-smoothstep(.001,.08,abs(t-18.)*.108));
  bg=mix(bg,black,oval(q+vec2(.0,.143),.043,.056*meow+.003));
  bg=mix(bg,white,oval(q-vec2(.05,-.092),.073,.056));
  bg=mix(bg,vec3(.42,.061,.045),oval(q+vec2(.0,.064),.037,.021));
  for(int j=-1;j<2;j++){
    float s=float(j);
    bg=mix(bg,white,lineArt(q,vec2(.091,-.097+.014*s),vec2(.381,-.096+.064*s),.0025));
  }
  return bg;
}

vec3 trolley(vec3 c,vec2 p,float t,float door){
  // Two trolley poles touch the two wires.
  for(int j=0;j<2;j++){
    float b=.052*float(j);
    c=mix(c,black,lineArt(p,vec2(.082-b,.442),vec2(-.471-b,.61+b),.006));
    c+=neon*.142*lineArt(p,vec2(.082-b,.449),vec2(-.471-b,.617+b),.002);
  }
  for(int j=0;j<2;j++){
    vec2 h=p-vec2(float(j)*.741-.386,.068);
    c=mix(c,black,oval(h,.081,.081));
    c=mix(c,vec3(.176,.144,.166),oval(h,.044,.044));
    c=mix(c,black,oval(h,.03,.03));
    c+=vec3(.23,.222,.194)*oval(h,.016,.016);
  }
  if(max(abs(p.x)-.623,abs(p.y-.258)-.231)>0.)return c;
  c=mix(c,black,rect(p,0.,.451,.398,.019,.009));
  vec3 panel=mix(sapphire,red,step(.124,p.y));
  panel=mix(panel,vec3(.921,.492,.246),step(.192,p.y));
  if(abs(p.y-.153)<.004)panel=neon;
  c=mix(c,panel,rect(p,0.,.264,.602,.194,.038));
  vec2 glass=vec2(fract(4.671*(p.x+.601))-.5,p.y-.316);
  if(p.x<.239&&p.x>-.6){
    c=mix(c,black,rect(glass,.0,.0,.475,.104,.016));
    vec3 gleam=mix(vec3(.39,.101,.02),vec3(.96,.642,.204),smoothstep(-.072,.09,glass.y));
    gleam*=.815+.17*step(-.18,glass.x-glass.y*2.);
    if(glass.y<-.028+abs(glass.x)*.04)gleam*=.224;
    c=mix(c,gleam,rect(glass,0.,0.,.423,.089,.009));
    c=mix(c,red,rect(glass,0.,.053,.45,.004,.0));
  }
  c=mix(c,black,rect(p,.328,.25,.094,.176,.01));
  c=mix(c,black,rect(p,.516,.341,.082,.084,.013));
  if(p.x>.452&&p.x<.584&&p.y>.271&&p.y<.412){
    c=vec3(.349,.214,.105);
    if(t>19.)c=cat(c,(p-vec2(.512,.321))/.192,t);
  }
  for(int j=-1;j<2;j+=2){
    float a=.328+float(j)*(.047+.038*door);
    c=mix(c,red,rect(p,a,.244,.041-.038*door,.172,.003));
    c=mix(c,neon,rect(p,a,.32,.034-.031*door,.088,.004));
  }
  c=mix(c,black,rect(p,.507,.228,.087,.029,.006));
  c+=vec3(1.,.354,.031)*lettersAt(p,vec2(.507,.228),vec2(.297,.033),.009,.451);
  c+=white*rect(p,.587,.136,.017,.024,.004);
  c+=red*2.*rect(p,-.596,.183,.011,.048,.003);
  return c;
}
`
const city=`
vec3 windowScene(vec2 p,float t){
  p-=vec2(1.,.51);
  float sweep=smoothstep(.03,.066,abs(p.x-.11*p.y));
  vec3 c=vec3(.033,.046,.078)+neon*.189*(1.-sweep);
  for(int i=0;i<6;i++)c+=neon*.186*oval(p-vec2(float(i)*.353-.854,.13+.019*cos(1.71*t+float(i))),.085,.087);
  float peep=.592*(1.-smoothstep(12.1,14.05,t));
  c=cat(c,p-vec2(.13*sin(1.144*t),.013-peep),t);
  c=mix(c,black,rect(p,0.,-.394,.911,.204,.065));
  for(int s=-1;s<2;s+=2){
    vec2 pad=p-vec2(.13*sin(1.144*t)+.171*float(s),-.189-peep);
    c=mix(c,white,oval(pad,.062,.047));
  }
  c+=sapphire*(.41+.541*step(.173,abs(p.x-.27*p.y))+.62*step(.276,abs(p.x-.278*p.y)));
  c=mix(red,c,rect(p,0.,.062,.825,.362,.069));
  c=mix(c,black,rect(p,0.,-.401,.246,.064,.019));
  c+=neon*lettersAt(p,vec2(0.,-.401),vec2(.974,.129),.0,.47);
  return c;
}
vec3 exterior(vec2 p,float t){
  float wet=1.-step(.174,p.y);
  float ripple=sin(p.y*313.+4.21*t)*sin(23.*p.x+t*2.);
  p=vec2(p.x+wet*.015*ripple,.174+abs(p.y-.174)+wet*.012*ripple);
  float away=smoothstep(20.,27.2,t);
  float shore=step(20.,t)*(1.-step(29.,t));
  vec2 q=vec2(p.x+shore*away*.74,p.y);
  float x=q.x*4.29,u=abs(fract(x)-.5),block=floor(x);
  vec3 c=mix(vec3(.002,.016,.051),vec3(.69,.157,.052),(1.-smoothstep(.391,.963,q.y)));
  c+=vec3(.188,.172,.371)*oval(q-vec2(1.641,.819),.109,.109);
  float tower=step(abs(block-2.),.25);
  float roof=.509+.111*rnd(block)+.268*(.5-u)+tower*(.056+.289*(.5-u));
  if(q.y<roof){
    vec2 pane=q*vec2(21.45,12.);
    c=mix(black,vec3(.026,.048,.128),rnd(block+.268));
    if(q.y>roof-.013)c=vec3(.505,.183,.059);
    if(u<.484&&q.y<roof-.033)c+=neon*.644*step(.341,rnd(floor(pane.x)+99.*floor(pane.y)))*
      rect(fract(pane),.5,.5,.199,.221,.039);
    if(tower>.5&&q.y>.603){
      vec2 face=q-vec2(2.5/4.29,.675);
      c=mix(c,black,rect(face,0.,.0,.094,.069,.0));
      c=mix(c,neon,oval(face,.052,.052));
      c=mix(c,black,max(lineArt(face,vec2(.0),vec2(.01,.038),.004),lineArt(face,vec2(.0),vec2(-.017,-.014),.004)));
    }
  }
  if(q.y<.319)c=black;
  if(shore<.5){
    c=mix(c,sapphire,rect(p,1.121,.382,.347,.161,.008));
    c=mix(c,black,rect(p,1.121,.501,.412,.018,.006));
    c+=vec3(.451,.981,.991)*rect(p,1.121,.481,.271,.006,.003);
    c=mix(c,black,rect(p,1.121,.291,.271,.023,.004));
  }
  for(int j=0;j<2;j++){
    float s=float(j);
    float power=1.-step(29.,t)*(1.-step(.192,abs(t-29.784-s*1.308)));
    vec2 r=q-vec2(.482+s*1.257,.693);
    c=mix(c,black,rect(r,0.,-.231,.011,.233,.0));
    c=mix(c,black,rect(r,0.,.009,.053,.066,.029));
    c+=neon*power*(oval(r,.039,.061)+.626*pow(max(0.,1.-5.38*length(r)),2.));
    c=mix(c,black,lineArt(p,vec2(.0,.787+.052*s),vec2(2.,.787+.052*s),.0025));
  }
  if(t>4.7&&t<29.){
    float arrival=1.-pow(max(0.,1.-(t-4.7)/6.2),2.);
    vec2 v=p-vec2(-.833+arrival*1.824+1.949*pow(away,2.24),.177);
    c=trolley(c,v,t,smoothstep(10.773,11.594,t)*(1.-smoothstep(20.,20.38,t)));
    c+=white*.943*pow(max(0.,1.-6.44*length(v-vec2(.584,.136))),2.);
  }
  return mix(c,black,wet*(.352+ripple*.243));
}
void main(){
  vec2 p=uv0*vec2(2.,1.);
  float t=time;
  vec3 c;
  if(t>=12.&&t<20.)c=windowScene(p,t);
  else c=exterior(p,t);
  vec2 rain=p*vec2(21.,8.);
  rain.x+=rain.y*.131;
  rain.y+=time*7.37+19.*rnd(floor(rain.x));
  c+=vec3(.074,.131,.184)*rect(fract(rain),.5,.5,.019,.134,.009);
  c*=1.-.41*smoothstep(.347,1.191,length(p-vec2(1.,.5)));
  float closing=smoothstep(32.086,33.,t);
  c=mix(c,black,closing*.887);
  if(t>=32.)c+=white*closing*lettersAt(p,vec2(1.,.5),vec2(1.461,.271),.482,.518);
  c*=smoothstep(.0,.51,t)*(1.-smoothstep(35.43,36.,t));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}
`

export function trolleyFilm(room,{width:w,base,wall},title){
  const strip=credits(title),time={value:0}
  const material=new ShaderMaterial({
    uniforms:{letters:{value:strip},time},
    vertexShader:`varying vec2 uv0;
    void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:night+city
  })
  if(strip)material.addEventListener('dispose',()=>strip.dispose())
  const panel=new Mesh(new PlaneGeometry(w,w*.498),material)
  panel.name='Короткометражный фильм «'+title+'»'
  panel.position.set(wall-.044,base+w*.249,0)
  panel.rotation.y=-Math.PI*.5
  room.scene.add(panel)
  room.extra.push(panel)
  return secs=>time.value=secs
}
