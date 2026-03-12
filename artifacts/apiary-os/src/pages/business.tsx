import { useGetBusinessOverview } from "@workspace/api-client-react";
import { Link } from "wouter";
import { AppLayout } from "@/components/layout";
import { Card } from "@/components/ui";
import { ArrowLeft, TrendingUp, ShoppingBag, Euro, Award } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { formatDate } from "@/lib/utils";

export default function Business() {
  const { data: biz, isLoading } = useGetBusinessOverview();

  if (isLoading) return <AppLayout><div className="flex h-screen items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div></AppLayout>;
  if (!biz) return null;

  // Transform recent sales to chart data
  const chartData = biz.recentSales.map(s => ({
    name: formatDate(s.date).substring(0, 6),
    Umsatz: s.price
  })).reverse();

  return (
    <AppLayout>
      <div className="p-6 pt-12 pb-24">
        <Link href="/more" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
        </Link>
        <header className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-foreground">Business</h1>
          <p className="text-muted-foreground mt-2">Finanzielle Übersicht und Honigernte.</p>
        </header>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <Card className="p-5 bg-gradient-to-br from-amber-500 to-orange-600 text-white border-none shadow-lg shadow-amber-600/20">
            <Euro className="w-6 h-6 mb-2 text-white/80" />
            <p className="text-sm font-medium text-white/90">Gesamtumsatz</p>
            <h3 className="text-2xl font-serif font-bold">{biz.totalRevenue} €</h3>
          </Card>
          <Card className="p-5 bg-white">
            <ShoppingBag className="w-6 h-6 mb-2 text-primary" />
            <p className="text-sm font-medium text-muted-foreground">Erntemenge</p>
            <h3 className="text-2xl font-serif font-bold text-foreground">{biz.totalHarvest} kg</h3>
          </Card>
        </div>

        <h3 className="font-serif font-bold text-xl mb-4">Umsatzentwicklung</h3>
        <Card className="p-4 mb-8 h-64 bg-white">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e5e5" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#78716c'}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#78716c'}} dx={-10} />
              <Tooltip cursor={{fill: '#f5f5f4'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)'}} />
              <Bar dataKey="Umsatz" fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <h3 className="font-serif font-bold text-xl mb-4">Top Produkte</h3>
        <div className="space-y-3 mb-8">
          {biz.topProducts.map((p, i) => (
            <Card key={i} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center text-amber-600">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.totalKg} kg verkauft</p>
                </div>
              </div>
              <div className="font-bold text-foreground">{p.revenue} €</div>
            </Card>
          ))}
        </div>

        <h3 className="font-serif font-bold text-xl mb-4">Letzte Verkäufe</h3>
        <div className="space-y-3">
          {biz.recentSales.map(s => (
            <div key={s.id} className="flex justify-between items-center py-3 border-b border-border last:border-0">
              <div>
                <p className="font-medium text-sm text-foreground">{s.customer}</p>
                <p className="text-xs text-muted-foreground">{s.product} ({s.amount} kg) • {formatDate(s.date)}</p>
              </div>
              <div className="font-bold text-sm text-emerald-600">+{s.price} €</div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
