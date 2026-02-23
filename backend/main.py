"""FastAPI backend for DocuFlow AI."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import vendors, documents, invoices, contracts, dashboard, extraction

app = FastAPI(title="DocuFlow AI Backend", version="1.0.0")

# CORS — allow the Vite dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:8080", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(vendors.router)
app.include_router(documents.router)
app.include_router(invoices.router)
app.include_router(contracts.router)
app.include_router(dashboard.router)
app.include_router(extraction.router)


@app.get("/health")
async def health_check():
    return {"status": "ok"}
