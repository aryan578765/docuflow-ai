"""Authentication dependency — extracts and verifies Supabase JWT from Authorization header."""

from fastapi import HTTPException, Request
from config import supabase, get_authenticated_client, Client


async def get_current_user(request: Request) -> dict:
    """Extract user from Supabase access token in Authorization header.
    
    Returns a dict with user info and an authenticated Supabase client.
    """
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")

    token = auth_header.replace("Bearer ", "")

    try:
        user_response = supabase.auth.get_user(token)
        if not user_response or not user_response.user:
            raise HTTPException(status_code=401, detail="Invalid or expired token")
        user = user_response.user
        return {
            "id": user.id,
            "email": user.email,
            "access_token": token,
            "client": get_authenticated_client(token),
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Authentication failed: {str(e)}")
