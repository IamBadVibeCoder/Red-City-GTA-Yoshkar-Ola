import {residence} from './dormitory49.js'
import {sign} from './finish.js'
import {display} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {settee,painting,pendant,pot,both,ink,ivory,gold,oak,walnut} from './inn-fit.js'
import {text} from './press.js'

function books(k,offset,y,z,count){
  for(let i=0;i<count;i++){
    const color=[0x3e5554,0x76504a,0x5f3b35,0x2a455c,0x705349][i%5]
    const height=.263+.018*(i%3)
    const u=offset+i*.047
    k.box(color,u,y+height/2,z,.046,height,.209)
    for(const a of [.051,.196])k.box(gold,u,y+a,z+.106,.041,.009,.009)
  }
}

function parish(room){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  const body=display(room,0,z)
  body.box(walnut,0,.467,0,1.77,.934,.676)
  body.box(oak,0,.985,0,1.906,.099,.743)
  body.box(ivory,0,.709,.349,.661,.519,.031)
  body.box(ivory,0,1.045,.065,.663,.028,.586)
  body.box(gold,0,.744,.372,.226,.029,.017)
  body.box(gold,0,.696,.372,.03,.329,.017)
  for(const s of both){
    body.box(0x743c26,s*.109,1.065,.118,.218,.048,.267,0,.114*s)
    body.box(0xffe6bc,s*.107,1.093,.118,.213,.043,.249,0,.114*s)
    for(let i=0;i<11;i++)body.box(0x867869,s*.114,1.119,.012+i*.021,.168,.002,.003,0,.114*s)
    body.rod(gold,s*.685,1.079,0,.122,.083,.122)
    body.rod(ivory,s*.685,1.217,0,.059,.212,.059)
    body.lamp(0xffd686,s*.685,1.351,0,.016,.047,.015)
  }
  body.block(0,0,1.886,.711)
  const back=display(room,0,-d/2)
  back.box(walnut,0,2.246,.112,.119,1.765,.093)
  back.box(walnut,0,2.528,.116,.949,.117,.086)
  for(const s of both){
    const x=(w/2-.224)*s
    pot(room,s*2.693,z+.361)
    const shelf=display(room,x,0,-s*Math.PI/2)
    shelf.box(walnut,0,.964,.012,1.658,1.926,.318)
    for(let i=0;i<5;i++){
      const v=.133+i*.36
      shelf.box(oak,0,v,.137,1.578,.046,.274)
      books(shelf,-.721,v+.031,.195,23+i)
    }
    shelf.block(0,.086,1.654,.397)
    for(let j=0;j<4;j++){
      const a=display(room,s*1.939,-1.546+j*1.481)
      a.box(oak,0,.467,0,1.935,.098,.432)
      a.box(walnut,0,.704,.187,1.931,.51,.077,0,0,.12)
      for(const u of both)a.box(walnut,u*.822,.239,0,.091,.464,.416)
      a.block(0,.043,1.94,.557)
    }
    pendant(k,s*1.901,h,1.086,'brass')
    painting(back,s*2.185,1.853,1.305,1.607,s===1?10:5)
  }
}

function dorm(room){
  const {width:w,depth:d,zCounter:z,accent}=room
  const k=display(room,0,z),m=surface(room,'Скамья у вахты')
  const board=display(room,-w/2,.132,Math.PI/2)
  k.box(0x905e41,0,.465,0,2.95,.925,.683)
  k.box(accent,0,.472,.344,2.676,.708,.051)
  k.box(0xd2c39f,0,.986,0,3.027,.137,.752)
  k.box(walnut,-.859,1.084,.166,.529,.045,.319)
  for(const s of both){
    k.box(ivory,-.859+s*.116,1.134,.167,.228,.057,.301,0,.061*s)
    for(let i=0;i<10;i++)k.box(ink,-.86+s*.116,1.167,.067+i*.024,.191,.003,.0019,0,s*.061)
  }
  k.rod(ink,-.491,1.081,.202,.013,.198,.013,.123,0,Math.PI/2)
  k.box(ink,.867,1.081,.017,.278,.043,.226)
  k.box(ink,.867,1.233,-.041,.066,.247,.054)
  k.box(ink,.867,1.438,-.024,.55,.327,.066)
  k.block(0,0,3.037,.751)
  const rear=display(room,0,-d/2)
  rear.box(accent,0,2.272,.093,3.025,.727,.174)
  sign(room,0,2.272,-d/2+.189,2.944,.651,0,accent,'Вахта',room.scene.name)
  for(const s of both){
    const x=2.382*s
    rear.box(0x956b45,x,1.464,.066,1.211,1.46,.126)
    for(let i=0;i<6;i++)for(let j=0;j<7;j++){
      const u=x+(j-3)*.153,y=.899+i*.221
      rear.box(0xddd4bc,u,y,.137,.141,.201,.015)
      if((i*5+j*7+room.seed)%4){
        rear.rod(ink,u,y+.036,.157,.041,.048,.041,0,0,Math.PI/2)
        rear.box(i%2?0x35846d:0x9f4d38,u+.016,y-.006,.188,.052,.095,.017,0,.276)
      }
    }
  }
  board.box(0x516961,0,1.592,.092,2.532,1.582,.18)
  board.label('notice-dorm',396,252,(c,w,h)=>{
    c.fillStyle='#efe4d2';c.fillRect(0,0,w,h)
    c.fillStyle='#256059';c.fillRect(0,0,w,51)
    text(c,'СОВЕТ ОБЩЕЖИТИЯ',w/2,27,w*.91,'bold 23px Arial')
    for(let i=0;i<3;i++){
      const x=12+i*128
      c.fillStyle=['#ffffff','#fde3a7','#b8cccc'][i];c.fillRect(x,64,116,169)
      text(c,['Книжный клуб','Смена постели','Шахматы'][i],x+58,89,101,'bold 14px Arial','#21332d')
      for(let j=0;j<8;j++){
        c.fillStyle='#5e6462';c.fillRect(x+11,112+j*13,91-j%3*13,2.89)
      }
    }
  },0,1.592,.185,2.463,1.5)
  if(room.profile.wing!=='p6')settee(m,display(room,w/2-.504,.133,-Math.PI/2),0x6a4230)
  const wing=room.profile.wing
  if(wing&&wing!=='p6'){
    const side=display(room,w/2,.132,-Math.PI/2)
    sign(room,w/2-.062,2.063,.132,2.491,.335,-Math.PI/2,accent,room.scene.name)
    const shelf=display(room,w/2-.194,2.644,-Math.PI/2)
    shelf.box(walnut,0,.714,0,1.387,1.427,.361)
    for(let i=0;i<4;i++){
      shelf.box(oak,0,.131+i*.324,.167,1.313,.032,.243)
      books(shelf,-.619,.149+i*.324,.201,16+((i*3+room.seed)%9))
    }
    shelf.block(0,.038,1.397,.498)
    if(wing[0]==='m')for(const s of both)side.box(0xf1bd30,s*1.023,1.527,.043,.133,.524,.071)
  }else if(!wing)pot(room,w/2-.694,2.066,true)
  if(wing!=='p6')m.finish()
}

export function watchRoom(room){
  if(room.profile.code==='parish')parish(room)
  else if(!room.profile.wing||!residence(room))dorm(room)
}
