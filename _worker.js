const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const fail=status=>new Response(null,{status,headers});
async function synth(text,key,voice){
 return fetch('https://api.elevenlabs.io/v1/text-to-speech/'+voice+'?output_format=mp3_44100_128',{
  method:'POST',headers:{'xi-api-key':key,'Content-Type':'application/json'},
  body:JSON.stringify({text,model_id:'eleven_v4',language_code:'ca'}),redirect:'error',signal:AbortSignal.timeout(25000)});
}
export default {
 async fetch(req,env){
  const u=new URL(req.url),path=u.pathname;
  if(!path.startsWith('/api/'))return env.ASSETS.fetch(req);
  if(path!=='/api/neus')return fail(404);
  if(req.method!=='POST')return fail(405);
  if(req.headers.get('Origin')!==u.origin)return fail(403);
  if(req.headers.get('Content-Type')!=='application/json')return fail(415);
  const bytes=Number(req.headers.get('Content-Length'));
  if(!bytes||bytes>2048)return fail(413);
  if(!env.ELEVENLABS_API_KEY)return fail(503);
  const data=await req.json().catch(()=>null);
  const text=data?.text;
  if(typeof text!=='string'||!text.trim()||text.length>220)return fail(400);
  try{
   for(const [name,id] of [['neus','WDbZGJe5xYJHI4UYxghP'],['talia','OZ0L6eISlOejga3XjDFt']]){
    const r=await synth(text,env.ELEVENLABS_API_KEY,id);
    if(r.ok&&r.headers.get('content-type')?.startsWith('audio/'))return new Response(r.body,{headers:{...headers,'Content-Type':'audio/mpeg','X-Voice':name}});
    const err=await r.json().catch(()=>({}));
    const code=err?.detail?.status||err?.detail?.code||err?.code;
    if(['quota_exceeded','insufficient_credits','insufficient_quota','credit_limit_exceeded'].includes(code))return fail(429);
    if(r.status===429)return fail(429);
    if(![402,403,404].includes(r.status)&&!/library voices|paid plan|paid subscription/i.test(err?.detail?.message||'')&&!['payment_required','voice_not_found','voice_not_allowed'].includes(code))return fail(503);
   }
   return fail(503);
  }catch{return fail(503)}
 }
};
