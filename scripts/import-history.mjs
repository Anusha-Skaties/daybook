import { readFile } from 'node:fs/promises';
import { openDatabase } from '../server/storage.mjs';
export async function importHistory(db,data) {
  if(data?.version!==1 || !Array.isArray(data.items))throw Error('Invalid Daybook export');
  const sql='INSERT INTO entries(day,agent,channel,id,title,summary,url,updatedAt,disposition) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(day,agent,channel,id) DO NOTHING';
  const merge="UPDATE entries SET title=CASE WHEN updatedAt<? THEN ? ELSE title END, summary=CASE WHEN updatedAt<? THEN ? ELSE summary END, url=CASE WHEN updatedAt<? THEN ? ELSE url END, updatedAt=max(updatedAt,?), disposition=coalesce(disposition,?) WHERE day=? AND agent=? AND channel=? AND id=? AND (updatedAt<? OR (disposition IS NULL AND ? IS NOT NULL))";
  const rows=data.items.map(i=>{
    for(const field of ['day','agent','channel','id','title','summary','updatedAt'])if(typeof i[field]!=='string'||!i[field])throw Error('Incomplete history entry');
    if(i.disposition!=null&&!['completed','skipped'].includes(i.disposition))throw Error('Unknown task status');
    return [
      db.prepare(sql).bind(i.day,i.agent,i.channel,i.id,i.title,i.summary,i.url||'',i.updatedAt,i.disposition??null),
      db.prepare(merge).bind(i.updatedAt,i.title,i.updatedAt,i.summary,i.updatedAt,i.url||'',i.updatedAt,i.disposition??null,i.day,i.agent,i.channel,i.id,i.updatedAt,i.disposition??null)
    ];
  });
  let inserted=0;
  for(let i=0;i<rows.length;i+=100){const r=await db.batch(rows.slice(i,i+100).flat());inserted+=r.reduce((n,v,index)=>n+(index%2===0?v.meta.changes:0),0);}
  return {rows:rows.length,inserted};
}
if(process.argv[1] && import.meta.url===(await import('node:url')).pathToFileURL(process.argv[1]).href){
 if(!process.env.TURSO_DATABASE_URL||!process.env.TURSO_AUTH_TOKEN)throw Error('Database credentials required');
 const db=openDatabase(process.env.TURSO_DATABASE_URL,process.env.TURSO_AUTH_TOKEN);
 try{console.log(await importHistory(db,JSON.parse(await readFile(process.argv[2]||'/dev/stdin','utf8'))));}finally{db.close();}
}
