import { formatSize } from './api.js'

function Files({ files, setFiles }) {
  function add(e) {
    const picked = Array.from(e.target.files)
    setFiles((old) => [...old, ...picked])
    e.target.value = ''
  }

  return (
    <section className="card">
      <div className="row">
        <label className="primary">
          Add files
          <input type="file" multiple hidden onChange={add} />
        </label>
        <label className="primary">
          Add folder
          <input type="file" webkitdirectory="" hidden onChange={add} />
        </label>
      </div>
      {files.length === 0 && <p>No files selected yet. Add files or a folder to start.</p>}
      <ul>
        {files.map((f, i) => (
          <li key={i}>
            <span>{f.webkitRelativePath || f.name}<small>{formatSize(f.size)}</small></span>
            <button onClick={() => setFiles(files.filter((_, n) => n !== i))}>Remove</button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Files
