import React from 'react'

export default function IndexedDocsList({items = []}){
  return (
    <div className="card">
      <h4 className="text-lg font-semibold mb-3">Indexed Documents</h4>
      {items.length === 0 ? (
        <div className="text-sm text-[var(--text-secondary)]">No documents indexed yet. Upload PDFs to see indexed IDs here.</div>
      ) : (
        <ul className="space-y-3">
          {items.map((it) => (
            <li key={it.pdf_id} className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{it.file_name || it.pdf_id}</div>
                <div className="text-xs text-[var(--text-secondary)] font-mono truncate">{it.pdf_id}</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => navigator.clipboard?.writeText(it.pdf_id)} className="px-2 py-1 rounded bg-gray-100 text-sm text-gray-700 hover:bg-blue-50" aria-label={`Copy ${it.pdf_id}`}>
                  Copy
                </button>
                <a href={`/pdf/${it.pdf_id}`} className="px-2 py-1 rounded border text-sm text-[var(--text-primary)] hover:bg-gray-50" aria-label={`Open ${it.pdf_id}`}>
                  Open
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
