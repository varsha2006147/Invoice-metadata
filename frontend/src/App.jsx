import React from 'react'
import UploadCard from './components/UploadCard'
import QueryCard from './components/QueryCard'
import ResultsList from './components/ResultsList'
import { ToastProvider } from './components/Toast'

export default function App(){
  return (
    <ToastProvider>
      <div className="min-h-screen p-4 sm:p-6 bg-gray-100">
        <div className="max-w-7xl mx-auto">
          <header className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-semibold text-gray-800">Invoice Search</h1>
            <p className="text-sm text-gray-600">Bulk upload invoices and search using natural language</p>
          </header>

          <main className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-5">
              <UploadCard />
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
