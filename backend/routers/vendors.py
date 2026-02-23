"""Vendors CRUD endpoints."""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from routers.auth import get_current_user

router = APIRouter(prefix="/api/vendors", tags=["vendors"])


class VendorCreate(BaseModel):
    vendor_name: str


@router.get("")
async def list_vendors(user: dict = Depends(get_current_user)):
    sb = user["client"]
    response = sb.table("vendors").select("*").order(
        "created_at", desc=True
    ).execute()
    return response.data


@router.post("")
async def create_vendor(body: VendorCreate, user: dict = Depends(get_current_user)):
    sb = user["client"]
    response = (
        sb.table("vendors")
        .insert({"vendor_name": body.vendor_name, "user_id": user["id"]})
        .execute()
    )
    if not response.data:
        raise HTTPException(status_code=400, detail="Failed to create vendor")
    return response.data[0]


@router.delete("/{vendor_id}")
async def delete_vendor(vendor_id: str, user: dict = Depends(get_current_user)):
    sb = user["client"]
    sb.table("vendors").delete().eq("id", vendor_id).execute()
    return {"success": True}
