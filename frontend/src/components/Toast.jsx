import React, { createContext, useState, useCallback } from 'react'

// Toast Context for global access
export const ToastContext = createContext()

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = Date.now()
    setToasts((prev) => [...prev, { id, message, type }])
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, duration)
    }
    return id
  }, [])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  )
}

function ToastContainer({ toasts, onRemove }) {
  return (
    <div
      className="fixed bottom-4 right-4 space-y-2 z-50 pointer-events-none"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`p-4 rounded-lg shadow-lg text-white pointer-events-auto max-w-sm ${
            toast.type === 'success' ? 'bg-green-500' : ''
          } ${toast.type === 'error' ? 'bg-red-500' : ''} ${
            toast.type === 'info' ? 'bg-blue-500' : ''
          } ${toast.type === 'warning' ? 'bg-yellow-500' : ''}`}
          role="status"
        >
          <div className="flex justify-between items-center">
            <span>{toast.message}</span>
            <button
              onClick={() => onRemove(toast.id)}
              className="ml-3 font-bold hover:opacity-75 transition"
              aria-label={`Close notification: ${toast.message}`}
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

export function useToast() {
  const context = React.useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}
