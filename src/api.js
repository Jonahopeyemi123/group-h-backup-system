// Demo functions. The backend developer replaces these with real fetch() calls.
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

export async function runBackup(files, onProgress) {
  for (let p = 10; p <= 100; p += 10) {
    await wait(150)
    onProgress(p)
  }
  return {
    id: Date.now(),
    name: files.length === 1 ? files[0].name : `${files.length} files`,
    date: new Date().toLocaleString(),
    size: files.reduce((sum, f) => sum + f.size, 0),
    files: files.map((f) => ({ name: f.webkitRelativePath || f.name, size: f.size })),
    status: 'Success',
  }
}

export async function restoreBackup(id, onProgress) {
  for (let p = 20; p <= 100; p += 20) {
    await wait(200)
    onProgress(p)
  }
}

export const formatSize = (bytes) =>
  bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(1)} MB`