import {text,css} from './press.js'
import {rect} from './food-print.js'
import {brass,ivory,steel} from './food-display.js'
import {surface} from './retail-surface.js'
import {display,desk} from './retail-fixtures.js'
import {bouquet} from './retail-flowers.js'

const pi=Math.PI,tau=2*pi
const brow=0x8b5963,cream=0xfff9f0,gilt=0xba9561
const fabric=[
  [0xfffafa,0xe1d7cf,0xfff5ef],[0xfff7df,0xe8c5a6,0xfff8d7],
  [0xffefee,0xe5bfbf,0xfff9f5],[0xf5f7ff,0xd4d8df,0xfffdfb],
]

function dress(mesh,k,x,z,n,displayed){
  const [main,shade,trim]=fabric[n%4]
  const scale=displayed?1:1.074+.028*(n%4)
  const y=displayed?.237:2.085-1.53*scale
  const squeeze=displayed?1:.392
  const count=displayed?48:24
  const point=(color,u,h,v)=>mesh.point(color,...k.point(x+u*squeeze,y+h*scale,z+v))
  const belt=n%2?gilt:trim
  const skirt=(displayed?[.522,.612,.394,.477][n%4]:.451)
  let lower
  // Hem, train, box pleats, waist sash and fitted bodice share a continuous
  // profile. The front neckline dips between the shoulder straps.
  for(const [h,rx,rz,fold,color] of [
    [0,skirt,skirt*.738,1,trim],[.046,skirt*.979,skirt*.727,.99,trim],
    [.065,skirt*.961,skirt*.712,.963,main],[.283,skirt*.834,skirt*.67,.858,main],
    [.717,skirt*.487+.025,.239,.55,main],[.956,.191,.159,.319,shade],
    [1.046,.151,.117,.286,main],[1.058,.159,.122,0,belt],
    [1.095,.157,.125,.02,belt],[1.106,.151,.125,.016,main],
    [1.279,.194,.151,.057,main],[1.356,.195,.123,.032,trim],
    [1.382,.19,.117,0,trim],
  ]){
    const row=[]
    for(let i=0;i<count;i++){
      const a=i*tau/count,b=Math.cos(a),c=Math.sin(a)
      const pleat=Math.sin((displayed?11:7)*a+n*.35+fold*.63)
      const radius=1+fold*(.128*pleat+.051*Math.sin(a*4+n))
      const train=displayed?.228*fold**4*Math.max(0,-c):0
      const V=h>1.3?.052*(c+.32)*Math.cos(6*(a-pi/2)):0
      const lift=.021*fold*(1+Math.sin(4*a+n))
      row.push(point(fold>.4&&pleat<-.48?shade:color,rx*b*radius,h+lift-V,rz*c*radius-train))
    }
    if(lower)mesh.strip(lower,row)
    lower=row
  }
  for(const s of [-1,1]){
    const a=point(trim,s*.133,1.32,.092),b=point(trim,s*.153,1.503,.032)
    const c=point(trim,s*.135,1.521,-.056),d=point(trim,s*.114,1.362,-.088)
    const e=point(main,s*.113,1.327,.098),f=point(trim,s*.114,1.516,.044)
    const g=point(trim,s*.115,1.526,-.029),i=point(main,s*.096,1.35,-.087)
    mesh.quad(a,b,f,e);mesh.quad(b,c,g,f);mesh.quad(c,d,i,g)
  }
  if(displayed){
    k.rod(cream,x,y+1.391,z,.334,.222,.184)
    k.ball(cream,x,y+1.467,z,.388,.133,.216)
    k.rod(cream,x,y+1.554,z,.132,.148,.127)
    k.rod(gilt,x,y+1.636,z,.147,.024,.145)
    k.ball(brass,x,y+1.678,z,.063,.069,.061)
    for(let i=0;i<13;i++){
      const a=pi*.07*i+.221
      k.ball(i%4?ivory:gilt,x+.127*Math.cos(a),y+1.526-.098*Math.sin(a),z+.109*Math.sin(a)+.008,
        .018,.018,.018)
    }
    k.box(belt,x,y+1.086,z+.131,.041,.046,.048)
    for(const s of [-1,1]){
      k.ball(belt,x+s*.05,y+1.079,z+.141,.078,.052,.04,s*.303)
      k.box(belt,x+s*.036,y+1.005,z+.151,.042,.153,.017,0,s*.341,-.318)
    }
  }else{
    const top=y+1.53*scale
    for(const s of [-1,1])k.box(cream,x+s*.071,top-.038,z,.172,.027,.039,0,-s*.397)
    k.rod(steel,x,top+.081,z,.012,.162,.012)
  }
}

function gowns(room,m,s,from,to){
  const k=display(room,s*(room.width/2-.543),(from+to)/2,-s*pi/2)
  const width=to-from,count=Math.floor(width/.425)
  for(const edge of [-1,1]){
    k.rod(steel,edge*width/2,1.946,0,.027,2.273,.027)
    k.box(steel,edge*width/2,2.231,-.227,.039,.037,.471)
    k.rod(steel,edge*width/2,.83,-.212,.023,.441,.023,0,0,pi/2)
  }
  k.rod(steel,0,2.243,0,.047,width+.139,.047,0,pi/2)
  for(let i=0;i<count;i++){
    const x=width*((i+.5)/count-.5)
    dress(m,k,x,0,i+(s<0?2:0),false)
  }
  k.block(0,.026,width+.12,.848)
}

function fitting(room,m,x,z){
  const k=display(room,x,z)
  k.box(cream,0,1.42,.156,2.101,2.793,.128)
  k.box(gilt,0,1.433,.236,1.778,2.539,.048)
  // Frosted silver and a diagonal sheen stand in for the changing-room glass.
  k.label('bride-glass',219,338,(ctx,W,H)=>{
    const grd=ctx.createLinearGradient(0,0,W,H)
    for(const [u,c] of [[0,'#a6917a'],[.274,'#c7c7c4'],[.38,'#eee8e2'],[.42,'#e1ddda'],
      [.56,'#c4c0bd'],[.64,'#dfdcd7'],[.97,'#8e877e']])grd.addColorStop(u,c)
    ctx.fillStyle=grd;ctx.fillRect(0,0,W,H)
    for(let i=0;i<11;i++)rect(ctx,'#faf4e92f',i*19+3,122+i%3*3,14,211)
    rect(ctx,'#f7f2eb2f',0,114,W,5)
  },0,1.419,.263,1.726,2.468)
  for(let s of [-1,1]){
    for(let i=0;i<9;i++)k.ball(0xfff3cf,s*.945,.324+.281*i,.264,.098,.098,.098,0,0,0,false)
    let prev
    for(const [h,size,offset] of [[.038,.44,.038],[.951,.226,.183],[1.115,.21,.203],
      [1.936,.42,.122],[2.811,.622,.114]]){
      const row=[]
      for(let j=0;j<=32;j++){
        const col=j%4<2?0xc1a893:0xe9cfbe
        const x=s*(1.119+offset+size*(j/32-.5)),v=.578+.052*Math.sin(j*pi/2)
        row.push(m.point(col,...k.point(x,h,v)))
      }
      if(prev)for(let i=0;i<32;i++)m.quad(prev[i],row[i],row[i+1],prev[i+1])
      prev=row
    }
    k.box(gilt,s*1.325,1.037,.637,.243,.076,.056)
  }
  for(let i=-3;i<=3;i++)k.ball(0xffe9b7,i*.231,2.732,.262,.097,.097,.097,0,0,0,false)
  k.rod(brass,0,2.826,.595,.041,3.271,.041,0,pi/2)
  k.rod(cream,0,.093,1.061,1.487,.174,1.321)
  k.rod(brass,0,.167,1.061,1.505,.028,1.324)
  k.block(0,.824,3.269,1.718)
}

function stationery(room,x,z){
  const k=display(room,x,z)
  const width=2.895
  k.box(0xdac0a2,0,1.241,.04,width,2.452,.064)
  for(let i=-2;i<=2;i++)k.box(cream,i*.72,1.236,.222,.037,2.42,.401)
  for(let j=0;j<=4;j++)k.box(cream,0,.211+j*.566,.227,width,.057,.408)
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    const x=(i-1.5)*.72,y=.249+.566*j
    if(j===0||j===2&&i%2){
      for(const s of [-1,1]){
        k.ball(cream,x+s*.117,y+.097,.334,.114,.079,.185)
        k.box(0xe4c2b9,x+s*.117,y+.135,.235,.108,.023,.174,0,0,.245)
        k.rod(gilt,x+s*.117,y+.063,.187,.017,.127,.017)
      }
    }else if(j===1||j===3){
      for(const s of [-1,1]){
        const c=[0xb99180,0xe9d7c3,0xeebdb9,0x985665][(i+j)%4],u=x+s*.138
        k.box(c,u,y+.178,.258,.234,.358,.06)
        k.label('marriage-paper'+c,96,148,(ctx,W,H)=>{
          rect(ctx,c,0,0,W,H)
          ctx.strokeStyle=css(0xfff6dc);ctx.lineWidth=2;ctx.strokeRect(7,7,W-14,H-14)
          for(const f of [-1,1]){
            ctx.beginPath();ctx.arc(W*.5+f*10,H*.35,16,0,tau);ctx.stroke()
          }
          text(ctx,'Вместе',W*.5,H*.664,W-22,'bold italic 22px Georgia')
        },u,y+.179,.291,.222,.345)
      }
    }else{
      k.rod(brow,x,y+.138,.29,.327,.276,.281)
      k.rod(gilt,x,y+.278,.29,.342,.052,.312)
      k.box(ivory,x,y+.136,.434,.036,.286,.016)
    }
  }
  k.block(0,.228,width,.483)
}

function seat(room,x,z){
  const k=display(room,x,z,-.483)
  for(const s of [-1,1]){
    for(const a of [-1,1])k.box(brass,s*.388,.247,.332*a,.037,.442,.039)
    k.box(brass,s*.388,.555,0,.047,.236,.743)
    k.box(0xdec4ae,s*.371,.551,0,.118,.24,.662)
  }
  k.box(0xc9a188,0,.399,0,.784,.199,.664)
  k.box(0xe6c6b0,0,.687,-.31,.757,.469,.173,0,0,-.116)
  k.box(0xefd2c1,0,.665,-.173,.392,.351,.161,0,-.14,-.357)
  k.block(0,0,.951,.791)
}

function chandelier(k,x,h,z){
  const lower=h-.79
  k.rod(gilt,x,h-.259,z,.042,.528,.042)
  k.ball(brass,x,lower+.228,z,.154,.181,.154)
  for(let j=0;j<8;j++){
    const a=tau*j/8
    const u=x+Math.sin(a)*.429,v=z+Math.cos(a)*.429
    k.box(gilt,(u+x)*.5,lower+.164,(v+z)*.5,.018,.024,.433,a,0,.271)
    k.rod(brass,u,lower+.157,v,.048,.126,.048)
    k.ball(0xfff2d5,u,lower+.248,v,.091,.156,.091,0,0,0,false)
    k.ball(0xdbd1be,u,lower+.043,v,.066,.132,.066)
  }
}

export function weddingRoom(room){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  const m=surface(room,'Складки ткани и букет')
  const rear=-d/2
  const back=display(room,0,rear+.023)
  desk(room,0xe1c7b1,cream,2.406,true)
  for(let j=0;j<24;j++)k.box(0xefdbc4,(j-11.5)*.095,.547,z+.371,.066,.782,.034)
  k.box(gilt,0,.156,z+.393,2.385,.029,.041)
  bouquet(m,display(room,0,z),.762,1.013,0,6,false)
  for(let i=0;i<3;i++)k.box(i%2?ivory:brow,.252,1.034+.043*i,z+.058,.271,.039,.34,i*.094)
  back.box(0xf7dfd7,0,1.576,.068,3.514,2.998,.128)
  for(const s of [-1,1])back.box(gilt,s*1.732,1.582,.146,.039,2.937,.043)
  back.label('wedding-world',563,148,(ctx,W,H)=>{
    rect(ctx,0xf7dfd7,0,0,W,H)
    text(ctx,'Мир свадьбы',W/2,H*.398,W-43,'italic bold 78px Georgia',brow)
    text(ctx,'ПЛАТЬЯ   •   УКРАШЕНИЯ   •   ОТКРЫТКИ',W/2,H*.824,W-84,'bold 19px Arial',brow)
  },0,2.369,.142,3.143,.827)
  fitting(room,m,-3.726,rear+.038)
  stationery(room,3.619,rear+.094)
  for(const s of [-1,1]){
    gowns(room,m,s,rear+2.059,d/2-.931)
    const x=s*2.502,b=rear+3.546+(s>0?.425:0)
    k.rod(gilt,x,.116,b,1.529,.219,1.488)
    k.rod(cream,x,.219,b,1.547,.062,1.504)
    dress(m,display(room,x,b,-s*.369),0,0,s<0?0:1,true)
    room.block(x,b,1.554,1.532)
    chandelier(k,s*2.562,h,.604)
  }
  seat(room,3.439,d*.239)
  const tx=2.351,tz=d*.263
  k.rod(cream,tx,.52,tz,.774,.049,.774)
  k.rod(gilt,tx,.226,tz,.051,.502,.051)
  k.rod(brass,tx,.036,tz,.608,.046,.608)
  k.box(brow,tx-.06,.557,tz,.252,.031,.331,-.379)
  room.block(tx,tz,.83,.83)
  m.finish()
}
