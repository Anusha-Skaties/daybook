import { createHash } from 'node:crypto';
import { serve } from '../server/app.mjs';
import { openDatabase } from '../server/storage.mjs';

let database;
export default async function handler(req,res) {
  try {
    const incoming=new URL(req.url,'https://'+req.headers.host);
    const route=incoming.searchParams.get('route')||incoming.pathname;
    incoming.searchParams.delete('route');
    incoming.pathname=route;
    const method=req.method.toUpperCase();
    let body;
    if(method!=='GET'&&method!=='HEAD'){
      if(req.body!==undefined){
        body=Buffer.isBuffer(req.body)?req.body:Buffer.from(typeof req.body==='string'?req.body:JSON.stringify(req.body));
        if(body.length>524288){res.statusCode=413;res.end('Batch too large');return;}
      }else{
      const chunks=[];let bytes=0;
      for await(const part of req){const chunk=Buffer.from(part);bytes+=chunk.length;if(bytes>524288){res.statusCode=413;res.end('Batch too large');return;}chunks.push(chunk);}
      body=Buffer.concat(chunks);
      }
    }
    const request=new Request(incoming,{method,headers:req.headers,body});
    const response=await serve(request,{
      get DB(){
        if(process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN)database??=openDatabase(process.env.TURSO_DATABASE_URL,process.env.TURSO_AUTH_TOKEN);
        return database;
      },
      OWNER_PASSWORD_SHA256:process.env.OWNER_PASSWORD_SHA256||(process.env.DAYBOOK_OWNER_PASSWORD && createHash("sha256").update(process.env.DAYBOOK_OWNER_PASSWORD).digest("hex")),
      MUSE_SIGNING:process.env.MUSE_SIGNING,MUSE2_SIGNING:process.env.MUSE2_SIGNING
    });
    res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
  } catch {res.writeHead(503,{'Cache-Control':'no-store'});res.end('Daybook is temporarily unavailable.');}
}
