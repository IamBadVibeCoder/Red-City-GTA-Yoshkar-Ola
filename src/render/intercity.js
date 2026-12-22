import {coachYard} from './forecourt.js'
import {Wall} from './masonry.js'
import {apron,plane,panel,label,stock,glass,body,ledge,entrance} from './retail-base.js'

const white=0xe7e6db,ruby=0xc42e32,iron=0x46525d,sky=0xb9c9d1,coal=0x18202b

function crossing(w,x,y,d,r,c){
  const pt=(u,v)=>[x+u*r,y+v*r,d]
  for(const [a,b,u,v] of [[-1,0,0,1],[0,1,1,0],[1,0,0,-1],[0,-1,-1,0]])
    w.bar(c,pt(a,b),pt(u,v),r*.126,4)
}

function agency(w,x,width){
  const top=2.724
  w.box(white,x,1.332,.138,width+.184,2.721,.182)
  for(const sign of [-1,1]){
    const center=x+.245*width*sign
    panel(w,23,center,1.348,.247,width*.45,top-.312,0xa4a8aa)
    w.rect(white,center,1.289,.264,width*.46,.082)
    w.box(iron,x+.118*sign,1.274,.299,.052,.588,.059)
  }
  w.rect(white,x,top-.184,.257,width-.13,.066)
  w.box(0x9d958b,x,.056,.42,width+.514,.131,.923)
  w.box(0x353639,x,.129,.591,width-.044,.019,.448)
}

function tourist(g,b,detail){
  for(let i=0;i<4;i++){
    const w=plane(g,b,i,detail),L=w.width
    body(w,b.h,7)
    w.rect(coal,0,1.877,.086,L,3.717)
    const n=i%2?7:2
    for(let k=0;k<n;k++){
      const u=((k+.5)/n-.5)*L
      if(i===3&&k===3)continue
      const width=L/n-.139,raised=i===3&&k<2
      const y=raised?1.925:1.481,h=raised?1.467:2.527
      w.rect(white,u,y,.112,width+.037,h+.111)
      panel(w,(k===5||k===6)&&i===3?23:8+(i*3+k)%8,u,y,.153,width-.106,h-.079,0xbbd8e9)
      if(!raised)w.rect(white,u,1.23,.179,width-.052,.061)
      if(detail&&i===3&&(k===2||k===4)){
        w.rect(white,u,.495,.184,width*.67,.442)
        for(let l=-4;l<=4;l++)w.rect(0xa6a7a5,u+l*.087,.499,.195,.017,.393)
      }
    }
    w.box(0x212b36,0,3.208,.165,L+.47,.974,.486)
    if(detail){
      for(let j=0;j<Math.floor(L/.494);j++){
        const x=-L*.5+.256+j*.494
        for(const y of [2.841,3.575]){
          const a=w.point(x-.119,y,.42),c=w.point(x+.119,y,.42)
          w.batch.quad(0xd0cec7,a,w.point(x,y+.094,.42),c,w.point(x,y-.094,.42))
          w.batch.quad(coal,w.point(x-.057,y,.43),w.point(x,y+.044,.43),
            w.point(x+.057,y,.43),w.point(x,y-.044,.43))
        }
      }
    }
    if(i===3){
      agency(w,0,1.413)
      label(w,0,3.199,.422,L*.925,.553,'Туристско-информационное бюро','#813434',true)
      label(w,3.596,1.899,.196,2.138,.381,'Марийские сувениры','#693737')
    }else if(i===0||i===2){
      label(w,0,3.327,.415,L*.774,.247,'Туристско-','#a53d39')
      label(w,0,3.041,.415,L*.944,.257,'информационное бюро','#a53d39')
    }
  }
}

function seat(w,x,d,n=2){
  const length=n+.15
  for(const k of [-1,1]){
    const edge=x+k*n*.413
    w.box(iron,edge,.24,d,.077,.464,.513)
    w.box(iron,edge,.657,d-.229,.068,.569,.072)
  }
  for(const k of [-1,0,1]){
    w.box(0xa47049,x,.467,d+k*.169,length,.063,.151)
    w.box(0xba8655,x,.711+k*.145,d-.226,length,.13,.06)
  }
}

function stand(g,o,detail){
  const w=new Wall(g.use('venue'),o.x,o.z,o.angle)
  Object.assign(w,{g,detail})
  const glass=new Wall(g.use('walkGlass'),o.x,o.z,o.angle)
  const frame=0x577389
  const p=(u,y,v)=>w.point(u,y,v)
  const lo=w.point(-2.611,0),hi=w.point(2.611,0)
  g.use('paving').strip(0xe4ddca,lo[0],lo[2],hi[0],hi[2],2.676,-.013,3.718)
  glass.rect(0x496777,0,1.23,-1.117,4.717,2.187)
  for(const k of [-1,1]){
    w.cylinder(frame,k*2.365,0,-1.113,.065,2.418,.062,5)
    w.cylinder(frame,k*2.365,0,1.103,.065,2.418,.062,5)
    const x=k*2.366
    glass.batch.quad(0x446a81,p(x,.265,-1.108),p(x,.265,.379),p(x,2.361,.379),p(x,2.361,-1.108))
    w.box(frame,x,2.344,0,.088,.138,2.406)
  }
  const cap=v=>2.613-.159*v*v
  for(let j=0;j<4;j++){
    const a=1.285*(j*.5-1),b=a+.6425
    w.batch.quad(0x94a8b1,p(-2.506,cap(a),a),p(-2.506,cap(b),b),
      p(2.506,cap(b),b),p(2.506,cap(a),a))
    if(detail)for(const x of [-2.496,0,2.496])w.bar(iron,[x,cap(a),a],[x,cap(b),b],.058,4)
  }
  for(const k of [-1,1])w.box(frame,0,2.355,k*1.262,5.167,.137,.092)
  if(detail){
    seat(w,0,-.725,3.836)
    const side=o.ref%2?1:-1
    w.box(0x5b6266,-1.876*side,.276,-.691,.307,.562,.386)
    w.box(0x2a2926,-1.876*side,.564,-.691,.264,.021,.347)
    w.box(0xe6b72d,1.412*side,2.056,1.147,1.762,.57,.073)
    label(w,1.412*side,2.055,1.193,1.641,.489,'Платформа '+o.ref,'#805d13')
    const [x,,z]=w.point(1.412*side,0,1.102)
    g.sign('Платформа '+o.ref,x,2.055,z,w.sin,-w.cos,1.664,.486,'#805d13')
    label(w,-2.241*side,2.184,1.184,.352,.32,String(o.ref),'#1c344b')
  }
}
// Raised lettering on the roof frame. The two words sit either side of
// the republic's badge, with a transparent gap between individual strokes.
const strokes={
  А:'004880 2464',В:'00086887856404 6483816000',Т:'0888 4840',О:'206082866828060220',
  К:'0008 0288 3480',З:'06286887856424 648381602002',Л:'00288880',Й:'0008 0088 8880',
  Ш:'08008088 4840',Р:'00086887856404','-':'0464'
}
function raised(w,name,u,y,width){
  const pitch=width/name.length
  for(const [j,glyph] of [...name].entries()){
    const x=u+pitch*(j-(name.length-1)/2)
    const point=(a,b)=>[x+(.078*pitch)*(a-4),y+.096*(b-4),.214]
    for(const segment of strokes[glyph].split(' '))for(let i=2;i<segment.length;i+=2)
      w.bar(ruby,point(segment[i-2],segment[i-1]),point(segment[i],segment[i+1]),.081,4)
    if(glyph==='Й')w.bar(ruby,[x-.113,y+.531,.214],[x+.113,y+.531,.214],.065,4)
  }
}
function cladding(w,center,span,h){
  w.box(0xd0d0cf,center,h*.5,.204,span,h,.164)
  w.box(0x9b958c,center,.217,.254,span,.434,.108)
  w.box(0x777e81,center,h-.079,.277,span,.132,.066)
  if(!w.detail)return
  const n=Math.ceil(span/.873)
  for(let i=0;i<n;i++)w.rect(0xb9baba,center+span*(i/n-.5),h*.5,.291,.024,h)
}
function terminalPortal(w,u,span,top,front=false){
  const bottom=3.331
  w.box(ruby,0,(bottom+top)*.5,.049,w.width,top-bottom,.282)
  const n=Math.max(2,Math.round(span/2.184))
  glass(w,u,.099,span,.092,bottom,n,0xa6c8da)
  for(let i=0;i<=n;i++){
    const x=u+span*(i/n-.5)
    w.rect(white,x,1.681,.147,.147,3.379)
  }
  for(const y of [.23,1.366,2.423,3.356])w.rect(white,u,y,.154,span,.093)
  if(w.detail){
    w.rect(0xcc5956,0,4.012,.195,w.width,.026)
    w.rect(0xcc5956,0,5.079,.195,w.width,.018)
    w.rect(0x858f97,0,top-.111,.199,w.width,.123)
  }
  if(front){
    for(let j=-3;j<=3;j++)w.box(iron,j*3.165,top+.486,.034,.074,1.04,.095)
    w.box(iron,0,top+.137,.081,22.07,.064,.073)
    for(const k of [-1,1]){
      crossing(w,k*10.199,top+.742,.198,.629,ruby)
      crossing(w,k*10.199,top+.742,.206,.323,ruby)
    }
    w.box(white,0,top+1.013,.145,1.762,2.083,.136)
    w.rect(0x325379,0,top+1.017,.224,1.154,1.664)
    crossing(w,0,top+1.033,.277,.494,white)
    for(let i=-1;i<=1;i++)w.box(0xd3a341,i*.254,top+2.251,.13,.195,i===0?.493:.367,.172)
    if(w.detail){
      raised(w,'АВТОВОКЗАЛ',-5.276,top+.717,7.521)
      raised(w,'ЙОШКАР-ОЛА',5.273,top+.717,7.521)
    }else{
      label(w,-5.205,top+.713,.167,7.387,.925,'Автовокзал','#b6262c',true)
      label(w,5.115,top+.713,.167,7.424,.925,'Йошкар-Ола','#b6262c',true)
    }
  }
}
function coach(g,b,detail){
  for(let i=0;i<4;i++){
    const w=plane(g,b,i,detail,'venue'),L=w.width,h=b.h
    body(w,h,2)
    if(i===3){
      terminalPortal(w,1.061,L-2.219,h,true)
      cladding(w,-L*.5+2.344,4.728,h)
      if(detail){
        for(let j=0;j<3;j++){
          const x=-L*.5+.851+1.14*j
          w.box(0x9c9b95,x,2.067,.539,.81,.62,.528)
          w.ring(0x525451,x,2.067,.811,.25,0,9)
          w.ring(0x858581,x,2.067,.817,.151,0,8)
        }
        w.g.sign('4А',...w.point(-L*.5+.503,4.271,.314),-w.sin,w.cos,.78,.431,'#27569d')
      }
    }
    else if(i===0||i===2){
      const k=i===0?-1:1
      terminalPortal(w,k*7.847,L-15.862,h)
      w.box(0xaeb9bf,-k*10.506,h*.5,.151,15.954,h,.157)
      if(i===2)cladding(w,L*.5-3.816,7.838,h)
      for(let j=0;j<4;j++){
        const u=(4.789+j*3.74)*-k
        w.rect(white,u,2.015,.247,1.76,2.384)
        panel(w,8+i+j,u,2.015,.266,1.59,2.205)
        w.rect(white,u,2.015,.283,.091,2.191)
      }
    }else{
      for(let j=-2;j<=2;j++)glass(w,j*4.021,.067,2.78,1.278,3.51,2)
    }
  }
  if(detail)for(const d of b.doors){
    const p=d.retailEntry?.p||d
    const w=new Wall(g.use('details'),p.x,p.z,Math.atan2(-p.nx,p.nz))
    Object.assign(w,{g,detail})
    entrance(g,d,true)
    ledge(w,0,2.31,7.882,3.708,sky)
    for(let i=-4;i<=4;i++)w.box(0x707c89,i*.801,3.777,2.312,.023,.24,.036)
    if(!d.extra)label(w,0,3.121,.369,3.831,.542,d.tenants[0].name,'#b02f2a')
    else{
      w.box(0x9f9e96,0,.053,.973,7.353,.138,1.996)
      w.box(0xc8c6b8,0,.096,1.768,7.398,.081,.217)
      for(const depth of [.282,1.658]){
        w.bar(iron,[-8.724,.855,depth],[-3.525,1.002,depth],.033,5)
        w.bar(iron,[-8.724,.515,depth],[-3.525,.662,depth],.029,5)
        for(let i=0;i<4;i++)w.cylinder(iron,-8.71+1.723*i,0,depth,.036,.86+i*.049,.036,5)
      }
      w.batch.quad(0xaba9a4,w.point(-8.79,.019,.212),w.point(-8.79,.019,1.769),
        w.point(-3.578,.151,1.769),w.point(-3.578,.151,.212))
      seat(w,5.836,.621,2.092)
    }
    for(const k of [-1,1])w.ring(0xffc42c,k*.453,1.572,.322,.087,0,7)
  }
  coachYard(g,b,detail)
  for(const o of g.world.sites.coachStands)stand(g,o,detail)
}

function fuel(g,b,detail){
  for(let i=0;i<4;i++){
    const w=plane(g,b,i,detail),L=w.width
    body(w,b.h,2)
    w.box(0x206b53,0,3.307,.109,L+.242,.646,.299)
    w.rect(ruby,0,2.842,.103,L,.168)
    if(i===0){
      stock(w,0,.081,L,.425,2.641,0)
      agency(w,0,1.361)
      label(w,0,3.339,.271,4.012,.511,'Татнефть','#206546',true)
      // Pump cabinets are against the northern edge of this one-lane site.
      const W=18.538,U=5.141
      w.box(0x757b77,U,4.541,1.016,W,.441,7.079)
      w.box(0xd4d3c7,U,4.819,1.047,W+.085,.383,7.11)
      w.box(0x206b53,U,4.939,4.622,W+.085,.168,.077)
      w.box(ruby,U,4.645,4.622,W+.085,.077,.077)
      const green=0x165740
      label(w,10.09,4.939,4.68,3.519,.362,'Татнефть','#206546',true)
      for(const x of [-2.77,2.741,8.885,13.079]){
        w.box(0xb9bcb7,x,2.147,.188,.31,4.401,.314)
        if(x<3)continue
        w.box(0x485156,x,.098,.154,.894,.199,.636)
        w.box(white,x,.877,.154,.818,1.411,.598)
        w.box(green,x,.369,.154,.837,.413,.607)
        w.box(ruby,x,1.829,.154,.876,.068,.625)
        w.box(green,x,1.676,.154,.886,.242,.629)
        w.rect(coal,x,1.172,.46,.747,.793)
        w.box(green,x,3.074,.167,.631,.644,.577)
        label(w,x,3.074,.472,.596,.591,x<11?'1':'2','#165740')
        if(!detail)continue
        w.rect(0xbee3d0,x,1.437,.465,.362,.151)
        w.rect(iron,x,1.439,.47,.353,.028)
        w.ring(0xe4bd7d,x,1.287,.469,.071,.036,8)
        for(const k of [-1,1]){
          const u=x+k*.285
          label(w,u,1.692,.499,.231,.169,k<0?'92':'95',k<0?'#2660a4':'#25875d')
          w.rect(k<0?0x2660a4:0x25875d,u,1.235,.479,.085,.276)
          w.bar(coal,[u,1.179,.493],[u+k*.114,.339,.396],.022,4)
          w.bar(coal,[u+k*.114,.339,.396],[u,.271,.417],.022,4)
        }
        w.box(0xe6e1d6,x,4.273,2.683,3.146,.107,.316)
      }
      if(detail){
        const [x,,z]=w.point(6.874,0,4.641),[u,,v]=w.point(15.521,0,4.641)
        g.use('stripes').strip(0xe9e1d4,x,z,u,v,.107,.026,4.18)
      }
    }
  }
}

export function intercity(g,b,detail){
  const build={coach,tourist,fuel,kiosk:tourist}[b.branch]
  if(!build)return false
  g.use('plain').horizontal(0x828684,b,b.h)
  apron(g,b,detail)
  build(g,b,detail)
  return true
}
