import {edge} from '../geo/blocks.js'
import {venueWall,caption,doors} from './venue-parts.js'
import {panel} from './retail-base.js'

const brick=0xa96045,red=0xa92320,wood=0x49332d,milk=0xe7dcca,white=0xf0f0eb,glass=0x82939a
function sign(w,x,y,d,a,h,c,ink,text){
  w.box(c,x,y,d-.065,a,h,.131)
  caption(w,x,y,d+.012,a-.045,h-.025,text,'#'+c.toString(16).padStart(6,'0'),ink)
}
function window(w,x,y,d,a,h,n=2){
  w.rect(white,x,y,d,a,h)
  for(let i=0;i<n;i++)panel(w,8+i%6,x+a*((i+.5)/n-.5),y,d+.012,a/n-.056,h-.12,glass)
  if(!w.detail)return
  w.box(white,x,y-h/2,d+.063,a+.097,.037,.179)
  w.rect(white,x,y+h*.161,d+.028,a,.041)
}
function hall(w,key){
  const redWhite=key==='redWhite'
  w.box(milk,0,1.794,.127,8.514,3.588,.283)
  w.box(0x756e65,0,1.283,.303,4.647,2.573,.098)
  if(w.detail){
    for(let i=1;i<28;i++)w.rect(0xb7b39d,0,i*.127,.275,8.504,.011)
    for(const s of [-1,1]){
      w.box(0xcac5b3,2.516*s,1.291,.296,.238,2.595,.201)
      w.box(0x817871,2.516*s,.128,.321,.258,.261,.204)
    }
  }
  doors(w,0,.03,.365,1.861,2.373,white,glass,2)
  for(const s of [-1,1]){
    window(w,s*1.584,1.219,.369,1.252,2.345,1)
    if(w.detail)w.rect(redWhite||s>0?red:0x78a246,s*1.581,.36,.404,1.131,.503)
  }
  if(redWhite){
    sign(w,-.956,3.051,.514,2.102,.494,0xeee7d8,'#ba1924','Красное')
    sign(w,.958,3.051,.514,1.703,.494,0xa72829,'#fff9e8','Белое')
    if(w.detail)w.ring(0xffddd8,.107,3.05,.555,.108,0,9)
  }else{
    sign(w,-1.147,2.793,.493,2.011,.471,0xf2eee4,'#529728','свежее')
    sign(w,1.203,3.134,.506,2.532,.566,red,'#fff7ec','Бристоль')
    if(w.detail)caption(w,1.233,2.197,.444,1.768,.303,'МАГАЗИН','#a62225','#fffdf2')
  }
}
function annex(w,key){
  const wb=key==='parcel',salon=key==='salon',ozon=key==='ozon'
  const shift=salon?-.963:ozon?.327:wb?1.13:-.13,size=salon?4.706:ozon?4.88:wb?6.241:5.826
  w.box(brick,shift,1.36,.138,size,2.748,.341)
  w.rect(0x716757,shift,.111,.319,size,.231)
  if(w.detail){
    for(let i=2;i<22;i++)w.rect(0xbe805f,shift,i*.122,.318,size,.011)
    w.box(0x65524b,shift,2.759,.263,size+.043,.088,.578)
  }
  w.box(0x2d2726,0,1.074,.322,1.189,2.148,.094)
  w.rect(wood,0,1.072,.384,1.04,2.028)
  if(w.detail){
    w.box(0xb39378,.364,1.001,.417,.04,.328,.059)
    w.box(0xe4dcd1,.793,2.007,.373,.163,.107,.116)
    if(wb||ozon)w.rect(ozon?0x0d73ca:0xb4349c,-.367,1.387,.396,.193,.227)
  }
  if(salon){
    window(w,-1.826,1.856,.337,1.934,1.075,2)
    window(w,.918,1.911,.337,.568,.932,1)
    sign(w,-.714,2.548,.443,2.272,.39,0x75948f,'#fff5ce','Чаровница')
  }else if(ozon){
    sign(w,0,2.414,.586,1.669,.466,0x1166db,'#ffffff','OZON')
    w.rect(0xc92267,.582,2.282,.605,.281,.066)
  }else if(wb){
    window(w,3.241,1.966,.343,1.487,.764,2)
    sign(w,.576,2.385,.479,3.107,.419,0x8e236f,'#fae2f5','WILDBERRIES')
    w.box(0xc3b3a5,1.169,2.753,.597,6.324,.168,1.431)
  }else{
    window(w,-1.894,1.91,.336,1.412,1.124)
    window(w,1.908,1.91,.336,1.095,1.085,1)
    sign(w,-1.091,1.072,.44,.69,.455,0x793d69,'#fff9ef','В зоне красоты')
  }
}
function takeout(w,key){
  const shawarma=key==='cafe',wb=key==='parcelWest'
  doors(w,0,.036,.142,1.614,2.464,white,glass,2)
  for(const s of [-1,1])window(w,1.788*s,1.422,.144,1.926,2.157,2)
  if(shawarma)sign(w,0,3.633,.28,4.051,.719,0x252326,'#f8f6ea','ШАУРМАН')
  else if(wb)sign(w,.043,3.489,.282,1.143,.582,0x862484,'#fbe7f9','WB')
  else sign(w,0,3.61,.287,3.316,.556,0x2a3d39,'#fff9e8','TASTY TOWN')
  if(w.detail){
    if(wb)for(const x of [-.475,.475])w.ring(0xb23198,x,1.435,.198,.178,0,12)
    if(shawarma){
      w.ring(0x375681,-1.684,3.634,.305,.217,0,12)
      caption(w,-.369,1.614,.242,.52,.287,'10–23','#2b2627','#ffffff')
    }
    w.rect(white,0,2.392,.183,5.576,.185)
  }
}
function lower(w){
  for(const [x,a]of [[3.842,3.06],[10.106,3.81],[16.937,3.307],[31.247,3.273],[45.981,4.207],[60.862,3.123]]){
    window(w,x,1.873,.068,a,.824,4)
  }
  if(!w.detail)return
  for(const x of [8.748,17.886,32.617,45.254,59.031]){
    w.box(white,x,1.091,.127,.883,.546,.262)
    w.ring(0x534e49,x+.111,1.091,.266,.214,0,12)
    w.ring(0x847765,x+.111,1.091,.27,.198,.184,12)
  }
}
export function cherryEntrances64(g,b,detail){
  if(b.id===30099)lower(venueWall(g,b,detail,edge(b.p,2)))
  for(const d of b.doors){
    if(!d.cherry64)continue
    const {key,i}=d.cherry64,w=venueWall(g,b,detail,{...d,angle:Math.atan2(-d.nx,d.nz)})
    if(b.id===23162)takeout(w,key)
    else if(i===2)hall(w,key)
    else annex(w,key)
  }
}
