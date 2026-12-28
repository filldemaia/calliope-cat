const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const fail=status=>new Response(null,{status,headers});
const json=(data,cookie)=>Response.json(data,{headers:cookie?{...headers,'Set-Cookie':cookie}:headers});
const enc=new TextEncoder();
const hex=bytes=>Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
const cookie=(value,ttl)=>'__Host-session='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+ttl;
const ttl=2592000;
async function sessionKey(password){
 return crypto.subtle.importKey('raw',enc.encode('calliope-session-v1:'+password),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}
async function synth(text,key,voice){
 return fetch('https://api.elevenlabs.io/v1/text-to-speech/'+voice+'?output_format=mp3_44100_128',{
  method:'POST',headers:{'xi-api-key':key,'Content-Type':'application/json'},
  body:JSON.stringify({text,model_id:'eleven_v4',language_code:'ca'}),redirect:'error',signal:AbortSignal.timeout(25000)});
}
export default {
 async fetch(req,env){
  const u=new URL(req.url),path=u.pathname;
  if(!path.startsWith('/api/'))return env.ASSETS.fetch(req);
  if(req.method!=='GET'&&(req.method!=='POST'||req.headers.get('Origin')!==u.origin))return fail(403);
  const post=req.method==='POST';
  if(post&&(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length'))>2048))return fail(400);
  if(post&&path==='/api/logout')return json({logged:false},cookie('',0));
  const now=Math.floor(Date.now()/1000),available=!!env.ELEVENLABS_API_KEY;
  const password=env.OWNER_PASSWORD;
  if(!password||password.length<16)return path==='/api/session'?json({logged:false}):fail(503);
  const key=await sessionKey(password);
  const token=req.headers.get('Cookie')?.match(/(?:^|; *)__Host-session=(\d{10})\.([a-f0-9]{64})(?:;|$)/);
  const logged=!!token&&+token[1]>now&&await crypto.subtle.verify('HMAC',key,Uint8Array.from(token[2].match(/../g),s=>parseInt(s,16)),enc.encode(token[1]));
  if(path==='/api/session')return json({logged,available:logged&&available});
  if(!post)return fail(405);
  const data=await req.json().catch(()=>null);
  if(path==='/api/login'){
   if(data?.user!=='filldemaia'||typeof data.password!=='string'||data.password.length>256)return fail(401);
   const check=await crypto.subtle.sign('HMAC',key,enc.encode('login:'+password));
   if(!await crypto.subtle.verify('HMAC',key,check,enc.encode('login:'+data.password)))return fail(401);
   const exp=String(now+ttl);
   return json({logged:true,available},cookie(exp+'.'+hex(await crypto.subtle.sign('HMAC',key,enc.encode(exp))),ttl));
  }
  if(path!=='/api/neus')return fail(404);
  if(!logged||!available)return fail(403);
  const text=data?.text;
  if(typeof text!=='string'||!text.trim()||text.length>220)return fail(400);
  try{
   for(const [name,id] of [['neus','WDbZGJe5xYJHI4UYxghP'],['talia','OZ0L6eISlOejga3XjDFt']]){
    const r=await synth(text,env.ELEVENLABS_API_KEY,id);
    if(r.ok&&r.headers.get('content-type')?.startsWith('audio/'))return new Response(r.body,{headers:{...headers,'Content-Type':'audio/mpeg','X-Voice':name}});
    const err=await r.json().catch(()=>({}));
    const code=err.detail?.status||err.detail?.code||err.code;
    if(['quota_exceeded','insufficient_credits','insufficient_quota','credit_limit_exceeded'].includes(code))return fail(429);
    if(![402,403,404].includes(r.status)&&!['payment_required','voice_not_found','voice_not_allowed'].includes(code))return fail(503);
   }
   return fail(503);
  }catch{return fail(503)}
 }
};
