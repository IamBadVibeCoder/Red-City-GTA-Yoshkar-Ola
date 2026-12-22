// Run with the local Vite server and CHROME_BIN if using system Chromium.
// Isolated from the user's saved campaign. Exercises the real phone renderer.
import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
const origin=process.env.NETWORK_ORIGIN||'http://127.0.0.1:5187'
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--disable-dev-shm-usage']})
const issues=[]
try{
  const page=await browser.newPage({viewport:{width:1152,height:648},hasTouch:true})
  page.on('pageerror',err=>issues.push(err.stack))
  await page.route(origin+'/network-lab',route=>route.fulfill({contentType:'text/html',body:
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0}</style><div id="dialogs"></div>'}))
  await page.goto(origin+'/network-lab')
  await page.evaluate(async()=>{
    await Promise.all(['base','panel','phone'].map(s=>import('/src/'+s+'.css')))
    await import('/node_modules/@fontsource-variable/roboto-condensed/index.css')
    const {openNetwork}=await import('/src/blues/network.js')
    const {points}=await import('/src/blues/places.js')
    const {BluesCampaign}=await import('/src/blues/campaign.js')
    const campaign=new BluesCampaign()
    const g=window.g={blues:campaign.state,player:{hp:100,...points.poi_ruem_garage},campaign,
      car:{hp:72,speed:0},owned:[],clip:[],rounds:[],settings:{},sound:{},adjust(){},life:{wanted:0,cars:[]},
      day:1,minutes:920,money:1300000,bank:2400,inventory:{},fines:[],enemies:[],save(){},hint(t){this.lastHint=t},
      startQuest(id){return campaign.take(this,id)},cancelQuest(){return campaign.cancel(this)}}
    const ui={g,layer:document.querySelector('#dialogs'),open(){return true},close(){this.cleanup?.();this.layer.replaceChildren()}}
    window.openLab=()=>openNetwork(ui)
    window.openLab()
    await document.fonts.ready
  })
  const at=s=>page.locator('#ks '+s)
  const tap=async label=>at('button[aria-label="'+label+'"]').first().tap({timeout:1800})
  const frames=[[1152,648],[844,390],[568,320],[1040,480,true],[640,340,true]]
  for(const [width,height,ride] of frames){
    await page.setViewportSize({width,height})
    await page.evaluate(ride=>{
      const layer=document.querySelector('#dialogs')
      layer.classList.toggle('ride-phone',!!ride)
      if(ride&&!document.querySelector('#onboard')){
        const el=document.createElement('div')
        el.id='onboard';el.innerHTML='<b>Маршрут №12</b><span>Следующая остановка · Центр</span><button>Выйти</button>'
        layer.prepend(el)
      }
    },ride)
    for(let i=-1;i<=16;i++){
      if(i===16)await tap("Сервисы")
      else if(i>=0)await at(".ks-app").nth(i).tap({timeout:1800})
      const tabs=await at('nav button').count()
      for(let j=0;j<Math.max(tabs,1);j++){
        if(j)await at('nav button').nth(j).tap({timeout:1800})
        const check=await page.evaluate(()=>{
          const root=document.querySelector('#ks'),frame=root.getBoundingClientRect()
          const overflow=Array.from(root.querySelectorAll('main,button,article')).filter(e=>e.scrollWidth-e.clientWidth>3)
          return {bounds:frame.top>=-1&&frame.left>=-1&&frame.bottom<=innerHeight+1&&frame.right<=innerWidth+1,
            spill:overflow.map(e=>e.textContent.slice(0,40)),label:/undefined|NaN|\bm_(?:int|[1-5])_\d+|\bside_[a-z_]+/.test(root.textContent)}
        })
        if(!check.bounds||check.spill.length||check.label)issues.push([width,i,j,check])
      }
      if(process.env.NETWORK_SCREENSHOTS&&[-1,8,12,14,16].includes(i))await page.screenshot({path:process.env.NETWORK_SCREENSHOTS+'/network-'+width+'-'+i+'.png'})
      if(i>=0)await tap('Все приложения')
    }
    console.log(width+'×'+height+(ride?' · в пути':''),issues.length)
  }
  await page.evaluate(()=>{document.querySelector('#dialogs').classList.remove('ride-phone');window.openLab()})
  await tap('БанкЙола + КК')
  await tap('Купить')
  assert.equal(await page.evaluate(()=>g.blues.player.koksha_coin),1.25)
  await tap('Предприятия')
  await at('article button').nth(1).tap()
  assert.equal(await page.evaluate(()=>g.blues.player.owned_businesses.length),2)
  await tap('Все приложения')
  await tap('Свой Круг')
  await tap('Команда')
  await tap('Позвать')
  assert.equal(await page.evaluate(()=>g.blues.active_crew.length),1)
  await tap('Все приложения')
  await tap('Касса-12')
  await at('article button').nth(1).tap()
  await tap('Начать')
  assert.equal(await page.evaluate(()=>g.campaign.side),null)
  await tap('Остаться в сюжете')
  assert.equal(await page.evaluate(()=>g.campaign.side),null)
  await tap('Начать')
  await tap('Взять задание')
  assert.equal(await page.evaluate(()=>g.campaign.side?.site.id),'rob_loc_02')
  await page.evaluate(()=>{g.dialogue=null;window.openLab()})
  await tap('Дело-Реестр')
  await tap('Вернуться к истории')
  assert.equal(await page.evaluate(()=>g.campaign.side),null)
}finally{
  await browser.close()
  assert.deepEqual(issues,[])
}
