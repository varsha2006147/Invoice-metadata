import React from 'react';
import { User } from 'lucide-react';

export function Header() {
    return (
        <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200 shadow-sm">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <h1 className="text-xl font-bold text-primary-900 tracking-tight">Invoice Search</h1>
                    <span className="px-2 py-0.5 text-xs font-semibold bg-primary-50 text-primary-700 rounded-full border border-primary-100">
                        PROD
                    </span>
                </div>

                <div className="flex items-center gap-4">
                    <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200">
                        <User className="h-4 w-4 text-slate-500" />
                    </div>
                </div>
            </div>
        </header>
    );
}
