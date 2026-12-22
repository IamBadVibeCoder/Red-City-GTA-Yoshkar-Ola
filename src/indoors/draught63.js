import {snackTray} from './taprooms62.js'
import {closeGlass} from './food-cases.js'
import {desk,display} from './retail-fixtures.js'
import {text,css} from './press.js'
import {board} from './food-supermarket-front.js'

const ivory=0xefe9dc,chrome=0xc6c8c0,ink=0x252326,wood=0x563525,dark=0x382119
const gold=0xf5c62a,green=0x286132,both=[-1,1],pi=Math.PI

// Finishes from the three local chains. Retain the room size, till and exits.
export function draughtDecor(profile,t,d){
  if(t.name==='Медведевское'){
    Object.assign(profile,{fit63:'med',color:ivory,trim:ink,tiles:0xe9e9df,rib:0xeeeeea})
    if([1996,9246,9248].includes(d.id))profile.evidence='hall'
    if(d.id===1996)profile.snackCart=true
  }else if(t.name==='Пивоман'){
    Object.assign(profile,{fit63:'oak',color:0xe6cc9a,accent:0x51331f,trim:wood,tiles:0xd9c4aa,wood:false})
    if([9252,9253,9254].includes(d.id))profile.evidence='hall'
  }else if(/^пивпункт$/iu.test(t.name)){
    Object.assign(profile,{fit63:'hop',color:0xe9d8bd,accent:green,trim:wood,tiles:0xdcd5c7})
    if(d.id===98||d.id===9239)profile.evidence='hall'
  }
}

function truss(f,length,h){
  const n=Math.max(2,Math.round(length/2.01)),width=length/n
  const bottom=2.5,top=h-.119
  f.box(dark,0,bottom,.052,length,.077,.055)
  f.box(wood,0,top,.048,length,.09,.062)
  for(let i=0;i<n;i++){
    const u=(i+.5-n/2)*width
    f.box(wood,u,(top+.14)*.5,.035,.092,top-.14,.052)
    const span=Math.min(width*.329,(top-bottom)*.94)
    const len=Math.hypot(span,top-bottom)
    for(const side of both)f.box(dark,u+side*span/2,(top+bottom)/2,.041,.046,len,.047,0,-side*Math.atan2(span,top-bottom))
  }
}

function billboard(f,w){
  f.label('hop-desk',430,155,(g,W,H)=>{
    g.fillStyle='#885a34'
    g.fillRect(0,0,W,H)
    for(let i=0;i<6;i++){
      g.fillStyle=i%2?'#a16d41':'#946739'
      g.fillRect(0,i*26,W,24)
      g.strokeStyle='#764d30'
      g.beginPath()
      g.moveTo(0,i*26+2)
      g.bezierCurveTo(124,29+i*26,260,5+i*26,W,i*26+12)
      g.stroke()
    }
    for(let j=0;j<20;j++){
      const side=j<10?-1:1,x=215+side*(196-(j%10)*17),y=(j%3)*16
      g.fillStyle=['#265e25','#337e32','#598128'][j%3]
      g.beginPath()
      g.ellipse(x,y,11,25,side*.73,0,pi*2);g.fill()
    }
    g.fillStyle='#f9edcf';g.fillRect(72,51,286,75)
    g.fillStyle=css(green);g.fillRect(78,57,274,63)
    text(g,'ПИВПУНКТ',215,88,250,'bold 44px Arial',ivory)
  },0,.427,.407,w-.056,.652)
}

function partyCups(f,span){
  // Lidded tubs with corn, nuts and dry snacks in front of the short tap row.
  const n=Math.max(4,Math.floor(span/.239))
  for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*.181+.076
    for(let row=0;row<(j===0||j===n-1?1:2);row++){
      const y=1.094+row*.156
      f.rod(j%3===0?0xc38647:j%3===1?0xe1b455:0xc2a963,x,y,.245,.164,.143,.164)
      f.rod(0xece5d5,x,y+.071,.245,.177,.019,.177)
      f.rod(0xf4eee1,x,y-.067,.245,.155,.011,.155)
      f.box(ivory,x,y,.326,.081,.047,.01)
    }
  }
}

function taps(room,stock){
  const {kit:k,profile:p,width:w,depth:d,height:h}=room
  const oak=p.fit63==='oak',hop=p.fit63==='hop',med=p.fit63==='med'
  const f=display(room,0,-d*.5),len=w-1.727,band=med?gold:hop?green:dark
  const items=stock.filter(o=>o.section==='Разливное пиво'||o.section==='Сидр')
  const rows=hop?2:1,columns=Math.floor(Math.min(17,len/(hop?.349:.425)))
  const dx=(len-.1)/columns
  f.box(med?ivory:hop?0x775134:0x956746,0,1.176,.108,len,2.351,.128)
  const y=oak?2.176:2.552,height=oak?.366:.526
  f.box(band,0,y,.215,len+.083,height+.043,.088)
  if(med)for(let i=0;i<len/.1;i++){
    f.box(0xd7a514,i*.1-len*.5+.022,y,.262,.011,height,.018)
  }
  board(room,p.brand.toUpperCase(),0,y,-d*.5+.283,Math.min(3.017,len*.712),height-.038,band,0,css(med?ink:ivory),true)
  for(let j=0;j<rows;j++){
    const base=hop?.935+j*.677:1.381
    f.box(chrome,0,base-.228,.283,len,.059,.283)
    f.box(ink,0,base-.194,.335,len-.082,.013,.149)
    for(let i=0;i<columns;i++){
      const x=(i-(columns-1)*.5)*dx
      const item=items[(i+columns*j)%items.length],tone=[gold,0xe68c47,0x876038,0xad8f61][i%4]
      f.box(med?0xf4f4e3:hop?0x4d3021:wood,x,base+.126,.191,dx-.013,.64,.029)
      f.rod(chrome,x,base,.286,.102,.189,.102,0,0,pi*.5)
      f.rod(ink,x,base+.056,.383,.059,.162,.059)
      f.rod(med?chrome:ink,x,base-.05,.391,.036,.101,.036)
      f.rod(tone,x,base+.129,.381,.092,.057,.092)
      f.label('valve-'+item.id,139,112,(g,W,H)=>{
        g.fillStyle=css(ivory);g.fillRect(0,0,W,H)
        g.fillStyle=css(tone);g.fillRect(0,0,W,12)
        text(g,item.title.replace('Медведевское ',''),W*.5,37,W-5,'bold 22px Arial',ink)
        text(g,item.price+' ₽',W*.5,71,W-6,'bold 34px Arial',ink)
        text(g,item.unit+'   •   18+',W*.5,99,W-6,'bold 17px Arial',ink)
      },x,base+.346,.211,Math.min(.337,dx-.031),.252)
    }
  }
  room.block(0,-d*.5+.213,len,.442)
  if(oak){
    truss(f,w-.176,h)
    for(const side of both)truss(display(room,side*(w*.5-.014),0,-side*pi/2),d-.239,h)
  }
}

// The low two-wheel wagon in the Eshkinina 19 shop replaces a freezer.
function wagon(r){
  const f=display(r,-1.624,.653),tire=0x3c2b21
  for(const s of both){
    const v=s*.411
    f.rod(tire,0,.392,v,.109,.147,.109,0,0,pi/2)
    for(let i=0;i<24;i++){
      const a=i*pi/12,x=Math.cos(a),y=Math.sin(a)
      f.box(tire,x*.358,.392+y*.358,v,.067,.097,.097,0,a)
      if(i%2===0)f.box(wood,x*.176,.392+y*.176,v,.32,.034,.038,0,a)
    }
  }
  f.rod(dark,0,.392,0,.112,.779,.112,0,0,pi/2)
  for(const s of both)f.box(wood,.601*s,.266,0,.069,.513,.068)
  f.box(dark,0,.549,0,1.482,.107,.743)
  for(let i=0;i<3;i++)for(const s of both){
    f.box(wood,0,.647+i*.08,s*.351,1.471,.071,.039)
    f.box(wood,s*.717,.647+i*.08,0,.044,.072,.647)
  }
  for(let i=0;i<7;i++)for(let j=0;j<3;j++){
    const x=(i-3)*.188,z=(j-1)*.202
    f.box([0x4e8a41,0xeedfce,0xbd4034,0xe6b42c][(i+j)%4],x,.823,z,.166,.286,.169,0,(j-1)*.1)
    f.box(ivory,x,.847,z+.083,.107,.069,.011)
  }
  f.block(0,0,1.517,.979)
}

export function regionalCounter(r,stock){
  const {profile:p,width:w,zCounter:z}=r
  const med=p.fit63==='med',hop=p.fit63==='hop'
  const width=Math.min(w*.391,2.828)
  const counter=display(r,0,z)
  desk(r,med?gold:wood,med?ivory:dark,width)
  if(hop){
    billboard(counter,width)
    partyCups(counter,width)
  }else{
    const n=Math.floor(width/(med?.085:.147))
    for(let i=0;i<n;i++)counter.box(med?0xe6a913:i%2?0x67452e:wood,((i+.5)/n-.5)*width,.507,.388,
      med?.025:width/n-.005,.817,.032)
  }
  if(p.fit63==='oak'&&w>6.32){
    const len=Math.min(1.944,w*.5-width*.5-.885)
    snackTray(r,-(width+len)*.5-.057,z-.1,len,['squid-rings','fish-dried','sliced','meat-sticks'])
    closeGlass(r)
  }
  taps(r,stock)
  if(p.snackCart)wagon(r)
}
