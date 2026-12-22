// Small, self-contained profiles for the hanging fabric, shoes and luggage.
// The samples, facings and the shaded side seams all share one room mesh.
const half=Math.PI/2,tau=Math.PI*2
const brass=0xcb9b58,ivory=0xf0ebdf,rubber=0x29282c,oak=0xba926b
const ink=0x30333e,blue=0x334968,sand=0xcab59c
const palettes={
  casual:[ink,0x89756a,0xd4cdc4,0x434d5b,0x4c4940,0x86453a,0xa68764,0x484d45],
  denim:[0x1d2c44,blue,0x597795,0x8cabc9,0x3e5a80,ivory,0x677e95,0xae433c],
  sale:[0x634658,0x47604d,0xc3b3ab,0x2a4663,0xba9634,0xa05548,0x6d799a,0x443746],
  studio:[ivory,sand,0x8f7764,0x412c2a,0x32353a,0xc3c3b9,0xa0a7b6,0x877d61],
  soft:[0xd8bcaa,0xe5cfce,0x8a4866,0xecdbc9,ivory,0xc49798,0x632431,ink],
  sports:[0x204473,0x2584a1,0x659849,0xd57822,0x982e35,0x295a91,0x212632,ivory],
  work:[0x293d53,0x3d4744,0x434243,0xee8f28,0xb7bf50,0x5b636b,0x555752,0x425369],
  bags:[0x47362b,0x523539,0x995032,0x304352,0x87343c,0x29262b,0x666456,0xb8a281],
  shoes:[0x48352a,0x2e2f35,0x624133,0x242527,0xa37143,0x695343,0x40302d,0x423e3d],
  ostin:[ivory,0xdcd5c1,0x706967,0x232e43,0x3f6693,0xf5eddf,0x414666,0x282e37],
  zarina:[0xd1a449,0x573f39,0x8a2c28,0x473031,0x7188aa,0xeddfd5,0xa59361,0x333424],
}
const fades=new Map()
const dim=c=>{
  if(!fades.has(c))fades.set(c,Math.round((c>>16)*.752)<<16|Math.round((c>>8&255)*.751)<<8|Math.round((c&255)*.756))
  return fades.get(c)
}
export const dye=(p,i)=>(palettes[p.code]||palettes[p.kind]||palettes.casual)[(p.salt+i)&7]

// Superellipse sections are oval for sleeves and squarer for stacked stock.
function loft(m,put,n,rows,rounded=1,cap=false,fold=0){
  const power=t=>Math.sign(t)*Math.pow(Math.abs(t),rounded)
  let prev
  for(const [y,rx,rz,color,dx=0,dz=0] of rows){
    const row=[]
    for(let i=0;i<n;i++){
      const a=i*tau/n
      const ripple=fold*Math.sin(3*a+5*y)
      const c=ripple<-.042||Math.sin(a)<-.3?dim(color):color
      row.push(put(c,dx+rx*power(Math.cos(a))*(1+ripple*.5),y,dz+rz*power(Math.sin(a))*(1+ripple)))
    }
    if(prev)m.strip(prev,row)
    if(!prev&&cap)for(let i=2;i<n;i++)m.tri(row[0],row[i],row[i-1])
    prev=row
  }
  if(cap)for(let i=2;i<n;i++)m.tri(prev[0],prev[i-1],prev[i])
}

function frame(m,k,x,y,z,yaw,flat=1){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  return (color,u,h,v)=>m.point(color,...k.point(x+c*u+s*v*flat,y+h,z-s*u+c*v*flat))
}

function shirt(m,pt,c,p,feature=false){
  const shade=dim(c),edge=p.kind==='work'?0xe9f481:shade
  const hi=feature?12:8
  const main=[[.014,.205,.117,shade],[.052,.208,.114,c],[.232,.177,.098,c],
    [.472,.217,.132,c],[.596,.211,.098,c],[.657,.103,.071,shade],[.698,.088,.068,c]]
  if(p.kind==='work')main.splice(3,0,[.31,.193,.126,c],[.314,.194,.127,edge],[.346,.198,.127,edge],[.35,.2,.128,c])
  loft(m,pt,hi,main,.722,false,.119)
  for(const side of [-1,1]){
    const sleeve=[[.034,.046,.048,shade,.249*side,.019],[.096,.059,.057,c,.243*side,.016],
      [.324,.064,.073,c,.242*side,-.024],[.485,.079,.077,c,.225*side,.002],
      [.592,.059,.057,c,.193*side,.012]]
    if(p.kind==='work')sleeve.splice(2,0,[.148,.059,.059,c,.24*side,.007],
      [.151,.059,.059,edge,.24*side,.007],[.184,.062,.061,edge,.24*side,.003],[.187,.062,.061,c,.24*side,.003])
    loft(m,pt,feature?8:5,sleeve,.907,false,.061)
  }
  // A soft collar and a narrow zip terminating at the neckline.
  m.quad(pt(shade,-.095,.648,.068),pt(c,-.011,.559,.133),pt(shade,.095,.648,.068),pt(shade,0,.681,-.066))
  m.quad(pt(ivory,-.005,.597,.124),pt(ivory,.005,.597,.124),pt(shade,.005,.065,.133),pt(shade,-.005,.065,.133))
  if(feature){
    for(const s of [-1,1]){
      m.quad(pt(shade,s*.111,.346,.118),pt(shade,s*.156,.322,.111),
        pt(shade,s*.125,.153,.127),pt(shade,s*.088,.184,.131))
      m.tri(pt(c,s*.083,.681,.094),pt(c,s*.144,.56,.127),pt(shade,s*.026,.592,.142))
    }
    m.quad(pt(ivory,.104,.504,.151),pt(ivory,.156,.504,.148),
      pt(sand,.145,.418,.147),pt(ivory,.097,.424,.151))
  }
}

function dress(m,pt,c){
  const hem=dim(c)
  loft(m,pt,12,[[.008,.279,.113,hem],[.038,.283,.116,c],[.261,.211,.106,c],
    [.691,.127,.067,hem],[.727,.129,.072,hem],[.925,.176,.108,c],[.985,.149,.079,c]],.84,false,.225)
  for(const s of [-1,1]){
    const a=pt(c,.099*s,.952,.064),b=pt(c,.137*s,.959,.041)
    const t=pt(c,.153*s,1.116,0),tip=pt(hem,.123*s,1.104,.017)
    m.quad(a,b,t,tip)
    m.quad(t,tip,pt(hem,.078*s,.977,-.079),pt(hem,.136*s,.975,-.058))
  }
}

function slacks(m,pt,c,wearing=false){
  for(const s of [-1,1]){
    const low=wearing?.116:.02
    const offset=wearing?.135:.091
    loft(m,pt,wearing?8:6,[[low,.067,.077,dim(c),s*offset],
      [low+.037,.074,.073,c,s*offset],[.458,.082,.087,c,s*.096,.027],
      [.732,.093,.107,c,s*.084],[.899,.097,.119,c,s*.079]],.9,false,.08)
  }
  loft(m,pt,8,[[.799,.172,.122,c],[.926,.173,.129,c],[.957,.164,.112,dim(c)]],.744)
}

export function outfit(m,k,x,y,z,i,p,front=false){
  const col=dye(p,Math.floor(i*.456))
  const jeans=p.kind==='denim'&&i%9<5||p.kind==='sale'&&i%7===1
  const long=p.kind==='studio'&&i%7<3||p.kind==='casual'&&i%11<2||p.kind==='sale'&&i%9===5
  const pt=frame(m,k,x,y-(jeans?.984:long?1.138:.721),z,front?-.043:1.434+.036*(i%3),front?1:.52)
  if(jeans)slacks(m,pt,col)
  else if(long)dress(m,pt,col)
  else shirt(m,pt,col,p,front)
  const top=jeans?.937:long?1.074:.657
  const hook=top+.166
  for(const s of [-1,1]){
    m.quad(pt(oak,0,top+.058,.013),pt(oak,s*.195,top-.097,.011),
      pt(oak,s*.194,top-.058,.011),pt(oak,0,top+.081,.014))
  }
  // A flat hanger stem is sufficient even in the dense end-on rows.
  k.box(p.rack,x,y+.056,z,.012,.166,.012)
  if(front)k.box(brass,x+.019,y+.134,z,.054,.013,.013)
  else m.quad(pt(oak,-.011,hook-.038,0),pt(oak,.011,hook-.038,0),
    pt(oak,.011,hook,0),pt(oak,-.011,hook,0))
}

export function boot(m,k,x,y,z,i,p,level=0,yaw=.79){
  const c=p.felt?[0xb3a38b,0x5f5a51,0x955339][i%3]:dye({kind:p.active?'sports':'shoes',salt:p.salt},i)
  const pt=frame(m,k,x,y,z,yaw)
  const sole=p.active?0xe2dfd5:rubber
  // Cross sections follow the sole, heel counter and the toe spring.
  const tall=p.felt||(!p.active&&i%3===0&&level!==1)
  const shape=[[.005,.055,.139,sole],[.034,.063,.149,sole],[.04,.063,.149,p.active?0xe8ecef:dim(c)],[.047,.062,.149,c],
    [.079,.059,.133,c,0,-.013],[.126,.057,.086,c,0,-.042],[.164,.052,.061,c,0,-.064]]
  if(tall)shape.push([.239,.062,.069,c,0,-.056],[.278,.067,.076,dim(c),0,-.055])
  shape.push([tall?.276:.156,.045,.047,0x1e1f23,0,-.058])
  loft(m,pt,8,shape,.767,true)
  if(!tall)for(let q=0;q<3;q++){
    const h=.132-q*.01,u=.031+q*.015
    m.quad(pt(ivory,-.027,h,u),pt(ivory,.027,h,u),pt(sand,.028,h-.006,u+.01),pt(sand,-.028,h-.006,u+.01))
  }
  if(p.active)for(const s of [-1,1]){
    m.quad(pt(ivory,s*.061,.064,-.074),pt(ivory,s*.061,.086,-.072),
      pt(ivory,s*.061,.087,.031),pt(ivory,s*.061,.078,.073))
  }
}

export function mannequin(m,k,x,z,i,p){
  const top=dye(p,i),base=dye({kind:'denim',salt:p.salt},i+1)
  k.box(ivory,x,.064,z,.678,.116,.524)
  const stance=frame(m,k,x,.117,z,.026)
  slacks(m,stance,base,true)
  for(const s of [-1,1]){
    boot(m,k,x+s*.134,.117,z+.043,i,p,1,.026+s*.156)
    k.ball(0xe4e1d5,x+s*.258,1.016,z+.068,.084,.162,.126)
  }
  shirt(m,frame(m,k,x,.996,z,.026),top,p,true)
  k.rod(ivory,x,1.719,z,.121,.137,.119)
  loft(m,stance,12,[[1.605,.039,.037,0xdfd5c9,0,.045],[1.656,.068,.084,ivory,0,.028],
    [1.745,.089,.101,ivory,0,.014],[1.805,.078,.084,ivory],[1.838,.041,.046,ivory]],.99,true)
}

export function purse(m,k,x,y,z,i,p){
  const c=dye({kind:'bags',salt:p.salt},i)
  const pt=frame(m,k,x,y,z,.052*(i%3-1))
  const h=.187+(i%3)*.037,w=.139+(i%2)*.043
  const flare=i%3===0?1.06:.796
  loft(m,pt,8,[[.008,w*.94,.072,dim(c)],[.034,w,.077,c],[h*.642,w*.968,.064,c],
    [h,w*flare,.049,c],[h+.019,w*(flare-.031),.042,dim(c)]],.446,true)
  if(i%4<2){
    m.quad(pt(dim(c),-w*.859,h*.951,.057),pt(dim(c),w*.859,h*.951,.057),
      pt(c,w*.868,h*.511,.083),pt(c,-w*.868,h*.511,.083))
  }
  for(const s of [-1,1]){
    let prev
    for(let j=0;j<=8;j++){
      const a=j*Math.PI/8
      const dx=.079*Math.cos(a),dy=.132*Math.sin(a)
      const row=[pt(c,dx,h+dy,.047*s),pt(dim(c),dx*1.152,h+dy+.019,.047*s)]
      if(prev)m.quad(prev[0],prev[1],row[1],row[0])
      prev=row
    }
    k.box(brass,x+s*.086,y+h-.018,z+.053,.018,.042,.024)
  }
  k.box(brass,x,y+h*.626,z+.084,.046,.027,.014)
  if(i%3===1)k.box(ivory,x+.129,y+.086,z+.076,.062,.098,.018,0,.183)
}

export function caseBag(m,k,x,z,i,p){
  const c=i%3===0?p.suitcase||0xd8a931:dye({kind:'bags',salt:p.salt},i+1)
  const pt=frame(m,k,x,0,z,0)
  const h=.68+.083*(i%3)
  loft(m,pt,12,[[.075,.198,.094,dim(c)],[.119,.229,.129,c],
    [h-.056,.229,.129,c],[h,.199,.114,dim(c)]],.415,true)
  for(const s of [-1,1]){
    for(const n of [-1,1])k.rod(rubber,x+s*.154,.05,z+n*.081,.092,.057,.092,0,half)
    k.box(0xa6a7a5,x+s*.076,h+.108,z-.06,.017,.24,.018)
    k.box(ink,x+s*.078,h+.206,z-.06,.029,.065,.037)
  }
  k.box(ink,x,h+.236,z-.06,.18,.042,.041)
  for(let n=-2;n<=2;n++)k.box(dim(c),x+n*.061,h*.5+.039,z+.129,.021,h-.194,.017)
  k.block(x,z,.481,.317)
}
