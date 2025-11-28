import React, { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';

export function SearchBox({ onSearch, isSearching }) {
    const [query, setQuery] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (query.trim()) {
            onSearch(query, 5); // Hardcoded Top-K = 5
        }
    };

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-card p-6">
            <form onSubmit={handleSubmit} className="flex gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search invoices (e.g., 'who paid 500 last month')"
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all disabled:bg-slate-50 disabled:text-slate-500"
                        disabled={isSearching}
                    />
                </div>

                <button
                    type="submit"
                    disabled={!query.trim() || isSearching}
                    className="px-6 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98] flex items-center gap-2 min-w-[100px] justify-center"
                >
                    {isSearching ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Search'}
                </button>
            </form>
        </div>
    );
}
