import {meadowGround} from './meadow.js'
import {curtainGlass} from './curtain.js'
import {streetTexture} from './textures.js'
import {workshopMaterial} from './workshop-material.js'
import {soilMaterial} from './road-soil.js'
import {recreationMaterials} from './recreation.js'
import {retailMaterial} from './retail.js'
import {districtMaterial} from './district-textures.js'
import * as T from 'three'
import {canvasTexture,random} from './mesh.js'

function tile(atlas,n) {
  const x=atlas.width/2,y=atlas.height/2
  return canvasTexture(512,512,c=>c.drawImage(atlas, (n%2)*x+2, (n>>1)*y+2,x-4,y-4,0,0,512,512))
}
const lit = {side:T.DoubleSide,vertexColors:true}
const matte=map=>new T.MeshLambertMaterial({...lit,map})
function facade(style,brick) {
  const tower=style==='ornament',panel=style==='panel',factory=style==='factory',log=style==='cottage'
  const rnd=random(style.length+3)
  return canvasTexture(768,512,(g,w,h)=>{
    const fill=(v,x,y,a,b)=>{g.fillStyle=v;g.fillRect(x,y,a,b)}
    const gradient=(x,y,x2,y2,...colors)=>{
      const v=g.createLinearGradient(x,y,x2,y2)
      colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c))
      return v
    }
    const arch=(x,y,width,height,c)=>{
      g.fillStyle=c
      g.beginPath();g.moveTo(x,y+height)
      g.lineTo(x,y+width/2);g.arc(x+width/2,y+width/2,width/2,Math.PI,0);g.lineTo(x+width,y+height);g.fill()
    }
    if(tower||style==='brick'){
      for(let x=0;x<w;x+=192)for(let y=0;y<h;y+=128)g.drawImage(brick.image,x,y,192,128)
      fill(tower?'#6a241582':'#a34e2960',0,0,w,h)
    }else fill(log?'#d9b786':'#eeece3',0,0,w,h)
    for(let i=0;i<19000;i++)fill(rnd()<.5?'#5e422316':'#fbfaf012',rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)
    for(let j=0;j<2;j++)for(let i=0;i<3;i++){
      const x=i*256,y=j*256
      if(panel){
        fill(gradient(x,y,x+8,y,'#635c54','#f4f4e9'),x,y,8,256)
        fill(gradient(x,y,x,y+10,'#665e57','#ffffff'),x,y,256,10)
        if((i+j)%3===1)fill('#adaca625',x+6,y+7,248,247)
      }
      if(log)for(let v=0;v<256;v+=16)fill(gradient(0,y+v,0,y+v+16,'#956f46','#edd0a3','#b29168'),x,y+v,256,16)
      const width=tower?111:factory?204:138, height=tower?175:factory?89:128
      const a=x+128-width/2,b=y+125-height/2
      const frame=log?'#faf2df':tower?'#ede2c2':rnd()>.24?'#e6e3db':'#968272'
      if(tower) {
        fill('#f1dec0',x,y+236,256,9);fill('#69311c',x,y+245,256,7)
        for(let l=0;l<4;l++)fill('#ebc899',x+l*64+19,y+216,20,19)
        arch(a-12,b-14,width+24,height+24,frame)
        arch(a-6,b-7,width+12,height+14,'#5d3528')
        arch(a,b,width,height,'#d7cdb5')
        arch(a+6,b+6,width-12,height-10,'#2d3742')
        fill(frame,a+width*.5-2,b+6,4,width*.5)
        fill('#f7ecd7',a+width*.5-8,b-19,16,24)
      } else {
        fill('#4b423963',a-5,b-6,width+14,height+16)
        fill('#585353',a-4,b-4,width+9,height+9)
        fill(frame,a,b,width,height)
      }
      const top=tower?b+width*.48:b+7,H=height-(top-b)-8
      const count=factory?6:tower?2:rnd()<.4?3:2
      const pane=(width-12)/count
      const glass=gradient(a,top,a+12,top+H,'#5c6872','#96a4ad','#47515b','#303942')
      for(let k=0;k<count;k++){
        const at=a+8+k*pane
        fill(glass,at,top,pane-5,H)
        if(rnd()<.7){
          fill(rnd()<.3?'#d7c7a972':'#cbd7d944',at,top,pane-5,H*rnd())
          for(let q=1;q<6;q++)fill('#fff2',at+q*4,top,1,H)
        }
        fill('#10192363',at,top,pane-5,6)
        fill('#141c2363',at,top,4,H)
        if(!factory&&rnd()<.6)fill(frame,at,top+H*.28,pane-5,4)
        fill('#f5fcff99',at,top+H-2,pane-5,2)
      }
      fill('#44413c4a',a-5,b+height+6,width+14,11)
      fill('#faf4e5',a-9,b+height,width+18,6)
      if(!tower&&!factory&&rnd()<.26){
        fill('#66523899',x+185,y+165,48,36)
        fill('#cdcabd',x+182,y+159,48,34)
        for(let r=0;r<6;r++)fill('#8e8980',x+186,y+162+r*5,29,2)
      }
    }
  })
}
export function surfaces(atlas) {
  const [asphalt,brick,lawn,paving]=[0,1,2,3].map(i=>tile(atlas,i))
  const surface=name=>{
    const t=streetTexture(name)
    t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
    return matte(t)
  }
  const mats={arenaFloor:matte(null),schoolFloor:matte(null),
    ...recreationMaterials(),curtain:curtainGlass(),displayGlass:curtainGlass(true),
    district:districtMaterial(),retail:retailMaterial(),workshop:workshopMaterial(),
    ballast:surface('ballast'),soil:soilMaterial(),
    walkGlass:new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.296,depthWrite:false,side:T.DoubleSide}),
    plaza:surface('plaza'),promenade:surface('flagstone'),
    paving:matte(paving),brick:matte(brick),plain:matte(null),
    tar:matte(asphalt),
    stripes:matte(null),
    embankment:surface('rivers'),river:matte(null)
  }
  mats.arenaFloor.userData.planar=true
  mats.schoolFloor.userData.planar=true
  mats.embankment.userData.planar=true
  // Repeat only the dry sand strip of the existing river atlas, mirroring
  // the transverse coordinate to avoid an edge or a second image upload.
  const sand=mats.sand=matte(mats.embankment.map)
  sand.userData.planar=true
  sand.onBeforeCompile=shader=>{
    const sample=T.ShaderChunk.map_fragment.replaceAll('vMapUv','sandUv')
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      'vec2 sandUv=vec2(vMapUv.x,.083+.22*abs(fract(vMapUv.y*.5)*2.-1.));\n'+sample)
  }
  for(const name of ['ornament','panel','factory','cottage','brickwork'])mats[name]=matte(facade(name==='brickwork'?'brick':name,brick))
  // Three sorts opaque meshes by material id. Ground extends underneath
  // roads, paths and buildings. Let their depth reject the expensive
  // grass shader, including ties on the far edge of the road.
  mats.lawn=meadowGround(matte(lawn))
  mats.lawn.depthFunc=T.LessDepth
  return mats
}
