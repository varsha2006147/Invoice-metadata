import React, { useState } from 'react'
import Header from './components/Header'
import UploadCard from './components/UploadCard'
import QueryCard from './components/QueryCard'
import ResultsList from './components/ResultsList'
import IndexedDocsList from './components/IndexedDocsList'
import { ToastProvider } from './components/Toast'

export default function App(){
  const [indexedDocs, setIndexedDocs] = useState([])

  function addIndexed(doc) {
    // keep most recent first and avoid duplicates
    setIndexedDocs(prev => [doc, ...prev.filter(d => d.pdf_id !== doc.pdf_id)].slice(0, 50))
  }

  return (
    <ToastProvider>
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
        <Header />
        
        <main className="max-w-6xl mx-auto px-6 py-8">
          {/* Two-column layout: Upload + Indexed on left, Search + Results on right */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Left Column: Upload Section */}
            <section>
              <UploadCard addIndexed={addIndexed} />
            </section>

            {/* Right Column: Search Section */}
            <section>
              <QueryCard />
            </section>
          </div>

          {/* Bottom: Two-column layout for Indexed Docs and Results */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column: Indexed Documents */}
            <section>
              <IndexedDocsList items={indexedDocs} />
            </section>

            {/* Right Column: Search Results */}
            <section>
              <div>
                <h2 className="text-2xl font-semibold text-slate-900 mb-6">Search Results</h2>
                <ResultsList />
              </div>
            </section>
          </div>
        </main>
      </div>
    </ToastProvider>
  )
}
