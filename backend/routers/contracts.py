"""Contracts CRUD endpoints."""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from routers.auth import get_current_user

router = APIRouter(prefix="/api/contracts", tags=["contracts"])


class ContractCreate(BaseModel):
    document_id: str
    parties: str
    start_date: str
    end_date: str
    payment_terms: str
    summary_text: str
    status: str


@router.get("")
async def list_contracts(user: dict = Depends(get_current_user)):
    sb = user["client"]
    response = (
        sb.table("contract_data")
        .select("*, documents(*)")
        .order("created_at", desc=True)
        .execute()
    )
    return response.data


@router.post("")
async def create_contract(body: ContractCreate, user: dict = Depends(get_current_user)):
    sb = user["client"]
    response = (
        sb.table("contract_data")
        .insert(body.model_dump())
        .execute()
    )
    if not response.data:
        raise HTTPException(status_code=400, detail="Failed to create contract")
    return response.data[0]
