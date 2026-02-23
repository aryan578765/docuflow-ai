import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lzcqbkwdurxgehshloqb.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx6Y3Fia3dkdXJ4Z2Voc2hsb3FiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg5NzY4MzEsImV4cCI6MjA4NDU1MjgzMX0.BaxwOB_hVXESUX4JFOGgeBviFz3z57z2Dsv8tBVBc-k';

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseKey);
export const isSupabaseConfigured = true;

// Python backend base URL
export const API_BASE_URL = 'http://localhost:8000';

// Helper to get Supabase access token for API calls
export async function getAccessToken(): Promise<string> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.access_token) throw new Error('Not authenticated');
  return session.access_token;
}

// Helper for authenticated API calls to the Python backend
export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = await getAccessToken();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || err.error || 'API request failed');
  }
  return res;
}
