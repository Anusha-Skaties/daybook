import { createHash,timingSafeEqual } from 'node:crypto';
import { handle } from './daybook.mjs';
import dashboard from './dashboard.mjs';

export function isOwner(request,expectedHash) {
  if(!/^[a-f0-9]{64}$/i.test(expectedHash||''))return false;
  const value=request.headers.get('authorization')||'';
  if(!value.startsWith('Basic '))return false;
  const supplied=Buffer.from(value.slice(6),'base64').toString('utf8');
  if(!supplied.startsWith('owner:'))return false;
  return timingSafeEqual(createHash('sha256').update(supplied.slice(6)).digest(),Buffer.from(expectedHash,'hex'));
}
function dashboardResponse(request,live) {
  return new Response(request.method === 'HEAD' ? null : dashboard(live), {
    headers: {'content-type':'text/html; charset=utf-8','cache-control':'private, no-store','x-frame-options':'DENY','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}
  });
}
export async function serve(request,env) {
  const path=new URL(request.url).pathname;
  const reading=request.method==='GET'||request.method==='HEAD';
  if(path==='/'&&reading)return dashboardResponse(request,false);
  const publisher=['/publish/muse-1','/publish/muse-2','/api/updates','/api/mcp','/mcp','/api/schema'].includes(path);
  const signedIn=isOwner(request,env.OWNER_PASSWORD_SHA256);
  if(!publisher&&!signedIn)return new Response('Sign in to Daybook as owner.',{status:401,headers:{'www-authenticate':'Basic realm="Daybook private workspace", charset="UTF-8"','cache-control':'no-store'}});
  if(!env.DB||!env.OWNER_PASSWORD_SHA256||!env.MUSE_SIGNING||!env.MUSE2_SIGNING)
    return Response.json({error:'Daybook requires its private database and owner settings.'},{status:503,headers:{'cache-control':'no-store'}});
  if(path==='/owner'&&reading)return dashboardResponse(request,true);
  const response=await handle(request,{...env,owner:signedIn});
  const headers=new Headers(response.headers);headers.set('cache-control','private, no-store');headers.set('x-frame-options','DENY');
  return new Response(response.body,{status:response.status,headers});
}
