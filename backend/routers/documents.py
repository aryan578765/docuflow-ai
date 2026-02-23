"""Documents endpoints — upload, delete, status update, signed URL."""

import time
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from routers.auth import get_current_user

router = APIRouter(prefix="/api/documents", tags=["documents"])


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    type: str = Form(...),
    user: dict = Depends(get_current_user),
):
    sb = user["client"]
    # Read file content
    content = await file.read()
    file_ext = file.filename.rsplit(".", 1)[-1] if file.filename else "pdf"
    file_path = f"{user['id']}/{int(time.time() * 1000)}.{file_ext}"

    # Upload to Supabase storage
    sb.storage.from_("documents").upload(
        file_path, content, {"content-type": file.content_type or "application/pdf"}
    )

    # Create document record
    response = (
        sb.table("documents")
        .insert({
            "user_id": user["id"],
            "file_url": file_path,
            "file_name": file.filename,
            "type": type,
            "status": "processing",
        })
        .execute()
    )

    if not response.data:
        raise HTTPException(status_code=400, detail="Failed to create document record")
    return response.data[0]


@router.delete("/{document_id}")
async def delete_document(
    document_id: str,
    file_url: str,
    user: dict = Depends(get_current_user),
):
    sb = user["client"]
    sb.storage.from_("documents").remove([file_url])
    sb.table("documents").delete().eq("id", document_id).execute()
    return {"success": True}


@router.patch("/{document_id}/status")
async def update_document_status(
    document_id: str,
    body: dict,
    user: dict = Depends(get_current_user),
):
    sb = user["client"]
    status = body.get("status")
    if not status:
        raise HTTPException(status_code=400, detail="status is required")
    sb.table("documents").update({"status": status}).eq("id", document_id).execute()
    return {"success": True}


@router.get("/{document_id}/signed-url")
async def get_signed_url(
    document_id: str,
    file_path: str,
    user: dict = Depends(get_current_user),
):
    sb = user["client"]
    response = sb.storage.from_("documents").create_signed_url(file_path, 3600)
    if not response or not response.get("signedURL"):
        raise HTTPException(status_code=400, detail="Failed to create signed URL")
    return {"signedUrl": response["signedURL"]}
