import {desk,display} from './retail-fixtures.js'
import {monitor,plaque,seat} from './hardware-desk.js'

const ivory=0xf5efe4,coal=0x323234,brass=0xc19a4d,wood=0xb48257
const swatches=[0x3c3938,0xa87545,0xf0e3c2,0x8c4a43,0x616d77,0x746966,0xb3874d,0xc9ccd1]

// Small framing workshop. Each mitred sample is hung as a chevron.
export function frameStudio76(room){
  const {width:w,depth:d,height:h}=room,back=-d*.5
  const rear=display(room,0,back)
  desk(room,0xcab792,ivory,2.532)
  plaque(rear,0,2.336,.068,2.971,.609,'Konica',0x1e678e,'ЦИФРОВОЙ ФОТО ЭКСПРЕСС')
  for(const k of [-1,1]){
    const f=display(room,k*(w*.5-.031),.055,-k*Math.PI/2)
    if(k>0){
      f.box(0xc3bcb0,0,(h+.71)*.5,.019,5.69,h-.73,.033)
      for(let j=0;j<10;j++)for(let i=0;i<12;i++){
        const color=swatches[(i*3+j+(i>>2))%swatches.length]
        const y=.931+j*.211,x=(i-5.5)*.454
        for(const s of [-1,1]){
          f.box(color,x+s*.096,y,.063,.272,.061,.055,0,-s*.762)
          f.box(i%2?brass:ivory,x+s*.096,y+.027,.092,.273,.009,.007,0,-s*.762)
        }
      }
      for(const x of [-.886,-.206,.474])seat(room,w*.5-.498,x,-Math.PI/2,coal)
      f.box(coal,-1.895,.322,.473,1.171,.576,.877)
      f.box(0x302b2a,-1.895,.807,.168,1.174,.642,.219)
      f.block(-1.895,.472,1.171,.877)
    }else{
      f.box(0xe4d8c6,0,.423,.361,3.535,.849,.695)
      f.box(0x9e927f,0,.868,.393,3.588,.06,.755)
      f.block(0,.393,3.588,.755)
      f.box(coal,-.47,1.157,.349,.794,.394,.578)
      f.box(0x515459,-.47,1.357,.349,.813,.076,.598)
      f.box(0x13181a,-.47,1.075,.642,.652,.098,.029)
      f.box(ivory,-.47,1.049,.693,.309,.021,.208)
      f.box(0x64523b,-.47,1.061,.716,.258,.006,.132)
      for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
        f.box(swatches[i+j+3],i*.651,1.951+j*.674,.06,.571,.559,.067)
        f.box(ivory,i*.651,1.951+j*.674,.101,.48,.476,.017)
        f.box(j?0x77989a:0xd8b059,i*.651,1.951+j*.674,.112,.361,.34,.014)
      }
    }
  }
}

const items=[0xd77429,0x57917d,0xb24b3d,0x6878a7,0xd3af46,0x6da8bc,0x915986,0xd78374]
export function paperDesk76(room){
  const {width:w,depth:d}=room,back=-d*.5
  const rear=display(room,0,back)
  const orange=0xa85833
  desk(room,orange,wood,2.287)
  plaque(rear,0,2.41,.061,3.571,.568,'ВОСХОД-МАРИ',0x30794d,'КАНЦТОВАРЫ')
  for(const k of [-1,1]){
    const f=display(room,k*(w*.5-.053),0,-k*Math.PI/2)
    f.box(wood,0,1.432,.042,6.284,2.884,.056)
    f.box(orange,0,.356,.282,6.221,.713,.518)
    f.block(0,.282,6.284,.56)
    for(let i=-2;i<=2;i++){
      f.box(wood,i*1.218,.851,.328,1.192,.234,.548)
      f.box(0x9e7148,i*1.218,.848,.613,.374,.047,.044)
    }
    for(let j=0;j<5;j++){
      const y=1.005+j*.373
      f.box(wood,0,y,.263,6.208,.055,.407)
      for(let i=0;i<20;i++){
        const x=(i-9.5)*.302,h=.23+((j*7+i)%9)*.01,c=items[(i*3+j)%8]
        f.box(c,x,y+h*.5+.027,.213,.266,h,.126)
        f.box(ivory,x-.034,y+h*.464,.284,.121,.064,.017)
        f.box(0xf6df97,x+.041,y-.018,.471,.131,.054,.014)
      }
    }
    const a=display(room,2.152*k,-1.896)
    a.box(orange,0,.402,0,1.4,.777,.777)
    a.box(wood,0,.84,0,1.463,.086,.851)
    monitor(a,.17,.89,0)
    a.block(0,0,1.437,.858)
    seat(room,k*2.159,-1.102,Math.PI,0x393e41)
    const b=display(room,2.444*k,back)
    b.box(wood,0,1.14,.176,1.628,2.262,.326)
    for(let i=-3;i<=3;i++)for(let j=0;j<4;j++)
      b.box(items[(i+2*j+3)%8],i*.213,.878+j*.377,.376,.189,.346,.251)
  }
}

export function studioDecor76(room){
  const {kit:k,profile:p,height:h,depth:d,width:w,zCounter:z}=room
  if(p.code==='bali76'){
    // Satin gold ceiling and the slatted counter from the nail studio.
    for(let n=-9;n<=9;n++)k.box(n%3===0?0xcfb07b:0xc2a36d,.427*n,h-.045,0,.418,.04,d-.05)
    for(const s of [-1,1]){
      const x=s*(w/2-1.42)
      for(let j=0;j<3;j++){
        const at=(j-.55)*1.611
        k.rod(0x8c704a,x,h-.329,at,.016,.571,.016)
        k.ball(0xffedc4,x,h-.62,at,.342,.342,.342)
      }
    }
    for(let i=-18;i<=18;i++)k.box(0xc59d6f,i*.062,.444,z+.415,.047,.712,.022)
  }else if(p.code==='indigo76'){
    const f=display(room,-w*.5+.015,0,Math.PI/2)
    for(let i=0;i<19;i++)f.box(i%2===0?0xb78855:0xd1a775,2.148,.086+i*.147,.062,1.963,.097,.083)
  }else if(p.code==='smooth76'){
    const f=display(room,w*.5-.011,0,-Math.PI/2)
    f.box(0xcdcecc,-2.523,1.225,.059,1.314,2.45,.063)
    f.box(0x687680,-2.523,1.187,.101,1.172,2.331,.064)
    f.box(ivory,-2.884,1.074,.167,.216,.038,.045)
  }
}
