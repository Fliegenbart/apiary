import { useGetConditions } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { Card, Badge, SectionHeader, StatValue, PageLoader } from "@/components/ui";
import { CloudRain, Droplets, Flower2, SunMedium, Wind } from "lucide-react";
import { motion } from "framer-motion";

export default function Conditions() {
  const { data: cond, isLoading } = useGetConditions();

  if (isLoading) {
    return (
      <AppLayout>
        <PageLoader />
      </AppLayout>
    );
  }

  if (!cond) return null;

  return (
    <AppLayout>
      <div className="space-y-6 px-5 pt-6 pb-8">
        {/* ── Atmospheric hero ── */}
        <motion.section
          className="relative overflow-hidden rounded-[2rem] p-6 shadow-[0_24px_60px_rgba(245,230,208,0.3)]"
          style={{
            background: "linear-gradient(160deg, #f5e6d0 0%, #e8d5b8 30%, #c9dde6 70%, #b8cdd9 100%)",
          }}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.4),transparent_40%)]" />
          <div className="relative">
            <div className="flex items-start justify-between gap-4">
              <p className="text-overline text-on-surface/60">Heute draußen</p>
              <Badge variant="gold">{cond.nectarFlow} Tracht</Badge>
            </div>

            <div className="mt-4">
              <span className="font-sans text-8xl font-extrabold tracking-[-0.04em] leading-none text-on-surface/90">
                {cond.temperature}°
              </span>
            </div>

            <p className="mt-3 text-lg font-medium text-on-surface/70">{cond.description}</p>
            <p className="mt-1 text-sm text-on-surface/50">
              So fühlt es sich heute draußen an und was dazu gerade gut passt.
            </p>
          </div>
        </motion.section>

        {/* ── Vitals strip ── */}
        <Card variant="filled" className="flex items-center divide-x divide-outline-variant/20 p-0">
          <div className="flex-1 px-4 py-4">
            <StatValue label="Feuchte" value={`${cond.humidity}%`} accent="secondary" />
          </div>
          <div className="flex-1 px-4 py-4">
            <StatValue label="Wind" value={`${cond.windSpeed} km/h`} accent="primary" />
          </div>
          <div className="flex-1 px-4 py-4">
            <StatValue label="Gefühlt" value={`${cond.temperature}°`} accent="tertiary" />
          </div>
        </Card>

        {/* ── Recommendation ── */}
        <section className="space-y-4">
          <SectionHeader overline="Hinweis" title="Was heute passt" />

          <Card variant="warm" className="overflow-hidden border-l-4 border-l-accent p-0">
            <div className="px-5 py-5">
              <div className="flex gap-4">
                <div className="relative mt-0.5">
                  <div className="rounded-full bg-tertiary-fixed p-3 text-on-tertiary-fixed-variant">
                    <Flower2 className="h-5 w-5" />
                  </div>
                  <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-accent animate-pulse-gold" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-sans text-xl font-semibold text-on-surface">
                    Tracht: {cond.nectarFlow}
                  </h3>
                  <p className="text-sm leading-6 text-on-surface-variant">{cond.recommendation}</p>
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* ── Compact 5-day forecast strip ── */}
        <section className="space-y-4 pb-8">
          <SectionHeader overline="Nächste Tage" title="Vorschau" />

          <Card variant="outlined" className="p-0 overflow-hidden">
            <div className="divide-y divide-outline-variant/15">
              {cond.forecast.map((day, index) => {
                const isRainy = day.icon.includes("rain");
                return (
                  <motion.div
                    key={day.day}
                    className="flex items-center justify-between gap-3 px-5 py-3.5"
                    style={{
                      backgroundColor: index % 2 === 0 ? "transparent" : "rgba(240,238,233,0.4)",
                    }}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.06 }}
                  >
                    <div className="w-20">
                      <p className="font-semibold text-on-surface">{day.day}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {isRainy ? (
                        <CloudRain className="h-5 w-5 text-secondary" />
                      ) : (
                        <SunMedium className="h-5 w-5 text-accent" />
                      )}
                      <span className="text-xs text-on-surface-variant">{day.icon}</span>
                    </div>
                    <div className="flex w-20 items-center justify-end gap-2">
                      <span className="font-semibold text-on-surface">{day.tempHigh}°</span>
                      <span className="text-sm text-on-surface-variant/60">{day.tempLow}°</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </Card>
        </section>
      </div>
    </AppLayout>
  );
}
