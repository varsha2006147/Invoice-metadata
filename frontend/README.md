# Invoice Search Frontend

A modern React + Vite + Tailwind CSS single-page application for bulk invoice upload and natural-language search.

## Features

- **Bulk Upload**: Drag & drop or browse to upload multiple PDFs with real-time progress tracking.
- **Semantic Search**: Query your invoices using natural language (e.g., "who paid 500 last month?").
- **Accessibility**: Full keyboard navigation, ARIA labels, and focus indicators for screen readers.
- **Responsive Design**: Optimized for desktop (2-column layout) and mobile (stacked layout).
- **Copy-to-Clipboard**: Quickly copy PDF IDs from search results.
- **Toast Notifications**: Real-time feedback for upload success/errors and search results.
- **Parsed JSON Viewer**: Inspect indexed metadata from uploaded invoices.

## Development

### Prerequisites

- **Node.js** 16+ and **npm** 8+
- Backend FastAPI server running (see root README or `app.py`)

### Installation

```bash
npm install
```

### Running the Dev Server

```bash
npm run dev
```

The dev server includes a proxy to the backend (`/api/*` routes forward to `http://127.0.0.1:8000`).

### Building for Production

```bash
npm run build
npm run preview
```

## Environment

No environment variables required. Uses relative API endpoints (`/api/upload`, `/api/search`).

## Architecture

### Components

- **`src/App.jsx`**: Main layout with responsive grid (2-column desktop, stacked mobile).
- **`src/components/UploadCard.jsx`**: File upload with queue, progress, and retry logic.
- **`src/components/QueryCard.jsx`**: Search input with mode toggle and Top-K selection.
- **`src/components/ResultsList.jsx`**: Result list container (listens to window events).
- **`src/components/ResultRow.jsx`**: Individual result card with copy-to-clipboard.
- **`src/components/Toast.jsx`**: Toast provider for notifications.

### API Integration

- **`apiUploadFiles(files, onProgress)`**: Uploads sequentially via XHR with progress.
- **`apiSearch(query, k, returnPreview)`**: GETs `/api/search?q=...&k=...`.

## Keyboard & Accessibility

- **Tab** navigation through all controls.
- **Enter** submits forms.
- **Space** activates buttons.
- **ARIA labels** on all interactive elements.
- **Focus indicators** (blue outline) visible on all keyboard-navigable elements.

## Testing

### Manual Test Steps

1. **Start backend**: `uvicorn app:app --reload --host 127.0.0.1 --port 8000`
2. **Start frontend**: `npm run dev`
3. **Open**: http://127.0.0.1:5173

4. **Test Upload**:
   - Drag PDF or click "browse".
   - Watch progress bar.
   - Click "View parsed JSON" to inspect metadata.

5. **Test Search**:
   - Enter query.
   - Select mode (IDs or previews).
   - Click "Search" or press Enter.
   - Click "Copy" to copy PDF ID.

6. **Test Keyboard**:
   - Tab through all controls.
   - Press Enter/Space on buttons and forms.
   - Verify focus outlines (blue) appear.

7. **Test Responsiveness**:
   - Resize to mobile (<640px).
   - Verify layout stacks vertically.

## Troubleshooting

- **Backend not reachable**: Check server running on http://127.0.0.1:8000.
- **Upload fails**: Check browser console and backend logs.
- **Search returns nothing**: Verify PDFs indexed successfully; try simpler query.

## License

MIT
