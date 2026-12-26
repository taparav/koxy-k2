const paths={
book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
play:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M10 8l6 4-6 4z',pause:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M10 8v8M14 8v8',
download:'M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',full:'M4 9V4h5M15 4h5v5M4 15v5h5M15 20h5v-5',close:'M5 5l14 14M19 5 5 19',
box:'M12 2 2.8 7v10L12 22l9.2-5V7L12 2M3 7l9 5 9-5M12 12v10',
layers:'M2 7 12 2l10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',xray:'M4 9V4h5M15 4h5v5M4 15v5h5M15 20h5v-5M2 12h20M9 9h6v6H9z',
mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4',globe:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M2 12h20M12 2a15 15 0 0 1 0 20a15 15 0 0 1 0-20',
weight:'M9 7a3 3 0 1 1 6 0a3 3 0 0 1-6 0M6 10h12l3 11H3z',
rail:'M3 5h18v4l-3 2v2l3 2v4H3v-4l3-2v-2L3 9zM9 9h6v6H9z',
nozzle:'M7 2h10v7H7zM5 9h14v6H5zM8 15l3 5h2l3-5M7 5h10M12 20v2',
fan:'M14 12a2 2 0 1 1-4 0a2 2 0 1 1 4 0M10 11C1 6 12 0 14 3s-3 4-1 7M13 10c5-9 11 2 8 4s-4-3-7-1M14 13c9 5-2 11-4 8s3-4 1-7M11 14c-5 9-11-2-8-4s4 3 7 1',
eye:'M2 12q10-15 20 0Q12 27 2 12M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0'}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`
const read=(k,d)=>{try{return JSON.parse(localStorage['koxy3'+k])??d}catch{return d}},save=(k,v)=>{try{localStorage['koxy3'+k]=JSON.stringify(v)}catch{}}
let ru=read('lang',false),step=read('step',0),checks=read('partsByName',null),weights=read('weights',screws.map(s=>s[3])),density=read('density',1.06)
if(!checks){
 const old=read('checks',{})
 checks=Object.fromEntries(list.flatMap(group=>group.slice(2)).map((row,i)=>[row[0],!!old[i<11?i:i+1]]))
 save('partsByName',checks)
}
const tr=(a,b)=>ru?b:a,txt=t=>t[+ru],nf=(x,n=1)=>x.toLocaleString(ru?'ru-RU':'en-US',{minimumFractionDigits:n,maximumFractionDigits:n}),g=()=>tr('g','г')
const tabs=['overview','assembly','parts','printing','specs','design']
let page=0,home=base.slice()
function mass(p){const s=screws.findIndex(row=>row[2].includes(p.id));return p.id===71?81:s!==-1?+weights[s]:printed.includes(p.id)?p.vol*density:p.mass}
function sum(ids=null){return parts.filter(p=>!ids||ids.includes(p.id)).reduce((v,p)=>v+mass(p),0)}
function button(id,s,title){return `<button id="${id}" aria-label="${title}" title="${title}">${icon(s)}</button>`}
function stop(){flying=0;let play=$('.play');if(play)play.innerHTML=icon('play')+tr('Flythrough','Облёт')}
const choices=[
 ['rail',['MGN9H','MGN12H'],'Carriage','Каретка'],
 ['fan',['5015','CPAP'],'Part cooling','Обдув детали'],
 ['hotend',['K2','Goliath'],'Hotend','Хотэнд']
]
const config=Object.fromEntries(choices.map(([k,values])=>[k,values.includes(read(k))?read(k):values[0]]))
const custom=()=>choices.some(([k,values])=>config[k]!==values[0])
const preview=()=>!page&&custom()
const goliath=()=>config.hotend==='Goliath'
const cpap=()=>config.fan==='CPAP'
const kitIds=()=>[config.rail==='MGN9H'?0:140,...(cpap()?[141,142,143]:[21,22]),72,...(goliath()?[144,145,146,147,148]:[1,23,41,74,75])]
function useKit(){
 const hide=new Set(),add=new Set()
 if(preview()){
  if(config.rail==='MGN12H'){hide.add(0);add.add(140)}
  if(cpap()){
   for(const id of [18,21,22,94,95,96,97,113,114])hide.add(id)
   for(const id of [141,142,143])add.add(id)
  }
  if(goliath()){
   for(const id of [1,...hot,19,23,74,...probe,101,102,109,110,117,118,126,127,128])hide.add(id)
   for(const id of [144,145,146,147,148,149])add.add(id)
  }
 }
 meshes.length=parts.length=0
 for(const m of inventory){
  const id=m.ref.id
  m.visible=id<140?!hide.has(id):add.has(id)
  if(m.visible){meshes.push(m);parts.push(m.ref);paint(m)}
 }
 needs=true
}
function configPanel(){
 return '<div id="configuration">'+choices.map(([k,values,en,r])=>`<div class="option"><span>${tr(en,r)}</span><div role="group" aria-label="${tr(en,r)}">${values.map(v=>`<button data-key="${k}" data-val="${v}" aria-pressed="${config[k]===v}">${v}</button>`).join('')}</div></div>`).join('')+'</div><div id="kitNote" aria-live="polite"></div>'
}
function showConfig(){
 for(const b of document.querySelectorAll('[data-key]')){
  const {key,val}=b.dataset
  b.setAttribute('aria-pressed',config[key]===val)
  b.onclick=()=>{
   if(config[key]===val)return
   config[key]=val;save(key,val)
   const wasSolo=solo
   stop();clearPick();if(wasSolo)pose()
   useKit();pose(key==='hotend'?[.48,.06,1,0,-3,0]:key==='rail'?[2.94,.12,1,0,0,0]:[2.46,.32,1,0,0,0]);chromeUI();showConfig()
  }
 }
 $('h1 em').textContent=config.hotend
 $('h1').classList.toggle('long',goliath())
 $('#kitNote').innerHTML=custom()?`<div>${tr('Preview','Предпросмотр')} · ${kitIds().length} STL · ${goliath()?'3010':'2510'} ${tr('hotend fan','на хотэнде')}${cpap()?tr(' · Ø15 mm inlet OD',' · вход Ø15 мм (нар.)'):''}</div>${goliath()?tr('Possible interference at the fan shroud. Check heater clearance before printing.','Макет нагревателя заходит в кожух вентилятора. Проверьте зазор перед печатью.'):''}`:''
 $('#actions a').innerHTML=icon('book')+(custom()?tr('K2 base guide','Базовая K2'):step?tr('Continue assembly','Продолжить'):tr('Start assembly','К сборке'))
}
let library
// Copy complete compressed STL entries from our ZIP and rebuild their central directory.
function kitZip(bytes,ids){
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.length)
 const end=bytes.length-22
 if(d.getUint32(end,true)!==0x06054b50)throw Error('Missing ZIP directory')
 const files=[],directory=[]
 let pos=d.getUint32(end+16,true),size=0,total=0
 for(let i=0;i<d.getUint16(end+10,true);i++){
  if(d.getUint32(pos,true)!==0x02014b50)throw Error('Invalid ZIP entry')
  const n=d.getUint16(pos+28,true),len=46+n+d.getUint16(pos+30,true)+d.getUint16(pos+32,true)
  const name=new TextDecoder().decode(bytes.subarray(pos+46,pos+46+n))
  if(ids.includes(parseInt(name,10))){
   const off=d.getUint32(pos+42,true),h=30+d.getUint16(off+26,true)+d.getUint16(off+28,true)
   const file=bytes.subarray(off,off+h+d.getUint32(pos+20,true))
   const entry=bytes.slice(pos,pos+len)
   new DataView(entry.buffer).setUint32(42,size,true)
   files.push(file);directory.push(entry);size+=file.length;total+=entry.length
  }
  pos+=len
 }
 if(files.length!==ids.length)throw Error('Incomplete kit')
 const tail=bytes.slice(end),out=new DataView(tail.buffer)
 out.setUint16(8,ids.length,true);out.setUint16(10,ids.length,true)
 out.setUint32(12,total,true);out.setUint32(16,size,true)
 return new Blob([...files,...directory,tail],{type:'application/zip'})
}
async function downloadKit(e){
 e.preventDefault()
 const btn=e.currentTarget
 if(btn.ariaBusy==='true')return
 const ids=kitIds(),filename=`KOXY-${config.hotend}-${config.rail}-${config.fan}.zip`
 const text=btn.innerHTML
 btn.ariaBusy='true';btn.textContent=tr('Preparing ZIP…','Готовим ZIP…')
 try{
  if(!library)library=window.libraryData?Uint8Array.from(atob(window.libraryData),s=>s.charCodeAt(0)):new Uint8Array(await(await fetch('KOXY-Parts.zip')).arrayBuffer())
  const a=document.createElement('a')
  a.download=filename;a.href=URL.createObjectURL(kitZip(library,ids));document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  btn.innerHTML=text
 }catch(err){library=null;btn.textContent=tr('Retry ZIP','Повторить');console.error(err)}
 finally{btn.ariaBusy='false'}
}


function chromeUI(){
 document.documentElement.lang=tr('en','ru')
 $('nav').innerHTML=[0,5,1,2,3,4].map(i=>`<a class="${i===page?'active':''}" href="#${tabs[i]}">${icon(["box","book","layers","nozzle","weight","rail"][i])}${tr(['Overview','Assembly','Parts list','Printing','Specs','Design'],['Обзор','Сборка','Детали','Печать','Параметры','Устройство'])[i]}</a>`).join('')
 $('#right').innerHTML=`<button id="lang" title="${tr('Переключить на русский','Switch to English')}">${icon('globe')}${tr('EN','RU')}</button><a download href="KOXY-K2-MGN9H-03.zip" class="download">${icon('download')}${tr('Download STL','Скачать STL')}</a>`
 $('#lang').onclick=()=>{ru=!ru;save('lang',ru);route()}
 $('#tools').innerHTML=button('expand',document.body.classList.contains('full')?'close':'full',tr('Toggle fullscreen','Во весь экран'))+button('plus','plus',tr('Zoom in','Приблизить'))+button('minus','minus',tr('Zoom out','Отдалить'))+button('reset','reset',tr('Reset view','Сбросить вид'))
 if(page===0&&!preview()){$('#tools').insertAdjacentHTML('afterbegin',button('airlink','fan',tr('Airflow at the nozzle','Обдув у сопла')));$('#airlink').onclick=()=>location.hash='airflow'}
 $('#expand').onclick=()=>{document.body.classList.toggle('full');chromeUI();resize()}
 $('#plus').onclick=()=>zoom(1.25);$('#minus').onclick=()=>zoom(.8)
 $('#reset').onclick=()=>{stop();clearPick();if(page)resetSection();else{inspect(null);pose()}}
 $('#modes').innerHTML=['box','layers','xray'].map((k,i)=>`<button data-mode="${i}">${icon(k)}${tr(['Assembled','Exploded','X-ray'],['Сборка','Разнести','Рентген'])[i]}</button>`).join('')
 document.querySelectorAll('[data-mode]').forEach((b,i)=>b.onclick=()=>{stop();if(solo)pose(home);clearPick();if(page===5&&topic===4)pose(i===1?fit(focusIDs,.8,-.27):home);if(page===5&&topic===0&&i===1)pose(home);setMode(i)})
 setMode(mode)
 $('#hint').innerHTML=icon('mouse')+tr('Drag to rotate  ·  Scroll to zoom','Вращайте мышью · Колесо для масштаба')
 const link=(url,title)=>`<a href="https://rh3d.xyz/${url}" target="_blank" rel="noopener">${title}</a>`
 const original=link('v-ion','V-ION'),printer=link('virtu','VIRTU E3')
 $('#credits').innerHTML=`<span>${tr(`Yakob Rempel developed KOXY ${preview()?config.hotend:'K2'} based on the ${original} toolhead designed by RH3D for the ${printer} printer.`,`Якоб Ремпель разработал KOXY ${preview()?config.hotend:"K2"} на основе головы ${original}, которую RH3D создал для принтера ${printer}.`)}</span><a href="https://github.com/taparav/koxy-k2" target="_blank" rel="noopener">GitHub ↗</a>`
 $('footer').innerHTML=[['weight',tr('Est. weight','Оценка массы'),nf(sum())+' '+g(),4],['rail',tr('Carriage','Каретка'),'MGN9H',4],['nozzle',tr('Hotend','Хотэнд'),'K2 Unicorn',5],['fan',tr('Cooling','Обдув'),'5015 + 2510',2]].map(([k,n,v,i])=>`<a class="stat" href="#${k==="nozzle"?"hotend":k==="fan"?"airflow":tabs[i]}">${icon(k)}<div><small>${n}</small><b>${v}</b></div></a>`).join('')
 if(custom()){
  const name=`KOXY-${config.hotend}-${config.rail}-${config.fan}.zip`
  const dl=$('.download')
  dl.href='#download';dl.download=name;dl.title=name;dl.onclick=downloadKit
  if(!page){
  $('footer').innerHTML=[['rail',tr('Carriage','Каретка'),config.rail],['nozzle',tr('Hotend','Хотэнд'),goliath()?'Goliath AIR':'K2 Unicorn'],['fan',tr('Cooling','Обдув'),config.fan+' + '+(goliath()?'3010':'2510')],['download',tr('Print files','Файлы печати'),kitIds().length+' STL']].map(([k,n,v],i)=>`<${i===3?'button':'div'} class="stat">${icon(k)}<div><small>${n}</small><b>${v}</b></div></${i===3?'button':'div'}>`).join('')
  $('footer button').onclick=downloadKit
  }
 }
 if(!page&&goliath()){
  $('#credits span').insertAdjacentHTML('beforeend',` <a href="https://github.com/VzBoT3D/Goliath/tree/main/CAD" target="_blank" rel="noopener">Goliath AIR · VzBoT3D</a> (${tr('adapted 3D preview','адаптация для 3D-вида')}, <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener">CC BY-NC 4.0</a>).`)
 }


}
function showPick(){
 const items=parts.filter(p=>p.id===selected),label=list.flatMap(l=>l.slice(2)).find(t=>t[3]?.length===1&&t[3][0]===selected)
 $('#pick').innerHTML=`<span>${label?txt(label):items[0].name}${preview()?"":" · "+nf(sum([selected]),2)+" "+g()}</span><button id="iso">${solo?tr('Show all','Все'):tr('Isolate','Отдельно')}</button>${button('unpick','close',tr('Close','Закрыть'))}`
 $('#pick').hidden=false;needs=true
 $('#iso').onclick=()=>{solo=!solo;setMode(0);pose(solo?fit([selected],.72,.3):home);showPick()}
 $('#unpick').onclick=()=>{if(solo)pose(home);clearPick()}
}
let currentFinish=read('finish','slate')
const finishes=[
 ['slate','#46637c','Slate blue','Сланцевый синий'],
 ['green','#486654','Forest green','Лесной зелёный'],
 ['orange','#bb6236','Burnt orange','Терракотовый'],
 ['red','#933b46','Burgundy','Бордовый'],
 ['purple','#71608d','Violet','Фиолетовый'],
 ['grey','#959b9e','Titanium grey','Титановый серый']
]
function setFinish(key){
 const choice=finishes.find(f=>f[0]===key)||finishes[0]
 currentFinish=choice[0]
 accentColor=choice[1]
 if(!$('#finishName'))return
 $('#finishName').textContent=tr(choice[2],choice[3])
 document.querySelectorAll('[data-finish]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.finish===choice[0]))
 meshes.forEach(paint)
 needs=true
}
setFinish(currentFinish)
function overview(){
 const label=tr('Accent color','Акцентный цвет')
 $('#info').innerHTML=`<div class="eyebrow">${tr('CoreXY toolhead','Голова для CoreXY')}</div>
 <h1>KOXY <em>K2</em></h1>
 <p class="lead">${tr('A compact direct-drive toolhead for Voron and other CoreXY printers with a front-mounted X rail and standard belt routing.','Компактная голова с прямой подачей для Voron и других CoreXY с рельсом спереди балки X и стандартной трассировкой ремней.')}</p>
 <p class="benefit">${tr('The integrated extruder keeps the motor close to the rail on a rigid 8 mm plate.','Мотор встроенного экструдера расположен у рельса на жёсткой плите толщиной 8 мм.')}</p>
 <div class="build">
 <div class="finishes" role="group" aria-label="${label}">
 <div class="finishTitle">${label}<span aria-live="polite">${tr('Black','Чёрный')} / <strong id="finishName"></strong></span></div>
 <div class="samples">${finishes.map(([key,color,en,r])=>`<button data-finish="${key}" style="--chip:${color}" aria-label="${tr(en,r)}" title="${tr(en,r)}"></button>`).join('')}</div></div>
 ${configPanel()}
 <div id="actions"><a class="primary" href="#assembly">${icon('book')}${step?tr('Continue assembly','Продолжить'):tr('Start assembly','К сборке')}</a><button class="play"></button></div>
 </div>`
 document.querySelectorAll('[data-finish]').forEach(b=>b.onclick=()=>{setFinish(b.dataset.finish);save('finish',b.dataset.finish)})
 setFinish(currentFinish)
 showConfig()
 stop()
 $('.play').onclick=()=>{if(flying){stop();return}inspect(null);cam=base.slice();flying=performance.now();$('.play').innerHTML=icon('pause')+tr('Pause','Пауза')}
}
function beltDiagram(){
 return `<svg class="belt" style="height:auto" viewBox="0 0 430 162" role="img" aria-label="${tr('Top view of belt tails pointing forward','Вид сверху на хвостики ремней')}">
 <g fill="#dad7d2" font-size="14" text-anchor="middle"><text x="215" y="22">${tr('TOP VIEW','ВИД СВЕРХУ')}</text><rect fill="#3d3b38" x="86" y="42" width="258" height="44" rx="7"/><rect fill="#49647b" x="84" y="82" width="56" height="20" rx="4"/><rect fill="#49647b" x="290" y="82" width="56" height="20" rx="4"/>
 <g class="tails" stroke="#a5c4db" stroke-width="6" fill="none"><path d="M6 52h90q16 0 16 20v57M424 52H334q-16 0-16 20v57"/></g><path fill="#a5c4db" d="m101 124 11 14 11-14m184 0 11 14 11-14"/>
 <text x="215" y="69">${tr('Carriage plate','Плита каретки')}</text><text x="215" y="131" fill="#a5c4db">${tr('Front · nozzle','Вперёд · сопло')}</text></g></svg>`
}
function assembly(){
 const s=steps[step]
 $('#info').innerHTML=`<div class="row spread"><div class="eyebrow">${tr('Assembly','Сборка')}</div><small>${step+1} / ${steps.length}</small></div><div class="row steps">${steps.map((r,i)=>`<button class="${i<=step?'on':''}" data-i="${i}" aria-label="${txt(r)}" title="${txt(r)}"></button>`).join('')}</div>
 <select aria-label="${tr('Assembly step','Шаг сборки')}">${steps.map((r,i)=>`<option ${i===step?'selected':''}>${i+1}. ${txt(r)}</option>`).join('')}</select>
 <h2>${txt(s)}</h2><div class="row wrap"><span class="tag">${s[5]}</span></div>
 <ol>${s[6+Number(ru)].split('|').map(t=>'<li>'+t+'</li>').join('')}</ol>
 ${step===3||step===4?beltDiagram():''}
 ${step===10? `<a class="plain inlineAction" href="#airflow">${icon('fan')}${tr('View airflow at the nozzle','Посмотреть обдув у сопла')}</a>`:''}
 <div class="row next"><button class="ghost" id="prev" ${step?'':'disabled'}>${tr('Previous','Назад')}</button><button class="primary" id="next">${step===steps.length-1?tr('Finish','Готово'):tr('Next step','Далее')}</button></div>
 <p class="meta">${tr('CAD-based sequence · Verify fit before tightening.','Порядок по CAD · Проверьте посадку до затяжки.')}</p>`
 const change=i=>{step=i;save('step',i);route()}
 $('#prev').onclick=()=>change(step-1);$('#next').onclick=()=>{if(step===steps.length-1){step=0;save('step',0);location.hash='overview'}else change(step+1)}
 $('#info select').onchange=e=>change(e.target.selectedIndex)
 document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>change(+b.dataset.i))
}
function bom(){
 const rows=list.flatMap(l=>l.slice(2))
 $('#info').innerHTML=`<div class="eyebrow">${tr('Bill of materials','Комплектующие')}</div><h2>${tr('Parts list','Список деталей')}</h2>
 <p>${tr('Check off what you have. Select the eye to inspect a part. K2 subparts may come with the hotend.','Отмечайте детали по мере подготовки. Значок глаза открывает узел. Детали K2 могут идти в комплекте с хотэндом.')}</p>
 <div class="row spread"><strong id="done"></strong><button class="plain" id="csv">${icon('download')} CSV</button><button class="plain" id="all">${tr('Full model','Вся модель')}</button></div>
 <div class="bar"><i></i></div>
 ${list.map(l=>`<h3>${txt(l)}</h3>${l.slice(2).map(r=>{const k=rows.indexOf(r);return `<div class="item"><input id="c${k}" type="checkbox" ${checks[r[0]]?'checked':''}><label for="c${k}">${txt(r)}</label><strong>×${r[2]}</strong>${r[3]?button('see'+k,'eye',txt(r)):''}</div>`}).join('')}`).join('')}
 <h3>${tr('Bench tools','Инструменты')}</h3><p>${tr('Heat-set iron and matching tips, hex keys for your screws, a small Phillips driver, calipers, flush cutters and tweezers. Check pivot, wiring and rail hardware against your own kit.','Паяльник с насадками для вставок, шестигранники под винты, малая крестовая отвёртка, штангенциркуль, кусачки и пинцет. Ось рычага, проводку и крепёж каретки сверьте с комплектом.')}</p>`
 function count(){let n=rows.filter((r,i)=>checks[r[0]]).length;$('#done').textContent=n+' / '+rows.length;$('.bar i').style.width=100*n/rows.length+'%'}
 rows.forEach((r,k)=>{$('#c'+k).onchange=e=>{checks[r[0]]=e.target.checked;save('partsByName',checks);count()};if(r[3])$('#see'+k).onclick=()=>{inspect(r[3]);home=aim.slice()}});count()
 $('#all').onclick=resetSection
 $('#csv').onclick=()=>{
 let csv=[tr('Part;Quantity;Ready','Деталь;Количество;Готово'),...rows.map((r,k)=>[txt(r),r[2],checks[r[0]]?1:0].join(';'))].join('\r\n')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));a.download='KOXY-K2-BOM.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
}
function printing(){
 $('#info').innerHTML=`<div class="eyebrow">${tr('Nine printed parts','Девять деталей')}</div><h2>${tr('Printing & materials','Печать и материалы')}</h2>
 <div class="big">100% ${tr('infill','заполнение')}</div>
 <p>${tr('Print all nine parts solid, including the clamps and ducts. The internal air channels must stay clear. ABS is the minimum for this build. Prefer PC or a heat-resistant carbon fiber composite.','Все девять деталей, включая клипсы и воздуховоды, печатайте со сплошным заполнением. Внутренние воздушные каналы оставьте открытыми. Минимум для этой сборки — ABS. Предпочтительны PC или термостойкий углекомпозит.')}</p>
 <a class="primary" download href="KOXY-K2-MGN9H-03.zip">${icon('download')}${tr('9 STL files','9 STL')+' · K2 / MGN9H / 5015'} · ZIP</a>
 <h3>${tr('Black · PC-CF','Чёрный · PC-CF')}</h3><a class="link" href="https://www.prusa3d.com/product/prusament-pc-blend-carbon-fiber-filament/" target="_blank" rel="noopener">Prusament PC Blend Carbon Fiber</a>
 <p>${tr('Matte black for the plate, rear tube, body and probe mount. Use a wear-resistant nozzle approved for the filament.','Матовый чёрный для плиты, задней трубы, корпуса и держателя щупа. Используйте рекомендованное для композита износостойкое сопло.')}</p>
 <h3>${tr('Accent material · ABS-CF example','Пример акцентного пластика · ABS-CF')}</h3>
 <a class="link" href="https://www.3djake.com/3djake/abs-cf-dark-blue-1" target="_blank" rel="noopener">3DJAKE ABS CF Dark Blue</a>
 <p>${tr('The preview applies your accent to the tension arm, belt clamps, blower mount and lower duct. Check the temperature rating of the duct material against your operating conditions. Use PC-CF near the heater if needed. Printed color varies with surface finish.','Акцентным цветом выделены рычаг, клипсы ремней, кронштейн турбины и нижний воздуховод. Сверьте теплостойкость пластика с температурой в зоне нагревателя. При необходимости напечатайте нижний канал из PC-CF. Оттенок зависит от фактуры поверхности.')}</p>
 <div class="note">${tr('STL units are millimeters. Parts retain assembly orientation. Orient each for printing, preview the channels and test insert fit on a sample. Follow the spool maker’s drying, ventilation and printing guidance.','STL в миллиметрах. Ориентация как в сборке. Поверните детали для печати, проверьте каналы в слайсере и испытайте посадку вставки на образце. Сушку, вентиляцию и режим печати выбирайте по инструкции производителя.')}</div>
 ${list[0].slice(2).map(r=>`<div class="line"><button data-print="${r[3][0]}">${txt(r)}</button><strong>${nf(sum(r[3]),2)} ${g()}</strong></div>`).join('')}<p>${tr('Masses use the density in Specs.','Расчёт по плотности из раздела параметров.')}</p>`
 document.querySelectorAll('[data-print]').forEach(b=>b.onclick=()=>{inspect([+b.dataset.print]);home=aim.slice()})
}
function centerOfMass(ids=null){
 const bodies=ids?parts.filter(p=>ids.includes(p.id)):parts
 const total=bodies.reduce((v,p)=>v+mass(p),0)
 return [0,1,2].map(k=>bodies.reduce((v,p)=>v+p.c[k]*mass(p),0)/total)
}
function updateMarker(){
 comPoint=!preview()&&(mode===2||page===4)?centerOfMass(focusIDs):null
 const title=focusIDs?tr('Group center of mass','Центр масс узла'):tr('Center of mass','Центр масс')
 $('#marker').innerHTML='<span>'+title+'<b>'+nf(sum(focusIDs))+' '+g()+'</b></span>'
 needs=true
}
function balance(){
 const center=centerOfMass()
 const groups=[['NEMA 14','NEMA 14',[71]],['Printed parts','Пластик',printed],['K2 hotend','Хотэнд K2',hot],['Mounting hardware','Крепёж',seq(77,128)],['Fans','Вентиляторы',[18,19]],['Drive','Подача',ddg],['Klicky','Klicky',probe.filter(i=>i!==41)],['Belt ends','Отрезки ремней',[131,132,133,134]]]
 updateMarker()
 $('#balance').innerHTML=`<div class="big">≈ ${nf(sum())} ${g()}</div><p>${tr('Center of mass in Fusion coordinates, mm','Центр масс в координатах Fusion, мм')}</p><div class="row wrap">${center.map((x,i)=>`<span class="tag">${'XYZ'[i]} ${nf(x,2)}</span>`).join('')}</div>
 <p>${tr('Relative to the nozzle tip','Относительно кончика сопла')} · ${nf(center[1]-107.65)} ${tr('mm back','мм назад')} · ${nf(center[2]-325)} ${tr('mm up','мм вверх')}</p>
 ${groups.map(r=>`<div class="row spread">${txt(r)} <b>${nf(sum(r[2]),2)} ${g()}</b></div><div class="bar"><i style="width:${sum(r[2])/sum()*100}%"></i></div>`).join('')}`
}
function specs(){
 $('#info').innerHTML=`<div class="eyebrow">MGN9H · REV. 03</div><h2>${tr('Mass & balance','Масса и развесовка')}</h2><div id="balance"></div>
 <div class="note">${tr('Estimate includes both fans, the 81 g motor, fasteners and four short belt sections. Excludes rail block, block screws, full belts, detachable probe and external harness. The 2510 is modeled as solid ABS geometry.','Расчётная масса. Учтены оба вентилятора, мотор 81 г, крепёж и четыре отрезка ремней. Не включены каретка и её винты, полные ремни, съёмный щуп и внешняя проводка. Вентилятор 2510 рассчитан по геометрии из ABS.')}</div>
${flowTable()}
 <details open><summary>${tr('Adjust weight estimates','Уточнить расчёт')}</summary><p>${tr('Full infill. Default density is Fusion ABS. For mixed plastics enter a volume-weighted mean. Screw inputs are grams per standard socket head screw.','Сплошное заполнение. По умолчанию плотность ABS из Fusion. Для разных пластиков укажите среднюю плотность с учётом объёмов. Вес винта с цилиндрической головкой указан за штуку.')}</p>
 ${[tr('Density · g/cm³','Плотность · г/см³'),...screws.map(s=>'M3×'+s[0]+' · '+s[1]+' '+tr('pcs','шт.'))].map((l,i)=>`<label class="values">${l}<input type="number" step=".001" min=".001" max="20" value="${i?weights[i-1]:density}"></label>`).join('')}
 <p><a class="link" href="https://fullerfasteners.com/tech/weights-for-din-912/" target="_blank" rel="noopener">DIN 912 · Fuller Fasteners</a> · ${tr('M3×18 interpolated. Other fasteners use CAD mass.','M3×18 по интерполяции. Прочий крепёж по CAD.')}</p>
 <button class="ghost" id="defaults">${tr('Restore defaults','Вернуть исходные')}</button></details>
 <a class="plain inlineAction" href="#design">${icon('layers')}${tr('Explore the toolhead design','Устройство головы')}</a>
 <h3>${tr('Configuration','Конфигурация')}</h3><p>MGN9H · K2 Unicorn · Mellow DDG · NEMA 14 · 5015 + 2510 · PCB Klicky</p>
 <p>${tr('CAD envelope with belt ends','Габариты CAD с ремнями')} · 114.1 × 94.3 × 132.2 mm</p>
 <p>${tr('The guide covers K2 with MGN9H and a 5015 blower. Choose MGN12H, CPAP or Goliath on the overview to download matching STLs. For Voron and other front-rail machines, check the carriage bolt pattern, belt height and end-of-travel clearance before printing.','Инструкция относится к K2 на MGN9H с турбиной 5015. Для других наборов STL выберите MGN12H, CPAP или Goliath в обзоре. Для Voron и других принтеров с рельсом спереди перед печатью проверьте отверстия каретки, высоту ремней и зазоры в крайних положениях.')}</p>`
 balance()
 document.querySelectorAll('.values input').forEach((el,i)=>{el.oninput=()=>{if(!el.value||!el.validity.valid)return;if(i)weights[i-1]=+el.value;else density=+el.value;save('weights',weights);save('density',density);balance()};el.onchange=()=>el.value=i?weights[i-1]:density})
 $('#defaults').onclick=()=>{weights=screws.map(s=>s[3]);density=1.06;save('density',density);save('weights',weights);specs()}
}
function resetSection(){
 comPoint=null
 if(page===1){const s=steps[step];inspect(s[2],s[3],s[4]);if(step===4)pose(fit([0,74,75],.28,.04,1.24));if(step===10)pose(fit(s[2],s[3],s[4],1.04))}
 else if(page===5)designView()
 else if(page===3){inspect(printed);pose(base);setMode(1)}
 else{inspect(null);if(page===4){balance();setMode(2)}}
 home=aim.slice()
}
function route(){
 stop();const hash=location.hash.slice(1);topic=Math.max(0,topics.indexOf(hash));page=topics.includes(hash)?5:Math.max(0,tabs.indexOf(hash));document.body.classList.toggle('detail',!!page);document.body.classList.remove('full')
 useKit();chromeUI();[overview,assembly,bom,printing,specs,design][page]();resetSection()
 if(page&&custom())$('#info').insertAdjacentHTML('afterbegin',`<a class="reference" href="#overview">← ${tr('Base guide','Базовая сборка')} · K2 / MGN9H / 5015 <span>${tr('Back to build','К выбору')}</span></a>`)
 $('#info').scrollTop=0;window.scrollTo(0,0);resize()
}
window.onhashchange=route
window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(document.body.classList.contains('full'))$('#expand').click();else resetSection()}})
$('#notice').textContent=tr('Loading 3D…','Загрузка 3D…')
load().then(route).catch(e=>{$('#notice').textContent=tr('Could not load the model','Не удалось загрузить модель');console.error(e)})


