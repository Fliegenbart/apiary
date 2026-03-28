import { useGetConditions } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { Card } from "@/components/ui";
import { CloudRain, Droplets, Flower2, Sparkles, SunMedium, Thermometer, Wind } from "lucide-react";
import { motion } from "framer-motion";

export default function Conditions() {
  const { data: cond, isLoading } = useGetConditions();

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  if (!cond) return null;

  return (
    <AppLayout>
      <div className="space-y-6 px-5 pt-6 pb-8">
        <section className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#061b0e_0%,#1b3022_55%,#3c2800_100%)] p-6 text-white shadow-[0_24px_60px_rgba(6,27,14,0.22)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,186,53,0.18),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.12),transparent_32%)]" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/65">Aktuelle Bedingungen</p>
              <h1 className="mt-3 font-sans text-4xl font-bold tracking-tight text-white">
                {cond.description}
              </h1>
              <p className="mt-2 text-sm text-white/80">Heute lohnen sich kurze Kontrollen und kleine Arbeiten am Volk.</p>
            </div>
            <div className="rounded-full bg-white/10 p-3 text-tertiary-fixed-dim backdrop-blur-md">
              <Sparkles className="h-5 w-5" />
            </div>
          </div>

          <div className="mt-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/65">Temperatur</p>
              <div className="mt-1 flex items-end gap-2">
                <span className="font-sans text-6xl font-semibold leading-none">{cond.temperature}°</span>
              </div>
            </div>
            <div className="rounded-[1.5rem] bg-white/10 px-4 py-3 text-right backdrop-blur-md">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/65">Tracht</p>
              <p className="mt-1 font-sans text-2xl font-semibold text-white">{cond.nectarFlow}</p>
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          <Card className="space-y-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary-container text-primary">
              <Droplets className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Luftfeuchtigkeit</p>
              <p className="mt-1 font-sans text-3xl font-semibold text-on-surface">{cond.humidity}%</p>
            </div>
          </Card>
          <Card className="space-y-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-fixed text-primary">
              <Wind className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Wind</p>
              <p className="mt-1 font-sans text-3xl font-semibold text-on-surface">{cond.windSpeed} km/h</p>
            </div>
          </Card>
          <Card className="space-y-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-tertiary-fixed text-primary">
              <Thermometer className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Gefühlte Temperatur</p>
              <p className="mt-1 font-sans text-3xl font-semibold text-on-surface">{cond.temperature}°</p>
            </div>
          </Card>
        </section>

        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Hinweis für Imker</p>
              <h2 className="mt-1 font-sans text-3xl font-bold text-primary">Was du heute tun solltest</h2>
            </div>
          </div>

          <Card className="overflow-hidden p-0">
            <div className="border-l-4 border-l-primary bg-surface-container-low px-5 py-5">
              <div className="flex gap-4">
                <div className="mt-0.5 rounded-full bg-secondary-container p-3 text-primary">
                  <Flower2 className="h-5 w-5" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-sans text-xl font-semibold text-on-surface">Tracht: {cond.nectarFlow}</h3>
                  <p className="text-sm leading-6 text-on-surface-variant">{cond.recommendation}</p>
                </div>
              </div>
            </div>
          </Card>
        </section>

        <section className="space-y-4 pb-8">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Vorhersage</p>
            <h2 className="mt-1 font-sans text-3xl font-bold text-primary">Vorschau</h2>
          </div>

          <div className="space-y-3">
            {cond.forecast.map((day, index) => (
              <motion.div
                key={day.day}
                initial={{ opacity: 0, x: -18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.08 }}
              >
                <Card className="p-0">
                  <div className="flex items-center justify-between gap-3 px-4 py-4">
                    <div className="w-24">
                      <p className="font-semibold text-on-surface">{day.day}</p>
                      <p className="text-xs text-on-surface-variant">{day.icon}</p>
                    </div>
                    <div className="flex items-center justify-center">
                      {day.icon.includes("rain") ? (
                        <CloudRain className="h-5 w-5 text-primary" />
                      ) : (
                        <SunMedium className="h-5 w-5 text-tertiary-fixed-dim" />
                      )}
                    </div>
                    <div className="flex w-24 items-center justify-end gap-2">
                      <span className="font-semibold text-on-surface">{day.tempHigh}°</span>
                      <span className="text-on-surface-variant">{day.tempLow}°</span>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
