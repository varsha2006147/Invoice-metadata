import os, json, re, time, subprocess, sys
# Load .env (if present) so users can store their API key in a local .env file.
try:
    from dotenv import load_dotenv
    load_dotenv()
except Exception:
    pass
from datetime import datetime

try:
    import numpy as np
except Exception:
    np = None

try:
    import chromadb
except Exception:
    chromadb = None

try:
    import google.generativeai as genai
except Exception:
    genai = None

# The original script used Google Colab. Provide a small compatibility
# wrapper so uploads work locally. If running inside Colab, the native
# files.upload() will be used instead.
try:
    from google.colab import files as _colab_files
    def upload_files():
        return _colab_files.upload()
except ImportError:
    def _choose_files_macos_via_osascript():
        """Use AppleScript (osascript) to show native macOS file chooser and
        return a list of selected POSIX paths. Returns [] on failure."""
        try:
            script = '\n'.join([
                'set theFiles to (choose file with multiple selections allowed)',
                'set AppleScript\'s text item delimiters to "\\n"',
                'set thePaths to ""',
                'repeat with f in theFiles',
                '    set thePaths to thePaths & (POSIX path of f) & "\\n"',
                'end repeat',
                'return thePaths'
            ])
            out = subprocess.check_output(["osascript", "-e", script])
            paths = out.decode("utf-8").strip().splitlines()
            return [p for p in paths if p]
        except Exception:
            return []

    def upload_files():
        # 1) Try native macOS chooser via osascript
        if sys.platform == "darwin":
            files = _choose_files_macos_via_osascript()
            if files:
                return {p: p for p in files}

        # 2) Try tkinter dialog if available
        try:
            import tkinter as _tk
            from tkinter import filedialog as _filedialog
            try:
                root = _tk.Tk()
                root.withdraw()
                file_paths = _filedialog.askopenfilenames(title="Select files to upload")
                root.destroy()
                if file_paths:
                    return {p: p for p in file_paths}
            except Exception:
                pass
        except Exception:
            pass

        # 3) Fall back to console prompt
        paths = input("Enter file path(s) to upload, comma-separated:\n> ").strip()
        if not paths:
            return {}
        result = {}
        for p in [pp.strip() for pp in paths.split(",")]:
            if os.path.exists(p):
                result[p] = p
            else:
                print(f"Path not found: {p}")
        return result

# ---------------- CONFIG ----------------
_loaded_from_dotenv = False
_orig_env_key = os.environ.get("GOOGLE_API_KEY")
GOOGLE_API_KEY = os.environ.get("GOOGLE_API_KEY")
if not GOOGLE_API_KEY:
    # try env file already loaded by load_dotenv above
    GOOGLE_API_KEY = os.environ.get("GOOGLE_API_KEY")
    if GOOGLE_API_KEY:
        _loaded_from_dotenv = True

if not GOOGLE_API_KEY:
    print("Warning: GOOGLE_API_KEY not set. LLM and embedding calls will be disabled unless you set the env var or .env file.")
else:
    # mask the key when printing
    masked = GOOGLE_API_KEY[:6] + "..." if len(GOOGLE_API_KEY) > 8 else "(set)"
    src = ".env file" if _loaded_from_dotenv and not _orig_env_key else "environment"
    print(f"GOOGLE_API_KEY loaded from {src}: {masked}")
    os.environ["GOOGLE_API_KEY"] = GOOGLE_API_KEY

if genai is None:
    print("Warning: google.generativeai package not available. LLM features are disabled.")
    GEN_MODEL = None
else:
    if GOOGLE_API_KEY:
        try:
            genai.configure(api_key=os.environ["GOOGLE_API_KEY"])
        except Exception as e:
            print("genai.configure failed:", e)
    EMBED_MODEL = "models/text-embedding-004"
    VISION_MODEL = "gemini-flash-latest"
    try:
        GEN_MODEL = genai.GenerativeModel(VISION_MODEL)
    except Exception:
        GEN_MODEL = None

# Setup Chroma DB client when chromadb is available
CHROMA_DIR = os.path.join(os.getcwd(), "chroma_db")
os.makedirs(CHROMA_DIR, exist_ok=True)
if chromadb is None:
    print("Warning: chromadb package not available. Indexing/search will be disabled.")
    client = None
    collection = None
else:
    try:
        client = chromadb.PersistentClient(path=CHROMA_DIR)
        collection = client.get_or_create_collection(name="invoices")
    except Exception as e:
        print("Failed to initialize chromadb client:", e)
        client = None
        collection = None

# ---------------- Helpers ----------------
def _strip_code_fences(text: str) -> str:
    if not isinstance(text, str):
        return ""
    return re.sub(r"^```(?:json|text|txt)?\s*|\s*```$", "", text, flags=re.DOTALL).strip()

def _flatten_embedding(e):
    if e is None:
        raise ValueError("Empty embedding")
    # unwrap nested single-item list
    while isinstance(e, list) and len(e) == 1 and isinstance(e[0], list):
        e = e[0]
    if hasattr(e, "tolist"):
        e = e.tolist()
    if not isinstance(e, list) or not all(isinstance(x, (float, int)) for x in e):
        raise ValueError("Embedding has unexpected format.")
    return [float(x) for x in e]

def sanitize_metadata_for_chroma(md: dict) -> dict:
    """Convert lists/dicts to JSON strings; allow primitives and None."""
    safe = {}
    for k, v in md.items():
        if isinstance(v, (dict, list)):
            try:
                safe[k] = json.dumps(v, ensure_ascii=False)
            except Exception:
                safe[k] = str(v)
        elif isinstance(v, (str, int, float, bool)) or v is None:
            safe[k] = v
        else:
            try:
                safe[k] = str(v)
            except Exception:
                safe[k] = ""
    return safe

try:
    import pdfplumber
except Exception:
    pdfplumber = None
try:
    import PyPDF2
except Exception:
    PyPDF2 = None
def extract_text_from_pdf(file_path: str) -> str:
    text_parts = []
    try:
        if pdfplumber is not None:
            with pdfplumber.open(file_path) as pdf:
                for p in pdf.pages:
                    txt = p.extract_text() or ""
                    txt = _strip_code_fences(txt)
                    if txt.strip():
                        text_parts.append(txt.strip())
        else:
            # Try `pdftotext` CLI if available, else try PyPDF2
            try:
                out = subprocess.check_output(["pdftotext", "-layout", file_path, "-"], stderr=subprocess.STDOUT)
                txt = out.decode("utf-8")
                txt = _strip_code_fences(txt)
                if txt.strip():
                    text_parts.append(txt.strip())
            except FileNotFoundError:
                # pdftotext not installed; try PyPDF2 if available
                if PyPDF2 is not None:
                    try:
                        with open(file_path, "rb") as fh:
                            reader = PyPDF2.PdfReader(fh)
                            for page in reader.pages:
                                try:
                                    ptxt = page.extract_text() or ""
                                except Exception:
                                    ptxt = ""
                                ptxt = _strip_code_fences(ptxt)
                                if ptxt.strip():
                                    text_parts.append(ptxt.strip())
                    except Exception as e:
                        print("PyPDF2 error:", e)
                else:
                    print("pdfplumber error: pdftotext not found and PyPDF2 not available. Install poppler (pdftotext) or pdfplumber/PyPDF2 to enable PDF text extraction.")
            except Exception as e:
                print("pdfplumber error:", e)
    except Exception as e:
        # Fallback (empty or let user know)
        print("pdfplumber error:", e)
    return "\n\n".join(text_parts).strip()

# ---------------- LLM parse ----------------
def parse_invoice_text(text: str):
    if not text or len(text.strip()) < 10:
        return {}
    prompt = f"""
Extract structured invoice JSON. ONLY return valid JSON.
{{
  "invoice_number": null,
  "invoice_date": null,
  "vendor_name": null,
  "buyer_name": null,
  "total_amount": null,
  "line_items": []
}}
Invoice text:
{text}
"""
    try:
        resp = GEN_MODEL.generate_content([prompt])
        content = getattr(resp, "text", "") or (
            resp.candidates[0].content.parts[0].text if getattr(resp, "candidates", None) else ""
        )
        parsed = json.loads(_strip_code_fences(content or "{}"))
        return parsed
    except Exception as e:
        # parse failed: return empty dict but don't crash
        print("Parse error (returning empty):", e)
        return {}

# ---------------- Embedding (1 embedding per whole document) ----------------
def embed_text(text: str):
    safe_text = text if (text and text.strip()) else " "
    if genai is None or ('EMBED_MODEL' not in globals()):
        # fallback: deterministic but simple embedding using hash -> floats
        import hashlib
        h = hashlib.sha256(safe_text.encode('utf-8')).digest()
        # create a small float vector from the hash
        emb = [((b & 0xff) / 255.0) for b in h[:32]]
        return emb
    try:
        resp = genai.embed_content(model=EMBED_MODEL, content=safe_text)
    except Exception as e:
        print("Embedding API error, using fallback embedding:", e)
        import hashlib
        h = hashlib.sha256(safe_text.encode('utf-8')).digest()
        emb = [((b & 0xff) / 255.0) for b in h[:32]]
        return emb
    if isinstance(resp, dict):
        if "embedding" in resp:
            emb = resp["embedding"]
        elif "embeddings" in resp:
            emb = resp["embeddings"][0]
        elif "data" in resp:
            emb = resp["data"][0].get("embedding")
        else:
            emb = list(resp.values())[0]
    elif isinstance(resp, list):
        first = resp[0]
        emb = first.get("embedding") if isinstance(first, dict) and "embedding" in first else first
    else:
        emb = resp
    return _flatten_embedding(emb)

# ---------------- Index whole PDF (one doc -> one embedding) ----------------
def index_pdf_whole_document(file_path: str):
    print("Indexing file:", file_path)
    full_text = extract_text_from_pdf(file_path)
    parsed = parse_invoice_text(full_text)

    # try convert numeric amount
    total_amount = parsed.get("total_amount")
    try:
        if total_amount not in (None, "", []):
            total_amount_val = float(str(total_amount).replace(",", "").strip())
        else:
            total_amount_val = None
    except Exception:
        total_amount_val = None

    emb = embed_text(full_text)

    # pdf-level id and metadata
    pdf_id = f"file_{int(time.time())}"
    metadata = {
        "file_path": file_path,
        "file_name": os.path.basename(file_path),
        "indexed_on": datetime.now().isoformat(),
        "invoice_number": parsed.get("invoice_number") or "",
        "vendor_name": parsed.get("vendor_name") or "",
        "invoice_date": parsed.get("invoice_date") or "",
        "total_amount": total_amount_val if total_amount_val is not None else "",
        "line_items": parsed.get("line_items", []) or [],
        # store an explicit source id so searches can fall back to it
        "source_id": pdf_id
    }
    sanitized = sanitize_metadata_for_chroma(metadata)

    if collection is not None:
        try:
            collection.add(
                documents=[full_text],
                embeddings=[emb],
                metadatas=[sanitized],
                ids=[pdf_id]
            )
        except Exception as e:
            print("Failed to add to Chroma collection:", e)
    else:
        # Fallback: maintain a simple local JSON index so the user can still search/inspect indexed files.
        try:
            local_index_path = os.path.join(CHROMA_DIR, "local_index.json")
            entry = {
                "pdf_id": pdf_id,
                "file_path": file_path,
                "file_name": os.path.basename(file_path),
                "indexed_on": metadata["indexed_on"],
                "metadata": metadata,
                "embedding": emb,
                "text_preview": full_text[:1000]
            }
            if os.path.exists(local_index_path):
                try:
                    with open(local_index_path, "r", encoding="utf-8") as f:
                        data = json.load(f)
                except Exception:
                    data = []
            else:
                data = []
            data.append(entry)
            with open(local_index_path, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            print(f"Saved index entry to local index: {local_index_path}")
        except Exception as e:
            print("Failed to write local index:", e)

    # save parsed JSON next to notebook for inspection
    out_path = os.path.join(os.getcwd(), f"{pdf_id}_parsed.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(parsed, f, indent=2, ensure_ascii=False)

    print(f"Indexed PDF as id: {pdf_id}  parsed json saved to {out_path}")
    return {"pdf_id": pdf_id, "metadata": metadata}

# ---------------- Fixed semantic search (returns PDF IDs) ----------------
def semantic_search_return_pdf_ids(query: str, k:int=10):
    # 1) embed query
    try:
        q_emb = embed_text(query)
    except Exception as e:
        print("Embedding error:", e)
        return []
    # 2) If Chroma collection is available, query it; otherwise use local index fallback
    if collection is not None:
        try:
            res = collection.query(
                query_embeddings=[q_emb],
                n_results=k,
                include=["documents", "metadatas", "distances", "ids"]
            )

            docs  = res.get("documents", [[]])[0]
            metas = res.get("metadatas", [[]])[0]
            dists = res.get("distances", [[]])[0]
            ids   = res.get("ids", [[]])[0]  # may or may not be present; use if available

            results = []
            for i, (m, dist) in enumerate(zip(metas, dists)):
                # determine pdf id robustly
                pdf_id = None
                if ids and i < len(ids):
                    pdf_id = ids[i]
                if not pdf_id:
                    pdf_id = m.get("source_id") or m.get("file_name") or m.get("file_path") or f"unknown_{i}"

                # try to decode stringified JSON line_items back to list for readable metadata
                m_clean = {}
                for k2, v2 in m.items():
                    if isinstance(v2, str) and (v2.startswith("[") or v2.startswith("{")):
                        try:
                            m_clean[k2] = json.loads(v2)
                        except Exception:
                            m_clean[k2] = v2
                    else:
                        m_clean[k2] = v2

                results.append({
                    "pdf_id": pdf_id,
                    "distance": float(dist),
                    "metadata": m_clean,
                    "text_preview": docs[i][:300] if docs and i < len(docs) and docs[i] else ""
                })

            return results
        except Exception as e:
            print("Chroma query failed, falling back to local index:", e)

    # Local fallback search: read local_index.json and do cosine similarity on stored embeddings
    local_index_path = os.path.join(CHROMA_DIR, "local_index.json")
    if not os.path.exists(local_index_path):
        return []

    try:
        with open(local_index_path, "r", encoding="utf-8") as f:
            entries = json.load(f)
    except Exception as e:
        print("Failed to load local index:", e)
        return []

    # compute cosine similarity between q_emb and each stored embedding
    def dot(a, b):
        return sum(x*y for x, y in zip(a, b))
    def norm(a):
        return sum(x*x for x in a) ** 0.5

    q_norm = norm(q_emb) or 1.0
    scored = []
    for ent in entries:
        emb = ent.get("embedding")
        if not emb:
            continue
        # ensure same length
        m = min(len(q_emb), len(emb))
        if m == 0:
            continue
        s = dot(q_emb[:m], emb[:m]) / (q_norm * (norm(emb[:m]) or 1.0))
        # convert similarity to a distance-like score (lower is better)
        dist = 1.0 - s
        scored.append((dist, ent))

    scored.sort(key=lambda x: x[0])
    results = []
    for dist, ent in scored[:k]:
        m_clean = ent.get("metadata") or {}
        results.append({
            "pdf_id": ent.get("pdf_id"),
            "distance": float(dist),
            "metadata": m_clean,
            "text_preview": ent.get("text_preview", "")[:300]
        })

    return results

def explain_match(query: str, text_preview: str):
    if not text_preview or not text_preview.strip():
        return "No relevant info found."

    prompt = f"""
User query: "{query}"

Given the short preview below (small extracted snippet from the document), provide ONE concise factual sentence explaining why this document is relevant to the query.
If the preview does not contain relevant information, reply exactly: "No relevant info found."

PREVIEW:
{text_preview}
"""
    try:
        resp = GEN_MODEL.generate_content([prompt])
        txt = getattr(resp, "text", "") or (
            resp.candidates[0].content.parts[0].text if getattr(resp, "candidates", None) else ""
        )
        txt = _strip_code_fences(txt).strip().replace("\n"," ")
        if not txt:
            return "No relevant info found."
        return txt
    except Exception:
        return "No relevant info found."

# ---------------- Interactive loop (PDF-id first) ----------------
def interactive_loop():
    print("PDF-ID-first pipeline. Choose:")
    while True:
        print("\n1) Upload & index a PDF file")
        print("2) Search indexed PDFs (returns PDF IDs)")
        print("3) Exit")
        choice = input("> ").strip()
        if choice == "1":
            print("Upload file now:")
            uploaded = upload_files()
            if not uploaded:
                print("No file uploaded.")
                continue
            file_path = list(uploaded.keys())[0]
            index_pdf_whole_document(file_path)

        elif choice == "2":
            q = input("Enter your search query:\n> ").strip()
            if not q:
                print("Empty query.")
                continue
            hits = semantic_search_return_pdf_ids(q, k=10)
            if not hits:
                print("No matches found.")
                continue
            print(f"Top {len(hits)} hits (PDF IDs):")
            for h in hits:
                preview = ""
                try:
                    parsed_path = os.path.join(os.getcwd(), f"{h['pdf_id']}_parsed.json")
                    if os.path.exists(parsed_path):
                        with open(parsed_path, "r", encoding="utf-8") as f:
                            parsed = json.load(f)
                            preview = f"vendor: {parsed.get('vendor_name','')}, invoice_number: {parsed.get('invoice_number','')}, total_amount: {parsed.get('total_amount','')}"
                except Exception:
                    preview = ""
                explanation = explain_match(q, preview or h["metadata"].get("line_items","") or h.get("text_preview",""))
                print("PDF ID:", h["pdf_id"])
                print("File:", h["metadata"].get("file_name",""))
                print("Path:", h["metadata"].get("file_path",""))
                print("Metadata snippet:", {k:h["metadata"].get(k) for k in ("invoice_number","vendor_name","total_amount")})
                print("Why matched:", explanation)
                print("----")

        elif choice == "3":
            print("Exiting.")
            break
        else:
            print("Invalid choice. Enter 1, 2 or 3.")

if __name__ == "__main__":
    SAMPLE_FILE = os.path.join(os.getcwd(), "IMG_3A017867-E7EE-4BE9-A092-417E8F1D8118.jpeg")

    # If SAMPLE_FILE exists, index it as a quick smoke test.
    if os.path.exists(SAMPLE_FILE):
        print("Found sample file:", SAMPLE_FILE, " — indexing it for a quick test (will treat as PDF if .pdf else attempt to parse).")
        try:
            index_pdf_whole_document(SAMPLE_FILE)
        except Exception as e:
            print("Indexing sample file failed (it's okay for non-PDF sample):", e)

    print("Ready. Chroma DB at:", CHROMA_DIR)
    # Run interactive loop if you want:
    interactive_loop()
