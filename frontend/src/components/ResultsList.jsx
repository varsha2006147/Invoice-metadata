import React, {useEffect, useState} from 'react'
import ResultRow from './ResultRow'

export default function ResultsList(){
  const [results, setResults] = useState([])

  useEffect(()=>{
    const handler = (e) => {
      setResults(e.detail.results || [])
    }
    window.addEventListener('invoice:search:results', handler)
    return ()=> window.removeEventListener('invoice:search:results', handler)
  },[])

  if (!results || results.length===0) return (
    <div className="card rounded-xl">
      <div className="text-center py-12">
        <div className="text-4xl mb-3">🔎</div>
        <div className="text-slate-600">No results yet</div>
        <div className="text-sm text-slate-500 mt-1">Run a search above to find matching invoices</div>
      </div>
    </div>
  )

  return (
    <div className="space-y-3">
      <div className="text-sm font-semibold text-slate-700 mb-4">Found {results.length} result(s)</div>
      {results.map((r, i)=>(<ResultRow key={r.pdf_id||i} result={r} />))}
    </div>
  )
}
