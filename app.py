from fastapi import FastAPI, UploadFile, File
from fastapi.responses import JSONResponse
import shutil, os, uuid, time, runpy

# Load INVOICE.PY using runpy so the module's globals are executed and available
invoice_path = os.path.join(os.getcwd(), "INVOICE.PY")
if not os.path.exists(invoice_path):
    raise FileNotFoundError(f"INVOICE.PY not found at {invoice_path}")
_invoice_globals = runpy.run_path(invoice_path)
# extract functions from the executed globals
index_pdf_whole_document = _invoice_globals.get("index_pdf_whole_document")
semantic_search_return_pdf_ids = _invoice_globals.get("semantic_search_return_pdf_ids")
if index_pdf_whole_document is None or semantic_search_return_pdf_ids is None:
    raise ImportError("Required functions not found in INVOICE.PY")

app = FastAPI(title="Invoice Search")

UPLOAD_DIR = os.path.join(os.getcwd(), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    # save uploaded file
    filename = f"{int(time.time())}_{uuid.uuid4().hex}_{os.path.basename(file.filename)}"
    path = os.path.join(UPLOAD_DIR, filename)
    with open(path, "wb") as f:
        shutil.copyfileobj(file.file, f)
    try:
        res = index_pdf_whole_document(path)
        return JSONResponse({"status": "ok", "result": res})
    except Exception as e:
        return JSONResponse({"status": "error", "message": str(e)}, status_code=500)

@app.get("/search")
async def search(q: str):
    try:
        hits = semantic_search_return_pdf_ids(q, k=10)
        return {"query": q, "results": hits}
    except Exception as e:
        return JSONResponse({"status": "error", "message": str(e)}, status_code=500)
