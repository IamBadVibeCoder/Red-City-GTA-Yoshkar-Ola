import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,DoubleSide} from 'three'
import {print,text} from './press.js'
import {rect} from './food-print.js'
import {ivory,black,steel,oak} from './food-display.js'

const pi=Math.PI,half=pi/2
const red=0x9e2635,blue=0x275991,lime=0x679738
const products={
  sausage:['Сервелат','Докторская','Сосиски','Ветчина'],
  cuts:['Свинина','Фарш','Шея','Карбонад'],
  chicken:['Филе','Бедро','Голень','Грудка'],
  milk:['Кефир','Молоко','Йогурт','Ряженка'],
  cheese:['Гауда','Сливочный','Грюйер','Тильзитер'],
  pastry:['Подкоголи','Пельмени','Хинкали','Вареники'],
  fish:['Судак','Горбуша','Лещ','Форель'],
}

// A single, non-depth-writing mesh provides the sloping glass of the
// display counters and the production window. All visible edges are solid.
export function glass(room,points){
  const vertices=room.caseGlass??=[]
  for(const i of [0,1,2,2,3,0])vertices.push(...points[i])
}
export function closeGlass(room){
  if(!room.caseGlass)return
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(room.caseGlass,3))
  g.computeVertexNormals()
  const mat=new MeshBasicMaterial({color:0xb8e6e8,transparent:true,opacity:.095,depthWrite:false,side:DoubleSide})
  // A simplified reflection of the fluorescent ceiling is cheaper than an
  // environment texture per store. The glass sits at the scene origin.
  mat.onBeforeCompile=shader=>{
    const fields='varying vec3 vCounterPosition; varying vec3 vCounterNormal;\n'
    shader.vertexShader=fields+shader.vertexShader.replace('#include <project_vertex>',`
      vCounterPosition=position;
      vCounterNormal=normal;
      #include <project_vertex>
    `)
    shader.fragmentShader=fields+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 eyeRay=normalize(vCounterPosition-cameraPosition);
      vec3 bounced=reflect(eyeRay,vCounterNormal);
      vec2 uvBar=vCounterPosition.xz+bounced.xz*(3.28-vCounterPosition.y)/max(.21,bounced.y);
      vec2 gridBar=abs(fract(uvBar*vec2(.33,.31))-.5);
      float strip=(1.-smoothstep(.011,.027,gridBar.x))*(1.-smoothstep(.28,.31,gridBar.y));
      strip*=smoothstep(.18,.48,bounced.y);
      float edge=1.-abs(dot(eyeRay,vCounterNormal));
      outgoingLight+=strip*.61+.21*edge;
      diffuseColor.a+=.19*strip+.15*edge*edge;
      #include <opaque_fragment>
    `)
  }
  mat.forceSinglePass=true
  const layer=new Mesh(g,mat)
  layer.name='Стекло витрин'
  room.scene.add(layer)
  room.extra.push(layer)
}

function basis(room,x,z,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const point=(u,y,v)=>[x+u*c+v*s,y,z-u*s+v*c]
  const shape=key=>(color,u,y,v,w,h,d,ry=0,rz=0,rx=0,lit=true)=>
    room.kit[key](color,...point(u,y,v),w,h,d,yaw+ry,rz,rx,lit)
  const block=(u,v,w,d)=>{const [a,,b]=point(u,0,v);room.block(a,b,Math.abs(c*w)+Math.abs(s*d),Math.abs(c*d)+Math.abs(s*w))}
  return {point,block,box:shape('box'),rod:shape('rod'),ball:shape('ball'),flare:shape('flare'),yaw}
}

function ticket(room,k,u,y,v,kind,i){
  if(room.profile?.vendor==='sernur')return // dark handwritten labels on the glass
  const a=i%4
  k.box(ivory,u,y,v,.156,.081,.008)
  print(room,'fresh-ticket'+kind+a,112,59,(ctx,W,H)=>{
    rect(ctx,ivory,0,0,W,H)
    rect(ctx,0xbb2637,0,0,W,6)
    text(ctx,products[kind][a],W/2,19,W-9,'bold 17px Arial',0x222829)
    text(ctx,String([279,315,198,219][a]),W*.4,43,59,'bold 23px Arial',black)
    text(ctx,'₽',W*.716,43,19,'bold 17px Arial',black)
  },...k.point(u,y,v+.005),.15,.079,k.yaw)
}

function dairyLabel(room,k,x,y,z,n,w,h){
  const i=n%4,c=[0x347446,0x2965a4,0xa1344e,0x9b6224][i]
  print(room,'milk-label'+i,104,97,(ctx,W,H)=>{
    rect(ctx,ivory,0,0,W,H)
    rect(ctx,c,0,0,W,28)
    text(ctx,'ФЕРМА',W*.5,16,W-7,'bold 18px Arial')
    text(ctx,products.milk[i],W*.5,47,W-9,'bold 21px Arial',c)
    rect(ctx,c,0,H-26,W,26)
    text(ctx,['1%','3,2%','2,5%','4%'][i],W*.5,H-12,W-9,'bold 17px Arial')
  },...k.point(x,y,z),w,h,k.yaw)
}

function cell(room,k,x,y,z,kind,n){
  if(kind==='sausage'){
    // A sliced end, metallic tie and a paper belt distinguish each sausage.
    const color=[0xb5473f,0x9b4537,0xc97961,0x86422e][n%4]
    for(let i=0;i<3;i++){
      const u=x+(i-1)*.095
      k.rod(color,u,y+.063,z,.092,.271,.092,0,0,half)
      k.rod(i%2?ivory:0xddbb64,u,y+.063,z+.026,.094,.093,.094,0,0,half)
      k.rod(0xe38a7d,u,y+.063,z+.138,.075,.007,.075,0,0,half)
      k.box(n%2?0xa31c29:0x5c7951,u,y+.109,z+.026,.049,.004,.046)
      k.box(steel,u,y+.063,z-.138,.033,.032,.011)
    }
  }else if(kind==='chicken'||kind==='cuts'){
    const c=kind==='chicken'?0xe2a684:n%2?0xc9554e:0xbe5254
    for(let i=0;i<3;i++){
      const u=x+(i-1)*.082
      const rotation=.113*(i-1)
      if(kind==='cuts'&&n%4===1){
        k.box(c,u,y+.076,z,.088,.091,.212)
        for(let j=0;j<4;j++)k.box(0xde7661,u,y+.121,z+.048*(j-1.5),.087,.018,.017,-.12)
      }else if(kind==='chicken'&&n%2===0){
        k.ball(c,u,y+.071,z-.039,.116,.128,.157,rotation)
        k.ball(0xebbc9c,u,y+.077,z+.043,.061,.071,.139)
        k.ball(0xf8d0b4,u,y+.061,z+.117,.065,.052,.049)
      }else{
        k.ball(c,u,y+.071,z,.116,.112,.257,rotation)
        k.ball(kind==='chicken'?0xf5c9a7:0xf9afa3,u,y+.082,z+.084,.112,.091,.101)
        k.box(0xf8b7a2,u,y+.118,z,.072,.014,.017,-.47)
      }
    }
    for(const s of [-1,1])k.ball(0x5d7823,x+.124,y+.041,z+s*.037,.047,.048,.125,s*.466)
  }else if(kind==='cheese'){
    for(let i=0;i<2;i++){
      k.rod([0x923929,0x4d3025,0xe3aa38,0xc19546][(n+i)%4],x,y+.061+i*.081,z,.228,.088,.228)
      k.rod(0xffecad,x,y+.107+i*.081,z,.182,.008,.182)
      k.box(0xffe6aa,x,y+.061+i*.081,z+.11,.071,.048,.009)
      k.box(0x9f4f29,x,y+.064+i*.081,z+.116,.047,.014,.005)
    }
  }else if(kind==='milk'){
    for(const s of [-1,1]){
      const u=x+s*.065
      k.box(ivory,u,y+.119,z,.117,.204,.107)
      k.box(n%2?blue:lime,u,y+.13,z+.053,.117,.083,.012)
      dairyLabel(room,k,u,y+.13,z+.061,n,.094,.121)
      k.rod(red,u,y+.236,z,.057,.032,.057)
    }
  }else if(kind==='fish'){
    for(let i=0;i<2;i++){
      const u=x+(i-.5)*.136
      k.ball(n%2?0xba7563:0x7d99a0,u,y+.063,z,.114,.106,.277)
      k.flare(0x697778,u,y+.056,z-.131,.097,.083,.037,0,0,half)
      k.ball(black,u,y+.097,z+.075,.023,.02,.023)
    }
  }else{
    for(let j=0;j<3;j++)for(let i=0;i<3;i++)
      k.ball(0xfde5b5,x+(i-1)*.088,y+.053,z+(j-1)*.086,.092,.076,.085,.244*j)
  }
}

export function trays(room,x,y,z,w,kind,seed=0,yaw=0,front=false){
  const k=basis(room,x,z,yaw)
  const n=Math.max(1,Math.floor(w/.353)),span=w/n
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    const type=Array.isArray(kind)?kind[(i+seed)%kind.length]:kind
    k.box(type==='cuts'?black:ivory,u,y+.019,0,Math.min(span-.01,.39),.035,.312)
    cell(room,k,u,y+.022,0,type,i+seed)
    if(front)ticket(room,k,u,.552,.286,type,i+seed)
    else ticket(room,k,u,y-.01,.165,type,i+seed)
  }
}

export function displayCase(room,x,z,w,yaw,kind,color,seed=0,crate=false){
  const k=basis(room,x,z,yaw),n=Math.max(1,Math.ceil(w/1.704))
  k.block(0,.01,w+.04,.951)
  k.box(0x4b4945,0,.129,0,w,.258,.841)
  k.box(color,0,.376,0,w,.38,.914)
  for(const y of [.209,.564])k.box(steel,0,y,.458,w,.047,.048)
  if(crate){
    const count=Math.floor(w/.12)
    for(let i=0;i<count;i++)k.box(i%2?oak:0xa97846,w*((i+.5)/count-.5),.331,.469,w/count-.004,.374,.035)
    for(let i=0;i<n;i++){
      const a=w/n
      k.box(0xe0b37f,w*((i+.5)/n-.5),.355,.497,Math.hypot(a-.065,.361),.052,.057,0,(i%2?1:-1)*Math.atan2(.347,a-.065))
    }
  }
  k.box(steel,0,.594,-.004,w,.108,.878)
  k.box(0x363c3c,0,.708,-.201,w,.198,.432)
  for(const s of [-1,1])k.box(0x5c635f,s*(w/2-.022),.762,-.031,.049,.366,.856)
  k.box(0x96a7a5,0,.646,.197,w,.037,.396)
  k.box(steel,0,.826,-.21,w,.024,.364)
  trays(room,x+.202*Math.sin(yaw),.666,z+.202*Math.cos(yaw),w-.092,kind,seed,yaw,true)
  trays(room,x-.201*Math.sin(yaw),.842,z-.201*Math.cos(yaw),w-.092,kind,seed+1,yaw)
  for(let i=0;i<=n;i++){
    const u=w*(i/n-.5)
    k.box(steel,u,.889,.341,.021,.625,.025,0,0,-.312)
    k.box(steel,u,1.203,-.075,.022,.025,.632)
  }
  for(let i=0;i<Math.floor(w/.524);i++){
    const u=(i+.5)*w/Math.floor(w/.524)-w/2
    k.box(0x4f5351,u,.309,.46,.31,.173,.012)
    for(let j=0;j<5;j++)k.box(0x858985,u,.252+j*.028,.469,.302,.012,.008)
  }
  k.box(0x7c9fa1,0,1.203,.239,w,.023,.026)
  k.box(0x465b5c,0,1.203,-.389,w,.039,.037)
  k.box(0xd5ffee,0,1.185,-.361,w-.059,.018,.026,0,0,0,false)
  const edge=(u,y,v)=>k.point(u*w*.5,y,v)
  glass(room,[edge(-1,.606,.441),edge(1,.606,.441),edge(1,1.202,.239),edge(-1,1.202,.239)])
  glass(room,[edge(-1,1.202,.239),edge(1,1.202,.239),edge(1,1.202,-.389),edge(-1,1.202,-.389)])
}

export function scale(k,x,y,z){
  k.box(0x414d49,x,y+.079,z,.351,.158,.326)
  k.box(steel,x,y+.18,z,.377,.036,.349)
  k.box(black,x,y+.256,z-.145,.296,.113,.035)
  k.lamp(0xa6e493,x-.065,y+.255,z-.124,.113,.056,.004)
  for(let i=0;i<4;i++)k.box(i%2?0xe7d04a:0xdf6e51,x+.013+.031*i,y+.251,z-.122,.026,.023,.005)
  for(let i=0;i<3;i++)k.box(i===2?0xcfff9a:0x8edde4,x+(i-1)*.103,y+.079,z+.164,.091,.046,.006)
}

export function dairyBottle(k,x,y,z,i){
  k.rod(ivory,x,y+.136,z,.104,.272,.104)
  k.flare(ivory,x,y+.304,z,.104,.066,.104)
  k.rod(i%2?0xbc2437:blue,x,y+.345,z,.069,.028,.069)
  k.box(i%3?blue:0xd19236,x,y+.144,z+.049,.059,.096,.014)
  k.box(ivory,x,y+.141,z+.059,.042,.032,.008)
}
