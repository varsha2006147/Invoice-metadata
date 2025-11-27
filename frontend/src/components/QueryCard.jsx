import React, {useState} from 'react'
import { apiSearch } from '../api'
import { useToast } from './Toast'

export default function QueryCard(){
  const [query, setQuery] = useState('')
  const [k, setK] = useState(5)
  const [mode, setMode] = useState('ids')
  const [loading, setLoading] = useState(false)
  const { addToast } = useToast()

  async function doSearch(){
    if (!query.trim()) {
      addToast('Please enter a search query', 'warning')
      return
    }
    setLoading(true)
    try{
      const res = await apiSearch(query, k, mode==='preview')
      const resultCount = res.results?.length || 0
      addToast(`Found ${resultCount} result(s)`, 'success')
      window.dispatchEvent(new CustomEvent('invoice:search:results', {detail: res}))
    }catch(e){
      addToast(`Search failed: ${e.message}`, 'error')
      console.error(e)
    }finally{
      setLoading(false)
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !loading && query.trim()) {
      doSearch()
    }
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-3">Query</h3>
      <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
        <input 
          className="flex-1 border rounded px-3 py-2 focus-visible:outline-2 focus-visible:outline-blue-500" 
          placeholder="e.g. who paid 500 last month?" 
          value={query} 
          onChange={e=>setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Search query input"
          disabled={loading}
        />
        <button 
          className="px-4 py-2 rounded button-accent disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-md focus-visible:outline-2 focus-visible:outline-blue-500 whitespace-nowrap" 
          onClick={doSearch} 
          disabled={!query.trim() || loading}
          aria-label={`Search for invoices matching: ${query || 'your query'}`}
        >
          {loading? 'Searching...':'Search'}
        </button>
      </div>

      <div className="mt-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <fieldset className="flex flex-col sm:flex-row gap-3">
          <legend className="text-sm font-medium text-gray-700">Return</legend>
          <label className="flex items-center cursor-pointer hover:text-primary transition">
            <input 
              type="radio" 
              name="returnMode" 
              checked={mode==='ids'} 
              onChange={()=>setMode('ids')}
              className="mr-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500"
              aria-label="Return PDF IDs only"
            /> 
            PDF IDs
          </label>
          <label className="flex items-center cursor-pointer hover:text-primary transition">
            <input 
              type="radio" 
              name="returnMode" 
              checked={mode==='preview'} 
              onChange={()=>setMode('preview')}
              className="mr-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500"
              aria-label="Return PDF IDs with text previews"
            /> 
            PDF + previews
          </label>
        </fieldset>

        <div className="ml-auto flex items-center gap-2">
          <label htmlFor="topK" className="text-sm font-medium text-gray-700">Top K</label>
          <input 
            id="topK"
            type="number" 
            min={1} 
            max={50} 
            value={k} 
            onChange={e=>setK(Number(e.target.value))} 
            className="w-16 sm:w-20 border rounded px-2 py-1 focus-visible:outline-2 focus-visible:outline-blue-500"
            aria-label="Number of top results to return"
          />
        </div>
      </div>
    </div>
  )
}
