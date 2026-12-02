export const channels = [
 ['gmail','Gmail digest','✉','mail','feature'],['jobs','Applications','↗','funding',''],['tasks','Needs your help','✓','tasks','calendar'],
 ['muse2','Muse 2 updates','M₂','muse','long'],['interviews','Interviews and replies','↩','calendar',''],['deadlines','Deadlines','◷','calendar',''],
 ['linkedin','LinkedIn','in','linkedin',''],['news','News watch','≡','news',''],
 ['meetings','Meetings','▦','calendar',''],['threads','Threads','@','threads',''],['funding','Startup funding','↗','funding','funding']
];

export const publishingGuide = [
 ['Muse and API-capable agents','Send a dated batch to POST /api/updates using the agent’s own bearer key. Each item includes a channel, a stable ID, a headline and a summary.'],
 ['MCP-capable agents','Connect to /mcp and call publish_updates with the same batch. Each credential identifies its publisher. Cloud agents need a hosted HTTPS endpoint.'],
 ['Daily delivery','Add publishing to the end of each agent’s existing briefing task. Daybook stores reports even when the page is closed. The open live view checks for updates at the selected interval.']
 ];
