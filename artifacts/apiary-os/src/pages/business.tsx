import { useGetBusinessOverview } from "@workspace/api-client-react";
import { Link } from "wouter";
import { AppLayout } from "@/components/layout";
import { Card, Badge } from "@/components/ui";
import { ArrowLeft, Award, Euro, ShoppingBag, Sparkles, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { formatDate } from "@/lib/utils";

export default function Business() {
  const { data: biz, isLoading } = useGetBusinessOverview();

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  if (!biz) return null;

  const totalRevenue = biz.totalRevenue || 0;
  const totalHarvest = biz.totalHarvest || 0;
  const averageOrder = biz.recentSales.length ? Math.round(totalRevenue / biz.recentSales.length) : 0;
  const chartData = biz.recentSales
    .map((sale) => ({
      name: formatDate(sale.date).substring(0, 6),
      Umsatz: sale.price,
    }))
    .reverse();
  const productTotal = biz.topProducts.reduce((sum, product) => sum + (product.revenue || 0), 0);

  return (
    <AppLayout>
      <div className="space-y-6 px-5 pt-6 pb-8">
        <div className="flex items-center justify-between">
          <Link
            href="/more"
            className="inline-flex items-center gap-2 rounded-full bg-surface-container-low px-4 py-2 text-sm font-semibold text-on-surface-variant transition-colors hover:text-on-surface"
          >
            <ArrowLeft className="h-4 w-4" />
            Zurück
          </Link>
          <Badge variant="outline">Betrieb</Badge>
        </div>

        <section className="relative overflow-hidden rounded-[2rem] bg-primary-container p-6 text-white shadow-[0_24px_60px_rgba(6,27,14,0.22)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,186,53,0.2),transparent_26%)]" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/65">Betrieb</p>
              <h1 className="mt-3 font-sans text-4xl font-bold tracking-tight text-white">Betrieb</h1>
              <p className="mt-2 max-w-[20rem] text-sm leading-6 text-white/80">
                Sieh sofort, wie Umsatz, Ernte und Verkauf zusammenlaufen.
              </p>
            </div>
            <div className="rounded-full bg-white/10 p-3 text-tertiary-fixed-dim backdrop-blur-md">
              <Sparkles className="h-5 w-5" />
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          <Card className="space-y-4 bg-[linear-gradient(135deg,#061b0e_0%,#1b3022_100%)] text-white border-none shadow-[0_24px_60px_rgba(6,27,14,0.18)]">
            <Euro className="h-6 w-6 text-tertiary-fixed-dim" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/65">Gesamtumsatz</p>
              <h3 className="mt-2 font-sans text-3xl font-bold text-white">{totalRevenue} €</h3>
            </div>
          </Card>
          <Card className="space-y-4">
            <ShoppingBag className="h-6 w-6 text-primary" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Geerntet</p>
              <h3 className="mt-2 font-sans text-3xl font-bold text-on-surface">{totalHarvest} kg</h3>
            </div>
          </Card>
          <Card className="space-y-4">
            <TrendingUp className="h-6 w-6 text-primary" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Durchschnittlicher Verkauf</p>
              <h3 className="mt-2 font-sans text-3xl font-bold text-on-surface">{averageOrder} €</h3>
            </div>
          </Card>
        </section>

        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Auswertung</p>
              <h2 className="mt-1 font-sans text-3xl font-bold text-primary">Verlauf</h2>
            </div>
          </div>

          <Card className="h-72 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e2dd" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#434843" }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#434843" }}
                  dx={-10}
                />
                <Tooltip
                  cursor={{ fill: "#f5f3ee" }}
                  contentStyle={{
                    borderRadius: "16px",
                    border: "none",
                    boxShadow: "0 20px 40px rgba(27,28,25,0.08)",
                  }}
                />
                <Bar dataKey="Umsatz" fill="#1b3022" radius={[8, 8, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </section>

        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Produkte</p>
              <h2 className="mt-1 font-sans text-3xl font-bold text-primary">Beste Produkte</h2>
            </div>
          </div>

          <div className="space-y-3">
            {biz.topProducts.map((product, index) => {
              const share = productTotal ? Math.round(((product.revenue || 0) / productTotal) * 100) : 0;

              return (
                <Card key={index} className="space-y-4 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary-container text-primary">
                        <Award className="h-5 w-5" />
                      </div>
                        <div>
                          <p className="font-semibold text-on-surface">{product.name}</p>
                        <p className="text-xs text-on-surface-variant">{product.totalKg} kg verkauft</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-sans text-2xl font-semibold text-on-surface">{product.revenue} €</p>
                      <p className="text-xs text-on-surface-variant">Platz {index + 1}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-on-surface-variant">
                    <span>Anteil am Umsatz</span>
                      <span>{share}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-container-low">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.max(share, 8)}%` }}
                      />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="space-y-4 pb-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Transaktionen</p>
              <h2 className="mt-1 font-sans text-3xl font-bold text-primary">Letzte Verkäufe</h2>
            </div>
          </div>

          <div className="space-y-3">
            {biz.recentSales.map((sale) => (
              <Card key={sale.id} className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-on-surface">{sale.customer}</p>
                    <p className="mt-1 text-xs text-on-surface-variant">
                      {sale.product} ({sale.amount} kg)
                    </p>
                    <p className="mt-1 text-xs text-on-surface-variant">{formatDate(sale.date)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-sans text-2xl font-semibold text-primary">+{sale.price} €</p>
                    <p className="text-xs text-on-surface-variant">Erledigt</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
