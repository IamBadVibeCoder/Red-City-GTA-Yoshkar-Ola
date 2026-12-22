import {Scene,Color,HemisphereLight,PointLight,Group,Vector2,LatheGeometry,Mesh,MeshPhongMaterial} from 'three'
import {Kit} from './kit.js'
import {print,printAll} from './press.js'
import stage from '../render/meter-takes.json' with {type:'json'}

const pi=Math.PI
const mark=([x,ground,z])=>({x,ground,z,y:0,speed:0,hp:100})
// A painted canvas with a single moon, river and Venetian silhouettes.
// This is a set for the comedy, not the skyline rendered outside the theatre.
function canvas(c,w,h){
  let seed=1209
  const dice=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const gradient=c.createLinearGradient(0,0,0,h)
  for(const [t,col] of [[0,'#151326'],[.47,'#446088'],[.71,'#bb8681'],[.8,'#393459'],[1,'#10152c']])gradient.addColorStop(t,col)
  c.fillStyle=gradient;c.fillRect(0,0,w,h)
  c.fillStyle='#ffedb5'
  c.beginPath();c.arc(w*.63,h*.37,h*.092,0,pi*2);c.fill()
  for(let i=0;i<165;i++)c.fillRect(dice()*w,dice()*h*.55,dice()*1.8+.6,1.42)
  for(let j=0;j<2;j++){
    for(let x=0;x<w;){
      const bw=19+dice()*31,by=h*(.49+dice()*.13+j*.088)
      const roof=dice()<.23?96:18+dice()*29
      c.fillStyle=j?'#212136':'#49425b'
      c.fillRect(x,by,bw+1,h*.731-by)
      c.beginPath();c.moveTo(x-3,by+1);c.lineTo(x+bw*.51,by-roof)
      c.lineTo(x+bw+2,by+1);c.fill()
      if(roof>70)c.fillRect(x+bw*.51-1,by-roof-12,2,19)
      c.fillStyle=j?'#d2895c':'#f9d79d'
      for(let u=6;u<bw-4;u+=10)for(let y=by+6;y<h*.715;y+=18){
        if(dice()<.48)continue
        c.fillRect(x+u,y,4.7,9)
      }
      x+=bw
    }
  }
  for(let i=0;i<860;i++){
    const x=dice()*w,y=h*(.74+.26*dice())
    c.fillStyle=Math.abs(x-w*.63)<dice()*33?'#ffe0a6':dice()<.035?'#ebaf82':'#838ab758'
    c.fillRect(x,y,4+dice()*21,.8+dice()*1.7)
  }
  for(let i=0;i<31000;i++){
    c.fillStyle=dice()<.5?'#07031e1a':'#c3d6fd0f'
    c.fillRect(dice()*w,dice()*h,2.4,.74+dice()*1.5)
  }
}
function auditorium(k,room){
  const half=9.6
  k.box(0x291e1a,0,9.7,7,20,.36,33)
  k.box(0xad795c,0,4.9,19.5,20,10,.23)
  for(const sign of [-1,1]){
    k.box(0xe4c49d,sign*half,4.7,9,.3,10,21)
    k.box(0x522f2c,sign*(half-.19),.54,9,.12,1.37,21)
    k.box(0x976440,sign*(half-.29),6.69,9,.31,5.04,21)
    for(let i=0;i<75;i++){
      k.box(i%3===0?0xc38652:0xb17247,sign*(half-.454),6.74,i*.259,.026,4.76,.2)
    }
    for(const z of [1.8,5.1,8.4,11.7,15,18.3]){
      k.box(0x614332,sign*9.24,3.8,z,.41,.42,.44)
      for(const delta of [-.32,0,.32])k.lamp(0xffda8c,sign*9.04,3.82,z+delta,.195,.32,.244)
    }
    k.box(0x47161d,sign*6.82,2.4,19.34,1.64,3,.12)
    k.lamp(0xffdfa7,sign*6.82,4.01,19.23,.94,.18,.12)
  }
  // The downstage rows are continuous with aisles running along both walls.
  const audience=[[0,8,19],[0,17,8],[1,11,26],[1,15,20],[1,19,27],[2,9,25],[2,14,16],[2,16,11],
    [3,20,29],[3,12,4],[3,4,0],[4,14,9],[4,8,25],[4,10,17],[5,18,30],[6,11,16],[7,15,3],[8,13,1]]
  k.box(0x642932,0,-.116,1.07,19.2,.22,2.66)
  for(let row=0;row<20;row++){
    const upper=row>=16
    const base=upper?4.7+(row-16)*.326:Math.max(0,row-2)*.084
    const z=upper?12.3+(row-16)*1.13:stage.points.spectator[2]+row*.968
    k.box(0x55282c,0,base-.073,z,19.2,.143,1.17)
    for(let i=0;i<28;i++){
      const x=(i-13.5)*.582,cz=z-.0023*x*x
      const velvet=[0x8e1428,0x851225,0x911526,0x972332][(row*5+i*3)%4]
      k.box(velvet,x,base+.386,cz,.513,.157,.531)
      k.box(velvet,x,base+.688,cz+.228,.513,.684,.113,0,0,.146)
      if(!upper&&row<7){
        k.box(0x38191b,x,base+.712,cz+.296,.472,.565,.046,0,0,.146)
        k.box(0x3f2420,x+.291,base+.302,cz+.014,.049,.603,.234)
        k.box(0xa5653e,x+.291,base+.624,cz+.014,.057,.058,.482)
        k.box(0xb72d37,x,base+1.014,cz+.262,.455,.061,.125)
      }
    }
    for(const [r,i,variant] of audience)if(r===row){
      const x=(i-13.5)*.582
      room.visitors.push({...mark([x,base,z-.0023*x*x]),seated:.467,seatLOD:row>3?2:1,variant,yaw:-Math.atan2(x,z+2)*.5})
    }
  }
  k.box(0xcca47b,0,4.55,15.2,19.3,.24,7.24)
  for(let i=-12;i<=12;i++){
    const x=i*.752,z=11.2+x*x*.018,yaw=-Math.atan(x*.036)
    k.box(0xebc59b,x,4.82,z,.817,1,.426,yaw)
    k.box(0x633924,x,4.87,z-.184,.806,.49,.136,yaw)
    k.box(0xad7947,x,5.334,z,.824,.064,.466,yaw)
    if(i%2===0)k.lamp(0xffdfad,x,4.395,z+.56,.147,.05,.15)
  }
}
function microphone(k,room,x,y,z){
  const profile=[[0,0],[.019,.001],[.021,.009],[.021,.027],[.026,.117],[.029,.123],[.03,.142],
    [.043,.151],[.05,.17],[.051,.183],[.054,.185],[.054,.191],[.051,.193],[.045,.21],[.031,.224],[.017,.23],[0,.232]]
  const geometry=new LatheGeometry(profile.map(([r,y])=>new Vector2(r,y)),24)
  const handle=new Mesh(geometry,new MeshPhongMaterial({color:0x303443,specular:0xaeaabb,shininess:47}))
  handle.position.set(x,y+1.371,z+.061)
  handle.rotation.set(-1.093,0,-.466,'YXZ')
  room.scene.add(handle)
  room.extra.push(handle)
  k.rod(0x291d21,x,y+.029,z,.448,.057,.448)
  k.rod(0x392833,x,y+.719,z,.027,1.431,.027)
  k.rod(0x978479,x,y+1.24,z,.028,.391,.028)
  k.rod(0x291c26,x,y+1.146,z,.042,.113,.042)
  k.rod(0x211c29,x,y+1.415,z,.068,.084,.063,0,0,1.571)
}
function theatre(k,room){
  const floor=.86
  k.box(0x6a4631,0,floor*.5-.031,-5.24,19.4,floor-.06,10.48)
  k.box(0x232029,0,5,-10.51,20,11,.42)
  print(room,'set',720,360,canvas,0,4.63,-9.873,15,7.5,0,false)
  for(let i=0;i<61;i++){
    k.box([0x795141,0x6f4a3b,0x795343,0x724a37,0x734e3d][i%5],0,floor-.036,-.084-i*.168,18,.072,.164)
  }
  for(let i=-32;i<=32;i++)k.box(i%2?0xa67042:0x9b6940,i*.279,.406,.011,.268,.769,.142)
  k.box(0xdfad66,0,.796,.015,18.4,.067,.256)
  for(const sign of [-1,1]){
    for(let j=0;j<3;j++)for(let i=0;i<19;i++){
      const x=sign*(6.36-j*.46+i*.188)
      const z=-(.55+j*3.13)
      k.rod(i%3?0x741023:0x600f21,x,4.32,z+.107*Math.cos(i*2),.251,7,.356)
      k.rod(0xbf8043,x,.968,z+.107*Math.cos(i*2),.261,.09,.369)
    }
    k.box(0x522b22,sign*8.01,4.5,-.106,1.362,8,.456)
    k.box(0xd7a35b,sign*7.461,4.5,.164,.085,8,.108)
    for(let i=0;i<6;i++)k.box(0xbc864c,sign*8+.152*(i-2.5),4.5,.159,.069,8,.15)
    for(let i=0;i<4;i++){
      k.box(0x98603d,sign*8.213,.107*(i+1),1.234-i*.34,1.46,.214*(i+1),.341)
      k.box(0xcb935a,sign*8.213,.214*(i+1),1.234-i*.34,1.49,.044,.36)
    }
  }
  for(let i=-35;i<=35;i++){
    const y=7.6+.254*Math.cos(i*.422),x=i*.208
    k.rod(0x73142d,x,y,-.7,.257,2.75,.4)
    k.rod(0xe9a961,x,y-1.37,-.7,.265,.074,.432)
  }
  // Cab assembled from painted flats on little casters. Lamps face the stalls.
  const [x,y,z]=stage.points.stand
  k.box(0xf8b142,x,y+.556,z,2.93,.544,.38)
  k.box(0xefa238,x,y+.931,z,1.96,.625,.368)
  k.box(0x213847,x,y+1.015,z+.204,1.78,.397,.071)
  k.box(0xf6b13f,x-.056,y+1.014,z+.254,.074,.435,.047)
  for(const sign of [-1,1]){
    k.rod(0x171424,x+sign*.969,y+.317,z+.173,.63,.156,.63,0,0,pi*.5)
    k.rod(0xb4ada1,x+sign*.969,y+.317,z+.263,.29,.047,.29,0,0,pi*.5)
    k.lamp(sign===1?0xffdda3:0xf64326,x+sign*1.347,y+.617,z+.212,.146,.17,.077)
  }
  for(let i=0;i<13;i++)k.box(0x251f29,x+(i-6)*.131,y+.655+.094*(i%2),z+.21,.13,.094,.042)
  k.lamp(0xffc45a,x,y+1.329,z,.583,.199,.188)
  const [a,b,c]=stage.points.actor
  microphone(k,room,a-.211,b,c+.354)
}
function scooter(k){
  const gold=0xb68146,dark=0x291e21
  k.box(0xe5a51b,0,.224,0,1.12,.112,.24)
  for(const x of [-.52,.52]){
    k.rod(dark,x,.148,0,.296,.29,.296,0,0,pi/2)
    k.rod(0xb7a783,x,.148,.154,.128,.03,.128,0,0,pi/2)
  }
  k.rod(0xf2bc33,-.486,.796,0,.088,1.126,.088,0,-.104)
  k.rod(dark,-.431,1.34,0,.073,.64,.073,0,0,pi/2)
  k.ball(gold,.114,.781,0,.597,.748,.523)
  k.ball(gold,.045,1.23,0,.684,.574,.638)
  for(const s of [-1,1]){
    k.flare(gold,.047+.232*s,1.488,0,.181,.235,.136,0,-s*.289)
    k.ball(0x311a1b,.044+.153*s,1.292,.275,.065,.096,.07)
    k.rod(gold,.121+.134*s,.454,0,.152,.421,.152,0,s*.14)
    k.ball(gold,.106+.167*s,.35,.04,.181,.146,.268)
    k.rod(gold,-.203,1.065,.148*s,.142,.578,.142,0,.694)
    k.ball(gold,-.406,1.288,.216*s,.154,.223,.171)
    k.rod(0xf0b86a,.039+.29*s,1.138,.303,.024,.32,.024,0,pi/2+s*.137)
  }
  k.ball(0x56352a,.05,1.171,.32,.113,.067,.071)
  k.rod(gold,.476,.814,0,.099,.621,.097,0,-.561)
  k.ball(gold,.643,1.117,0,.124,.159,.132)
}
export function mainStage(){
  const k=new Kit(),animal=new Kit(),scene=new Scene(),prop=new Group()
  const actor={...mark(stage.points.actor),variant:0,seatLOD:0,yaw:pi-.17,stageRole:'m'}
  const singer={...mark(stage.points.entrance),variant:1,seatLOD:0,yaw:pi+.33,stageRole:'f'}
  const room={scene,actor,singer,prop,extra:[],visitors:[actor,singer],
    dispose(){
      k.dispose();animal.dispose();hall.dispose()
      for(const mesh of room.extra){
        mesh.geometry.dispose();mesh.material.map?.dispose();mesh.material.dispose()
      }
      scene.clear()
    }}
  scene.background=new Color(0x110b13)
  scene.add(new HemisphereLight(0xfff0e2,0xa48ab4,1.04))
  const lamp=(at,color,power,r)=>{const l=new PointLight(color,power,r,2);l.position.fromArray(at);scene.add(l)}
  stage.lights.forEach((v,i)=>lamp(v,[0xffd5a4,0xf5ebff,0xa0bcff][i],[48,45,38][i],11))
  lamp([-.68,3.152,.49],0xffe6c6,17,7.3)
  lamp([0,5.126,12.369],0xffc186,53,16)
  const hall=new Kit()
  auditorium(hall,room)
  hall.finish(scene)
  theatre(k,room)
  scooter(animal)
  k.finish(scene);animal.finish(prop);scene.add(prop);prop.visible=false
  singer.offstage=true
  printAll(room)
  return room
}
