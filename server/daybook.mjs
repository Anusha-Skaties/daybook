const channels = ['gmail','meetings','outreach','linkedin','threads','funding','news','jobs','tasks','interviews','deadlines','muse2'];
const agents = ['Muse 1','Muse 2','Grok Bot','Codex','Claude','ChatGPT'];
const testDay = '2000-01-01';
const validDay = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d+'T');
const itemSchema = {type:'object',additionalProperties:false,required:['id','channel','title','summary'],properties:{
  id:{type:'string',minLength:1,maxLength:128,description:'Stable source ID; reuse it for corrections and retries.'},
  channel:{type:'string',enum:channels},title:{type:'string',minLength:1,maxLength:240},
  summary:{type:'string',minLength:1,maxLength:8000},url:{type:'string',format:'uri',maxLength:2048,description:'Optional link to the original source.'}
}};
const batchSchema = {type:'object',additionalProperties:false,required:['day','items'],properties:{day:{type:'string',format:'date',description:'Briefing date in America/Chicago.'},items:{type:'array',minItems:1,maxItems:50,items:itemSchema}}};
const tool={name:'publish_updates',description:'Save a batch to the owner’s private job search briefing. Use jobs/daily-counts for the daily Applications totals. Use linkedin/daily-counts for the LinkedIn totals. All other items are immutable. Interview replies/messages include the conversation URL in url; bookings without a link use booking- IDs.',inputSchema:batchSchema,annotations:{readOnlyHint:false,destructiveHint:false,idempotentHint:true,openWorldHint:false}};
const serverInfo={name:'daybook',version:'1.0.0'};
const headers={'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'};
const respond=(obj,status=200,more={})=>Response.json(obj,{status,headers:{...headers,...more}});
class Problem extends Error {constructor(status,message){super(message);this.status=status;}}
function requireValue(ok,message,status=400){if(!ok)throw new Problem(status,message);}
function owner(req,env){return env.owner===true;}
const hex=buf=>Array.from(new Uint8Array(buf),v=>v.toString(16).padStart(2,'0')).join('');
const digest=async key=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key)));
async function publisher(req,env,native=false){
  const supplied = req.headers.get('X-Daybook-Key') || (req.headers.get('Authorization')||'').replace(/^Bearer\s+/i,'');
  if(supplied && supplied.length<=256){
    if(env.DAYBOOK_TEST_KEY && supplied===env.DAYBOOK_TEST_KEY)return 'Test agent';
    const result=await env.DB.prepare('SELECT agent FROM publishers WHERE digest=?').bind(await digest(supplied)).first();
    if(result && !['Muse 1','Muse 2'].includes(result.agent))return result.agent;
  }
  if(native && owner(req,env))return 'ChatGPT / Codex';
  throw new Problem(401,'A valid agent publishing key is required.');
}
function validate(body){
  requireValue(body && typeof body==='object' && validDay(body.day),'Supply a valid day in YYYY-MM-DD format.');
  requireValue(Array.isArray(body.items) && body.items.length>0 && body.items.length<=50,'Supply 1 to 50 items.');
  const seen=new Set();
  const items=body.items.map(raw=>{
    requireValue(raw && channels.includes(raw.channel),'Unknown briefing channel.');
    const out={channel:raw.channel};for(const [k,limit] of [['id',128],['title',240],['summary',8000]]){
      requireValue(typeof raw[k]==='string' && !!raw[k].trim() && raw[k].length<=limit,'Invalid '+k+'.');out[k]=raw[k].trim();
    }
    out.url=raw.url??'';requireValue(typeof out.url==='string' && out.url.length<=2048,'Invalid source URL.');
    if(out.url){let link;try{link=new URL(out.url);}catch{}requireValue(link&&['http:','https:'].includes(link.protocol)&&!link.username&&!link.password,'Use an HTTP(S) source URL.');}
    const key=JSON.stringify([out.channel,out.id]);requireValue(!seen.has(key),'Repeated channel and ID in the same batch.');seen.add(key);return out;
  });return {day:body.day,items};
}
async function publish(db,agent,body,gen){
  const {day,items}=validate(body);
  if(agent==='Test agent')requireValue(day===testDay && items.every(i=>i.id==='delivery-check'),'The test credential can only update its dedicated test edition.',403);
  const now=new Date().toISOString();
  requireValue(items.every(i=>agent==='Muse 2'?i.channel==='muse2':i.channel!=='muse2'),'Muse 2 has its own channel.',403);
  for(const item of items)if(item.channel==='interviews' && !item.id.startsWith('booking-'))requireValue(item.url,'Provide the source conversation in url, or use a booking- ID for a booked meeting.');
  {
    const allowed=gen?"coalesce((select generation from relay_settings where agent=?),'initial')=?":"1";
    const authParams=gen?[agent,gen]:[];
    const insert='INSERT INTO entries(day,agent,channel,id,title,summary,url,updatedAt) SELECT ?,?,?,?,?,?,?,? WHERE '+allowed+' ON CONFLICT(day,agent,channel,id) DO UPDATE SET ';
    const different=' WHERE entries.title<>excluded.title OR entries.summary<>excluded.summary OR entries.url<>excluded.url';
    const immutable=db.prepare(insert+'title=NULL'+different);
    const counts=db.prepare(insert+'title=excluded.title,summary=excluded.summary,url=excluded.url,updatedAt=excluded.updatedAt'+different);
    try{
      const rows=await db.batch([db.prepare('SELECT '+allowed+' AS active').bind(...authParams),...items.map(i=>((i.channel==='jobs'||i.channel==='linkedin'||i.channel==='outreach') && i.id==='daily-counts'?counts:immutable).bind(day,agent,i.channel,i.id,i.title,i.summary,i.url,now,...authParams))]);
      requireValue(rows[0].results[0].active===1,'Publishing key revoked.',401);
    }catch(e){if(/not null constraint failed/i.test(String(e.message)+' '+String(e.cause)))throw new Problem(409,'This ID already has different content.');throw e;}
    return {ok:true,agent,day,accepted:items.length};
  }

}
async function jsonBody(req){
  requireValue((req.headers.get('content-type')||'').toLowerCase().includes('application/json'),'Use application/json.',415);
  const max=512*1024;requireValue(Number(req.headers.get('content-length')||0)<=max,'Batch too large.',413);
  const reader=req.body?.getReader();requireValue(reader,'Missing JSON body.');const chunks=[];let size=0;
  for(;;){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>max){await reader.cancel();throw new Problem(413,'Batch too large.');}chunks.push(value);}
  try{return JSON.parse(await new Blob(chunks).text());}catch{throw new Problem(400,'Invalid JSON.');}
}
async function mcp(req,env){
  if(req.method!=='POST')return respond({error:'Use POST.'},405,{allow:'POST'});
  const rpc=await jsonBody(req);const id=rpc?.id??null;
  const fail=(code,message)=>respond({jsonrpc:'2.0',id,error:{code,message}});
  const ok=result=>respond({jsonrpc:'2.0',id,result});
  if(!rpc||rpc.jsonrpc!=='2.0'||typeof rpc.method!=='string')return fail(-32600,'Invalid request.');
  if(rpc.method==='server/discover')return ok({resultType:'complete',supportedVersions:['2026-07-28'],capabilities:{tools:{}},ttlMs:0,cacheScope:'private',_meta:{'io.modelcontextprotocol/serverInfo':serverInfo}});
  if(rpc.method==='initialize'){const v=rpc.params?.protocolVersion;return ok({protocolVersion:['2025-11-25','2025-06-18','2025-03-26'].includes(v)?v:'2025-11-25',capabilities:{tools:{}},serverInfo});}
  if(id===null && rpc.method.startsWith('notifications/'))return new Response(null,{status:202,headers});
  if(rpc.method==='ping')return ok({});
  if(rpc.method==='tools/list')return ok({resultType:'complete',tools:[tool]});
  if(rpc.method!=='tools/call')return fail(-32601,'Method not found.');
  if(rpc.params?.name!=='publish_updates')return fail(-32602,'Unknown tool.');
  try{const agent=await publisher(req,env,true);const ack=await publish(env.DB,agent,rpc.params.arguments);return ok({resultType:'complete',content:[{type:'text',text:JSON.stringify(ack)}]});}
  catch(e){if(e instanceof Problem)return ok({resultType:'complete',isError:true,content:[{type:'text',text:e.message}]});throw e;}
}
export async function handle(req,env){
  const u=new URL(req.url);const p=u.pathname;
  try{
    if(req.method==='POST' && req.headers.has('Origin'))requireValue(req.headers.get('Origin')===u.origin,'Cross-origin browser write rejected.',403);
    if(p==='/mcp' || p==='/api/mcp')return await mcp(req,env);
    if(p==='/publish/muse-1'||p==='/publish/muse-2'){
      requireValue(req.method==='POST','Use POST.',405);
      const agent=p.endsWith('-2')?'Muse 2':'Muse 1';
      const [generation,signature,...extra]=(req.headers.get('X-Daybook-Key')||'').split('.');
      requireValue(!extra.length && /^(initial|[a-f0-9]{32})$/.test(generation) && /^[a-f0-9]{64}$/.test(signature||''),'Invalid publishing key.',401);
      const bytes=Uint8Array.from(signature.match(/../g),v=>parseInt(v,16));
      const encoder=new TextEncoder();
      const key=await crypto.subtle.importKey('raw',encoder.encode(agent==='Muse 1'?env.MUSE_SIGNING:env.MUSE2_SIGNING),{name:'HMAC',hash:'SHA-256'},false,['verify']);
      requireValue(await crypto.subtle.verify('HMAC',key,bytes,encoder.encode(agent+':'+generation)),'Invalid publishing key.',401);
      return respond(await publish(env.DB,agent,await jsonBody(req),generation));
    }
    if(p==='/api/updates'&&req.method==='POST')return respond(await publish(env.DB,await publisher(req,env),await jsonBody(req)));
    if(p==='/api/schema'&&req.method==='GET')return respond({openapi:'3.1.0',info:{title:'Daybook publisher',version:'1.0.0'},servers:[{url:u.origin}],paths:{'/api/updates':{post:{operationId:'publish_updates',description:'Publish items into the private daily briefing.',security:[{agentKey:[]}],requestBody:{required:true,content:{'application/json':{schema:batchSchema}}},responses:{200:{description:'Accepted'}}}}},components:{securitySchemes:{agentKey:{type:'apiKey',in:'header',name:'X-Daybook-Key'}}}});
    if(!owner(req,env))return respond({error:'Sign in as the dashboard owner to view the briefing.'},403);
    if(p==='/api/brief'&&req.method==='GET'){const day=u.searchParams.get('day');requireValue(validDay(day),'Invalid day.');const result=await env.DB.prepare('SELECT * FROM entries WHERE day=? AND disposition IS NULL ORDER BY updatedAt DESC,agent,channel,id').bind(day).all();return respond({day,items:result.results});}
    if(p==='/api/task' && req.method==='POST'){
      const {day,agent,id,action}=await jsonBody(req);
      requireValue(validDay(day)&&typeof agent==='string'&&typeof id==='string'&&['completed','skipped'].includes(action),'Invalid task action.');
      const r=await env.DB.prepare("UPDATE entries SET disposition=coalesce(disposition,?) WHERE day=? AND channel='tasks' AND agent=? AND id=?").bind(action,day,agent,id).run();
      requireValue(r.meta.changes,'Task not found.',404);return respond({ok:true});
    }
    if(p==='/api/export'&&req.method==='GET'){const result=await env.DB.prepare('SELECT * FROM entries WHERE agent<>? ORDER BY day,agent,channel,id').bind('Test agent').all();return respond({version:1,items:result.results},200,{'content-disposition':'attachment; filename="daybook-history.json"'});}
    if(p==='/api/connection'&&req.method==='POST'){
      const {agent,action}=await jsonBody(req);requireValue(agents.includes(agent),'Unknown agent.');
      if(agent==='Muse 1'||agent==='Muse 2'){
        requireValue(['copy','issue','revoke'].includes(action),'Unknown action.');
        if(action!=='copy'){const gen=action==='revoke'?'disabled':hex(crypto.getRandomValues(new Uint8Array(16)));await env.DB.prepare('INSERT INTO relay_settings(agent,generation) VALUES (?,?) ON CONFLICT(agent) DO UPDATE SET generation=excluded.generation').bind(agent,gen).run();return respond({ok:true});}
        const gen=(await env.DB.prepare('SELECT generation FROM relay_settings WHERE agent=?').bind(agent).first())?.generation??'initial';
        requireValue(gen!=='disabled','Key revoked. Rotate to issue a fresh key.',409);
        const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(agent==='Muse 2'?env.MUSE2_SIGNING:env.MUSE_SIGNING),{name:'HMAC',hash:'SHA-256'},false,['sign']);
        return new Response(gen+'.'+hex(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(agent+':'+gen))),{headers:{...headers,'content-type':'text/plain'}});
      }
      if(action==='revoke'){await env.DB.prepare('DELETE FROM publishers WHERE agent=?').bind(agent).run();return respond({revoked:true});}
      requireValue(action==='issue','Unknown action.');
      const key=hex(crypto.getRandomValues(new Uint8Array(32)));
      await env.DB.prepare('INSERT INTO publishers(agent,digest) VALUES (?,?) ON CONFLICT(agent) DO UPDATE SET digest=excluded.digest').bind(agent,await digest(key)).run();
      return respond({agentKey:key});
    }
    return respond({error:'Route not found.'},404);
  }catch(e){if(e instanceof Problem)return respond({error:e.message},e.status);console.error('Daybook service failed',p,e?.name);return respond({error:'Daybook could not complete this request.'},503);}
}
