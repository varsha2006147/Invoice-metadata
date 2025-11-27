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
    <div className="card rounded-xl border-l-4 border-l-blue-600 hover:shadow-lg transition-shadow">
      <div className="flex flex-col gap-4">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-slate-900">{md.file_name || 'Invoice'}</h3>
            <p className="text-sm text-slate-600 mt-1">
              {md.vendor_name || ''} {md.vendor_name && md.invoice_number ? '•' : ''} {md.invoice_number || ''}
            </p>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="text-right">
              <div className="text-xs text-slate-500 mb-1">Match Score</div>
              <div className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-sm">
                {(score*100).toFixed(0)}%
              </div>
            </div>
          </div>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {md.invoice_date && (
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <div className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Date</div>
              <div className="text-slate-900 font-medium mt-1">{new Date(md.invoice_date).toLocaleDateString()}</div>
            </div>
          )}
          {md.total_amount && (
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <div className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Amount</div>
              <div className="text-slate-900 font-medium mt-1">₹{md.total_amount.toLocaleString()}</div>
            </div>
          )}
        </div>

        {/* Explanation */}
        {result.text_preview && (
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
            <div className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-2">Match Context</div>
            <div className="text-slate-700 text-sm leading-relaxed">{result.text_preview}</div>
          </div>
        )}

        {/* Footer Row */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
          <div className="flex-1">
            <div className="text-xs text-slate-500">PDF ID</div>
            <div className="text-xs font-mono text-slate-700 truncate">{result.pdf_id}</div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={copyToClipboard}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                copied
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
              }`}
              aria-label="Copy PDF ID to clipboard"
              title="Copy ID"
            >
              {copied ? '✓' : '📋'}
            </button>
            <a 
              href={`/pdf/${result.pdf_id}`} 
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition text-sm font-medium"
              aria-label={`Open PDF ${result.pdf_id}`}
              title="Open PDF"
            >
              🔗
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
