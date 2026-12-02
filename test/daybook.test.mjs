import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash,randomBytes } from 'node:crypto';
import { mkdtemp,rm } from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {serve} from '../server/app.mjs';
import {openDatabase} from '../server/storage.mjs';
import {importHistory} from '../scripts/import-history.mjs';
test('guest reads only the sample edition and never opens the database',async()=>{
 const env={get DB(){throw Error('Guest opened the live database')}};
 for(const path of ['/', '/?example', '/?live=true']){
  const response=await serve(new Request('https://daybook.example'+path),env);
  assert.equal(response.status,200);
  assert.equal(response.headers.get('www-authenticate'),null);
  const html=await response.text();
  assert.match(html,/Public demo/);
  assert.match(html,/href="\/owner">Owner sign-in/);
  assert.ok(html.includes('src="/assets/daybook-demo.js"'));
  assert.doesNotMatch(html,/const live=true/);
  assert.doesNotMatch(html,/href="\/api\/export"/);
 }
 for(const [path,method] of [['/owner','GET'],['/api/brief?day=2000-01-02','GET'],['/api/export','GET'],['/api/task','POST'],['/api/connection','POST']]){
  const response=await serve(new Request('https://daybook.example'+path,{method}),env);
  assert.equal(response.status,401);
  assert.match(response.headers.get('cache-control'),/no-store/);
 }
});
test('owner access, isolated publishers, rotation, task persistence and idempotent import',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'daybook-'));
 const db=openDatabase('file:'+join(dir,'test.db'));
 t.after(async()=>{db.close();await rm(dir,{recursive:true,force:true})});
 const pass=randomBytes(32).toString('hex');
 const env={DB:db,OWNER_PASSWORD_SHA256:createHash('sha256').update(pass).digest('hex'),MUSE_SIGNING:'test-only-1',MUSE2_SIGNING:'test-only-2'};
 const owner={authorization:'Basic '+Buffer.from('owner:'+pass).toString('base64')};
 const call=(path,body,headers={})=>serve(new Request('https://daybook.example'+path,{method:body?'POST':'GET',headers:{...headers,'content-type':'application/json'},body:body&&JSON.stringify(body)}),env);
 assert.ok((await (await call('/',null,owner)).text()).includes('id="guest-dashboard"'));
 assert.match(await (await call('/owner',null,owner)).text(),/const live=true/);
 assert.equal((await call('/owner',null,{authorization:'Basic '+Buffer.from('owner:incorrect').toString('base64')})).status,401);
 const keys=[];
 for(const agent of ['Muse 1','Muse 2'])keys.push(await (await call('/api/connection',{agent,action:'copy'},owner)).text());
 const day='2000-01-02',item={id:'test',channel:'muse2',title:'Example',summary:'Test'},batch={day,items:[item]},key=i=>({'X-Daybook-Key':keys[i]});
 assert.equal((await call('/publish/muse-2',batch,key(1))).status,200);
 assert.equal((await call('/publish/muse-2',batch,key(0))).status,401);
 item.channel='tasks';assert.equal((await call('/publish/muse-2',batch,key(1))).status,403);
 assert.equal((await call('/publish/muse-1',batch,key(0))).status,200);
 assert.equal((await call('/api/task',{day,agent:'Muse 1',id:'test',action:'completed'},key(0))).status,401);
 assert.equal((await call('/api/task',{day,agent:'Muse 1',id:'test',action:'completed'},owner)).status,200);
 const brief=()=>call('/api/brief?day='+day,null,owner).then(r=>r.json());
 assert.equal((await brief()).items.length,1);
 item.channel='jobs';item.id='daily-counts';for(const title of ['Applied today: 2','Applied today: 3']){item.title=title;assert.equal((await call('/publish/muse-1',batch,key(0))).status,200);}
 assert.equal((await brief()).items.filter(i=>i.channel==='jobs').length,1);
 await call('/api/connection',{agent:'Muse 1',action:'revoke'},owner);
 assert.equal((await call('/publish/muse-1',batch,key(0))).status,401);
 const history={version:1,items:[{...item,id:'prior',day,agent:'Muse 1',channel:'tasks',updatedAt:'2000-01-02T10:00:00Z',disposition:'skipped'}]};
 assert.equal((await importHistory(db,history)).inserted,1);
 assert.equal((await importHistory(db,history)).inserted,0);
 assert.equal((await brief()).items.some(i=>i.id==='prior'),false);
});
