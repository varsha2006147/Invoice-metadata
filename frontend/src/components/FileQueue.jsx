import React from 'react';
import { FileText, X, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';

export function FileQueue({ files, onRemove, onRetry }) {
    if (files.length === 0) return null;

    return (
        <div className="space-y-3 mt-4">
            {files.map(file => (
                <div
                    key={file.id}
                    className="group flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200 shadow-sm transition-all hover:shadow-md"
                >
                    <div className={`p-2 rounded-md ${file.status === 'uploading' ? 'bg-blue-50 text-blue-600' :
                            file.status === 'success' ? 'bg-green-50 text-green-600' :
                                file.status === 'error' ? 'bg-red-50 text-red-600' :
                                    'bg-slate-100 text-slate-500'
                        }`}>
                        {file.status === 'uploading' ? <RefreshCw className="h-4 w-4 animate-spin" /> :
                            file.status === 'success' ? <CheckCircle className="h-4 w-4" /> :
                                file.status === 'error' ? <AlertCircle className="h-4 w-4" /> :
                                    <FileText className="h-4 w-4" />}
                    </div>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                            <p className="text-sm font-medium text-slate-900 truncate" title={file.name}>
                                {file.name}
                            </p>
                            <span className="text-xs text-slate-500 ml-2">
                                {(file.size / 1024 / 1024).toFixed(2)} MB
                            </span>
                        </div>

                        {file.status === 'uploading' && (
                            <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-primary-500 transition-all duration-300"
                                    style={{ width: `${file.progress || 0}%` }}
                                />
                            </div>
                        )}

                        {file.status === 'error' && (
                            <p className="text-xs text-red-600 truncate">{file.error || 'Upload failed'}</p>
                        )}
                    </div>

                    <div className="flex items-center gap-1">
                        {file.status === 'error' && (
                            <button
                                onClick={() => onRetry(file.id)}
                                className="p-1 text-slate-400 hover:text-primary-600 rounded-full hover:bg-slate-100"
                            >
                                <RefreshCw className="h-4 w-4" />
                            </button>
                        )}
                        <button
                            onClick={() => onRemove(file.id)}
                            className="p-1 text-slate-400 hover:text-red-600 rounded-full hover:bg-slate-100"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
