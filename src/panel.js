import {barModes} from './screen-edges.js'
import {icon,escape} from './icons.js'
import {settings} from './storage.js'
export function panel(layer,title,html,close){
  layer.innerHTML='<section class="pane"><header><h2>'+escape(title)+'</h2><button class="circle" aria-label="Закрыть" data-close>'+icon('close')+'</button></header><div class="pane-body">'+html+'</div></section>'
  layer.hidden=false
  layer.querySelector('[data-close]').onclick=close
  layer.scrollTop=0
}
export function displaySettings(layer,adjust,close,full){
  panel(layer,'Настройки',
    '<div class="preset">'+['Экономно','Баланс','Детально'].map((a,i)=>'<button data-q="'+i+'">'+a+'</button>').join('')+'</div>'+
    [['audio','sound','Общий звук'],['music','music','Музыка'],['voice','chat','Речь'],['streetChat','people','Разговоры прохожих'],['radioDJ','radio','Ведущие на радио'],['navigator','gps','Голос навигатора'],['auto','film','Автосмена реплик'],['full','expand','На весь экран при старте'],['aim','aim','Помощь в прицеливании'],['steering','car','Руль кнопками'],
    ...(navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches?[['separateReverse','repeat','Задний ход отдельно']]:[]),
    ...(!navigator.maxTouchPoints||matchMedia('(any-pointer:fine)').matches?[['keyboardReverse','repeat','Задний ход на R']]:[]),['fuel','fuel','Расход топлива']].map(([key,sym,label])=>
    '<button class="item" data-pref="'+key+'">'+icon(sym)+label+'<small></small></button>').join('')+
    (navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches?
      '<button class="item" id="screenBars">'+icon('scan')+'Системные кнопки<small></small></button>':'')+
    '<label class="item">'+icon('eye')+'Скорость камеры<input type="range" min=".45" max="2.1" step=".05" value="'+settings.sensitivity+'"></label>'+
    '<button class="item" id="toggleFull">'+icon('full')+'Переключить полный экран</button>',close)
  const bars=layer.querySelector('#screenBars')
  const update=()=>{
    if(bars)bars.querySelector('small').textContent=barModes[settings.bars]||barModes.auto
    for(const e of layer.querySelectorAll('[data-pref]')){
      const on=settings[e.dataset.pref]
      e.ariaPressed=String(!!on)
      e.querySelector('small').textContent=on?'Вкл':'Выкл'
    }
    for(const e of layer.querySelectorAll('[data-q]'))e.ariaPressed=String(+e.dataset.q===settings.quality)
  }
  for(const e of layer.querySelectorAll('[data-q]'))e.onclick=()=>{settings.quality=+e.dataset.q;adjust();update()}
  for(const e of layer.querySelectorAll('[data-pref]'))e.onclick=()=>{settings[e.dataset.pref]=!settings[e.dataset.pref];adjust();update()}
  layer.querySelector('input').oninput=e=>{settings.sensitivity=+e.target.value;adjust()}
  if(bars)bars.onclick=()=>{
    const names=Object.keys(barModes),i=names.indexOf(settings.bars||'auto')
    settings.bars=names[(i+1)%names.length]
    adjust()
    update()
  }
  layer.querySelector('#toggleFull').onclick=full
  update()
}
export function about(layer,close){
  panel(layer,'Red City - короли улиц',
    '<div class="about"><h3>Йошкар-Ола, осень 2026 года</h3><p>«Кокшага Блюз». После долгой разлуки Макс приезжает в Руэм. Брат пропал, а в гараже его ждёт чья-то неоплаченная расписка.</p>'+
    '<p>Персонажи и события вымышлены. Реальные адреса и вывески служат декорациями. Игра содержит сцены насилия.</p>'+
    '<p>Red City — проект IamBadVibeCoder. <a href="./LICENSE.txt" target="_blank" rel="noopener">Условия использования и доработки игры</a></p>'+
    '<p>Рельеф по <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Mapzen Terrain Tiles</a> · SRTM, NASA и USGS. Использованы также данные <a href="https://registry.opendata.aws/copernicus-dem/" target="_blank" rel="noopener">Copernicus DEM GLO-30</a>. Высоты сглажены и указаны приблизительно.</p>'+
    '<p>Высоты по <a href="https://doi.org/10.5281/zenodo.18887460" target="_blank" rel="noopener">GEDTM30 v1.2</a> © Yufeng Ho, Tom Hengl, 2026 · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Данные обрезаны по границам карты, сглажены и объединены с другими моделями.</p>'+
    '<p lang="en">produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.</p>'+
    '<p>Высоты в Нагорном и окрестностях сверены с топографическими материалами <a href="https://i-ola.ru/regulatory/grad/" target="_blank" rel="noopener">администрации Йошкар-Олы</a> за 2019–2023 годы.</p>'+
    '<p>Группы деревьев восстановлены приближённо по <a href="https://registry.opendata.aws/dataforgood-fb-forests/" target="_blank" rel="noopener">High Resolution Canopy Height Maps</a>, Meta и World Resources Institute, 2024. Обработано 21.12.2026 · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Исходные снимки © 2016 Maxar.</p>'+
    '<p>Карта © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">участники OpenStreetMap</a>, ODbL 1.0. <a href="./data/world.json" download>Данные карты</a> · <a href="./data/routes.json" download>Троллейбусы</a> · <a href="./data/trolley-lines.json" download>Дополнительные линии</a> · <a href="./data/hours.json" download>Режим работы</a> · <a href="./data/bus-lines.json" download>Автобусы</a> · <a href="./data/shuttle-lines.json" download>Маршрутки</a> · <a href="./data/shuttle-aprons.json" download>Разворотные площадки</a> · <a href="./data/freight.json" download>Грузовой транспорт</a> · <a href="./data/termini.json" download>Конечные</a> · <a href="./data/workzones.json" download>Промзоны</a> · <a href="./data/recreation.json" download>Площадки</a> · <a href="./data/banks.json" download>Берега</a> · <a href="./data/foreshore.json" download>Профили откосов</a> · <a href="./data/railway-data.json" download>Железная дорога</a> · <a href="./data/coach-data.json" download>Автовокзал</a> · <a href="./data/parking.json" download>Парковки</a> · <a href="./data/walk-detours.json" download>Проходы</a> · <a href="./data/boarding-sites.json" download>Пересадки</a> · <a href="./data/lamp-offsets.json" download>Опоры</a> · <a href="./data/motor-links.json" download>Подъезды к автосервисам</a> · <a href="./data/porch-links.json" download>Калитки</a> · <a href="./data/yard-lines.json" download>Ограждения</a> · <a href="./data/border-data.json" download>Развороты и границы</a> · <a href="./data/frontier42.json" download>Пемба и Шеклянур</a> · <a href="./data/lift-gates.json" download>Шлагбаумы</a>. Часть сведений о жилых домах предоставлена ГИС ЖКХ в обработке <a href="https://tochno.st/datasets/gisgkh" target="_blank" rel="noopener">«Если быть точным»</a>, CC BY 4.0. · <a href="./data/north46.json" download>Северные посёлки</a> · <a href="./data/south48.json" download>Сурок и Шапы</a> · Дополнительные контуры © <a href="https://github.com/microsoft/GlobalMLBuildingFootprints" target="_blank" rel="noopener">Microsoft</a>, <a href="./data/CDLA-Permissive-2.0.txt" target="_blank" rel="noopener">CDLA Permissive 2.0</a>.</p>'+
    '<p>Архитектура, наполнение заведений и размеры интерьеров воспроизведены приблизительно. Русские голоса синтезированы. <a href="./credits.txt" target="_blank" rel="noopener">Авторы и лицензии</a></p></div>',close)
}
