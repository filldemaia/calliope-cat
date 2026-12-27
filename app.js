'use strict';
const $=id=>document.getElementById(id), txt=$('txt'), voice=$('voice'),speed=$('speed'), play=$('play'),bar=$('bar'),save=$('save'),synth=window.speechSynthesis;
const say=s=>$('status').textContent=s;
let token=0,controller,audio,utter,state='idle',voices=[],promptInstall,clips=[],signature='';
const api=()=>['neus','other','account'].includes(voice.value);
function refresh(){
 const before=voice.value;
 voices=(synth?.getVoices()||[]).filter(v=>/^ca([-_]|$)/i.test(v.lang));
 voice.querySelectorAll('.local').forEach(o=>o.remove());
 for(const [i,v] of voices.entries()){
 const o=new Option(v.name+(v.localService?'':' · en línia'),String(i));o.className='local';voice.add(o,null);
 }
 voice.value=[...voice.options].some(o=>o.value===before)?before:'device';
 if(state==='idle'&&!api()&&before!=='reader')say(voices.length?'Veu del dispositiu · sense crèdits':'No es detecta cap veu catalana. Instal·la el català al motor de veu d’Android i torna a obrir la web.');
}
function mode(s){state=s;play.disabled=s==='loading';play.textContent=({idle:'▶︎ Escolta',playing:'Ⅱ Pausa',paused:'▶ Continua',loading:'Generant…'})[s]}
function halt(message='Lectura aturada'){
 pending=null;releaseAudio();token++; controller?.abort(); audio?.pause();audio=null;
 if(utter)synth.cancel();utter=null;mode('idle');say(message);
}
function discard(){
 if(save.hasAttribute('href'))URL.revokeObjectURL(save.href);
 save.removeAttribute('href');save.hidden=true;cursor=0;autoParts=[];fallbackNote='';clips=[];signature='';
}
function update(){
 halt(voice.value==='neus'?notice():voice.value==='reader'?'':'A punt per llegir');discard();bar.value=0;
 $('count').textContent=txt.value.length.toLocaleString('ca')+' caràcters';
}
function split(text,limit){
 const chunks=[];let rest=text.trim();
 while(rest.length>limit){
 let cut=0;
 for(const m of rest.slice(0,limit).matchAll(/[.!?…]\s+|\n+/gu))cut=m.index+m[0].length;
 if(!cut)cut=rest.lastIndexOf(' ',limit);
 if(cut<=0)cut=limit;
 if(/[\uD800-\uDBFF]/.test(rest[cut-1]))cut--;
 chunks.push(rest.slice(0,cut));rest=rest.slice(cut).trimStart();
 }
 if(rest)chunks.push(rest);return chunks;
}
function device(id,parts,i=0){
 if(id!==token)return;
 bar.value=i/parts.length;
 if(i===parts.length)return halt('Lectura acabada');
 const u=utter=new SpeechSynthesisUtterance(parts[i]);
 u.voice=voices[voice.value==='device'?0:Number(voice.value)];u.lang=u.voice.lang;u.rate=Number(speed.value);
 u.onend=()=>{if(id===token){utter=null;device(id,parts,i+1)}};
 u.onerror=()=>{if(id===token)halt('El motor de veu ha fallat. Prova una altra veu catalana.')};
 u.onboundary=e=>{if(id===token)bar.value=(i+e.charIndex/parts[i].length)/parts.length};
 say('Fragment '+(i+1)+' de '+parts.length);mode('playing');synth.speak(u);
}
// Cada fragment correspon a una sola posició. Un MP3 rebut es reutilitza
// mentre no canviï el text, la clau o la veu.
let objectURL, fallbackNote='';
function releaseAudio(){
 if(objectURL)URL.revokeObjectURL(objectURL);
 objectURL=null;
}
function notice(){
 return $('key').value.trim()?'Neus Blanc · canvi automàtic per manca de crèdits':'Falta la clau d’ElevenLabs. Obre Configuració per activar la Neus.';
}
function showSave(){
 if(voice.value==='neus'&&clips.length&&!clips.includes(undefined)&&clips.filter(Boolean).length===autoParts.length&&!save.hasAttribute('href')){
  save.href=URL.createObjectURL(new Blob(clips,{type:'audio/mpeg'}));save.hidden=false;
 }
}
let autoParts=[],cursor=0,pending=null;
function autoLocal(id,i,note){
 if(id!==token)return;
 if(!voices.length)return halt(note+' No hi ha cap veu catalana al dispositiu.');
 const parts=split(autoParts[i],170);
 let j=0;
 function step(){
  if(id!==token)return;
  if(j===parts.length){utter=null;return advance(id,i+1)}
  const u=utter=new SpeechSynthesisUtterance(parts[j]);
  u.voice=voices.find(v=>v.localService)||voices[0];u.lang=u.voice.lang;u.rate=Number(speed.value);
  u.onend=()=>{if(id===token){j++;utter=null;if(state==='paused')pending=step;else step()}};
  u.onerror=()=>{if(id===token)halt('La veu catalana del dispositiu no ha pogut continuar.')};
  bar.value=(i+j/parts.length)/autoParts.length;
  mode('playing');say(note+' · Dispositiu · '+(i+1)+'/'+autoParts.length);synth.speak(u);
 }
 step();
}
async function advance(id,i){
 if(id!==token)return;
 releaseAudio();audio=null;cursor=i;bar.value=i/autoParts.length;
 if(i===autoParts.length){
  showSave();cursor=0;return halt('Lectura acabada'+(save.hidden?' · La propera lectura tornarà a provar la Neus.':' · Pots repetir-la sense gastar crèdits.'));
 }
 if(!clips[i]){
  mode('loading');say('Neus Blanc · '+(i+1)+'/'+autoParts.length);
  controller=new AbortController();
  try{
   const r=await fetch('https://api.elevenlabs.io/v1/text-to-speech/WDbZGJe5xYJHI4UYxghP?output_format=mp3_44100_128',{
    method:'POST',redirect:'error',cache:'no-store',signal:controller.signal,
    headers:{'xi-api-key':$('key').value.trim(),'Content-Type':'application/json'},
    body:JSON.stringify({text:autoParts[i],model_id:'eleven_v4',language_code:'ca'})
   });
   if(id!==token)return;
   if(!r.ok){
    const err=await r.json().catch(()=>({}));if(id!==token)return;
    const code=err.detail?.status||err.detail?.code||err.code;
    if(['quota_exceeded','insufficient_credits','insufficient_quota','credit_limit_exceeded'].includes(code)){
     fallbackNote='Crèdits insuficients';return autoLocal(id,i,fallbackNote);
    }
    const reason=code==='invalid_api_key'?'Clau no vàlida.':r.status===429?'Massa peticions. Espera un moment.':r.status===404?'No es troba la Neus. Afegeix-la a la biblioteca.':[401,403].includes(r.status)?'Accés denegat. Comprova la clau i el pla de pagament.':'Error d’ElevenLabs ('+r.status+').';
    return halt(reason+' Prem Escolta per reprendre.');
   }
   const data=await r.blob();if(id!==token)return;
   if(!data.size||data.type.includes('json'))return halt('Resposta sense àudio.');
   clips[i]=data;
  }catch{if(id===token)halt('No s’ha pogut connectar a ElevenLabs. Prem Escolta per reprendre.');return}
 }
 if(id!==token)return;
 showSave();
 const a=audio=new Audio();objectURL=URL.createObjectURL(clips[i]);a.src=objectURL;a.playbackRate=Number(speed.value);
 a.ontimeupdate=()=>{if(id===token&&a.duration)bar.value=(i+a.currentTime/a.duration)/autoParts.length};
 a.onended=()=>{if(id===token)advance(id,i+1)};
 mode('playing');say((fallbackNote?'Torna la Neus':'Neus Blanc')+' · '+(i+1)+'/'+autoParts.length);fallbackNote='';
 a.play().catch(()=>{if(id===token)halt('Toca Escolta per reproduir el fragment generat.')});
}
function startAuto(text){
 if(!$('key').value.trim()){$('settings').open=true;$('key').focus();return say(notice())}
 autoParts=split(text,320);
 const size=autoParts.reduce((n,t,i)=>n+(i>=cursor&&!clips[i]?t.length:0),0);
 if(size&&!confirm('Envia fins a '+size+' caràcters a ElevenLabs? Es gastaran crèdits. Si tens facturació per excés, pot tenir un cost addicional.'))return;
 advance(++token,cursor);
}

async function cloud(id,text){
 const vid=voice.value==='account'?$('pick').value:$('vid').value.trim();
 if(!vid && voice.value==='account')return say('Carrega les veus i tria’n una.');
 if(!/^[a-zA-Z0-9_-]{8,100}$/.test(vid))return say('Comprova l’identificador de veu.');
 const sig=JSON.stringify([vid,text]);if(signature!==sig){discard();signature=sig}
 const parts=split(text,4500);
 if(!save.hasAttribute('href')){
 const key=$('key').value.trim();if(!key)return say('Falta la clau d’ElevenLabs.');
 const size=parts.slice(clips.length).join('').length;
 if(!confirm('Enviar '+size+' caràcters a ElevenLabs? Es consumiran crèdits del teu compte.'))return;
 controller=new AbortController();mode('loading');
 try{
 for(let i=clips.length;i<parts.length;i++){
 say('Generant àudio · '+(i+1)+' de '+parts.length);
 const r=await fetch('https://api.elevenlabs.io/v1/text-to-speech/'+vid+'?output_format=mp3_44100_128',{method:'POST',headers:{'xi-api-key':key,'Content-Type':'application/json'},body:JSON.stringify({text:parts[i],model_id:'eleven_v4',language_code:'ca'}),signal:controller.signal});
 if(!r.ok)throw Error(({401:'Revisa la clau, el pla i els crèdits.',403:'El compte no té accés a aquesta veu.',404:'Veu no disponible. Comprova l’ID i la biblioteca.',429:'Límit assolit. Torna-ho a provar més tard.'})[r.status]||'Error d’ElevenLabs '+r.status);
 const clip=await r.blob();if(id!==token)return;clips.push(clip);bar.value=clips.length/parts.length;
 }
 save.href=URL.createObjectURL(new Blob(clips,{type:'audio/mpeg'}));save.hidden=false;
 }catch(e){if(id===token)halt(e instanceof TypeError?'No s’ha pogut connectar a ElevenLabs.':e.message);return}
 }
 if(id!==token)return;
 audio=new Audio(save.href);audio.playbackRate=Number(speed.value);
 audio.ontimeupdate=()=>{if(id===token&&audio.duration)bar.value=audio.currentTime/audio.duration};
 audio.onended=()=>{if(id===token)halt('Lectura acabada · pots repetir-la sense gastar crèdits')};
 mode('playing');say('ElevenLabs · MP3 generat');
 audio.play().catch(()=>{if(id===token)halt('Toca Escolta o descarrega l’MP3.')});
}
play.onclick=()=>{
 if(state==='playing'){if(audio)audio.pause();else synth.pause();mode('paused');say('En pausa');return}
 if(state==='paused'){if(pending){const f=pending;pending=null;mode('playing');return f()}if(audio)audio.play().catch(()=>halt());else synth.resume();mode('playing');say('En reproducció');return}
 const text=txt.value.trim();if(!text){txt.focus();return say('Primer escriu o enganxa un text.')}
 if(voice.value==='neus')return startAuto(text);
 if(api())return cloud(++token,text);
 if(!voices.length)return refresh();
 device(++token,split(text,180));
};
$('stop').onclick=()=>{cursor=0;bar.value=0;halt()};
speed.onchange=()=>{if(audio)audio.playbackRate=Number(speed.value);else if(utter)say('El nou ritme s’aplicarà al fragment següent.')};
voice.onchange=()=>{update();
 const reader=voice.value==='reader';$('autoInfo').hidden=voice.value!=='neus';$('settings').open=api()&&voice.value!=='neus';
 $('reader').hidden=!reader;$('controls').hidden=reader;speed.disabled=reader;
 $('account').hidden=voice.value!=='account';
 if(!api())resetList();
 $('api').hidden=!api();$('custom').hidden=voice.value!=='other';if(!api()){$('key').value='';refresh()}else say(voice.value==='neus'?notice():'ElevenLabs · requereix crèdits')};
$('vid').oninput=txt.oninput=update;
$('paste').onclick=async()=>{try{const t=await navigator.clipboard.readText();if(!t)throw Error();txt.setRangeText(t,txt.selectionStart,txt.selectionEnd,'end');update()}catch{txt.focus();say('Mantén premut el camp de text i tria Enganxa.')}};
$('file').onclick=()=>$('upload').click();
$('upload').onchange=async e=>{const f=e.target.files[0];if(f){if(!txt.value||confirm('Substitueix el text actual?')){txt.value=await f.text();update()}e.target.value=''}};
$('clear').onclick=()=>{if(txt.value&&confirm('Vols esborrar el text?')){txt.value='';update()}};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptInstall=e});
$('install').onclick=async()=>{if(promptInstall){await promptInstall.prompt();promptInstall=null}else $('help').hidden=!$('help').hidden};
if(matchMedia('(display-mode: standalone)').matches)$('install').hidden=true;
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>$('help').hidden=false);
if(synth)synth.onvoiceschanged=refresh;
let listToken=0;
function resetList(){
 listToken++;$('pick').replaceChildren(new Option('Tria una veu',''));$('load').disabled=false;
}
$('key').oninput=()=>{resetList();update()};
$('pick').onchange=update;
$('load').onclick=async()=>{
 const key=$('key').value.trim();if(!key)return say('Introdueix la clau d’ElevenLabs.');
 resetList();update();const id=listToken;
 $('load').disabled=true;say('Carregant les veus…');
 try{
  let next='',all=[];const seen=new Set();
  do{
   const url=new URL('https://api.elevenlabs.io/v2/voices');url.searchParams.set('page_size','100');
   if(next)url.searchParams.set('next_page_token',next);
   const r=await fetch(url,{headers:{'xi-api-key':key},cache:'no-store',redirect:'error'});
   if(!r.ok)throw Error();
   const data=await r.json();if(id!==listToken)return;
   all.push(...data.voices);next=data.has_more?data.next_page_token:'';
   if(seen.has(next))break;
   seen.add(next);
  }while(next);
  const ca=v=>/^(ca|catalan|català)(-|$)/i.test(v.labels?.language||'')||!!v.verified_languages?.some(l=>l.language==='ca');
  all.sort((a,b)=>Number(ca(b))-Number(ca(a))||a.name.localeCompare(b.name,'ca'));
  for(const v of all)$('pick').add(new Option((ca(v)?'ca · ':'')+v.name,v.voice_id));
  say(all.length?all.length+' veus del compte. Tria’n una.':'No hi ha veus al compte.');
 }catch{if(id===listToken)say('No he pogut carregar les veus. Comprova la connexió i el permís de lectura de veus de la clau.')}
 finally{if(id===listToken)$('load').disabled=false}
};
$('copy').onclick=async()=>{
 if(!txt.value.trim()){txt.focus();return say('Enganxa o escriu el text primer.')}
 try{await navigator.clipboard.writeText(txt.value);say('Text copiat. Obre ElevenReader i enganxa’l al lector.')}
 catch{txt.focus();txt.select();say('Text seleccionat. Toca Copia al menú del mòbil.')}
};
$('share').hidden=!navigator.share;
$('share').onclick=async()=>{
 if(!txt.value.trim())return say('Escriu un text primer.');
 try{await navigator.share({text:txt.value})}catch(e){if(e.name!=='AbortError')say('Prova de copiar el text.')}
};
$('ready').onclick=()=>{$('settings').open=false;say(voice.value==='neus'?notice():'Configuració de la pestanya actual')};
voice.value='neus';voice.onchange();
