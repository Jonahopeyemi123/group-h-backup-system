import { useState } from 'react'
import { restoreBackup, formatSize } from './api.js'

function History({ history }) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const shown = history.filter(
    (b) => b.name.toLowerCase().includes(search.toLowerCase()) && (status === 'All' || b.status === status)
  )

  async function restore(b) {
    if (!window.confirm(`Restore "${b.name}"? Existing files may be overwritten.`)) return
    setBusy(true)
    try {
      await restoreBackup(b.id, (p) => setMessage(`Restoring ${b.name}: ${p}%`))
      setMessage(`${b.name} restored (demo).`)
    } catch {
      setMessage('Restore failed. Try again.')
    }
    setBusy(false)
  }

  return (
    <section className="card">
      <div className="row">
        <input aria-label="Search backups" placeholder="Search backups" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>All</option>
          <option>Success</option>
          <option>Failed</option>
        </select>
      </div>
      <p role="status">{message}</p>
      {shown.length === 0 && <p>No backups match your search.</p>}
      <ul>
        {shown.map((b) => (
          <li key={b.id}>
            <span>
              {b.name}<small>{b.date}, {formatSize(b.size)}</small>
              {b.files && (
                <details>
                  <summary>View files</summary>
                  {b.files.map((f, i) => <small key={i}>{f.name}, {formatSize(f.size)}</small>)}
                </details>
              )}
            </span>
            <span className={`tag ${b.status}`}>{b.status}</span>
            <button disabled={busy || b.status !== 'Success'} onClick={() => restore(b)}>Restore</button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default History