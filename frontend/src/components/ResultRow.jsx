import React, { useState } from 'react'
import { useToast } from './Toast'

export default function ResultRow({result}){
  const [copied, setCopied] = useState(false)
  const { addToast } = useToast()
  const score = Math.max(0, (1 - (result.distance||0))).toFixed(2)
  const md = result.metadata || {}

  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(result.pdf_id)
      setCopied(true)
      addToast('Copied to clipboard', 'success')
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      addToast('Failed to copy', 'error')
    }
  }

  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div className="flex-1">
          <h4 className="text-lg font-semibold text-[var(--text-primary)]">{md.file_name || 'Invoice'}</h4>
          <p className="text-sm text-[var(--text-secondary)]">{md.vendor_name || ''} {md.vendor_name && md.invoice_number ? '•' : ''} {md.invoice_number || ''}</p>
        </div>

        <div className="text-right w-full sm:w-auto">
          <div className="flex items-center justify-end gap-2 mb-2">
            <div className="font-mono text-sm text-[var(--text-secondary)] break-all sm:break-normal">{result.pdf_id}</div>
            <button
              onClick={copyToClipboard}
              className={`ml-2 px-2 py-1 rounded text-sm transition-colors ${
                copied
                  ? 'bg-[var(--success)]/10 text-[var(--success)]'
                  : 'bg-gray-100 text-gray-700 hover:bg-blue-50 hover:text-[var(--primary)]'
              } focus-visible:outline-2`}
              aria-label={`Copy PDF ID to clipboard`}
              title="Copy to clipboard"
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>
            <a href={`/pdf/${result.pdf_id}`} className="ml-2 px-2 py-1 rounded border text-sm text-[var(--text-primary)] hover:bg-gray-50" aria-label={`Open PDF ${result.pdf_id}`}>
              Open
            </a>
          </div>
          <div className="text-sm text-[var(--success)] font-semibold">Match {(score*100).toFixed(0)}%</div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        {md.invoice_date && (
          <div className="bg-gray-50 p-3 rounded">
            <div className="text-xs text-[var(--text-secondary)] font-medium">Date</div>
            <div className="text-gray-800">{new Date(md.invoice_date).toLocaleDateString()}</div>
          </div>
        )}
        {md.total_amount && (
          <div className="bg-gray-50 p-3 rounded">
            <div className="text-xs text-[var(--text-secondary)] font-medium">Total</div>
            <div className="text-gray-800">₹{md.total_amount.toLocaleString()}</div>
          </div>
        )}
        {result.text_preview && (
          <div className="col-span-1 sm:col-span-2 bg-gray-50 p-3 rounded">
            <div className="text-xs text-[var(--text-secondary)] font-medium mb-1">Explanation</div>
            <div className="text-gray-700 text-sm">{result.text_preview}</div>
          </div>
        )}
      </div>
    </div>
  )
}
