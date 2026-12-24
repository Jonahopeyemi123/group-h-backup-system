import { formatSize } from './api.js'

function Dashboard({ history, goTo }) {
  const good = history.filter((b) => b.status === 'Success')
  const used = good.reduce((sum, b) => sum + b.size, 0)
  const limit = 100 * 1048576
  const stats = [
    ['Total backups', history.length],
    ['Successful', good.length],
    ['Failed', history.length - good.length],
  ]
  const steps = [
    ['Files', 'Choose your files'],
    ['Backups', 'Run or schedule a backup'],
    ['History', 'Restore when you need to'],
  ]

  return (
    <>
      <section className="hero">
        <h2>Keep your files safe</h2>
        <p>{history[0] ? `Latest backup: ${history[0].name} (${history[0].status})` : 'No backups yet.'}</p>
        <button onClick={() => goTo('Files')}>Choose files</button>
      </section>

      <div className="cards">
        {stats.map(([label, value]) => (
          <div className={`card stat ${label}`} key={label}>
            <span>{label}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>

      <section className="card">
        <h2>Recent activity</h2>
        <ul>
          {history.slice(0, 4).map((b) => (
            <li key={b.id}>
              <span>{b.name}<small>{b.date}</small></span>
              <span className={`tag ${b.status}`}>{b.status}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>Storage</h2>
        <progress value={used} max={limit} />
        <p>{formatSize(used)} of {formatSize(limit)} used (demo limit)</p>
      </section>

      <h2>How it works</h2>
      <ol className="cards">
        {steps.map(([page, text]) => (
          <li className="card" key={page}>
            <button onClick={() => goTo(page)}>{text}</button>
          </li>
        ))}
      </ol>
    </>
  )
}

export default Dashboard
