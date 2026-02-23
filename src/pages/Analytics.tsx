import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart3, TrendingUp, PieChart, IndianRupee, FileText, FileSignature, ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RPieChart, Pie, Cell, Area, AreaChart, Legend,
} from "recharts";
import { fetchAnalyticsData } from "@/lib/api";

const CHART_COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
  'hsl(200, 80%, 50%)',
];

function formatINR(value: number): string {
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(1)}k`;
  return `₹${value.toLocaleString('en-IN')}`;
}

function CustomTooltip({ active, payload, label, prefix = '₹' }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-card/95 backdrop-blur-sm px-4 py-3 shadow-xl">
      <p className="text-xs font-medium text-muted-foreground mb-1.5">{label}</p>
      {payload.map((entry: any, i: number) => (
        <div key={i} className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full" style={{ background: entry.color }} />
          <span className="text-sm font-semibold text-foreground">
            {prefix}{Number(entry.value).toLocaleString('en-IN')}
          </span>
        </div>
      ))}
    </div>
  );
}

function PieTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-card/95 backdrop-blur-sm px-4 py-3 shadow-xl">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full" style={{ background: payload[0].payload.color }} />
        <span className="text-sm font-medium">{payload[0].name}</span>
      </div>
      <p className="text-lg font-bold mt-0.5">{payload[0].value}</p>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon: Icon, trend, color }: {
  title: string; value: string; subtitle: string; icon: any; trend?: number; color: string;
}) {
  return (
    <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300">
      <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-[0.04] group-hover:opacity-[0.08] transition-opacity`} />
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold tracking-tight">{value}</p>
            <div className="flex items-center gap-1.5">
              {trend !== undefined && (
                <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 font-semibold ${trend >= 0 ? 'text-success bg-success/10' : 'text-destructive bg-destructive/10'}`}>
                  {trend >= 0 ? <ArrowUpRight className="h-3 w-3 mr-0.5" /> : <ArrowDownRight className="h-3 w-3 mr-0.5" />}
                  {Math.abs(trend)}%
                </Badge>
              )}
              <span className="text-[11px] text-muted-foreground">{subtitle}</span>
            </div>
          </div>
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${color} text-white shadow-lg`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function PieLegend({ data }: { data: { name: string; value: number; color: string }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="flex flex-col gap-2.5 justify-center">
      {data.map((d) => (
        <div key={d.name} className="flex items-center gap-3">
          <div className="h-3 w-3 rounded-sm shrink-0" style={{ background: d.color }} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{d.name}</p>
            <p className="text-xs text-muted-foreground">{total > 0 ? ((d.value / total) * 100).toFixed(0) : 0}%</p>
          </div>
          <span className="text-sm font-bold tabular-nums">{d.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function Analytics() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyticsData()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground text-sm mt-1">Spending insights and document overview</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-[120px] rounded-xl" />)}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {[1, 2, 3, 4].map(i => <Card key={i}><CardContent className="p-6"><Skeleton className="h-[300px] w-full rounded-lg" /></CardContent></Card>)}
        </div>
      </div>
    );
  }

  const invoices = data?.invoices || [];

  // KPI calculations
  const totalSpend = invoices.reduce((s: number, i: any) => s + (i.total_amount || 0), 0);
  const paidCount = invoices.filter((i: any) => i.payment_status === 'paid').length;
  const pendingCount = invoices.filter((i: any) => i.payment_status === 'pending').length;
  const totalDocs = (data?.documents || []).length;

  // Vendor spending
  const vendorMap: Record<string, number> = {};
  invoices.forEach((inv: any) => {
    const name = inv.vendors?.vendor_name || "Unknown";
    vendorMap[name] = (vendorMap[name] || 0) + (inv.total_amount || 0);
  });
  const vendorSpending = Object.entries(vendorMap)
    .map(([vendor, amount]) => ({ vendor, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 6);

  // Monthly expenses
  const monthMap: Record<string, number> = {};
  invoices.forEach((inv: any) => {
    const d = new Date(inv.invoice_date);
    const key = `${d.toLocaleString('default', { month: 'short' })} ${d.getFullYear()}`;
    monthMap[key] = (monthMap[key] || 0) + (inv.total_amount || 0);
  });
  const monthlyExpenses = Object.entries(monthMap)
    .map(([month, amount]) => ({ month, amount }));

  // Doc type breakdown
  const invoiceCount = (data?.documents || []).filter((d: any) => d.type === "invoice").length;
  const contractDocCount = (data?.documents || []).filter((d: any) => d.type === "contract").length;
  const docTypes = [
    { name: "Invoices", value: invoiceCount, color: CHART_COLORS[0] },
    { name: "Contracts", value: contractDocCount, color: CHART_COLORS[1] },
  ].filter(d => d.value > 0);

  // Payment status
  const statusMap: Record<string, number> = {};
  invoices.forEach((inv: any) => {
    statusMap[inv.payment_status] = (statusMap[inv.payment_status] || 0) + 1;
  });
  const statusColorMap: Record<string, string> = {
    paid: CHART_COLORS[2], pending: CHART_COLORS[3], overdue: CHART_COLORS[4],
  };
  const paymentStatus = Object.entries(statusMap).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1), value, color: statusColorMap[name] || CHART_COLORS[5],
  }));

  const noData = vendorSpending.length === 0 && monthlyExpenses.length === 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground text-sm mt-1">Spending insights and document overview</p>
        </div>
        <Badge variant="outline" className="text-xs font-medium">
          {invoices.length} invoices tracked
        </Badge>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Spend"
          value={formatINR(totalSpend)}
          subtitle="All time"
          icon={IndianRupee}
          color="from-primary to-accent"
        />
        <StatCard
          title="Documents"
          value={totalDocs.toString()}
          subtitle={`${invoiceCount} invoices · ${contractDocCount} contracts`}
          icon={FileText}
          color="from-blue-500 to-cyan-500"
        />
        <StatCard
          title="Paid Invoices"
          value={paidCount.toString()}
          subtitle={`of ${invoices.length} total`}
          icon={FileSignature}
          color="from-emerald-500 to-green-500"
        />
        <StatCard
          title="Pending"
          value={pendingCount.toString()}
          subtitle="Awaiting payment"
          icon={TrendingUp}
          color="from-amber-500 to-orange-500"
        />
      </div>

      {noData ? (
        <Card>
          <CardContent className="py-20 text-center">
            <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
            <p className="text-lg font-semibold text-muted-foreground">No analytics data yet</p>
            <p className="text-sm text-muted-foreground/70 mt-1">Upload some invoices or contracts to see insights</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Row 1: Bar + Area */}
          <div className="grid gap-6 lg:grid-cols-2">
            {vendorSpending.length > 0 && (
              <Card className="overflow-hidden">
                <CardHeader className="pb-1">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold flex items-center gap-2">
                      <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
                        <BarChart3 className="h-3.5 w-3.5 text-primary" />
                      </div>
                      Vendor-wise Spending
                    </CardTitle>
                    <Badge variant="secondary" className="text-[10px]">{vendorSpending.length} vendors</Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-2">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={vendorSpending} layout="vertical" margin={{ left: 8, right: 16, top: 8, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                      <XAxis type="number" tickFormatter={(v) => formatINR(v)} stroke="hsl(var(--muted-foreground))" fontSize={11} axisLine={false} tickLine={false} />
                      <YAxis dataKey="vendor" type="category" width={80} stroke="hsl(var(--muted-foreground))" fontSize={11} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted) / 0.5)' }} />
                      <defs>
                        <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="hsl(var(--primary))" />
                          <stop offset="100%" stopColor="hsl(var(--accent))" />
                        </linearGradient>
                      </defs>
                      <Bar dataKey="amount" fill="url(#barGradient)" radius={[0, 6, 6, 0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            {monthlyExpenses.length > 0 && (
              <Card className="overflow-hidden">
                <CardHeader className="pb-1">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold flex items-center gap-2">
                      <div className="h-7 w-7 rounded-lg bg-success/10 flex items-center justify-center">
                        <TrendingUp className="h-3.5 w-3.5 text-success" />
                      </div>
                      Monthly Expense Trend
                    </CardTitle>
                    <Badge variant="secondary" className="text-[10px]">{monthlyExpenses.length} months</Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-2">
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={monthlyExpenses} margin={{ left: 8, right: 16, top: 8, bottom: 8 }}>
                      <defs>
                        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.25} />
                          <stop offset="50%" stopColor="hsl(var(--accent))" stopOpacity={0.1} />
                          <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="hsl(var(--primary))" />
                          <stop offset="100%" stopColor="hsl(var(--accent))" />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                      <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} axisLine={false} tickLine={false} />
                      <YAxis tickFormatter={(v) => formatINR(v)} stroke="hsl(var(--muted-foreground))" fontSize={11} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="amount" stroke="url(#lineGradient)" strokeWidth={2.5} fillOpacity={1} fill="url(#areaGradient)" dot={{ r: 4, fill: 'hsl(var(--primary))', strokeWidth: 2, stroke: 'hsl(var(--card))' }} activeDot={{ r: 6, strokeWidth: 2, stroke: 'hsl(var(--card))' }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Row 2: Pie Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            {docTypes.length > 0 && (
              <Card className="overflow-hidden">
                <CardHeader className="pb-1">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-accent/10 flex items-center justify-center">
                      <PieChart className="h-3.5 w-3.5 text-accent" />
                    </div>
                    Document Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="flex items-center gap-6">
                    <ResponsiveContainer width="55%" height={240}>
                      <RPieChart>
                        <Pie data={docTypes} cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={3} dataKey="value" stroke="hsl(var(--card))" strokeWidth={3}>
                          {docTypes.map((entry, i) => (<Cell key={i} fill={entry.color} />))}
                        </Pie>
                        <Tooltip content={<PieTooltip />} />
                      </RPieChart>
                    </ResponsiveContainer>
                    <PieLegend data={docTypes} />
                  </div>
                </CardContent>
              </Card>
            )}

            {paymentStatus.length > 0 && (
              <Card className="overflow-hidden">
                <CardHeader className="pb-1">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-warning/10 flex items-center justify-center">
                      <PieChart className="h-3.5 w-3.5 text-warning" />
                    </div>
                    Payment Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="flex items-center gap-6">
                    <ResponsiveContainer width="55%" height={240}>
                      <RPieChart>
                        <Pie data={paymentStatus} cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={3} dataKey="value" stroke="hsl(var(--card))" strokeWidth={3}>
                          {paymentStatus.map((entry, i) => (<Cell key={i} fill={entry.color} />))}
                        </Pie>
                        <Tooltip content={<PieTooltip />} />
                      </RPieChart>
                    </ResponsiveContainer>
                    <PieLegend data={paymentStatus} />
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </>
      )}
    </div>
  );
}
