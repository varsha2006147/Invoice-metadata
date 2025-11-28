import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { UploadZone } from './components/UploadZone';
import { SearchBox } from './components/SearchBox';
import { ResultsList } from './components/ResultsList';
import { IndexList } from './components/IndexList';
import { Toasts } from './components/Toasts';
import { api } from './utils/api';

function App() {
  // State
  const [files, setFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState(null);
  const [indexedDocs, setIndexedDocs] = useState([]);
  const [toasts, setToasts] = useState([]);

  // Toast Helper
  const addToast = useCallback(({ title, description, type = 'info', duration = 5000 }) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, title, description, type, duration }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Upload Handlers
  const handleFilesSelected = useCallback((newFiles) => {
    const newFileItems = newFiles.map(f => ({
      id: Math.random().toString(36).substr(2, 9),
      file: f,
      name: f.name,
      size: f.size,
      status: 'pending',
      progress: 0
    }));
    setFiles(prev => [...prev, ...newFileItems]);
  }, []);

  const handleRemoveFile = useCallback((id) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  }, []);

  const handleRetryFile = useCallback((id) => {
    setFiles(prev => prev.map(f =>
      f.id === id ? { ...f, status: 'pending', error: null, progress: 0 } : f
    ));
  }, []);

  const handleUploadAll = useCallback(async () => {
    const pendingFiles = files.filter(f => f.status === 'pending' || f.status === 'error');
    if (pendingFiles.length === 0) return;

    setIsUploading(true);

    // Mark as uploading
    setFiles(prev => prev.map(f =>
      pendingFiles.find(pf => pf.id === f.id)
        ? { ...f, status: 'uploading', progress: 0, error: null }
        : f
    ));

    try {
      // Upload sequentially to show individual progress clearly
      for (const fileItem of pendingFiles) {
        try {
          // Simulate progress for better UX since XHR progress is fast locally
          const progressInterval = setInterval(() => {
            setFiles(prev => prev.map(f =>
              f.id === fileItem.id
                ? { ...f, progress: Math.min((f.progress || 0) + 10, 90) }
                : f
            ));
          }, 100);

          const response = await api.uploadFiles([fileItem.file]);

          clearInterval(progressInterval);

          setFiles(prev => prev.map(f =>
            f.id === fileItem.id
              ? { ...f, status: 'success', progress: 100 }
              : f
          ));

          // Add to indexed docs - handle backend response format {status: "ok", result: {...}}
          const resultData = response.result || response;
          if (resultData && resultData.pdf_id) {
            setIndexedDocs(prev => [{
              id: resultData.pdf_id,
              filename: fileItem.name,
              created_at: new Date(),
              ...resultData.metadata
            }, ...prev]);
          }

          addToast({
            title: 'Upload Successful',
            description: `${fileItem.name} has been indexed.`,
            type: 'success'
          });

        } catch (error) {
          console.error(error);
          setFiles(prev => prev.map(f =>
            f.id === fileItem.id
              ? { ...f, status: 'error', error: error.message }
              : f
          ));
          addToast({
            title: 'Upload Failed',
            description: `Failed to upload ${fileItem.name}`,
            type: 'error'
          });
        }
      }
    } finally {
      setIsUploading(false);
    }
  }, [files, addToast]);

  // Search Handler
  const handleSearch = useCallback(async (query, k) => {
    setIsSearching(true);
    // Don't clear results immediately to prevent blank screen

    try {
      const response = await api.search(query, k);
      // Backend returns {query: "...", results: [...]}
      const results = response.results || response || [];
      setSearchResults(results);

      if (results.length === 0) {
        addToast({
          title: 'No Results',
          description: 'No matching documents found for your query.',
          type: 'info'
        });
      }
    } catch (error) {
      console.error('Search error:', error);
      // Don't clear results on error - keep showing previous results
      addToast({
        title: 'Search Failed',
        description: error.message || 'Unable to search. Please try again.',
        type: 'error'
      });
    } finally {
      setIsSearching(false);
    }
  }, [addToast]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col font-sans">
      <Header />

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-8rem)]">

          {/* Left Panel: Upload & Queue */}
          <div className="lg:col-span-5 flex flex-col gap-6 h-full overflow-hidden">
            <UploadZone
              files={files}
              onFilesSelected={handleFilesSelected}
              onRemoveFile={handleRemoveFile}
              onRetryFile={handleRetryFile}
              onUploadAll={handleUploadAll}
              isUploading={isUploading}
            />
          </div>

          {/* Right Panel: Search & Results */}
          <div className="lg:col-span-7 flex flex-col gap-6 h-full overflow-hidden">
            <SearchBox onSearch={handleSearch} isSearching={isSearching} />

            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-hidden">
              {/* Results Area */}
              <div className="overflow-y-auto pr-2 -mr-2">
                <ResultsList results={searchResults} />
              </div>

              {/* Sidebar: Indexed Docs */}
              <div className="hidden md:block h-full">
                <IndexList documents={indexedDocs} />
              </div>
            </div>
          </div>
        </div>
      </main>

      <Toasts toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}

export default App;
