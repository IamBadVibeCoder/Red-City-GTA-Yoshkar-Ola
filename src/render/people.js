import {facialControls,facialWeights,react} from './expression.js'
import {fabricWeather} from './wet-clothes.js'
import {footAt} from '../footfall.js'
import {barPose} from './bar-pose.js'
import {climbPose} from './climbing-poses.js'
import {registerCloth} from './window-light.js'
import {styleId,headStyle} from '../barber.js'
import vests from './vests.json' with {type:'json'}
import aprons from './aprons.json' with {type:'json'}
import {swimmingPose} from './swimmer.js'
import {shadowPass,skinShadow} from './shadow-range.js'
import {speechPose} from '../voice-motion.js'
import {indoorLean,indoorPose} from './hospitality.js'
import {poseScooter} from '../vehicles/scooter-pose.js'
import {fit,wardrobe} from '../wardrobe.js'
import * as T from 'three'
import {marketBag} from './market-bag.js'
import {umbrellaPose} from './umbrella.js'
import {Batch,clamp} from './mesh.js'
import {handheld,longGun} from './handheld.js'

const roles = {
  'Лида':'guide','Грач':'driver','Тоня':'town','Соня':'student','Ротор':'owner','Витя Плюс':'walker','Семён':'civilian',
  'Макс':'hero', 'Даня':'hero', 'Полина':'bride', 'Тётя Зоя':'coat', 'Марат':'groom', 'Зубр':'driver', 'Кассир':'civilian',
}
const streetStyles=['civilian','coat','walker','guide','owner','student','driver','town']
const riderStyles=['commuter','editor','commuter','editor','retired','knitter','retired','knitter']
// All four extra heads use the standard adult rest pose and the same jaw
// pivots. Mix them at assembly time without storing four complete bodies.
const alternateHeads={26:'owner',27:'coat',30:'civilian',31:'town'}
// The same fitted jacket works with a personal accessory, a staff ID, or
// a theatre costume. Variants 32–34 are reserved for the stage.
const staffHeads={8:'owner',9:'student',16:'civilian',17:'coat',24:'walker',25:'editor'}
const servingColours=['8a2225','35594c','2e536f','784836','685334','962721','332b24','413936']
const isStaff=(skin,v)=>v>=0&&v<=25&&(skin==='groom'&&v%8===0||skin==='guide'&&v%8===1)
const stagePalettes=[
  {jacket:'30343c',navy:'171924',liner:'202331',stripe:'792d38',shirt:'c3b19f',pants:'242631'},
  {jacket:'7c2d42',navy:'382230',liner:'491728',stripe:'bea67a',shirt:'f3dfce',pants:'2d202b'},
  {jacket:'174f4c',navy:'172238',liner:'103532',stripe:'2f5c80',shirt:'ddd7c4',pants:'242f3c'},
]
const clothes=[
  '6f453d','815838','29424d','585a5d','373845','963d38','69613f','b2a488',
  '3e495b','966451','6c7249','594750','635746','d59061','403e49','3b695b',
  '493c35','b8a896','783729','835d42','26272d','6e7885','4b5851','706584',
  '38505d','985448','594d43','718168','5b5348','664450','404546','28494d',
]
const heightScale={bride:.93,guide:.967,student:.925,town:.894,coat:.945,driver:1.04,walker:.99,owner:1.032,
  pilot:1.018,pilotF:.968,editor:.948,commuter:1.011,retired:.972,knitter:.919}
const widthScale={student:.96,town:1.085,driver:1.105,walker:.968,owner:1.05,
  pilot:1.028,pilotF:1.034,editor:1.026,commuter:1.052,retired:1.015,knitter:1.088}
const operator={jacket:'253c58',liner:'192d44',shirt:'abcee3',trim:'304769',zip:'77919d',
  stripe:'3590ad',navy:'172b43',pants:'263142',shoe:'252224',soles:'1d1b1c'}
const rigs = {
  pilot:{...operator,hair:'4c3a2e',skin:'ce9771',brow:'4e362a',iris:'55736e',lips:'99554c'},
  pilotF:{...operator,hair:'653e2c',skin:'dfaa86',brow:'573328',iris:'714e3b',lips:'ad6059',red:'813945'},
  commuter:{hair:'4c403b',skin:'d09770',brow:'3f312a',iris:'735643',lips:'98574f',liner:'273c42',
    shirt:'9f9e96',shoe:'392d25',soles:'211e1a'},
  editor:{hair:'663f31',skin:'dca17f',brow:'623e30',iris:'786047',lips:'9b534e',liner:'823830',
    shirt:'d1b8a7',shoe:'473326',soles:'3b261f'},
  retired:{hair:'beb7ad',skin:'d19878',brow:'706056',iris:'728483',lips:'8d524d',liner:'463b36',
    red:'774338',felt:'594c42',shoe:'453329',soles:'262424'},
  knitter:{hair:'bcb5ac',skin:'daab89',brow:'71574c',iris:'6d8283',lips:'985b57',liner:'4a343b',
    red:'92736b',felt:'987c63',shoe:'3f3130',soles:'211e1e',aft:'673540'},
  hero:{jacket:'47352b',shirt:'786d63',liner:'74685d',trim:'795e4b',belt:'382a22',pants:'3a3e41',denim:'464a49',shoe:'48392f',soles:'312a22',lips:'a16a59',hair:'302823',brow:'3a2927',iris:'5d6e72',skin:'ce9878'},
  guide:{jacket:'496074',liner:'394859',shirt:'c4b8ac',pants:'322f38',hair:'55322a',shoe:'503530',bag:'78503b',
    skin:'daaa8d',iris:'819077',brow:'4c3028',lips:'a05b58',soles:'26262c'},
  student:{jacket:'934354',liner:'e5d3c3',shirt:'eedcc4',pants:'334054',hair:'432b23',skin:'efb798',
    lips:'b76f63',stripe:'e8aea5',brow:'583529',iris:'75876a',shoe:'dfd1c4',soles:'d2c8bc'},
  walker:{jacket:'3d4753',liner:'56616b',shirt:'635c51',felt:'a66b32',bag:'343438',pants:'34373b',
    hair:'41312a',skin:'d4a080',iris:'688d86',shoe:'4a423d',soles:'7f7268'},
  owner:{jacket:'212125',liner:'512e31',trim:'343136',pants:'24252a',hair:'35312e',skin:'c39072',
    gold:'dfb764',brow:'403027',iris:'674431',shoe:'332825',soles:'18181c'},
  town:{jacket:'b26940',felt:'783238',liner:'7a452a',pants:'44434a',hair:'ac947c',red:'6f3835',rose:'a67565',
    skin:'dda886',iris:'7d8b8b',shoe:'543b31',soles:'30282a'},
  bride:{jacket:'e9dfce',liner:'cebaa3',shirt:'fff7ee',shoe:'eee5cf',pants:'c0b7ad',skin:'efb798',
    lips:'b25250',hair:'5b362a',brow:'583529',iris:'819478',stripe:'a32326'},
  coat:{jacket:'c89139',stripe:'eecd86',pants:'3c3a3b',liner:'81582c',hair:'6a4228',iris:'6b5d48',skin:'d6a17d'},
  groom:{jacket:'324562',stripe:'d47e24',pants:'202e43',iris:'775337',hair:'372721',skin:'d39c76'},
  driver:{lips:'955f51',jacket:'35443d',hair:'4a3431',brow:'392721',shirt:'364335',stripe:'a4bf30',skin:'c78d6a'},
  civilian:{jacket:'292b34',liner:'631e2d',hair:'796c61',brow:'514036',skin:'d09e82'},
  dps:{jacket:'27394b',liner:'202e39',stripe:'a7c944',reflector:'c6d6d4',pants:'192b3b',
    shoe:'16171c',soles:'1e2125',skin:'ce9979',brow:'4c3728',iris:'82715c'},
  special:{jacket:'30393c',uniform:'344141',liner:'1d2324',trim:'485354',belt:'252c2c',felt:'21282b',pants:'293035',
    stripe:'95413d',navy:'1c292f',lens:'344145',skin:'c38f6b',shoe:'252523',soles:'1e2021'},
  officer:{jacket:'243b58',liner:'273349',pants:'1a2535',shoe:'1c2023',soles:'1c1c23',stripe:'a21e2c'},
}
const parents={torso:null,head:'torso',jaw:'head',lid:'head',brows:'head',gazeL:'lid',gazeR:'lid'}
for(const s of ['L','R'])for(const [a,b] of [['thigh','torso'],['shin','thigh'],['foot','shin'],['arm','torso'],['fore','arm'],['hand','fore']])
  parents[a+s]=b==='torso'?b:b+s
Object.assign(parents,{lipL:'head',lipR:'head',chinL:'jaw',chinR:'jaw',archL:'brows',archR:'brows'})
const joints=Object.keys(parents)
const headIndex=joints.indexOf('head')
const torsoIndex=joints.indexOf('torso')
// A seamless procedural swatch shared by all outfits. The channels carry
// pebbled leather, denim twill and fleece respectively. Triplanar projection
// is evaluated in rest space so fabric never slides as the skeleton moves.
function fabricTexture() {
  const size=256, data=new Uint8Array(size*size*4),detail=new Uint8Array(data.length)
  function hash(x,y){
    let h=Math.imul(x,0x1f123bb5)^Math.imul(y,0x5f356495)
    h=Math.imul(h^(h>>>16),0x45d9f3b)
    return ((h^(h>>>16))>>>0)/4294967296
  }
  function noise(x,y,n){
    const a=256/n, u=x/a, v=y/a
    const ix=Math.floor(u),iy=Math.floor(v)
    const p=u-ix,q=v-iy
    const fx=p*p*(3-2*p),fy=q*q*(3-2*q)
    const m=n-1
    return (hash(ix&m,iy&m)*(1-fx)+hash((ix+1)&m,iy&m)*fx)*(1-fy)+
      (hash(ix&m,(iy+1)&m)*(1-fx)+hash((ix+1)&m,(iy+1)&m)*fx)*fy
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=(y*size+x)*4
    const cloud=noise(x,y,8), fleck=noise(x,y,32), grain=noise(x,y,128)
    const grit=hash(x,y)
    const scuff=noise(x+16*cloud,y+7*fleck,16)
    const crack=Math.max(0,1-Math.abs(scuff-.55)*13)
    const twill=Math.sin((x+y*2)*Math.PI*.5+fleck+grit)
    data[i]=clamp(36+57*cloud+58*fleck+47*grain+41*grit-51*crack,0,255)
    data[i+1]=clamp(55+29*cloud+48*grain+69*grit+38*twill,0,255)
    data[i+2]=clamp(47+96*grit+49*fleck+12*cloud+36*Math.sin(x*1.571+grain),0,255)
    data[i+3]=clamp(128+136*(grit-.5)+51*(grain-.5)+42*(noise(x+7,y-35,64)-.5),0,255)
    // Alternate long fibres in a lock with a set of narrower, wavier ones.
    // All four channels tile. The same small swatch also stores skin pigment,
    // follicles and an irregular pattern of short tapered whiskers.
    const u=x+9*noise(x,y,4)+3.6*cloud+1.6*fleck
    const a=hash(Math.floor(u)&255,52)
    const b=hash((Math.floor(u)+1)&255,52)
    const fine=a+(b-a)*(u-Math.floor(u))
    detail[i]=clamp(128+(fine-.5)*208+(noise(u,0,64)-.5)*82+(grain-.5)*37,0,255)
    detail[i+1]=clamp(128+(grit-.5)*151+(grain-.5)*71+(noise(x+21,y+13,64)-.5)*49,0,255)
    detail[i+2]=clamp(128+(cloud-.5)*94+(fleck-.5)*83+(noise(x,y,16)-.5)*67,0,255)
    const root=hash(x,(y+1)&255),tip=hash((x-1)&255,(y+2)&255)
    detail[i+3]=255*Math.max(0,grit-.87,(root-.87)*.77,(tip-.87)*.36)/.13
  }
  return [data,detail].map(bytes=>{
    const tex=new T.DataTexture(bytes,size,size,T.RGBAFormat)
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.minFilter=T.LinearMipmapLinearFilter
    tex.magFilter=T.LinearFilter
    tex.generateMipmaps=true
    tex.needsUpdate=true
    return tex
  })
}

const mediumMaterial=new T.MeshLambertMaterial({vertexColors:true})
const detailMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.83})
export const portraitLight={value:0}
let fabric
detailMaterial.onBeforeCompile=shader=>{
  fabric??=fabricTexture()
  shader.uniforms.uPortrait=portraitLight
  shader.uniforms.uWeave={value:fabric[0]}
  shader.uniforms.uGroom={value:fabric[1]}
  const out='varying vec4 vRest; varying vec3 vBlend;'
  shader.vertexShader=out+'attribute float textile; attribute vec2 comb;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>',`
      #include <begin_vertex>
      vRest = vec4(position, textile);
      vec3 axis = normal * normal;
      vBlend = axis / max(dot(vec3(1.), axis), .001);
      if(comb.y>.001) vBlend = vec3(comb,-1.);
    `)
  shader.fragmentShader=out+'uniform float uPortrait; uniform sampler2D uWeave; uniform sampler2D uGroom;\n'+shader.fragmentShader
    .replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      // The grain follows the rest coordinates of each piece through skinning.
      vec3 p = vRest.xyz;
      float code = vRest.w > 17.5 ? 10. : vRest.w;
      float clothType = code > 14.5 ? 3. : code > 13.5 ? 1. : (code > 12.5 ? 6. :
                         (code > 9.5 ? 4. : (code > 6.5 ? code - 6. : code)));
      float skin = 1. - min(1., abs(clothType - 4.));
      float hair = 1. - min(1., abs(clothType - 5.));
      float gloss = 1. - min(1., abs(clothType - 6.));
      vec3 texPos = p * 2.67;
      if (hair>.5) {
        texPos*=vec3(2.07,.52,1.56);
        texPos.x-=p.y*.83;
        texPos.z+=p.y*.47;
      }
      vec4 suit;
      float shine = 1.;
      if (vBlend.z<-.5) {
        // The comb UVs follow the curved strips in Blender. The lower strip
        // is the cropped base, the upper strip is for individual locks.
        float lock = step(.5,vBlend.y);
        vec2 st = vec2(vBlend.x * mix(7.23,.196,lock), vBlend.y * 1.31);
        vec4 strokes = texture2D(uGroom, st);
        suit = vec4(.49 + (strokes.r-.5)*1.01, .5, .5, .5);
        shine = .61 + .71 * strokes.r + .36 * strokes.b;
      } else {
        suit = texture2D(uWeave, texPos.zy) * vBlend.x
             + texture2D(uWeave, texPos.xz) * vBlend.y
             + texture2D(uWeave, texPos.xy) * vBlend.z;
      }
      vec3 weights = 1. - min(vec3(1.), abs(vec3(1.,2.,3.) - vec3(clothType)));
      float fleck = dot(suit.rgb - .49,weights) + skin * (suit.a-.50)*.21 + hair*(suit.r-.49)*1.13;
      float aa = max(.0012, fwidth(p.x)+fwidth(p.y)*.45);
      float contrast = .0032 / max(aa,.0032);
      float x = abs(p.x);
      float part = .0;
      float leatherGlint = .013*weights.x;
      if (code > 14.5) {
        float silk = step(15.5,code)*(1.-step(16.5,code));
        float wool = step(16.5,code);
        float across = 57.*(p.y+.24*p.x+.13*p.z);
        float stripe = smoothstep(.67,.75,cos(across))+.79*smoothstep(.935,.999,cos(2.*across+2.03));
        part = (stripe-.53)*contrast*(.183*wool+.064*silk);
        fleck = (suit.g-.482)*.24 + (suit.b-.49)*(.42-.171*silk+.67*wool);
        leatherGlint = .015+.039*silk;
      } else if ((code > 6.5 && code < 7.5) || code > 13.5) {
        // Flat-felled yoke, centre seam, armholes and cuffs. All stitching is
        // attached to the garment at rest, including the bent elbow.
        float yoke = abs(p.y-1.386-.146*x);
        float centre = min(x,yoke);
        float shoulder = smoothstep(1.31,1.468,p.y);
        float elbow = 1.-smoothstep(.017,.121,abs(p.y-1.193));
        float arm = step(13.5,code);
        float wear = shoulder*.142+arm*(.084+elbow*.086);
        float back = smoothstep(.024,.081,p.z)*(1.-smoothstep(.154,.204,x));
        float armhole = abs(x-.173-.098*(1.448-p.y)+.019*shoulder);
        float stitch = min(centre+.11*(1.-back),armhole);
        float fore = min(abs(p.y-.931),abs(p.z+.033+.048*(1.20-p.y)));
        stitch = mix(stitch,fore,arm);
        float fade = mix(smoothstep(1.19,1.317,p.y - .26*(x-.163)) + (1.-smoothstep(.01,.105,x)),1.,arm);
        float press = (1.-smoothstep(.0008,.0016+aa,stitch))*contrast;
        float edge = (1.-smoothstep(.0003,.0012+aa,abs(stitch-.0047)))*contrast;
        float seam = (1.-smoothstep(.001,.008+aa,stitch))*contrast;
        float light = edge*(.72+.28*sin(852.*(p.y+p.x+p.z))*contrast);
        part += (light*.341-press*.247-seam*.086)*min(1.,fade);
        vec4 leather = texture2D(uWeave,p.xy*1.61+p.zz*.76);
        vec4 grain = texture2D(uWeave,p.xy*7.84 + p.zz*vec2(4.76,.91));
        float scuffed = smoothstep(.557,.761,leather.r+.184*(grain.r-.48));
        float glossCrease = max(.0,1.-abs(leather.b-.47)*12.)*contrast;
        fleck = fleck*.84+(leather.r-.48)*.49+(grain.r-.48)*.583-.107*glossCrease;
        diffuseColor.rgb *= 1.+wear+vec3(.373,.334,.298)*scuffed*(.74+.46*arm);
        leatherGlint=.059+.052*shoulder+.035*elbow*arm+.049*light;
      } else if (code > 7.5 && code < 8.5) {
        // The pentagonal rear pockets are stamped into the actual jeans.
        // They follow every knee and hip without a separate floating mesh.
        float px = abs(x-.088);
        float py = p.y+.111*(x-.088);
        float d = max(max(px-.057,py-.903),.785+px*.393-py);
        float seam = min(abs(d),abs(d+.005));
        float top = abs(py-.897);
        float rear = smoothstep(.028,.069,p.z);
        float pocket = rear*(1.-smoothstep(-aa,aa,d));
        float seamSide = abs(x-(.152+.023*smoothstep(.454,.787,p.y)));
        float welt = (1.-smoothstep(.001,.002+aa,seamSide))*smoothstep(.482,.706,p.y);
        float thread = (1.-smoothstep(.0001,.0012+aa,seam))*contrast*rear;
        float rim = (1.-smoothstep(.0003,.0021+aa,top))*pocket*contrast;
        float emboss = (1.-smoothstep(.001,.009+aa,abs(d-.003)))*rear;
        float wash = (1.-smoothstep(.021,.097,abs(p.y-.723))) * smoothstep(.013,.066,abs(p.z));
        float stitch = 1.-smoothstep(.001,.0035+aa,abs(py-.836-.24*px));
        diffuseColor.rgb *= 1.+.119*pocket+.132*wash-.136*welt-.21*emboss;
        diffuseColor.rgb += vec3(.012,.008,.004)*(thread+rim+.487*pocket*stitch*contrast);
        fleck += .28 * (suit.b-.49);
      } else if (code > 8.5 && code < 9.5) {
        // Soft ribbing on the knitted cuffs and hem.
        float rib = sin(p.x*934.+p.z*620.);
        float seam = abs(p.x-.012*sin((p.y-1.47)*27.));
        float hood = smoothstep(.087,.137,p.z)*smoothstep(1.388,1.453,p.y);
        float centre = 1.-smoothstep(.0008,.0027+aa,seam);
        float stitch = 1.-smoothstep(.0002,.0014+aa,abs(seam-.0043));
        part += hood*(.17*stitch-.245*centre)*contrast;
        fleck = fleck*.73 + rib*.079*contrast + (suit.a-.5)*.167;
      } else if (code > 9.5 && code < 12.5) {
        float driver = 1.-step(10.5,code);
        float h = p.y - (1.676 + .014*driver - .021*step(11.5,code));
        // Rest-space pigment and stubble stay attached to the skin when
        // the jaw moves. Unfold around the cheek to avoid a centre seam.
        float u = p.x + sign(p.x)*max(0.,p.z+.082)*.76;
        vec4 pores = texture2D(uGroom,vec2(u+.27*h,h+.053*u)*6.481);
        vec4 tone = texture2D(uGroom,vec2(u*.88-h*.41,h+.19*u)*1.391);
        float sideburn=smoothstep(.024,.068,x)*smoothstep(-.013,.018,x+h+.023);
        float chin=smoothstep(-.012,.013,-h-.073);
        float lip=(1.-smoothstep(.013,.029,x))*(1.-smoothstep(.004,.012,abs(h+.049+.23*x)));
        float beard=max(chin*1.14,max(lip,sideburn))*(1.-smoothstep(-.031,-.009,h))*driver;
        beard*=(1.-smoothstep(-.037,-.013,p.z))*(1.-step(17.5,vRest.w));
        float follicle=pores.a*beard*(.68+.72*tone.g);
        // Uneven orbital and nasal creases, limited to the front planes.
        float face=smoothstep(.029,.073,-p.z);
        float underEye=abs(h+.0145+.13*(x-.033)-.002*(tone.b-.5));
        float orbit=(1.-smoothstep(.0008,.0038+aa,underEye))*(1.-smoothstep(.007,.021,abs(x-.032)));
        float nasolabial=abs(x-.020+.39*(h+.044)+.0012*(tone.g-.5));
        float smile=(1.-smoothstep(.0009,.0038+aa,nasolabial))*(1.-smoothstep(.006,.016,abs(h+.051)));
        diffuseColor.rgb*=1.-face*contrast*(.091*orbit+.112*smile);
        // A little warmth where the thin cheek and nose catch light.
        float bridge = (1.-smoothstep(.004,.019,x))*(1.-smoothstep(.012,.036,abs(h+.031)))*
                       smoothstep(.08,.106,-p.z);
        vec2 foldAxis = vec2(x,h-.16*x);
        float folds = sin(foldAxis.x * 63. - 2.8 + sin(foldAxis.x * 97.) -
                          851.*foldAxis.y + pores.b*.72)*.021;
        float forehead = smoothstep(.011,.026,h)*(1.-smoothstep(.038,.054,h))*
                         (1.-smoothstep(.034,.064,x))*smoothstep(.039,.077,-p.z);
        diffuseColor.rgb *= (1.+folds*forehead) * (1. + vec3(.022,-.031,-.028)*bridge);
        diffuseColor.rgb *= 1.-(.595*follicle+vec3(.141,.092,.047)*beard);
        float warmth = smoothstep(.013,.038,x) * (1.-smoothstep(.049,.073,x)) *
                       (1.-smoothstep(.005,.029,abs(h+.026))) * smoothstep(.037,.069,-p.z);
        float tint = ((pores.b-.5)*.81+(tone.b-.5)*.69)*(.71+warmth);
        diffuseColor.rgb *= vec3(1.+.049*warmth+.118*tint, 1.-.027*warmth-.112*tint, 1.-.035*warmth-.064*tint);
        fleck += .219*(pores.g-.5) + .106*tint + .112*(tone.g-.5) - .151*follicle + folds*forehead*.69;
        shine = 1. - .51*beard;
      } else if (code>12.5 && code<13.5) {
        // Tiny vertical folds soften the transition to the vermilion.
        float grain = texture2D(uGroom,p.xy*vec2(4.56,1.53)).r;
        fleck += .24*(grain-.49);
      }
      diffuseColor.rgb *= clamp(1.0 + 1.43 * fleck + part,.22,1.9);
      roughnessFactor = clamp(.83 - .253 * weights.x + .088 * weights.y - .22 * fleck - .238 * skin - .177 * hair - .34 * gloss,.38,.96);
      if (code>15.5 && code<16.5) roughnessFactor = .46;
    `)
    .replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec2 relief = vec2(dFdx(fleck+part*.41), dFdy(fleck+part*.41));
      normal = normalize(normal + vec3(relief, 0.) * (.17 + weights.x * .28 + .11*hair));
    `)
    .replace('#include <opaque_fragment>',`
      // Soft three-quarter key and cool edge light in view space.
      float key = max(0.,dot(normal,normalize(vec3(-.69,.53,.74))));
      float edge = max(0.,dot(normal,normalize(vec3(.76,.38,-.50))));
      float falloff = uPortrait * (1.-smoothstep(4.,9.,length(vViewPosition)));
      outgoingLight += falloff * (diffuseColor.rgb * vec3(1.,.79,.61) * (.033+key*.178)
        + (diffuseColor.rgb+.048)*vec3(.62,.75,1.)*edge*edge*.28);
      // A restrained grazing reflection picks up overcast skylight.
      outgoingLight -= (reflectedLight.directSpecular + reflectedLight.indirectSpecular) * hair * .561;
      vec3 viewDir = normalize(vViewPosition);
      float scatter = 1. - clamp(dot(normal,viewDir),0.,1.);
      scatter *= scatter;
      float sky = smoothstep(-.026,.83,dot(reflect(-viewDir,normal),viewMatrix[1].xyz));
      vec3 ambience = max(vec3(.0),reflectedLight.indirectDiffuse);
      vec3 daylight = sqrt(ambience);
      outgoingLight += ambience * scatter * vec3(1.04,.93,.84) *
                       (.38*weights.x+.24*weights.y+.57*hair+.156*skin);
      outgoingLight += daylight * vec3(.91,.967,1.) * shine *
        (sky*(.027*skin+.066*hair+.034*gloss+leatherGlint)+scatter*(.045*hair+.371*leatherGlint));
      #include <opaque_fragment>
    `)
}
export const wetCostume=fabricWeather(detailMaterial)
registerCloth(detailMaterial,mediumMaterial)
function textile(slot,skin){
  if(skin==='groom'||skin==='guide'){
    if(slot==='shirt'||slot==='ivory'||slot==='jacket')return 15
    if(slot==='stripe'||slot==='navy'||slot==='liner')return 16
  }
  if((skin==='town'||skin==='coat')&&(slot==='red'||slot==='rose'))return 17
  if(skin==='hero'){
    if(slot==='jacket')return 7
    if(slot==='pants')return 8
    if(slot==='shirt'||slot==='liner')return 9
    if(slot==='belt')return 1
  }
  if(slot==='skin'||slot==='ear')return 4
  if(slot==='hair'||slot==='brow')return 5
  if(slot==='lips')return 13
  if(slot==='eyes'||slot==='iris'||slot==='zip')return 6
  if(slot==='pants'||slot==='denim')return 2
  if(slot==='jacket'||slot==='trim')return skin==='hero'||skin==='owner'?1:3
  if(slot==='shoe'||slot==='bag')return 1
  if(slot==='liner'||slot==='shirt'||slot==='felt')return 3
  return 0
}



// One skinned draw per actor. The colours hold hand-placed facial values,
// material tints and ambient shading. No full-size textures per costume.
const linear = Array.from({length:408},(_,i)=>T.ColorManagement.colorSpaceToWorking(
  new T.Color(i/255,0,0),T.SRGBColorSpace).r)

// Keep the artist's 8-bit shading for garment vertices only. Re-dyeing
// already shaded sRGB values would accumulate errors with every fitting.
const channels=['jacket','trim','shirt','liner','pants','belt','shoe','soles']
const dyes=new WeakMap()
const colors=Object.fromEntries(Object.entries(wardrobe).map(([key,fabrics])=>[
  key,fabrics.map(({color,trim})=>[color,trim].map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)))),
]))

function dress(data,outfit){
  const {rig}=data
  const base=dyes.has(rig.geometry)?rig.geometry:data.pattern
  if(!base)return
  const {coat,shirt,jeans,boots}=outfit||{}
  if(data.pattern===base&&coat===data.coat&&shirt===data.shirt&&jeans===data.jeans&&boots===data.boots){
    // Standing up can reassign the same shared pattern as the one that was
    // already dyed. Restore this actor's version without touching its colours.
    rig.geometry=data.costume||base
    return
  }
  data.pattern=base
  data.coat=coat;data.shirt=shirt;data.jeans=jeans;data.boots=boots
  const chosen=fit(outfit)
  if(!(chosen.coat||chosen.shirt||chosen.jeans||chosen.boots)){
    data.costume=null
    rig.geometry=base
    return
  }
  // There is at most one editable copy per hand pose and actor, independent
  // of the number of purchased items. NPCs use only the shared cast cache.
  const copies=data.garments??=new Map()
  if(!copies.has(base))copies.set(base,base.clone())
  rig.geometry=data.costume=copies.get(base)
  const rgb=rig.geometry.attributes.color
  // Zero means leave the original cloth alone. The catalogue swatches are
  // previews. The model contains the true base dyes and its baked shading.
  rgb.array.set(base.attributes.color.array)
  const palette=['coat','shirt','jeans','boots'].flatMap(key=>
    chosen[key]?colors[key][chosen[key]]:[null,null])
  const map=dyes.get(base)
  for(let i=0;i<map.length;i+=4){
    if(!map[i])continue
    const hue=palette[map[i]-1]
    if(!hue)continue
    for(let k=0;k<3;k++)rgb.array[i/4*3+k]=linear[Math.round(hue[k]*map[i+1+k]/160)]
  }
  rgb.needsUpdate=true
}

function tintTable(library,skin,variant,apron=false,vest=false){
  const colors={...library.palette,...rigs[skin]}
  if(variant>=32&&stagePalettes[variant-32]){
    Object.assign(colors,stagePalettes[variant-32],{shoe:'292226',trim:'968577',belt:'252330'})
    if(skin==='groom'&&variant===34)colors.jacket='233650'
  }else if(skin==='pilot'||skin==='pilotF'){
    const swatch=variant<0?0:Math.floor(variant/8)%3
    if(swatch===1)Object.assign(colors,{hair:'282323',skin:'c18565',iris:'5d4935',jacket:'2b4453',stripe:'398c8e'})
    if(swatch===2)Object.assign(colors,{hair:'796e5f',skin:'dea884',iris:'758283',jacket:'26364b',stripe:'5779ab'})
  }else if(variant>=24&&variant<32){
    colors.jacket=clothes[variant]
    colors.pants=['373639','504841','37414b','25363d'][(variant-24)%4]
    if(variant===26)Object.assign(colors,{hair:'393028',skin:'c18c6f',shirt:'794b40',liner:'413834',iris:'746548'})
    if(variant===27)Object.assign(colors,{hair:'8a6544',skin:'e7b196',shirt:'d3ccd0',liner:'4c5c54',bag:'734c34'})
    if(variant===30)Object.assign(colors,{hair:'998e85',skin:'c68d70',liner:'2f3234',red:'496375',felt:'404a52'})
    if(variant===31)Object.assign(colors,{hair:'978978',skin:'d59d7e',liner:'203535',red:'986242',felt:'895244'})
  }else if(variant>=0 && skin!=='officer'){
    const swatch=Math.floor(variant/8),v=variant%8
    colors.jacket=clothes[variant]
    colors.hair=['342720','896137','382a26','594534','443329','573524','726955','857463'][(v+swatch*3)%8]
    colors.pants=['242529','344a5d','41403d'][(variant+v)%3]
    colors.skin=['d49773','eaaf8d','c9906b','b87753','d6a380','e6b392'][(v+swatch*2)%6]
    colors.iris=['6f818c','7f6449','625045','61806b'][(v+swatch)%4]
    colors.liner=['363938','3e5264','665c5a','5b4041'][(v+swatch)%4]
    colors.felt=['8a4538','344a52','95895e','55514d'][(v+swatch)%4]
    if(isStaff(skin,variant)){
      colors.jacket=['813733','2e455d','eaeff3'][swatch]
      colors.liner=['642c2d','22354d','ccd7e4'][swatch]
      colors.navy=colors.liner
      colors.shirt=['e3d3bd','ebeef1','81b3c2'][swatch]
      colors.stripe=['b08965','588893','57b6ae'][swatch]
      if(swatch===2&&v===0)Object.assign(colors,{hair:'796354',brow:'523e34'})
    }
    if(skin==='driver')colors.stripe=['bec256','b07538','488683'][swatch]
    if(skin==='student')colors.shirt=['e3c9b8','fcf2d4','6f595b'][swatch]
    if(skin==='coat'||skin==='town'){
      const trim=((v>>1)+swatch)%4
      colors.red=['6b3135','3c536c','979688','304544'][trim]
      colors.rose=['843b49','527292','b0b0a7','496764'][trim]
      colors.bag=['654a32','3f302c','45312f','876346'][trim]
    }
  }
  if(vest){
    const swatch=Math.floor(variant/8)
    Object.assign(colors,{navy:'192938',liner:'202937',shirt:'3f4a61',jacket:'27394b',pants:'233448',
      uniform:['d97617','cdd333','eb612a'][swatch],stripe:'585f66',reflector:'e7ecdc'})
  }
  if(apron){
    const i=Math.floor(variant/8)*2+variant%2
    const shirt=['e1d6c6','d6bea0','a1b5b5','36343a','beac93','ede3d8','cabaad','dadedf'][i]
    Object.assign(colors,{uniform:servingColours[i],jacket:shirt,navy:shirt,liner:shirt,shirt,
      stripe:'e8bd70',felt:'392f29',gold:'f1cf82'})
  }
  return Object.keys(library.palette).map(name=>[0,2,4].map(i=>parseInt(colors[name].slice(i,i+2),16)))
}
function decode(s) {
  if(s instanceof Uint8Array)return s
  if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(s)
  const chars=atob(s)
  const bytes=new Uint8Array(chars.length)
  for(let i=0;i<chars.length;i++)bytes[i]=chars.charCodeAt(i)
  return bytes
}

// The exporter splits material boundaries offline. A vertex occupies 12 bytes
// and contains rest position in 0.1 mm, glaze RGB, influence, weight and tint.
// Every tier shares exactly the same bind pose.
// Only long skirts and coats need a different hem when seated. Fold the
// fabric over the knees once per cached outfit instead of deforming every
// skinned vertex on each frame. The rest of the rig and UVs stay identical.
function drapeHem(pos,i,dress){
  const y=pos[i+1],z=pos[i+2]
  if(y>=.923)return
  const side=T.MathUtils.smoothstep(-z,-.043,.12)
  const length=.923-y
  const lift=T.MathUtils.smoothstep(length,0,.22)
  const forward=Math.min(.415,length*.91)*side
  const lower=dress?T.MathUtils.smoothstep(length,.388,.523):0
  pos[i+1]=Math.max(.818+.018*side,y+lift*.002)+(side*(.20-.125*lower))*lift
  pos[i+2]=z-forward
}

function prepare(library,skin,variant,lod,grip,seated,style=0) {
  const vest=variant>=80
  const apron=!vest&&variant>=40
  if(vest)variant-=80
  if(apron)variant-=40
  const data=library.skins[skin+'.'+lod]
  const staff=isStaff(skin,variant)
  const substitute=staff?staffHeads[variant]:riderStyles[variant-24]===skin?alternateHeads[variant]:null
  const head=library.skins[substitute+'.'+lod]?.head??data.head
  const align=library.parts[data.head].p[1]-library.parts[head].p[1]
  const palette=tintTable(library,skin,variant,apron,vest)
  const slots=Object.keys(library.palette)
  const outfits=slots.map(name=>textile(name,skin))
  const hairIndex=slots.indexOf('hair')
  const salon=skin==='hero'&&headStyle(style,lod)
  if(salon)palette[hairIndex]=salon.colour
  const skinIndex=slots.indexOf('skin')
  const leatherIndex=skin==='hero'?slots.indexOf('jacket'):-1
  const dye=skin==='hero'?slots.map(name=>1+channels.indexOf(name)):null
  const influences = library.boneWeights.map(name=>joints.indexOf(name))
  const [jaw,lid,brows]=library.facePivots[skin]
  const complexion=skin==='hero'?(salon&&!salon.shadow?18:10):lid<1.665?12:11
  const pivots={
    jaw:new T.Vector3(0,jaw,0),
    lid:new T.Vector3(0,lid,-.09),
    gazeL:new T.Vector3(0,lid,-.09),
    gazeR:new T.Vector3(0,lid,-.09),
    brows:new T.Vector3(0,brows,-.09),
  }
  const muscles=facialControls(library,skin,substitute,pivots,joints)
  const teethIndex=slots.indexOf('teeth')
  let count=0,length=0
  const pieces=[]
  function append(piece,name,wrist){
    const v=decode(piece.v),f=decode(piece.f)
    const flow=!lod&&piece.flow?decode(piece.flow):null
    pieces.push({v,f,n:piece.n,flow,joint:joints.indexOf(name),wrist})
    count+=v.length/12
    length+=piece.n??f.length/2
  }
  for(const name of joints){
    if(pivots[name])continue
    if(grip==='pinch'&&name!=='handR')continue
    let part=name
    if(grip==='pinch')part='wheelR'
    if((grip==='phone'||grip==='papers')&&name==='handR')part='phoneR'
    if(grip==='papers'&&name==='handL')part='wheelL'
    if(name.startsWith('hand')&&grip==='fist')part='fist'+name.at(-1)
    if(name.startsWith('hand')&&grip==='gun')part='hold'+name.at(-1)
    if(name.startsWith('hand')&&grip==='wheel')part='wheel'+name.at(-1)
    if(name==='handL'&&(grip==='rail'||grip==='wave'))part='wheelL'
    // The reduced hand merges fingers into a mitten. Keep five distinct
    // fingers for the short, close-up signal even on the phone profile.
    const hand=grip==='wave'&&part==='handR'?library.skins[skin+'.0'].handR:null
    const piece=salon&&part==='head'?salon.base:library.parts[part==='head'?head:hand??data[part]]
    pivots[name]=new T.Vector3(...piece.p)
    if(name==='head')pivots[name].y+=align
    let wrist
    const wristFit=name.startsWith('hand')&&library.wrists?.[skin]
    if(wristFit){
      const [x,y,scale]=wristFit
      pivots[name].x=name==='handL'?-x:x
      pivots[name].y=y
      wrist={shift:pivots[name].x-piece.p[0],lift:y-piece.p[1]*scale,scale}
    }
    append(piece,name,wrist)
    if(salon&&part==='head'){
      if(salon.shadow){
        const {v}=pieces.at(-1),delta=decode(salon.shadow)
        for(let i=0;i<delta.length;i+=5){
          const offset=(delta[i]+256*delta[i+1])*12+6
          v[offset]=delta[i+2];v[offset+1]=delta[i+3];v[offset+2]=delta[i+4]
        }
      }
      append(salon.hair,name)
      if(salon.beard)append(salon.beard,name)
    }
    if(vest&&name==='torso')append(vests[skin+'.'+lod],name)
    else if(apron&&name==='torso')append(aprons[skin+'.'+lod],name)
    else if(name==='torso'&&variant<32){
      const extra=data[staff?'badge':'personal']
      if(extra!=null)append(library.parts[extra],name)
    }
  }
  const pos=new Float32Array(count*3),rgb=new Float32Array(count*3)
  const weights=new Uint8Array(count*4),bones=new Uint8Array(count*4)
  const material=lod?null:new Uint8Array(count)
  const comb=lod?null:new Uint8Array(count*2)
  const swatches=dye?new Uint8Array(count*4):null
  const idx=new Uint16Array(length)
  const seam=lod?null:new Map(),pairs=[]
  let cursor=0,base=0,rightStart=0
  for(const {v,f,n,flow,joint,wrist} of pieces){
    if(joints[joint]==='handR')rightStart=cursor
    const coords=new DataView(v.buffer,v.byteOffset,v.byteLength)
    const join=seam&&(/^(arm|fore)/.test(joints[joint])?pivots.foreL:
      /^(thigh|shin)/.test(joints[joint])?pivots.shinL:null)
    const joinAt=join?Math.round(join.y*10000):0
    // The compressed desktop/mobile asset uses signed index differences,
    // with an absolute uint16 escape at 255. Old exports used only uint16.
    if(n!=null){
      for(let i=0,j=0;i<f.length;){
        const code=f[i++]
        j=code===255?f[i++]+f[i++]*256:j+code-127
        idx[cursor++]=base+j
      }
    }else for(let i=0;i<f.length;i+=2)idx[cursor++]=base+f[i]+f[i+1]*256
    let strand=0
    for(let off=0;off<v.length;off+=12){
      const mi=v[off+11],tint=palette[mi]
      if(join&&coords.getInt16(off+2,true)===joinAt){
        const key=joinAt*4294967296+coords.getUint16(off,true)*65536+coords.getUint16(off+4,true)
        if(seam.has(key))pairs.push(seam.get(key),base)
        else seam.set(key,base)
      }
      if(flow&&mi===hairIndex){
        comb[2*base]=flow[strand++]
        comb[2*base+1]=flow[strand++]
      }
      if(swatches&&dye[mi]){
        swatches[4*base]=dye[mi]
        for(let k=0;k<3;k++)swatches[4*base+1+k]=v[off+6+k]
      }
      for(let k=0;k<3;k++){
        pos[base*3+k]=coords.getInt16(off+k*2,true)*.0001
        rgb[base*3+k]=linear[Math.round(v[off+6+k]*tint[k]/160)]
      }
      if(joint===headIndex)pos[base*3+1]+=align
      if(wrist){
        pos[base*3]+=wrist.shift
        pos[base*3+1]=pos[base*3+1]*wrist.scale+wrist.lift
      }
      if(seated&&joint===torsoIndex&&slots[mi]!=='pants')drapeHem(pos,base*3,skin==='bride')
      const index=v[off+9],w=v[off+10]
      weights[base*4]=255-w
      weights[base*4+1]=w
      bones[base*4]=joint
      bones[base*4+1]=index?influences[index-1]:0
      if(joint===headIndex&&lod<2)facialWeights(muscles,bones,weights,base*4,
        pos[base*3]*1000,(pos[base*3+1]-align)*1000,pos[base*3+2]*1000,mi===teethIndex)
      if(material)material[base]=mi===skinIndex?(joint===headIndex?complexion:4):
        mi===leatherIndex&&joint!==torsoIndex?14:outfits[mi]
      base++
    }
  }
  const g=new T.BufferGeometry()
  g.userData.rightStart=rightStart
  if(swatches)dyes.set(g,swatches)
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  g.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true))
  g.setAttribute('skinIndex',new T.BufferAttribute(bones,4))
  if(material)g.setAttribute('textile',new T.BufferAttribute(material,1))
  if(comb)g.setAttribute('comb',new T.BufferAttribute(comb,2,true))
  g.setIndex(new T.BufferAttribute(idx,1))
  g.computeVertexNormals()
  // Two independently cached pieces meet at the joint. Average only the
  // shared perimeter once, so sleeves and jeans stay continuous in motion.
  if(pairs.length){
    const a=g.attributes.normal,v=new T.Vector3(),w=new T.Vector3()
    for(let i=0;i<pairs.length;i+=2){
      v.fromBufferAttribute(a,pairs[i]).add(w.fromBufferAttribute(a,pairs[i+1])).normalize()
      v.toArray(a.array,pairs[i]*3)
      v.toArray(a.array,pairs[i+1]*3)
    }
  }
  return {g,pivots}
}

// The right hand is the last indexed joint in the body. A working grip
// shares the original skin and indices but ends at the cuff. Only the new
// hand is decoded, so picking up a pen never duplicates an entire outfit.
const handled=new Set(['sip','eat','pour','brew','stamp','write','tool'])
function handModel(library,skin,variant,lod,base){
  const {g:source,pivots}=base
  const {g:palm}=prepare(library,skin,variant,lod,'pinch',false)
  const origin=pivots.handR
  palm.translate(-origin.x,-origin.y,-origin.z)
  const g=new T.BufferGeometry()
  for(const [name,attribute] of Object.entries(source.attributes))g.setAttribute(name,attribute)
  g.setIndex(source.index)
  g.setDrawRange(0,source.userData.rightStart)
  if(source.userData.depthRange)g.userData.depthRange={...source.userData.depthRange,full:g.drawRange.count}
  return {g,pivots,palm}
}

const weaponMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.34})
export const phoneProp=10
const boreY=[0,.063,.078,.084,0,0,.073,.082,.084]
const boreZ=[0,-.157,-.649,-.555,0,0,-.335,-.593,-.815]

// Original prop profiles, in the grip's own frame. Keep the muzzle and
// ejection port on the same transform as the shooting hand.
function firearm(id,simple,clip=false,ground=false){
  const b=new Batch(),pistol=id===1,rifle=id===3
  const dark='#1b1e22',steel='#434950',matte='#30343a',silver='#858981'
  const wood='#77503a',stain='#503728',rubber='#242426',brass='#a28257'
  const y=boreY[id],muzzle=boreZ[id]
  function rail(c,y,z1,z2,w,h,n=8){
    if(simple){b.box(c,0,y,(z1+z2)*.5,w,h,z2-z1);return}
    const shade=new T.Color(c)
    const ring=[]
    for(let i=0;i<n;i++){
      const a=2*Math.PI*i/n+Math.PI/n
      ring.push([w*.5*Math.cos(a),y+h*.5*Math.sin(a)])
    }
    for(let i=0;i<n;i++){
      const p=ring[i],q=ring[(i+1)%n]
      b.quad(c,[...p,z1],[...q,z1],[...q,z2],[...p,z2])
      const a=b.pos.length/3
      b.vertex(...q,z1,shade);b.vertex(...p,z1,shade);b.vertex(0,y,z1,shade)
      b.vertex(...p,z2,shade);b.vertex(...q,z2,shade);b.vertex(0,y,z2,shade)
      b.idx.push(a,a+1,a+2,a+3,a+4,a+5)
    }
  }
  function grip(c,w,h,d,x,y,z,lean=0){
    const l=x-w/2,r=x+w/2,u=y+h/2,v=y-h/2
    const a=z-d/2,q=z+d/2
    const A=[l,v,a+lean],B=[r,v,a+lean],C=[r,v,q+lean],D=[l,v,q+lean]
    const E=[l,u,a],F=[r,u,a],G=[r,u,q],H=[l,u,q]
    b.quad(c,B,A,E,F);b.quad(c,C,B,F,G);b.quad(c,D,C,G,H)
    b.quad(c,A,D,H,E);b.quad(c,E,H,G,F);b.quad(c,A,B,C,D)
  }
  if(clip&&id>=6){
    longGun(b,rail,grip,id,y,muzzle,simple,clip,ground)
    return b.geometry()
  }
  if(clip){
    if(pistol){
      grip(steel,.023,.102,.033,0,.001,-.002,.013)
      b.box(dark,0,-.055,.009,.038,.009,.052)
      b.box(brass,0,.053,-.003,.009,.006,.02)
    }else if(rifle){
      grip(dark,.032,.136,.064,0,-.007,.007,-.019)
      for(const s of [-1,1])for(let j=0;j<3;j++)
        grip('#424444',.003,.121,.005,s*.016,-.009,.025-j*.019,-.017)
      b.box('#373a40',0,-.075,-.012,.037,.009,.066)
    }else{
      rail('#b23e30',0,-.034,.024,.021,.021)
      rail(brass,0,.024,.035,.023,.023)
    }
    return b.geometry()
  }
  grip(rubber,.033,.112,.043,0,-.009,-.005,.014)
  if(!simple){
    b.box(dark,0,.001,-.043,.012,.007,.055)
    b.box(matte,0,.023,-.067,.012,.047,.006)
    grip(steel,.006,.022,.005,0,.025,-.04,.006)
    for(const s of [-1,1]){
      grip('#494745',.003,.067,.028,s*.017,-.014,.002,.009)
      b.box('#272829',s*.017,.038,-.012,.006,.008,.018)
    }
    b.box(dark,0,-.064,.009,.035,.006,.047)
  }
  if(id>=6){
    longGun(b,rail,grip,id,y,muzzle,simple,clip,ground)
    return b.geometry()
  }
  if(pistol){
    b.box(matte,0,.041,-.052,.032,.024,.169)
    b.box(steel,0,.067,-.058,.033,.034,.185)
    if(!simple){
      b.box('#585d63',0,.085,-.055,.026,.004,.176)
      b.box(matte,0,.034,-.1,.028,.012,.066)
      rail(silver,y,muzzle,-.143,.024,.024,12)
      rail(dark,y,muzzle-.001,muzzle,.016,.016,12)
      b.box('#171b21',0,.072,-.152,.026,.005,.002)
      b.box('#181b1e',0,.092,-.129,.006,.013,.008)
      b.box('#b1845a',0,.094,-.124,.004,.005,.003)
      for(const s of [-1,1]){
        for(let i=0;i<7;i++)grip('#272b30',.002,.021,.002,s*.017,.067,-.008+i*.005,.004)
        b.box(dark,s*.009,.091,.022,.007,.01,.01)
        b.box('#d0b77a',s*.009,.091,.028,.003,.003,.002)
      }
      b.box(dark,.0166,.076,-.049,.002,.014,.042)
      b.box(silver,.0177,.079,-.054,.002,.008,.031)
    }
    return b.geometry()
  }
  const furniture=rifle?'#43473e':wood
  const metal=rifle?'#333737':steel
  b.box(metal,0,y-.012,-.056,.048,.075,.225)
  rail(steel,y,muzzle,-.142,.029,.029,12)
  b.box(furniture,0,y-.024,.187,.047,.043,.249)
  grip(furniture,.056,.091,.095,0,y-.052,.241,.021)
  grip(rubber,.057,.105,.021,0,y-.053,.292,.019)
  if(rifle){
    if(simple||ground)grip(dark,.032,.126,.064,0,-.02,-.108,-.019)
    rail(furniture,y,-.374,-.171,.073,.079)
  }else{
    rail(dark,.04,-.519,-.162,.032,.032)
    rail(stain,.041,-.363,-.209,.067,.068)
  }
  if(simple)return b.geometry()
  rail(dark,y,muzzle-.001,muzzle,.018,.018,12)
  for(const s of [-1,1]){
    b.box(steel,s*.024,y-.014,-.032,.003,.016,.13)
    b.box('#696963',s*.0235,y+.025,-.054,.002,.003,.206)
    b.box('#3e4144',s*.025,y-.034,-.071,.003,.004,.119)
    for(const z of [-.152,-.082,.031])b.box('#8a8b81',s*.026,y+.003,z,.004,.006,.006)
    b.box(dark,s*.025,y+.008,-.099,.003,.018,.08)
    b.box(matte,s*.027,y+.006,-.086,.004,.011,.036)
  }
  if(rifle){
    rail(dark,y,muzzle,-.493,.041,.041)
    b.box(dark,0,y+.021,-.45,.017,.05,.021)
    b.box(matte,0,y+.038,-.07,.037,.021,.197)
    b.box('#1b1e21',0,y+.057,-.083,.042,.024,.057)
    for(const s of [-1,1]){
      b.box(matte,s*.018,y+.083,-.085,.007,.038,.029)
      b.box('#365556',s*.006,y+.084,-.095,.015,.025,.002)
      for(let j=0;j<6;j++)
        b.box(dark,s*.034,y+.006,-.188-j*.031,.005,.012,.018)
    }
    b.box(steel,0,y+.101,-.085,.037,.006,.029)
    rail(dark,y-.013,.054,.209,.036,.036)
    b.box(furniture,0,y-.083,.202,.04,.019,.119)
    for(let j=0;j<7;j++)b.box(matte,0,y+.04,-.18-j*.031,.027,.014,.012)
  }else{
    for(let i=0;i<9;i++)b.box(wood,0,.017,-.22-i*.016,.049,.015,.008)
    b.box(brass,0,.102,muzzle+.056,.006,.015,.007)
    b.box(matte,0,.107,-.048,.021,.013,.046)
    for(let j=1;j<=4;j++)b.box(matte,0,.093,-.159-j*.094,.009,.012,.007)
    b.box(steel,0,.101,-.38,.009,.007,.494)
    for(const s of [-1,1])b.box(stain,.023*s,.066,.234,.008,.008,.099)
  }
  return b.geometry()
}

function handset(simple=false,framing=0) {
  const b=new Batch()
  if(simple){
    b.box('#273842',0,0,0,.076,.148,.012)
    b.box('#406879',0,0,.006,.071,.138,.002)
    return b.geometry()
  }
  {
    // Millimetre coordinates. The grip on the right hand and this object
    // use the same local reference. The display faces +Z, the lenses -Z.
    const round=(face,wall,x,y,w,h,r,a,z,n=3)=>{
      const points=[]
      for(let j=0;j<4;j++)for(let k=0;k<=n;k++){
        const angle=(j+k/n)*Math.PI/2
        points.push([(x+(j===0||j===3?1:-1)*(w/2-r)+r*Math.cos(angle))*.001,
          (y+(j<2?1:-1)*(h/2-r)+r*Math.sin(angle))*.001])
      }
      const back=z<a,base=new T.Color(face)
      for(let i=0;i<points.length;i++){
        const p=points[i],q=points[(i+1)%points.length]
        const A=[...p,a*.001],B=[...q,a*.001],P=[...p,z*.001],Q=[...q,z*.001]
        if(wall){
          if(back)b.quad(wall,B,A,P,Q)
          else b.quad(wall,A,B,Q,P)
        }
        const k=b.pos.length/3
        b.vertex(...(back?Q:P),base)
        b.vertex(...(back?P:Q),base)
        b.vertex(x*.001,y*.001,z*.001,base)
        b.idx.push(k,k+1,k+2)
      }
    }
    round('#292e32','#6e757a',0,0,76,148,9,-4,4)
    round('#171d21','#303236',0,0,75,147,9,4,5)
    round(framing?'#11181d':'#205561',null,0,0,69,141,7,5,5.3)
    round('#273842','#303438',0,0,75,147,9,-4,-5.7)
    round('#4b5357','#838681',17,52,29,34,8,-5.7,-7.2)
    for(const [x,y] of [[22,61],[22,44],[10,54]]){
      round('#0a1015','#1e282f',x,y,13,13,6.45,-7.2,-9.6,2)
      round('#213549',null,x,y,8,8,3.98,-9.6,-9.8,2)
      round('#9eabb3',null,x-1,y+1,3,3,1.49,-9.8,-10,1)
    }
    round('#ddc995',null,10,64,5,5,2.4,-7.2,-7.5,2)
    b.box('#858887',.038,.017,0,.002,.021,.005)
    b.box('#aaaeae',-.038,.036,0,.002,.03,.004)
    b.box('#88a4a7',0,-.027,-.00585,.022,.005,.0004)
    if(!framing){
      b.box('#d0e7e1',0,.034,.0056,.043,.007,.0005)
      round('#83b76b',null,-16,-48,14,14,6.9,5.3,5.6)
      round('#e7785d',null,16,-48,14,14,6.9,5.3,5.6)
    }else{
      // Symbolic portrait preview and focus marks, batched into the
      // phone. No render texture or second render of the street.
      const rect=(color,x,y,w,h,depth=5.45)=>{
        const x1=(x+w)*.001,y1=(y+h)*.001,z=depth*.001
        x*=.001;y*=.001
        b.quad(color,[x,y,z],[x1,y,z],[x1,y1,z],[x,y1,z])
      }
      rect('#bed6da',-33,13,66,34)
      rect('#8d7d69',-33,-35,66,48)
      rect('#ae7054',-22,13,36,34,5.58)
      for(const x of [-32,18]){
        rect('#d59b48',x,-.4,14,27,5.7)
        rect('#685f30',x+2,-5,9,24,5.82)
      }
      if(framing===2){
        rect('#352b2a',-4,17,9,10,5.71)
        rect('#eab288',-3,17,6,7,5.85)
        rect('#363951',-6,-6,12,22,5.77)
        rect('#f1e7d2',-2,11,4,5,5.91)
        for(const x of [-5,1])rect('#2f3037',x,-28,4,22,5.82)
      }
      for(const sx of [-1,1])for(const sy of [-1,1]){
        const x=sx*16,y=sy*18+5
        rect('#fff4ca',x-1,y-(sy===1?6:1),2,7,6.43)
        rect('#fff4ca',x-(sx===1?6:1),y-1,7,2,6.43)
      }
      rect('#fff8d8',-5,56,10,3,5.72)
      round('#f7f8fb',null,0,-52,20,20,9.97,5.3,5.6)
      round('#566c74',null,0,-52,14,14,6.94,5.6,5.82)
      round('#f7f8fb',null,0,-52,11,11,5.41,5.82,6.01)
    }

  }
  return b.geometry()
}

const TAU=Math.PI*2
const sides=[[1,'R'],[-1,'L']]

// The support foot moves backwards at ground speed. During recovery the heel
// rises and the knee bends. Solve both links from the required ankle position,
// with the actual rest offsets of the knee and the ankle in the Blender model.
function lengths(p){
  const upper=p.thighR.y-p.shinR.y, lower=p.shinR.y-p.footR.y
  const hipOffset=Math.atan2(.025,upper)
  return {
    hipOffset,kneeOffset:hipOffset+Math.atan2(.025,lower),
    thighLength:Math.hypot(upper,.025), shinLength:Math.hypot(lower,.025),
    root:p.torso.y,jaw:p.jaw.y-p.head.y,jawZ:p.jaw.z-p.head.z,brows:p.brows.y-p.head.y,
  }
}
function step(b,leg,side,stride,contact,cycle,speed,fast,extension) {
  const {hipOffset,kneeOffset,thighLength,shinLength}=leg
  const planted=cycle<contact
  const p=planted?cycle/contact:(cycle-contact)/(1-contact)
  const lift=planted?0:Math.sin(p*Math.PI)
  const rock=planted?.12-.49*Math.pow(p,3):-.37+.49*p-.66*Math.sin(Math.PI*p)
  const z=(planted?p-.5:.5*Math.cos(p*Math.PI)+.26*Math.sin(p*TAU))*stride
  const ankle=.107+speed*(lift*(.095+.161*fast)+Math.max(-rock*.145,rock*.072))
  const h=b.torso.position.y-.079-ankle
  const d2=z*z+h*h
  const bend=Math.acos(clamp((d2-thighLength**2-shinLength**2)/(2*thighLength*shinLength),-1,1))
  const upper=Math.atan2(-z,h)+Math.atan2(shinLength*Math.sin(bend),thighLength+shinLength*Math.cos(bend))
  const thigh=b['thigh'+side],shin=b['shin'+side],foot=b['foot'+side]
  thigh.rotation.set(upper-hipOffset-b.torso.rotation.x,0,extension)
  shin.rotation.set(-bend+kneeOffset,0,0)
  foot.rotation.set(rock*speed-thigh.rotation.x-shin.rotation.x-b.torso.rotation.x,0,0)
}

// Map the simulated body from world metres to the actor's rest frame. The
// solver tracks joint centres, so costumes retain their own limb lengths.
const up=new T.Vector3(0,1,0)
const right=new T.Vector3(),spine=new T.Vector3(),back=new T.Vector3()
const direction=new T.Vector3(),reference=new T.Vector3(),pelvis=new T.Vector3()
const basis=new T.Matrix4(),euler=new T.Euler()
const facing=new T.Quaternion(),rootPose=new T.Quaternion(),inverseRoot=new T.Quaternion()
const upper=new T.Quaternion(),lower=new T.Quaternion(),end=new T.Quaternion()
const spare=new T.Quaternion()
const ease=(a,b,u)=>T.MathUtils.smoothstep(u,a,b)

// Plant the near foot in the actor frame. The root is free to lean, yaw or
// transfer weight without dragging the boot through the pavement. With two
// links the knee must lie on the intersection circle of the hip and ankle
// spheres. Projecting the toe direction onto that circle selects its bend.
function plant(b,side,sign,stride,contact,cycle,speed,fast,extension,guard,motion){
  const first=b['thigh'+side]
  const planted=cycle<contact
  const p=planted?cycle/contact:(cycle-contact)/(1-contact)
  const lift=planted?0:Math.sin(p*Math.PI)
  const across=Math.abs(motion.strafe)
  // Backpedalling lands on the ball of the foot before settling the heel.
  const roll=motion.forward<0?1-p:p
  const rotation=speed*Math.min(Math.abs(motion.forward),1-.91*across)*(planted?.103*(1-ease(.0,.21,roll))-.87*ease(.705,1,roll)
    :-.87-.225*Math.sin(Math.PI*roll)+.973*ease(.16,.904,roll))
  const pivot=rotation<0?-.176:.066
  const footRoll=.106*Math.sin(rotation)+pivot*(1-Math.cos(rotation))
  const arc=(1-contact)/contact
  let sweep=planted?p-.5:.5*Math.cos(p*Math.PI)+arc/TAU*Math.sin(p*TAU)
  if(!planted)sweep+=(-.5+(p-1)*arc-sweep)*ease(.76,.966,p)
  const offset=speed*(.022+.086*fast)*(1-across)*motion.forward
  const travel=sweep*stride+offset
  const restZ=sign*.094*across+(sign>0?.179*guard:0)+sign*.012*(1-speed)
  const z=restZ+travel*motion.forward+footRoll
  // The hero's rubber tread ends a millimetre above the authored floor.
  // Leave clearance as the leading lug rolls onto the toe.
  const clearance=.012-.005*Math.max(speed*across,ease(.004,.09,Math.abs(rotation)))
  const y=.106*Math.cos(rotation)+pivot*Math.sin(rotation)-clearance+(sign>0?.042*Math.sin(Math.PI*guard):0)+
    speed*lift*(.102+.167*fast+.038*across)
  // Give the crossing boot room to clear the planted leg during side steps.
  const sideShift=motion.strafe
  const spread=.137*across+.025*across*(1-across)
  const restX=first.position.x+extension*.817+sign*(spread-(.023+.026*fast)*speed)
  const width=.318-.066*ease(.08,.27,lift)
  const x=restX-clamp(travel*sideShift,-width,width)
  if(motion.strike===sign&&!planted){
    // At low FPS an entire short support phase can elapse between poses.
    // Reconstruct the fixed tread position, not the airborne ankle.
    const u=cycle>.6?cycle-1:cycle
    const support=(u/contact-.5)*stride+offset
    motion.treadX=restX-support*sideShift
    motion.treadZ=restZ+support*motion.forward
  }
  let toe=-.223*sideShift-sign*(.059+.06*(1-speed)+.104*guard)
  heelTarget.set(x,y,z)
  if(motion.pivotLift>.001){
    // During a stationary turn, hold one boot against the pavement as
    // the other lifts and steps into the new direction. Skinned shoes
    // use separate ankle targets, without twisting the pelvis.
    const u=(motion.pivotPhase+(sign===motion.firstBoot?0:1))%2
    const a=motion.pivotSpin*(u>=1?u-1.5:u+.5-2*u*u*(3-2*u))
    const c=Math.cos(a),s=Math.sin(a)
    const rise=u>=1?0:Math.sin(Math.PI*u)**2
    heelTarget.set(x*c+z*s,y+.052*motion.pivotLift*rise,z*c-x*s)
    toe+=a
  }
  rest.setFromEuler(euler.set(rotation,toe,.024*sign*lift,'YXZ'))
  solveLimb(b.torso,first,b['shin'+side],b['foot'+side],heelTarget,rest,sign*(.101+.127*guard+(.246+.82*(1-across))*across),0,-1)
}

// The pelvis stays at the seat height through breathing and idle glances.
// Stagger the boots just enough for neighbours to have distinct silhouettes.
function seatedLeg(b,side,sign,motion,fold=1){
  const first=b['thigh'+side],offset=Math.sin(motion.seed*7.4)
  const spread=.052+.032*Math.sin(motion.seed*2.7)
  const z=-motion.leg.thighLength-.022+sign*.076*offset
  heelTarget.set(first.position.x+spread*sign,.096,z*fold)
  rest.setFromEuler(euler.set(0,-sign*(.142+spread),0))
  solveLimb(b.torso,first,b['shin'+side],b['foot'+side],heelTarget,rest,sign*.15,0,-1)
}

function aimBone(q,offset,a,b,parentInverse){
  direction.subVectors(b,a).applyQuaternion(facing).applyQuaternion(parentInverse)
  if(direction.lengthSq()<1e-8)return q.identity()
  return q.setFromUnitVectors(reference.copy(offset).normalize(),direction.normalize())
}

// Let the feet roll out of the way as the knees settle onto the ground.
// The wrists relax too, to avoid driving the fingertips into the pavement.
function adjustContact(hand,q,point,sign,scale){
  const down=direction.copy(up).applyQuaternion(spare.copy(q).invert())
  if(hand){
    const touch=down.y*.143+down.z*.036-point.y/scale
    end.setFromEuler(euler.set(clamp(-touch*8,-.81,.06),-.065*sign,.14*sign))
    return
  }
  const pitch=clamp(Math.atan2(down.z,down.y),-.94,1.51)
  const contact=1-ease(.097,.28,point.y/scale)
  // Toe points towards local -Z. Positive X rotation retracts a low toe.
  end.setFromEuler(euler.set(pitch*contact,-.12*sign,.053*sign))
}

const hip=new T.Vector3(),heel=new T.Vector3(),axis=new T.Vector3(),pole=new T.Vector3()
const heelTarget=new T.Vector3(),jointTarget=new T.Vector3(),frame=new T.Quaternion(),rest=new T.Quaternion()

// Bend the knee towards a moving pole as the foot draws under the body.
// Solving the two links in model space keeps the leg above the street while
// the pelvis turns through 90 degrees from a face-down or face-up landing.
function getUp(group,thigh,knee,foot,hinge,tip,sign,u,dt){
  const {rig,bones:b,leg}=group.userData
  const plant=ease(sign>0?.02:.11,.62,u),stand=ease(.63,.98,u)
  const amount=1-ease(.86,1,u)
  const entry=ease(.0,.118,u)
  const a=leg.thighLength,d=leg.shinLength
  hip.copy(thigh.position).applyQuaternion(b.torso.quaternion).add(b.torso.position)
  heel.subVectors(tip,group.position).applyQuaternion(facing).divide(rig.scale)
  heel.lerp(direction.set(thigh.position.x*(1.46-.31*stand),.11,
    (sign>0?-.134:.124)*(1-stand)),plant)
  heel.y=Math.max(.107,heel.y)+.058*Math.sin(plant*Math.PI)
  heel.x+=sign*.135*Math.sin(plant*Math.PI)
  axis.subVectors(heel,hip)
  const len=clamp(axis.length(),.164,a+d-.00001)
  if(axis.lengthSq()<1e-8)axis.set(0,-1,0)
  axis.normalize()
  heel.copy(hip).addScaledVector(axis,len)
  pole.subVectors(hinge,group.position).applyQuaternion(facing).divide(rig.scale).sub(hip)
  pole.lerp(direction.set(sign*(.084+.31*Math.sin(plant*Math.PI)),.228*(1-plant),-.414*plant),ease(0,.35,u))
  pole.addScaledVector(axis,-pole.dot(axis))
  if(pole.lengthSq()<1e-6)pole.set(0,0,-1)
  pole.normalize()
  const state=group.userData
  const key='bendPlane'+(sign>0?'R':'L')
  const last=state[key]??=new T.Vector3()
  if(u===0||last.lengthSq()===0){
    last.copy(pole)
  }else{
    // Parallel transport across the moving hip-to-shoe axis. A projected
    // target by itself can flip the knee when the leg passes under the hip.
    last.addScaledVector(axis,-last.dot(axis)).normalize()
    const turn=Math.atan2(direction.crossVectors(last,pole).dot(axis),last.dot(pole))
    const limit=dt*(11+24*stand)
    pole.copy(last.applyAxisAngle(axis,clamp(turn,-limit,limit)))
  }
  const run=(a*a+len*len-d*d)/(2*len)
  jointTarget.copy(hip).addScaledVector(axis,run).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-run*run)))
  frame.copy(b.torso.quaternion).invert()
  upper.slerp(correction.setFromUnitVectors(reference.copy(knee.position).normalize(),
    direction.subVectors(jointTarget,hip).normalize().applyQuaternion(frame)),entry)
  frame.premultiply(spare.copy(upper).invert())
  lower.slerp(correction.setFromUnitVectors(reference.copy(foot.position).normalize(),
    direction.subVectors(heel,jointTarget).normalize().applyQuaternion(frame)),entry)
  frame.premultiply(spare.copy(lower).invert())
  rest.setFromEuler(euler.set(0,-.08*sign,.011*sign))
  // Keep the sole level once the shoe has touched down.
  end.slerp(frame.multiply(rest),ease(.015,.39,u))
  thigh.quaternion.slerp(upper,amount)
  knee.quaternion.slerp(lower,amount)
  foot.quaternion.slerp(end,amount)
}

const chainPoint=new T.Vector3(),chainQ=new T.Quaternion(),offset=new T.Vector3(),correction=new T.Quaternion()
const fingertips=new T.Vector3(0,-.139,-.035)
function raiseLink(bone,restPosition,minHeight,dt){
  offset.copy(restPosition).applyQuaternion(bone.quaternion)
  direction.copy(offset).applyQuaternion(chainQ)
  const remembered=bone.userData.floor??=new T.Vector3()
  if(chainPoint.y+direction.y<minHeight){
    const len=restPosition.length()
    const y=clamp(minHeight-chainPoint.y,-len+.0001,len-.0001)
    const horizontal=Math.sqrt(len*len-y*y)
    direction.y=0
    if(direction.lengthSq()<1e-8)direction.z=-1
    direction.normalize()
    if(remembered.lengthSq()>.5){
      remembered.applyQuaternion(facing)
      const turn=Math.atan2(remembered.z*direction.x-remembered.x*direction.z,remembered.dot(direction))
      direction.copy(remembered.applyAxisAngle(up,clamp(turn,-dt*13,dt*13)))
    }
    direction.setLength(horizontal)
    direction.y=y
    const base=reference.copy(direction).applyQuaternion(spare.copy(chainQ).invert())
    correction.setFromUnitVectors(offset.normalize(),base.normalize())
    bone.quaternion.premultiply(correction)
  }
  remembered.set(direction.x,0,direction.z).normalize().applyQuaternion(spare.copy(facing).invert())
  bone.userData.previous?.copy(bone.quaternion)
  chainPoint.add(direction)
  chainQ.multiply(bone.quaternion)
}

function protectLimbs(torso,first,middle,last,arm,blend,dt){
  chainQ.copy(torso.quaternion)
  chainPoint.copy(first.position).applyQuaternion(chainQ).add(torso.position)
  raiseLink(first,middle.position,arm?.067:.084,dt)
  raiseLink(middle,last.position,arm?.057:.105,dt)
  if(arm){
    raiseLink(last,fingertips,.016,dt)
    return
  }
  if(chainPoint.y>.22)return
  const down=direction.copy(up).applyQuaternion(spare.copy(chainQ).invert())
  const pitch=clamp(Math.atan2(down.z,down.y),-.94,1.59)
  const contact=1-ease(.105,.22,chainPoint.y)
  end.setFromEuler(euler.set(pitch,-.05*Math.sign(first.position.x),0))
  last.quaternion.slerp(end,contact*blend)
}

function supportHand(torso,first,middle,last,sign,u,prone){
  const amount=ease(.01,.22,u)*(1-ease(.33,.56,u))
  if(amount<=0)return
  // Depending on which side took the fall, press into the ground from
  // beside the chest or from behind the hip before drawing the feet in.
  hip.copy(first.position).applyQuaternion(torso.quaternion).add(torso.position)
  heel.set(sign*(prone?.343:.283),.069,prone?-.486:.149)
  const a=middle.position.length(),d=last.position.length()
  axis.subVectors(heel,hip)
  const len=clamp(axis.length(),.169,a+d-.002)
  axis.normalize()
  heel.copy(hip).addScaledVector(axis,len)
  pole.set(.52*sign,.41,.81)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const run=(a*a+len*len-d*d)/(2*len)
  jointTarget.copy(hip).addScaledVector(axis,run).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-run*run)))
  frame.copy(torso.quaternion).invert()
  spare.setFromUnitVectors(reference.copy(middle.position).normalize(),
    direction.subVectors(jointTarget,hip).normalize().applyQuaternion(frame))
  frame.premultiply(correction.copy(spare).invert())
  upper.slerp(spare,amount)
  spare.setFromUnitVectors(reference.copy(last.position).normalize(),
    direction.subVectors(heel,jointTarget).normalize().applyQuaternion(frame))
  frame.premultiply(correction.copy(spare).invert())
  lower.slerp(spare,amount)
  correction.setFromEuler(euler.set(1.11,sign*.15,sign*.67,'YXZ'))
  end.slerp(frame.multiply(correction),amount)
}

function softenShoulder(bone,dt,u){
  const q=bone.quaternion
  const last=bone.userData.previous??=q.clone()
  if(u!==0){
    // Crossing from the last physics sample to a bracing pose can put the
    // elbow either side of the body's back. Bound the visible angular step.
    q.copy(last.rotateTowards(q,dt*(u<0?29:9.5+14*ease(.43,.86,u))))
  }else last.copy(q)
}

function followBody(group,r,dt){
  const {rig,bones:b}=group.userData,p=r.points
  const u=r.recovering?(r.u??1-r.weight):0
  const blend=r.recovering?1-ease(.58,1,u):r.weight
  if(blend<=0)return
  const brace=ease(.03,.61,u)
  if(!r.recovering){
    group.userData.bendPlaneL?.set(0,0,0)
    group.userData.bendPlaneR?.set(0,0,0)
  }
  facing.copy(group.quaternion).invert()
  spine.subVectors(p.neck,p.pelvis).normalize()
  right.subVectors(p.shoulderR,p.shoulderL).add(direction.subVectors(p.hipR,p.hipL))
  back.crossVectors(right,spine)
  if(back.lengthSq()<1e-8)return
  back.normalize()
  right.crossVectors(spine,back).normalize()
  rootPose.setFromRotationMatrix(basis.makeBasis(right,spine,back)).premultiply(facing)
  inverseRoot.copy(rootPose).invert()
  const scale=rig.scale.y
  pelvis.subVectors(p.pelvis,group.position).applyQuaternion(facing).divide(rig.scale)
  // The mesh's torso pivot is above the true pelvis. Preserve the pivot
  // offset even when the actor is on their side, facing a sloping vehicle.
  pelvis.add(direction.set(0,.079,0).applyQuaternion(rootPose))
  const crouch=.514
  if(brace){
    spare.setFromEuler(euler.set(-.81,.061,.095))
    rootPose.slerp(spare,brace)
    pelvis.lerp(direction.set(.035,crouch+.054,.025),brace)
  }
  b.torso.position.lerp(pelvis,blend)
  b.torso.quaternion.slerp(rootPose,blend)

  upper.setFromUnitVectors(reference.set(0,.117,-.009).normalize(),
    direction.subVectors(p.head,p.neck).applyQuaternion(facing).applyQuaternion(inverseRoot).normalize())
  if(brace)upper.slerp(spare.setFromEuler(euler.set(.41,-.09,.08)),brace)
  b.head.quaternion.slerp(upper,blend)

  for(const [sign,side] of sides){
    for(let k=0;k<2;k++){
      const arm=k===1
      const first=b[(arm?'arm':'thigh')+side]
      const middle=b[(arm?'fore':'shin')+side]
      const last=b[(arm?'hand':'foot')+side]
      const source=p[(arm?'shoulder':'hip')+side]
      const hinge=p[(arm?'elbow':'knee')+side]
      const tip=p[(arm?'hand':'foot')+side]
      aimBone(upper,middle.position,source,hinge,inverseRoot)
      spare.copy(upper).invert().multiply(inverseRoot)
      aimBone(lower,last.position,hinge,tip,spare)
      spare.copy(rootPose).multiply(upper).multiply(lower)
      adjustContact(arm,spare,tip,sign,scale)

      if(r.recovering&&!arm){
        getUp(group,first,middle,last,hinge,tip,sign,u,dt)
        protectLimbs(b.torso,first,middle,last,arm,blend,dt)
        continue
      }
      if(brace){
        upper.slerp(spare.setFromEuler(euler.set(sign>0?.36:.73,.06*sign,sign*.33)),brace)
        lower.slerp(spare.setFromEuler(euler.set(sign>0?.86:.34,sign*.18,0)),brace)
        end.slerp(spare.setFromEuler(euler.set(-.31,-.23,-sign*.29)),brace)
        supportHand(b.torso,first,middle,last,sign,u,back.y>0)
      }
      first.quaternion.slerp(upper,blend)
      middle.quaternion.slerp(lower,blend)
      last.quaternion.slerp(end,blend)
      if(arm){
        const phase=r.recovering?u:r.elapsed>.10?-1:0
        softenShoulder(first,dt,phase)
        softenShoulder(middle,dt,phase)
        softenShoulder(last,dt,phase)
      }
      protectLimbs(b.torso,first,middle,last,arm,blend,dt)

    }
  }
}

const strikeLength={jab:.29,cross:.34,hook:.41,kick:.51}
const handTarget=new T.Vector3(),handRotation=new T.Quaternion(),propOrientation=new T.Quaternion()
const gunPosition=new T.Vector3(),aiming=new T.Quaternion(),target=new T.Vector3()
const rightGrip=new T.Vector3(-.024,-.081,0),leftGrip=new T.Vector3(.024,-.081,0)
const quarterTurn=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI*.5)

// Shared two-link solver. The pole picks a side for the knee or elbow.
// The hand or foot can then hold its own orientation through the turn.
export function solveLimb(torso,first,middle,last,pivot,orientation,bendX,bendY,bendZ){
  const leg=first.name.startsWith('thigh')
  hip.copy(first.position).applyQuaternion(torso.quaternion).add(torso.position)
  const a=middle.position.length(),d=last.position.length()
  axis.subVectors(pivot,hip)
  const len=clamp(axis.length(),leg?.165:.143,a+d-(leg?.00007:.0005))
  if(axis.lengthSq()<1e-8)axis.set(0,0,-1)
  axis.normalize()
  heel.copy(hip).addScaledVector(axis,len)
  pole.set(bendX,bendY,bendZ)
  pole.addScaledVector(axis,-pole.dot(axis))
  if(pole.lengthSq()<1e-8)pole.set(1,0,0)
  pole.normalize()
  const run=(a*a+len*len-d*d)/(2*len)
  jointTarget.copy(hip).addScaledVector(axis,run).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-run*run)))
  frame.copy(torso.quaternion).invert()
  first.quaternion.setFromUnitVectors(reference.copy(middle.position).normalize(),
    direction.subVectors(jointTarget,hip).normalize().applyQuaternion(frame))
  frame.premultiply(spare.copy(first.quaternion).invert())
  middle.quaternion.setFromUnitVectors(reference.copy(last.position).normalize(),
    direction.subVectors(heel,jointTarget).normalize().applyQuaternion(frame))
  frame.premultiply(spare.copy(middle.quaternion).invert())
  last.quaternion.copy(frame).multiply(orientation)
}

function reach(b,side,pivot,orientation,bendX,bendY,bendZ){
  solveLimb(b.torso,b['arm'+side],b['fore'+side],b['hand'+side],
    pivot,orientation,bendX,bendY,bendZ)
}

// Position the palm, then solve back to the shoulder. Reconstruct the
// actual grip once the target has been limited by the actor's arm span.
function gripRight(b){
  handRotation.copy(aiming).multiply(quarterTurn)
  handTarget.copy(rightGrip).applyQuaternion(handRotation).negate().add(gunPosition)
  reach(b,'R',handTarget,handRotation,.62,-.75,.28)
  gunPosition.copy(heel).add(target.copy(rightGrip).applyQuaternion(handRotation))
}

function armedSwing(b,n,id,p,wind,impact,recover,hit){
  const bat=id===5,guard=n.blocking?1:0
  const height=b.torso.position.y+b.armR.position.y
  const up=n.eyes?1:0
  // The target frame is 43% of either attack. The bat continues around
  // to the left, while the shorter blade drives straight out and back.
  const across=bat?ease(.43,.62,p)*(1-ease(.62,.95,p)):recover*.21
  const x=.308-.126*up+.093*wind-.16*across-.153*guard
  const y=-.26+.208*up+.19*guard+.26*wind-.106*across
  const z=-.348-.126*up+.207*wind+.042*guard
  gunPosition.set(x*(1-impact)-.087*across,height+y*(1-impact)-.046*impact-.064*hit,
    z*(1-impact)-(.846-.246*across)*impact)
  const rest=bat?-.24:-.3
  const pitch=rest*(1-impact)-1.57*impact+.85*wind-.69*across+.29*guard
  const yaw=(bat?.38:.63)*(1-impact)-(bat?1.54:1.07)*wind+(bat?.94:.44)*across
  aiming.setFromEuler(euler.set(pitch,yaw,(guard*.88-(bat?.44:.68))*(1-impact),'YXZ'))
  gripRight(b)
}

function throwPose(b,n,toss,hit){
  const height=b.torso.position.y+b.armR.position.y
  const up=n.eyes||n.focus?1:0
  const release=ease(0,.27,toss)*(1-ease(.34,.96,toss))
  const arc=Math.sin(toss*Math.PI)
  const after=ease(.31,.59,toss)*(1-ease(.61,1,toss))
  const draw=n.reloading?Math.sin((n.loadProgress||0)*Math.PI):0
  gunPosition.set(.294-.079*up-.146*arc,
    height-.249+.272*up+.305*release-.229*after-.083*hit-.263*draw,
    -.316-.143*up-.312*release+.128*draw)
  aiming.setFromEuler(euler.set(-.17-.82*arc,.76,-.28-.41*arc,'YXZ'))
  gripRight(b)
}

function armsReady(b,n,id,focus,recoil,hit,clip,free=0){
  const pistol=id===1,shotgun=id===2
  const p=n.reloading?clamp(n.loadProgress||0,0,1):0
  const reload=ease(0,.18,p)*(1-ease(.78,1,p))
  const pull=ease(.24,.43,p)*(1-ease(.45,.7,p))
  const rack=ease(.68,.78,p)*(1-ease(.8,.92,p))
  const height=b.torso.position.y+b.armR.position.y
  const pitch=clamp(n.aimPitch||0,-.96,.79)
  const up=(1-reload)*focus
  const angle=(-pitch*up-(pistol?.76:.45)*(1-up)+reload*.95+
    recoil*(pistol?.195:shotgun?.172:id===6?.119:id===8?.143:.106)-.21*hit)
  const skew=(pistol?-.21:.43)*(1-up)*(1-free)-reload*(pistol?.34:.58)-free*.98
  aiming.setFromEuler(euler.set(angle,skew,(pistol?.34:.23)*reload-.04*hit,'YXZ'))
  // Rotate around the shoulder rather than the muzzle. This keeps the raised
  // arm near eye level and leaves room between a long stock and the cheek.
  const length=pistol?.44+.181*up:.334+.037*up+(n.eyes?.089:0)+(id===6?.056:0)
  gunPosition.set(.123-.058*up,height+(pistol?.033:.046)+.031*up-.145*reload-.06*hit,-.054)
  gunPosition.z+=.122*free
  if(n.eyes){
    gunPosition.x+=.105*(1-up)
    gunPosition.y-=(pistol?-.036:id===8?.103:id===3?.073:shotgun?.014:.042)*up
  }
  gunPosition.add(target.set(0,0,-length+(pistol?.21:.07)*reload+.075*recoil+.029*rack)
    .applyQuaternion(aiming))
  gripRight(b)
  const slide=shotgun?.081*recoil:0
  target.set(pistol?-.033:-.015,pistol?-.038:shotgun?.031:.053,pistol?-.018:id===6?-.211:-.265+slide)
  const cycle=.5+.5*Math.cos(p*31.416)
  const dip=shotgun?.066*cycle:.178*pull
  const depth=pistol?-.012-.014*pull:shotgun?-.094-.053*cycle:-.116+.02*pull
  if(clip){
    clip.visible=!shotgun||reload>.98&&cycle>.14
    clip.position.set(-.018*pull,(pistol?-.011:shotgun?.005:-.013)-dip,pistol?.014*pull:depth)
    clip.rotation.x=shotgun?-.22:pistol?.039:.053*pull
  }
  if(n.reloading){
    target.lerp(direction.set(-.027,-.058-dip,depth),reload)
    target.lerp(direction.set(-.028,pistol?.065:.075,pistol?-.022:-.207),rack)
  }
  target.applyQuaternion(aiming).add(gunPosition)
  propOrientation.setFromEuler(euler.set(Math.PI*.5-.71*reload,0,
    (pistol?.46:1.55)*(1-.77*reload),'ZXY'))
  handRotation.copy(aiming).multiply(propOrientation)
  handTarget.copy(leftGrip).applyQuaternion(handRotation).negate().add(target)
  reach(b,'L',handTarget,handRotation,-.48,-.81,.23)
}

function caseHand(b,rig,f,t,amount){
  upper.copy(b.armL.quaternion)
  lower.copy(b.foreL.quaternion)
  end.copy(b.handL.quaternion)
  const wind=f.open?0:1-ease(f.hit-.143,f.hit,t)
  const draw=ease(f.hit+.049,f.until,t)
  handRotation.setFromEuler(euler.set((f.open?.82:1.04)+wind*1.12,-.14,.91,'YXZ'))
  handTarget.set(-.023-.15*wind-.19*draw,
    (f.height-.014)/rig.scale.y+.021+.42*wind+.206*draw,
    -f.distance/rig.scale.z+.293*wind+.32*draw)
    .sub(target.copy(leftGrip).applyQuaternion(handRotation))
  reach(b,'L',handTarget,handRotation,-.62,-.69,.13)
  b.armL.quaternion.slerp(upper,1-amount)
  b.foreL.quaternion.slerp(lower,1-amount)
  b.handL.quaternion.slerp(end,1-amount)
}

function sparring(b,strike,p,impact,block,hit,ready){
  const kick=strike==='kick',hook=strike==='hook',right=strike==='cross'
  const chamber=ease(.02,.24,p)*(1-ease(.61,.96,p))
  for(const [sign,side] of sides){
    const punching=!kick&&(right?sign>0:sign<0)
    const attack=punching?impact:0
    const shield=block*(1-attack)
    const arc=hook&&punching?Math.sin(p*Math.PI)*chamber:0
    const wide=arc*(.191-.143*ease(.24,.42,p))
    const winding=punching?ease(.015,.133,p)*(1-ease(.133,.286,p)):0
    const z=-(.214+.073*shield+attack*(hook?.244:.427)-.083*winding)
    const y=.472+.087*shield+.044*attack-.062*hit-.018*arc+.034*chamber-.055*winding
    const x=sign*(.134-.038*shield+wide-.064*attack)
    handTarget.set(x,y,z).applyQuaternion(b.torso.quaternion).add(b.torso.position)
    // The punching fist follows the turn of the shoulder through a hook
    // and stays close to the centre line for a straight jab or cross.
    if(attack){
      const cross=hook?.092*ease(.29,.57,p):0
      handTarget.x+=(-sign*cross+b.torso.position.x-handTarget.x)*attack*.71
    }
    const lift=2.57+.32*shield-.963*attack-.24*hit
    handRotation.setFromEuler(euler.set(lift,.73*sign*(1-attack)-arc*.83,sign*(.12+.67*attack),'YXZ'))
    if(ready<1){
      upper.copy(b['arm'+side].quaternion)
      lower.copy(b['fore'+side].quaternion)
      end.copy(b['hand'+side].quaternion)
    }
    reach(b,side,handTarget,handRotation,sign*(.29+arc*.8),-.94+arc*.77,.15)
    if(ready<1){
      b['arm'+side].quaternion.slerp(upper,1-ready)
      b['fore'+side].quaternion.slerp(lower,1-ready)
      b['hand'+side].quaternion.slerp(end,1-ready)
    }
  }
  if(kick&&chamber>0){
    const extend=ease(.23,.43,p)*(1-ease(.47,.67,p))
    b.thighR.rotation.x+=chamber*(1.34+.44*extend-b.thighR.rotation.x-b.torso.rotation.x)
    b.thighR.rotation.z+=chamber*.116
    b.shinR.rotation.x=b.shinR.rotation.x*(1-chamber)-chamber*(1.66-1.42*extend)
    b.footR.rotation.x=chamber*(.15-.62*extend)
    // The left foot remains planted as the pelvis turns above it.
  }
}


// A loose prop has its magazine in place and is centred for map icons
// and pickup meshes. Rotate about Z to lay it on either side.
const drops=[]
export function dropGeometry(id){
  if(!Number.isInteger(id)||id<1||id>9)return null
  return drops[id]??=(boreZ[id]?firearm(id,false,false,true):handheld(id).rotateX(-Math.PI*.5)).center()
}

// All actors can share these immutable buffers, including wardrobe previews.
const props=[null],distantWeapons=[null],clips=[null]
function prepareProps(){
  if(props[phoneProp])return
  for(let id=1;id<=9;id++){
    props[id]=boreZ[id]?firearm(id):handheld(id)
    distantWeapons[id]=boreZ[id]?firearm(id,true):handheld(id,true)
    clips[id]=boreZ[id]?firearm(id,false,true):null
  }
  props[11]=handheld(11);distantWeapons[11]=handheld(11,true)
  props[phoneProp]=handset()
  distantWeapons[phoneProp]=handset(true)
}

export class Cast {
  cache=new Map()
  constructor(source,depthLOD=false){
    prepareProps()
    this.props=props
    this.distantWeapons=distantWeapons
    this.distantPhone=distantWeapons[phoneProp]
    this.clips=clips
    this.depthLOD=depthLOD
    this.library=source
    this.steering=source.skins['hero.0'].wheelL!=null
    this.transit=!!source.skins['pilot.0']
  }

  model(skin,variant,lod,grip=false,seated=false,style=0){
    const folded=seated&&(skin==='coat'||skin==='town'||skin==='bride')
    const key=skin+':'+variant+':'+lod+(grip?':'+grip:'')+(folded?':folded':'')
    // A wardrobe preview may show hundreds of combinations. Each pose
    // keeps just its last look. The shared cast library stays untouched.
    const current=this.cache.get(key)
    if(!current||current.style!==style){
      if(current&&!current.palm)current.g.dispose()
      current?.palm?.dispose()
      if(grip==='pinch'){
        const base=this.model(skin,variant,lod,false,seated,style)
        const prepared=handModel(this.library,skin,variant,lod,base)
        prepared.style=style
        this.cache.set(key,prepared)
        return prepared
      }
      const prepared=prepare(this.library,skin,variant,lod,grip,folded,style)
      prepared.style=style
      if(this.depthLOD&&lod===0)skinShadow(prepared.g,this.model(skin,variant,2,false,seated,style).g)
      this.cache.set(key,prepared)
    }
    return this.cache.get(key)
  }

  create(n){
    if((n.role==='Даня'||n.role==='Макс')) this.player=n
    const stage=n.stageRole==='m'?'groom':n.stageRole==='f'?'guide':null
    const maxVariants=n.clerkName&&n.apron?26:this.transit&&!n.clerkName&&!n.transportDriver?32:24
    let variant=n.role||n.appearance||n.police?-1:Math.max(0,Math.floor(n.variant||0))%maxVariants
    if(n.castVariant!=null)variant=n.castVariant
    const pilot=this.transit&&n.transportDriver&&variant>=0
    if(pilot)variant-=variant%8-variant%2
    if(n.clerkName&&variant>=0)variant-=variant%8-variant%2
    if(n.clerkName&&n.apron&&variant>=0)variant+=40
    if(n.crewVest&&variant>=0)variant=96+variant%8
    else if(n.attendant)variant+=80
    if(stage)variant=32+Math.max(0,Math.floor(n.variant||0))%3
    const uniform=n.unit==='dps'?'dps':n.unit==='special'?'special':'officer'
    const skin=stage||roles[n.appearance||n.role]||(n.police?uniform:pilot?(variant%2?'pilotF':'pilot'):
      (n.clerkName||n.attendant||n.crewVest)?(variant%2?'guide':'groom'):riderStyles[variant-24]||streetStyles[variant%8]||'civilian')
    const lod=n.seatLOD??(n.role?0:2)
    const seated=n.seated>0
    const grip=this.steering?(n.motorist?'wheel':n.handrail?'rail':false):false
    const style=skin==='hero'?styleId(n.barber):0
    const {g,pivots}=this.model(skin,variant,lod,grip,seated,style)
    const rig=new T.SkinnedMesh(g,lod?mediumMaterial:detailMaterial),bones={}
    rig.frustumCulled=false
    rig.castShadow=true
    if(this.depthLOD)shadowPass(rig)
    for(const name of joints) {
      const bone=bones[name]=new T.Bone()
      bone.name=name
      bone.position.copy(pivots[name])
      const p=parents[name]
      if(p)bone.position.sub(pivots[p])
      ;(bones[p]||rig).add(bone)
    }
    rig.bind(new T.Skeleton(joints.map(i=>bones[i])))
    const shape=variant>=80?Math.floor((variant-80)/8):variant>=40?Math.floor((variant-40)/8):variant<0?0:variant>=24?(alternateHeads[variant]?1:0):Math.floor(variant/8)
    const scale=(heightScale[skin]||1)*[1,.972,1.022,.991][shape]
    const width=(widthScale[skin]||1)*[1,1.061,.955,1.012][shape]
    rig.scale.set(scale*width,scale,scale*Math.sqrt(width))
    const group=new T.Group()
    group.add(rig)
    const seed=n.poseSeed??Math.random()*5
    group.userData={bones,rig,phase:n.role?0:seed%1,seed,lod,skin,variant,seated,grip,style,leg:lengths(pivots),
      fallen:n.hp<=0||n.gesture==='down'?1:0,speed:Math.abs(n.speed||0)}
    if(skin==='hero')dress(group.userData,n.outfit)
    return group
  }

  pose(group,n,t,dt,weapon=0,magnification=1) {
    const data=group.userData,{bones:b,rig,seed}=data
    if((n.role==='Даня'||n.role==='Макс')) this.player=n
    const range=this.player?((this.player.x-n.x)**2+(this.player.z-n.z)**2)/(magnification*magnification):0
    const lod=n.seatLOD??(n.role&&range<144?0:range<(data.lod===0?36:25)?0:range<(data.lod===2?225:289)?1:2)
    const fallen=!n.ragdoll&&(n.hp<=0||n.gesture==='down')
    const armory=fallen||n.ragdoll||n.climb||n.tillReach?0:weapon||n.weapon||(n.gesture==='call'||n.reading?phoneProp:0)
    const phone=armory===phoneProp,gun=!!boreZ[armory]
    const handWeapon=armory===4||armory===5,throwable=armory===9
    const active=!fallen&&!n.ragdoll
    const fold=n.bench?ease(0,1,n.bench.amount):1
    const seat=active&&n.seated>0?clamp((n.seated-.014)/rig.scale.y,.17,.75):0
    const hit=active?clamp((n.hitReaction||0)/.23,0,1):0
    const duck=active?clamp(n.crouch||0,0,1):0
    const treat=active&&n.responder?n.treating||0:0
    const evade=active?Math.sin(Math.PI*clamp(n.dodge||0,0,1)):0
    const slip=evade*(n.dodgeSide||1)
    const striking=active&&(!armory||handWeapon)&&n.punch>0
    const strike=striking?n.strike||'cross':''
    const duration=handWeapon?n.swingDuration||n.swing?.duration||(armory===5?.6:.34):strikeLength[strike]||.34
    const punch=striking?clamp(1-n.punch/duration,0,1):0
    const impact=ease(.12,.43,punch)*(1-ease(.46,.86,punch))
    const wind=ease(.01,.136,punch)*(1-ease(.14,.31,punch))
    const counter=ease(.53,.71,punch)*(1-ease(.71,.985,punch))
    const jump=active&&!seat&&n.y>0&&Number.isFinite(n.vy)?ease(0,.445,n.y):0
    if(!jump&&data.air>0&&active&&!n.climb)data.landing=.233
    data.air=jump
    data.landing=Math.max(0,(data.landing||0)-dt)
    const land=Math.sin((data.landing/.233)*Math.PI)
    const fighting=active&&(!armory||handWeapon)&&(n.blocking||striking||evade>.001)
    data.ready=fighting?Math.max(n.blocking?1:striking?ease(0,.211,punch):evade,
      Math.min(1,(data.ready||0)+dt*7)):active&&(!armory||handWeapon)?Math.max(0,(data.ready||0)-dt*5.7):0
    const melee=fighting||data.ready>.001
    const working=n.task?.inside&&active&&!armory&&!melee&&!jump&&!hit&&!n.handsUp&&!duck
    const pinch=working&&lod<2&&this.steering&&n.task.weight>.554&&handled.has(n.task.kind)
    const carrying=n.shopping&&!n.ride?.progress&&!n.seated&&!n.bench&&!n.scooter
    const offer=(n.police&&n.papers||carrying)&&this.steering&&active
    const pumping=n.handle&&n.pumpReach&&active&&!armory&&!melee&&!hit&&!n.handsUp?ease(0,1,n.pumpReach):0
    const grip=(n.pullUp||pumping>.33)&&active&&this.steering?'wheel':phone?(offer?'papers':'phone'):gun||handWeapon||throwable?'gun':melee||n.scooter&&active?'fist':offer?'rail':
      n.motorist&&active?(this.steering?(n.waveThrough>.235?'wave':'wheel'):'fist'):(n.handrail||n.umbrella)&&this.steering&&active?'rail':pinch?'pinch':false
    const style=data.skin==='hero'?styleId(n.barber):0
    if(data.style!==style||data.lod!==lod||grip!==(data.grip||false)||data.seated!==!!seat){
      data.seated=!!seat
      data.grip=grip
      if(data.style!==style){
        data.garments?.forEach(piece=>piece.dispose())
        data.garments?.clear()
        data.pattern=data.costume=null
        data.style=style
      }
      const mesh=this.model(data.skin,data.variant,lod,grip,!!seat,style)
      rig.geometry=mesh.g
      if(mesh.palm){
        if(!data.palm){
          data.palm=new T.Mesh(mesh.palm,mediumMaterial)
          data.palm.userData.shared=true
          b.handR.add(data.palm)
        }
        data.palm.geometry=mesh.palm
      }
      if(data.palm)data.palm.visible=!!mesh.palm
      rig.material=lod?mediumMaterial:detailMaterial
      data.lod=lod
    }
    if(data.skin==='hero')dress(data,n.outfit)
    const talk=active&&(n.speaking||n.gesture==='chat'||working&&n.task.talking)
    const desired=fallen?0:Math.min(6.6,Math.abs(n.speed||0))
    data.speed=seat?0:data.speed+(desired-data.speed)*(1-Math.exp(-dt*22))
    const v=Math.min(6.6,data.speed),speed=Math.min(1,v/1.1)
    const jog=n.jog&&n.gesture==='walk'?.846*ease(1.48,2.95,v):0
    const fast=Math.max(ease(1.86,5.25,v),jog)
    const walk=1-fast
    const senior=data.skin==='town'||data.skin==='civilian'||data.skin==='retired'||data.skin==='knitter'
    const bag=data.skin==='coat'||data.skin==='guide'&&!n.attendant&&!n.clerkName&&!n.stageRole||data.skin==='town'||data.skin==='editor'
    const cadence=((n.role==='Даня'||n.role==='Макс')?1:1+.055*Math.sin(seed*3.1))*(senior?1.061:1)
    const close=lod===0&&active&&data.fallen<.01
    // Fade between the full solver and the inexpensive distant leg swing.
    // Avoid a one-frame jump of the ankle as a running actor approaches.
    const previous=data.plantWeight??Number(close)
    const blend=data.plantWeight=!active||seat?0:clamp(previous+(close?1:-1)*dt*6,0,1)
    const precise=blend>0
    // Resolve the actual motion, including aiming sideways and backpedalling.
    const dx=n.x-(data.lastX??n.x),dz=n.z-(data.lastZ??n.z)
    const distance=precise?Math.hypot(dx,dz):0
    data.lastX=n.x;data.lastZ=n.z
    let lateral=0,longitudinal=1
    if(precise&&v>.25&&dt>0&&distance>.0001&&distance<dt*10){
      const sin=Math.sin(n.yaw),cos=Math.cos(n.yaw)
      lateral=(dx*cos+dz*sin)/distance
      longitudinal=(dx*sin-dz*cos)/distance
      if(n.speed<0){lateral=-lateral;longitudinal=-longitudinal}
    }
    const change=1-Math.exp(-dt*23)
    data.strafe=(data.strafe??lateral)+(lateral-(data.strafe??lateral))*change
    data.forward=(data.forward??longitudinal)+(longitudinal-(data.forward??longitudinal))*change
    // Set the contact duration from actual metres per second, costume scale
    // and leg span. A fast jog has a shorter contact than a walking stride.
    const metres=v/rig.scale.z
    const across=blend*Math.abs(data.strafe)
    // Past an easy jog, cover the extra metres with a longer flight
    // instead of spinning the feet ever faster. Lateral steps have
    // slightly higher cadence and a wider stance to clear the knees.
    const tempo=.66+.236*Math.min(v,3.1)+.094*Math.max(0,v-3.1)
    const rate=clamp((tempo+across*(.108+.05*Math.min(v,2)))*cadence,.65,1.76)
    const span=Math.min(.438/Math.max(.09,across),
      (.765+.197*fast)*(data.leg.thighLength+data.leg.shinLength)/.842)
    const contact=Math.min(.57-.281*fast,span*rate/Math.max(.01,metres))
    const stride=metres*contact/rate
    let yaw=n.yaw-(data.yaw??n.yaw)
    yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw))
    data.yaw=n.yaw
    const pivot=precise&&n.walk&&!n.scooter&&!n.ride&&!seat&&!armory&&!melee&&!n.police&&
      !n.ground&&!n.ragdoll&&dt>0&&dt<=.074
    if(pivot&&(v<.43&&Math.abs(yaw)>.42*dt||data.pivotLift>.001)){
      const velocity=clamp(yaw/dt,-5.7,5.7)*(1-ease(.21,.62,v))
      const period=clamp(1.02/Math.max(1,Math.abs(velocity)),.194,.281)
      if(!(data.pivotLift>.001)){
        data.firstBoot=velocity>0?1:-1
        data.pivotPhase=.12
      }
      data.pivotPhase=(data.pivotPhase+dt/period)%2
      const stepMix=1-Math.exp(-dt*23)
      data.pivotSpin=(data.pivotSpin||0)+(period*velocity-(data.pivotSpin||0))*stepMix
      data.pivotLift=(data.pivotLift||0)+(ease(.42,2.13,Math.abs(velocity))-(data.pivotLift||0))*stepMix
    }else if(data.pivotLift)data.pivotLift=data.pivotSpin=0
    const turn=active&&dt>0?clamp(yaw/dt*.029,-.126,.126)*speed:0
    data.turn=(data.turn||0)+(turn-(data.turn||0))*(1-Math.exp(-11*dt))
    const reverse=n.speed<0
    const previousContact=reverse===data.reverse?data.contact:contact
    data.contact=contact
    data.reverse=reverse
    const motionRate=data.motionRate=v<.08?0:rate*(reverse?-1:1)
    data.poseTime=t
    const phase=data.phase=(data.phase+dt*motionRate+1)%1
    data.strike=motionRate&&active&&!seat&&!n.climb&&dt>0?footAt(phase,contact,dt*rate,reverse,previousContact):0
    data.treadX=null
    const beat=TAU*phase
    const shake=Math.sin(beat+.12*blend)*speed
    group.position.set(n.x,(n.y||0)+.014,n.z)
    data.fallen=n.ragdoll?0:clamp(data.fallen+(fallen?1:-1)*dt*3.1,0,1)
    group.rotation.y=-n.yaw-(n.fallTurn||0)*ease(0,.52,data.fallen)
    rig.rotation.x=-Math.PI*.5*data.fallen**1.5
    rig.position.y=.166*data.fallen**2
    if(armory!==data.weapon){
      data.weapon=armory
      if(data.item)data.item.removeFromParent()
      data.clip=null
      if(armory){
        data.item=new T.Mesh(this.props[armory],mediumMaterial)
        if(gun)data.clip=new T.Mesh(this.clips[armory],weaponMaterial)
        b.handR.add(data.item)
      }
    }
    if(gun&&lod&&data.clip.parent)data.clip.removeFromParent()
    if(gun&&!lod&&!data.clip.parent)data.item.add(data.clip)
    const blink=n.portrait?1:(t+seed)%(3.12+seed*.41)
    const closing=fallen||n.ragdoll&&!n.ragdoll.recovering?1:blink<.062?blink/.062:Math.max(0,1-(blink-.062)/.109)
    b.lid.scale.y=1-.96*Math.sin(Math.max(closing,hit)*Math.PI*.5)
    // Let gestures trail the voice. A stop consonant briefly closes the
    // lips without pulling the elbows back to rest between syllables.
    const speech=talk&&speechPose(this.voiceMotion,n)
    const voice=speech?Math.min(1,speech.stress*2.7):talk?1:0
    const prior=data.gesture??voice
    const gesture=data.gesture=prior===voice||!active||!dt||Math.abs(prior-voice)<.003
      ?voice:prior+(voice-prior)*(1-Math.exp(-dt*(talk?12:7)))
    const phrase=t*(senior?4.138:4.83)+seed
    const accent=speech?speech.stress*1.65-.36:gesture?Math.sin(phrase+Math.sin(.7*phrase)):0
    const vowel=t*(senior?24.8:29.12)+seed+accent*.93
    const syllable=talk?.458+.372*Math.sin(vowel)+.221*Math.sin(vowel*.612)+.105*Math.sin(vowel*1.584):0
    const open=speech?speech.open:clamp(syllable,0,1)
    b.jaw.position.y=data.leg.jaw-.0096*open-.003*hit-.0023*impact
    b.jaw.position.z=data.leg.jawZ+.0016*open-.00354*(speech?.round||0)+.00242*(speech?.bite||0)
    b.brows.position.y=data.leg.brows-.0017*(melee||gun?1:0)-.0008*closing+.0021*gesture*accent
    if(lod<2)react(data,n,this.delivery,dt,hit,melee||gun,open,speech,talk,closing)
    const breath=Math.sin(t*2.7+seed)
    const roll=(1-Math.cos(beat*2))*.5
    const support=precise?1-ease(.13,.5,Math.abs((phase*2+.5-contact)%1-.5)):0
    b.torso.position.z=0
    const strideHeight=blend*(walk*(-.067+.047*roll)+fast*(.018-.088*support))+
      (1-blend)*(-.063+.028*fast+roll*(.05+.031*fast))
    b.torso.position.y=data.leg.root-.004+.0027*breath+speed*strideHeight
    b.torso.position.x=(.018+blend*(.015-.021*fast))*shake+(.008+.003*blend)*Math.sin(t*1.1+seed)*(1-speed)
    b.torso.position.y-=land*.104+speed*.034*across+blend*.009*(1-speed)
    const stoop=senior?.058*walk:0
    b.torso.rotation.set(-speed*(.032+.136*fast)-.014-.004*breath-stoop,
      -Math.cos(beat)*.056*speed,.019*shake-data.turn)
    const fire=gun?clamp((n.trigger||0)/.134,0,1):0
    const toss=throwable&&n.trigger>0?clamp(1-n.trigger/.35,0,1):0
    const recoil=fire**1.26
    const desire=gun&&(n.focus||fire>0)?1:gun&&n.eyes?.67:0
    data.aim=(data.aim??desire)+(desire-(data.aim??desire))*(1-Math.exp(-dt*20))
    if(fire>0)data.aim=1
    const taking=n.caseReach||n.tillReach
    const release=taking?1-ease(taking.hit+.043,taking.until,t):0
    const leanIn=taking?ease(taking.start+taking.walk,taking.hit,t)*release:0
    const free=taking?ease(taking.start+taking.walk,taking.hit-(taking.open?.02:.125),t)*release:0
    const aim=gun?data.aim*(1-free):0
    const kick=strike==='kick'
    const side=strike==='jab'||strike==='hook'?-1:1
    const shift=(strike==='jab'?-.29:strike==='hook'?-.64:kick?.22:.39)*(impact-.38*wind-.16*counter)
    const hurtSide=Math.sin(seed*4.662)>0?1:-1
    const stagger=hit?Math.sin(hit*Math.PI):0
    if(treat){
      b.torso.position.y-=.178*treat
      b.torso.rotation.x-=.646*treat
    }
    b.torso.position.y-=.318*duck+.119*evade+.064*hit+.039*data.ready+.026*wind
    b.torso.position.x+=.103*slip-(kick?.105*impact:side*(.033*impact-.024*wind))-.026*hurtSide*stagger
    b.torso.position.z+=.056*duck-(kick?.052:.089)*impact+.051*hit+.031*wind
    b.torso.rotation.x+=-.322*duck-.16*evade-.077*aim+.217*hit+(kick?.239:-.088)*impact
    b.torso.rotation.x-=.1*jump+.145*land+.068*data.ready
    b.torso.rotation.y+=shift-.196*aim-.161*slip+.187*hurtSide*stagger
    b.torso.rotation.z+=-.218*slip+.14*hit*hurtSide+(kick?.12*impact:0)
    if(toss){
      const arc=Math.sin(toss*Math.PI)
      b.torso.rotation.y+=.386*arc
      b.torso.rotation.x-=.167*arc
    }
    if(pumping){
      // Drop the hips before solving feet, and let the shoulders follow
      // the height of the filler. Keep the rear hand free of the hose.
      const level=(n.handle.y-.014)/rig.scale.y
      b.torso.position.y-=clamp(.801-level+.042,.011,.233)*pumping
      b.torso.rotation.x-=clamp(.571-(level-.81)*1.21,.248,.696)*pumping
    }
    if(leanIn){
      b.torso.position.y-=(taking.open?.12:.061)*leanIn
      b.torso.rotation.x-=(taking.open?.61:.26)*leanIn
      b.torso.rotation.y-=.159*leanIn
    }
    if(seat){
      b.torso.position.y+=(seat+.165-b.torso.position.y)*fold
      b.torso.rotation.x-=(.113+.043*Math.sin(t*.72+seed))*fold
      if(fold<1)b.torso.rotation.x+=.317*Math.sin(Math.PI*fold)
      b.torso.rotation.y+=.046*Math.sin(t*1.12+seed)*fold
    }
    // Bend from the hips at a low car window. Moving the hips slightly
    // back keeps the hands clear of the glass, feet planted by the IK below.
    const lean=active&&!seat?(n.atWindow||n.checkLean||0):0
    const beside=data.atWindow=(data.atWindow||0)+(lean-(data.atWindow||0))*(1-Math.exp(-dt*8.6))
    const low=beside>.001?n.lowRoof||0:0
    if(beside>.001){
      b.torso.position.y-=(.075+low*.057)*beside
      b.torso.position.z+=.215*beside
      b.torso.rotation.x-=(.753+low*.061+.009*breath)*beside
    }
    const capture=phone&&n.cameraLift?ease(0,1,n.cameraLift):0
    const posing=n.snapshot&&active&&!armory&&!seat?ease(0,1,n.snapshot):0
    const look=phone&&n.gesture!=='call'?.28-.204*capture:0
    b.head.rotation.set(Math.sin(t*2.1+seed)*.022+gesture*.04*accent+fast*.15-look,
      Math.sin(t*1.23+seed)*.075-Math.cos(beat)*.06*speed,Math.sin(t*1.54+seed)*(.019+.022*gesture))
    b.head.rotation.y-=(n.glance||0)+look*.87+.66*shift-.16*aim+data.turn*.8
    b.head.rotation.x+=stoop*.62+(seat?.094:0)
    b.head.rotation.x+=.194*duck+hit*.17+recoil*.073-aim*(n.aimPitch||0)*.62-(kick?.24*impact:0)
    b.head.rotation.z+=.092*slip-.047*aim+.127*hurtSide*hit
    b.head.rotation.y+=hurtSide*(.26*hit-.197*stagger)
    if(leanIn)b.head.rotation.y+=.159*leanIn
    // A seated spectator or the cast on a raised stage may look above or
    // below their natural eye level. Positive pitch raises the chin.
    const headPitch=active?clamp(n.headPitch||0,-.52,.47):0
    b.head.rotation.x+=.073*jump+.112*land+headPitch+.692*beside
    if(posing){
      const tilt=n.chat?.index===2?-1:1
      b.torso.rotation.z+=.04*posing*tilt
      b.head.rotation.z-=.104*posing*tilt
      b.head.rotation.x+=.005*posing
    }
    if(working&&lod<2)indoorLean(b,n,t)
    const focus=Math.sin((t+seed)*2.34)*.57+Math.sin((t+seed)*3.58)*.36
    const glance=clamp(n.glance||0,-.8,.8)
    const fixation=(n.inConversation||n.motorist)?.00034:.00094
    const gaze=clamp(Math.tanh(focus*4)*fixation+.003*glance+look*.004+.0061*(n.eyeLead||0),
      -.0044,.0044)*(1-data.fallen)
    const lift=headPitch*.0028+(gesture*.00041*accent-look*.0021+.0046*(n.eyeLift||0))*(1-closing)
    b.gazeL.position.set(gaze,lift,-.41*gaze)
    b.gazeR.position.set(gaze,lift,.41*gaze)
    if(n.portrait){
      // A paused preview must not freeze mid-blink or mid-sentence.
      b.head.rotation.set(-.017,0,.013)
      b.gazeL.position.set(.00079,.00014,-.00032)
      b.gazeR.position.set(.00079,.00014,.00032)
    }
    for(const [sign,side] of sides){
      const cycle=(phase+(sign>0?0:.5))%1
      const carries=bag&&sign>0&&fast<.83
      const sprint=n.gesture==='flee'
      const swing=Math.cos(cycle*TAU-.32)*speed*(carries?.48:senior?.83:1)
      const stance=sign*(.013+.018*(1-speed)+.082*data.fallen+.092*duck+((!precise||sign>0)?.073*data.ready:0))+.081*slip
      if(seat)seatedLeg(b,side,sign,data,fold)
      else{
        if(blend<1)step(b,data.leg,side,stride,contact,cycle,speed,fast,stance)
        if(precise){
          const thigh=b['thigh'+side],shin=b['shin'+side],foot=b['foot'+side]
          if(blend<1){
            upper.copy(thigh.quaternion)
            lower.copy(shin.quaternion)
            end.copy(foot.quaternion)
          }
          plant(b,side,sign,stride,contact,cycle,speed,fast,stance,(data.ready+aim*.44)*(1-speed),data)
          if(blend<1){
            thigh.quaternion.slerp(upper,1-blend)
            shin.quaternion.slerp(lower,1-blend)
            foot.quaternion.slerp(end,1-blend)
          }
        }
      }
      const arm=b['arm'+side],fore=b['fore'+side],hand=b['hand'+side]
      const drift=.031*breath+(lod===0?.022*Math.sin(t*1.59+seed+sign):0)
      arm.rotation.set(-swing*(.416+.282*fast)*(1-.67*across)-.127-fast*.32+drift,
        sign*(.035-.11*swing),sign*(.063+.029*speed+.022*swing+(carries?.031:0)+(sprint?.123:0)),'YXZ')
      fore.rotation.set(.26+fast*.86+.11*speed-.63*drift-.073*swing+
        (carries?.159:0)+(sprint?.18:0)+jog*.39,-sign*(.05+jog*.147),0)
      hand.rotation.set(-.073-fast*.14+.042*swing,sign*(.028-.092*swing),-.024*sign*breath)
      if(hit&&!melee&&!armory){
        // The near hand catches the blow first. The shoulder on the other
        // side opens up, then draws in as the weight comes back over the feet.
        const protect=sign===hurtSide
        const flinch=.74*stagger+.31*hit
        arm.rotation.x+=(protect?.21:-.37)*flinch
        arm.rotation.z+=sign*(protect?.13:.49)*flinch
        fore.rotation.x+=(protect?1.54:.71)*flinch
        fore.rotation.y+=sign*(protect?.41:.26)*flinch
        hand.rotation.x-=.33*flinch
      }
      if(seat){
        // Thigh support follows the solved knee, even on a low bench.
        const motion=sign>0?gesture*(.48+.44*accent):0
        const rise=data.skin==='hero'?.093:data.skin==='bride'?.16:.086
        handTarget.set(jointTarget.x,jointTarget.y+rise+.23*motion,jointTarget.z+.106+.074*motion)
        handRotation.setFromEuler(euler.set(1.55+.7*motion,sign*.18,sign*(1.34-.93*motion),'ZXY'))
        reach(b,side,handTarget,handRotation,sign*.49,-.82,.38)
      }
      if(jump){
        const high=sign>0
        const rise=clamp((n.vy+3)*.116,0,1)
        const thigh=b['thigh'+side],shin=b['shin'+side],foot=b['foot'+side]
        thigh.rotation.x+=jump*((high?.94+.37*rise:.24-.44*rise)-thigh.rotation.x)
        shin.rotation.x+=jump*((high?-.83:-1.162)-shin.rotation.x)
        foot.rotation.x+=jump*((high?-.298:.366)-foot.rotation.x)
        arm.rotation.x+=jump*(high?-.79:.37)
        arm.rotation.z+=sign*jump*(.391-.133*rise)
        fore.rotation.x+=jump*.396
      }
      if(fallen){
        arm.rotation.set(-.04,0,sign*data.fallen*(.31+.22*Math.sin(sign+seed)))
        fore.rotation.set(.071,0,sign*.08)
        continue
      }
      if(!seat&&gesture>.01&&speed<.52&&!armory){
        const motion=gesture*(1-ease(.1,.52,speed))
        if(sign>0){
          arm.rotation.x+=motion*(.084+accent*.104-arm.rotation.x)
          arm.rotation.z+=motion*(.084+.071*accent)
          fore.rotation.x+=motion*(.83+Math.cos(phrase*.963)*.247-fore.rotation.x)
          hand.rotation.y-=motion*(.57-.29*accent)
          hand.rotation.z+=motion*(-.128+.13*Math.cos(phrase))
        }else{
          const sweep=motion*(.5+.5*Math.sin(t*2.7+seed))
          fore.rotation.x+=.43*sweep
          hand.rotation.y-=.46*sweep
          arm.rotation.z-=.067*sweep
        }
      }
      if(posing&&sign===(n.chat?.index===2?-1:1)){
        // Bend the elbow first, then rest one hand against the hip.
        upper.copy(arm.quaternion)
        lower.copy(fore.quaternion)
        end.copy(hand.quaternion)
        handTarget.set(sign*(Math.abs(arm.position.x)+.051),.122,-.126)
          .applyQuaternion(b.torso.quaternion).add(b.torso.position)
        handRotation.setFromEuler(euler.set(.084,sign*.285,-sign*.483,'YXZ'))
        reach(b,side,handTarget,handRotation,sign*.88,-.54,.48)
        arm.quaternion.slerp(upper,1-posing)
        fore.quaternion.slerp(lower,1-posing)
        hand.quaternion.slerp(end,1-posing)
      }
      if(sign===1&&(n.gesture==='stop'||n.gesture==='wave'||data.wave)){
        const activeWave=n.gesture==='stop'||n.gesture==='wave'
        // A raised hand eases out of the walking swing. A sudden police
        // signal still takes effect immediately, even in a short close-up.
        const level=data.wave=n.gesture==='stop'?1:armory||melee||seat||n.handsUp?0:
          clamp((data.wave||0)+(activeWave?1:-1)*dt*4.48,0,1)
        const f=level*level*(3-2*level)
        arm.rotation.set(arm.rotation.x+(1.34-arm.rotation.x)*f,arm.rotation.y*(1-f),
          arm.rotation.z+(.81-arm.rotation.z)*f,'XYZ')
        fore.rotation.x+=(1.28+Math.sin(t*6+seed)*.25-fore.rotation.x)*f
        if(n.gesture!=='stop')hand.rotation.z+=.24*Math.sin(t*9.1+seed)*f
      }
      if(n.handsUp>0&&active&&!armory){
        const lift=clamp(n.handsUp,0,1)
        const tremor=.041*Math.sin(13*t+seed+sign)
        handTarget.set(sign*(.23+.082*lift),.02+(.65+.027*sign+tremor*.25)*lift,
          -.092-.11*lift-.14*Math.sin(Math.PI*lift))
          .applyQuaternion(b.torso.quaternion).add(b.torso.position)
        handRotation.setFromEuler(euler.set(2.94*lift,1.22*sign*lift,.07*sign,'YXZ'))
        reach(b,side,handTarget,handRotation,sign*.91,-.77,.16)
      }
      if(phone&&sign>0) {
        const idle=Math.sin(t*1.14+seed)
        if(n.gesture==='call'){
          // Attach the earpiece to the head through its turn and nod.
          // Solve back to the wrist from the centre of the 148 mm screen.
          const tilt=.398+.022*idle
          handRotation.setFromEuler(euler.set(Math.PI+tilt,Math.PI*.5-.039,0,'XYZ'))
          handTarget.set(.111,b.lid.position.y-.081,-.029)
            .sub(target.set(-.032,-.107,0).applyQuaternion(handRotation))
            .applyQuaternion(b.head.quaternion).add(b.head.position)
            .applyQuaternion(b.torso.quaternion).add(b.torso.position)
          handRotation.premultiply(b.head.quaternion).premultiply(b.torso.quaternion)
          reach(b,'R',handTarget,handRotation,.66,-1,-1.12)
        }else{
          arm.rotation.set(.495+.018*breath,.26,.05,'YXZ')
          fore.rotation.set(1.657+.025*idle,.028,-.072)
          hand.rotation.set(.348-.035*idle,.536,.211,'XYZ')
        }
      }
    }
    if(capture){
      // Frame a subject in portrait orientation. The handset's display
      // points towards +Z in the palm and its rear lenses look forward.
      const ax=.093-.068*capture+.012*Math.sin(.94*t+seed)
      const ay=b.torso.position.y+b.armR.position.y-.081+.238*capture
      handRotation.setFromEuler(euler.set(Math.PI-.319*(1-capture)+.017*breath,.061*Math.sin(seed+t*.51),0,'YXZ'))
      handTarget.set(ax,ay,-.39-.072*capture)
        .sub(target.set(-.032,-.107,0).applyQuaternion(handRotation))
      reach(b,'R',handTarget,handRotation,.62,-.71,.19)
      if(n.chat?.photo){
        // Steady the lower-left edge. Keep the rear phone lens clear.
        upper.copy(b.armL.quaternion)
        lower.copy(b.foreL.quaternion)
        end.copy(b.handL.quaternion)
        handTarget.copy(heel).add(target.set(-.032,-.107,0).applyQuaternion(handRotation))
          .add(target.set(-.137,-.101,.012))
        handRotation.setFromEuler(euler.set(.24,.18,1.53,'ZXY'))
        reach(b,'L',handTarget,handRotation,-.63,-.83,.24)
        b.armL.quaternion.slerp(upper,1-capture)
        b.foreL.quaternion.slerp(lower,1-capture)
        b.handL.quaternion.slerp(end,1-capture)
      }
    }
    if(pumping){
      const sign=-n.attendant.target.side
      const side=sign<0?'L':'R'
      upper.copy(b['arm'+side].quaternion)
      lower.copy(b['fore'+side].quaternion)
      end.copy(b['hand'+side].quaternion)
      handRotation.setFromEuler(euler.set(Math.PI*.5,.073*sign,0,'YXZ'))
      const dx=n.handle.x-n.x,dz=n.handle.z-n.z,co=Math.cos(n.yaw),si=Math.sin(n.yaw)
      handTarget.set(dx*co+dz*si,n.handle.y-.014,dz*co-dx*si).divide(rig.scale)
        .sub(target.set(0,-.071,-.011).applyQuaternion(handRotation))
      reach(b,side,handTarget,handRotation,sign*.59,-.57,.82)
      b['arm'+side].quaternion.slerp(upper,1-pumping)
      b['fore'+side].quaternion.slerp(lower,1-pumping)
      b['hand'+side].quaternion.slerp(end,1-pumping)
      b.head.rotation.x-=.37*pumping
      b.head.rotation.y-=sign*.25*pumping
    }
    if(treat){
      // A low, asymmetric reach keeps one hand near the casualty and
      // the other above the leading knee. Feet retain the pavement IK.
      upper.copy(b.thighL.quaternion)
      lower.copy(b.shinL.quaternion)
      end.copy(b.footL.quaternion)
      handRotation.setFromEuler(euler.set(-.86,.13,-.09,'YXZ'))
      handTarget.set(-.24,.188,.538)
      solveLimb(b.torso,b.thighL,b.shinL,b.footL,handTarget,handRotation,-.12,-1,-.19)
      b.thighL.quaternion.slerp(upper,1-treat)
      b.shinL.quaternion.slerp(lower,1-treat)
      b.footL.quaternion.slerp(end,1-treat)
      for(const side of ['L','R']){
        const sign=side==='L'?-1:1
        upper.copy(b['arm'+side].quaternion)
        lower.copy(b['fore'+side].quaternion)
        end.copy(b['hand'+side].quaternion)
        handRotation.setFromEuler(euler.set(.77,.27*sign,0,'YXZ'))
        const wave=.025*Math.sin(t*3.4+sign)
        if(sign>0)handTarget.set(.13,.185+wave,-.706)
        else handTarget.set(-.147,.334-wave,-.575)
        reach(b,side,handTarget,handRotation,sign*.67,-.34,.9)
        b['arm'+side].quaternion.slerp(upper,1-treat)
        b['fore'+side].quaternion.slerp(lower,1-treat)
        b['hand'+side].quaternion.slerp(end,1-treat)
      }
    }
    if(n.umbrella||data.parasol)umbrellaPose(data,n,t,solveLimb)
    if(n.shopping||data.market)marketBag(data,n,t,solveLimb)
    if(n.task?.inside||data.workItem||data.cup)indoorPose(data,n,t,reach,working,solveLimb)
    if(melee)sparring(b,strike,punch,impact,n.blocking?1:0,hit,data.ready)
    if(handWeapon)armedSwing(b,n,armory,punch,wind,impact,counter,hit)
    if(throwable)throwPose(b,n,toss,hit)
    if(gun)armsReady(b,n,armory,aim,recoil,hit,lod?null:data.clip,free)
    if(free)caseHand(b,rig,taking,t,free)
    if(n.scooter||n.unseated||data.helmet)poseScooter(group,n,t,solveLimb,active)
    if(n.swimming)swimmingPose(b,n,solveLimb)
    if(n.pullUp&&active)barPose(group,n,t,solveLimb)
    if(n.climb&&active)climbPose(group,n,solveLimb)
    if(n.ragdoll)followBody(group,n.ragdoll,dt)
    // The fall solver and jumps both use a local floor at zero.
    group.position.y+=n.ground||0
    if(armory){
      const item=data.item
      if(phone){
        item.geometry=lod?this.distantPhone:!capture?this.props[phoneProp]:n.chat?.photo?
          (this.portraitPhone??=handset(false,2)):(this.viewfinder??=handset(false,1))
        item.position.set(-.032,-.107,0)
        item.rotation.set(Math.PI,0,0)
      }else{
        item.visible=!throwable||!(n.trigger>0||n.reloading&&n.loadProgress<.55)
        item.material=lod?mediumMaterial:weaponMaterial
        const prop=n.wrench&&armory===5?11:armory
        item.geometry=lod?this.distantWeapons[prop]:this.props[prop]
        item.position.copy(rightGrip)
        item.rotation.set(-Math.PI*.5,0,0)
      }
    }
  }

  muzzle(group,targetVector=new T.Vector3()){
    const data=group?.userData,id=data?.weapon
    if(!boreZ[id]||!data.item?.parent)return null
    data.item.updateWorldMatrix(true,false)
    return targetVector.set(0,boreY[id],boreZ[id]).applyMatrix4(data.item.matrixWorld)
  }

  dispose(group){
    group.removeFromParent()
    const {rig,garments}=group.userData
    group.userData.market?.removeFromParent()
    group.userData.damp?.dispose()
    rig.skeleton.dispose()
    if(garments){
      for(const costume of garments.values())costume.dispose()
      garments.clear()
      group.userData.costume=null
      rig.geometry=group.userData.pattern
    }
  }
}
