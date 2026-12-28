const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const fail=status=>new Response(null,{status,headers});
const hex=bytes=>Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
export default {
 async fetch(req,env){
  const u=new URL(req.url);
  if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
  if(req.method==='POST'&&req.headers.get('Origin')!==u.origin)return fail(403);
  const token=req.headers.get('Cookie')?.match(/(?:^|; *)__Host-calliope=([a-f0-9]{64})(?:;|$)/)?.[1];
  const device=u.pathname==='/api/device';
  const create=device&&req.method==='POST'&&!token;
  const secret=create?hex(crypto.getRandomValues(new Uint8Array(32))):token;
  const id=secret?hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(secret)))).slice(0,24):null;
  const enabled=!!(id&&id===env.DEVICE_ID&&env.ELEVENLABS_API_KEY);
  if(device){
   const h=new Headers(headers);
   if(create||enabled)h.set('Set-Cookie','__Host-calliope='+secret+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=31536000');
   return Response.json({id,enabled},{headers:h});
  }
  if(u.pathname!=='/api/neus'||req.method!=='POST')return fail(404);
  if(!enabled)return fail(403);
  if(req.headers.get('Content-Type')!=='application/json'||!(Number(req.headers.get('Content-Length'))>0&&Number(req.headers.get('Content-Length'))<=2048))return fail(400);
  const text=(await req.json().catch(()=>null))?.text;
  if(typeof text!=='string'||!text.trim()||text.length>220)return fail(400);
  try{
   const r=await fetch('https://api.elevenlabs.io/v1/text-to-speech/WDbZGJe5xYJHI4UYxghP?output_format=mp3_44100_128',{
    method:'POST',headers:{'xi-api-key':env.ELEVENLABS_API_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({text,model_id:'eleven_v4',language_code:'ca'}),redirect:'error',signal:AbortSignal.timeout(25000)});
   if(!r.ok){
    const err=await r.json().catch(()=>({}));
    const code=err.detail?.status||err.detail?.code||err.code;
    return fail(['quota_exceeded','insufficient_credits','insufficient_quota','credit_limit_exceeded'].includes(code)?429:503);
   }
   if(!r.headers.get('content-type')?.startsWith('audio/'))return fail(502);
   return new Response(r.body,{headers:{...headers,'Content-Type':'audio/mpeg'}});
  }catch{return fail(503)}
 }
};
