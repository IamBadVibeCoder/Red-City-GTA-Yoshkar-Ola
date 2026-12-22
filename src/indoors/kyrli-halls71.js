import {deck,stairGalleries} from './museum-stairs.js'
import {store} from './mall-display.js'
import {marker} from './essen-displays54.js'
import {shoppingGlass} from './mall-glass.js'
import {print,text} from './press.js'

const both=[-1,1],warm=0xfffaec,pale=0xe9e6de,steel=0x817e79,charcoal=0x363339
const index=t=>(t.level||1)<0?-1:(t.level||1)-1

function wing(r,n,s,units,tone){
  const {kit:k,block,dy}=deck(r,n)
  const {profile:{hall},depth:d,width:w}=r
  const side=w*.5-hall,h=r.balcony.rise-.24,x=s*hall
  const width=Math.min(r.profile.basement?6.038:7.154,(d-3.917)/Math.max(1,units.length))
  const cap=(d-width*units.length)*.5
  block(s*(hall+side*.5),0,side+.085,d)
  k.box(pale,x+s*1.79,h/2,0,.148,h,d)
  k.box(0xe4ddca,x+s*.718,(h+3.095)/2,0,1.599,h-3.088,d)
  for(const a of both){
    const z=a*(d-cap)/2
    k.box(pale,x+s*.098,h*.5,z,.197,h,cap+.012)
    k.box(steel,x-s*.035,.11,z,.067,.219,cap)
    const length=cap/Math.max(1,Math.floor(cap/2.1))
    for(let i=0;i<Math.floor(cap/2.1);i++){
      const centre=z+a*(-cap*.5+length*(i+.5))
      k.box(n<0?0xc1bbb1:0x9ca7ae,x-s*.041,1.754,centre,.037,2.095,length-.14)
      for(const j of [1.357,2.248])k.box(pale,x-s*.082,j,centre,.072,.062,length-.12)
      k.box(pale,x-s*.069,1.754,centre,.068,2.11,.075)
      k.box(tone,x-s*.061,.484,centre,.076,.083,length-.097)
    }
  }
  for(const [j,unit] of units.entries()){
    const z=width*((units.length-1)/2-j)
    store(r,s,z,width,unit,(n+1)*5+j+Number(s>0),dy)
  }
}

function corridor(r,n,tone,titles){
  const {kit:k,dy}=deck(r,n)
  const {profile:{hall},depth:d,balcony:b}=r
  const h=b.rise-.252
  const up=b.flights.find(f=>f.from===dy)
  // These two runs lie entirely outside either landing opening.
  for(const s of both){
    const rail=s*(hall-.846)
    k.box(steel,rail,h-.036,0,.148,.073,d)
    for(let j=0;j<12;j++){
      const z=d*((j+.5)/12-.5)
      k.box(steel,rail,h-.054,z,.671,.097,.638)
      k.lamp(warm,rail,h-.116,z,.627,.034,.588)
    }
    k.box(0xd0c2ae,rail,.012,0,.511,.019,d)
    k.box(tone,rail+s*.347,.013,0,.118,.019,d)
  }
  const lamp=(from,to)=>{
    const count=Math.floor((to-from)/2.31)
    for(let i=0;i<count;i++){
      const z=from+(to-from)*(i+.5)/count
      k.box(steel,0,h-.049,z,.906,.098,.403)
      k.lamp(warm,0,h-.122,z,.862,.055,.384)
    }
  }
  if(up){
    lamp(-d/2,up.end)
    lamp(up.start,d/2)
  }else lamp(-d/2,d/2)
  if(n)marker(r,titles[n+1],0,dy+1.822,d*.5-.086,5.75,.829,Math.PI,tone)
  // Clear of the top of the flight. The fascia faces the landing.
  if(n)marker(r,titles[n+1],0,dy+1.872,-d*.5+.086,5.241,.839,0,tone)
}

function furniture(r,n){
  const {kit:k,block}=deck(r,n)
  const z=r.depth*.5-2.418
  if(n===0)return
  const wood=0x8c634c,velvet=n===2?0x844281:0x367b76
  // Small upholstered furniture display on the far landing.
  k.box(wood,0,.166,z,3.124,.244,.93)
  k.box(velvet,0,.618,z+.342,3.127,.799,.207)
  for(const s of both){
    k.box(velvet,s*1.487,.443,z,.271,.459,.989)
    k.box(0xb8a585,s*.645,.358,z-.137,1.293,.219,.72)
    k.box(wood,s*1.232,.057,z,.112,.113,.742)
  }
  block(0,z,3.321,1.057)
  if(n!==2)return
  for(const s of both){
    k.box(0x28272f,s*3.771,1.452,z+.885,.945,1.981,.14)
    block(s*3.771,z+.885,.979,.189)
    print(r,'cinema-lobby-71',157,271,(c,W,H)=>{
      c.fillStyle='#422158';c.fillRect(0,0,W,H)
      text(c,'СИНЕМА ЭЛ',W/2,44,W-17,'bold 21px Arial','#ffd85b')
      for(let i=0;i<6;i++){
        c.fillStyle=i%2?'#296088':'#657796';c.fillRect(i*27,124-i*9,26,91+i*9)
      }
      c.fillStyle='#fdc163';c.beginPath();c.arc(31,83,19,0,Math.PI*2);c.fill()
      text(c,'КИНОТЕАТР',W/2,247,W-13,'bold 21px Arial')
    },s*3.771,n*r.balcony.rise+1.452,z+.803,.883,1.896,Math.PI,false)
  }
}

export function kyrliHall(r){
  const small=r.profile.code==='festival71',base=small?-1:0,levels=small?2:3
  const children=r.profile.code==='begemot77'
  const titles=children?['','Первый этаж','Второй этаж · Детские магазины','Третий этаж · Спорт и танцы']:
    ['Цоколь · Приёмный пункт','Первый этаж','Второй этаж','Третий этаж · Кинотеатр']
  const paints=children?[0,r.profile.accent,0x317d92,0x48548f]:[0x426979,r.profile.accent,small?0xb23245:0x6a483d,0x754185]
  const b=stairGalleries(r,{
    levels,basement:small,width:2.196,offset:2.248,start:3.481,end:-3.277,steps:small?22:19,
    pale,iron:0x666260,bronze:steel,accent:r.profile.accent,step:0xc2b7aa,slab:0xe9ded2,ceiling:0xf7f6f1,
    titles:titles.slice(1),down:['В цоколь','К выходу','На второй этаж'],
    labels:[r.tenant.name+' · Первый этаж',titles[2]],
    focus(p){
      const n=Math.round((p.ground||0)/this.rise)
      if(!n)return
      this.labels[1]=titles[n+1]
      this.upstairs=r.portals.find(q=>q.tenant&&q.ground===n*this.rise)||this.upstairs
    }
  })
  for(let n=base;n<levels;n++){
    const {kit:k}=deck(r,n)
    const units=r.directory.filter(a=>index(a.tenant)===n)
    const tone=paints[n+1]
    if(n===-1){
      k.box(pale,0,-.116,0,r.width,.232,r.depth)
      for(const s of both)k.box(0xdcd4c9,0,b.rise*.5,s*(r.depth-.18)*.5,r.width,b.rise,.18)
    }
    for(const s of both)wing(r,n,s,units.filter((u,j)=>j%2===Number(s>0)),tone)
    corridor(r,n,tone,titles)
    if(children){
      // Turquoise shop framing and white ceiling panels in the gallery.
      // Keep posts out of the landings and in the blocked display strip.
      for(const s of both){
        const x=s*(r.profile.hall-.061)
        k.box(0x399a98,x,3.126,0,.112,.128,r.depth-.13)
        for(const z of [-1,1])k.box(0x248887,x,1.552,z*(r.depth*.5-.775),.095,3.101,.158)
      }
    }else if(!small)furniture(r,n)
  }
  const k=r.kit,z=r.zCounter
  k.box(children?0x317e80:small?0x743c41:0x895436,0,.549,z,2.553,1.103,.794)
  k.box(pale,0,1.135,z,2.624,.074,.919)
  marker(r,r.tenant.name.toUpperCase(),0,.726,z+.419,2.461,.375,0,r.profile.accent)
  k.box(steel,.521,1.364,z,.062,.386,.088)
  k.box(charcoal,.521,1.566,z,.619,.354,.078)
  r.block(0,z,2.694,.923)
  if(!small&&r.door.otherBuildingExit){
    // Separate landings on the street and on the Eurospar side. The
    // rear entrance is offset so that it clears the information desk.
    const street=r.door.retailEntry?r.door:r.door.otherBuildingExit
    const east=street.otherBuildingExit,x=-4.576,end=-r.depth*.5
    r.shopDoors=[
      {door:street,x:0,z:-end-.58,entry:{x:0,z:-end-2.22,yaw:0}},
      {door:east,x,z:end+.58,entry:{x,z:end+2.335,yaw:Math.PI}}
    ]
    k.box(steel,x,1.22,end+.082,2.438,2.44,.093)
    for(const s of both){
      k.box(0x87a9b5,x+s*.576,1.201,end+.144,1.053,2.194,.042)
      k.box(warm,x+s*.576,.53,end+.182,1.074,.96,.057)
      k.box(steel,x+s*.157,1.222,end+.22,.043,.426,.088)
      k.box(0xece9df,x+s*.576,1.458,end+.174,1.01,.066,.028)
    }
    marker(r,east.exitLabel,x,2.628,end+.158,2.417,.392,0,0x145e58)
    marker(r,street.exitLabel,0,2.684,-end-.186,3.126,.42,Math.PI,0x145e58)
  }
  shoppingGlass(r)
  b.focus({ground:b.rise})
}
