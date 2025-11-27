import React, {useState, useRef} from 'react'
import { apiUploadFiles } from '../api'
import { useToast } from './Toast'

function QueueRow({item, onRemove, onRetry, onView}){
  return (
    <div className={`flex flex-col p-3 border rounded ${item.status==='success'? 'border-green-200 bg-green-50':''} ${item.status==='error'? 'border-red-200 bg-red-50':''}`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          <div className="font-medium">{item.name}</div>
          <div className="text-xs text-gray-500">{(item.size/1024).toFixed(1)} KB</div>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className={`text-sm ${item.status==='error'?'text-red-600':'text-gray-600'}`}>{item.statusText}</div>
          {item.pdf_id && <div className="text-xs font-mono text-gray-700 truncate">{item.pdf_id}</div>}
          <button onClick={() => onRetry(item)} className="text-sm text-primary ml-auto sm:ml-2 px-2 py-1 rounded hover:bg-blue-100" aria-label={`Retry upload for ${item.name}`}>Retry</button>
          <button onClick={() => onRemove(item)} className="text-sm text-red-500 px-2 py-1 rounded hover:bg-red-100" aria-label={`Remove ${item.name} from queue`}>Remove</button>
        </div>
      </div>
      <div className="mt-3">
        <div className="w-full bg-gray-200 h-2 rounded overflow-hidden">
          <div style={{width: `${item.progress||0}%`}} className="h-2 bg-primary transition-all duration-300"></div>
        </div>
        <div className="mt-2 flex justify-between items-center">
          <div className="text-xs text-gray-500" aria-label={`Upload progress: ${item.progress || 0}%`}>{item.progress? `${item.progress}%` : ''}</div>
          {item.pdf_id && <button onClick={()=>onView(item)} className="text-xs underline text-gray-700 hover:text-gray-900 px-2 py-1 rounded focus-visible:outline-2 focus-visible:outline-blue-500" aria-label={`View parsed JSON for ${item.name}`}>View parsed JSON</button>}
        </div>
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
    <div className="card">
      <h3 className="text-lg font-semibold mb-3">Bulk Upload</h3>
      <div 
        className="border-dashed border-2 p-6 rounded mb-4 bg-gray-50 cursor-pointer hover:bg-gray-100 transition focus-within:outline-2 focus-within:outline-blue-500" 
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
        <div className="text-center text-gray-600">
          Drag & drop PDF files here or{' '}
          <button 
            className="text-primary underline hover:font-semibold focus-visible:outline-2 focus-visible:outline-blue-500 px-1 rounded" 
            onClick={()=>inputRef.current.click()}
            aria-label="Browse for PDF files"
          >
            browse
          </button>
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

      <div className="space-y-2">
        {queue.map((item, idx)=>(<QueueRow key={idx} item={item} onRemove={onRemove} onRetry={onRetry} onView={(it)=>{ setModalData(it.metadata); setShowModal(true); }}/>) )}
      </div>

      <div className="mt-4 flex flex-col sm:flex-row gap-2">
        <button 
          className="px-4 py-2 rounded button-primary disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-md focus-visible:outline-2 focus-visible:outline-blue-500" 
          onClick={()=>handleUpload()} 
          disabled={queue.length===0}
          aria-label={`Upload and index ${queue.length} file(s)`}
        >
          Upload & Index
        </button>
        <button 
          className="px-4 py-2 rounded border hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-blue-500" 
          onClick={()=>setQueue([])}
          aria-label="Clear upload queue"
        >
          Clear queue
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
