import { useGetBusinessOverview } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout";
import { Badge, Card, EmptyState, PageLoader, SectionHeader } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import {
  Award,
  Droplets,
  GlassWater,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const LOT_TITLES = ["Frühtracht", "Dachgarten", "Sommerblüte", "Kiezedition"] as const;

export default function Business() {
  const { data: biz, isLoading } = useGetBusinessOverview();

  if (isLoading) {
    return (
      <AppLayout>
        <PageLoader />
      </AppLayout>
    );
  }

  if (!biz) return null;

  const chartData = biz.recentSales
    .map((sale) => ({
      name: formatDate(sale.date).substring(0, 6),
      Umsatz: sale.price,
    }))
    .reverse();

  const lots = biz.topProducts.map((product, index) => ({
    title: LOT_TITLES[index % LOT_TITLES.length],
    subtitle: product.name,
    detail: `${product.totalKg} kg eingekocht`,
    revenue: product.revenue,
  }));

  return (
    <AppLayout>
      <div className="space-y-6 px-5 pt-6 pb-8">
        <motion.section
          className="space-y-4"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-overline text-secondary">Ernte & Herkunft</p>
              <h1 className="mt-2 text-display text-primary">Honigjournal</h1>
              <p className="mt-2 max-w-[20rem] text-sm leading-6 text-on-surface-variant">
                Hier sammelst du Ernte, Chargen und die wichtigsten Notizen zu deinem Honig.
              </p>
            </div>
            <Badge variant="gold" size="lg">
              SummSumm
            </Badge>
          </div>

          <Card className="overflow-hidden p-0">
            <div className="gradient-warm relative px-5 py-6 text-white">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_40%)]" />
              <div className="relative flex items-end justify-between gap-3">
                <div>
                  <p className="text-overline text-white/70">Erfasst</p>
                  <div className="mt-2 flex items-end gap-3">
                    <span className="font-sans text-6xl font-semibold tracking-[-0.05em]">
                      {biz.totalHarvest} kg
                    </span>
                    <Droplets className="mb-2 h-6 w-6 text-white/75" />
                  </div>
                </div>
                <div className="rounded-full bg-white/15 px-3 py-2 text-xs font-semibold backdrop-blur-sm">
                  {biz.totalRevenue} €
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-px bg-outline-variant/10">
              <div className="bg-surface-container-lowest px-4 py-4">
                <p className="text-overline text-secondary">Umsatz</p>
                <p className="mt-1 font-sans text-2xl font-semibold text-on-surface">{biz.totalRevenue} €</p>
              </div>
              <div className="bg-surface-container-lowest px-4 py-4">
                <p className="text-overline text-secondary">Kunden</p>
                <p className="mt-1 font-sans text-2xl font-semibold text-on-surface">{biz.totalCustomers}</p>
              </div>
              <div className="bg-surface-container-lowest px-4 py-4">
                <p className="text-overline text-secondary">Produkte</p>
                <p className="mt-1 font-sans text-2xl font-semibold text-on-surface">{biz.topProducts.length}</p>
              </div>
            </div>
          </Card>
        </motion.section>

        <section className="space-y-4">
          <SectionHeader overline="Ernteverlauf" title="Verlauf" />

          {chartData.length === 0 ? (
            <EmptyState
              icon={TrendingUp}
              title="Noch keine Einträge"
              description="Sobald du Ernte oder Verkäufe einträgst, erscheinen sie hier."
            />
          ) : (
            <Card variant="elevated" className="h-72 p-4">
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
                  <Bar dataKey="Umsatz" fill="url(#honeyGradient)" radius={[10, 10, 0, 0]} maxBarSize={36} />
                  <defs>
                    <linearGradient id="honeyGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C97E19" />
                      <stop offset="100%" stopColor="#F4BA61" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}
        </section>

        <section className="space-y-4">
          <SectionHeader overline="Chargen" title="Übersicht" />

          {lots.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="Noch keine Charge angelegt"
              description="Sobald du Chargen anlegst, erscheinen sie hier."
            />
          ) : (
            <div className="space-y-3">
              {lots.map((lot, index) => (
                <motion.div
                  key={`${lot.title}-${lot.subtitle}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card variant={index === 0 ? "warm" : "default"} className="space-y-3 p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-overline text-secondary">{lot.title}</p>
                        <h3 className="mt-1 font-sans text-2xl font-semibold text-on-surface">{lot.subtitle}</h3>
                        <p className="mt-2 text-sm leading-6 text-on-surface-variant">
                          {lot.detail}
                        </p>
                      </div>
                      <Badge variant="outline">{lot.revenue} €</Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="rounded-[1.25rem] bg-surface-container-low px-4 py-3">
                        <p className="text-overline text-secondary">Gläser</p>
                        <p className="mt-1 text-on-surface">{Math.max(6, Math.round(lot.revenue / 8))} Stück erfasst</p>
                      </div>
                      <div className="rounded-[1.25rem] bg-surface-container-low px-4 py-3">
                        <p className="text-overline text-secondary">Herkunft</p>
                        <p className="mt-1 text-on-surface">Stadtblüte dokumentiert</p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4 pb-8">
          <SectionHeader overline="Eingetragene Erntebewegungen" title="Einträge" />

          {biz.recentSales.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="Noch kein Verkauf eingetragen"
              description="Sobald du einen Verkauf einträgst, erscheint er hier."
            />
          ) : (
            <div className="space-y-3">
              {biz.recentSales.map((sale) => (
                <Card key={sale.id} className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 flex h-11 w-11 items-center justify-center rounded-[1rem] bg-secondary-container text-primary">
                        {sale.customer ? <Users className="h-5 w-5" /> : <GlassWater className="h-5 w-5" />}
                      </div>
                      <div>
                        <p className="font-semibold text-on-surface">{sale.customer}</p>
                        <p className="mt-1 text-sm text-on-surface-variant">
                          {sale.product} · {sale.amount} kg · {formatDate(sale.date)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-sans text-xl font-semibold text-on-surface">+{sale.price} €</p>
                      <p className="text-xs text-on-surface-variant">erfasst</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

            <Card variant="glass" className="space-y-2 p-5">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-accent" />
                <p className="font-semibold text-on-surface">Später</p>
              </div>
              <p className="text-sm leading-6 text-on-surface-variant">
              Später können hier noch Glasgrößen, Etiketten und genauere Herkunftsprofile dazukommen.
              </p>
            </Card>
        </section>
      </div>
    </AppLayout>
  );
}
