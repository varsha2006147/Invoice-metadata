// API functions that call the backend. During development we proxy /api -> backend.
// Exposed functions:
// - apiUploadFiles(files, onProgress) => uploads files sequentially, calls onProgress(index, percent) and returns array of results
// - apiSearch(query, k, returnPreview) => returns { query, results }

export async function apiUploadFiles(files, onProgress) {
  const results = []

  // upload files sequentially to keep progress mapping simple
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    // use XMLHttpRequest so we can report upload progress
    let res
    try {
      res = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhr.open('POST', `/api/upload`)
        xhr.responseType = 'json'

        xhr.upload.onprogress = function(event) {
          if (event.lengthComputable) {
            const percent = Math.round((event.loaded / event.total) * 100)
            if (typeof onProgress === 'function') onProgress(i, percent)
          }
        }

        xhr.onload = function() {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(xhr.response || {})
          } else {
            const errMsg = xhr.response?.message || `HTTP ${xhr.status}`
            reject(new Error(`Upload failed: ${errMsg}`))
          }
        }

        xhr.onerror = function() { reject(new Error('Network error — backend unreachable')) }
        xhr.ontimeout = function() { reject(new Error('Upload timeout')) }

        const fd = new FormData()
        fd.append('file', file)
        xhr.send(fd)
      })
    } catch (e) {
      // if file upload fails, record error and continue
      results.push({ name: file.name, size: file.size, status: 'error', error: e.message })
      continue
    }

    // normalize response: expect {status: 'ok', result: {pdf_id, metadata}}
    if (res && res.status === 'ok' && res.result) {
      results.push({ name: file.name, size: file.size, status: 'ok', result: res.result })
    } else {
      results.push({ name: file.name, size: file.size, status: 'error', error: (res && res.message) || 'Unknown error' })
    }
  }

  return results
}

export async function apiSearch(query, k = 5, returnPreview = false) {
  const url = `/api/search?q=${encodeURIComponent(query)}&k=${encodeURIComponent(k)}${returnPreview ? '&preview=1' : ''}`
  const resp = await fetch(url)
  if (!resp.ok) throw new Error(`Search failed: ${resp.status}`)
  const data = await resp.json()
  // Expect backend shape: { query, results }
  if (data) return data
  return { query, results: [] }
}
