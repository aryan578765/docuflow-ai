import os
from dotenv import load_dotenv
from supabase import create_client, Client, ClientOptions

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY", "")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

# Global anon client (for auth verification only)
supabase: Client = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)


def get_authenticated_client(access_token: str) -> Client:
    """Create a Supabase client authenticated with the user's access token.
    
    This is needed because Supabase RLS policies require the user's JWT
    to authorize reads/writes on tables with row-level security enabled.
    """
    options = ClientOptions(
        headers={"Authorization": f"Bearer {access_token}"}
    )
    return create_client(SUPABASE_URL, SUPABASE_ANON_KEY, options)
