import React from 'react'

export default function Header() {
  return (
    <div className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-center text-center">
          <div>
            <h1 className="text-4xl font-semibold text-slate-900 tracking-tight">
              Invoice Search
            </h1>
            <p className="text-slate-600 text-lg mt-2">
              Upload invoices and query using natural language
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
