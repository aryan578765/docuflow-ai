import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Download, FileSignature } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { fetchContracts, getDocumentSignedUrl, type ContractData } from "@/lib/api";

const statusColors: Record<string, string> = {
  active: "bg-success/15 text-success",
  expired: "bg-destructive/15 text-destructive",
  pending: "bg-warning/15 text-warning",
};

export default function Contracts() {
  const [contracts, setContracts] = useState<ContractData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    fetchContracts()
      .then(setContracts)
      .catch((e) => toast({ title: "Error loading contracts", description: e.message, variant: "destructive" }))
      .finally(() => setLoading(false));
  }, []);

  const filtered = contracts.filter((c) =>
    c.parties.toLowerCase().includes(search.toLowerCase())
  );

  const handleDownload = async (fileUrl: string) => {
    try {
      const url = await getDocumentSignedUrl(fileUrl);
      window.open(url, "_blank");
    } catch (e: any) {
      toast({ title: "Download failed", description: e.message, variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Contracts</h1>
        <p className="text-muted-foreground text-sm mt-1">Track and manage all contracts</p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <FileSignature className="h-4 w-4 text-muted-foreground" /> All Contracts
            </CardTitle>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search contracts..." className="pl-9 w-56" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Parties</TableHead>
                  <TableHead>Start</TableHead>
                  <TableHead>End</TableHead>
                  <TableHead>Payment Terms</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Summary</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.parties}</TableCell>
                    <TableCell className="text-muted-foreground">{c.start_date}</TableCell>
                    <TableCell className="text-muted-foreground">{c.end_date}</TableCell>
                    <TableCell>{c.payment_terms}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`${statusColors[c.status]} border-0 text-xs capitalize`}>
                        {c.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate text-muted-foreground text-sm">{c.summary_text}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => c.documents?.file_url && handleDownload(c.documents.file_url)}>
                        <Download className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {!loading && filtered.length === 0 && (
            <div className="text-center py-10 text-muted-foreground">No contracts found.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
