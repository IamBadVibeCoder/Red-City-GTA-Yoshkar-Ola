import {BufferGeometry,Float32BufferAttribute,Color,DoubleSide,InstancedMesh,Matrix4,MeshLambertMaterial} from 'three'
import {display} from './retail-fixtures.js'
import {shade} from './light.js'

const walnut=0x66371f,amber=0xa66434,oak=0xb87840,metal=0x43332a,sand=0xdfbd8a,
  brass=0xe6bb61,cream=0xffefcf,red=0xb9142d,maroon=0x70182b,warm=0xffe6ae
const turns=[-1,1],pitch=.564
// The venue's numbered seating plan. Rows 13 and 14 flank the
// administrative box. The gap in row 17 is intentional on this plan.
const front=[23,25,26,...Array(9).fill(27)].map(count=>[count])
const rear=[[12,11],[12,11],[12,11],...Array.from({length:7},()=>[15,14]),[32]]
export const concertRows=[...front,[9,7,9],[9,7,9],...rear]

// One static chair template and one instanced draw for the whole parterre.
// Leave the lower frame open under each cushion, as in the actual hall.
function chairGeometry(){
  const pos=[],rgb=[]
  const tri=(color,a,b,c)=>{
    const tone=new Color(color)
    pos.push(...a,...b,...c)
    for(let i=0;i<3;i++)rgb.push(tone.r,tone.g,tone.b)
  }
  const quad=(c,a,b,d,e)=>{tri(c,a,b,d);tri(c,a,d,e)}
  const plank=(c,x,y,z,w,h,d,hiddenEnd=false)=>{
    const a=x-w/2,b=x+w/2,p=y-h/2,q=y+h/2,u=z-d/2,v=z+d/2
    quad(c,[a,p,u],[b,p,u],[b,q,u],[a,q,u])
    quad(c,[b,p,v],[a,p,v],[a,q,v],[b,q,v])
    if(!hiddenEnd)quad(c,[a,p,v],[a,p,u],[a,q,u],[a,q,v])
    quad(c,[b,p,u],[b,p,v],[b,q,v],[b,q,u])
    quad(c,[a,q,u],[b,q,u],[b,q,v],[a,q,v])
  }
  plank(walnut,-.029,.273,-.266,.385,.544,.041,true)
  plank(oak,0,.622,-.266,.567,.062,.047)
  plank(red,.052,.408,0,.438,.137,.468,true)
  // Curved crest with the red insert slightly above the varnished rear shell.
  const crest=[[-.239,.361],[-.239,.866],[-.205,.987],[0,1.005],[.205,.987],[.239,.866],[.239,.361]]
  const rear=crest.map(([z,y])=>[-.168-y*.124,y,z])
  const pad=crest.map(([z,y])=>[-.065-y*.124,y+.021,z])
  for(let i=1;i<crest.length-1;i++){
    tri(amber,rear[0],rear[i],rear[i+1])
    tri(red,pad[0],pad[i+1],pad[i])
  }
  for(let i=0;i<crest.length-1;i++)quad(maroon,rear[i],rear[i+1],pad[i+1],pad[i])
  for(let i=-2;i<=2;i++){
    const z=.078*i,h=.944-.011*Math.abs(i),x=-.171-h*.124
    tri(0x592d22,[x,h+.019,z],[x+.002,h-.016,z-.02],[x+.002,h-.016,z+.02])
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(pos,3))
  g.setAttribute('color',new Float32BufferAttribute(rgb,3))
  g.computeVertexNormals()
  return g
}

export function palaceAudience(room){
  const k=room.kit
  const mesh=new InstancedMesh(chairGeometry(),shade(new MeshLambertMaterial({
    vertexColors:true,side:DoubleSide}),room.lighting),671)
  mesh.name='ДК имени Ленина · кресла'
  const transform=new Matrix4()
  let offset=0,seat
  room.waiting=[]
  for(const [row,blocks] of concertRows.entries()){
    const x=row<14?1.981+(13-row)*.819:-1.905-(row-14)*.851
    const base=.055+row*.046+(row>=14?(row-14)*.044:0)
    const gap=blocks.length===3?.589:1.817
    let z=-blocks.reduce((a,n)=>a+n*pitch,0)/2-(blocks.length-1)*gap*.5
    for(const [index,count] of blocks.entries()){
      const length=count*pitch,mid=z+length*.5
      k.box(0x643323,x,base/2,mid,.817,base,length)
      k.box(amber,x,base+.213,mid,.216,.04,length)
      k.box(0x53261c,x+.401,base-.027,mid,.031,.047,length)
      room.block(x,mid,.822,length+.008)
      for(let i=0;i<count;i++){
        const a=z+pitch*(i+.5)
        mesh.setMatrixAt(offset++,transform.makeTranslation(x,base,a))
        const place={x:x+.049,z:a,ground:base,yaw:Math.PI/2,seated:.477}
        if(row===11&&i===13)seat=place
        if(row===10&&(i===6||i===7)||row===7&&i===15||row===17&&index===0&&i===10)
          room.waiting.push({...place,speed:0,variant:i+2,phase:row*.307+i*.053,cheer:true})
      }
      k.box(walnut,x,base+.323,z+length-.021,.427,.642,.043)
      k.box(oak,x,base+.62,z+length-.021,.558,.073,.047)
      if(blocks.length===3&&index===1){
        k.box(amber,x+.357,base+.419,mid,.063,.838,length+.145)
        k.box(brass,x+.357,base+.84,mid,.097,.042,length+.164)
      }
      z+=length+gap
    }
  }
  mesh.count=offset
  room.scene.add(mesh)
  room.extra.push(mesh)
  return seat
}

// The wall grilles and lighting grid are visible above the rear tiers.
// The interior only models the public hall, ending at the projection booth.
export function palacePanels(r){
  const k=r.kit,h=r.height,a=r.depth*.5
  const end=-12.726,front=14.238,length=front-end,u=(end+front)*.5
  k.box(walnut,(end-r.width*.5)/2,h/2,0,end+r.width*.5,h,r.depth)
  r.block((end-r.width*.5)/2,0,end+r.width*.5,r.depth)
  const booth=display(r,end,0,Math.PI/2)
  booth.box(amber,0,h*.5,.029,r.depth,h,.057)
  for(let i=-12;i<=12;i++)booth.box(walnut,i*.908,h*.56,.091,.054,h*.865,.09)
  for(let j=0;j<12;j++)booth.box(oak,0,2.117+j*.556,.127,2*a,.093,.132)
  for(let i=-1;i<=1;i++){
    const w=i===0?4.906:1.518
    booth.box(sand,i*6.085,5.189,.17,w+.184,1.214,.121)
    booth.box(metal,i*6.085,5.189,.246,w,1.063,.073)
    if(i)booth.lamp(cream,i*6.085,5.17,.304,.945,.988,.013)
  }
  for(const s of turns){
    const wall=display(r,0,s*a,s>0?Math.PI:0)
    wall.box(amber,-s*u,5.767,.102,length,4.963,.19)
    wall.label('palace52-grille',632,166,(ctx,w,h)=>{
      ctx.fillStyle='#be8141';ctx.fillRect(0,0,w,h)
      for(let x=0;x<w;x+=6)for(let y=0;y<h;y+=17){
        ctx.fillStyle='#6f3c1f';ctx.fillRect(x+1,y+2,2,11)
        ctx.fillStyle='#a35b2b';ctx.fillRect(x+1,y+13,3,2)
      }
    },-s*u,5.767,.206,length,4.963)
    for(let i=0;i<29;i++){
      const x=u+(i-14)*.944
      wall.box(walnut,-s*x,5.808,.232,.063,4.965,.083)
    }
    for(let j=0;j<9;j++)wall.box(oak,-s*u,3.429+j*.586,.249,length,.065,.114)
    for(const x of [-9.523,9.59]){
      wall.box(amber,s*x,1.292,.047,1.814,2.584,.091)
      wall.box(metal,s*x,1.302,.112,.026,2.583,.042)
      for(const d of turns)wall.box(brass,s*x+d*.121,1.132,.182,.04,.371,.095)
      wall.lamp(warm,s*x,2.782,.144,1.692,.177,.081)
    }
  }
  // The actual stage has light fabric inner wings and cream side panels.
  const sides=display(r,r.width*.5-.287,0,-Math.PI/2)
  // Small gilt-edged heraldic plaque on the fixed upper valance.
  sides.box(brass,0,7.838,7.036,.872,.921,.117)
  sides.label('palace52-elk',150,152,(ctx,w,h)=>{
    ctx.fillStyle='#192948';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#faecda';ctx.strokeStyle='#faecda';ctx.lineWidth=7
    ctx.beginPath();ctx.ellipse(82,80,40,18,.24,0,Math.PI*2);ctx.fill()
    ctx.beginPath();ctx.moveTo(67,69);ctx.lineTo(39,44);ctx.lineTo(19,69)
    ctx.lineTo(34,66);ctx.lineTo(62,90);ctx.fill()
    for(const [a,b,x,y] of [[60,81,44,128],[69,82,72,129],[105,86,111,130],
      [96,91,88,124],[43,51,43,27],[45,33,66,21],[38,54,23,36]]){
      ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);ctx.stroke()
    }
  },0,7.838,7.106,.788,.835,false)
  for(const s of turns){
    sides.box(metal,s*4.348,1.062,8.107,1.163,.321,.628)
    sides.box(0x262525,s*4.348,1.066,8.435,1.081,.249,.033)
  }
  for(const s of turns){
    sides.box(0xdac6a4,s*9.293,h/2,.016,5.1,h,.121)
    sides.box(oak,s*7.891,h/2,.127,.352,h,.132)
    for(let j=0;j<4;j++){
      const v=1.483+j*1.467
      sides.box(j%2?0xe7d6ba:0xc9ae99,s*5.168,4.026,v,.322,6.18,1.602)
      sides.box(cream,s*5.149,4.018,v+.461,.446,6.23,.177)
    }
  }
  for(let j=0;j<15;j++){
    const x=u+(j-7)*1.779
    k.box(oak,x,h-.235,0,.13,.348,16.847)
    for(let i=-4;i<=4;i++)
      k.lamp(warm,x,h-.099,i*1.791,1.45,.077,1.351)
  }
  for(let i=-5;i<=5;i++)
    k.box(amber,u,h-.212,i*1.792,length,.343,.16)
}
