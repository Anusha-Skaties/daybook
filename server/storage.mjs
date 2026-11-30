import { createClient } from '@libsql/client';

export function openDatabase(url, authToken) {
  const client = createClient({url,authToken});
  let initialized;
  async function ready() {
    initialized ??= client.batch([
      "CREATE TABLE IF NOT EXISTS entries(day TEXT NOT NULL,agent TEXT NOT NULL,channel TEXT NOT NULL,id TEXT NOT NULL,title TEXT NOT NULL,summary TEXT NOT NULL,url TEXT NOT NULL DEFAULT '',updatedAt TEXT NOT NULL,disposition TEXT,PRIMARY KEY(day,agent,channel,id))",
      "CREATE TABLE IF NOT EXISTS publishers(agent TEXT PRIMARY KEY NOT NULL,digest TEXT UNIQUE NOT NULL)",
      "CREATE TABLE IF NOT EXISTS relay_settings(agent TEXT PRIMARY KEY NOT NULL,generation TEXT NOT NULL)"
    ],'write').catch(e=>{initialized=undefined;throw e});
    await initialized;
  }
  const convert=r=>({results:r.rows,meta:{changes:r.rowsAffected}});
  function prepare(sql,args=[]) {
    const query={sql,args};
    async function execute(){await ready();return convert(await client.execute(query));}
    return {query,bind:(...values)=>prepare(sql,values),all:execute,run:execute,first:async()=>(await execute()).results[0]??null};
  }
  return {prepare,async batch(statements){await ready();return (await client.batch(statements.map(s=>s.query),'write')).map(convert);},close:()=>client.close()};
}
