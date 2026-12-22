import {Wall} from './masonry.js'
import {retailTile} from './retail.js'
import {random} from './mesh.js'

// Local coordinates of the eastern end of the ground floor. The rest
// of the block keeps its residential windows and the separate grocery.
export function lebedeva(g,d,detail){
  const {x,z,nx,nz}=d,wall=new Wall(g.use('plain'),x,z,Math.atan2(-nx,nz))
  const rand=random(721329),jade=0xc4e6df
  const label=(title,u,y,out,w,h,bg,ink)=>{
    const [X,,Z]=wall.point(u,y,out)
    g.sign(title,X,y,Z,nx,nz,w,h,bg,ink)
  }
  const left=-10.396,right=4.52,w=right-left,u=(left+right)*.5
  wall.box(jade,u,1.635,.093,w,3.257,.181)
  wall.rect(0xe0b097,u,.152,.19,w,.291)
  wall.box(0xdad7ca,u,3.204,.412,w+.117,.203,1.015)
  wall.box(0x9c9b8e,u,3.324,.448,w+.153,.064,1.113)
  wall.rect(0x444044,0,1.576,.202,1.271,2.973)
  wall.rect(0x12438a,0,1.233,.217,1.267,2.273)
  if(!detail)return
  wall.rect(0x1d51a0,.013,1.218,.222,1.184,2.148)
  for(const a of [-.559,.577])wall.rect(0x234f81,a,1.22,.224,.011,2.081)
  wall.box(0x9b9f9e,-.168,1.212,.302,.027,.497,.033)
  wall.rect(0xd4e0de,-.171,1.209,.32,.014,.486)
  for(const y of [1.01,1.423]){
    wall.box(0xa6adad,-.168,y,.263,.049,.048,.077)
    wall.rect(0xaaaaa8,-.211,y,.228,.029,.038)
  }
  for(const y of [.24,.931,2.17])wall.box(0x23457d,.593,y,.234,.038,.123,.039)
  for(let i=0;i<36;i++){
    const x=rand()*1.08-.54,y=.118+rand()**3*1.781
    wall.rect(i%3?0x395c89:0x1f447c,x,y,.225,.017+rand()*.028,.007+rand()*.036)
  }
  for(let i=0;i<4;i++){
    const y=.047+.071*i
    for(let a=left+(i%2?.13:0);a<right-.254;a+=.261){
      if(a>-.86&&a<.636)continue
      wall.rect([0xbe8a72,0xc79986,0xd3987c][Math.floor(rand()*3)],a+.126,y,.196,.252,.062)
    }
  }
  for(let i=0;i<9;i++){
    const a=-2+i*.5
    for(let j=0;j<2;j++)wall.box((i+j)%3?0x948778:0x9c9284,a,.047,.439+j*.491,.496,.096,.486)
  }
  for(const x of [-2.034,-5.382,-8.468]){
    const a=x-.733,b=x+.733,l=.742,h=2.515
    wall.rect(0x818682,x,1.655,.194,1.636,2.008)
    g.use('retail').quad(0xc8cac4,wall.point(a,l,.201),wall.point(b,l,.201),wall.point(b,h,.201),wall.point(a,h,.201),
      retailTile(x===-8.468?12:10),.764)
    for(const k of [a,x,b])wall.box(0xd4d3c8,k,1.628,.221,.067,1.846,.056)
    for(const t of [l,1.503,h])wall.box(0xe7e5df,x,t,.221,1.536,.062,.059)
    wall.box(0xbdbab1,x,2.57,.246,1.625,.147,.14)
    wall.box(0xddd8cd,x,.651,.261,1.689,.071,.202)
    wall.rect(0x99a59f,x,.591,.201,1.681,.047)
  }
  // Soffit joints, boxed sign backing, doorbell and a small wall camera.
  for(let a=left;a<right;a+=.244)
    wall.box(0xb3b6b0,a,3.102,.546,.011,.013,.719)
  wall.rect(0xb6b0ae,u,3.19,.924,w,.011)
  wall.box(0xada7a9,0,2.732,.234,2.379,.619,.056)
  wall.rect(0x524e4f,0,2.563,.266,1.287,.391)
  label('WILDBERRIES',0,2.811,.284,2.23,.399,'#544f50')
  wall.box(0x84407b,-.91,1.828,.231,.366,.382,.078)
  label('WB',-.91,1.841,.276,.338,.287,'#772467')
  label('10 – 21',-.91,1.564,.212,.301,.104,'#edeae1','#45284b')
  wall.box(0xefe9e6,2.146,2.491,.205,1.075,.271,.038)
  label('ул. Лебедева',2.021,2.487,.228,.775,.225,'#1d4e84')
  label('29',2.529,2.487,.229,.211,.228,'#eeeeed','#18427a')
  wall.box(0xbdbcb0,-1.246,2.927,.262,.111,.169,.162)
  wall.box(0x343338,-1.247,2.91,.356,.072,.077,.037)
  wall.box(0x5f6065,-.658,1.349,.221,.055,.12,.064)
  wall.rect(0xddd8cb,-.658,1.359,.261,.027,.043)
  wall.box(0xceccc4,-6.926,2.217,.382,.788,.529,.446)
  for(let i=0;i<16;i++)wall.rect(0x7d7e76,-7.226+.026*i,2.201,.608,.016,.382)
}
