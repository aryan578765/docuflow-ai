import { apiFetch } from '@/lib/supabase';

export async function extractDocument(documentId: string, fileUrl: string, docType: 'invoice' | 'contract') {
  const res = await apiFetch('/api/extract-document', {
    method: 'POST',
    body: JSON.stringify({ documentId, fileUrl, docType }),
  });
  const data = await res.json();
  if (!data?.success) throw new Error(data?.error || 'AI extraction failed');
  return data.data;
}
