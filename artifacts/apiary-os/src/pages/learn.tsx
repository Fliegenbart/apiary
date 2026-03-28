import { useGetLearnContent } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { Badge, Card } from "@/components/ui";
import { BookOpen, CloudSun, Snowflake, Sprout, SunMedium } from "lucide-react";
import { motion } from "framer-motion";

const seasonalTips = [
  {
    title: "Frühjahrsfütterung",
    description: "Unterstütze das Wachstum des Volkes nach kalten Nächten.",
    icon: Sprout,
  },
  {
    title: "Varroa-Kontrollen",
    description: "Halte die Durchsichten kurz und regelmäßig.",
    icon: SunMedium,
  },
  {
    title: "Wintervorbereitung",
    description: "Bereite Vorräte und Schutz vor dem Frost vor.",
    icon: Snowflake,
  },
];

export default function Learn() {
  const { data: content, isLoading } = useGetLearnContent();

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  const featured = content?.[0];
  const rest = content?.slice(1) || [];
  const categories = [
    "Alle",
    ...new Set((content || []).map((item) => item.category).filter((category): category is string => Boolean(category))),
  ].slice(0, 5);

  return (
    <AppLayout>
      <div className="space-y-6 px-5 pt-6 pb-8">
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex h-14 w-14 items-center justify-center rounded-[1.5rem] bg-secondary-container text-primary shadow-[0_16px_32px_rgba(27,28,25,0.08)]">
              <BookOpen className="h-6 w-6" />
            </div>
            <Badge variant="outline">Wissensbereich</Badge>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Lernen</p>
            <h1 className="mt-2 font-sans text-4xl font-bold tracking-tight text-primary">Wissen für den Alltag</h1>
            <p className="mt-2 max-w-[22rem] text-balance text-sm leading-6 text-on-surface-variant">
              Schnelle Tipps und passende Aufgaben für deine nächste Durchsicht.
            </p>
          </div>
        </section>

        {featured && (
          <Card className="overflow-hidden p-0 shadow-[0_24px_60px_rgba(27,28,25,0.08)]">
            <div className="relative h-44 overflow-hidden bg-[linear-gradient(135deg,#1b3022_0%,#596156_55%,#ffba35_100%)]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.22),transparent_30%)]" />
              <div className="absolute bottom-4 left-4 right-4">
                <Badge className="bg-white/15 text-white" variant="outline">
                  Für heute wichtig
                </Badge>
              </div>
            </div>
            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between gap-3">
                <Badge variant="outline">{featured.category}</Badge>
                {featured.season ? <span className="text-sm font-medium text-on-surface-variant">{featured.season}</span> : null}
              </div>
              <h2 className="font-sans text-3xl font-semibold leading-tight text-on-surface">{featured.title}</h2>
              <p className="text-sm leading-6 text-on-surface-variant line-clamp-3">{featured.content}</p>
              <button className="text-sm font-semibold text-primary hover:underline">Öffnen →</button>
            </div>
          </Card>
        )}

        <section className="space-y-3">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Themen</p>
              <h2 className="mt-1 font-sans text-3xl font-bold text-primary">Themen</h2>
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map((category) => (
              <span
                key={category}
                className="whitespace-nowrap rounded-full bg-surface-container-low px-4 py-2 text-xs font-semibold text-on-surface-variant"
              >
                {category}
              </span>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Saisonale Tipps</p>
              <h2 className="mt-1 font-sans text-3xl font-bold text-primary">Heute dran</h2>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {seasonalTips.map((tip) => {
              const Icon = tip.icon;

              return (
                <Card key={tip.title} className="space-y-4 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary-container text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-sans text-lg font-semibold text-on-surface">{tip.title}</h3>
                    <p className="text-sm leading-6 text-on-surface-variant">{tip.description}</p>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="space-y-4 pb-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Artikel</p>
              <h2 className="mt-1 font-sans text-3xl font-bold text-primary">Artikel</h2>
            </div>
          </div>

          <div className="space-y-4">
            {rest.map((item, index) => {
              const icon = item.season === "Frühling" ? Sprout : item.season === "Winter" ? Snowflake : CloudSun;
              const Icon = icon;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.06 }}
                >
                  <Card className="overflow-hidden p-0">
                    <div className="relative h-36 bg-[linear-gradient(135deg,#f5f3ee_0%,#dde5d7_55%,#f0eee9_100%)]">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.55),transparent_28%)]" />
                      <div className="absolute left-4 top-4 rounded-full bg-white/80 p-3 text-primary shadow-sm backdrop-blur-md">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <div className="space-y-3 p-5">
                      <div className="flex items-center justify-between gap-3">
                        <Badge variant="outline">{item.category}</Badge>
                        {item.season ? <span className="text-sm text-on-surface-variant">{item.season}</span> : null}
                      </div>
                      <h3 className="font-sans text-2xl font-semibold leading-tight text-on-surface">{item.title}</h3>
                      <p className="text-sm leading-6 text-on-surface-variant line-clamp-3">{item.content}</p>
                      <button className="text-sm font-semibold text-primary hover:underline">Öffnen →</button>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
