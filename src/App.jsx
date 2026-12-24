import { useState } from 'react'
import Dashboard from './Dashboard.jsx'
import Files from './Files.jsx'
import Backups from './Backups.jsx'
import History from './History.jsx'

const pages = ['Dashboard', 'Files', 'Backups', 'History']

const sample = [
  { id: 2, name: 'Project report.docx', date: '23/12/2026, 18:00', size: 2400000, status: 'Success' },
  { id: 1, name: 'Lecture notes', date: '22/12/2026, 18:00', size: 870000, status: 'Failed' },
]

function App() {
  const [page, setPage] = useState('Dashboard')
  const [files, setFiles] = useState([])
  const [history, setHistory] = useState(sample)

  return (
    <div className="layout">
      <aside>
        <strong><img src="/logo.svg" alt="" />SafeKeep</strong>
        <nav>
          {pages.map((name) => (
            <button key={name} className={page === name ? 'active' : ''} onClick={() => setPage(name)}>
              {name}
            </button>
          ))}
        </nav>
      </aside>
      <main>
        <h1>{page}</h1>
        {page === 'Dashboard' && <Dashboard history={history} goTo={setPage} />}
        {page === 'Files' && <Files files={files} setFiles={setFiles} />}
        {/* kept mounted so a running backup and the schedule are not lost */}
        <div hidden={page !== 'Backups'}>
          <Backups files={files} addRecord={(r) => setHistory((h) => [r, ...h])} />
        </div>
        {page === 'History' && <History history={history} />}
      </main>
    </div>
  )
}

export default App
