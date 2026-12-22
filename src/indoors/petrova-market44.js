import {desk,display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {text} from './press.js'
const white=0xefece7,coal=0x28272a,chrome=0x88868a,leaf=0x4e6638,turn=Math.PI/2

// В реальном тамбуре три аппарата. Игровую выдачу обслуживает сотрудник
// «Пятёрочки», за терминалом остаётся свободное место для очереди.
export function locker(r){
  const back=display(r,0,-r.depth*.5)
  desk(r,0x514536,white,2.218)
  plaque(back,0,2.094,.139,2.211,.648,'5Post',0x514536,'ВЫДАЧА ЗАКАЗОВ',true)
  const f=display(r,1.661,r.zCounter+.459,-.247)
  f.block(0,.172,1.046,.609)
  f.box(0x302a27,0,1.068,.174,1.032,2.137,.586)
  f.box(0xb5996f,0,1.098,.478,.937,1.981,.028)
  for(const s of [-1,1]){
    let y=.1
    for(const h of [.347,.294,.202,.187,.281,.206,.15,.168,.168]){
      const v=y+h*.5,u=s*.231
      f.box(0x403633,u,v,.497,.455,h-.006,.016)
      if(s===1&&y>1.1&&y<1.6){
        f.box(coal,u,v,.514,.264,h-.032,.034)
        if(h>.25){
          f.lamp(0x61716e,u,v,.537,.216,.134,.012)
          f.lamp(0xc0c6b7,u,v+.028,.549,.127,.013,.008)
        }else f.box(0x131313,u,v,.544,.148,.061,.041)
      }
      y+=h
    }
  }
  const bank=display(r,-r.width*.5+.036,.055,turn)
  bank.block(0,.457,1.764,.923)
  bank.box(coal,0,1.12,.39,1.695,2.242,.736)
  bank.box(0xffda19,-.419,1.115,.714,.812,2.176,.274)
  bank.box(coal,-.41,1.293,.859,.517,.532,.042)
  bank.lamp(0x5a686e,-.41,1.303,.891,.465,.456,.023)
  bank.box(0xfaf3d9,-.41,1.027,.952,.529,.042,.237)
  for(const y of [.688,.836,1.681])bank.box(coal,-.428,y,.86,.393,.061,.037)
  bank.label('yellow-terminal26',236,93,(ctx,W,H)=>{
    ctx.fillStyle='#ffde20'
    ctx.fillRect(0,0,W,H)
    text(ctx,'Т-БАНК',W*.5,H*.525,W*.85,'bold 54px Arial','#242424')
  },-.419,1.963,.861,.762,.291)
  bank.box(white,.432,.451,.737,.736,.884,.247)
  bank.lamp(0x8dd5cd,.432,1.639,.783,.732,.067,.174)
  bank.box(0x627471,.432,1.24,.832,.68,.641,.062)
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const tone=[0x969bdc,0x98b952,0xd18e94,0xedece2,0xf2bc68][(i+j*2)%5]
    bank.ball(tone,.175+.129*i,.939+j*.117,.875,.122,.11,.08)
  }
  bank.box(coal,.466,.371,.884,.338,.317,.113)
  plaque(bank,.426,1.816,.836,.721,.257,'ИГРУШКИ',0x336c6c)
}

function coffee(r){
  const f=display(r,-r.width*.5+.037,1.717,turn)
  f.block(0,.342,.811,.688)
  f.box(coal,0,1.082,.349,.794,2.172,.683)
  f.box(0x545754,0,1.415,.692,.559,.574,.042)
  f.lamp(0xc5cbbc,0,1.446,.718,.464,.35,.013)
  f.box(0x1b1716,0,.919,.707,.561,.323,.064)
  f.box(chrome,0,.774,.749,.567,.041,.18)
  f.box(0xa6c22f,-.21,.388,.701,.37,.693,.036)
  f.box(0xa6c22f,.211,.174,.694,.377,.274,.023)
  f.flare(white,0,.879,.766,.132,.172,.137)
  f.box(0xb4c933,0,2.074,.607,.771,.24,.209)
  plaque(f,0,2.058,.726,.601,.191,'КОФЕ',0x373238)
}

export function ozonDesk(r){
  const {depth:d,zCounter:z,height:h,width:w,kit:k}=r
  const rear=display(r,0,-d*.5)
  const panel=0x303338
  rear.box(panel,-.176,h*.468,.101,2.815,h*.938,.195)
  plaque(rear,-.174,2.255,.238,1.736,.483,'OZON',panel,'',true)
  rear.box(0xcbbcaa,-2.14,1.068,.055,1.021,2.138,.108)
  for(let i=0;i<6;i++)rear.box(0x423e3d,-2.14,.316+i*.296,.12,1.003,.034,.019)
  for(let i=0;i<12;i++)
    rear.box(i%2?0x494950:0x303036,1.276+i*.088,1.064,.179+.058*(i%2),.093,2.131,.09)
  for(let i=0;i<10;i++)rear.box(white,1.727+i*.092,.454,.205,.078,.658,.185)
  rear.box(0xd2d4d1,2.141,.88,.205,1.191,.061,.348)
  for(const part of [[-.654,z+.046,-.583,1.025],[.421,z+.304,0,1.36]]){
    const [x,y,a,l]=part,b=display(r,x,y,a)
    b.block(0,0,l,.613)
    b.box(0xb99874,0,.532,0,l,1.037,.602)
    b.box(white,0,1.065,0,l+.016,.052,.638)
    b.box(0xd0c7ba,0,.056,0,l,.104,.626)
    for(let i=0;i<16;i++)b.box(0xa78a6f,(i-7.5)*l/16,.569,.308,.011,.926,.009)
  }
  k.box(coal,.481,1.12,z+.297,.337,.061,.194)
  k.box(coal,.481,1.283,z+.237,.271,.283,.031)
  k.box(panel,-.167,1.143,z+.137,.18,.11,.152)
  k.box(0x1974c8,w*.5-.056,h*.5,.786,.078,h,3.073)
  const x=w*.5-.618
  r.block(x,z+.223,1.163,1.817)
  k.box(white,x,1.145,z-.61,1.137,2.29,.073)
  for(const s of [-1,1])k.box(white,x+.55*s,1.128,z+.27,.061,2.281,1.738)
  for(let i=0;i<12;i++)k.box(i%2?0x353c47:0x474e59,x+(i-5.5)*.084,1.148,z+1.069+.045*(i%2),.087,2.23,.093)
  k.box(0x6e7378,x,2.269,z+1.076,1.151,.048,.045)
  r.block(-w*.5+.34,z+.388,.712,1.827)
  k.box(white,-w*.5+.341,.945,z+.378,.672,.089,1.817)
  for(const f of [-1,1])k.box(white,-w*.5+.352,.458,z+.379+f*.79,.604,.917,.069)
  coffee(r)
  const seat=w*.5-.456
  r.block(seat,2.19,.537,.538)
  k.rod(white,seat,.466,2.19,.511,.071,.511)
  for(let i=0;i<3;i++){
    const a=2*Math.PI*i/3
    k.rod(0xbea58a,seat+Math.cos(a)*.168,.218,2.19+Math.sin(a)*.168,.043,.436,.043)
  }
}

// Узкая полка с шахматным расположением горшков закреплена у стены
// напротив витрин. Выдвигать её к столику нельзя из-за места для стула.
function lavash(r){
  const w=r.width,h=r.height
  const p=display(r,w*.5,0,-turn)
  p.box(0x302e2e,0,h*.5,.051,r.depth-.032,h,.079)
  p.block(0,.224,1.396,.435)
  for(let i=0;i<6;i++){
    const y=.171+i*.424,s=i%2?-1:1
    p.box(white,s*.061,y,.252,1.417,.043,.324)
    if(i===5)continue
    for(const dir of [-1,1])p.box(white,dir*.606+s*.096,y+.211,.258,.028,.393,.313)
    for(const x of i%2?[.07,.434]:[-.368,.123]){
      p.flare(white,x,y+.104,.273,.151,.169,.15)
      for(let j=-2;j<=2;j++){
        const c=j%2===0?leaf:0x345629
        p.ball(c,x+.052*j,y+.271,.277,.058,.244,.079,0,-j*.343)
      }
    }
  }
  for(const s of [-1,1]){
    const rail=display(r,s*(w*.5-.814),1.221,-s*turn)
    rail.box(coal,0,h-.061,0,3.763,.073,.038)
    for(let i=-2;i<=2;i++){
      const u=i*.767
      rail.rod(coal,u,h-.153,0,.101,.153,.102,0,0,.265)
      rail.lamp(0xffefd4,u,h-.227,-.023,.085,.016,.082,0,0,.265)
    }
    const a=display(r,-w*.5,0,turn)
    a.box(coal,s*3.71,2.211,.181,1.386,.866,.095)
    a.box(0x32383e,s*3.71,2.211,.236,1.303,.789,.021)
    for(const j of [0,1]){
      const x=s*(1.223+j*.976),y=j===0?1.897:.976
      p.box(0xb99572,x,y,.113,.544,.647,.022)
      p.box(white,x,y,.128,.518,.611,.013)
      p.rod(0x8d4227,x,y,.159,.349,.036,.348,0,0,turn)
      for(let i=-1;i<=1;i++)p.box(i===0?0xc04934:leaf,x,y+i*.052,.182,.318,.04,.019)
    }
  }
}

function offices(r,house){
  const rear=display(r,r.width*.5-.037,-.428,-turn)
  const tone=house?0x465059:0xad8041
  plaque(rear,0,2.244,.134,2.326,.297,house?'КВАРТИРЫ':'ПРОЕКТЫ ДОМОВ',tone)
  for(let i=-1;i<=1;i++){
    const x=i*.771
    rear.box(white,x,1.524,.083,.695,.954,.093)
    rear.box(0x8b9b9d,x,1.682,.14,.609,.495,.017)
    rear.box(0xe4c893,x-.076,1.64,.155,.368,.312,.019)
    rear.box(0x998e88,x+.183,1.596,.157,.157,.222,.017)
    for(const s of [-1,1])rear.box(0x6a7579,x-.078+.089*s,1.703,.166,.078,.099,.009)
    for(let j=0;j<5;j++)rear.box(j?chrome:tone,x,1.371-j*.061,.137,.541-.061*(j%3),j?.015:.039,.014)
  }
}

export function marketDetails(r){
  const key=r.tenant?.petrovaUnit
  if(key==='lavash29')lavash(r)
  if(key==='house29'||key==='fav29')offices(r,key==='house29')
  if(key==='smoke29'||key==='time26'){
    const warm=key==='smoke29'
    const k=r.kit,w=r.width,d=r.depth
    for(const s of [-1,1]){
      if(warm)k.box(0x543726,s*(w*.5-.036),.562,0,.057,1.121,d-.094)
      else{
        const x=s*1.169,z=r.zCounter-.078
        k.box(coal,x,1.681,z,.583,1.379,.563)
        for(let i=0;i<4;i++){
          const y=1.169+i*.304
          k.box(0x877967,x,y,z+.285,.527,.027,.058)
          k.lamp(0xffefe3,x,y+.033,z+.297,.498,.009,.023)
          for(let j=-2;j<=2;j++)k.box([leaf,chrome,0x775247][(j+i+3)%3],x+.091*j,y+.141,z+.281,.078,.178,.128)
        }
        k.box(0xddcfba,x,2.367,z,.582,.197,.583)
      }
    }
    const front=display(r,0,r.zCounter)
    if(!warm)plaque(front,0,2.541,.23,2.902,.351,'TIME SMOKE',coal)
    plaque(front,0,.498,.395,1.626,.421,r.tenant.name,warm?0x553727:coal)
  }
}
