// Model coordinates are in mm. The axes of the DDG gears are at Z 406,
// the inlet is at Z 401, and the back of the carriage plate is at Y 130.55.
const topics=['design','balance','plate','hotend','airflow']
const limits=[['ABS',40],['PLA',35],['PETG',30]]
let topic=0,airPlaying=!reduce
function flowTable(){
 return `<section class="rates"><h3>${tr('K2 volumetric flow','Объёмный расход K2')}</h3>
 <table><thead><tr><th>${tr('Material','Материал')}</th><th>${tr('Up to, mm³/s','До, мм³/с')}</th></tr></thead>
 <tbody>${limits.map(([material,n])=>`<tr><th scope="row">${material}</th><td><i style="--rate:${n*2.5}%"></i>${n}</td></tr>`).join('')}</tbody></table>
 <p>${tr('Estimates from the KOXY designer. Actual flow depends on nozzle diameter, melt temperature and filament formulation.','Ориентиры автора KOXY. Расход зависит от диаметра сопла, температуры расплава и состава филамента.')}</p></section>`
}
function design(){
 const offset=centerOfMass()[1]-130.55
 const en=[
 ['Drive','Integrated extruder','The drive gears sit directly above the K2 inlet. The gear axes are just 5 mm above the inlet, so the filament enters the hotend without a short Bowden tube.','KOXY uses the standard BMG gear pair found in the Sherpa Mini. The drive gear is flipped in this build. The large POM wheel faces the motor, and the hobbed grooves line up over the inlet.'],
 ['Balance','Motor beside the rail','Integrating the extruder lets the 81 g NEMA 14 sit low, next to the MGN rail. There is no separate extruder bracket to add weight or raise the motor.','The estimated toolhead mass is '+nf(sum())+' g. Its center of mass sits '+nf(Math.abs(offset),2)+' mm '+(offset>=0?'behind':'in front of')+' the rear face of the carriage plate. Keeping this offset small reduces the twisting moment about Z during X acceleration.'],
 ['Plate','One 8 mm base plate','The carriage, drive, belt clamps and blower mount share one rigid plate. Belt loads pass straight into the plate next to the MGN9H mounting holes.','A modular stack adds joints between the drive and the carriage. The 8 mm plate ties these parts together over a short distance, helping the toolhead resist twisting about Z as the X axis reverses.'],
 ['K2','Why the K2 hotend','The K2 combines a ceramic heater, a finned heatsink and a replaceable Unicorn nozzle. Its inlet reaches up to the drive gears, keeping the feed path short.','The K2 was chosen for its balance of price, flow capacity and serviceability. The nozzle can be replaced without buying another heater or heatsink.'],
 ['Airflow','Cooling at the nozzle','The rear 5015 blower feeds a duct that splits around the hotend. The two outlets point inward, directing air toward the fresh bead just below the nozzle tip.','The side-mounted 2510 fan cools the heatsink separately. When fitting the lower duct, check both gaps around the silicone sock and keep both lips above the nozzle tip.']
 ]
 const rus=[
 ['Подача','Встроенный экструдер','Между осями подающих шестерён и входом в K2 всего 5 мм по вертикали. Пруток сразу попадает в хотэнд. Короткая боуденовская трубка между узлами не нужна.','Здесь та же стандартная пара шестерён BMG, что и в Sherpa Mini. В KOXY ведущая шестерня перевёрнута. Большое колесо из POM обращено к мотору, а канавки обеих шестерён совмещены со входом в хотэнд.'],
 ['Баланс','Мотор у направляющей','Встроенный экструдер позволил опустить мотор NEMA 14 массой 81 г к самой направляющей MGN. Отдельный кронштейн экструдера не нужен, поэтому конструкция легче и компактнее.','Расчётная масса головы — '+nf(sum())+' г. Центр масс находится на '+nf(Math.abs(offset),2)+' мм '+(offset>=0?'позади задней плоскости':'перед задней плоскостью')+' плиты. Чем ближе он к плоскости крепления, тем меньше момент, который разворачивает голову вокруг Z при ускорении по X.'],
 ['Плита','Базовая плита 8 мм','На одной плите закреплены привод, клипсы ремней и кронштейн турбины. Усилие от ремней передаётся прямо на плиту рядом с точками крепления к каретке MGN9H.','В модульных головах между приводом и кареткой часто есть несколько стыков. Здесь узлы стянуты на общей плите толщиной 8 мм. Она повышает жёсткость и помогает противостоять скручиванию вокруг Z при смене направления по X.'],
 ['K2','Выбор хотэнда K2','В K2 сочетаются керамический нагреватель, ребристый радиатор и сменное сопло Unicorn. Входная трубка поднимается к подающим шестерням, поэтому путь прутка остаётся коротким.','K2 выбрали за соотношение цены, производительности и стоимости обслуживания. При износе сопла можно заменить его отдельно, сохранив нагреватель и радиатор.'],
 ['Обдув','Обдув у сопла','От задней турбины 5015 воздух идёт по каналу, который разделяется у хотэнда. Два выхода направлены навстречу друг другу и подают воздух к свежей линии пластика под кончиком сопла.','Боковой вентилятор 2510 отдельно охлаждает радиатор. При сборке проверьте зазоры с обеих сторон силиконового чехла. Нижние кромки обоих выходов должны быть выше кончика сопла.']
 ]
 const items=ru?rus:en, t=items[topic]
 if(topic===4&&custom()){
 t[2]=(cpap()?tr('The CPAP hose feeds the rear tube.','Воздух от CPAP поступает в заднюю трубу.'):tr('The 5015 blower feeds the rear tube.','Турбина 5015 подаёт воздух в заднюю трубу.'))+tr(' The lower duct splits the flow into two streams aimed just below the nozzle.',' Нижний канал делит поток на две струи, направленные под кончик сопла.')
 t[3]=(goliath()?'3010':'2510')+tr(' cools the heatsink independently. Check that both outlets clear the heater.',' отдельно охлаждает радиатор. Проверьте зазор между обоими выходами и нагревателем.')
 }
 $('#info').innerHTML=`<div class="eyebrow">${tr('Toolhead design','Конструкция головы')}</div>
 <div class="topics">${items.map((v,k)=>`<a href="#${topics[k]}" ${k===topic?'aria-current="page"':''}>${v[0]}</a>`).join('')}</div>
 <h2>${t[1]}</h2>
 ${topic===4?`<div class="airctl"><button class="plain" id="airpause"></button><button class="plain" id="under">${tr('Bottom view','Вид снизу')}</button></div>`:''}
 <p>${t[2]}</p><p>${t[3]}</p>
 ${topic===4?`<div class="note">${tr('The lines illustrate the intended direction of airflow. They do not measure air speed or cooling uniformity.','Линии показывают предполагаемое направление потока. Скорость воздуха и равномерность охлаждения требуют измерений.')}</div>`:topic===1?`<a href="#specs" class="plain inlineAction">${icon('weight')} ${tr('Mass breakdown','Расчёт массы по узлам')}</a>`:topic===3?`<a href="#airflow" class="plain inlineAction">${icon('fan')} ${tr('See the cooling airflow','Посмотреть обдув у сопла')}</a>`:''}
 ${topic===0?`<button class="plain inlineAction" id="gearclose">${icon('eye')}${tr('Inspect drive gears','Рассмотреть шестерни')}</button>`:''}
 ${topic===2?`<button class="plain inlineAction" id="bare">${icon('layers')}${tr('Isolate the plate','Показать плиту отдельно')}</button>`:''}
 ${topic===3?flowTable():''}
 ${topic===0||topic===2?`<div class="designSteps"><a href="#assembly" class="ghost" id="jump">${icon('book')}${tr('Assembly step','Шаг сборки')} ${topic===0?6:3}</a><a class="plain" href="#hotend">${tr('K2 flow rates','Расход K2')}</a></div>`:''}`
 if($('#jump'))$('#jump').onclick=()=>{step=topic===0?5:2;save('step',step)}
 if(topic===0)$('#gearclose').onclick=()=>{resetSection();pose([-.71,.21,4.45,0,12.6,21]);window.scrollTo(0,0)}
 if(topic===2)$('#bare').onclick=()=>{inspect([0],.87,.25);window.scrollTo(0,0)}
 if(topic===4){
  const toggle=$('#airpause')
  function sync(){toggle.innerHTML=icon(airPlaying?'pause':'play')+(airPlaying?tr('Pause airflow','Пауза'):tr('Animate airflow','Включить поток'))}
  toggle.onclick=()=>{if(mode!==0||solo){airPlaying=true;resetSection()}else airPlaying=!airPlaying;needs=true;sync()}
  $('#under').onclick=()=>{resetSection();pose([0,-1.565,4.35,.1,-65,27.35]);window.scrollTo(0,0)}
  sync()
 }
}
function designView(){
 if(topic===0){inspect([...ddg.filter(i=>i>=46),...hot],-.57,.17);pose([-.59,.17,1.54,0,-23,23])}
 if(topic===1){inspect(null);pose([1.29,.17,1,0,0,0]);setMode(2)}
 if(topic===2){inspect([0,74,75,22,71,...seq(81,97),...seq(131,134)],-.79,.36)}
 if(topic===3)inspect(hot,-.72,-.19)
 if(topic===4){inspect(goliath()?[146,148,77,78,201,202]:[23,...hot,77,78,79,80]);pose([.22,-.6,4.45,.1,-62.5,27.35])}
}

// Illustrative paths from the open slots in the CAD section, not a CFD solution.
const jets=new T.Group(),flowTime={value:0}
scene.add(jets)
jets.visible=false
for(const side of [-1,1]){
 for(let row=-4;row<=4;row++){
  const f=row/4
  const xyz=(width,dy,z)=>coord([.1+side*width,107.65+dy,z])
  const curve=new T.CatmullRomCurve3([xyz(12.4,6.2*f,328.64),xyz(10.1,5.7*f,327.58),xyz(6,4.2*f,325.96),xyz(2.45,2.75*f,325.04),xyz(.25,1.9*f,324.8)])
  const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{time:flowTime,phase:{value:Math.abs(row)*.115}},
   vertexShader:`varying float t;void main(){t=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float time,phase;varying float t;
    void main(){
     float u=fract(t*1.7-time*.83+phase);
     float pulse=smoothstep(.48,.96,u)*(1.-smoothstep(.96,1.,u));
     float fade=smoothstep(.0,.14,t)*(1.-smoothstep(.8,1.,t));
     gl_FragColor=vec4(mix(vec3(.15,.58,.95),vec3(.48,.9,1.),pulse),fade*(.37+.62*pulse));
    }`})
  jets.add(new T.Mesh(new T.TubeGeometry(curve,48,.062,6,false),mat))
 }
}
let lastJet=0
function airFrame(now){
 // Scale around the K2 tip and translate to the AIR tip.
 jets.scale.y=goliath()?.7:1
 jets.position.y=goliath()?3.05+(325-391)*(1-jets.scale.y):0
 const on=page===5&&topic===4&&mode!==1&&!solo&&spread<.06
 if(jets.visible!==on){jets.visible=on;needs=true}
 if(on&&airPlaying&&now-lastJet>=30){flowTime.value+=Math.min(.08,(now-lastJet)/1000);lastJet=now;needs=true}
 if(!on||!airPlaying)lastJet=now
}

