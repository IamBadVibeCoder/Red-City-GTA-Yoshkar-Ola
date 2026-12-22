// Original shop materials and displays, painted offline once in a local
// HTML canvas. No maps, photographs or commercial artwork are embedded.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
try{
  const page=await browser.newPage()
  const image=await page.evaluate(()=>{
    let seed=641177
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const size=192,canvas=document.createElement('canvas'),c=canvas.getContext('2d')
    canvas.width=size*8;canvas.height=size*8
    const fill=(tone,x,y,w,h)=>{c.fillStyle=tone;c.fillRect(x,y,w,h)}
    const gradient=(x,y,u,v,...tones)=>{
      const g=c.createLinearGradient(x,y,u,v)
      tones.forEach((f,i)=>g.addColorStop(i/(tones.length-1),f));return g
    }
    const pane=(tone,p)=>{
      c.fillStyle=tone;c.beginPath();c.moveTo(...p[0])
      for(let j=1;j<p.length;j++)c.lineTo(...p[j])
      c.closePath();c.fill()
    }
    const line=(tone,x,y,u,v,width=1)=>{
      c.lineWidth=width;c.strokeStyle=tone;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
    }
    const circle=(tone,x,y,r)=>{
      c.fillStyle=tone;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
    }
    const text=(s,x,y,sz,width,tone='#fff8e4')=>{
      c.font='bold '+sz+'px "DejaVu Sans"';c.textAlign='center';c.textBaseline='middle'
      c.fillStyle=tone;c.fillText(s,x,y,width)
    }
    function tile(n,contents,w=1){
      c.save();c.translate(size*(n%8),size*Math.floor(n/8))
      c.beginPath();c.rect(0,0,size*w,size);c.clip();contents()
      c.restore()
    }
    const grain=(n,intensity=1)=>{
      for(let j=0;j<n;j++)
        fill(rnd()<.48?'rgba(246,236,215,'+.137*intensity+')':'rgba(34,28,21,'+.138*intensity+')',
          rnd()*size,rnd()*size,1+rnd()*3,1+rnd()*2.2)
    }
    const colour=['#e5e3db','#4d605f','#babfc4','#1d6598','#a34234','#65645f','#dab449','#3e434a']
    for(let i=0;i<8;i++)tile(i,()=>{
      fill(colour[i],0,0,size,size)
      for(let k=0;k<2;k++){
        const w=i===5?24:48,h=i<2?48:96
        for(let x=0;x<192;x+=w)for(let y=0;y<192;y+=h){
          fill('#55403209',x,y,w-1,h-1)
          fill(gradient(x,y,x+w,y+h,'#49494808','#f3eee419','#2b1f1114'),x,y,w,h)
        }
      }
      for(let x=0;x<192;x+=i===5?8:48){
        fill('#110f0b52',x,0,1.3,192);fill('#ffeddf3d',x+1,0,1,192)
      }
      for(let y=0;y<192;y+=i<2?48:96){
        fill('#18191750',0,y,192,1.3);fill('#ffeed638',0,y+1,192,1)
      }
      grain(i<2?7300:2600,i<2?.83:.44)
    })
    for(let i=0;i<8;i++)tile(8+i,()=>{
      fill(gradient(0,0,12,192,'#263f59','#4b6c85','#89a3b8','#a7b3b0','#536774','#373f47'),0,0,192,192)
      for(let j=0;j<32;j++){
        const x=rnd()*192,y=16+rnd()*68
        fill(gradient(0,y,0,y+18,'#c7d6de00','#b6c0cd16','#b8c2ca00'),x-57,y,114,18)
      }
      for(let j=0;j<7;j++){
        const x=j*31-9,y=95+rnd()*44
        fill('#32465862',x,y,30,162-y);fill('#2b384755',x+27,y,4,162-y)
        for(let a=0;a<4;a++)for(let b=y+4;b<153;b+=7)fill(rnd()<.1?'#e1cf9d61':'#31414e53',x+a*7+1,b,4,5)
      }
      for(let j=0;j<8;j++){
        const x=rnd()*192,y=119+rnd()*30
        fill('#4149426b',x,y,1.6,169-y)
        const R=5+15*rnd()
        for(let k=0;k<90;k++){
          circle(rnd()<.5?'#5c60422b':'#55463936',x+R*(rnd()-.5),y+R*(rnd()-.5)*1.61,1+rnd()*3.4)
        }
      }
      fill('#34455439',0,153,192,39)
      for(let j=0;j<6;j++){
        const x=rnd()*192,y=149+rnd()*7
        fill(j%3?'#28313e63':'#dddaca55',x,y,28,7)
        fill('#303e4d76',x+4,y-4,17,5)
        circle('#28354095',x+5,y+7,2.1);circle('#28354093',x+22,y+7,2.1)
      }
      for(let o=8;o<126;o+=84)fill('#e1e4dc1c',o,45,56,1.6)
      const x=-130+rnd()*190
      pane('#e7ede918',[[x,192],[x+56,192],[x+195,0],[x+138,0]])
      fill(gradient(0,0,0,192,'#151c2796','#71818b02','#08131e49'),0,0,192,192)
      grain(1550,.45)
    })
    const assets=['#d29d47','#ebd1af','#a14733','#879153','#82362b','#654535','#526884','#caa180']
    const palette=['#d96839','#984749','#78b18d','#4d8c8f','#4479a5','#d8a459','#764cb5','#b67938']
    function stock(a,b,width,height,kind){
      const large=kind===1||kind===4
      for(let y=b;y<b+height;y+=large?39:19){
        fill('#363530',a,y,width,large?41:22)
        let x=a+1
        while(x<a+width-4){
          const tone=assets[~~(8*rnd())]
          if(kind===1){
            const T=8+rnd()*12
            pane(tone,[[x,y+11],[x+5,y+6],[x+12,y+6],[x+T,y+12],[x+12,y+17],[x+13,y+35],[x+4,y+35],[x+3,y+17]])
            fill('#30282171',x+7,y+6,3,28);x+=13
          }else if(kind===4){
            fill('#101d2a',x,y+3,28,29)
            fill(gradient(x,y,x+19,y+35,tone,'#222c42'),x+1,y+4,26,26)
            fill('#d4d7cb',x+3,y+33,7,3);x+=31
          }else{
            const w=4+rnd()*8,h=7+8*rnd(),t=y+17-h
            fill(kind===2?'#ddd7c2':tone,x,t,w,h)
            fill(kind===2?tone:'#e0d2b279',x,t+h*.53,w,2)
            fill('#1e212653',x+w-1,t,1.5,h);x+=w+.57
          }
        }
        fill('#c9bba5',a,y+(large?36:17),width,1.87)
      }
    }
    for(let i=0;i<16;i++)tile(16+i,()=>{
      const k=i%8,tone=palette[k]
      fill(gradient(0,0,0,192,'#333b3d','#917c63','#877057','#514332'),0,0,192,192)
      for(let j=0;j<11;j++)line('#3e382f',22*j,-3,19*j+7,48,.65)
      for(let j=0;j<4;j++)for(let h=0;h<3;h++){
        const x=41*j+19,y=14+h*12
        fill('#ffecc71a',x-11,y-4,41,12);fill('#fff3dd',x,y,24,2.2)
      }
      for(let j=0;j<4;j++){
        const x=j*53-4
        fill(tone,x,48,49,9);stock(x,57,49,77,k)
      }
      pane('#a28a66',[[16,134],[168,134],[211,199],[-29,199]])
      for(let j=0;j<8;j++)line('#604b3661',j*38-39,192,52+j*11,135,1)
      if(k===3||k===6){
        const label=k===3?'КАССА':'ВЫДАЧА'
        fill('#d9d3c3',0,47,192,93);fill(tone,0,48,192,23)
        text(label,87,59,12,123)
        for(let j=0;j<3;j++){
          const x=j*66+4
          fill('#788585',x,77,51,36);fill('#bec6bc',x+3,79,45,29)
          fill('#272c30',x+4,99,23,17);fill('#c1b09c',x,115,53,28)
          fill(tone,x,137,53,6)
        }
      }else if(k===5){
        fill('#b87f4c',0,45,192,92)
        for(let j=0;j<3;j++){
          const x=5+j*63
          fill('#2b302f',x,50,53,67)
          for(let t=0;t<6;t++)fill('#e9c683',x+7,t*8+59,27+15*rnd(),1.6)
          fill('#765033',x+14,131,5,39);fill('#ecc886',x,128,45,5)
          line('#342521',x+31,0,x+31,45,1.4);circle('#f4b65d',x+31,46,7)
        }
      }else{
        const x=i<8?9:88
        fill('#614f3a',x,122,103,54)
        stock(x+1,124,101,28,k)
        fill('#b8a476',x,162,103,6)
      }
      fill(gradient(0,0,123,192,'#233a4a72','#767f8275','#0d192254'),0,0,192,192)
      pane('#b5c5ce26',[[16,192],[51,192],[182,0],[149,0]])
      fill('#262a2d4d',0,0,192,9)
      fill('#ecdbc033',0,10,192,2);grain(2401,.51)
    })
    for(let i=0;i<4;i++)tile(32+i,()=>{
      const triangles=['#5dac6a','#4eae73','#539fb6','#208b91','#99b74f','#b7c852','#417ba5','#db8424','#448f54','#228353']
      fill('#469d63',0,0,192,192)
      for(let k=0;k<87;k++){
        const x=rnd()*215-11,y=rnd()*211-9
        pane(triangles[Math.floor(rnd()*10)],[[x,y],[x+21+rnd()*41,y-16+rnd()*31],[x+61*rnd(),y+10+rnd()*42]])
      }
      fill(gradient(0,0,0,192,'#12814d75','#51895217','#147d6d19'),0,0,192,192)
    })
    for(let i=0;i<4;i++)tile(36+i,()=>{
      fill(i%2?'#383c46':'#e6dbc9',0,0,192,192)
      for(let k=0;k<26;k++)fill('#1c242c63',k*8,0,2.8,192)
      if(i<2)for(let k=0;k<12;k++)fill('#17161c68',0,k*16,192,2)
      else for(let k=0;k<6;k++)for(let j=0;j<6;j++)circle('#515657',k*32+15,j*32+15,2.82)
      grain(1755,.7)
    })
    const labels=[
      ['ЦЕНТРАЛЬНЫЙ РЫНОК','#242d2f','#eff5ef'],['ДОМ ТОРГОВЛИ','#203e60','#efe7ce'],
      ['ЭССЕН','#121b22','#fc4933'],['ПЛАНЕТА','#bc2365','#fffbec'],
      ['ЛЕНТА','#265483','#ffce27'],['ДОМ БЫТА','#314f70','#f0f3db'],
      ['ZELEN','#eceddd','#224e32'],['ЙОЛА-МАРКЕТ','#d5d3c9','#ad2120']
    ]
    for(let i=0;i<labels.length;i++)tile(40+i*2,()=>{
      const [name,bg,ink]=labels[i]
      fill(bg,0,0,384,192)
      fill('#fff2d929',0,8,384,4);fill('#100f123f',0,179,384,7)
      c.save();c.scale(1,1.8);text(name,192,56,65,344,ink);c.restore()
      grain(1143,.38)
    },2)
    for(let i=0;i<8;i++)tile(56+i,()=>{
      fill(gradient(0,0,42,192,palette[i],'#282f36'),0,0,192,192)
      for(let j=0;j<11;j++){
        circle('#fff3d718',rnd()*192,rnd()*192,7+rnd()*31)
      }
      if(i===2){
        fill('#ecf3eb',73,24,46,141);fill('#ecf3eb',26,71,140,47)
      }else{
        text(['ПРОДУКТЫ','СТИЛЬ','АПТЕКА','БАНК','ТЕХНИКА','КОФЕ','ЗАКАЗЫ','ДОМ'][i],96,43,26,158)
        for(let j=0;j<3;j++){
          fill('#fbf0d95e',24,68+j*17,129-j*24,3)
          circle('#fbeddc91',101+j*27,143,10)
        }
      }
    })
    // Pickup points. A preparation desk or a curtain bay; no packaged
    // grocery shelves. Painted last to preserve the seed of other shops.
    for(const i of [22,30])tile(i,()=>{
      fill(gradient(0,0,0,192,'#393e45','#adaba7','#eee7d8','#c2b9ae','#796e5f'),0,0,192,192)
      for(let y=1;y<52;y+=13)line('#625f57',0,y,192,y,.55)
      for(let x=-90;x<=300;x+=48){
        const X=(x-96)*.34+96
        line('#565754',x,0,X,49,.55)
        line('#504d49',x,192,X,130,.76)
      }
      for(let j=0;j<3;j++)
        for(let x=14;x<190;x+=71){
          fill('#eee9cd34',x-11,6+j*15,54-j*5,15)
          fill('#fefceb',x,11+j*15,32-j*5,6-j)
        }
      fill(gradient(0,51,0,133,'#a8a6a4','#dddace','#ada8a1'),0,50,192,84)
      fill('#646469',0,130,192,5)
      for(let y=137;y<=192;y+=(y-125)*.51)line('#514c4596',0,y,192,y,1)
      if(i===22){
        fill('#494a4d',3,62,47,71)
        fill('#2d3035',9,66,34,65)
        fill('#8898a6',53,60,130,28)
        text('ВЫДАЧА ЗАКАЗОВ',118,74,11,113)
        fill('#7e8184',58,120,127,33)
        fill('#d7d1c5',58,118,124,32)
        fill('#455362',58,144,124,7)
        fill('#54483a',56,114,131,5)
        fill('#565454',87,107,8,7)
        fill('#303137',73,94,34,16)
        fill('#9c9274',73,108,33,1)
        fill('#4e493e',121,108,8,6)
        line('#28272a',50,104,72,109,3)
        for(const [x,y,w,h] of [[6,130,35,24],[13,112,29,18],[129,92,34,22],[133,80,23,12],[162,99,19,15]]){
          fill('#8e6e52',x,y,w,h)
          fill('#c9a275',x,y,w-4,h-2)
          fill('#957853',x+w*.36,y,4,h-3)
          fill('#eeeada',x+2,y+2,8,5)
          for(let q=0;q<7;q+=2)fill('#655d55',x+2+q,y+4,1,2)
        }
      }else{
        fill('#b4b1a6',0,46,192,7)
        for(const x of [6,69,132]){
          fill('#716a64',x-3,60,61,83)
          for(let j=0;j<7;j++){
            const start=x+j*8
            fill(gradient(start,0,start+8,0,'#55565f','#a8a9ab','#86868b','#5b5962'),start,61,8,80+rnd()*3)
          }
          fill('#434548',x-3,57,62,4)
        }
        fill('#3b3938',23,146,6,21);fill('#45413f',85,145,5,21)
        fill('#7c6554',16,139,82,11)
        fill('#c0a99b',16,139,82,3)
        fill('#807065',148,135,27,24)
        for(let j=0;j<22;j++){
          const x=136+45*rnd(),y=84+51*rnd()
          line('#405844',x,y,162,136,2);circle('#3e5a44',x,y,2+rnd()*4)
        }
      }
      fill(gradient(0,0,123,192,'#2d486164','#5772863d','#13263472'),0,0,192,192)
      pane('#e5f1ff1f',[[19,192],[59,192],[172,0],[129,0]])
      grain(1801,.44)
    })
    return canvas.toDataURL('image/webp',.91).split(',')[1]
  })
  writeFileSync(new URL('../../public/town-retail.webp',import.meta.url),Buffer.from(image,'base64'))
}finally{await browser.close()}
