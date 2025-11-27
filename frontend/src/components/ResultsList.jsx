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
    <div className="card">
      <div className="empty-state text-center p-8">
        <div className="text-2xl mb-2">🔎 No results yet</div>
        <div className="text-sm text-gray-500">Run a search to see matching invoices</div>
      </div>
    </div>
  )

  return (
    <div className="space-y-3">
      {results.map((r, i)=>(<ResultRow key={r.pdf_id||i} result={r} />))}
    </div>
  )
}
