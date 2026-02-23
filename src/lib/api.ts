import { apiFetch, API_BASE_URL, getAccessToken } from '@/lib/supabase';

// Types
export interface Vendor {
  id: string;
  user_id: string;
  vendor_name: string;
  created_at: string;
}

export interface Document {
  id: string;
  user_id: string;
  file_url: string;
  file_name: string;
  type: 'invoice' | 'contract';
  status: 'processing' | 'saved' | 'cancelled';
  upload_date: string;
}

export interface InvoiceData {
  id: string;
  document_id: string;
  vendor_id: string;
  invoice_number: string;
  invoice_date: string;
  due_date: string;
  total_amount: number;
  tax_amount: number;
  payment_status: 'paid' | 'pending' | 'overdue';
  summary_text: string;
  confidence_score: number;
  created_at: string;
  vendors?: Vendor;
  documents?: Document;
}

export interface ContractData {
  id: string;
  document_id: string;
  parties: string;
  start_date: string;
  end_date: string;
  payment_terms: string;
  summary_text: string;
  status: 'active' | 'expired' | 'pending';
  created_at: string;
  documents?: Document;
}

// Vendors
export async function fetchVendors() {
  const res = await apiFetch('/api/vendors');
  return (await res.json()) as Vendor[];
}

export async function createVendor(vendorName: string) {
  const res = await apiFetch('/api/vendors', {
    method: 'POST',
    body: JSON.stringify({ vendor_name: vendorName }),
  });
  return (await res.json()) as Vendor;
}

export async function deleteVendor(id: string) {
  await apiFetch(`/api/vendors/${id}`, { method: 'DELETE' });
}

// Documents
export async function uploadDocument(file: File, type: 'invoice' | 'contract') {
  const token = await getAccessToken();
  const formData = new FormData();
  formData.append('file', file);
  formData.append('type', type);

  const res = await fetch(`${API_BASE_URL}/api/documents/upload`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Upload failed');
  }

  return (await res.json()) as Document;
}

export async function deleteDocument(id: string, fileUrl: string) {
  await apiFetch(`/api/documents/${id}?file_url=${encodeURIComponent(fileUrl)}`, {
    method: 'DELETE',
  });
}

export async function updateDocumentStatus(id: string, status: string) {
  await apiFetch(`/api/documents/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function getDocumentSignedUrl(filePath: string) {
  const res = await apiFetch(
    `/api/documents/_/signed-url?file_path=${encodeURIComponent(filePath)}`
  );
  const data = await res.json();
  return data.signedUrl;
}

// Invoice Data
export async function fetchInvoices() {
  const res = await apiFetch('/api/invoices');
  return (await res.json()) as InvoiceData[];
}

export async function createInvoice(invoiceData: {
  document_id: string;
  vendor_id: string;
  invoice_number: string;
  invoice_date: string;
  due_date: string;
  total_amount: number;
  tax_amount: number;
  payment_status: string;
  summary_text: string;
  confidence_score: number;
}) {
  const res = await apiFetch('/api/invoices', {
    method: 'POST',
    body: JSON.stringify(invoiceData),
  });
  return await res.json();
}

export async function deleteInvoice(invoiceId: string, documentId: string, fileUrl: string) {
  await apiFetch(
    `/api/invoices/${invoiceId}?document_id=${encodeURIComponent(documentId)}&file_url=${encodeURIComponent(fileUrl)}`,
    { method: 'DELETE' }
  );
}

// Contract Data
export async function fetchContracts() {
  const res = await apiFetch('/api/contracts');
  return (await res.json()) as ContractData[];
}

export async function createContract(contractData: {
  document_id: string;
  parties: string;
  start_date: string;
  end_date: string;
  payment_terms: string;
  summary_text: string;
  status: string;
}) {
  const res = await apiFetch('/api/contracts', {
    method: 'POST',
    body: JSON.stringify(contractData),
  });
  return await res.json();
}

// Update invoice payment status
export async function updateInvoiceStatus(id: string, payment_status: string) {
  await apiFetch(`/api/invoices/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ payment_status }),
  });
}

// Dashboard stats
export async function fetchDashboardStats() {
  const res = await apiFetch('/api/dashboard/stats');
  return await res.json();
}

// Analytics
export async function fetchAnalyticsData() {
  const res = await apiFetch('/api/analytics');
  return await res.json();
}
