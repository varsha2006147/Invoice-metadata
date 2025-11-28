import React, { useCallback, useState } from 'react';
import { UploadCloud, FileUp } from 'lucide-react';
import { FileQueue } from './FileQueue';

export function UploadZone({ files, onFilesSelected, onRemoveFile, onRetryFile, onUploadAll, isUploading }) {
    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);

        const droppedFiles = Array.from(e.dataTransfer.files).filter(file => file.type === 'application/pdf');
        if (droppedFiles.length > 0) {
            onFilesSelected(droppedFiles);
        }
    }, [onFilesSelected]);

    const handleFileInput = useCallback((e) => {
        const selectedFiles = Array.from(e.target.files || []);
        if (selectedFiles.length > 0) {
            onFilesSelected(selectedFiles);
        }
    }, [onFilesSelected]);

    const pendingFiles = files.filter(f => f.status === 'pending' || f.status === 'error');

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-card p-6 h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                    <UploadCloud className="h-5 w-5 text-primary-600" />
                    Upload Invoices
                </h2>
                {files.length > 0 && (
                    <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                        {files.length} files
                    </span>
                )}
            </div>

            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`
          relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl transition-all duration-200 cursor-pointer group
          ${isDragging
                        ? "border-primary-500 bg-primary-50"
                        : "border-slate-200 hover:border-primary-400 hover:bg-slate-50"
                    }
        `}
            >
                <input
                    type="file"
                    multiple
                    accept=".pdf"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleFileInput}
                    disabled={isUploading}
                />

                <div className={`p-3 rounded-full bg-slate-50 mb-3 transition-transform group-hover:scale-110 ${isDragging ? "bg-primary-100" : ""}`}>
                    <FileUp className={`h-6 w-6 text-slate-400 ${isDragging ? "text-primary-600" : ""}`} />
                </div>

                <p className="text-sm font-medium text-slate-900 mb-1">
                    Drop PDFs here
                </p>
                <p className="text-xs text-slate-500">
                    or click to browse
                </p>
            </div>

            <div className="flex-1 overflow-y-auto min-h-[100px] -mr-2 pr-2">
                <FileQueue files={files} onRemove={onRemoveFile} onRetry={onRetryFile} />
            </div>

            {pendingFiles.length > 0 && (
                <div className="pt-4 mt-4 border-t border-slate-100">
                    <button
                        onClick={onUploadAll}
                        disabled={isUploading}
                        className="w-full flex items-center justify-center py-2.5 px-4 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium shadow-sm transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isUploading ? 'Uploading...' : `Upload & Index ${pendingFiles.length} Files`}
                    </button>
                </div>
            )}
        </div>
    );
}
