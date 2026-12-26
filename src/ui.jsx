export const Card = ({ title, children }) => <section className="card">{title && <h2>{title}</h2>}{children}</section>
export const Tag = ({ s }) => <span className={`tag ${s}`}>{s}</span>
export const Stats = ({ items }) => <div className="grid">{items.map(([l, v]) => <div className="card stat" key={l}><span>{l}</span><b>{v}</b></div>)}</div>
export const Table = ({ head, rows }) => rows.length
  ? <div className="scroll"><table><thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>
  : <p>Nothing matches. Clear the search or add an item.</p>
export const Select = ({ options, value, onChange, label }) => <select aria-label={label} value={value} onChange={e => onChange(e.target.value)}>{options.map(o => <option key={o}>{o}</option>)}</select>
export const Bars = ({ data, unit }) => <div className="bars">{data.map(([l, v]) => <div key={l} title={`${l}: ${v}${unit}`}><i style={{ height: `${v}%` }} /><small>{l}</small></div>)}</div>
export const Modal = ({ title, children, onClose }) => <div className="overlay" onClick={onClose}><div className="card modal" role="dialog" aria-label={title} onClick={e => e.stopPropagation()}><h2>{title}</h2>{children}<button onClick={onClose}>Close</button></div></div>
