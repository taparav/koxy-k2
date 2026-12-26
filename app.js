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
let ru=read('lang',false),step=read('step',0),checks=read('partsByName',null),weights=screws.map(s=>s[3]),density=1.06
if(!checks){
 const old=read('checks',{})
 checks=Object.fromEntries(list.flatMap(group=>group.slice(2)).map((row,i)=>[row[0],!!old[i<11?i:i+1]]))
 save('partsByName',checks)
}
const tr=(a,b)=>ru?b:a,txt=t=>t[+ru],nf=(x,n=1)=>x.toLocaleString(ru?'ru-RU':'en-US',{minimumFractionDigits:n,maximumFractionDigits:n}),g=()=>tr('g','г')
const tabs=['overview','assembly','parts','printing','specs','design']
let page=0,home=base.slice()
function mass(p){if(belt(p.id))return 0;if(p.id===147)return 6;if(p.id===148)return 50;const s=screws.findIndex(row=>row[2].includes(p.id));return p.id===71?81:s!==-1?+weights[s]:printed.includes(p.id)?p.vol*density:p.mass}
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
const preview=()=>custom()&&(page!==5||topic===4)
const referenceSteps=structuredClone(steps),referenceList=structuredClone(list),referencePrinted=printed.slice()
const kitName=()=>[config.rail,config.fan,config.hotend].join(' / ')
const belt=id=>id>=131&&id<=134
const cart=[155,156,157,158,159],fanInserts=[203,211,214,215],fanBolts=[218,219,221,222],hotBolts=[189,190,191,192]
function configureGuide(){
 const G=preview()&&goliath(),C=preview()&&cpap(),wide=preview()&&config.rail==='MGN12H'
 const railName=wide?'MGN12H':'MGN9H'
 const has=id=>parts.some(p=>p.id===id)
 const map=id=>({0:wide?140:0,1:G?144:1,21:C?142:21,22:C?141:22,23:G?146:23,74:G?149:74,122:G?250:122,123:G?251:123,79:G?201:79,80:G?202:80,19:G?147:19}[id]??(G&&hot.includes(id)?148:id))
 const adapt=ids=>[...new Set(ids.map(map).filter(has))]
 steps.splice(0,steps.length,...structuredClone(referenceSteps))
 list.splice(0,list.length,...structuredClone(referenceList))
 for(const s of steps)if(s[2])s[2]=adapt(s[2])
 const set=(k,en,ru,tag,a,b,ids)=>{let s=steps[k];s[0]=en;s[1]=ru;s[5]=tag;s[6]=a;s[7]=b;if(ids)s[2]=ids}
 if(wide)for(const i of [5,6,7])steps[2][i]=steps[2][i].replaceAll('MGN9H',railName).replace('16 × 15','20 × 20')
 if(G){
 set(0,'Carriage inserts','Вставки в плиту','11 × M3',
 'Press six inserts into the rear seats for the belt clamps, three on each side.|Fit the four body inserts and the single insert in the bottom edge for the duct. Leave the two K2 mounting seats empty.|Let the inserts cool and check the threads.',
 'С тыльной стороны впаяйте по три вставки под каждую клипсу.|Установите четыре вставки корпуса и одну в нижнем торце под воздуховод. Два гнезда под длинные винты K2 оставьте свободными.|Дайте вставкам остыть и проверьте резьбу.')
 steps[4][5]='6 × M3×12'
 for(const i of [6,7])steps[4][i]=[i===6?'Fit three standard socket head M3×12 screws on each clamp.':'В обе клипсы установите по три винта M3×12 с обычной цилиндрической головкой.',...steps[4][i].split('|').slice(1)].join('|')
 set(7,'Mount Goliath AIR','Установка Goliath AIR','4 × M2.5×5',
 'Align the cold hotend inlet with the drive gears. Seat the heatsink against the body.|Start all four button head screws in the square pattern. Tighten diagonally and check that the filament moves freely.',
 'Совместите вход холодного хотэнда с канавками шестерён. Приложите радиатор к корпусу.|Наживите четыре винта с полукруглой головкой по углам площадки. Затяните крест-накрест и проверьте ход прутка.',[144,148,...hotBolts])
 set(8,'Heatsink fan','Вентилятор радиатора','3010 · 4 × M3×12',
 'Check the heater and wire clearance against the shroud before tightening.|Align the shroud and front fan so air enters the heatsink. Start the four screws and check that the rotor turns freely.',
 'До затяжки проверьте зазоры между кожухом, нагревателем и проводами.|Совместите кожух и передний вентилятор потоком к радиатору. Наживите четыре винта и проверьте свободный ход крыльчатки.',[144,145,147,148,...fanInserts,...fanBolts])
 set(11,'Cartographer V3','Установка Cartographer V3','2 × M3×6',
 'Seat the sensing PCB under the duct with the connector toward the rear. Align both holes with the downward-facing inserts.|Start both button head screws. Tighten evenly without bending the board. Secure the cable clear of the heater.|Check nozzle clearance and set the probe height and offsets for your sensor revision before homing.',
 'Приложите плату снизу к воздуховоду разъёмом назад. Совместите отверстия с двумя нижними вставками.|Наживите оба винта с полукруглой головкой. Затяните равномерно, без изгиба платы. Уведите кабель от нагревателя.|Перед поиском нуля проверьте зазор до сопла, высоту и смещения по инструкции к вашей ревизии датчика.',[146,201,202,...cart,224,225])
 }
 if(C||G){
 const ids=[...steps[1][2],...(G?[144,145,...fanInserts]:[]),...(C?[209,210]:[])]
 set(1,'Cooling inserts','Вставки обдува',(G?12:8)+' × M3 · Ø5 × 4 mm',
 (C?'Fit two inserts in the CPAP mount feet and two at the hose bracket.':'Fit two inserts at the 5015 mounting feet and two at the rear blower seats.')+'|Follow the two angled bores at the duct joint. Fit two more from below for '+(G?'Cartographer. Fit four inserts at the 3010 fan mounting points before installing the drive.':'Klicky.'),
 (C?'Впаяйте две вставки в лапки опоры CPAP и две под скобу шланга.':'Впаяйте две вставки в лапки кронштейна 5015 и две сзади под турбину.')+'|Установите две вставки по осям наклонных гнёзд на стыке каналов и две снизу под '+(G?'Cartographer. До установки привода впаяйте четыре вставки под вентилятор 3010.':'Klicky.'),ids)
 }
 if(C){
 set(9,'CPAP mount','Крепление CPAP','4 × M3×8',
 'Place the CPAP support behind the plate above the motor. Start the two front screws into its feet.|Seat the tube and fit the rear bracket with two screws. Leave the joint loose until the lower duct is aligned.|Route the hose with enough slack for full X travel.',
 'Приложите опору CPAP сзади над мотором. Наживите два передних винта в лапки.|Установите трубу и закрепите скобу двумя винтами. До совмещения нижнего стыка оставьте крепление ослабленным.|Оставьте запас шланга на весь ход по X.',[...steps[9][2],142,143,209,210,235,241])
 steps[10][6]=steps[10][6].replace('Slip the rear tube onto the blower outlet.','Seat the CPAP tube in the bracket.')
 steps[10][7]=steps[10][7].replace('Наденьте заднюю трубу на выход турбины.','Зафиксируйте трубу CPAP в скобе.')
 }
 if(G)for(const i of [6,7])steps[10][i]=steps[10][i].replaceAll('heater sock','heater').replaceAll('чехол','нагреватель').replaceAll('чехла','нагревателя')
 steps[12][5]=kitName()
 const labels={140:['MGN12H plate','Плита MGN12H'],141:['CPAP mount','Опора CPAP'],142:['CPAP tube','Труба CPAP'],143:['CPAP bracket','Скоба CPAP'],144:['Goliath body','Корпус Goliath'],145:['3010 shroud','Кожух 3010'],146:['Goliath duct','Воздуховод Goliath'],149:['Right belt clamp','Правая клипса']}
 printed.splice(0,printed.length,...adapt(referencePrinted),...(C?[143]:[]),...(G?[145]:[]))
 list[0]=[...list[0].slice(0,2),...printed.map(id=>labels[id]?[...labels[id],1,[id]]:referenceList[0].slice(2).find(r=>r[3][0]===id))]
 list[1][2]=[railName+' block','Каретка '+railName,1]
 const hw=list[2].slice(0,2)
 const add=(en,ru,ids)=>{ids=ids.filter(has);if(ids.length)hw.push([en,ru,ids.length,ids])}
 add('M3 heat-set · Ø5 × 4 mm','Термовставка M3 · Ø5 × 4 мм',[...seq(77,97),201,202,...fanInserts,209,210])
 for(const [l,n,ids] of screws)add('M3×'+l+' socket head','M3×'+l+' цилиндрическая головка',[...ids,...(l===12?[250,251,...fanBolts]:l===8?[235,241]:[])])
 add('M3×10 low head','M3×10 низкая головка',[122,123,124])
 add('M2×13 fan screws','M2×13 для вентилятора',[126,127,128])
 add('M2.5×5 button head','M2,5×5 полукруглая головка',hotBolts)
 add('M3×6 button head','M3×6 полукруглая головка',[224,225])
 list[2]=hw
 if(G){
 list[3]=[...list[3].slice(0,2),['Goliath AIR','Goliath AIR',1,[148]],['3010 fan','Вентилятор 3010',1,[147]],list[3].at(-2)]
 list[4]=['Cartographer','Cartographer',['Cartographer V3','Cartographer V3',1,cart]]
 }
 if(C)list[3]=[...list[3].filter(r=>typeof r==='string'||!r[3].includes(18)),['Remote CPAP blower + hose','Выносная турбина CPAP и шланг',1]]
}

const goliath=()=>config.hotend==='Goliath'
const cpap=()=>config.fan==='CPAP'
const kitIds=()=>[config.rail==='MGN9H'?0:140,...(cpap()?[141,142,143]:[21,22]),72,...(goliath()?[144,145,146,147,148]:[1,23,41,74,75])]
function useKit(){
 const hide=new Set(),add=new Set()
 if(preview()){
  if(config.rail==='MGN12H'){hide.add(0);add.add(140)}
  if(cpap()){
   for(const id of [18,21,22,94,95,113,114])hide.add(id)
   for(const id of [141,142,143,209,210,235,241])add.add(id)
  }
  if(goliath()){
   for(const id of [1,...hot,19,23,74,79,80,90,91,122,123,...probe,101,102,109,110,117,118,126,127,128])hide.add(id)
   for(const id of [144,145,146,147,148,149,...cart,...hotBolts,201,202,...fanInserts,...fanBolts,224,225,250,251])add.add(id)
  }
 }
 meshes.length=parts.length=0
 for(const m of inventory){
  const id=m.ref.id
  m.visible=id<140?!hide.has(id):add.has(id)
  if(m.visible){meshes.push(m);parts.push(m.ref);paint(m)}
 }
 configureGuide();updateMarker();needs=true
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
   config[key]=val;step=0;save('step',0);save(key,val)
   const wasSolo=solo
   stop();clearPick();if(wasSolo)pose()
   useKit();pose(key==='hotend'?[.48,.06,1,0,-3,0]:key==='rail'?[2.94,.12,1,0,0,0]:[2.46,.32,1,0,0,0]);chromeUI();showConfig()
  }
 }
 $('h1 em').textContent=config.hotend
 $('h1').classList.toggle('long',goliath())
 $('#kitNote').innerHTML=custom()?`<div>${tr('Preview','Предпросмотр')} · ${kitIds().length} STL · ${goliath()?'3010':'2510'} ${tr('hotend fan','на хотэнде')}${cpap()?tr(' · Ø15 mm inlet OD',' · вход Ø15 мм (нар.)'):''}</div>${goliath()?tr('Possible interference at the fan shroud. Check heater clearance before printing.','Макет нагревателя заходит в кожух вентилятора. Проверьте зазор перед печатью.'):''}`:''
 $('#actions a').innerHTML=icon('book')+(step?tr('Continue assembly','Продолжить'):tr('Start assembly','К сборке'))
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
 if(page===0){$('#tools').insertAdjacentHTML('afterbegin',button('airlink','fan',tr('Airflow at the nozzle','Обдув у сопла')));$('#airlink').onclick=()=>location.hash='airflow'}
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
  if(preview())$('footer').innerHTML=[['weight',tr('Est. weight','Оценка массы'),nf(sum())+' '+g(),'specs'],['rail',tr('Carriage','Каретка'),config.rail,'parts'],['nozzle',tr('Hotend','Хотэнд'),config.hotend,'assembly'],['fan',tr('Cooling','Обдув'),config.fan,'airflow']].map(([k,n,v,h])=>`<a class="stat" href="#${h}">${icon(k)}<div><small>${n}</small><b>${v}</b></div></a>`).join('')
 }
 if(preview()&&goliath()){
  $('#credits span').insertAdjacentHTML('beforeend',` <a href="https://github.com/VzBoT3D/Goliath/tree/main/CAD" target="_blank" rel="noopener">Goliath AIR · VzBoT3D</a> (${tr('adapted 3D preview','адаптация для 3D-вида')}, <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener">CC BY-NC 4.0</a>).`)
 }


}
function showPick(){
 const items=parts.filter(p=>p.id===selected),label=list.flatMap(l=>l.slice(2)).find(t=>t[3]?.length===1&&t[3][0]===selected)
 $('#pick').innerHTML=`<span>${label?txt(label):items[0].name}${belt(selected)?"":" · "+nf(sum([selected]),2)+" "+g()}</span><button id="iso">${solo?tr('Show all','Все'):tr('Isolate','Отдельно')}</button>${button('unpick','close',tr('Close','Закрыть'))}`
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
 <div id="actions"><a class="primary" href="#assembly">${icon('book')}${step?tr('Continue assembly','Продолжить'):tr('Start assembly','К сборке')}</a><a class="playFiles" href="#printing">${icon("download")}${tr("Print files","Файлы STL")}</a><button class="play"></button></div>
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
 <button class="plain inlineAction" id="entire"></button>
 <h2>${txt(s)}</h2><div class="row wrap"><span class="tag">${s[5]}</span></div>
 <ol>${s[6+Number(ru)].split('|').map(t=>'<li>'+t+'</li>').join('')}</ol>
 ${step===3||step===4?beltDiagram():''}
 ${step===10? `<a class="plain inlineAction" href="#airflow">${icon('fan')}${tr('View airflow at the nozzle','Посмотреть обдув у сопла')}</a>`:''}
 ${step===12?'<div id="balance"></div>':''}<div class="row next"><button class="ghost" id="prev" ${step?'':'disabled'}>${tr('Previous','Назад')}</button><button class="primary" id="next">${step===steps.length-1?tr('Finish','Готово'):tr('Next step','Далее')}</button></div>
 <p class="meta">${tr('CAD-based sequence · Verify fit before tightening.','Порядок по CAD · Проверьте посадку до затяжки.')}</p>`
 const entire=$('#entire')
 entire.hidden=step===12
 entire.onclick=()=>{if(focusIDs){inspect(null);home=base.slice();entire.innerHTML=icon('box')+tr('Show this step','Показать этот шаг')}else resetSection()}
 if(step===12)balance()
 const change=i=>{step=i;save('step',i);route()}
 $('#prev').onclick=()=>change(step-1);$('#next').onclick=()=>{if(step===steps.length-1){step=0;save('step',0);location.hash='overview'}else change(step+1)}
 $('#info select').onchange=e=>change(e.target.selectedIndex)
 document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>change(+b.dataset.i))
}
function bom(){
 const rows=list.flatMap(l=>l.slice(2))
 $('#info').innerHTML=`<div class="eyebrow">${tr('Bill of materials','Комплектующие')}</div><h2>${tr('Parts list','Список деталей')}</h2>
 <p>${tr('Check off what you have. Select the eye to inspect a part.','Отмечайте детали по мере подготовки. Значок глаза открывает узел.')}</p>
 <div class="row spread"><strong id="done"></strong><button class="plain" id="csv">${icon('download')} CSV</button><button class="plain" id="all">${tr('Full model','Вся модель')}</button></div>
 <div class="bar"><i></i></div>
 ${list.map(l=>`<h3>${txt(l)}</h3>${l.slice(2).map(r=>{const k=rows.indexOf(r);return `<div class="item"><input id="c${k}" type="checkbox" ${checks[custom()?kitName()+r[0]:r[0]]?'checked':''}><label for="c${k}">${txt(r)}</label><strong>×${r[2]}</strong>${r[3]?button('see'+k,'eye',txt(r)):''}</div>`}).join('')}`).join('')}
 <h3>${tr('Bench tools','Инструменты')}</h3><p>${tr('Heat-set iron and matching tips, hex keys for your screws, a small Phillips driver, calipers, flush cutters and tweezers. Check pivot, wiring and rail hardware against your own kit.','Паяльник с насадками для вставок, шестигранники под винты, малая крестовая отвёртка, штангенциркуль, кусачки и пинцет. Ось рычага, проводку и крепёж каретки сверьте с комплектом.')}</p>`
 function count(){let n=rows.filter((r,i)=>checks[custom()?kitName()+r[0]:r[0]]).length;$('#done').textContent=n+' / '+rows.length;$('.bar i').style.width=100*n/rows.length+'%'}
 rows.forEach((r,k)=>{$('#c'+k).onchange=e=>{checks[custom()?kitName()+r[0]:r[0]]=e.target.checked;save('partsByName',checks);count()};if(r[3])$('#see'+k).onclick=()=>{inspect(r[3]);home=aim.slice()}});count()
 $('#all').onclick=resetSection
 $('#csv').onclick=()=>{
 let csv=[tr('Part;Quantity;Ready','Деталь;Количество;Готово'),...rows.map((r,k)=>[txt(r),r[2],checks[custom()?kitName()+r[0]:r[0]]?1:0].join(';'))].join('\r\n')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));a.download='KOXY-'+kitName().replaceAll(' / ','-')+'-BOM.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
}
function printing(){
 $('#info').innerHTML=`<div class="eyebrow">${kitIds().length+' STL'}</div><h2>${tr('Printing & materials','Печать и материалы')}</h2>
 <div class="big">100% ${tr('infill','заполнение')}</div>
 <p>${tr('Print all parts solid, including the clamps and ducts. The internal air channels must stay clear. ABS is the minimum for this build. Prefer PC or a heat-resistant carbon fiber composite.','Все детали, включая клипсы и воздуховоды, печатайте со сплошным заполнением. Внутренние воздушные каналы оставьте открытыми. Минимум для этой сборки — ABS. Предпочтительны PC или термостойкий углекомпозит.')}</p>
 <a class="primary" id="getKit" href="#download">${icon('download')}${kitIds().length} STL · ZIP</a>
 ${goliath()?`<p>${tr('Check fan shroud clearance against the heater and wiring before printing.','Перед печатью проверьте зазор между кожухом, нагревателем и проводами.')}</p>`:''}
 <h3>${tr('Black · PC-CF','Чёрный · PC-CF')}</h3><a class="link" href="https://www.prusa3d.com/product/prusament-pc-blend-carbon-fiber-filament/" target="_blank" rel="noopener">Prusament PC Blend Carbon Fiber</a>
 <p>${tr('Matte black for the plate, rear tube, body and probe mount. Use a wear-resistant nozzle approved for the filament.','Матовый чёрный для плиты, задней трубы, корпуса и держателя щупа. Используйте рекомендованное для композита износостойкое сопло.')}</p>
 <h3>${tr('Accent material · ABS-CF example','Пример акцентного пластика · ABS-CF')}</h3>
 <a class="link" href="https://www.3djake.com/3djake/abs-cf-dark-blue-1" target="_blank" rel="noopener">3DJAKE ABS CF Dark Blue</a>
 <p>${tr('The preview applies your accent to the tension arm, belt clamps, blower mount and lower duct. Check the temperature rating of the duct material against your operating conditions. Use PC-CF near the heater if needed. Printed color varies with surface finish.','Акцентным цветом выделены рычаг, клипсы ремней, кронштейн турбины и нижний воздуховод. Сверьте теплостойкость пластика с температурой в зоне нагревателя. При необходимости напечатайте нижний канал из PC-CF. Оттенок зависит от фактуры поверхности.')}</p>
 <div class="note">${tr('STL units are millimeters. Parts retain assembly orientation. Orient each for printing, preview the channels and test insert fit on a sample. Follow the spool maker’s drying, ventilation and printing guidance.','STL в миллиметрах. Ориентация как в сборке. Поверните детали для печати, проверьте каналы в слайсере и испытайте посадку вставки на образце. Сушку, вентиляцию и режим печати выбирайте по инструкции производителя.')}</div>
 ${list[0].slice(2).map(r=>`<div class="line"><button data-print="${r[3][0]}">${txt(r)}</button><strong>${nf(sum(r[3]),2)} ${g()}</strong></div>`).join('')}<p>${tr('Solid ABS · 1.06 g/cm³','Сплошной ABS · 1,06 г/см³')}</p>`
 $('#getKit').onclick=downloadKit
 document.querySelectorAll('[data-print]').forEach(b=>b.onclick=()=>{inspect([+b.dataset.print]);home=aim.slice()})
}
function centerOfMass(ids=null){
 const bodies=ids?parts.filter(p=>ids.includes(p.id)):parts
 const total=bodies.reduce((v,p)=>v+mass(p),0)
 return [0,1,2].map(k=>bodies.reduce((v,p)=>v+p.c[k]*mass(p),0)/total)
}
function updateMarker(){
 comPoint=(mode===2||page===4||page===1&&step===12)&&sum(focusIDs)>0?centerOfMass(focusIDs):null
 const title=focusIDs?tr('Group center of mass','Центр масс узла'):tr('Center of mass','Центр масс')
 $('#marker').innerHTML='<span>'+title+'<b>'+nf(sum(focusIDs))+' '+g()+'</b></span>'
 needs=true
}
function balance(){
 const center=centerOfMass(),wide=config.rail==='MGN12H'
 const offsets=[wide?9:6.75,wide?7.4:6.5]
 const axes=origin=>center.map((v,i)=>'XYZ'[i]+' '+(v-origin[i]>=.05?'+':'')+nf(Math.abs(v-origin[i])<.05?0:v-origin[i])).join('  ·  ')
 const rows=list.flatMap(l=>l.slice(2))
 const ids=[...new Set(parts.map(p=>p.id).filter(id=>!belt(id)))]
 const entries=ids.map(id=>[rows.find(r=>r[3]?.length===1&&r[3][0]===id)||null,id])
 const groups=new Map()
 for(const [r,id] of entries){
  const title=r?txt(r):cart.includes(id)?'Cartographer V3':rows.find(row=>row[3]?.includes(id)&&row[3].length<13)?.[+ru]||parts.find(p=>p.id===id).name
  if(!groups.has(title))groups.set(title,[])
  groups.get(title).push(id)
 }
 $('#balance').innerHTML=`<div class="big">≈ ${nf(sum())} ${g()}</div>
 <p>${tr('Estimated center of mass · mm','Оценка центра масс · мм')}</p>
 ${offsets.map((y,i)=>`<div class="datum"><strong>${i?tr('Midpoint between ball tracks','Середина между дорожками шариков'):tr('Rail center at carriage','Центр рельса под кареткой')}</strong><br>${axes([.0936,130.55+y,388.2])}</div>`).join('')}
 <p>${tr('+X right, +Y toward the rail, +Z up when viewed from the front. Reference depths behind the plate','Вид спереди. +X вправо, +Y к рельсу, +Z вверх. Глубина точек отсчёта за плитой')} · ${offsets.map(v=>nf(v,2)).join(' / ')} ${tr('mm','мм')}.</p>
 ${page===1?`<a class="plain inlineAction" href="#specs">${tr('Mass breakdown','Масса по деталям')} →</a>`:`<h3>${tr('Component masses','Масса по деталям')}</h3>${[...groups].sort((a,b)=>sum(b[1])-sum(a[1])).map(([name,ids])=>`<div class="line"><button data-mass="${ids.join(',')}">${name}${ids.length>1&&ids.every(id=>id>=77&&!cart.includes(id))?' × '+ids.length:''}</button><strong>${nf(sum(ids),2)} ${g()}</strong></div>`).join('')}`}`
 document.querySelectorAll('[data-mass]').forEach(b=>b.onclick=()=>{inspect(b.dataset.mass.split(',').map(Number));setMode(2);home=aim.slice()})
}
function specs(){
 $('#info').innerHTML=`<div class="eyebrow">${tr('Specifications','Параметры')}</div><h2>${tr('Mass & balance','Масса и развесовка')}</h2>
 <div class="note">${tr('Estimate for solid ABS and an 81 g motor. Belt segments, carriage, rail screws, wiring and external air supply are excluded.','Оценка для сплошного ABS и мотора 81 г. Исключены ремни, каретка, винты каретки, проводка и внешняя подача воздуха.')}
 ${goliath()?tr('Assumed masses for Goliath AIR, 3010 fan and Cartographer are 50, 6 and 4 g.','Приняты ориентировочные массы Goliath AIR 50 г, вентилятора 3010 6 г и Cartographer 4 г.'):''}</div>
 <div id="balance"></div>${goliath()?'':flowTable()}`
 balance()
}

function resetSection(){
 comPoint=null
 if(page===1){$('#entire').innerHTML=icon('box')+tr('Show full assembly','Показать всю сборку');const s=steps[step];inspect(s[2],s[3],s[4]);if(step===12)setMode(2);if(step===4)pose(fit(s[2],.28,.04,1.24));if(step===10)pose(fit(s[2],s[3],s[4],1.04))}
 else if(page===5)designView()
 else if(page===3){inspect(printed);pose(base);setMode(1)}
 else{inspect(null);if(page===4){balance();setMode(2)}}
 home=aim.slice()
}
function route(){
 stop();const hash=location.hash.slice(1);topic=Math.max(0,topics.indexOf(hash));page=topics.includes(hash)?5:Math.max(0,tabs.indexOf(hash));document.body.classList.toggle('detail',!!page);document.body.classList.remove('full')
 useKit();chromeUI();[overview,assembly,bom,printing,specs,design][page]();resetSection()
 if(page&&(page!==5||topic===4))$('#info').insertAdjacentHTML('afterbegin',`<a class="reference" href="#overview">← ${kitName()} <span>${tr('Change','Изменить')}</span></a>`)
 $('#info').scrollTop=0;window.scrollTo(0,0);resize()
}
window.onhashchange=route
window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(document.body.classList.contains('full'))$('#expand').click();else resetSection()}})
$('#notice').textContent=tr('Loading 3D…','Загрузка 3D…')
load().then(route).catch(e=>{$('#notice').textContent=tr('Could not load the model','Не удалось загрузить модель');console.error(e)})


