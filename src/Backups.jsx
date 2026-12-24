import { useState } from 'react'
import { runBackup } from './api.js'

function Backups({ files, addRecord }) {
  const [progress, setProgress] = useState(0)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [frequency, setFrequency] = useState('Daily')
  const [time, setTime] = useState('18:00')
  const [saved, setSaved] = useState('')

  async function start() {
    setBusy(true)
    setMessage('')
    setProgress(0)
    try {
      addRecord(await runBackup(files, setProgress))
      setMessage('Backup completed (demo).')
    } catch {
      setMessage('Backup failed. Try again.')
    }
    setBusy(false)
  }

  return (
    <>
      <section className="card">
        <h2>Back up now</h2>
        <p>{files.length} file(s) selected</p>
        <button className="primary" disabled={busy || !files.length} onClick={start}>
          {busy ? 'Backing up…' : 'Start backup'}
        </button>
        <progress value={progress} max="100" />
        <p role="status">{message}</p>
      </section>
      <section className="card">
        <h2>Schedule</h2>
        <div className="row">
          <select aria-label="Frequency" value={frequency} onChange={(e) => setFrequency(e.target.value)}>
            <option>Daily</option>
            <option>Weekly</option>
          </select>
          <input aria-label="Time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          <button className="primary" onClick={() => setSaved(`${frequency} at ${time}`)}>Save schedule</button>
        </div>
        {saved && <p>Saved (demo): {saved}</p>}
      </section>
    </>
  )
}

export default Backups
