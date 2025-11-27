import React, {useState, useRef} from 'react'
import { apiUploadFiles } from '../api'
import { useToast } from './Toast'

function QueueRow({item, onRemove, onRetry, onView, onCopy}){
  return (
    <div className={`flex items-center justify-between p-3 rounded-lg border transition ${
      item.status === 'success' ? 'border-emerald-200 bg-emerald-50' : 
      item.status === 'error' ? 'border-red-200 bg-red-50' : 
      'border-slate-200 bg-slate-50'
    }`}>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-slate-900 truncate">{item.name}</div>
        <div className="text-xs text-slate-500">{(item.size/1024).toFixed(1)} KB</div>
      </div>
      
      <div className="flex-1 mx-4">
        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
          <div 
            style={{ width: `${item.progress || 0}%` }} 
            className="h-1.5 bg-blue-600 transition-all duration-200"
          />
        </div>
        <div className="text-xs text-slate-600 mt-1 text-right">{item.statusText}</div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {item.pdf_id && (
          <button
            onClick={() => onCopy(item.pdf_id)}
            className="text-xs px-2 py-1 rounded bg-blue-50 text-blue-600 hover:bg-blue-100 transition"
            aria-label="Copy PDF ID"
          >
            Copy ID
          </button>
        )}
        {item.status === 'error' && (
          <button
            onClick={() => onRetry(item)}
            className="text-xs px-2 py-1 rounded border border-slate-300 hover:bg-slate-100 transition"
            aria-label={`Retry upload for ${item.name}`}
          >
            Retry
          </button>
        )}
        <button
          onClick={() => onRemove(item)}
          className="text-xs px-2 py-1 rounded text-red-600 hover:bg-red-50 transition"
          aria-label={`Remove ${item.name} from queue`}
        >
          ✕
        </button>
      </div>
    </div>
  )
}

export default function UploadCard({ addIndexed }){
  const [queue, setQueue] = useState([])
  const inputRef = useRef()
  const [showModal, setShowModal] = useState(false)
  const [modalData, setModalData] = useState(null)
  const { addToast } = useToast()

  function handleFiles(files){
    if (!files || files.length === 0) return
    const arr = Array.from(files).map(f=>({name:f.name,file:f,size:f.size,status:'queued',statusText:'Queued',progress:0,pdf_id:null,metadata:null}))
    setQueue(prev => [...prev, ...arr])
    addToast(`${arr.length} file(s) added to queue`, 'info')
  }

  function onRemove(item){
    setQueue(q => q.filter(x => x !== item))
    addToast(`Removed ${item.name}`, 'info')
  }

  function onRetry(item){
    handleUpload([item])
  }

  function onCopy(text) {
    navigator.clipboard?.writeText(text)
    addToast('Copied!', 'success')
  }

  async function handleUpload(list=null){
    const toUpload = list || queue
    if (!toUpload.length) {
      addToast('Queue is empty', 'warning')
      return
    }

    const files = toUpload.map(x=>x.file)
    const working = toUpload.map(it => ({...it}))
    setQueue(working)

      try {
      const results = await apiUploadFiles(files, (index, pct) => {
        setQueue(prev => {
          const copy = prev.map((it, idx) => {
            if (idx === index) return {...it, progress: pct, status: pct<100? 'uploading' : it.status, statusText: pct<100? 'Uploading...' : 'Processing...'}
            return it
          })
          return copy
        })
      })

      setQueue(prev => prev.map((it, idx) => {
        const r = results[idx]
        if (!r) return it
        if (r.status === 'ok') {
          addToast(`✓ ${r.name} indexed`, 'success')
          const updated = {...it, progress: 100, status: 'success', statusText: 'Indexed', pdf_id: r.result.pdf_id, metadata: r.result.metadata}
          // push to indexed docs list in parent
          try { addIndexed && addIndexed({ pdf_id: r.result.pdf_id, file_name: it.name }) } catch(e){}
          return updated
        } else {
          addToast(`✗ ${r.name} failed`, 'error')
          return {...it, progress: 100, status: 'error', statusText: 'Failed'}
        }
      }))
    } catch (err) {
      addToast(`Upload error: ${err.message}`, 'error')
    }
  }

  return (
    <div className="card rounded-xl">
      <h2 className="text-2xl font-semibold text-slate-900 mb-1">Bulk Upload</h2>
      <p className="text-slate-600 text-sm mb-6">Upload PDF invoices in bulk and index them for semantic search.</p>
      
      <div 
        className="border-dashed border-2 border-slate-300 rounded-xl p-8 bg-white hover:bg-slate-50 hover:border-blue-400 transition cursor-pointer mb-6" 
        onDrop={(e)=>{e.preventDefault(); handleFiles(e.dataTransfer.files); }} 
        onDragOver={(e)=>e.preventDefault()}
        role="button"
        tabIndex={0}
        aria-label="Drop PDF files here to upload"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            inputRef.current?.click()
          }
        }}
      >
        <div className="text-center">
          <div className="text-4xl mb-3">📤</div>
          <p className="text-slate-700 font-medium">Drag and drop your PDFs here</p>
          <p className="text-slate-500 text-sm mt-1">or <span className="text-blue-600 font-semibold cursor-pointer hover:text-blue-700">browse</span> to select files</p>
        </div>
        <input 
          ref={inputRef} 
          type="file" 
          accept=".pdf" 
          multiple 
          className="hidden" 
          onChange={(e)=>handleFiles(e.target.files)}
          aria-label="PDF file input"
        />
      </div>

      {queue.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Upload Queue ({queue.length})</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {queue.map((item, idx)=>(<QueueRow key={idx} item={item} onRemove={onRemove} onRetry={onRetry} onView={(it)=>{ setModalData(it.metadata); setShowModal(true); }} onCopy={onCopy}/>) )}
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <button 
          className="button-primary flex-1" 
          onClick={()=>handleUpload()} 
          disabled={queue.length===0}
          aria-label={`Upload and index ${queue.length} file(s)`}
        >
          Upload & Index
        </button>
        <button 
          className="button-secondary" 
          onClick={()=>setQueue([])}
          aria-label="Clear upload queue"
        >
          Clear
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-40 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-auto" role="dialog" aria-label="Parsed JSON modal">
            <h4 className="text-lg font-semibold mb-3">Parsed JSON</h4>
            <pre className="text-sm bg-gray-100 p-3 rounded overflow-auto max-h-96">{JSON.stringify(modalData, null, 2)}</pre>
            <div className="mt-4 text-right">
              <button 
                className="px-4 py-2 rounded border hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-blue-500" 
                onClick={()=>{ setShowModal(false); setModalData(null); }}
                aria-label="Close modal"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
