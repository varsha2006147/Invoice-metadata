import React from 'react';
import { FileText, Copy, ExternalLink } from 'lucide-react';

export function ResultsList({ results }) {
    // Show nothing if no search has been performed yet
    if (!results) {
        return (
            <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                <p className="text-slate-400">Enter a search query to find invoices</p>
            </div>
        );
    }

    if (results.length === 0) {
        return (
            <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                <p className="text-slate-500">No results found. Try a different query.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-900">Search Results</h3>
            <div className="grid gap-4">
                {results.map((result, idx) => (
                    <div
                        key={result.pdf_id || idx}
                        className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-4">
                                <div className="p-2 bg-primary-50 rounded-lg shrink-0">
                                    <FileText className="h-6 w-6 text-primary-600" />
                                </div>
                                <div>
                                    <h4 className="font-semibold text-slate-900 mb-1">
                                        {result.metadata?.filename || 'Untitled Document'}
                                    </h4>
                                    <div className="flex items-center gap-3 text-sm text-slate-500 mb-2">
                                        <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-xs">
                                            {result.pdf_id}
                                        </code>
                                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-50 text-green-700">
                                            Score: {result.distance?.toFixed(4)}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-600 italic border-l-2 border-primary-200 pl-3 py-1">
                                        {result.explanation || result.text_snippet || 'No explanation available'}
                                    </p>

                                    {/* Metadata Snippet */}
                                    {(result.metadata?.invoice_number || result.metadata?.vendor_name || result.metadata?.total_amount) && (
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            {result.metadata.vendor_name && (
                                                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">
                                                    Vendor: {result.metadata.vendor_name}
                                                </span>
                                            )}
                                            {result.metadata.invoice_number && (
                                                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">
                                                    Invoice #: {result.metadata.invoice_number}
                                                </span>
                                            )}
                                            {result.metadata.total_amount && (
                                                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">
                                                    Total: {result.metadata.total_amount}
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <button
                                    onClick={() => navigator.clipboard.writeText(result.pdf_id)}
                                    className="p-2 text-slate-400 hover:text-primary-600 hover:bg-slate-50 rounded-lg transition-colors"
                                    title="Copy ID"
                                >
                                    <Copy className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
