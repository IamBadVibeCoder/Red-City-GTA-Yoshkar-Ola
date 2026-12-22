import * as T from 'three'
import {busModel} from '../life/transit-doors.js'
import city from './bus-catalog.js'

// Termini are in order of travel, not the first and last vertex of a
// circular polyline. A loop indicates the direction via key stops.
const termini={
  '9':[[16,'Подольских Курсантов'],[35,'Опытное поле']],
  '18К':[[29,'Семёновка'],[59,'Опытное поле']],
  '19':[[13,'ул. Маковая'],[46,'Руэм']],
  '20К':[[13,'ул. Маковая'],[50,'Руэм']],
  '30К':[[16,'Черепанова'],[51,'Руэм']],
  '30К-М':[[17,'ул. Маковая'],[53,'Руэм']],
  '5К':[[8,'Мышино'],[26,'Луговая']],
  '21-С':[[10,'Сквер Победы'],[32,'Луговая']],
  '14-С':[[13,'Аэрофлотовец-2'],[24,'Вокзал']],
  '4-П':[[28,'Яметкино'],[61,'Сады Ветеран']],
  '15К':[[10,'ТЭЦ-2'],[20,'Вокзал']],
  '127К':[[9,'Шойбулак'],[21,'Автовокзал']],
  '137-П':[[10,'Светлый'],[21,'Автовокзал']],
  '136-П':[[15,'Ежово'],[31,'Автовокзал']],
  '319-П':[[10,'Русский Кукмор'],[21,'Автовокзал']],
  '110К':[[20,'Краснооктябрьский'],[40,'Автовокзал']],
  '102-П':[[11,'Ныръял'],[24,'Автовокзал']],
  '115К':[[11,'Пекшиксола'],[25,'Автовокзал']],
  '142-П':[[16,'Есенейсола'],[31,'Автовокзал']],
  '313-П':[[9,'Сады Малиновка'],[17,'Автовокзал']],
  '108-П':[[13,'Шеклянур'],[27,'Автовокзал']],
  '174-С':[[17,'Яшмаково'],[32,'Автовокзал']],
  '184-С':[[19,'Мари-Ушем'],[39,'Автовокзал']],
  '124К':[[18,'Сады Кугуван'],[37,'Автовокзал']],
  '140-П':[[14,'Азаново'],[28,'Автовокзал']],
  '103-П':[[15,'Большие Шапы'],[32,'Автовокзал']],
  '138-П':[[13,'Сурок, Спортивная'],[26,'Автовокзал']],
  '139-П':[[12,'Пемба, Зелёная'],[23,'Автовокзал']],
  '1К':[[0,'Прохорова'],[10,'Респ. больница']],
  '22К':[[0,'Прохорова'],[15,'Госархив'],[27,'Петрова']],
  '40К':[[0,'Сады Ветеран'],[26,'Туруново-3']],
  '17К':[[0,'Прохорова'],[26,'Семёновка']],
  '21К':[[26,'Яна Крастыня'],[52,'Звёздный']],
  '1':[[0,'Вокзал'],[14,'ДК Ленина']],
  'М5':[[0,'Мясокомбинат'],[12,'Транспортная']],
  '6':[[0,'Гайдара'],[21,'Транспортная']],
  '10':[[0,'Гайдара'],[20,'Лапшино']],
  'М11':[[4,'Стадион Дружба'],[9,'Патриаршая пл.'],[16,'Вокзал']],
  'М12':[[6,'Симферопольский'],[13,'ДК Ленина'],[18,'Вокзал']],
  'М2':[[0,'Звёздный'],[27,'Йывана Кырли']],
  '7':[[0,'Мясокомбинат'],[10,'Лебедева']],
  'М8':[[22,'Медведево'],[46,'Звёздный']],
  '2А-Б':[[7,'Яна Крастыня'],[14,'Завод ММЗ'],[24,'Лапшино']],
  '2А-А':[[4,'Театральная'],[11,'Зелёная'],[25,'Лапшино']],
  '3-П':[[0,'Сады Ветеран'],[22,'Автовокзал']],
  '6-П':[[15,'Савино'],[57,'Руэм']],
  '7-П':[[11,'Туруново-3'],[43,'Новый']],
  '10-П':[[22,'Петрова'],[42,'Медведево']],
  '24-П':[[30,'Руэм'],[59,'Кутрухина']]
}
const key=car=>car.routeNumber==='30К'&&car.line?.direction?.includes('Маковая')?'30К-М':
  car.routeNumber!=='2А'?car.routeNumber:
  car.line?.direction==='через Яна Крастыня'?'2А-Б':'2А-А'

export function destination(car){
  if(car.seized||car.borrowed||!car.hp)return 'Нет посадки'
  if(car.offDuty)return 'В депо'
  if(car.line?.shuttle&&car.line.direction?.startsWith('через '))return car.line.direction
  const list=car.line?.retired?(car.routeNumber==='6-П'?[[16,'Савино'],[53,'Руэм']]:[[17,'Туруново-3'],[55,'Новый']]):termini[key(car)]
  const base=car.line?.originalStops
  const i=base?base.findIndex(s=>s.at>=car.next?.at):car.line?.stops?.indexOf(car.next)??-1
  if(!list)return car.next?.name||'Йошкар-Ола'
  return (list.find(([j])=>i<=j)||list[0])[1]
}

const templates=new Map()
function geometry(id){
  if(templates.has(id))return templates.get(id)
  const shape=city[id],w=shape?.side||1.275,l=shape?.half||6
  const p=[],uv=[],tri=[]
  function rect(x,y,z,sign,side,width,height,u,v,du,dv){
    const base=p.length/3
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      const d=(a-.5)*width*sign
      p.push(x+(side?0:d),y+(b-.5)*height,z-(side?d:0))
      uv.push((u+a*du)/512,1-(v+(1-b)*dv)/192)
    }
    tri.push(base,base+1,base+2,base+2,base+3,base)
  }
  if(shape?.rows){
    // The local shuttles have paper signs, tilted with the windshield.
    const wind=shape.windows.find(([bit])=>bit===4)
    const [y0,z0]=wind[1].slice(1),[y1,z1]=wind[4].slice(1)
    if(id==='midCab')rect(0,y1+.003,z1-.167,-1,false,1.758,.255,0,0,512,81)
    else{
      rect(.015,y1-.232,z1,-1,false,1.722,.257,0,0,512,81)
      for(let i=1;i<12;i+=3)p[i+1]=z0+(z1-z0)*(p[i]-y0)/(y1-y0)-.025
    }
    rect(.527,1.814,l+.002,1,false,.531,.245,291,90,221,102)
    for(const s of [-1,1])rect(s*(w+.034),shape.top-.479,.972,s,true,.782,.309,0,90,286,102)
  }else{
  const top=shape?shape.top+.125:2.705
  rect(0,top,-l-.015,-1,false,shape?1.927:2.055,shape?.279:.301,0,0,512,81)
  rect(shape?0:.56,top,l+.009,1,false,.723,.267,291,90,221,102)
  const sideZ=id==='vector'?-.02:id==='vega'?-1.893:id==='nefaz'?-3.265:-3.2
  for(const s of [-1,1])rect(s*(w+.036),shape?shape.top-.211:2.433,sideZ,s,true,1.052,.331,0,90,286,102)
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(tri)
  templates.set(id,geom)
  return geom
}

function paint(ctx,number,target,closed,id){
  const paper=number.endsWith('К')&&!closed
  ctx.fillStyle=paper?'#ffe744':'#10171c'
  ctx.fillRect(0,0,512,192)
  const led=paper&&id==='midCab'
  if(led){ctx.fillStyle='#101e29';ctx.fillRect(0,0,512,83)}
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  const ink=paper?'#182737':closed?'#e98d38':'#ffc158'
  function type(text,x,y,size,limit){
    ctx.font='900 '+size+'px Arial, sans-serif'
    ctx.fillStyle=led&&y<83?'#fff5d5':ink
    ctx.fillText(text,x,y,limit)
  }
  target=target.toUpperCase()
  if(closed){
    type(target,256,43,61,493)
    type(target,143,145,54,261)
    type('—',401,145,75,160)
  }else{
    const length=number.length
    const width=length>3?177:length>2?140:length>1?112:76
    type(number,width/2,43,82,width-13)
    ctx.fillStyle='#a57536'
    ctx.fillRect(width,15,2,51)
    type(target,(width+513)/2,43,52,492-width)
    type(number,143,127,73,262)
    type(target,143,172,31,264)
    type(number,401,144,90,211)
  }
  if(paper)return
  ctx.fillStyle='rgba(8,12,16,.21)'
  for(let i=2;i<192;i+=4)ctx.fillRect(0,i,512,1)
  for(let i=2;i<512;i+=4)ctx.fillRect(i,0,1,192)
}

// One draw for the front display, both side boards and the rear number.
// Repaint only when a terminus changes. Keep this on medium LOD too.
export function routePanel(data,car){
  if(typeof document==='undefined'||car.production||!car.routeNumber)return null
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=192
  const ctx=canvas.getContext('2d',{alpha:false})
  if(!ctx)return null
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=2
  const mat=new T.MeshBasicMaterial({map,toneMapped:false})
  const id=busModel(car),geom=geometry(id)
  const a=new T.Mesh(geom,mat),b=new T.Mesh(geom,mat)
  data.body.add(a)
  data.roadside.add(b)
  let next,closed,prev
  return {
    refresh(c){
      const shut=!!(c.seized||c.offDuty||c.borrowed||!c.hp)
      if(prev&&next===c.next&&closed===shut)return
      next=c.next
      closed=shut
      const target=destination(c)
      if(target===prev)return
      paint(ctx,c.routeNumber,target,shut,id)
      prev=target
      map.needsUpdate=true
    },
    dispose(){
      a.removeFromParent()
      b.removeFromParent()
      map.dispose()
      mat.dispose()
    }
  }
}
