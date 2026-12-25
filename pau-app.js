'use strict';
const app=document.querySelector('#app');
let lang='ca',session=null,timer=null,selectedRegion='cat';
const storageKey='rb4-pau-attempt-v2';
const audioFiles={'26-j5':['2026','ord','265'],'26-s':['2026','ext','262'],'25-j':['2025','ord','251'],'25-j4':['2025','ord','254'],'25-s':['2025','ext','253']};
const playersBase='https://examenselectivitat.cat/selectivitat/An%C3%A0lisi%20musical/examens/';
const players={'26-j5':['2026/Juny?serie=5','2026/Juny?problem=8834&serie=5','2026/Juny?problem=8835&serie=5'],'26-s':['2026/Setembre?serie=2','2026/Setembre?problem=8830&serie=2','2026/Setembre?problem=8831&serie=2'],'25-j':['2025/Juny?serie=1','2025/Juny?problem=7953&serie=1','2025/Juny?problem=7954&serie=1'],'25-j4':['2025/Juny?serie=4','2025/Juny?problem=7949&serie=4','2025/Juny?problem=7950&serie=4'],'25-s':['2025/Setembre?serie=3&problem=8416','2025/Setembre?problem=8417&serie=3','2025/Setembre?problem=8418&serie=3']};
function onlineAudio(id,g){return playersBase+players[id][g-1]}
function officialAudio(id,g){const [year,dir,prefix]=audioFiles[id];return base+'examens-'+year+'/analisi-musical/'+dir+'/pau_amus'+prefix+g+'.zip'}
function saveAttempt(){if(!session)return;try{window.RB4Progress?.recordExam(session)}catch{}try{const {exam,audio,...state}=session;sessionStorage.setItem(storageKey,JSON.stringify({...state,examId:exam.id,scroll:window.scrollY}));}catch{}}
function restoreAttempt(){try{const saved=JSON.parse(sessionStorage.getItem(storageKey)||'null');if(!saved)return null;const exam=activeExams.find(x=>x.id===saved.examId);if(!exam)return null;const {examId,scroll,...state}=saved;selectedRegion=exam.region||'cat';session={...state,exam,audio:{},listened:state.listened||{}};return scroll||0}catch{return null}}
function revokeGroup(file){(file?.tracks||[]).forEach(t=>URL.revokeObjectURL(t.url))}
try{lang=localStorage.getItem('rb4-pau-lang')==='es'?'es':'ca'}catch{}
const L=(ca,es)=>lang==='ca'?ca:es;
const tr=o=>o[lang]||o.ca;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n.toLocaleString(lang==='ca'?'ca-ES':'es-ES',{maximumFractionDigits:2});
const btn=(label,action,classes='btn')=>'<button class="'+classes+'" type="button" data-action="'+action+'">'+e(label)+'</button>';
const link=(url,label,classes='')=>'<a class="'+classes+'" href="'+e(url)+'">'+e(label)+'</a>';
function setNav(){document.documentElement.lang=lang;document.querySelector('#nav-home').textContent=L('Inici','Inicio');document.querySelector('#nav-exam').textContent=L('Exàmens PAU','Exámenes PAU');document.querySelector('#nav-theory').textContent=L('Teoria','Teoría');document.querySelector('#nav-progress').textContent=L('El meu progrés','Mi progreso');for(const code of ['ca','es'])document.querySelector('#'+code).setAttribute('aria-pressed',String(code===lang))}
function header(title,desc,label){return '<section class="hero"><div class="eyebrow">'+e(label||'PAU · Anàlisi Musical II')+'</div><h1>'+e(title)+'</h1><p>'+e(desc)+'</p></section>'}
function home(){
 const regionList=[['cat',L('Catalunya','Cataluña')],...Object.entries(regionalNames).filter(([id])=>activeExams.some(x=>x.region===id)).map(([id,name])=>[id,tr(name)])];
 if(!regionList.some(([id])=>id===selectedRegion))selectedRegion='cat';
 const catalog=activeExams.filter(x=>(x.region||'cat')===selectedRegion);
 const selector='<div class="summary region-picker"><label for="region"><strong>'+e(L('Comunitat autònoma','Comunidad autónoma'))+'</strong></label><select id="region" aria-label="'+e(L('Tria comunitat autònoma','Elige comunidad autónoma'))+'">'+regionList.map(([id,label])=>'<option value="'+e(id)+'" '+(id===selectedRegion?'selected':'')+'>'+e(label)+'</option>').join('')+'</select></div>';
 const currentGuide={cat:'https://universitats.gencat.cat/ca/pau/materies-pau/analisi-musical/',mad:'https://www.urjc.es/images/EstudiarURJC/Admision_matricula/grado/pruebas_acceso/modelos_examenes/2026_2027/Modelo%202027%20-%20AN%C3%81LISIS%20MUSICAL%20II%20%2B%20orientaciones.pdf',and:'https://www.juntadeandalucia.es/economiaconocimientoempresasyuniversidad/sguit/examanes_anios_anteriores/selectividad/sel_2026-2027-Orientaciones_analisis_musical.pdf',ara:'https://academico.unizar.es/sites/academico/files/archivos/acceso/accespau/exame/27mod/amus.pdf'}[selectedRegion];
 const guidance=currentGuide?'<section class="summary"><strong>'+e(L('Model i orientacions oficials 2027','Modelo y orientaciones oficiales 2027'))+'</strong><p>'+e(L('Consulta el format recent de la teva comunitat; les pràctiques següents són adaptacions de convocatòries anteriors.','Consulta el formato más reciente de tu comunidad; las siguientes prácticas son adaptaciones de convocatorias anteriores.'))+'</p><a href="'+e(currentGuide)+'" target="_blank" rel="noopener">'+e(L('Orientacions oficials de referència','Orientaciones oficiales de referencia'))+'</a></section>':'';
 const context=selectedRegion==='cat'?L('Cinc convocatòries del model actual. Les audicions originals es poden obrir al reproductor extern o seleccionar com a fitxer local.','Cinco convocatorias del modelo actual. Las audiciones originales se pueden abrir en el reproductor externo o seleccionar como archivo local.'):L('Pràctiques de teoria basades en proves oficials: només exercicis resolubles sense audició ni partitura imprescindible. No són simulacres complets.','Prácticas de teoría basadas en pruebas oficiales: solo ejercicios resolubles sin audición ni partitura imprescindible. No son simulacros completos.');
 app.innerHTML=header(L('Exàmens PAU interactius','Exámenes PAU interactivos'),L('Tria una comunitat i practica amb convocatòries anteriors. Corregeix cada exercici i repassa la teoria exacta que necessites.','Elige una comunidad y practica con convocatorias anteriores. Corrige cada ejercicio y repasa la teoría exacta que necesitas.')) +selector+guidance+'<div class="notice">'+e(context)+'</div>'+(session?'<div class="summary">'+e(L('Tens una pràctica oberta.','Tienes una práctica abierta.'))+' '+btn(L('Continua','Continúa'),'resume')+'</div>':'')+'<div class="grid">'+catalog.map(x=>'<article class="card"><span class="tag">'+e(x.region?tr(regionalNames[x.region]):L('Catalunya','Cataluña'))+' · '+e(x.year|| (x.id.startsWith('26')?'2026':'2025'))+'</span><h2>'+e(tr(x.desc))+'</h2><p class="muted">'+e(x.region?x.questions.length+' '+L('preguntes autocorregibles · pràctica sense àudio','preguntas autocorregibles · práctica sin audio'):L('16 preguntes · 4 exercicis · 10 punts','16 preguntas · 4 ejercicios · 10 puntos'))+'</p><div class="actions">'+btn(L('Practicar','Practicar'),'start:'+x.id+':practice')+(!x.region?btn(L('Simulacre · 90 min','Simulacro · 90 min'),'start:'+x.id+':simulation','btn secondary'):'')+'</div></article>').join('')+'</div><div class="actions">'+link('#theory',L('Consulta totes les fitxes de teoria','Consulta todas las fichas de teoría'),'btn secondary')+(selectedRegion==='cat'?'<a href="arxiu-audicions.html?v=5">'+e(L('Arxiu d’audicions oficials','Archivo de audiciones oficiales'))+'</a>':'')+'</div>';
}
function theoryPage(key){
const th=theory[key];
if(th){app.innerHTML=header(tr(th.title),L('Fitxa de repàs • concepte musical','Ficha de repaso • concepto musical'),L('Teoria','Teoría'))+'<article class="card theory"><h2>'+e(L('Què has de saber?','¿Qué debes saber?'))+'</h2><p>'+e(tr(th.body))+'</p><h3>'+e(L('Com aplicar-ho a la PAU','Cómo aplicarlo a la PAU'))+'</h3><p>'+e(tr(th.tip))+'</p><div class="actions">'+link('#theory',L('Totes les fitxes','Todas las fichas'),'btn secondary')+(session?btn(L('Torna a la pregunta','Volver a la pregunta'),'resumeQ'):'')+'</div></article>'}
else{app.innerHTML=header(L('Fitxes de teoria','Fichas de teoría'),L('Conceptes per identificar, descriure i comparar audicions.','Conceptos para identificar, describir y comparar audiciones.'))+'<div class="grid">'+Object.entries(theory).map(([k,t])=>'<article class="card theory"><h3>'+e(tr(t.title))+'</h3><p>'+e(tr(t.body).split('. ')[0])+'.</p><div class="actions">'+link('#theory/'+k,L('Repàs del concepte','Repaso del concepto'),'btn secondary')+'</div></article>').join('')+'</div>'}
}
const groupName=g=>({1:L('1 · Identificació auditiva','1 · Identificación auditiva'),2:L('2 · Anàlisi d’una obra','2 · Análisis de una obra'),3:L('3 · Comparació d’obres','3 · Comparación de obras'),4:L('4 · Comentari de text','4 · Comentario de texto')})[g];
function clearAudio(){if(session)Object.values(session.audio).forEach(revokeGroup)}
function start(id,mode){if(session&&!session.finished&&!confirm(L('Comença un examen nou? Es perdran les respostes de l’anterior.','¿Empezar un examen nuevo? Se perderán las respuestas del anterior.')))return;clearAudio();const exam=activeExams.find(x=>x.id===id);if(!exam)return;selectedRegion=exam.region||'cat';session={exam,mode,answers:{},checked:{},self:{},audio:{},listened:{},finished:false,deadline:Date.now()+90*60000,lastQ:null};location.hash='attempt';renderAttempt();window.scrollTo(0,0);saveAttempt()}
const available=q=>q.group===4||!!session.audio[q.group]||!!session.listened[q.group];
function tick(){if(!session||session.mode!=='simulation'||session.finished)return;const sec=Math.max(0,Math.ceil((session.deadline-Date.now())/1000));const el=document.querySelector('#timer');if(el)el.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');if(sec===0)finish(true)}
function feedback(q){
 const checked=session.finished||session.checked[q.id];
 if(!checked)return '';
 if(!available(q))return '<div class="notice">'+e(L('No avaluable: falta l’audició original. Pots consultar la retroalimentació i la teoria sense obtenir puntuació.','No evaluable: falta la audición original. Puedes consultar la retroalimentación y la teoría sin obtener puntuación.'))+'</div>'+showSolution(q,true);
 return showSolution(q,false)
}
function showSolution(q,missing){
 const isOption=!!q.options,correct=session.answers[q.id]===q.key;
 return '<div class="feedback '+(isOption&&!correct?'wrong':'')+'" role="status">'+(isOption?'<strong>'+e(missing?L('Resposta correcta','Respuesta correcta'):correct?L('Correcte','Correcto'):L('Resposta correcta','Respuesta correcta'))+': '+e(tr(q.options[q.key]))+'</strong>':'<strong>'+e(L('Resposta orientativa i criteris','Respuesta orientativa y criterios'))+'</strong>')+'<p>'+e(tr(q.feedback))+'</p>'+'<a class="theorylink" data-question="'+q.id+'" href="#theory/'+q.topic+'">'+e(L('Repassa: ','Repasa: ')+tr(theory[q.topic].title))+'</a>'+(!isOption&&!missing?'<label class="selfscore">'+e(L('Autoavaluació (no és una nota oficial)','Autoevaluación (no es una nota oficial)'))+' <select data-self="'+q.id+'"><option value="">'+e(L('Sense valorar','Sin valorar'))+'</option>'+[0,.25,.5,.75,1].map(n=>'<option value="'+n+'" '+(session.self[q.id]===n?'selected':'')+'>'+fmt(n)+' / 1</option>').join('')+'</select></label>':'')+'</div>'
}
function question(q){
 const checked=session.finished||session.checked[q.id],enabled=available(q)&&!checked;
 const title=q.part==='2B'?L('Anàlisi oberta','Análisis abierto'):q.options?L('Tria una resposta','Elige una respuesta'):L('Resposta oberta','Respuesta abierta');
 let input=q.options?'<fieldset '+(!enabled?'disabled':'')+'><legend class="sr">'+e(title)+'</legend>'+q.options.map((o,i)=>'<label class="choice"><input type="radio" name="q'+q.id+'" value="'+i+'" data-id="'+q.id+'" '+(session.answers[q.id]===i?'checked':'')+'><span>'+e(tr(o))+'</span></label>').join('')+'</fieldset>':'<textarea data-id="'+q.id+'" aria-label="'+e(tr(q.prompt))+'" placeholder="'+e(L('Escriu aquí la resposta...','Escribe aquí la respuesta...'))+'" '+(!enabled?'disabled':'')+'>'+e(session.answers[q.id]||'')+'</textarea>';
 return '<article class="question" id="q'+q.id+'"><span class="tag">'+e(q.part+' · '+fmt(q.points)+' '+L(q.points===1?'punt':'punts',q.points===1?'punto':'puntos'))+'</span><h3>'+e(tr(q.prompt))+'</h3>'+(!available(q)&&!checked?'<p class="muted">'+e(L('Obre el reproductor de l’exercici abans de respondre.','Abre el reproductor del ejercicio antes de responder.'))+'</p>':'')+input+(!checked&&session.mode==='practice'?'<div class="actions">'+btn(available(q)?L('Corregeix','Corrige'):L('Consulta la solució (sense puntuació)','Consulta la solución (sin puntuación)'),'check:'+q.id,'btn secondary')+'</div>':'')+feedback(q)+'</article>'
}
function audioPanel(g){
 const file=session.audio[g],listened=!!session.listened[g];
 const locked=session.finished||Object.keys(session.checked).some(id=>session.exam.questions.find(q=>q.id===+id)?.group===g);
 const tracks=file?file.tracks.map((t,i)=>'<div class="audio-track"><span class="small">'+e(file.tracks.length>1?L('Fragment ','Fragmento ')+(i+1):L('Reprodueix l’àudio','Reproduce el audio'))+'</span><audio controls preload="metadata" src="'+e(t.url)+'"></audio></div>').join(''):'';
 return '<div class="audio-panel"><strong>'+e(L('Audició '+g,'Audición '+g))+'</strong><div class="actions audio-actions"><a class="btn" href="'+e(onlineAudio(session.exam.id,g))+'" data-official="'+g+'" rel="noopener">'+e(L('▶ Escolta l’audició','▶ Escucha la audición'))+'</a></div><p class="muted">'+e(L('S’obre el reproductor d’Examenselectivitat a la mateixa pestanya. Prem Enrere per tornar a les preguntes.','Se abre el reproductor de Examenselectivitat en la misma pestaña. Pulsa Atrás para volver a las preguntas.'))+'</p>'+tracks+(listened&&!file?'<p class="muted">'+e(L('Reproductor obert · pots respondre.','Reproductor abierto · puedes responder.'))+'</p>':'')+(!locked?'<details class="small local-optional"><summary>'+e(L('Si tens un fitxer local','Si tienes un archivo local'))+'</summary><label class="audio-select">'+e(L('Selecciona el ZIP o àudio: ','Selecciona el ZIP o audio: '))+'<input type="file" accept=".zip,application/zip,audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac,.mp4" multiple data-audio="'+g+'"></label><p class="muted" id="audio-status-'+g+'" role="status"></p></details>':'')+'</div>'
}
// Extract only selected local ZIPs, never fetch a remote archive.
const mimeByExt={mp3:'audio/mpeg',m4a:'audio/mp4',wav:'audio/wav',ogg:'audio/ogg',aac:'audio/aac',flac:'audio/flac',mp4:'audio/mp4',opus:'audio/ogg',aiff:'audio/aiff',aif:'audio/aiff'};
async function localTracks(file){
 if(!/\.zip$/i.test(file.name)){const ext=file.name.split('.').pop().toLowerCase();if(!file.type.startsWith('audio/')&&!mimeByExt[ext])throw Error('format');return [{name:file.name,blob:file}]}
 if(file.size>150*1024*1024)throw Error('size');
 const b=await file.arrayBuffer(),v=new DataView(b),u=new Uint8Array(b);let end=-1;
 for(let p=b.byteLength-22;p>=Math.max(0,b.byteLength-65557);p--)if(v.getUint32(p,true)===0x06054b50&&p+22+v.getUint16(p+20,true)===b.byteLength){end=p;break}
 if(end<0||v.getUint16(end+4,true)!==0||v.getUint16(end+6,true)!==0)throw Error('zip');
 const count=v.getUint16(end+10,true);if(count>500)throw Error('size');
 let pos=v.getUint32(end+16,true),total=0;const out=[];
 for(let k=0;k<count;k++){
  if(pos+46>b.byteLength||v.getUint32(pos,true)!==0x02014b50)throw Error('zip');
  const flag=v.getUint16(pos+8,true),method=v.getUint16(pos+10,true),size=v.getUint32(pos+20,true),raw=v.getUint32(pos+24,true),n=v.getUint16(pos+28,true),extra=v.getUint16(pos+30,true),comment=v.getUint16(pos+32,true),off=v.getUint32(pos+42,true);
  const name=new TextDecoder().decode(u.subarray(pos+46,pos+46+n));pos+=46+n+extra+comment;
  const ext=name.split('.').pop().toLowerCase();if(!mimeByExt[ext]||name.startsWith('__MACOSX/')||/(^|\/)\._/.test(name))continue;
  if((flag&1)||off+30>b.byteLength||v.getUint32(off,true)!==0x04034b50)throw Error('zip');
  total+=raw;if(total>150*1024*1024||out.length>=30)throw Error('size');
  const start=off+30+v.getUint16(off+26,true)+v.getUint16(off+28,true);if(start+size>b.byteLength)throw Error('zip');
  const compressed=new Blob([u.subarray(start,start+size)]);let blob;
  if(method===0)blob=new Blob([compressed],{type:mimeByExt[ext]});
  else if(method===8){const reader=compressed.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();let parts=[],len=0;try{while(true){const {done,value}=await reader.read();if(done)break;len+=value.byteLength;if(len>raw||len>150*1024*1024)throw Error('size');parts.push(value)}}finally{await reader.cancel().catch(()=>{})}blob=new Blob(parts,{type:mimeByExt[ext]})}
  else throw Error('zip');
  if(blob.size!==raw)throw Error('zip');out.push({name,blob});
 }
 if(!out.length)throw Error('empty');return out.sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
}
async function loadLocal(g,files){
 const active=session,indicator=document.querySelector('#audio-status-'+g);if(indicator)indicator.textContent=L('Preparant els arxius…','Preparando los archivos…');
 try{const tracks=(await Promise.all(files.map(localTracks))).flat();if(!tracks.length||session!==active||active.finished)return;revokeGroup(active.audio[g]);active.audio[g]={tracks:tracks.map(t=>({url:URL.createObjectURL(t.blob)}))};active.listened[g]=true;saveAttempt();renderAttempt(true)}
 catch(e){if(indicator)indicator.textContent=L('No s’ha pogut obrir el ZIP. Descomprimeix-lo i selecciona els arxius d’àudio.','No se ha podido abrir el ZIP. Descomprímelo y selecciona los archivos de audio.')}
}
function scoring(){let auto=0,autoMax=0,self=0,selfMax=0,pending=0;for(const q of session.exam.questions){if(!available(q))continue;if(!session.finished&&!session.checked[q.id])continue;if(q.options){autoMax+=q.points;if(session.answers[q.id]===q.key)auto+=q.points}else{selfMax+=q.points;if(typeof session.self[q.id]==='number')self+=session.self[q.id];else pending++}}return{auto,autoMax,self,selfMax,pending}}
function summary(){
 const s=scoring(),possible=s.autoMax+s.selfMax,complete=possible===10&&s.pending===0;
 if(session.exam.region){const x=session.exam,total=x.questions.length;return '<section class="summary" id="result"><div class="eyebrow">'+e(L('Resultat de la pràctica de teoria','Resultado de la práctica de teoría'))+'</div><div class="score">'+fmt(s.auto)+' / '+fmt(total)+'</div><p>'+e(L('Preguntes correctes de la selecció. No equival a una nota oficial de la PAU.','Preguntas correctas de la selección. No equivale a una nota oficial de la PAU.'))+'</p><div class="actions"><a href="'+e(x.source)+'" target="_blank" rel="noopener">'+e(L('Prova oficial de referència','Prueba oficial de referencia'))+'</a>'+(x.solution?'<a href="'+e(x.solution)+'" target="_blank" rel="noopener">'+e(L('Criteris oficials','Criterios oficiales'))+'</a>':'')+'</div></section>'}

 return '<section class="summary" id="result"><div class="eyebrow">'+e(L('Resultat orientatiu','Resultado orientativo'))+'</div><div class="score">'+e(complete?fmt(s.auto+s.self)+' / 10':fmt(s.auto+s.self)+' / '+fmt(possible))+'</div><p>'+e(L('Test autocorregit: ','Test autocorregido: ')+fmt(s.auto)+' / '+fmt(s.autoMax)+' · '+L('Obertes autoavaluades: ','Abiertas autoevaluadas: ')+fmt(s.self)+' / '+fmt(s.selfMax))+'</p>'+(s.pending?'<p>'+e(L('Preguntes obertes per autoavaluar: ','Preguntas abiertas por autoevaluar: ')+s.pending)+'</p>':'')+(!complete?'<p class="notice">'+e(L('Resultat parcial: no és una nota sobre 10. Les preguntes sense àudio no es compten i les obertes requereixen autoavaluació.','Resultado parcial: no es una nota sobre 10. Las preguntas sin audio no se cuentan y las abiertas requieren autoevaluación.'))+'</p>':'')+'<p><strong>'+e(L('Obres de la convocatòria','Obras de la convocatoria'))+':</strong> '+e(tr(pair(session.exam.works)))+'</p><div class="actions">'+[...new Set(session.exam.questions.flatMap(q=>q.works))].map(n=>link('index.html?v=6#obra/'+n,L('Fitxa PAU 2027 · audició ','Ficha PAU 2027 · audición ')+n,'btn secondary')).join('')+'<a href="'+e(session.exam.source)+'" target="_blank" rel="noopener">'+e(L('Enunciat oficial','Enunciado oficial'))+'</a><a href="'+e(session.exam.solution)+'" target="_blank" rel="noopener">'+e(L('Correcció oficial','Corrección oficial'))+'</a></div></section>'
}
function renderAttempt(keep=false){if(!session){location.hash='exams';return}const y=window.scrollY,x=session.exam;
 app.innerHTML='<div class="topbar"><a href="#exams">'+e(L('← Exàmens','← Exámenes'))+'</a><strong>'+e(tr(x.desc))+'</strong><span id="timer" aria-label="'+e(L('Temps restant','Tiempo restante'))+'"></span><span class="tag" id="progress"></span></div>'+header(tr(x.desc),session.mode==='practice'?L('Corregeix cada pregunta i repassa la teoria.','Corrige cada pregunta y repasa la teoría.'):L('Respon totes les preguntes abans de finalitzar.','Responde todas las preguntas antes de finalizar.'),session.mode==='practice'?L('Pràctica guiada','Práctica guiada'):L('Simulacre','Simulacro'))+(session.finished?summary():'')+(x.region?'<section class="section"><h2>'+e(L('Pràctica teòrica','Práctica teórica'))+'</h2><p class="muted">'+e(L('Adaptació de les qüestions teòriques: no cal cap audició ni partitura.','Adaptación de las cuestiones teóricas: no hace falta ninguna audición ni partitura.'))+'</p>'+x.questions.map(question).join('')+'</section>':[1,2,3,4].map(g=>'<section class="section"><div class="section-title"><h2>'+e(groupName(g))+'</h2><span class="tag">'+[2,3,3,2][g-1]+' '+e(L('punts','puntos'))+'</span></div>'+(g<4?audioPanel(g):'<div class="reading"><span class="eyebrow">'+e(L('Text adaptat per a la pràctica','Texto adaptado para la práctica'))+'</span><p>'+e(tr(x.reading))+'</p></div>')+x.questions.filter(q=>q.group===g).map(question).join('')+'</section>').join(''))+(session.finished?'<div class="actions">'+btn(L('Torna a començar','Volver a empezar'),'start:'+x.id+':'+session.mode)+link('#exams',L('Més exàmens','Más exámenes'),'btn secondary')+link('progres.html?v=2',L('El meu progrés','Mi progreso'),'btn secondary')+'</div>':'<div class="actions">'+btn(L('Finalitza i revisa el resultat','Finaliza y revisa el resultado'),'finish')+'</div>');
 updateProgress();tick();if(keep)window.scrollTo(0,y)
}
function updateProgress(){const el=document.querySelector('#progress');if(el){const n=session.exam.questions.filter(q=>available(q)&&session.answers[q.id]!==undefined&&String(session.answers[q.id]).trim()!=='').length;el.textContent=n+'/'+session.exam.questions.length+' '+L('respostes','respuestas')}}
function finish(expired=false){if(!session||session.finished)return;if(!expired&&!confirm(L('Finalitza la pràctica i mostra totes les solucions?','¿Finalizar la práctica y mostrar todas las soluciones?')))return;session.finished=true;saveAttempt();renderAttempt();document.querySelector('#result')?.scrollIntoView()}
function route(){setNav();const [page,key]=location.hash.slice(1).split('/');if(page==='theory')theoryPage(key);else if(page==='attempt')renderAttempt();else home();window.scrollTo(0,0)}
document.addEventListener('click',ev=>{
 const official=ev.target.closest('[data-official]');if(official){if(session&&!session.finished)session.listened[official.dataset.official]=true;saveAttempt();return}
 const a=ev.target.closest('.theorylink');if(a&&session)session.lastQ=a.dataset.question;
 const b=ev.target.closest('[data-action]');if(!b)return;
 const [action,id,mode]=b.dataset.action.split(':');
 if(action==='start')start(id,mode);
 if(action==='resume'||action==='resumeQ'){location.hash='attempt';renderAttempt();if(action==='resumeQ'&&session.lastQ)setTimeout(()=>document.querySelector('#q'+session.lastQ)?.scrollIntoView(),50)}
 if(action==='finish')finish();
 if(action==='heard'&&!session.finished){session.listened[id]=true;saveAttempt();renderAttempt(true)}
 if(action==='check'){const q=session.exam.questions.find(x=>x.id===+id);if(available(q)&&(session.answers[id]===undefined||String(session.answers[id]).trim()==='')){alert(L('Respon abans de corregir.','Responde antes de corregir.'));return}session.checked[id]=true;saveAttempt();renderAttempt(true)}
});
document.addEventListener('input',ev=>{const el=ev.target;if(!session||session.finished||!el.dataset.id||session.checked[el.dataset.id])return;session.answers[el.dataset.id]=el.type==='radio'?+el.value:el.value;saveAttempt();updateProgress()});
document.addEventListener('change',ev=>{
 const el=ev.target;if(el.id==='region'){selectedRegion=el.value;home();return}if(!session)return;
 if(el.dataset.self){if(el.value==='')delete session.self[el.dataset.self];else session.self[el.dataset.self]=+el.value;saveAttempt();if(session.finished){const s=document.querySelector('#result');if(s)s.outerHTML=summary()}}
 if(el.dataset.audio&&el.files?.length&&!session.finished)loadLocal(el.dataset.audio,[...el.files]);
});
for(const code of ['ca','es'])document.querySelector('#'+code).onclick=()=>{lang=code;try{localStorage.setItem('rb4-pau-lang',lang)}catch{}route()};
window.addEventListener('hashchange',route);
window.addEventListener('pagehide',saveAttempt);window.addEventListener('pageshow',ev=>{if(ev.persisted&&session&&location.hash==='#attempt')renderAttempt(true)});const oldScroll=restoreAttempt();timer=setInterval(tick,1000);route();if(location.hash==='#attempt'&&oldScroll!==null)requestAnimationFrame(()=>window.scrollTo(0,oldScroll));
