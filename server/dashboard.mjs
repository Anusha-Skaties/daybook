export default function dashboard(live = false) {
return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><title>Daybook · Job search briefing</title>
<style>
:root{--ink:#302720;--muted:#6b5b50;--line:#e4d8ce;--paper:#fffcf9;--accent:#ad411b;--accent-light:#ffeed8;--sans:"DM Sans","Avenir Next",Avenir,system-ui,sans-serif;--serif:"Instrument Serif","Iowan Old Style","Palatino Linotype",Georgia,serif}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font-family:var(--sans)}button,input,select{font:inherit;color:inherit}button{cursor:pointer}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #b76d12;outline-offset:4px}button{touch-action:manipulation}
main,.bar-inner{width:min(calc(100% - 72px),1328px);margin-inline:auto}.bar{border-bottom:1px solid var(--line)}.bar-inner,.identity,.bar-right,.section-head,.row,.foot,.dialog-head,.serving{display:flex;align-items:center}.bar-inner{min-height:65px;justify-content:space-between;gap:15px}.identity{gap:12px}.logo{width:33px;height:33px;background:var(--accent);border-radius:7px;display:grid;place-items:center}.book{height:16px;width:18px;border:1.5px solid #fff6ed;border-radius:1px 4px 4px 1px;transform:rotate(-7deg);box-shadow:-3px 2px 0 -1px var(--accent),-4px 2px 0 -1px #fff6ed;position:relative}.book:after{content:"";position:absolute;border-left:1px solid #fff6ed;top:0;bottom:0;left:4px}
.brand{font:700 26px var(--serif);letter-spacing:-1.6px}.section-name{margin-left:8px;padding-left:20px;border-left:1px solid var(--line);font-size:13px;color:var(--muted)}.bar-right{gap:12px;font-size:12px}.badge{display:inline-flex;align-items:center;gap:7px;padding:6px 11px;border:1px solid #f1ccb0;border-radius:18px;background:#fff0df;color:#884016;font-weight:650}.dot{width:7px;height:7px;border-radius:50%;background:#c75619}.hero{display:flex;align-items:end;justify-content:space-between;gap:20px;margin:clamp(24px,4vh,42px) 0 24px}.eyebrow,.kicker,.meta,.tag,.label,.num-label{font-size:10px;line-height:1.3;letter-spacing:.12em;text-transform:uppercase;font-weight:700}.eyebrow{color:var(--muted);display:flex;align-items:center;gap:10px}.eyebrow:before{content:"";width:28px;height:2px;background:#e56d29}
h1{font:normal clamp(48px,5.2vw,80px)/.99 var(--serif);letter-spacing:-.065em;margin:11px 0 0}h1 em{font-weight:400;color:#b3471b}.stats{display:flex;gap:24px;align-items:center;margin-bottom:4px}.stat{border-left:1px solid var(--line);padding-left:18px}.stat b{display:block;font:normal 30px/1 var(--serif);letter-spacing:-.05em}.num-label{color:var(--muted);font-size:9px}.section-head{justify-content:space-between;border-top:1px solid #d8c5b5;padding:13px 0 12px;gap:10px}.section-head h2{font-size:14px;margin:0}.serving{gap:9px;flex-wrap:wrap}.serving select,.plain,.serving input{font-size:12px;background:transparent;border:1px solid var(--line);border-radius:5px;padding:5px 9px;height:30px}.sync-note{font-size:12px;color:var(--muted)}[hidden]{display:none!important}
.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.card{display:flex;flex-direction:column;position:relative;isolation:isolate;text-align:left;border:1px solid var(--line);border-radius:13px;background:#ffffff;min-height:clamp(177px,24vh,232px);padding:clamp(16px,1.55vw,23px);color:var(--ink);overflow:hidden;transition:transform .16s,border-color .16s,box-shadow .16s}.card:hover{transform:translateY(-2px);border-color:#ce936c;box-shadow:0 5px 14px #5b2a1515}.card.feature{grid-column:span 2;background:var(--accent);border-color:var(--accent);color:#fffaf4}.card.calendar{background:#fff1e5}.card.funding{background:#f0e5d6}.card-row{display:flex;align-items:center;justify-content:space-between;gap:8px}.mark{height:31px;min-width:31px;display:inline-grid;place-items:center;border-radius:7px;background:var(--tint,#f7e6d7);color:var(--mt,#784222);font:700 18px/1 var(--sans);letter-spacing:-.07em}.feature .mark{color:var(--accent-light);background:#913314}.mark[data-icon="calendar"]{font-size:12px;letter-spacing:0}.mark[data-icon="linkedin"]{color:#345875;background:#e5ebee}.mark[data-icon="threads"]{color:#332e2d;background:#edeae7}.mark[data-icon="funding"]{color:#725333;background:#e1cfb9}.mark[data-icon="news"]{background:#e9e4ef;color:#655174}.counter{font-size:11px;font-weight:600;color:var(--muted);border:1px solid #dfd2c9;border-radius:20px;padding:3px 8px;background:#ffffff40}.feature .counter{color:#fff2e7;background:#963916;border-color:#d87d54}.card h3{font:normal clamp(25px,2.18vw,36px)/1.08 var(--serif);letter-spacing:-.054em;margin:14px 0 6px;z-index:2}.card.feature h3{font-size:clamp(31px,2.8vw,46px)}.preview{font-size:12px;line-height:1.45;color:#66554b;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;max-width:95%;margin:0 0 12px}.feature .preview{color:#ffeadc;max-width:65%}.card.feature .card-row,.card.feature .foot{z-index:2}.foot{margin-top:auto;justify-content:space-between;gap:5px}.meta{color:#6f6054;font-size:9px;letter-spacing:.09em}.feature .meta{color:#ffe6d1}
.letter-art{z-index:-1;position:absolute;width:115px;height:75px;right:15%;bottom:23%;border:1px solid #ffccab88;background:repeating-linear-gradient(135deg,#ffbf9740 0 2px,transparent 2px 6px);border-radius:4px;transform:rotate(-12deg);box-shadow:6px 6px 0 -1px #bd532b,6px 6px 0 0 #ffbf9570}.letter-art:before,.letter-art:after{content:"";position:absolute;top:0;width:52%;height:1px;background:#f9b68b;transform-origin:top left;transform:rotate(34deg)}.letter-art:after{right:0;transform-origin:top right;transform:rotate(-34deg)}.card.feature h3,.card.feature .preview{position:relative}
.bottom{display:flex;gap:14px;justify-content:space-between;align-items:center;color:var(--muted);font-size:11px;margin:14px 0}.bottom .plain{height:auto;font-size:11px;border:0;border-bottom:1px solid #c9ad99;border-radius:0;padding:2px 0}.dialog{width:min(600px,calc(100vw - 30px));max-height:min(80vh,760px);padding:0;border:1px solid #d8c6b8;border-radius:17px;background:#ffffff;color:var(--ink);box-shadow:0 30px 90px #45231140}.dialog::backdrop{background:#32211999}.dialog-head{position:sticky;top:0;padding:22px 24px 16px;background:#fff6ed;border-bottom:1px solid var(--line);justify-content:space-between;gap:15px}.dialog h2{font:normal 36px/1.1 var(--serif);letter-spacing:-.055em;margin:5px 0}.kicker{color:var(--muted)}.close{border:1px solid var(--line);background:transparent;border-radius:50%;width:33px;height:33px;font-size:23px;line-height:1}.entries{margin:0;padding:0 24px;list-style:none}.entries li{padding:18px 0;border-bottom:1px solid var(--line)}.entries li:last-child{border:0}.entries h3{font-size:16px;margin:6px 0}.entries p,.help p{font-size:14px;line-height:1.55;margin:4px 0;color:#63574f;white-space:pre-wrap;overflow-wrap:anywhere}.entries .tag{font-size:9px;color:#865332}.entries a{display:inline-block;margin-top:6px;color:var(--accent);font-size:13px}.help{padding:18px 24px 24px}.help h3{font-size:15px}.help code{font-size:12px}.help a{color:var(--accent)}.error{color:#943b2d}.empty{padding:18px 24px;font-size:14px;color:var(--muted)}
@media(min-width:1150px) and (max-height:780px){.hero{margin:19px 0}.bar-inner{min-height:54px}.card{min-height:170px}.card h3{margin-top:10px}.card .preview{margin-bottom:7px}}
@media(max-width:1000px){.letter-art{right:12%;width:75px;height:49px}.grid{gap:9px}.card{padding:14px}.preview{font-size:11px}main,.bar-inner{width:calc(100% - 38px)}}
@media(max-width:760px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.feature{grid-column:span 2}.hero{align-items:start}.stats{gap:8px}.stat{padding-left:10px}.stat b{font-size:24px}.card{min-height:160px}.letter-art{right:18%;width:96px;height:60px}.section-name{display:none}.section-head{flex-wrap:wrap}.serving{gap:5px}.sync-note{display:none}.card h3,.card.feature h3{font-size:27px}.card:first-child h3{font-size:34px}}@media(max-width:470px){main,.bar-inner{width:calc(100% - 26px)}.hero{margin:23px 0 17px}.stats{display:none}.brand{font-size:24px}.hero h1{font-size:49px}.card{padding:13px;min-height:173px}.card h3{font-size:24px}.preview{font-size:12px}.letter-art{right:10%;opacity:.7}.feature .preview{max-width:65%}.meta{font-size:8px}.bottom{align-items:start}.serving input{max-width:130px}.counter{font-size:10px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
.extra-links,.control-row{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.extra-links a{color:inherit;text-decoration:none;border-bottom:1px solid #c9ad99;padding:2px 0}.connect-box{border:1px solid var(--line);border-radius:9px;padding:7px 12px;margin:12px 0}.secret-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0;font-size:13px}.control-row{margin:4px 0 12px}.control-row .plain{background:#fff3e9}.dialog .plain{flex-shrink:0}.control-row select{min-width:115px}.help .control-row~p{margin:10px 0}.dialog .help p{font-size:13px}.bottom .extra-links{justify-content:flex-end}
.task-action,.reply{margin:9px 8px 0 0}.entries a.reply{background:var(--accent);color:white;padding:5px 12px;border-radius:5px;text-decoration:none}.mini{font-size:12px;padding-left:17px;margin:0 0 12px}.mini li{margin-bottom:5px}@media(min-width:761px){.card.long{grid-row:span 2}.card.long .preview{-webkit-line-clamp:4}.card:not(.long){min-height:clamp(138px,19vh,190px)}}
.card[data-channel="muse2"]{background:#f5effa;--tint:#e7daf1;--mt:#704a85}
.card[data-channel="linkedin"]{background:#f0f6fb}
.card[data-channel="deadlines"]{background:#fff6dd;--tint:#f7e5b6;--mt:#765118}
.card[data-channel="interviews"]{--tint:#f6e2e7;--mt:#884459}
.owner-link{color:var(--accent);font-weight:650;text-underline-offset:3px;white-space:nowrap}
</style></head><body>
<header class="bar"><div class="bar-inner"><div class="identity"><span class="logo" aria-hidden="true"><span class="book"></span></span><span class="brand">Daybook</span><span class="section-name">Job search workspace</span></div><div class="bar-right"><span class="badge" id="mode"><span class="dot"></span><span id="modeText">${live ? 'Private workspace' : 'Public demo'}</span></span>${live ? '' : '<a class="owner-link" href="/owner">Owner sign-in</a>'}</div></div></header>
<main><div class="hero"><div><div class="eyebrow" id="dateline"></div><h1>Your daily <em>brief.</em></h1></div><div class="stats"><div class="stat"><b id="total">0</b><span class="num-label">Updates</span></div><div class="stat"><b id="agentCount">0</b><span class="num-label">Agents</span></div></div></div>
<section aria-label="Briefing channels"><div class="section-head"><h2>Briefing channels</h2><div class="serving"><span class="sync-note" id="sync" aria-live="polite"></span><input type="date" aria-label="Briefing date" id="date" hidden><select aria-label="Refresh frequency" id="cadence" hidden><option value="30">Every 30 seconds</option><option value="300">Every 5 minutes</option><option value="0">Manual refresh</option></select><button class="plain" id="refresh" hidden>Refresh</button></div></div><div class="grid" id="grid"></div></section>
<div class="bottom"><span id="editionNote"></span><span class="extra-links">${live ? '<a href="/">Public demo</a><a id="export" href="/api/export" hidden>Export history</a>' : ''}<button class="plain" id="help">${live ? 'Connect agents ↗' : 'How agents publish ↗'}</button></span></div></main>
<dialog class="dialog" id="modal" aria-labelledby="dialogTitle"><div class="dialog-head"><div><div class="kicker" id="detailMeta"></div><h2 id="dialogTitle"></h2></div><button class="close" id="close" aria-label="Close details">×</button></div><div id="detailBody"></div></dialog>
<script>
'use strict';
const channels=[
 ['gmail','Gmail digest','✉','mail','feature'],['jobs','Applications','↗','funding',''],['tasks','Needs your help','✓','tasks','calendar'],
 ['muse2','Muse 2 updates','M₂','muse','long'],['interviews','Interviews and replies','↩','calendar',''],['deadlines','Deadlines','◷','calendar',''],
 ['linkedin','LinkedIn','in','linkedin',''],['news','News watch','≡','news',''],
 ['meetings','Meetings','▦','calendar',''],['threads','Threads','@','threads',''],['funding','Startup funding','↗','funding','funding']
];
const samples=[
 ['jobs','Muse 1','Three applications submitted','Two applied AI roles and one developer tools role were added to the sample tracker.'],
 ['tasks','Muse 1','Choose a portfolio project for the interview','The fictional hiring team asked for a project you can explain in five minutes. Choose one and mark this task complete to try the workflow.'],
 ['tasks','Muse 1','Review the draft follow-up','The draft thanks the interviewer and includes a short project recap. Check the wording before the next briefing.'],
 ['muse2','Muse 2','Two engineering teams are hiring','The sample research brief highlights a developer tools team and a logistics startup opening their first applied AI roles.'],
 ['muse2','Muse 2','An interview guide is ready','The sample guide covers retrieval evaluation, rollout decisions, and what to monitor after launch.'],
 ['interviews','Muse 1','Technical screen confirmed for Thursday','The fictional recruiter reserved 45 minutes for a system design discussion. Prepare a short introduction and one example deployment.'],
 ['deadlines','Muse 1','Friday · Send the project walkthrough','The fictional team requested a short recording and a written explanation of one engineering trade-off.'],
 ['gmail','Muse 1','Recruiter requested interview availability','Reply with two time windows for the engineering screen.'],
 ['gmail','Muse 1','Take-home instructions arrived','The hiring team shared the assignment and asked for an estimated submission date.'],
 ['gmail','Muse 1','A referral introduction is ready','Review the introduction and send a short note about the deployment work you want to do.'],
 ['meetings','Muse 1','10:30 AM · Recruiter screen','Bring your role criteria and two questions about the team.'],
 ['meetings','Muse 1','2:00 PM · Founder introduction','Prepare a short walkthrough of a customer deployment.'],
 ['outreach','Muse 2','Two connections replied','One asked for a portfolio link. The other offered a short call.'],
 ['outreach','Muse 2','A referral follow-up is due','Send a note to the engineer who offered to share your profile.'],
 ['linkedin','Muse 2','A hiring manager shared an opening','The team is looking for someone who has shipped AI features with customers.'],
 ['linkedin','Muse 2','An engineer described a deployment interview','Save the technical questions for your next preparation session.'],
 ['threads','Grok Bot','A founder posted a hiring thread','The conversation covers what an early AI hire owns in the first month.'],
 ['funding','Codex','Seed round at an applied AI startup','Check the team’s careers page for customer-facing engineering roles.'],
 ['funding','Codex','A developer tooling startup announced a Series A','Look for the founder’s note about how the engineering team will grow.'],
 ['news','Claude','A new model evaluation guide','A concrete example to reference when discussing production reliability.'],
 ['news','Grok Bot','A local AI meetup opened registration','The agenda includes a session on deploying agents for customers.']
];
const $=id=>document.getElementById(id);
function node(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
const zone='America/Chicago';
const dayKey=()=>new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).filter(p=>p.type!=='literal').reduce((o,p)=>(o[p.type]=p.value,o),{});
function today(){const p=dayKey();return [p.year,p.month,p.day].join('-');}
const time=stamp=>new Intl.DateTimeFormat('en-US',{timeZone:zone,hour:'numeric',minute:'2-digit'}).format(new Date(stamp));
const fmtDay=d=>new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
const live=${live ? 'true' : 'false'};
const requestedDay=new URLSearchParams(location.search).get('day');
let date=requestedDay && /^\\d{4}-\\d{2}-\\d{2}$/.test(requestedDay) && !Number.isNaN(Date.parse(requestedDay))?requestedDay:today(),followToday=date===today(),items=[],active='',timer,serial=0,lastCheck='',loadState=live?'loading':'example',cardNodes=new Map();
if(!live){items=samples.map(([channel,agent,title,summary],i)=>({channel,agent,title,summary,updatedAt:new Date(date+'T13:'+String(40-i).padStart(2,'0')+':00Z').toISOString()}));}
const legacyIds=['meetings','threads','funding'];
const onCard=(item,id)=>item.channel===id || (id==='linkedin' && item.channel==='outreach');
function render(){
 $('dateline').textContent=fmtDay(date);$('total').textContent=items.length;$('agentCount').textContent=new Set(items.map(i=>i.agent)).size;
 $('editionNote').textContent=live?'Times in Chicago · Each card opens its full list.':'Fictional updates · Open any card to explore the demo.';
 for(const [id,title,icon,kind,theme] of channels){
  const entries=items.filter(i=>onCard(i,id));let card=cardNodes.get(id);
  if(!card){card=node('button','card '+theme);card.type='button';card.dataset.channel=id;card.setAttribute('aria-haspopup','dialog');card.onclick=()=>show(id);$('grid').append(card);cardNodes.set(id,card);}
  card.hidden=legacyIds.includes(id)&&!entries.length;
  card.setAttribute('aria-label',title+', '+entries.length+' updates');const row=node('div','card-row');const mark=node('span','mark',icon);mark.dataset.icon=kind;mark.setAttribute('aria-hidden','true');row.append(mark,node('span','counter',entries.length+' '+(entries.length===1?'item':'items')));
  const foot=node('div','foot');foot.append(node('span','meta',[...new Set(entries.map(x=>x.agent))].join(' + ')||'Awaiting report'));
  let blurb=(entries.find(i=>i.id==='daily-counts')||entries[0])?.title||(loadState==='loading'?'Loading briefing…':loadState==='error'?'Updates unavailable':'No updates for this date.');
  card.replaceChildren(row,node('h3','',title),node('p','preview',blurb),foot);if(id==='muse2'&&entries.length>1){const lines=node('ul','mini');for(const item of entries.slice(1,4))lines.append(node('li','',item.title));card.insertBefore(lines,foot);}if(id==='gmail')card.append(node('span','letter-art'));
 }
 if(active && $('modal').open && active!=='help')fillDetail(active);
}
function fillDetail(id){
 const entries=items.filter(x=>onCard(x,id));$('detailMeta').textContent=(live?'Briefing':'Public demo · Fictional updates')+' / '+date;$('dialogTitle').textContent=channels.find(c=>c[0]===id)[1];
 if(!entries.length){$('detailBody').replaceChildren(node('p','empty',loadState==='error'?'Could not load this briefing. Use Refresh to retry.':'No updates for this date.'));return;}
 const list=node('ul','entries');for(const item of entries){const li=node('li');li.append(node('div','tag',item.agent+' · '+time(item.updatedAt)+' Chicago'),node('h3','',item.title),node('p','',item.summary));if(id==='tasks'){for(const [label,action] of [['Completed','completed'],['Skip','skipped']]){
 const btn=node('button','plain task-action',label);btn.onclick=async()=>{const day=date;const before=items;serial++;items=items.filter(i=>i!==item);render();
 try{if(live){const r=await fetch('/api/task',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({day,agent:item.agent,id:item.id,action})});if(!r.ok)throw Error();if(day===date)await refresh();}}
 catch{if(day===date){items=before;render();$('sync').textContent='Task action failed. Please retry.';await refresh();}}};li.append(btn);}}
 if(item.url){try{const u=new URL(item.url);if(['https:','http:'].includes(u.protocol)){const a=node('a',id==='interviews'?'reply':'',id==='interviews'&&!item.id?.startsWith('booking-')?'Reply':'Open source ↗');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';li.append(a);}}catch{}}list.append(li);}const body=$('detailBody');const pos=$('modal').scrollTop;body.replaceChildren(list);$('modal').scrollTop=pos;
}
function guide(){
 const panel=$('detailBody').querySelector('.help');
 if(!live)return;
 panel.replaceChildren();
 const label=node('label','label','Choose an agent');label.htmlFor='agentChoice';
 const selection=node('select','plain');selection.id='agentChoice';
 for(const value of ['Muse 1','Muse 2','Grok Bot','Codex','Claude','ChatGPT'])selection.add(new Option(value,value));
 const box=node('div','control-row');box.append(label,selection);
 const copyLine=(title,value)=>{
   const r=node('div','secret-row');const l=node('span','',title);const b=node('button','plain','Copy');
   b.onclick=async()=>{try{await navigator.clipboard.writeText(value);b.textContent='Copied';}catch{const fld=node('input','plain');fld.value=value;fld.readOnly=true;fld.setAttribute('aria-label',title);r.replaceChildren(l,fld);fld.select();}};r.append(l,b);return r;
 };
 const dest=node('div','connect-box');dest.append(copyLine('HTTPS publishing URL',location.origin+'/api/updates'),copyLine('MCP URL for external agents',location.origin+'/api/mcp'));
 const instruction=node('p','','In Muse, ask for a custom connector that sends JSON by POST. In Grok Bot, add a custom MCP connector. Add the X-Daybook-Key header from this panel in the connector’s secure setup. The MCP tool is named publish_updates.');
 const message=node('p','', 'Create credentials once per agent. Generating another key replaces that agent’s previous key.');
 const issue=node('button','plain','Create publishing key');const revoke=node('button','plain','Revoke key');
 const actions=node('div','control-row');actions.append(issue,revoke);
 const result=node('div','connect-box');result.hidden=true;
 let revision=0;selection.onchange=()=>{revision++;result.replaceChildren();result.hidden=true;};
 async function manage(action){
   const agent=selection.value;const rev=++revision;
   if(action==='revoke'&&!confirm('Revoke the publishing key for '+agent+'?'))return;
   issue.disabled=revoke.disabled=true;
   try{
     const r=await fetch('/api/connection',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({agent,action}),cache:'no-store'});const data=await r.json();
     if(!r.ok)throw Error(data.error||'Could not update credentials.');if(rev!==revision)return;result.hidden=false;
     if(action==='revoke'){result.replaceChildren(node('p','','Key revoked for '+agent+'.'));return;}
     result.replaceChildren(node('p','','Copy the key into '+agent+'’s secure header fields. Closing this panel clears them.'),copyLine('X-Daybook-Key',data.agentKey));
   }catch(e){if(rev===revision){result.hidden=false;result.replaceChildren(node('p','error',e.message));}}finally{issue.disabled=revoke.disabled=false;}
 }
 issue.onclick=()=>manage('issue');revoke.onclick=()=>manage('revoke');
 const sample={day:today(),items:[{id:'connector-check',channel:'news',title:'Connector test received',summary:'This agent successfully published to Daybook.'}]};
 const prompt='Create a custom connector named Daybook. It sends JSON by POST to '+location.origin+'/api/updates. Set the Content-Type to application/json. Ask me for X-Daybook-Key as secure header values. Test once with this exact body: '+JSON.stringify(sample)+'. After the test, show me the HTTP status and response. Wait for me to choose the daily schedule.';
 const mcpPrompt='Add a custom MCP connector for '+location.origin+'/api/mcp. Collect X-Daybook-Key as secure headers. Call publish_updates with '+JSON.stringify(sample)+'. Show me the receipt before scheduling.';
 const pr=node('div','connect-box');pr.append(copyLine('Muse setup prompt',prompt),copyLine('Grok Bot setup prompt',mcpPrompt));
 const museUrl=agent=>location.origin+'/publish/'+(agent==='Muse 2'?'muse-2':'muse-1');
 const musePanel=node('div','help');const museStatus=node('p','');museStatus.setAttribute('role','status');
 const requestKey=action=>fetch('/api/connection',{method:'POST',cache:'no-store',headers:{'content-type':'application/json'},body:JSON.stringify({agent:selection.value,action})}).then(async r=>{if(!r.ok)throw Error((await r.json()).error);return r;});
 const buttons=node('div','control-row');
 for(const [title,action] of [['Copy publishing key','copy'],['Rotate key','issue'],['Revoke key','revoke']]){
   const btn=node('button','plain',title);buttons.append(btn);btn.onclick=async()=>{
     try{if(action==='copy'){const blob=requestKey(action).then(r=>r.blob()).then(b=>new Blob([b],{type:'text/plain'}));await navigator.clipboard.write([new ClipboardItem({'text/plain':blob})]);museStatus.textContent='Copied. Paste into the secure Muse credential field.';}
     else if(confirm(title+' for '+selection.value+'?')){await requestKey(action);museStatus.textContent=action==='issue'?'New key ready to copy.':'Key revoked.';}}
     catch(e){museStatus.textContent=e.message;}
   };
 }
 function setupMuse(){const agent=selection.value;const url=museUrl(agent);
 const testPayload={day:today(),items:[{channel:agent==='Muse 2'?'muse2':'news',id:'connector-check-v2',title:agent+' connected',summary:'Single-key publishing test.'}]};
 const spec=agent==='Muse 2'?'Publish every update to channel muse2 only.':'Publish Applications totals as jobs/daily-counts on every tracker change, plus separate filing and rejection events. Use tasks for blockers, interviews for booked calls and inbound messages, deadlines for dated actions. For a reply or message include its direct conversation URL in url. Use booking- IDs for appointments. For LinkedIn totals publish linkedin/daily-counts with sent today/total, pending, accepted today, follow-ups, replies and any dated limits; send named events separately. Keep each retry ID stable.';
 museStatus.textContent='';musePanel.replaceChildren(node('p','','Use one X-Daybook-Key header with application/json.'),copyLine(agent+' HTTPS URL',url),copyLine('Muse setup prompt','Configure a connector for '+url+' with api_key in custom_header:X-Daybook-Key. Ask for secure entry. POST {day,items} with channel,id,title,summary and optional url. '+spec),buttons,museStatus);}

 panel.append(box,instruction,dest,message,actions,result,pr,node('p','','After a test appears in News watch, add publishing to the end of that agent’s existing daily task. Use a stable item ID for retries.'));
 const legacy=Array.from(panel.children).slice(1);panel.append(musePanel);
 const previous=selection.onchange;selection.onchange=()=>{previous();const muse=selection.value.startsWith('Muse ');if(muse)setupMuse();for(const el of legacy)el.hidden=muse||el===result;musePanel.hidden=!muse;};selection.onchange();
}

function show(id){active=id;if(id==='help'){$('detailMeta').textContent='Agent connections';$('dialogTitle').textContent='Publish to Daybook';const help=node('div','help');for(const [h,p] of [
 ['Muse and API-capable agents','Send a dated batch to POST /api/updates using the agent’s own bearer key. Each item includes a channel, a stable ID, a headline and a summary.'],
 ['MCP-capable agents','Connect to /mcp and call publish_updates with the same batch. Each credential identifies its publisher. Cloud agents need a hosted HTTPS endpoint.'],
 ['Daily delivery','Add publishing to the end of each agent’s existing briefing task. Daybook stores reports even when the page is closed. The open live view checks for updates at the selected interval.']
 ])help.append(node('h3','',h),node('p','',p));$('detailBody').replaceChildren(help);guide();}else fillDetail(id);
 $('modal').showModal();$('modal').scrollTop=0;$('close').focus();}
$('close').onclick=()=>$('modal').close();$('modal').onclose=()=>{active='';$('detailBody').replaceChildren();};$('modal').addEventListener('click',e=>{if(e.target!==$('modal'))return;const b=$('modal').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)$('modal').close();});$('help').onclick=()=>show('help');
async function refresh(){
 if(!live)return;if(followToday&&date!==today()){date=today();items=[];lastCheck='';$('date').value=date;loadState='loading';render();}
 const call=++serial,requested=date;$('sync').textContent='Checking…';try{const res=await fetch('/api/brief?day='+requested,{cache:'no-store',signal:AbortSignal.timeout(12000)});if(!res.ok)throw Error();const payload=await res.json();if(!Array.isArray(payload.items))throw Error();if(call!==serial||requested!==date)return;items=payload.items;lastCheck=time(new Date());loadState='ready';$('sync').className='sync-note';$('sync').textContent='Checked '+lastCheck;}catch{if(call!==serial||requested!==date)return;loadState='error';$('sync').className='sync-note error';$('sync').textContent=lastCheck?'Offline · last checked '+lastCheck:'Could not load updates';}render();
}
function poll(){clearInterval(timer);const s=Number($('cadence').value);if(s)timer=setInterval(()=>{if(!document.hidden)refresh();},s*1000);}
if(live)$('export').hidden=false;
if(live){for(const id of ['date','refresh','cadence'])$(id).hidden=false;$('date').value=date;$('date').onchange=()=>{if(!$('date').value){$('date').value=date;return;}date=$('date').value;followToday=date===today();items=[];lastCheck='';loadState='loading';render();refresh();};$('refresh').onclick=refresh;try{const pref=localStorage.getItem('daybook-refresh');if(['30','300','0'].includes(pref))$('cadence').value=pref;}catch{}$('cadence').onchange=()=>{try{localStorage.setItem('daybook-refresh',$('cadence').value);}catch{}poll();};document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});poll();refresh();}
render();
</script></body></html>
`;
}
