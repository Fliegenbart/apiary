import { useGetLearnContent } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { Badge, Card, SectionHeader, PageLoader, HoneycombDecoration } from "@/components/ui";
import { BookOpen, CloudSun, Snowflake, Sprout, SunMedium } from "lucide-react";
import { motion } from "framer-motion";

const seasonalTips = [
  {
    title: "Frühjahrsfütterung",
    description: "Unterstütze das Wachstum des Volkes nach kalten Nächten.",
    icon: Sprout,
    tint: "bg-primary-fixed/30",
  },
  {
    title: "Varroa-Kontrollen",
    description: "Halte die Durchsichten kurz und regelmäßig.",
    icon: SunMedium,
    tint: "bg-tertiary-fixed/30",
  },
  {
    title: "Wintervorbereitung",
    description: "Bereite Vorräte und Schutz vor dem Frost vor.",
    icon: Snowflake,
    tint: "bg-surface-container-high/60",
  },
];

export default function Learn() {
  const { data: content, isLoading } = useGetLearnContent();

  if (isLoading) {
    return (
      <AppLayout>
        <PageLoader />
      </AppLayout>
    );
  }

  const featured = content?.[0];
  const rest = content?.slice(1) || [];
  const categories = [
    "Alle",
    ...new Set(
      (content || []).map((item) => item.category).filter((category): category is string => Boolean(category)),
    ),
  ].slice(0, 5);

  return (
    <AppLayout>
      <div className="space-y-6 px-5 pt-6 pb-8">
        {/* ── Clean text header ── */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-overline text-secondary">Saison</p>
          <h1 className="mt-2 text-display text-primary">Saison</h1>
          <p className="mt-2 max-w-[22rem] text-balance text-sm leading-6 text-on-surface-variant">
            Einfache Hinweise dazu, was in dieser Jahreszeit gerade typisch und sinnvoll ist.
          </p>
        </motion.section>

        {/* ── Featured article — full-bleed gradient ── */}
        {featured && (
          <motion.section
            className="relative -mx-5 overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="relative h-52 gradient-forest">
              <div className="absolute inset-0 honeycomb-bg opacity-[0.08]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <Badge className="bg-white/15 text-white border-white/20" variant="outline">
                  Aktuell
                </Badge>
                <h2 className="mt-3 font-sans text-3xl font-bold leading-tight text-white">
                  {featured.title}
                </h2>
              </div>
            </div>
            <div className="space-y-3 bg-surface-container-lowest px-6 py-5 border-b border-outline-variant/15">
              <div className="flex items-center justify-between gap-3">
                <Badge variant="outline">{featured.category}</Badge>
                {featured.season && (
                  <span className="text-sm font-medium text-on-surface-variant">{featured.season}</span>
                )}
              </div>
              <p className="text-sm leading-6 text-on-surface-variant line-clamp-3">{featured.content}</p>
            </div>
          </motion.section>
        )}

        {/* ── Category filters ── */}
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-5 px-5">
          {categories.map((category, i) => (
            <span
              key={category}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                i === 0
                  ? "bg-primary text-white shadow-sm"
                  : "bg-surface-container-low text-on-surface-variant"
              }`}
            >
              {category}
            </span>
          ))}
        </div>

        {/* ── Seasonal tips — horizontal scroll ── */}
        <section className="space-y-3">
          <SectionHeader overline="Typische Aufgaben" title="Aktuell wichtig" />

          <div className="flex gap-3 overflow-x-auto pb-2 -mx-5 px-5">
            {seasonalTips.map((tip) => {
              const Icon = tip.icon;
              return (
                <Card
                  key={tip.title}
                  className={`min-w-[200px] max-w-[220px] shrink-0 space-y-3 p-4 ${tip.tint}`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-container-lowest/80 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-sans text-base font-semibold text-on-surface">{tip.title}</h3>
                    <p className="text-xs leading-5 text-on-surface-variant">{tip.description}</p>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* ── Article list — compact style ── */}
        <section className="space-y-4 pb-8">
          <SectionHeader overline="Wenn du mehr wissen willst" title="Weiterlesen" />

          <div className="space-y-3">
            {rest.map((item, index) => {
              const icon =
                item.season === "Frühling" ? Sprout : item.season === "Winter" ? Snowflake : CloudSun;
              const Icon = icon;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="flex items-start gap-4 p-4">
                    {/* Colored thumbnail */}
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl gradient-sage">
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" size="sm">
                          {item.category}
                        </Badge>
                        {item.season && (
                          <span className="text-xs text-on-surface-variant">{item.season}</span>
                        )}
                      </div>
                      <h3 className="font-sans text-lg font-semibold leading-tight text-on-surface line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-xs leading-5 text-on-surface-variant line-clamp-2">{item.content}</p>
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
