// Raised seams and draping are shared by every bed, curtain and sofa in
// one room. Coordinates are in the display's local frame along the wall.
const pi=Math.PI,sides=[-1,1]
const power=(a,n)=>Math.sign(a)*Math.pow(Math.abs(a),n)
const white=0xfffefa

export function cushion(m,k,color,x,y,z,w,h,d,pitch=0,stitch=false){
  const c=Math.cos(pitch),s=Math.sin(pitch)
  let previous
  const samples=24
  const steps=stitch?[-1.571,-1.34,-.99,-.48,-.035,0,.035,.48,.99,1.34,1.571]:[-1.571,-1.3,-.56,0,.56,1.3,1.571]
  for(const angle of steps){
    const seam=stitch&&angle===0
    const radius=Math.pow(Math.max(0,Math.cos(angle)),.46)+(seam?.013:0)
    const b=.5*h*power(Math.sin(angle),.63)
    const row=[]
    for(let i=0;i<samples;i++){
      const a=i*2*pi/samples
      const u=.5*w*power(Math.cos(a),.44)*radius
      const v=.5*d*power(Math.sin(a),.44)*radius
      const height=b+(stitch?.032*h*radius*Math.cos(a*12.01):0)
      row.push(m.point(seam?0xb7af9f:color,...k.point(x+u,y+c*height-s*v,z+s*height+c*v)))
    }
    if(previous)m.strip(previous,row)
    previous=row
  }
}

// A long cover continues over both sides of the mattress. Separate rows
// along the skirt keep the top almost flat and form folds near the floor.
function cover(m,k,x,y,z,w,d,color,drop,seed,decor=false){
  const a=w/2,profile=[[-a-.063,-drop],[-a-.044,-drop+.029],[-a-.041,-drop*.39],[-a-.017,-.046],[-a,-.012],[-a+.035,.005]]
  for(let i=-6;i<7;i++)profile.push([i*a*.138,.012])
  for(let i=5;i>=0;i--)profile.push([-profile[i][0],profile[i][1]])
  const steps=decor?15:31
  let previous
  for(let i=0;i<=steps;i++){
    let v=d*i/steps,h=0
    if(!decor&&i>=steps-2){
      v=d-.029+(i+2-steps)*.018
      h=[-.019,-.058,-.184][i+2-steps]
    }
    const row=profile.map(([u,height],j)=>{
      const scale=1+Math.max(0,-height)*2.65
      const folds=Math.sin(v*34+seed+height*4)+.44*Math.cos(v*54+u*5+seed)
      const bow=Math.sin(6*u+.87)*.011+Math.cos(u*24+v*5)*.003
      const du=height<-.018?.067*height*folds:0
      const dy=Math.sin(u*19+.23)*.0035+.003*Math.cos(v*25+seed)+.002*folds*scale+bow*.52
      const band=decor&&(i===1||i===steps-1)
      const edge=decor&&(j===0||j===profile.length-1)
      return m.point(band||edge?0xcbb599:color,...k.point(x+u+du,y+height+h+dy,z+v+bow))
    })
    if(previous)for(let j=1;j<row.length;j++)m.quad(previous[j-1],row[j-1],row[j],previous[j])
    previous=row
  }
}

export function sleepingPlace(m,k,p,offset=0,y=0){
  const narrow=p.twin||p.single
  const width=narrow?.926:1.858
  const wood=p.code==='nikitin'?0x3e2a21:0x886141
  const under=p.code==='revizor'?0x655243:wood
  const sheets=p.code==='revizor'?0xa4ddd3:white
  k.box(0x362a27,offset,.168+y,1.049,width-.106,.296,1.954)
  k.box(under,offset,.288+y,1.114,width+.021,.192,2.073)
  k.box(0xd8d5d0,offset,.452+y,1.112,width,.188,2.036)
  cover(m,k,offset,.563+y,.189,width,1.993,sheets,.262,.63+offset)
  const long=['nikitin','virginia','evrika','twenty','tair','train','zebra','sloboda'].includes(p.code)
  cover(m,k,offset,.589+y,long?.953:1.468,width+.052,long?1.196:.587,p.runner,.274,.51+offset,true)
  const pillows=narrow?[0]:[-.425,.436]
  for(const v of pillows){
    cushion(m,k,white,offset+v,.651+y,.485,.763,.201,.524,.245,true)
    if(['azimut','virginia','train'].includes(p.code))cushion(m,k,0xfbfbf8,offset+v,.783+y,.454,.729,.19,.491,.443,true)
  }
}

export function curtain(m,k,color,x,y,w,h,tied=false,bulge=.124){
  let previous
  const n=35
  for(let j=0;j<=9;j++){
    const t=j/9
    const scale=tied?1-.716*Math.exp(-42*(t-.67)**2):1-.094*t+.052*Math.sin(5.2*t)
    const row=[]
    for(let i=0;i<=n;i++){
      const a=2*pi*(i/n*6+.056*Math.sin(6*t+.23*i))
      const u=(i/n-.5)*scale*w,v=.15+bulge*Math.cos(a)*scale
      row.push(m.point(color,...k.point(x+u,y+h*(.5-t)+.014*Math.cos(a)*t,v)))
    }
    if(previous)for(let i=1;i<row.length;i++)m.quad(previous[i-1],row[i-1],row[i],previous[i])
    previous=row
  }
  if(tied)k.rod(0xb28b41,x,y-h*.17,.15,w*.326,.098,bulge*1.94)
}

export function seat(m,k,color,x=0,z=0,arms=false,h=.9){
  for(const u of sides)for(const v of sides){
    k.rod(0x493023,x+u*.204,.206,z+v*.188,.039,.423,.039,0,.093*u,-.08*v)
  }
  cushion(m,k,color,x,.437,z,arms?.671:.501,.139,.551)
  cushion(m,k,color,x,(h+.393)/2,z-.248,arms?.667:.519,h-.317,.158,-.114)
  if(arms)for(const s of sides)cushion(m,k,color,x+s*.31,.532,z-.025,.105,.36,.549,-.125)
}
