import React from 'react';
import { FileText, Clock } from 'lucide-react';

export function IndexList({ documents }) {
    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-card h-full flex flex-col">
            <div className="p-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900">Indexed Documents</h3>
                <p className="text-xs text-slate-500 mt-1">
                    {documents.length} document{documents.length !== 1 ? 's' : ''} available
                </p>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
                {documents.length === 0 ? (
                    <div className="text-center py-8 px-4">
                        <p className="text-sm text-slate-400">No documents indexed yet.</p>
                    </div>
                ) : (
                    <div className="space-y-1">
                        {documents.map((doc) => (
                            <div
                                key={doc.id}
                                className="p-3 rounded-lg hover:bg-slate-50 transition-colors group"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="mt-1 p-1.5 bg-slate-100 rounded text-slate-500">
                                        <FileText className="h-4 w-4" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium text-slate-900 truncate" title={doc.filename}>
                                            {doc.filename || 'Untitled'}
                                        </p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <code className="text-[10px] bg-slate-100 px-1 rounded text-slate-500 font-mono">
                                                {doc.id?.slice(0, 8)}...
                                            </code>
                                        </div>
                                        {doc.created_at && (
                                            <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400">
                                                <Clock className="h-3 w-3" />
                                                <span>{new Date(doc.created_at).toLocaleDateString()}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
