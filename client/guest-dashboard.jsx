import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { channels, publishingGuide } from '../shared/briefing.mjs';
import { sampleUpdates } from './sample-updates.mjs';

const chicago = 'America/Chicago';
const timeFormat = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric', minute: '2-digit', timeZone: chicago
});
const dateFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'full', timeZone: 'UTC'
});

function briefingDay() {
  const day = new URLSearchParams(window.location.search).get('day');
  if (day && /^\d{4}-\d{2}-\d{2}$/.test(day)) {
    const stamp = Date.parse(day);
    if (Number.isFinite(stamp) && new Date(stamp).toISOString().startsWith(day + 'T')) return day;
  }
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric', month: '2-digit', day: '2-digit', timeZone: chicago
  }).format(new Date());
}

function ChannelCard({ channel, entries, onOpen }) {
  const [id, title, icon, kind, theme] = channel;
  const count = entries.length;
  const agents = [...new Set(entries.map(entry => entry.agent))].join(' + ');
  return (
    <button type="button" className={'card ' + theme} data-channel={id}
      aria-haspopup="dialog" aria-label={title + ', ' + count + (count === 1 ? ' update' : ' updates')}
      onClick={() => onOpen(id)}>
      <span className="card-row">
        <span className="mark" data-icon={kind} aria-hidden="true">{icon}</span>
        <span className="counter">{count} {count === 1 ? 'item' : 'items'}</span>
      </span>
      <h3>{title}</h3>
      <p className="preview">{entries[0]?.title || 'No updates for this date.'}</p>
      {id === 'muse2' && count > 1 && (
        <ul className="mini">{entries.slice(1, 4).map(entry => <li key={entry.id}>{entry.title}</li>)}</ul>
      )}
      <span className="foot"><span className="meta">{agents || 'No open items'}</span></span>
      {id === 'gmail' && <span className="letter-art" aria-hidden="true" />}
    </button>
  );
}

function BriefingDialog({ selected, day, entries, dismissTask, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    if (selected && !dialog.current.open) dialog.current.showModal();
  }, [selected]);

  function closeFromBackdrop(event) {
    if (event.target !== dialog.current) return;
    const { left, right, top, bottom } = dialog.current.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dialog.current.close();
    }
  }
  const help = selected === 'help';
  const title = help ? 'Publish to Daybook' : channels.find(([id]) => id === selected)?.[1];
  return (
    <dialog className="dialog" ref={dialog} aria-labelledby="dialogTitle" onClose={onClose} onClick={closeFromBackdrop}>
      <div className="dialog-head">
        <div><div className="kicker">{help ? 'Agent connections' : 'Public demo · Fictional updates / ' + day}</div>
          <h2 id="dialogTitle">{title}</h2></div>
        <button className="close" id="close" aria-label="Close details" onClick={() => dialog.current.close()}>×</button>
      </div>
      {help && <div className="help">{publishingGuide.map(([heading, text]) =>
        <section key={heading}><h3>{heading}</h3><p>{text}</p></section>)}</div>}
      {!help && entries.length === 0 && <p className="empty">No updates for this date.</p>}
      {!help && entries.length > 0 && (
        <ul className="entries">{entries.map(entry => (
          <li key={entry.id}>
            <div className="tag">{entry.agent} · {timeFormat.format(entry.time)} Chicago</div>
            <h3>{entry.title}</h3><p>{entry.summary}</p>
            {selected === 'tasks' && ['Completed', 'Skip'].map(label =>
              <button key={label} className="plain task-action" onClick={() => dismissTask(entry.id)}>{label}</button>)}
          </li>
        ))}</ul>
      )}
    </dialog>
  );
}

function GuestDashboard() {
  const [day] = useState(briefingDay);
  const [entries, setEntries] = useState(() => sampleUpdates.map(([channel, agent, title, summary], id) => ({
    id, channel, agent, title, summary, time: Date.parse(day + 'T13:40:00Z') - id * 60000
  })));
  const [selected, setSelected] = useState(null);
  function entriesFor(id) {
    return entries.filter(entry => entry.channel === id || (id === 'linkedin' && entry.channel === 'outreach'));
  }
  function dismissTask(id) {
    setEntries(current => current.filter(entry => entry.id !== id));
  }

  return (
    <main>
      <div className="hero">
        <div><div className="eyebrow">{dateFormat.format(new Date(day + 'T12:00:00Z'))}</div>
          <h1>Your daily <em>brief.</em></h1></div>
        <div className="stats">
          <div className="stat"><b>{entries.length}</b><span className="num-label">Updates</span></div>
          <div className="stat"><b>{new Set(entries.map(entry => entry.agent)).size}</b><span className="num-label">Agents</span></div>
        </div>
      </div>
      <section aria-label="Briefing channels">
        <div className="section-head"><h2>Briefing channels</h2></div>
        <div className="grid">{channels.map(channel =>
          <ChannelCard key={channel[0]} channel={channel} entries={entriesFor(channel[0])} onOpen={setSelected} />)}</div>
      </section>
      <div className="bottom"><span>Fictional updates · Open any card to explore the demo.</span>
        <button className="plain" onClick={() => setSelected('help')}>How agents publish ↗</button></div>
      <BriefingDialog selected={selected} day={day} entries={entriesFor(selected)}
        dismissTask={dismissTask} onClose={() => setSelected(null)} />
    </main>
  );
}

createRoot(document.getElementById('guest-dashboard')).render(<GuestDashboard />);
