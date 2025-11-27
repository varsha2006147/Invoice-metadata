import React, {useState} from 'react'
import { apiSearch } from '../api'
import { useToast } from './Toast'

export default function QueryCard(){
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const { addToast } = useToast()

  async function doSearch(){
    if (!query.trim()) { addToast('Please enter a query', 'warning'); return }
    setLoading(true)
    try{
      const res = await apiSearch(query, 10, false)
      addToast(`Found ${res.results?.length || 0} result(s)`, 'success')
      window.dispatchEvent(new CustomEvent('invoice:search:results', {detail: res}))
    } catch(e) {
      addToast(`Search failed: ${e.message}`, 'error')
    } finally { setLoading(false) }
  }

  return (
    <div className="card rounded-xl">
      <h2 className="text-2xl font-semibold text-slate-900 mb-1">Search Invoices</h2>
      <p className="text-slate-600 text-sm mb-6">Ask a natural language question about your indexed PDFs.</p>

      <div className="flex gap-3">
        <input
          className="flex-1 border border-slate-200 rounded-lg px-4 py-3 text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 transition"
          placeholder="e.g. Find invoices over $1000 from last month..."
          value={query}
          onChange={e=>setQuery(e.target.value)}
          aria-label="Search query"
          onKeyDown={(e) => { if (e.key === 'Enter') doSearch() }}
          disabled={loading}
        />
        <button
          className="button-primary px-6 py-3"
          onClick={doSearch}
          disabled={!query.trim() || loading}
          aria-label="Execute search"
        >
          {loading ? '⏳ Searching...' : '🔍 Search'}
        </button>
      </div>
    </div>
  )
}
