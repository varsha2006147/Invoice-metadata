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
    <div className="card">
      <h3 className="text-lg font-semibold mb-2">Search</h3>
      <p className="text-sm text-[var(--text-secondary)] mb-4">Ask a query in natural language.</p>

      <div className="flex gap-2 items-center">
        <input
          className="flex-1 border rounded px-3 py-2 focus-visible:outline-2"
          placeholder="e.g. who paid 500 last month?"
          value={query}
          onChange={e=>setQuery(e.target.value)}
          aria-label="Search invoices"
          onKeyDown={(e) => { if (e.key === 'Enter') doSearch() }}
          disabled={loading}
        />
        <button
          className="px-4 py-2 rounded button-primary"
          onClick={doSearch}
          disabled={!query.trim() || loading}
          aria-label="Search"
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>
    </div>
  )
}
