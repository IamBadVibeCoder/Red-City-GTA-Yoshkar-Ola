// Real room and character logic. All poses are reached by advancing time.
// The only commands that induce a gesture here are room.react('buy'|'rob').
import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {WEBKIT,CHROMIUM,QA_DIR,WIDE,QA_URL}=process.env
const out=QA_DIR||'../red-city-qa/inns/living'
const args=process.argv.slice(2)
const list={
  '7473b':['table-sip','guest-chat','bar-pour','desk-wipe'],
  7473:['table-eat','guest-sip','table-chat','bar-brew'],
  1428:['table-chat','table-eat','guest-sip'],
  1564:['table-eat','guest-sip'],
  7472:['table-sip','guest-chat','bar-pour'],
  969:['table-sip','table-eat','desk-brew'],
  1764:['table-chat','guest-eat'],
  2013:['table-sip','guest-chat'],
  1462:['desk-write','desk-stamp','bar-read','waiting-read'],
  2166:['bar-type','desk-offer','desk-write','waiting-check'],
  57:['queue-pay','queue-accept','queue-leave','queue-advance','desk-scan','queue-alarm'],
  55:['host-photo','portrait','wide'],
  278:['wide','desk-pour'],
  903:['wide','portrait'],
  1027:['wide','desk-pack'],
  2008:['wide','salon','stylist-tool','mirror','counter','fitting','magazine'],
  54:['wide','salon','stylist-tool'],
  354:['wide','studio','nails-write','nails-chat'],
  595:['wide','studio','counter'],
  844:['wide','studio'],
  852:['wide','studio','sofa'],
  7484:['wide','frames','shades'],
  1844:['wide','demo','cook-tool','goat','tray','moon','table-chat'],
  1845:['wide','counter','labels'],
  1107:['wide','portrait'],
  7536:['wide','panorama','highrise','host-photo','maket','lift','terrace'],
  1558:['wide','puppets','flights','ancient','camp','costumes','beads','studyhall','till','countertop','office','factory'],
  1906:['wide','table-read','guest-read','desk-stamp','bar-read']
}
const pairs=args.length?args.flatMap(key=>{
  const [id,...view]=key.split('-')
  return view.length?[[id,view.join('-')]]:list[id].map(name=>[id,name])
}):Object.entries(list).flatMap(([id,keys])=>keys.map(name=>[id,name]))
await mkdir(out,{recursive:true})
const browser=WEBKIT?await webkit.launch({executablePath:WEBKIT}):await chromium.launch({
  executablePath:CHROMIUM,args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
const issues=[]
try{
  const page=await browser.newPage({viewport:WIDE?{width:1280,height:720}:{width:844,height:390},hasTouch:!WIDE})
  page.setDefaultTimeout(75000)
  const issue=msg=>{issues.push(msg);console.error(msg)}
  page.on('pageerror',err=>issue(err.stack||err.message))
  page.on('console',m=>{if(m.type()==='error')issue(m.text())})
  page.on('response',r=>{if(r.status()>=400)issue(r.url()+' '+r.status())})
  await page.goto((QA_URL||'http://127.0.0.1:5187/qa.html')+'?q='+(WIDE?'2':'0&mobile=1'))
  await page.waitForFunction(()=>window.render)
  await page.evaluate(async()=>{
    window.make=(await import('/src/indoors/index.js')).makeRoom
    s.life.cars.length=0
    s.life.reset()
    s.life.people.length=0
    s.partner=null
    s.minutes=887
    s.weather=(await import('/src/render/sky.js')).forecast(s.minutes)
    s.cameraYaw=0;s.pitch=.082;s.t=10
  })
  for(const [id,name] of pairs){
    const summary=await page.evaluate(([id,name])=>{
      s.room?.dispose()
      const d=rc.world.doors[parseInt(id)]
      if((d.b.seventh||d.b.coffeeHouse)&&rc.terrain.focus&&Math.hypot(d.x-rc.terrain.focus.x,d.z-rc.terrain.focus.z)>45){
        s.room=null
        Object.assign(s.player,{x:d.x+d.nx*2.7,z:d.z+d.nz*2.7,yaw:Math.atan2(-d.nx,d.nz),ground:0,y:0,speed:0})
        s.cameraYaw=s.player.yaw
        rc.terrain.update(s.player,s.t,s.weather.wet,true)
        rc.landmarks?.update(s.player,s.minutes,s.t)
        render()
      }
      const foreground=name==='seafood'?d.tenants.find(t=>t.name==='Мидийное место'):
        +id===1951?d.tenants.find(t=>t.name==='Братец Хо'):
        ['shopping','cafeline','led'].includes(name)?d.tenants.find(t=>t.name==='БлинБери'):
        ['fitness','run','practice','tempo','bench','basket','net','penalty','swim','race','paddock','horse','arch','climb','court','serve','ducks','fans','studiofit','board','shelt','stand','studiomirror','trial','gym'].includes(name)?
        d.tenants.find(t=>['sports_centre','sports_hall','stadium','fitness_centre','dance'].includes(t.type)):
        ['hotline','cafeteria','canal','postcards','pans'].includes(name)?d.tenants.find(t=>/^простая еда$/iu.test(t.name)):
        ['openhouse','family','sports','driving','trainer','goal','chimes','abc','rally','illustration'].includes(name)?
          d.tenants.find(t=>['driving_school','kindergarten','language_school','summer_camp','childcare','driver_training'].includes(t.type)):
        ['stalls','stallsrear','applause','seats','booth','stageprop'].includes(name)?
          d.tenants.find(t=>['theatre','cinema','community_centre'].includes(t.type)):
        ['souvenirs','giftwall','giftcase'].includes(name)?
          d.tenants.find(t=>['gift','craft','kiosk'].includes(t.type)):
        name==='salonprints'?d.tenants.find(t=>t.type==='arts_centre'):
        ['coffeehouse','gallerywall','latte','teatime','slides','lattes','panes'].includes(name)?
          d.tenants.find(t=>t.type==='cafe'&&['Пол-неба','Кофевилль'].includes(t.name)):
        ['counterbar','venue','nightwall','gig','lanes','bistro','moonlight','aislebar','clubroom'].includes(name)?
          d.tenants.find(t=>['bar','pub','nightclub','hookah_lounge'].includes(t.type)):
        +id===1370?d.tenants.find(t=>t.type==='bed'):
        +id===423?d.tenants.find(t=>t.type==='window_construction'):
        +id===1107?d.tenants.find(t=>t.name==='Пульс-Радио'):
        [1002,1742,2013,2060,348,361,405,919,1223,1957,1967,2041,2042,2218,2291].includes(+id)&&
          ['sample','beauty','perfume','vanity','shades','rack','palette','blotter','aisles','coscounter','home','island','display'].includes(name.split('-')[0])?
          d.tenants.find(t=>['cosmetics','chemist','perfumery'].includes(t.type)):
        name==='treatment'||name==='clinic'?d.tenants.find(t=>t.type==='dentist'||t.name==='Зоомир'||t.name==='Айболит')??d.tenants[0]:
        +id===1844?d.tenants.find(t=>t.type==='museum'):
        [7499,2452,1734,1318,2359,2162,2309,1595].includes(+id)?d.tenants.find(t=>t.name==='Сернурский сырзавод'):
        +id===354?d.tenants.find(t=>t.type==='beauty'):
        +id===2193?d.tenants.find(t=>t.type==='tattoo'):
        +id===1451?d.tenants.find(t=>t.type==='optician'):
        d.tenants[id.endsWith('b')?1:0]
      const r=s.room=make(d,foreground)
      const [view,action,phase]=name.split('-')
      if(view==='swatched'||view==='recolor'||view==='slide')r.objects[0].read()
      if(view==='keys')r.objects.find(o=>o.prompt==='Сыграть этюд').read({sound:{piano(){}},settings:{audio:true}})
      const atQueue=view==='queue'
      const atSeats=['table','guest','waiting','nails'].includes(view)
      const mirror=['mirror','vanity','studiomirror'].includes(view)?r.mirror:null
      const n=view==='sample'?r.visitors.find(a=>a.job==='sampler'):view==='cook'?r.visitors.find(a=>a.job==='cheesemaker'):view==='host'||view==='stylist'?r.visitors.find(a=>a.job):atQueue?r.queue?.members[0]:atSeats?r.waiting[0]:r.clerk
      if(!n)throw Error('Missing actor '+id+' '+name)
      const focus=mirror?.pose||(action==='offer'?r.counter:r.start)
      const story=['ancient','camp','costumes','beads'].includes(view)?1:['studyhall','till','countertop','office','factory'].includes(view)?2:0
      const ground=story?(r.balcony?.rise||0)*story:0,zWall=-r.depth*.5
      Object.assign(s.player,focus,{ground,y:0,speed:0})
      if(action==='offer')r.react('buy')
      if(action==='alarm')r.react('rob')
      let t=0
      const step=1/30,cut=phase?+phase/100:.51
      for(;t<90;t+=step){
        r.update(step,s.player,956)
        if(!action&&t>=3.06||action==='alarm'&&t>.66||n.task?.kind===action&&n.task.phase>=cut&&n.task.weight>.95||
          atQueue&&r.queue.stage===action&&r.queue.stageTime>.76)break
      }
      if(t>=90)throw Error('No matching action '+id+' '+name)
      if(view==='applause')r.update(32.4-t,s.player,956)
      else if(['stalls','stallsrear','seats'].includes(view))r.update(14.61-t,s.player,956)
      s.t=10+t
      if(['trainer','goal','chimes','abc','rally'].includes(view)){
        const o=r.objects.at(-1),fake={sound:{piano(){},fx(){}},settings:{audio:true},player:o,room:r}
        o.read(fake)
        const until=view==='chimes'?.35:view==='rally'?.94:view==='goal'?4:0
        for(let i=0;i<30*until;i++){
          r.update(step,o,862)
          if(view==='goal'&&o.prompt==='Старт!')break
        }
      }
      const {x,z,yaw}=n
      if(view==='living'&&r.profile.family==='collections'){
        const o=r.objects[0]
        const g={room:r,settings:{audio:false},player:o,inventory:{}}
        if(+id===2286)for(const slot of [0,2,3,1])r.objects[slot].read(g)
        o.read(g)
        for(let i=0;i<53;i++)r.update(step,o,895)
      }
      const tip=r.objects?.at(-1)||r.counter
      if(['tempo','basket','penalty','serve','race','ducks','fans','board'].includes(view)){
        const game={settings:{audio:false},player:tip,room:r}
        tip.read(game)
        const trial=['basket','penalty','fans','board'].includes(view)
        if(trial){
          for(let i=0;i<120&&!/Бросай|Бей/.test(tip.prompt);i++)r.update(step,tip,862)
          if(view!=='board')tip.read(game)
        }
        const duration={tempo:.354,basket:.891,penalty:.41,serve:.74,race:2.24,ducks:2.54,fans:2,board:0}[view]
        for(let i=0;i<30*duration;i++){
          if(tip.prompt==='Греби!')tip.read(game)
          r.update(step,tip,862)
        }
      }
      const half=r.width*.5
      const runner=r.waiting?.find(n=>n.runner)||tip
      const second=r.waiting[1]||n
      const from=(u,y,v,ax,ay,az,fov)=>[
        x+u*Math.cos(yaw)-v*Math.sin(yaw),y,z+u*Math.sin(yaw)+v*Math.cos(yaw),
        x+ax*Math.cos(yaw)-az*Math.sin(yaw),ay,z+ax*Math.sin(yaw)+az*Math.cos(yaw),fov]
      const display=[-r.width/2+3.836,1.399,r.depth/2-2.118,-r.width/2+.213,1.072,r.depth/2-3.54,57]
      const look=mirror?[mirror.camera.x,mirror.camera.y,mirror.camera.z,mirror.target.x,mirror.target.y,mirror.target.z,mirror.fov]:{
        fitness:[.64,1.58,r.depth/2-1.446,-.61,1.293,-r.depth*.39,64],
        gym:[.14,1.694,r.depth/2-1.741,.13,1.363,-r.depth*.327,58],
        run:[runner.x+1.671,1.481,runner.z-1.788,runner.x,1.244,runner.z,53],
        practice:[-.63,1.748,r.depth*.224,-half+2.218,1.233,-r.depth*.17,57],
        bench:[.628,1.483,2.911,half-2.936,1.014,zWall+2.631,57],
        tempo:[tip.x-.78,1.561,tip.z+.839,tip.x+1.716,1.511,tip.z,43],
        studiofit:[.16,1.563,3.911,half-.61,1.562,-.16,59],
        basket:[tip.x-1.129,1.653,2.171,half-2,2.382,0,63],
        net:[tip.x-1.937,1.713,1.641,half-1.576,1.442,0,39],
        penalty:[tip.x-.49,1.539,-1.114,half-4.248,1.519,0,43],
        board:[tip.x+.27,1.584,tip.z-.098,half-1.16,2.743,0,57],
        fans:[-half+4.584,1.297,r.waiting[0]?.z+1.916,-half+1.976,1.061,r.waiting[0]?.z,45],
        swim:[.113,1.706,r.depth*.5-1.773,half*.457,1.765,-3,64],
        ducks:[1.603,1.413,4.177,4.228,.371,.773,37],
        race:[1.399,1.466,.06,half-.917,1.119,-.311,57],
        paddock:[1.837,1.631,4.818,6.374,1.533,.017,59],
        horse:[2.367,1.471,-2.324,5.037,1.222,-.871,49],
        climb:[-.153,1.817,.497,-half+.766,1.288,-1.798,54],
        shelt:[.167,1.532,1.264,-half+.679,1.122,-1.811,56],
        arch:[.673,2.437,r.depth*.392,2.637,2.738,-2.3,61],
        serve:[tip.x-.758,1.635,.468,3.128,1.137,-.233,49],
        court:[tip.x-1.11,2.231,.614,5.837,1.26,.158,52],
        trial:[tip.x-1.924,1.691,.713,half-1.039,2.008,0,63],
        stand:[-.036,1.44,.582,half-.247,1.353,.823,54],
        clinic:[.335,1.617,r.depth/2-1.397,-.243,1.312,zWall+1.471,57],
        openhouse:[.139,1.537,r.depth/2-1.155,.122,1.376,zWall+2.364,58],
        family:[-1.731,1.399,2.067,1.372,1.086,zWall+1.137,59],
        driving:[-2.55,1.437,2.449,r.width/2-1.317,1.589,-.329,56],
        sports:[1.091,1.368,2.113,-r.width/2+.63,.893,-1.532,57],
        trainer:[r.width/2-2.93,1.568,zWall+3.228,r.width/2-.544,1.002,zWall+3.954,43],
        goal:[r.width/2-1.337,1.524,zWall+3.878,r.width/2-.202,1.153,zWall+3.945,44],
        chimes:[r.width/2-3.594,1.61,-.94,r.width/2-1.425,.57,-.676,44],
        abc:[r.width/2-3.569,1.42,r.objects?.at(-1)?.z||0,r.width/2-.618,1.423,r.profile?.mode==='language'?zWall+3.673:-.744,47],
        rally:[r.width/2-4.994,1.554,-1.57,r.width/2-.955,.85,-.654,44],
        cafeteria:[.935,1.596,r.depth/2-1.243,-.23,1.412,zWall+2.39,58],
        hotline:[.238,1.547,zWall+5.623,.061,1.357,zWall+1.539,55],
        pans:[1.163,1.657,zWall+3.46,2.029,1.08,zWall+1.937,37],
        canal:[-.634,1.536,-1.364,r.width/2,1.534,1.173,51],
        postcards:[-r.width/2+1.265,1.57,zWall+3.88,-r.width/2+.787,1.3,zWall+1.964,44],
        treatment:[r.width/2-2.024,1.746,(r.objects?.[0]?.z||0)-.413,r.width/2-.224,1.224,r.objects?.[0]?.z||0,56],
        clinicdesk:[r.width/2-2.235,1.537,zWall+4.486,r.width/2-1.071,1.154,zWall+2.227,44],
        carrier:[r.width/2-1.174,1.264,zWall+1.339,r.width/2-.858,1.119,zWall+.348,37],
        foyer:[r.width/2-2.164,1.397,zWall+4.752,-r.width/2+1.117,1.389,r.depth/2-1.832,47],
        medical:[-.482,1.429,zWall+4.842,.176,1.534,zWall+.073,49],
        chair:[-.253,1.387,r.depth/2-2.214,-r.width/2+.496,1.149,.169,47],
        instrument:[r.width/2-2.268,1.289,zWall+3.624,r.width/2-.374,.748,zWall+2.921,49],
        keys:[r.width/2-.951,1.151,zWall+3.187,r.width/2-.554,.826,zWall+2.991,43],
        roll:[-1.947,1.741,-.184,-2.841,.926,-.253,51],
        trolley:[1.666,1.466,.078,2.906,1.036,-.236,47],
        editions:[4.132,1.587,-.912,6.136,1.281,-.311,57],
        percussion:[r.width/2-2.811,1.151,r.depth/2-2.482,r.width/2-.821,.761,r.depth/2-1.42,49],
        slide:[-.95,1.628,zWall+4.704,-.957,1.953,zWall+.127,39],
        lesson:[.345,1.472,zWall+4.61,-2.116,1.276,zWall+5.838,39],
        stage:[-.287,1.506,zWall+5.234,1.923,1.41,zWall+1.754,49],
        easel:[-.841,1.478,r.start.z-.063,-r.width*.353,1.246,zWall+3.028,53],
        recolor:display,upholstery:display,
        bedroom:[r.width/2-3.47,1.55,r.depth/2-1.11,r.width/2-.229,1.061,.61,58],
        atelier:[.411,1.54,.451,-r.width*.443,1.13,-1.26,52],
        saloon:[.166,1.451,r.depth/2-2.634,r.width/2-.461,1.361,-3.703,56],
        panorama:[-5.276,1.597,3.892,-7.172,1.188,2.788,53],
        highrise:[-4.666,1.696,3.679,-4.857,1.191,5.483,48],
        lift:[4.175,1.738,-1.384,-.061,1.234,4.413,61],
        maket:[4.433,1.432,.636,5.258,1.208,-.193,48],
        terrace:[-2.327,1.493,-.934,-7.079,1.385,.27,63],
        salon:[-.181,1.591,r.start.z-.394,-r.width*.443,1.317,.35,53],
        sample:from(-.893,1.656,-.643,.017,1.427,-.139,32),
        beauty:[.028,1.731,r.depth/2-.835,0,1.398,-r.depth*.39,64],
        coscounter:[.311,1.412,r.counter.z+2.434,-.423,1.539,zWall+.28,54],
        rack:[r.width/2-2.116,1.547,r.depth/2-3.816,r.width/2-.217,1.279,r.depth/2-4.641,54],
        stair:[-1.153,1.651,1.773,2.079,1.673,zWall+1.471,58],
        bam:[-.473,1.512,r.depth/2-1.893,.024,1.387,zWall+.73,59],
        led:[.229,1.42,r.start.z-.779,-.497,2.437,-.392,59],
        glow:[r.width*.5-2.671,1.495,.167,r.width/2-.29,1.329,-.94,58],
        basin:[-.107,1.472,r.start.z-1.134,r.width/2-.311,1.249,r.depth/2-3.937,54],
        tub:[-.776,1.391,zWall+4.864,-r.width/2+.563,1.285,zWall+2.55,48],
        pickup:[-.114,1.384,r.counter.z+1.333,-r.width/2+.225,1.25,zWall+2.049,53],
        finish:[-.541,1.596,r.start.z-.057,r.width/2-.426,1.288,.314,58],
        products:[r.width/2-2.923,1.449,r.start.z-.792,r.width/2-.23,1.264,r.start.z-2.697,57],
        swatched:[-r.width/2+1.726,1.528,r.depth/2-1.709,-r.width/2+.227,1.442,r.depth/2-1.72,59],
        palette:[r.width/2-1.511,1.355,r.depth/2-2.663,r.width/2-.146,1.259,r.depth/2-2.172,57],
        perfume:[1.403,1.397,r.depth/2-1.558,2.489,1.149,r.depth/2-2.593,41],
        island:[.843,1.417,r.counter.z+1.013,1.608,1.043,r.counter.z-.875,48],
        stylist:[x+.115,1.39,z+1.262,x-.389,1.328,z-.073,35],
        studio:[-.322,1.611,r.start.z+.123,-r.width*.338,1.135,-.056,54],
        demo:[-2.586,1.753,3.514,-3.497,1.331,.289,55],
        cook:[-3.409,1.568,1.538,-2.712,1.269,.317,38],
        goat:[-3.131,1.688,1.188,-5.859,1.468,-.565,48],
        moon:[1.642,1.691,.038,5.752,1.493,-1.756,44],
        tray:[1.579,1.329,3.873,3.004,1.166,3.312,39],
        labels:[-1.159,1.382,r.counter.z+.355,-2.151,.901,r.counter.z-.953,42],
        fitting:[r.width*.5-.622,1.557,r.start.z-2.056,2.426,1.46,r.counter.z+.772,49],
        magazine:[r.width*.5-2.786,1.459,r.start.z-.741,r.width*.5-1.304,.841,r.start.z+.169,39],
        nails:[x+.661,1.317,z+1.384,x+.683,.987,z+.024,42],
        sofa:[.243,1.463,.069,r.width*.419,1.166,2.073,46],
        counter:[-.764,1.534,r.counter.z+2.663,.053,1.446,zWall+.071,47],
        frames:[-.09,1.446,r.start.z-.128,-r.width*.348,1.222,-.667,53],
        shades:[-r.width/2+1.083,1.374,zWall+3.822,-r.width/2+.189,1.412,zWall+3.503,45],
        table:[x-2.123,1.32,(z+second.z)*.5-.218,x,1.016,(z+second.z)*.5,35],
        guest:from(1.02,1.335,-.887,.019,1.067,-.134,37),
        waiting:from(1.452,1.47,-1.082,.041,.978,-.13,39),
        desk:from(-.274,1.571,-1.633,-.044,1.361,-.216,38),
        host:from(-.951,1.581,-1.243,.016,1.392,-.084,39),
        bar:from(1.945,1.453,-2.712,.016,1.416,-.182,47),
        queue:[-1.11,1.644,r.counter.z+2.446,1.064,1.142,r.counter.z+.03,54],
        portrait:[-.027,1.51,r.start.z-1.38,-r.width*.312,1.41,-.227,55],
        study:[-.714,1.626,r.start.z-1.469,r.width*.21,1.167,r.depth*.081,53],
        corner:[-r.width/2+5.253,1.469,r.depth/2-3.566,-r.width/2+.088,1.222,r.depth/2-2.733,48],
        aisles:[1.188,1.671,.517,-r.width*.239,1.124,-r.depth*.303,56],
        puppets:[-1.304,1.521,2.846,-3.938,1.393,-.392,47],
        flights:[-5.784,1.461,6.826,-7.647,1.75,-1.647,52],
        ancient:[-5.736,1.636,-1.263,-.029,1.372,zWall+.28,53],
        costumes:[.056,1.376,zWall+3.546,-.08,1.356,zWall+.461,48],
        camp:[-4.425,1.511,zWall+3.63,-4.731,1.283,zWall+.432,48],
        beads:[4.23,1.69,zWall+3.177,4.307,1.247,zWall+.428,52],
        studyhall:[5.236,1.565,.672,.091,1.261,zWall+.735,54],
        office:[.32,1.388,zWall+3.612,0,1.138,zWall+1.191,49],
        till:[-4.048,1.352,zWall+3.283,-4.334,1.29,zWall+.652,48],
        countertop:[-4.689,1.676,zWall+2.375,-4.606,1.163,zWall+1.147,45],
        factory:[4.471,1.343,zWall+3.327,4.307,1.359,zWall+.542,49],
        stalls:[-r.width/2+.64,3.376,r.depth*.276,r.width*.446,3.027,0,47],
        stallsrear:[r.width*.234,2.411,-.561,-r.width*.416,3.303,0,62],
        applause:[1.414,1.546,3.083,-2.682,1.212,-.526,39],
        seats:[.845,1.354,-3.742,-2.815,.941,-.762,47],
        booth:[1.769,1.671,zWall+4.738,.019,1.571,zWall+1.106,57],
        stageprop:[.672,1.315,r.depth*.266,3.69,1.284,r.depth*.477,46],
        display:[r.width/2-5.337,1.681,.764,r.width/2-.092,1.479,0,47],
        living:[r.width/2-(+id===445?5.951:+id===2286?2.283:4.191),1.688,.517,
          r.width/2-.606,+id===445?1.891:+id===2286?1.365:1.336,.013,46],
        collection:[-r.width/2+4.477,1.696,-.755,-r.width/2+.088,1.32,.058,52],
        thread:[r.width/2-3.172,1.516,1.316,r.width/2-.423,1.039,.266,42],
        coffeehouse:[.294,1.554,r.depth*.37,-.456,1.386,r.depth*-.374,61],
        souvenirs:[-.138,1.675,r.depth*.371,.119,1.194,-r.depth*.359,61],
        salonprints:[9.823,1.643,5.789,10.223,1.611,9.919,49],
        giftwall:[r.width*.5-2.117,1.507,1.043,r.width*.5-.211,1.418,.8,53],
        giftcase:[-r.width*.5+2.768,1.613,1.241,-r.width*.5+.129,1.279,-.079,55],
        latte:[.279,1.593,zWall+4.619,.057,1.437,zWall+1.285,45],
        teatime:[.136,1.65,-.644,r.width*.439,1.531,.686,49],
        slides:[-.131,1.65,.497,r.width*.437,1.782,.801,43],
        lattes:[.179,1.564,-.286,-r.width*.451,1.215,-.868,43],
        panes:[-.371,1.635,-.011,.324,1.38,r.depth*.5,46],
        gallerywall:[.204,1.579,r.depth*.28,r.width*.479,1.661,.184,43],
        counterbar:[-.568,1.596,zWall+5.881,.016,1.447,zWall+1.092,49],
        venue:[.568,1.756,r.depth/2-.771,-r.width*.126,1.362,zWall+1.245,57],
        nightwall:[-.125,1.438,2.228,-r.width/2+.088,1.538,.381,44],
        gig:[.317,1.368,1.06,r.width/2-.574,1.342,0,34],
        lanes:[-.143,1.684,1.432,r.width*.449,1.594,-.819,42],
        bistro:[-.625,1.46,2.442,-r.width/2+1.165,1.104,.614,31],
        moonlight:[.412,1.379,r.depth*.275,r.width/2-.758,1.642,-.326,42],
        aislebar:[1.583,1.746,r.depth*.43,-2.712,1.566,r.depth*-.429,58],
        clubroom:[.022,1.536,.255,r.width/2-.122,1.579,0,45],
        shopping:[.082,1.774,r.depth/2-.513,-.883,1.837,-r.depth*.438,58],
        metal:[-1.833,1.708,zWall+3.893,3.669,1.3,zWall+1.93,42],
        cups:[1.995,1.611,zWall+3.12,-4.333,1.223,zWall+1.83,33],
        bakes:[.398,1.813,zWall+4.371,-.962,1.69,zWall+1.012,46],
        sweets:[-.082,1.625,r.depth*.34,r.width*.446,1.481,-.131,53],
        fabric:[-.129,1.772,r.depth*.321,-r.width*.394,1.598,-.289,48],
        duck:[4.199,1.773,2.117,r.width*.439,1.665,1.661,51],
        riverroom:[-1.457,1.719,.105,-r.width*.42,1.559,-1.194,62],
        cafeline:[1.046,1.73,2.073,-5.086,1.756,-4.731,51],
        led:[4.377,1.831,2.546,10.278,1.864,-1.741,64],
        seafood:[1.338,1.756,4.728,-.429,1.5,-4.823,55],
        reserve:[.472,1.543,r.depth/2-.594,2.786,1.301,.165,58],
        experience:[.116,1.697,2.525,-r.width/2+.24,1.422,-.426,55],
        menu:[.117,1.713,r.zCounter+3.46,.136,1.495,r.zCounter-.171,58],
        wide:[.016,1.726,r.depth/2-.813,0,1.251,-r.depth*.39,64]
      }[view]
      if(!look)throw Error('Missing camera '+id+' '+name)
      const [cx,cy,cz,ax,ay,az,fov]=look
      rc.camera.position.set(cx,cy+ground,cz)
      rc.camera.lookAt(ax,ay+ground,az)
      rc.camera.fov=fov
      rc.camera.updateProjectionMatrix()
      rc.camera.updateMatrixWorld()
      if(!mirror)Object.assign(s.player,{x:cx,z:cz})
      rc.sync(s,step)
      if(!mirror){
        rc.playerModels.get(s.player).visible=false
        r.mirror?.reflect(null,rc.camera)
      }
      rc.windows.update(rc,s)
      rc.film.render(rc.renderer,r.scene,rc.camera,rc.q)
      const stats={...rc.film.stats}
      const count=[r.clerk,...r.visitors,...r.waiting].map(a=>a.task.kind)
      const props=[]
      r.scene.traverseVisible(o=>{if(o.isMesh&&o.userData.shared&&o.geometry.name)props.push(o.geometry.name)})
      return {id,name,t:+t.toFixed(2),n:count,props,stats,glass:r.glass?.uGlass.value.z}
    },[id,name])
    await page.screenshot({path:out+'/'+id+'-'+name+'.jpg',quality:94})
    console.log(JSON.stringify(summary))
  }
  assert.deepEqual(issues,[])
}finally{await browser.close()}
