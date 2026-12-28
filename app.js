'use strict';
const $=id=>document.getElementById(id), txt=$('txt'), prefs=$('prefs'), synth=window.speechSynthesis;
let offset=0;let state='idle', run=0, player=null, request, parts=[], index=0, clips=[], voices=[], localOnly=false, install, note='';
const say=s=>$('status').textContent=s;
function mode(next){
 state=next;
 $('label').textContent={idle:'Escolta',loading:'Preparant…',playing:'Pausa',paused:'Continua'}[next];
 $('shape').setAttribute('d',next==='playing'?'M5 4H10V20H5ZM14 4H19V20H14Z':'M5 3L21 12L5 21Z');
 $('stop').hidden=$('bar').hidden=next==='idle';
 $('play').disabled=next==='loading';
}
function stop(message=''){
 run++;request?.abort();
 if(player){player.pause();player=null}
 synth?.cancel();mode('idle');index=0;offset=0;say(message);
}
function reset(){
 stop();parts=[];clips.forEach(url=>URL.revokeObjectURL(url));clips=[];voices=[];
 const a=$('save');if(a.hasAttribute('href'))URL.revokeObjectURL(a.href);
 a.removeAttribute('href');a.hidden=true;
 $('clear').hidden=!txt.value;
}
function split(text){
 const result=[];let s=text.trim();
 while(s.length>220){
  const first=s.slice(0,220);
  let cut=0;
  for(const m of first.matchAll(/[.!?…]\s+|\n+/gu))cut=m.index+m[0].length;
  if(!cut)cut=first.lastIndexOf(' ');
  if(cut<=0)cut=220;
  if(/[\uD800-\uDBFF]/.test(s[cut-1]))cut--;
  result.push(s.slice(0,cut));s=s.slice(cut).trimStart();
 }
 if(s)result.push(s);return result;
}
function progress(f=0){$('bar').value=(index+f)/parts.length}
function local(id){
 if(id!==run)return;
 if(!synth||!window.SpeechSynthesisUtterance)return stop('Aquest navegador no permet llegir en veu alta.');
 const list=synth.getVoices(),ca=list.filter(v=>/^ca([-_]|$)/i.test(v.lang));
 const voice=ca.find(v=>/natural|neural|premium|enhanced/i.test(v.name))||ca[0];
 if(!voice&&list.length)return stop('Activa una veu catalana al dispositiu i torna-ho a provar.');
 const start=offset;const u=new SpeechSynthesisUtterance(parts[index].slice(start));
 if(voice)u.voice=voice;
 u.lang=voice?.lang||'ca-ES';u.rate=Number($('speed').value);
 u.onboundary=e=>{if(id===run&&e.charIndex+start<parts[index].length){offset=start+e.charIndex;progress(offset/parts[index].length)}};
 u.onend=()=>{if(id===run)next(id)};
 u.onerror=()=>{if(id===run)stop('No s’ha pogut llegir el text. Comprova la veu catalana del dispositiu.')};
 mode('playing');say(note);synth.speak(u);
}
function next(id){
 player=null;offset=0;index++;
 if(index===parts.length)return stop();
 read(id);
}
async function read(id){
 if(id!==run)return;
 progress();
 if(localOnly)return local(id);
 if(!clips[index]){
  mode('loading');request=new AbortController();
  try{
   const r=await fetch('/api/neus',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({text:parts[index]}),
    cache:'no-store',redirect:'error',signal:request.signal});
   if(id!==run)return;
   if(!r.ok){
    localOnly=r.status!==429;
    note=r.status===429?'Sense prou crèdits · Veu del dispositiu':'Veu del dispositiu';
    return local(id);
   }
   const data=await r.blob();if(id!==run)return;
   if(!data.size||data.type.includes('json'))throw Error();
   voices[index]=r.headers.get('X-Voice')==='talia'?'Talia':'Neus Blanc';
   clips[index]=URL.createObjectURL(data);
   if(parts.every((_,i)=>clips[i])&&$('save').hidden){
    const tracks=await Promise.all(clips.map(url=>fetch(url).then(r=>r.blob())));
    if(id!==run)return;
    $('save').href=URL.createObjectURL(new Blob(tracks,{type:'audio/mpeg'}));$('save').hidden=false;
   }
  }catch{if(id===run){localOnly=true;note='Veu del dispositiu';local(id)}return}
 }
 const a=player=new Audio(clips[index]);a.playbackRate=Number($('speed').value);
 a.onended=()=>{if(id===run)next(id)};
 a.ontimeupdate=()=>{if(id===run&&a.duration)progress(a.currentTime/a.duration)};
 mode('playing');say(voices[index]);
 a.play().catch(()=>{if(id===run)stop('Toca Escolta per reproduir l’àudio.')});
}
$('play').onclick=()=>{
 if(state==='playing'){
  if(player)player.pause();else{run++;synth.cancel()}
  mode('paused');return;
 }
 if(state==='paused'){
  if(player){mode('playing');player.play().catch(()=>stop())}else local(++run);
  return;
 }
 if(!txt.value.trim()){txt.focus();return say('Enganxa o escriu un text.')}
 if(!parts.length)parts=split(txt.value);
 localOnly=!paired;note='';read(++run);
};
$('stop').onclick=()=>stop();
txt.oninput=reset;
$('clear').onclick=()=>{txt.value='';reset();txt.focus()};
$('paste').onclick=async()=>{
 try{const text=await navigator.clipboard.readText();if(!text)throw Error();txt.setRangeText(text,txt.selectionStart,txt.selectionEnd,'end');reset()}
 catch{txt.focus();say('Mantén premut el camp i toca Enganxa.')}
};
$('more').onclick=()=>prefs.showModal();
$('done').onclick=()=>prefs.close();
$('speed').oninput=e=>{$('rate').textContent=e.target.value.replace('.',',')+'×';if(player)player.playbackRate=+e.target.value};
$('open').onclick=()=>$('file').click();
$('file').onchange=async e=>{const f=e.target.files[0];if(f&&(!txt.value||confirm('Substitueix el text actual?'))){txt.value=await f.text();prefs.close();reset()}e.target.value=''};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;$('install').hidden=false});
$('install').onclick=async()=>{prefs.close();await install.prompt();$('install').hidden=true};
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});


let paired=false;
function showReader(logged=false,available=false){
 paired=logged&&available;
 $('login').hidden=true;$('reader').hidden=$('more').hidden=false;
 $('account').textContent=logged?'Tanca la sessió':'Inicia la sessió';
 $('account').dataset.logged=logged?'1':'0';
 $('notice').hidden=!paired;
 if(logged&&!paired)say('Veu del dispositiu · ElevenLabs no disponible');
}
function showLogin(){
 paired=false;$('reader').hidden=$('more').hidden=true;$('login').hidden=false;
 $('error').textContent='';$('pass').value='';
}
async function account(path,data){
 const r=await fetch('/api/'+path,{method:data?'POST':'GET',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(6000)});
 if(!r.ok)throw Error(String(r.status));
 return r.json();
}
function conceal(hide=true){
 $('pass').type=hide?'password':'text';
 $('reveal').textContent=hide?'Mostra la contrasenya':'Amaga la contrasenya';
 $('reveal').setAttribute('aria-pressed',String(!hide));
}
$('reveal').onclick=()=>conceal($('pass').type==='text');
$('login').onsubmit=async e=>{
 e.preventDefault();conceal();$('enter').disabled=$('guest').disabled=true;
 try{
  const a=await account('login',{user:'filldemaia',password:$('pass').value});
  $('pass').value='';showReader(a.logged,a.available);
 }catch(e){$('error').textContent=e.message==='401'?'La contrasenya no coincideix amb la desada.':'Accés temporalment no disponible.'}
 finally{$('enter').disabled=$('guest').disabled=false}
};
$('guest').onclick=()=>{conceal();$('pass').value='';showReader()};
$('account').onclick=async()=>{
 prefs.close();stop();
 if($('account').dataset.logged==='1'){
  try{await account('logout',{})}catch{return say('Cal connexió per tancar la sessió.')}
  txt.value='';reset();
 }
 showLogin();
};
$('more').hidden=true;
account('session').then(a=>a.logged?showReader(true,a.available):showLogin()).catch(()=>showReader());
