import {display} from './retail-fixtures.js'
import {pi,cream,pine,ink,demo,pivot,rail,sides,walnut,oak} from './collection-kit.js'
import {painting} from './collection-art.js'

function moose(room,f,x,z,scale,stag,pair){
  const coat=stag?0x62402d:0x91694a,neck=stag?0x54382a:0x7d5539
  const tawny=0xbf9168,brown=0x513425,antler=0xdbb984
  const angle=stag?.129:-.274
  const c=Math.cos(angle),s=Math.sin(angle)
  const local=kind=>(paint,u,y,v,w,h,d,ry=0,rz=0,rx=0)=>pair[kind](paint,
    x+scale*(c*u+s*v),scale*y,z+scale*(c*v-s*u),scale*w,scale*h,scale*d,angle+ry,rz,rx)
  const a={rod:local('rod'),ball:local('ball')}
  {
    a.ball(coat,0,1.355,0,.859,.932,1.917)
    a.ball(coat,0,1.271,-.636,.792,.847,.943)
    a.ball(neck,0,1.493,.481,.884,.939,1.153)
    a.ball(neck,0,1.818,.651,.646,.579,.851,0,0,-.416)
    a.ball(brown,0,1.412,-1.063,.139,.328,.177,0,0,.122)
    for(const s of sides)for(const step of sides){
      const offset=s*step*.064,q=step*.634
      a.ball(coat,s*.293,1.003,q+offset,.314,.773,.506,0,0,-step*.23)
      a.rod(tawny,s*.293,.446,q+offset,.136,.773,.137,0,0,.012)
      a.ball(coat,s*.293,.533,q+offset,.182,.193,.206)
      a.ball(ink,s*.293,.079,q+.054+offset,.182,.161,.251)
    }
  }
  const head=pivot(room,f,'Два лося · '+(stag?'рога':'лесная тропа'),
    x+.661*Math.sin(angle)*scale,.281+1.736*scale,z+.661*Math.cos(angle)*scale,a=>{
      a.ball(neck,0,.082,.192,.644,.604,.965,0,0,-.23)
      a.ball(coat,0,.171,.642,.572,.544,.623,0,0,.439)
      a.ball(coat,0,.015,.864,.506,.426,.639,0,0,.581)
      a.ball(tawny,0,-.129,1.025,.466,.304,.372,0,0,.409)
      a.ball(brown,0,-.088,1.148,.408,.169,.138,0,0,.272)
      a.ball(0x302423,0,-.217,1.132,.349,.037,.081,0,0,.346)
      a.ball(neck,0,-.281,.584,.172,.384,.179,0,0,.213)
      for(const s of sides){
        a.ball(0x241413,.1*s,-.078,1.203,.077,.055,.033)
        a.ball(brown,s*.239,.195,.779,.071,.108,.13)
        a.ball(ink,s*.245,.193,.798,.061,.084,.093)
        a.ball(cream,s*.261,.209,.833,.016,.017,.016)
        a.ball(coat,s*.287,.46,.494,.152,.449,.211,0,-s*.721,-.427)
        a.ball(tawny,s*.301,.469,.553,.081,.323,.126,0,-s*.721,-.427)
        if(!stag)continue
        a.ball(antler,s*.408,.491,.616,.143,.659,.131,0,-s*1.085)
        a.ball(antler,s*.773,.719,.592,.612,.258,.309,0,-s*.643)
        for(let i=0;i<5;i++){
          const u=.558+i*.102,v=.687-.042*i
          const length=.362+.236*Math.sin(i*.773)
          const b=(.314-.157*i)*s
          a.ball(antler,s*u,.716+.069*i,v,.092,length+.066,.102,0,b,-.16)
          a.ball(0xe5ca9d,s*u-b*.151,.749+length*.43+.046*i,v-.029,.042,.101,.047,0,b,-.288)
        }
      }
    })
  head.scale.setScalar(scale)
  const yaw=head.rotation.y+angle
  head.rotation.y=yaw
  return t=>{
    const a=stag?.21:.12
    head.rotation.x=(stag?.032:.145)+a*Math.sin(t*pi)**2
    head.rotation.y=yaw+Math.sin(2*pi*t)*(stag?-.364:.343)
    head.rotation.z=.049*Math.sin(4*pi*t)
  }
}

export function thicket(room){
  const {height:h}=room
  const f=display(room,room.width/2,-.091,-pi/2)
  f.label('aspens',532,267,(g,W,H)=>painting(g,W,H,1),0,h*.5,.082,8.678,h-.476)
  f.box(0x685133,0,.152,1.753,8.76,.303,3.396)
  rail(f,3.478,8.487)
  f.block(0,1.826,8.85,3.672)
  const leaf=[0xc79734,0xd97527,0xdcae4d,0x793d24,0x7d883d]
  for(const s of sides){
    f.box(walnut,s*4.342,h/2,.241,.179,h-.211,.298)
    for(let i=0;i<5;i++){
      const u=s*(2.367+.421*i),v=.6+(i*1.582)%2.493
      const color=i%2?0xd9c7aa:0x554435
      f.rod(color,u,h*.5,v,.113+.019*i,h-.087,.123+.017*i)
      for(let j=0;j<12;j++){
        const angle=(j*2.381)%pi
        f.box(0x362b24,u+.041*Math.cos(angle),.47+j*.33,v+.038*Math.sin(angle),.135,.018*(j%3+1),.124,-angle,.073)
      }
      f.rod(0x5f4631,u-s*.192,2.553,v,.056,1.557,.055,0,s*.276)
      for(let j=0;j<23;j++){
        const a=i*.918+j*2.586
        const reach=.26+Math.min(.62,j*.034)
        f.ball(leaf[(i+j)%5],u-.329*s+.433*Math.sin(a),2.279+reach*2.091+.327*Math.cos(a),
          v+.351*Math.cos(a),.183,.036,.193,a,.42*s,a)
      }
    }
  }
  for(let i=0;i<267;i++){
    const u=(i*1.334)%8.232-4.116,v=.356+(i*.593)%2.991
    f.ball(leaf[i%5],u,.306,v,.108,.022,.074,i)
    if(i%3===0)for(let j=-1;j<=1;j++){
      const h=.14+.083*Math.cos(i)
      f.rod(i%2?0xa78a45:0x626337,u+.053*j,.306+h/2,v,.019,h,.022,i,j*.404)
    }
  }
  for(let i=0;i<14;i++){
    const x=(i*3.175)%8.149-4.153
    f.ball(0x594e43,x,.366,.737+i%4*.731,.292,.215,.227,i)
  }
  let stag,doe
  pivot(room,f,'Два лося · корпус',0,.281,0,pair=>{
    stag=moose(room,f,-1.041,1.428,1,true,pair)
    doe=moose(room,f,1.269,1.751,.836,false,pair)
  })
  doe(0);stag(0)
  demo(room,f,4.619,'Оживить лес',[
    'В зарослях зашуршал капюшон. Лоси замерли. Турист тоже. Первым чихнул турист.',
    'Ветер сорвал три осиновых листа. Два упали на мох, третий уехал на рогах.'
  ],5.7,t=>{stag(t);doe(Math.max(0,(t-.21)/.79))})
}
