import { useState, useCallback, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Upload, FileUp, Loader2, X, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  fetchVendors, createVendor, uploadDocument, deleteDocument,
  updateDocumentStatus, createInvoice, createContract, type Vendor, type Document,
} from "@/lib/api";
import { extractDocument } from "@/lib/ai";

export default function UploadDocument() {
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [docType, setDocType] = useState<"invoice" | "contract">("invoice");
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [currentDoc, setCurrentDoc] = useState<Document | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    invoiceNumber: "", invoiceDate: "", dueDate: "", totalAmount: "", taxAmount: "",
    vendor: "", newVendor: "", summaryText: "", parties: "", startDate: "", endDate: "", paymentTerms: "",
  });

  useEffect(() => {
    fetchVendors().then(setVendors).catch(console.error);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) setFile(droppedFile);
  }, []);

  const handleUpload = async () => {
    if (!file) return;
    setProcessing(true);
    try {
      const doc = await uploadDocument(file, docType);
      setCurrentDoc(doc);

      // Call Gemini AI extraction via edge function
      let extracted: any = {};
      try {
        extracted = await extractDocument(doc.id, doc.file_url, docType);
        toast({ title: "AI extraction complete", description: "Fields have been auto-filled. Please review." });
      } catch (aiError: any) {
        console.error("AI extraction failed:", aiError);
        toast({ title: "AI extraction failed", description: "Please fill in the fields manually.", variant: "destructive" });
      }

      if (docType === "invoice") {
        setFormData({
          invoiceNumber: extracted.invoice_number || "",
          invoiceDate: extracted.invoice_date || "",
          dueDate: extracted.due_date || "",
          totalAmount: extracted.total_amount?.toString() || "",
          taxAmount: extracted.tax_amount?.toString() || "",
          vendor: "",
          newVendor: "",
          summaryText: extracted.summary_text || "",
          parties: "", startDate: "", endDate: "", paymentTerms: "",
        });
      } else {
        setFormData({
          invoiceNumber: "", invoiceDate: "", dueDate: "", totalAmount: "", taxAmount: "",
          vendor: "", newVendor: "",
          summaryText: extracted.summary_text || "",
          parties: extracted.parties || "",
          startDate: extracted.start_date || "",
          endDate: extracted.end_date || "",
          paymentTerms: extracted.payment_terms || "",
        });
      }

      setShowPopup(true);
    } catch (e: any) {
      toast({ title: "Upload failed", description: e.message, variant: "destructive" });
    }
    setProcessing(false);
  };

  const handleSave = async () => {
    if (!currentDoc) return;
    const vendorName = formData.vendor === "__new__" ? formData.newVendor : formData.vendor;
    if (!vendorName) {
      toast({ title: "Vendor required", description: "Please select or enter a vendor name.", variant: "destructive" });
      return;
    }

    try {
      let vendorId = formData.vendor !== "__new__"
        ? vendors.find((v) => v.vendor_name === formData.vendor)?.id
        : undefined;

      if (!vendorId) {
        const newVendor = await createVendor(vendorName);
        vendorId = newVendor.id;
        setVendors([...vendors, newVendor]);
      }

      if (docType === "invoice") {
        await createInvoice({
          document_id: currentDoc.id,
          vendor_id: vendorId!,
          invoice_number: formData.invoiceNumber || "N/A",
          invoice_date: formData.invoiceDate || new Date().toISOString().split("T")[0],
          due_date: formData.dueDate || new Date().toISOString().split("T")[0],
          total_amount: parseFloat(formData.totalAmount) || 0,
          tax_amount: parseFloat(formData.taxAmount) || 0,
          payment_status: "pending",
          summary_text: formData.summaryText,
          confidence_score: 0,
        });
      } else {
        await createContract({
          document_id: currentDoc.id,
          parties: formData.parties || "N/A",
          start_date: formData.startDate || new Date().toISOString().split("T")[0],
          end_date: formData.endDate || new Date().toISOString().split("T")[0],
          payment_terms: formData.paymentTerms || "N/A",
          summary_text: formData.summaryText,
          status: "active",
        });
      }

      await updateDocumentStatus(currentDoc.id, "saved");
      toast({ title: "Document saved!", description: `Saved as ${docType} from ${vendorName}.` });
      resetForm();
    } catch (e: any) {
      toast({ title: "Save failed", description: e.message, variant: "destructive" });
    }
  };

  const handleCancel = async () => {
    if (currentDoc) {
      try {
        await deleteDocument(currentDoc.id, currentDoc.file_url);
      } catch (e) {
        console.error("Cleanup error:", e);
      }
    }
    toast({ title: "Upload cancelled", description: "File and data have been discarded." });
    resetForm();
  };

  const resetForm = () => {
    setFile(null);
    setShowPopup(false);
    setCurrentDoc(null);
    setFormData({
      invoiceNumber: "", invoiceDate: "", dueDate: "", totalAmount: "", taxAmount: "",
      vendor: "", newVendor: "", summaryText: "", parties: "", startDate: "", endDate: "", paymentTerms: "",
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Upload Document</h1>
        <p className="text-muted-foreground text-sm mt-1">Upload invoices, bills, receipts, or contracts for AI processing</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Upload className="h-4 w-4 text-muted-foreground" /> Upload File
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Select value={docType} onValueChange={(v) => setDocType(v as "invoice" | "contract")}>
                <SelectTrigger><SelectValue placeholder="Document type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="invoice">Invoice / Bill / Receipt</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                </SelectContent>
              </Select>

              <div
                className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer ${
                  dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                }`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => document.getElementById("file-input")?.click()}
              >
                <input id="file-input" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                <FileUp className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                <p className="text-sm font-medium">Drop your file here or click to browse</p>
                <p className="text-xs text-muted-foreground mt-1">PDF, JPG, PNG up to 20MB</p>
              </div>

              {file && (
                <div className="flex items-center gap-3 rounded-lg border bg-muted/50 px-4 py-3">
                  <FileUp className="h-5 w-5 text-primary shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => setFile(null)}><X className="h-4 w-4" /></Button>
                </div>
              )}

              <Button className="w-full gradient-primary text-primary-foreground" disabled={!file || processing} onClick={handleUpload}>
                {processing ? (<><Loader2 className="h-4 w-4 mr-2 animate-spin" />Uploading...</>) : (<><Upload className="h-4 w-4 mr-2" />Upload & Extract</>)}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">How It Works</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { step: "1", title: "Upload", desc: "Drop your PDF or image file" },
                { step: "2", title: "AI Processing", desc: "AI extracts all fields and converts amounts to INR" },
                { step: "3", title: "Review & Edit", desc: "Verify extracted data, select vendor manually" },
                { step: "4", title: "Save or Cancel", desc: "Save to database or discard everything cleanly" },
              ].map((item) => (
                <div key={item.step} className="flex items-start gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full gradient-primary text-xs font-bold text-primary-foreground">{item.step}</div>
                  <div>
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={showPopup} onOpenChange={setShowPopup}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-success" /> Review Extracted Data
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2 rounded-lg border border-warning/30 bg-warning/5 p-3">
              <Label className="text-warning font-semibold text-xs uppercase tracking-wider">⚠ Vendor / Company Name (Required)</Label>
              <Select value={formData.vendor} onValueChange={(v) => setFormData({ ...formData, vendor: v })}>
                <SelectTrigger><SelectValue placeholder="Select existing vendor..." /></SelectTrigger>
                <SelectContent>
                  {vendors.map((v) => (<SelectItem key={v.id} value={v.vendor_name}>{v.vendor_name}</SelectItem>))}
                  <SelectItem value="__new__">+ Add New Vendor</SelectItem>
                </SelectContent>
              </Select>
              {formData.vendor === "__new__" && (
                <Input placeholder="Enter new vendor name" value={formData.newVendor} onChange={(e) => setFormData({ ...formData, newVendor: e.target.value })} />
              )}
            </div>

            {docType === "invoice" ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label className="text-xs">Invoice Number</Label><Input value={formData.invoiceNumber} onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })} /></div>
                <div className="space-y-1.5"><Label className="text-xs">Invoice Date</Label><Input type="date" value={formData.invoiceDate} onChange={(e) => setFormData({ ...formData, invoiceDate: e.target.value })} /></div>
                <div className="space-y-1.5"><Label className="text-xs">Due Date</Label><Input type="date" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} /></div>
                <div className="space-y-1.5"><Label className="text-xs">Total Amount (₹)</Label><Input type="number" value={formData.totalAmount} onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })} /></div>
                <div className="space-y-1.5"><Label className="text-xs">Tax Amount (₹)</Label><Input type="number" value={formData.taxAmount} onChange={(e) => setFormData({ ...formData, taxAmount: e.target.value })} /></div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label className="text-xs">Parties</Label><Input value={formData.parties} onChange={(e) => setFormData({ ...formData, parties: e.target.value })} /></div>
                <div className="space-y-1.5"><Label className="text-xs">Payment Terms</Label><Input value={formData.paymentTerms} onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })} /></div>
                <div className="space-y-1.5"><Label className="text-xs">Start Date</Label><Input type="date" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} /></div>
                <div className="space-y-1.5"><Label className="text-xs">End Date</Label><Input type="date" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} /></div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs">AI Summary</Label>
              <Textarea rows={3} value={formData.summaryText} onChange={(e) => setFormData({ ...formData, summaryText: e.target.value })} />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={handleCancel}><X className="h-4 w-4 mr-1" /> Cancel & Delete</Button>
            <Button className="gradient-primary text-primary-foreground" onClick={handleSave}><CheckCircle2 className="h-4 w-4 mr-1" /> Save Document</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
