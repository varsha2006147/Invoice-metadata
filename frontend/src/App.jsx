import React, { useState } from 'react'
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
      <div className="min-h-screen p-6 bg-[var(--page-bg)]">
        <div className="max-w-6xl mx-auto">
          <header className="mb-6">
            <h1 className="text-3xl font-semibold text-[var(--text-primary)]">Invoice Search</h1>
            <p className="text-sm text-[var(--text-secondary)]">Bulk upload PDF invoices and search using natural language.</p>
          </header>

          <main className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-5">
              <UploadCard addIndexed={addIndexed} />
              <div className="mt-6">
                <IndexedDocsList items={indexedDocs} />
              </div>
            </section>

            <section className="lg:col-span-7">
              <QueryCard />
              <div className="mt-6">
                <ResultsList />
              </div>
            </section>
          </main>
        </div>
      </div>
    </ToastProvider>
  )
}
