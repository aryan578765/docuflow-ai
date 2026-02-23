"""Invoices CRUD endpoints."""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from routers.auth import get_current_user

router = APIRouter(prefix="/api/invoices", tags=["invoices"])


class InvoiceCreate(BaseModel):
    document_id: str
    vendor_id: str
    invoice_number: str
    invoice_date: str
    due_date: str
    total_amount: float
    tax_amount: float
    payment_status: str
    summary_text: str
    confidence_score: float


class InvoiceStatusUpdate(BaseModel):
    payment_status: str


@router.get("")
async def list_invoices(user: dict = Depends(get_current_user)):
    sb = user["client"]
    response = (
        sb.table("invoice_data")
        .select("*, vendors(*), documents(*)")
        .order("created_at", desc=True)
        .execute()
    )
    return response.data


@router.post("")
async def create_invoice(body: InvoiceCreate, user: dict = Depends(get_current_user)):
    sb = user["client"]
    response = (
        sb.table("invoice_data")
        .insert(body.model_dump())
        .execute()
    )
    if not response.data:
        raise HTTPException(status_code=400, detail="Failed to create invoice")
    return response.data[0]


@router.delete("/{invoice_id}")
async def delete_invoice(
    invoice_id: str,
    document_id: str,
    file_url: str,
    user: dict = Depends(get_current_user),
):
    sb = user["client"]
    # Delete invoice data first (foreign key dependency)
    sb.table("invoice_data").delete().eq("id", invoice_id).execute()
    # Delete file from storage
    sb.storage.from_("documents").remove([file_url])
    # Delete document record
    sb.table("documents").delete().eq("id", document_id).execute()
    return {"success": True}


@router.patch("/{invoice_id}/status")
async def update_invoice_status(
    invoice_id: str,
    body: InvoiceStatusUpdate,
    user: dict = Depends(get_current_user),
):
    sb = user["client"]
    sb.table("invoice_data").update(
        {"payment_status": body.payment_status}
    ).eq("id", invoice_id).execute()
    return {"success": True}
