import React from 'react'

export default function IndexedDocsList({items = []}){
  return (
    <div className="card rounded-xl">
      <h2 className="text-2xl font-semibold text-slate-900 mb-1">Indexed Documents</h2>
      <p className="text-slate-600 text-sm mb-6">Recently uploaded and indexed PDFs.</p>
      {items.length === 0 ? (
        <div className="text-sm text-slate-500 py-8 text-center">
          <div className="text-3xl mb-2">📄</div>
          No documents indexed yet. Upload PDFs above to get started.
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((it) => (
            <li key={it.pdf_id} className="flex items-center justify-between gap-3 p-3 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 hover:border-slate-300 transition group">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-slate-900 truncate">{it.file_name || it.pdf_id}</div>
                <div className="text-xs text-slate-500 font-mono truncate mt-1">{it.pdf_id}</div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button 
                  onClick={() => {
                    navigator.clipboard?.writeText(it.pdf_id)
                  }} 
                  className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition text-sm font-medium"
                  aria-label={`Copy ID for ${it.file_name || it.pdf_id}`}
                  title="Copy PDF ID"
                >
                  📋
                </button>
                <a 
                  href={`/pdf/${it.pdf_id}`} 
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition text-sm font-medium"
                  aria-label={`Open ${it.file_name || it.pdf_id}`}
                  title="Open PDF"
                >
                  🔗
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
