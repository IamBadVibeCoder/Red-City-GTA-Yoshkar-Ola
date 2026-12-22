import {BufferGeometry,CanvasTexture,Float32BufferAttribute,Mesh,MeshLambertMaterial,SRGBColorSpace} from 'three'
import {shade} from './light.js'
import {text} from './press.js'

// A packaging surface is drawn once per room. Recessed backs, beams, end
// caps and stock on top are separate 3D objects. No individual meshes for
// the thousands of boxes and bottles in a hypermarket's long aisles.
const W=384,H=256
const styles={
  drink:['glass','ВОДА СОК ЛИМОН ЛАЙМ КВАС','#222e3c #84baa6 #cd7c18 #466575 #278138 #cc2b23'],
  milk:['carton','Молоко КЕФИР СЕМОЛ 3,2%','#68a5db #044380 #6a9c49 #a93528 #d19b35'],
  bread:['loaf','ХЛЕБ ХЛЕБ ХЛЕБ','#ad6427 #a77439 #b07740 #cf9949 #6c3b14'],
  meat:['tray','ФИЛЕ СТЕЙК ФАРШ','#d18179 #bb5c53 #c61421 #d9a69d #de9481'],
  deli:['roll','ЙОЛА ВЕТЧИНА САЛЯМИ','#893c2e #7f2c26 #a55837 #9e2619 #c7a375'],
  frozen:['pack','РЫБА МИНТАЙ ЛЁД МОРОЗ','#186a91 #295283 #3986a4 #295d78 #a74228'],
  food:['box','ПЕЧЕНЬЕ ВАФЛИ ШОКО МЁД','#ae432d #c1a06f #db8d35 #812929 #9551a0'],
  flour:['pack','РИС МУКА ГРЕЧКА 900г','#f5eede #ddd267 #bd4121 #d08422 #8f1911'],
  can:['can','ТОМАТ ГОРОХ ИКРА ГОСТ','#914617 #8d2922 #51a739 #2f6734 #809c33'],
  juice:['box','СОК ЯБЛОКО ВИШНЯ','#693e70 #ec9928 #af2f1e #1e6f4a #bdac29'],
  cheese:['tray','СЫР ГАУДА ХАЛУМИС','#fae6ab #edd18d #d8be62 #e9b65a #cbad50'],
  snack:['pack','ЛУК ЧИПСЫ СЫР ХРУСТ','#376434 #eead1e #91324e #0877a8 #c13a24'],
  dinner:['tray','ОБЕД САЛАТ СУП ЛАНЧ','#ce8632 #cead85 #94ae49 #bd9f53 #eba96f'],
  fruit:['crate','ОВОЩИ ФРУКТЫ ЯБЛОКИ','#52992d #ffb725 #e56323 #b82517 #965439'],
  tea:['box','ЧАЙ ЛЕС КОФЕ ЧАЙ','#142f22 #825430 #134b65 #b58326 #603021'],
  pile:['pallet','ВЕРХ','#967351 #bf9868 #d2ac72 #b99161 #d6bd8b']
}
const kinds=Object.keys(styles)
const col=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
function oval(g,c,x,y,a,b){
  g.fillStyle=c
  g.beginPath()
  g.ellipse(x,y,a,b,0,0,Math.PI*2)
  g.fill()
}
function drawShelf(g,kind,seed){
  const [form,names,paints]=styles[kind],words=names.split(' '),tones=paints.split(' ')
  let tag=7919+1147*seed
  const rand=()=>((tag=Math.imul(tag,1664525)+1013904223>>>0)/4294967296)
  const rows=form==='crate'||form==='pallet'?4:form==='can'?7:form==='glass'?5:6
  const across={glass:22,carton:23,loaf:11,pack:16,box:14,pallet:5,can:23,roll:19,tray:9,crate:5}[form]
  col(g,'#312a25',0,0,W,H)
  for(let i=0;i<rows;i++){
    const step=H/rows,y=(i+1)*step
    const n=across+(i*3+seed)%3,pitch=W/n
    const colors=g.createLinearGradient(0,y-step,0,y)
    colors.addColorStop(0,'#1c1814');colors.addColorStop(.85,'#675d52');colors.addColorStop(1,'#312b22')
    col(g,colors,0,y-step,W,step)
    let label='',color='',height=0
    const per=2+Math.floor(rand()*3)
    for(let j=0;j<n;j++){
      if(j%per===0){
        color=tones[Math.floor(rand()*tones.length)]
        label=words[Math.floor(rand()*words.length)]
        height=step*(.629+rand()*.21)
      }
      if(rand()<.018&&form!=='pallet'&&form!=='crate')continue
      const x=j*pitch,w=pitch*.934,h=height-(rand()-.5)*2
      g.save();g.translate(x+.3,y-5.8-h)
      if(form==='glass'||form==='roll'){
        const juice=form==='glass'
        col(g,color,w*.09,h*.21,w*.86,h*.806)
        oval(g,color,w*.514,h*.248,w*.415,h*.179)
        col(g,color,w*.331,h*.047,w*.349,h*.235)
        col(g,juice?'#d3d9d4':'#e5bf74',w*.296,0,w*.409,h*.105)
        col(g,'#eadfbf',w*.098,h*.467,w*.844,h*.351)
        col(g,juice?'#427493':'#a92919',w*.098,h*.47,w*.844,h*.119)
        oval(g,juice?'#87c747':'#9d3621',w*.52,h*.686,2,2)
      }else if(form==='tray'||form==='loaf'){
        const loaf=form==='loaf'
        col(g,loaf?'#a8784f':'#e2ddcb',0,0,w,h)
        const inner=w-4
        col(g,color,2,1.8,inner,h-4)
        for(let l=0;l<4;l++){
          const a=2+l*inner/4
          oval(g,'rgba(40,24,16,.22)',a+inner/8,h*.474,inner*.141,h*.407)
          oval(g,color,a+inner/8,h*.479,inner*.123,h*.384)
          oval(g,'#fff2dc47',a+inner/10,h*.472,inner*.045,h*.363)
          if(loaf)for(let k=0;k<4;k++)col(g,'#fce4a77d',a+2,h*(.2+.151*k),inner*.12,1.4)
        }
        col(g,'#f4ecce',w*.055,h*.59,w*.425,h*.328)
        text(g,label,w*.259,h*.685,w*.374,'bold 4px sans-serif','#603323')
        col(g,'#48403a',w*.101,h*.789,w*.215,1.9)
      }else if(form==='pallet'){
        const hh=step*.882
        col(g,color,1,h-hh,w,hh)
        col(g,'#89643a',w*.414,h-hh,6,hh)
        col(g,'#9b7955',1,h-hh*.526,w,1.5)
        col(g,'#efeee7',w*.09,h-hh*.8,14,9)
        for(let l=0;l<5;l++)col(g,'#504a43',w*.109+1.93*l,h-hh*.759,.729,4.6)
        g.fillStyle='#594c38';g.fillRect(w*.7,h-hh*.318,7,5)
      }else if(form==='crate'){
        for(let a=0;a<5;a++)for(let b=0;b<4;b++){
          const xx=w*(.11+.193*a+rand()*.046),yy=h*(.06+.249*b)
          oval(g,color,xx,yy,7,7.36)
          oval(g,'#fffae94d',xx-2,yy-2,2,2.4)
          col(g,'#456532',xx+1,yy-4,2,2)
        }
        col(g,'#87633c',0,h*.878,w,h*.144)
      }else{
        const milk=form==='carton',tin=form==='can'
        col(g,milk?'#f5f2ee':color,0,0,w,h)
        if(milk){
          col(g,color,0,0,w,3)
          col(g,color,0,h*.191,w,h*.371)
          col(g,color,w*.609,-1.7,w*.297,3.8)
        }else if(tin){
          col(g,'#c7c4c0',0,0,w,1.7);col(g,'#aaaca7',0,h-2,w,2)
        }else if(form==='pack'){
          col(g,'#f5d894',0,0,w,2.4)
          col(g,'#b67e50',0,h-2,w,1.7)
        }
        const bb=milk?'#16599d':form==='pack'?'#f5da5b':'#9c2517'
        oval(g,'#fdf1cd',w*.5,h*.414,w*.441,h*.202)
        oval(g,bb,w*.5,h*.423,w*.409,h*.142)
        text(g,label,w*.496,h*.427,w*.765,'bold 4px sans-serif',form==='pack'?'#523014':'#ffffff')
        oval(g,milk?'#6a9c47':'#ffce3e',w*.44,h*.739,w*.19,h*.134)
        oval(g,milk?'#3a707c':'#d75425',w*.60,h*.685,w*.173,h*.086)
      }
      col(g,'#ffffff3b',w*.098,h*.063,Math.max(1,w*.061),h*.91)
      col(g,'#24161231',w*.846,h*.048,w*.161,h*.954)
      g.restore()
    }
    col(g,'#15161696',0,y-6.97,W,2)
    col(g,'#a69b84',0,y-5.5,W,5.5)
    col(g,'#e1e4dc',0,y-5.5,W,3.7)
    for(let j=0;j<n;j+=per){
      const x=(j+.636)*pitch
      col(g,(j+seed*i)%3?'#fff5cd':'#ffc119',x,y-6,16,6.1)
      col(g,'#543627',x+2,y-5,6,1)
      col(g,'#6d5641',x+2,y-3,3.5,.9)
      text(g,String(47+Math.floor(rand()*291)),x+12,y-2.67,7,'bold 4px sans-serif','#1f1b1a')
    }
    col(g,'#38372f',0,y-.74,W,.74)
  }
  for(const x of [0,W-3])col(g,'#b2b5b4',x,0,3,H)
}

export function aisleArt(r){
  const p=[],uv=[],n=[],ix=[]
  // At least three shelf faces per long bay. UV order preserves lettering
  // on both sides, including the near face when looking back to the exit.
  function face(kind,x,y,z,w,h,yaw,lean=0){
    const type=kinds.indexOf(kind)
    if(type<0)throw Error('Unknown aisle '+kind)
    const col=type%4,row=Math.floor(type/4)
    const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(lean),b=Math.sin(lean)
    const start=p.length/3
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const dx=(u-.5)*w,dy=(v-.5)*h
      p.push(x+c*dx+s*b*dy,y+a*dy,z-s*dx+c*b*dy)
      n.push(s*a,-b,c*a)
      uv.push((col+.004+.992*u)/4,1-(row+.005+.99*(1-v))/4)
    }
    ix.push(start,start+1,start+2,start,start+2,start+3)
  }
  function finish(){
    if(typeof document==='undefined')return
    const canvas=document.createElement('canvas')
    canvas.width=W*4;canvas.height=H*4
    const ctx=canvas.getContext('2d',{alpha:false})
    kinds.forEach((kind,i)=>{
      ctx.save();ctx.translate(i%4*W,Math.floor(i/4)*H)
      ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip()
      drawShelf(ctx,kind,i)
      ctx.restore()
    })
    const map=new CanvasTexture(canvas)
    map.colorSpace=SRGBColorSpace
    const geo=new BufferGeometry()
    geo.setIndex(ix)
    geo.setAttribute('position',new Float32BufferAttribute(p,3))
    geo.setAttribute('normal',new Float32BufferAttribute(n,3))
    geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
    const material=shade(new MeshLambertMaterial({map}),r.lighting)
    const mesh=new Mesh(geo,material)
    mesh.name='Упаковка и ценники'
    r.scene.add(mesh)
    r.extra.push(mesh)
  }
  return {face,finish}
}
