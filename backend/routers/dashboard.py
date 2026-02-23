"""Dashboard stats and analytics endpoints."""

from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from routers.auth import get_current_user

router = APIRouter(prefix="/api", tags=["dashboard"])


@router.get("/dashboard/stats")
async def get_dashboard_stats(user: dict = Depends(get_current_user)):
    sb = user["client"]
    invoices_res = sb.table("invoice_data").select(
        "total_amount, payment_status, due_date"
    ).execute()
    contracts_res = sb.table("contract_data").select("status").execute()
    documents_res = (
        sb.table("documents")
        .select("file_name, type, status, upload_date")
        .order("upload_date", desc=True)
        .limit(5)
        .execute()
    )

    invoices = invoices_res.data or []
    contracts = contracts_res.data or []
    recent_docs = documents_res.data or []

    total_invoices = len(invoices)
    pending_amount = sum(
        i.get("total_amount", 0) or 0
        for i in invoices
        if i.get("payment_status") == "pending"
    )
    active_contracts = sum(1 for c in contracts if c.get("status") == "active")

    now = datetime.utcnow()
    week_from_now = now + timedelta(days=7)
    due_this_week = 0
    for inv in invoices:
        due_str = inv.get("due_date")
        if due_str and inv.get("payment_status") != "paid":
            try:
                due = datetime.fromisoformat(due_str.replace("Z", "+00:00"))
                if now <= due <= week_from_now:
                    due_this_week += 1
            except (ValueError, TypeError):
                pass

    return {
        "totalInvoices": total_invoices,
        "pendingAmount": pending_amount,
        "activeContracts": active_contracts,
        "dueThisWeek": due_this_week,
        "recentDocs": recent_docs,
    }


@router.get("/analytics")
async def get_analytics(user: dict = Depends(get_current_user)):
    sb = user["client"]
    invoices_res = sb.table("invoice_data").select(
        "total_amount, invoice_date, payment_status, vendor_id, vendors(vendor_name)"
    ).execute()
    contracts_res = sb.table("contract_data").select("id").execute()
    documents_res = sb.table("documents").select("type").execute()

    return {
        "invoices": invoices_res.data or [],
        "contractCount": len(contracts_res.data or []),
        "documents": documents_res.data or [],
    }
