import { useState } from 'react'
import * as seed from './data.js'
import { Card, Tag, Stats, Table, Select, Bars, Modal } from './ui.jsx'

const nav = { Overview:'▦', 'My Files':'▤', 'Backup Jobs':'⚙', 'Backup History':'↺', 'Restore Files':'⤓', Storage:'◔', 'Scheduled Backups':'◷', Notifications:'◉', Settings:'✦', 'Help & Support':'?' }

export default function App() {
  const [page, setPage] = useState('Overview')
  const [dark, setDark] = useState(false)
  const [files, setFiles] = useState(seed.files)
  const [jobs, setJobs] = useState(seed.jobs)
  const [notes, setNotes] = useState(seed.notes)
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('All')
  const [num, setNum] = useState(0)
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState('')
  const [picked, setPicked] = useState([])
  const [point, setPoint] = useState(seed.history[0].date)
  const [dest, setDest] = useState('Original location')
  const [busy, setBusy] = useState(false)
  const [profile, setProfile] = useState({ name: 'Opeyemi', email: '' })

  const say = m => { setToast(m); setTimeout(() => setToast(''), 2500) }
  const go = p => { setPage(p); setQ(''); setFilter('All'); setNum(0) }
  const has = o => Object.values(o).join(' ').toLowerCase().includes(q.toLowerCase())
  const setJob = (id, patch) => setJobs(js => js.map(j => j.id === id ? { ...j, ...patch } : j))
  const run = j => { setJob(j.id, { status: 'Running' }); say(`Simulating ${j.name}…`); setTimeout(() => { setJob(j.id, { status: 'Completed', last: 'Today' }); say(`${j.name} finished (demo)`) }, 2000) }
  const search = <input placeholder="Search…" aria-label="Search" value={q} onChange={e => { setQ(e.target.value); setNum(0) }} />

  function saveJob(e) {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(e.target))
    if (!d.name.trim() || !d.source.trim()) return say('Enter a job name and source folder')
    if (modal.job) setJob(modal.job.id, d)
    else setJobs([...jobs, { ...d, id: Date.now(), last: 'Never', status: 'Scheduled' }])
    setModal(null); say('Job saved (demo)')
  }
  const addFiles = e => { const added = [...e.target.files].map((f, i) => ({ id: Date.now() + i, name: f.webkitRelativePath || f.name, type: f.name.split('.').pop().toUpperCase(), size: `${Math.ceil(f.size / 1024)} KB`, date: 'Today' })); setFiles(x => [...x, ...added]); e.target.value = '' }
  const history = seed.history.filter(h => has(h) && (filter === 'All' || h.status === filter))

  const views = {
    Overview: () => <>
      <div className="row">{[['Create New Backup', () => setModal({})], ['Select Folders', () => go('My Files')], ['Restore Files', () => go('Restore Files')], ['Schedule Backup', () => go('Scheduled Backups')]].map(([l, f]) => <button className="primary" key={l} onClick={f}>{l}</button>)}</div>
      <Stats items={[['Files monitored', files.length], ['Backups completed', 11], ['Success rate', '79%'], ['Failed alerts', 3], ['Storage used', '64 GB'], ['Available', '36 GB'], ['Last successful', '26 Dec']]} />
      <div className="grid wide">
        <Card title="Backup activity (files)"><Bars unit=" files" data={[['Mon',60],['Tue',75],['Wed',40],['Thu',90],['Fri',55],['Sat',30],['Sun',70]]} /></Card>
        <Card title="Storage usage"><div className="donut" data-label="64%" /></Card>
        <Card title="Upcoming backups">{jobs.filter(j => j.status !== 'Failed').map(j => <p key={j.id}>{j.name} · {j.frequency}</p>)}</Card>
        <Card title="Recent notifications">{notes.slice(0, 3).map(([s, t]) => <p key={t}><Tag s={s} /> {t}</p>)}</Card>
      </div>
      <Card title="Recent backups"><Table head={['Date','Job','Size','Status']} rows={seed.history.slice(0, 5).map(h => [h.date, h.job, h.size, <Tag s={h.status} />])} /></Card>
    </>,
    'My Files': () => <Card>
      <div className="row">{search}<Select label="File type" value={filter} onChange={setFilter} options={['All', ...new Set(files.map(f => f.type))]} />
        <label className="btn">Add files<input type="file" multiple hidden onChange={addFiles} /></label>
        <label className="btn">Add folder<input type="file" webkitdirectory="" hidden onChange={addFiles} /></label></div>
      <Table head={['Name','Type','Size','Modified','']} rows={files.filter(f => has(f) && (filter === 'All' || f.type === filter)).map(f => [f.name, f.type, f.size, f.date, <button onClick={() => { setFiles(files.filter(x => x.id !== f.id)); say('Removed from list') }}>Remove</button>])} />
    </Card>,
    'Backup Jobs': () => <Card>
      <div className="row">{search}<button className="primary" onClick={() => setModal({})}>New job</button></div>
      <Table head={['Job','Source','Destination','Type','Frequency','Last','Status','Actions']} rows={jobs.filter(has).map(j => [j.name, j.source, j.destination, j.type, j.frequency, j.last, <Tag s={j.status} />, <div className="row nowrap">
        <button onClick={() => setModal({ view: j })}>View</button><button onClick={() => setModal({ job: j })}>Edit</button>
        <button onClick={() => setJob(j.id, { status: j.status === 'Paused' ? 'Scheduled' : 'Paused' })}>{j.status === 'Paused' ? 'Resume' : 'Pause'}</button>
        <button disabled={j.status === 'Running'} onClick={() => run(j)}>Run</button><button onClick={() => setModal({ del: j })}>Delete</button></div>])} />
    </Card>,
    'Backup History': () => <Card>
      <div className="row">{search}<Select label="Status" value={filter} onChange={v => { setFilter(v); setNum(0) }} options={['All','Completed','Failed']} /></div>
      <Table head={['Date','Job','Files','Size','Duration','Destination','Status']} rows={history.slice(num * 6, num * 6 + 6).map(h => [h.date, h.job, h.files, h.size, h.duration, h.destination, <Tag s={h.status} />])} />
      <div className="row"><button disabled={!num} onClick={() => setNum(num - 1)}>Previous</button><span>Page {num + 1}</span><button disabled={(num + 1) * 6 >= history.length} onClick={() => setNum(num + 1)}>Next</button></div>
    </Card>,
    'Restore Files': () => <Card title="Choose a restore point and files">
      <div className="row"><Select label="Restore point" value={point} onChange={setPoint} options={seed.history.filter(h => h.status === 'Completed').map(h => h.date)} /><Select label="Destination" value={dest} onChange={setDest} options={['Original location','Downloads folder','External disk']} /></div>
      {files.map(f => <label className="line" key={f.id}><input type="checkbox" checked={picked.includes(f.id)} onChange={() => setPicked(p => p.includes(f.id) ? p.filter(i => i !== f.id) : [...p, f.id])} /> {f.name} ({f.size})</label>)}
      <button className="primary" disabled={!picked.length || busy} onClick={() => setModal({ restore: true })}>{busy ? 'Restoring…' : 'Preview restore'}</button>
    </Card>,
    Storage: () => <><Stats items={[['Capacity','100 GB'],['Used','64 GB'],['Free','36 GB']]} />
      <div className="grid wide"><Card title="Distribution (%)"><Bars unit="%" data={[['Docs',35],['Photos',45],['Code',8],['Other',12]]} /></Card>
      <Card title="Destinations"><p>Cloud drive: 22 of 50 GB</p><progress value="22" max="50" /><p>External disk: 42 of 50 GB</p><progress value="42" max="50" /></Card></div></>,
    'Scheduled Backups': () => <><Card title="Create a schedule"><form className="row" onSubmit={e => { e.preventDefault(); const d = new FormData(e.target); setJob(+d.get('job'), { frequency: d.get('frequency') === 'Custom' ? `Every ${d.get('days')} days` : d.get('frequency'), status: 'Scheduled' }); say('Schedule saved (demo)') }}>
        <select name="job" aria-label="Job">{jobs.map(j => <option value={j.id} key={j.id}>{j.name}</option>)}</select>
        <select name="frequency" aria-label="Frequency">{['Daily','Weekly','Monthly','Custom'].map(o => <option key={o}>{o}</option>)}</select>
        <label>Custom days <input name="days" type="number" min="1" defaultValue="3" required /></label><input name="time" type="time" aria-label="Time" defaultValue="18:00" required /><button className="primary">Save</button></form></Card>
      <Card title="Schedules"><Table head={['Job','Frequency','Status']} rows={jobs.map(j => [j.name, j.frequency, <Tag s={j.status} />])} /></Card></>,
    Notifications: () => <Card><div className="row"><Select label="Type" value={filter} onChange={setFilter} options={['All','Completed','Failed','Warning','Scheduled']} /><button onClick={() => setNotes([])}>Clear all</button></div>
      <Table head={['Type','Message']} rows={notes.filter(n => filter === 'All' || n[0] === filter).map(([s, t]) => [<Tag s={s} />, t])} /></Card>,
    Settings: () => <Card title="Preferences and profile"><form className="form" onSubmit={e => { e.preventDefault(); const d = new FormData(e.target); setProfile({ name: d.get('name'), email: d.get('email') }); say('Settings saved for this session') }}>
      <label>Name<input name="name" defaultValue={profile.name} required /></label><label>Email<input name="email" type="email" defaultValue={profile.email} required /></label>
      <label>Default destination<select><option>Cloud drive</option><option>External disk</option></select></label>
      {['Automatic backups','Compress backups','Email notifications','Low storage warnings'].map(o => <label className="line" key={o}><input type="checkbox" defaultChecked /> {o}</label>)}
      <button type="button" onClick={() => setDark(!dark)}>Switch to {dark ? 'light' : 'dark'} theme</button><button className="primary">Save</button></form></Card>,
    'Help & Support': () => <Card title="Common questions">{[['How do I back up files?','Add them in My Files, then create a job.'],['How do I restore?','Open Restore Files, choose a point and files, then confirm.'],['Are these real backups?','Not yet. This demo uses sample data until the Python backend is connected.']].map(([a, b]) => <details key={a}><summary>{a}</summary><p>{b}</p></details>)}</Card>,
  }

  return (
    <div className="layout" data-theme={dark ? 'dark' : 'light'}>
      <aside><strong><img src="/logo.svg" alt="" />SafeKeep</strong>
        <nav>{Object.entries(nav).map(([n, icon]) => <button key={n} className={page === n ? 'active' : ''} onClick={() => go(n)}><span>{icon}</span>{n}</button>)}</nav>
        <button className="profile" onClick={() => go('Settings')}>👤 {profile.name}</button></aside>
      <main><header><h1>{page}</h1><button onClick={() => setDark(!dark)}>{dark ? '☀ Light' : '☾ Dark'}</button></header>
        <div className="page" key={page}>{views[page]()}</div></main>
      {modal && <Modal title={modal.del ? 'Delete job?' : modal.restore ? 'Confirm restore' : modal.view ? modal.view.name : modal.job ? 'Edit job' : 'New backup job'} onClose={() => setModal(null)}>
        {modal.del ? <button className="primary" onClick={() => { setJobs(jobs.filter(j => j.id !== modal.del.id)); setModal(null); say('Job deleted') }}>Delete {modal.del.name}</button>
        : modal.restore ? <><p>{picked.length} file(s) from {point} to {dest}</p><button className="primary" onClick={() => { setModal(null); setBusy(true); say('Simulating restore…'); setTimeout(() => { setBusy(false); setPicked([]); setNotes(n => [['Completed', `Restore finished at ${new Date().toLocaleTimeString()} (demo)`], ...n]); say('Restore finished (demo)') }, 2000) }}>Restore</button></>
        : modal.view ? Object.entries(modal.view).filter(([k]) => k !== 'id').map(([k, v]) => <p key={k}><b>{k}:</b> {v}</p>)
        : <form className="form" onSubmit={saveJob}>{['name','source'].map(k => <label key={k}>{k === 'name' ? 'Job name' : 'Source folder'}<input name={k} defaultValue={modal.job?.[k]} required /></label>)}
          {[['destination',['Cloud drive','External disk']],['type',['Full','Incremental','Differential']],['frequency',['Daily','Weekly','Monthly']]].map(([k, o]) => <label key={k}>{k}<select name={k} defaultValue={modal.job?.[k]}>{o.map(x => <option key={x}>{x}</option>)}</select></label>)}
          <button className="primary">Save job</button></form>}
      </Modal>}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}
