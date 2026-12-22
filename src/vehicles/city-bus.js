import { Batch } from '../render/mesh.js'
import { busModel } from '../life/transit-doors.js'
import stage from './live-set.json' with {type:'json'}
import catalog from './bus-catalog.js'

const black=0x141c21,blue=0x154f92,steel=0x89969f,light=0xffad38
const fleetNumbers={vector:'541',vega:'601',nefaz:'592'}
const plates={midCab:'М415ТЕ 12',lineCab:'Р988ХО 12',stepCab:'К726УК 12',vector:'К514ТР 12',vega:'Т414ОС 12',nefaz:'Р827КТ 12'}
const glassUV=[2,0,2,0,2,1,2,1]

export function cityBusDoors(car,inside=false,roadside=false) {
  const b=new Batch(),pages=[]
  const model=busModel(car),{doors,top,side:w}=catalog[model]
  const panes=!inside&&!roadside?new Batch():null
  for(const [z,size] of doors){
    const leaves=model==='lineCab'||model==='vector'&&z<0?1:2
    const width=size/leaves,x=w+.036
    const low=.306,high=top-.081
    for(const dir of leaves===1?[model==='lineCab'?1:-1]:[-1,1]){
      const at=z+(leaves===1?0:dir*width*.5)
      const start=b.pos.length/3
      if(panes){
        const edge=width*.5-.041
        panes.quad(0x243d4e,[x+.008,low+.196,at-edge],[x+.008,low+.196,at+edge],
          [x+.008,high-.116,at+edge],[x+.008,high-.116,at-edge])
      }else if(!inside){
        b.box(black,x-.021,(high+low)*.5,at,.049,high-low,width-.004)
        b.quad(0x243e4e,[x+.008,low+.141,at-width*.431],[x+.008,low+.141,at+width*.431],
          [x+.008,high-.097,at+width*.431],[x+.008,high-.097,at-width*.431],glassUV)
      }
      for(const sign of [-1,1])b.box(black,x-.019,(high+low)*.5,at+sign*(width*.5-.028),.07,high-low,.055)
      b.box(black,x-.013,high-.065,at,.064,.13,width)
      b.box(black,x-.013,low+.116,at,.064,.231,width)
      const small=!!catalog[model].rows
      b.box(small||car.routeNumber==='1К'?0xe8ecf1:car.production?0x712e26:blue,x+.021,1.226,at,.021,.073,width-.022)
      if(small)b.box(0xdde1e0,x+.025,.502,at,.017,.278,width-.108)
      b.box(black,x-.018,1.263,at,.07,.092,width-.017)
      b.box(steel,x+.017,2.127,at,.019,.019,width-.062)
      const button=at-dir*width*.271
      b.box(black,x+.032,1.286,button,.053,.138,.105)
      b.box(0x76ce7a,x+.061,1.286,button,.011,.078,.073)
      b.box(0xcee0d4,x+.068,1.286,button,.007,.031,.023)
      if(inside){
        b.box(0xe5ae41,x-.108,1.353,button,.043,.436,.045)
        for(const y of [1.143,1.562])b.box(steel,x-.073,y,button,.083,.061,.061)
      }
      pages.push({start,end:b.pos.length/3,side:dir,travel:width-.042})
    }
  }
  return {geometry:b.geometry(),pages,panes:panes?.geometry()}
}

function printed(b,print,route,model,shape,special){
  const {half:l,side:w,top}=shape
  if(shape.rows){
    // Paper placards sit behind the dark window frame, a plate at each end.
    print(b,plates[model],.013,0,.427,-l-.085,0x15181b)
    print(b,plates[model],.013,0,.617,l+.05,0x15181b)
    b.box(0x171f29,-w-.005,top-.476,.965,.025,.296,.756)
    for(const s of [-1,1]){
      b.box(0xe6bf3d,s*(w+.014),top-.479,.972,.031,.316,.798)
      b.box(0x27323b,s*(w+.013),top-.807,.97,.027,.29,.452)
      for(let i=0;i<5;i++)b.box(0xe9e9df,s*(w+.031),top-.736-.043*i,.956,.012,.017,.288)
    }
    return
  }
  const sideZ=model==='vector'?-.02:model==='vega'?-1.893:-3.265
  const on=(text,size,x,y,z,sign=0)=>{
    const start=b.tex.length
    print(b,text,size,x,y,z,light,sign)
    for(let i=start;i<b.tex.length;i+=2)b.tex[i]=5
  }
  const code=String(route).toUpperCase().replace(/P/g,'П').replace(/A/g,'А')
  for(const sign of [-1,1]){
    if(special)on(code,sign>0?.033:.038,0,top+.103,sign*(l-.004))
    b.box(black,sign*(w+.006),top-.213,sideZ,.037,.337,1.062)
    if(special)on(code,.032,sign*(w+.029),top-.21,sideZ,sign)
    const local=route==='1К'
    const num=special?'012':local?'301':fleetNumbers[model]
    const paintZ=model==='vector'?.069:model==='vega'?.153:1.829
    b.box(0xe5e8e7,sign*(w+.009),.79,paintZ,.026,.186,.39)
    print(b,num,.021,sign*(w+.026),.791,paintZ,0x0d293e,sign)
    print(b,special?'К012РТ 12':local?'Е571РР 12':plates[model],.013,0,.435,sign*(l+.057),0x11151b)
    print(b,num,.017,sign>0?-.684:-.395,sign>0?1.203:.821,sign*(l+.018),0xdde8ee)
  }
  // Passenger symbols on the black panel left of the front glass.
  for(let k=0;k<3;k++){
    const x=.792-k*.154
    b.box(0x1453ac,x,1.172,-l+.008,.141,.132,.029)
    b.box(0xd5e5f0,x,1.197,-l-.011,.037,.038,.014)
    b.box(0xd5e5f0,x,1.152,-l-.011,.049,.043,.014)
  }
}

function wheels(b,shape,middle){
  const {span,wheel:r,side:w}=shape
  const steps=middle?14:8
  for(const sign of [-1,1])for(const axis of [-1,1]){
    const z=span*.5*axis
    const pt=(i,d,k)=>[sign*(w+k),r+r*d*Math.cos(i*2*Math.PI/steps),z+r*d*Math.sin(i*2*Math.PI/steps)]
    for(let i=0;i<steps;i++){
      b.quad(0x1b2024,pt(i,1,-.28),pt(i+1,1,-.28),pt(i+1,1,-.009),pt(i,1,-.009))
      b.quad(black,pt(i,1,-.009),pt(i+1,1,-.009),pt(i+1,.61,.006),pt(i,.61,.006))
      b.quad(steel,pt(i,.61,.006),pt(i+1,.61,.006),pt(i+1,.001,-.017),pt(i,.001,-.017))
      if(middle&&i%2===0)b.quad(black,pt(i-.34,.441,.012),pt(i+.34,.441,.012),pt(i+.34,.323,.012),pt(i-.34,.323,.012))
    }
  }
}

export function cityBusGeometry(car,route,low,middle,append,print){
  const b=new Batch(),glass=new Batch(),windows=[]
  const model=busModel(car),shape=catalog[model]
  const {side:w,half:l,top,belt}=shape
  const special=car.production,privateRing=model==='vector'&&route==='1К'
  if(shape.rows&&(low||middle)){
    // A reduced body for roadside traffic. Keep the nose and correct
    // window angle. Sign graphics are shared with the cabin model.
    const tip=-l+.535,head=-l+(model==='midCab'?1.101:model==='stepCab'?.935:1.034),crown=top-.081
    if(model==='midCab')b.box(0x162435,0,crown+.015,head-.071,1.955,.336,.177)
    b.box(0xeeeef0,0,(belt+.266)*.5,.268,2*w-.029,belt-.266,2*l-.548)
    b.box(0x263e50,0,(belt+top)*.5,.496,2*w,top-belt+.046,l*2-1.024)
    b.box(0xe1e7eb,0,top+.089,.47,2*w-.029,.195,l*2-.97)
    b.box(model==='midCab'?0xd9dfe1:0x343940,0,.596,-l+.385,1.933,.619,.753)
    b.box(0xe0e4e6,0,.998,-l+.481,1.924,.293,.693)
    b.quad(0x254058,[-.965,1.177,tip],[.965,1.177,tip],[.965,crown,head],[-.965,crown,head])
    b.quad(0xe6e7ea,[-.954,.932,-l+.046],[.954,.932,-l+.046],[.991,1.19,tip],[-.991,1.19,tip])
    b.box(0x232b2e,0,.69,-l,.934,.563,.065)
    b.box(model==='midCab'?0xd9dfe1:0x333b43,0,.439,l-.034,w*2,.259,.095)
    b.box(0xe7e9ef,0,1.228,l-.028,w*2-.029,.691,.082)
    for(const s of [-1,1]){
      b.quad(0xe6e9e9,[s*.95,1.129,tip],[s*w,1.129,-l+1.062],[s*w,top,-l+1.062],[s*.95,crown,head])
      b.box(0x151f26,s*w,top-.036,.497,.012,.068,2*l-1.051)
      for(let at=-l+1.07;at<l-.071;at+=1.235)b.box(0x1d2129,s*w,(belt+top)*.5,at,.023,top-belt,.052)
      b.box(0xe8e8ec,s*(w-.027),top-.389,l-.097,.072,.894,.133)
      b.box(0xeee6ce,s*.734,.857,-l+.032,.362,.151,.117)
      b.box(0xac2720,s*.931,1.028,l+.015,.131,.522,.05)
      if(model==='midCab'){
        const x=s*(w-.009)
        // Match the two triangular decals and the service hatch in
        // the near model when changing detail in a moving shot.
        for(const z of [1.926,-1.417])
          b.quad(0x06946d,[x,.882,z],[x,.882,z-.456],[x,.537,z-.012],[x,.537,z])
        b.quad(0x1b855f,[x,.777,3.166],[x,.777,3.746],[x,.674,3.746],[x,.674,3.166])
      }
      if(model==='stepCab')b.box(0x255587,s*(w-.01),1.032,.237,.02,.129,2*l-.582)
    }
    for(const [z,d] of shape.doors)b.box(0x172b37,w+.006,1.351,z,.014,2.104,d)
    if(middle){
      printed(b,print,route,model,shape,false)
      for(let i=0;i<4;i++)b.box(0x505c60,0,.569+i*.107,-l-.039,.925+i*.046,.028,.024)
      for(const s of [-1,1])b.box(0x23272b,s*1.204,1.609,-l+.72,.153,.437,.141)
    }
    wheels(b,shape,middle)
    return b.geometry()
  }
  if(low){
    b.box(special?0x85352e:privateRing?0xebedee:0x1455a3,0,(top+.61)*.5,0,w*2-.026,top+.028,2*l-.071)
    b.box(0x1c2d3f,0,(belt+top)*.5,0,2*w,top-belt+.164,2*l)
    b.box(privateRing?0xd4d8da:0x25445d,0,top+.218,0,2*w-.057,.229,l*2-.09)
    for(const sign of [-1,1]){
      for(let z=-l+.204;z<l;z+=1.38)b.box(black,sign*w,1.899,z,.007,1.47,.05)
      b.box(0xefe9d4,sign*.84,.769,-l,.362,.158,.068)
      b.box(0xb72d1e,sign*1.014,.879,l,.143,.623,.059)
    }
    for(const [z,d] of shape.doors)b.box(0x182737,w+.006,1.351,z,.014,2.183,d)
    wheels(b,shape,false)
    return b.geometry()
  }
  if(special){
    // Retired private coach. Keep the deck and apertures of the rigged
    // shell, with its own coachwork and the new table at the back.
    const paint=new Map([[0x1272d5,0x923c32],[0x1065be,0x833530],[0x0c448a,0x6a2f26],
      [0x112a43,0x362727],[0xe6e9e9,0xe7d2ab],[0x23415c,0x483633],[0x193246,0x382629]])
    append(b,{...shape,f:shape.f.map((value,i)=>i%4?value:paint.get(value)??value)})
    if(!middle)append(b,stage.salon)
  }else if(privateRing){
    // The white contractors' fleet shares the two-door shell with 3-П.
    const paint=new Map([[0x1052a4,0xe9eaeb],[0x0c448a,0xb7bfc6],[0x1065be,0xd1d7dc]])
    append(b,{...shape,f:shape.f.map((value,i)=>i%4?value:paint.get(value)??value)})
  }else append(b,shape)
  const panes=middle?b:glass
  for(const [bit,...corners] of shape.windows){
    const start=panes.pos.length/3
    panes.quad(0x243d4e,...corners,middle?glassUV:undefined)
    windows.push({bit,start,end:start+4,corners})
  }
  printed(b,print,route,model,shape,special)
  if(middle){
    const door=cityBusDoors(car,false,true).geometry,k=b.pos.length/3
    for(const [to,from] of [['pos','position'],['rgb','color'],['tex','uv']])b[to].push(...door.attributes[from].array)
    for(const i of door.index.array)b.idx.push(i+k)
    door.dispose()
    wheels(b,shape,true)
    for(const sign of [-1,1]){
      b.box(0xf1dfbc,sign*.84,.769,-l-.013,.284,.136,.03)
      b.box(0xca3d28,sign*1.014,.876,l+.017,.118,.537,.035)
    }
  }
  const geometry=b.geometry()
  if(!middle){
    geometry.glass=glass.geometry()
    geometry.userData.windows=windows
    geometry.userData.sill=belt
    geometry.userData.busModel=model
  }
  return geometry
}
