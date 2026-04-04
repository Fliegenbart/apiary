import { Link } from "wouter";
import {
  useGetConditions,
  useGetLearnContent,
  useGetMe,
  useListAllTreatments,
  useListHives,
  useListRecentNotes,
} from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageLoader,
  SectionHeader,
} from "@/components/ui";
import { deriveMicroclimateStatus, deriveUrbanSiteProfile } from "@/lib/urban-insights";
import { formatDate, formatDateTime } from "@/lib/utils";
import {
  ArrowRight,
  Compass,
  Camera,
  CheckCircle2,
  CloudSun,
  Leaf,
  NotebookPen,
  Sparkles,
  SunMedium,
} from "lucide-react";

function getGreeting(hour: number) {
  if (hour < 11) return "Guten Morgen";
  if (hour < 17) return "Guten Tag";
  return "Guten Abend";
}

export default function Dashboard() {
  const { data: user } = useGetMe();
  const { data: hives, isLoading: hivesLoading } = useListHives();
  const { data: conditions, isLoading: conditionsLoading } = useGetConditions();
  const { data: treatments } = useListAllTreatments();
  const { data: learnContent } = useGetLearnContent();
  const { data: recentNotes } = useListRecentNotes();

  const hiveList = Array.isArray(hives) ? hives : [];
  const firstHive = hiveList[0];
  const openTreatments =
    treatments?.filter((treatment) => treatment.status !== "Erledigt").slice(0, 3) ?? [];
  const urgentHives = hiveList.filter((hive) => {
    if (!hive.lastInspection) return true;
    return new Date(hive.lastInspection).getTime() < Date.now() - 14 * 24 * 60 * 60 * 1000;
  });
  const learnItem = learnContent?.[0];
  const cityHive =
    hiveList.find((hive) => hive.neighborNotes || hive.sensitiveArea || hive.siteType) ?? firstHive;
  const firstName = user?.name?.split(" ")[0] || "du";
  const greeting = getGreeting(new Date().getHours());
  const rooftopCount = hiveList.filter((hive) => hive.siteType === "Dach").length;
  const noteHiveMap = new Map(hiveList.map((hive) => [hive.id, hive.name]));
  const latestNote = recentNotes?.[0];
  const cityHiveSiteProfile = cityHive ? deriveUrbanSiteProfile(cityHive) : null;
  const cityHiveMicroclimate = cityHive ? deriveMicroclimateStatus(cityHive, conditions ?? {}) : null;
  const nextStepText = urgentHives[0]
    ? `Starte am besten mit ${urgentHives[0].name}. Dort fehlt ein frischer Eintrag.`
    : openTreatments[0]
      ? `${openTreatments[0].type} bei ${openTreatments[0].hiveName || "deinem Volk"} ist der nächste gute Schritt.`
      : conditions?.recommendation ||
        "Heute reicht oft ein kurzer Blick auf Wetter, Volk und den letzten Eintrag.";

  if (hivesLoading || conditionsLoading) {
    return (
      <AppLayout>
        <PageLoader />
      </AppLayout>
    );
  }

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
              <p className="text-overline text-secondary">{greeting}</p>
              <h1 className="mt-2 text-display text-primary">{firstName}</h1>
              <p className="mt-2 max-w-[19rem] text-sm leading-6 text-on-surface-variant">
                {conditions?.recommendation ||
                  "Heute reicht oft ein kurzer Blick aufs Volk, aufs Wetter und auf die nächsten Aufgaben."}
              </p>
            </div>
            <Badge variant="gold" size="lg">
              Heute
            </Badge>
          </div>

          <Card className="overflow-hidden p-0">
            <div className="gradient-dawn relative px-5 py-6">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.35),transparent_42%)]" />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-overline text-on-surface/55">Heute draußen</p>
                  <div className="mt-2 flex items-end gap-3">
                    <span className="font-sans text-6xl font-semibold tracking-[-0.05em] text-on-surface">
                      {conditions?.temperature ?? "--"}°
                    </span>
                    <CloudSun className="mb-2 h-6 w-6 text-on-surface/60" />
                  </div>
                  <p className="mt-2 text-sm font-medium text-on-surface/70">
                    {conditions?.description || "Ruhig und klar"}
                  </p>
                </div>
                <div className="rounded-full bg-surface-container-low px-3 py-2 text-xs font-semibold text-on-surface shadow-sm">
                  {conditions?.nectarFlow || "Tracht"}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-px bg-outline-variant/10">
              <div className="bg-surface-container-lowest px-4 py-4">
                <p className="text-overline text-secondary">Völker</p>
                <p className="mt-1 font-sans text-2xl font-semibold text-on-surface">{hiveList.length}</p>
              </div>
              <div className="bg-surface-container-lowest px-4 py-4">
                <p className="text-overline text-secondary">Checks</p>
                <p className="mt-1 font-sans text-2xl font-semibold text-on-surface">{openTreatments.length}</p>
              </div>
              <div className="bg-surface-container-lowest px-4 py-4">
                <p className="text-overline text-secondary">Dächer</p>
                <p className="mt-1 font-sans text-2xl font-semibold text-on-surface">{rooftopCount}</p>
              </div>
            </div>
          </Card>
        </motion.section>

        <section className="space-y-4">
          <SectionHeader overline="Heute zuerst" title="So kommst du rein" />

          <Card variant="glass" className="space-y-3 p-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" />
              <p className="font-semibold text-on-surface">Nächster sinnvoller Schritt</p>
            </div>
            <p className="text-sm leading-6 text-on-surface-variant">{nextStepText}</p>
            {latestNote && (
              <p className="text-xs text-on-surface-variant/80">
                Letzter Eintrag: {noteHiveMap.get(latestNote.hiveId) || "Volk"} · {formatDateTime(latestNote.createdAt)}
              </p>
            )}
          </Card>

          {cityHive && cityHiveSiteProfile && cityHiveMicroclimate && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Card
                variant={
                  cityHiveSiteProfile.level === "high"
                    ? "warm"
                    : cityHiveSiteProfile.level === "medium"
                      ? "filled"
                      : "glass"
                }
                className="space-y-3 p-5"
              >
                <div className="flex items-center gap-2">
                  <Compass className="h-4 w-4 text-primary" />
                  <p className="font-semibold text-on-surface">Urbanes Risiko heute</p>
                </div>
                <p className="font-sans text-xl font-semibold text-on-surface">
                  {cityHive.name} · {cityHiveSiteProfile.title}
                </p>
                <p className="text-sm leading-6 text-on-surface-variant">{cityHiveSiteProfile.summary}</p>
              </Card>

              <Card
                variant={
                  cityHiveMicroclimate.level === "high"
                    ? "warm"
                    : cityHiveMicroclimate.level === "medium"
                      ? "filled"
                      : "glass"
                }
                className="space-y-3 p-5"
              >
                <div className="flex items-center gap-2">
                  <SunMedium className="h-4 w-4 text-accent" />
                  <p className="font-semibold text-on-surface">Mikroklima heute</p>
                </div>
                <p className="text-sm leading-6 text-on-surface-variant">{cityHiveMicroclimate.summary}</p>
                <Link href={`/hives/${cityHive.id}`} className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                  Zum Standort
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Card>
            </div>
          )}

          {firstHive ? (
            <div className="grid grid-cols-3 gap-3">
              <Link href="/planner" className="block">
                <Card className="space-y-3 p-4">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-semibold text-on-surface">Check</p>
                    <p className="mt-1 text-xs leading-5 text-on-surface-variant">Schnell erfassen.</p>
                  </div>
                </Card>
              </Link>
              <Link href="/hives" className="block">
                <Card className="space-y-3 p-4">
                  <Leaf className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-semibold text-on-surface">Völker</p>
                    <p className="mt-1 text-xs leading-5 text-on-surface-variant">Alle ansehen.</p>
                  </div>
                </Card>
              </Link>
              <Link href={`/hives/${firstHive.id}?tab=media`} className="block">
                <Card className="space-y-3 p-4">
                  <Camera className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-semibold text-on-surface">Foto</p>
                    <p className="mt-1 text-xs leading-5 text-on-surface-variant">Schnell dokumentieren.</p>
                  </div>
                </Card>
              </Link>
            </div>
          ) : (
            <EmptyState
              icon={Leaf}
              title="Noch kein Volk angelegt"
              description="Lege dein erstes Volk an. Dann siehst du hier, was heute wichtig ist."
              action={
                <Link href="/hives">
                  <Button size="lg">Zu den Völkern</Button>
                </Link>
              }
            />
          )}
        </section>

        <section className="space-y-4">
          <SectionHeader overline="Heute wichtig" title="Was ansteht" />

          <div className="space-y-3">
            <Card variant="warm" className="space-y-3 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-accent" />
                  <p className="font-semibold text-on-surface">Völker ohne aktuellen Eintrag</p>
                </div>
                <Badge variant="gold">{urgentHives.length}</Badge>
              </div>
              {urgentHives.length === 0 ? (
                <p className="text-sm leading-6 text-on-surface-variant">Heute ist nichts dringend.</p>
              ) : (
                <div className="space-y-2">
                  {urgentHives.slice(0, 3).map((hive) => (
                    <Link key={hive.id} href={`/hives/${hive.id}`} className="block">
                      <div className="flex items-center justify-between gap-3 rounded-[1.2rem] bg-surface-container-lowest px-4 py-3">
                        <div>
                          <p className="font-medium text-on-surface">{hive.name}</p>
                          <p className="text-xs text-on-surface-variant">
                            {hive.lastInspection
                              ? `Zuletzt eingetragen: ${formatDate(hive.lastInspection)}`
                              : "Noch kein Eintrag"}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-on-surface-variant/50" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </Card>

            <Card className="space-y-3 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  <p className="font-semibold text-on-surface">Nächste Checks</p>
                </div>
                <Badge variant="outline">{openTreatments.length}</Badge>
              </div>
              {openTreatments.length === 0 ? (
                <p className="text-sm leading-6 text-on-surface-variant">
                  Im Moment ist nichts offen.
                </p>
              ) : (
                <div className="space-y-2">
                  {openTreatments.map((treatment) => (
                    <Link key={treatment.id} href="/planner" className="block">
                      <div className="flex items-center justify-between gap-3 rounded-[1.2rem] bg-surface-container-low px-4 py-3">
                        <div>
                          <p className="font-medium text-on-surface">{treatment.type}</p>
                          <p className="text-xs text-on-surface-variant">
                            {treatment.hiveName || "Volk"} · {formatDate(treatment.plannedDate)}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-on-surface-variant/50" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </section>

        <section className="space-y-4">
          <SectionHeader overline="Zuletzt notiert" title="Notizen" />

          {recentNotes && recentNotes.length > 0 ? (
            <div className="space-y-3">
              {recentNotes.map((note) => (
                <Card key={note.id} className="space-y-2 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <Badge variant="outline">{note.type}</Badge>
                    <span className="text-xs text-on-surface-variant">{formatDateTime(note.createdAt)}</span>
                  </div>
                  <p className="text-sm leading-6 text-on-surface">{note.content}</p>
                  <p className="text-xs text-on-surface-variant">
                    {noteHiveMap.get(note.hiveId) || "Volk"}
                  </p>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={NotebookPen}
              title="Noch nichts notiert"
              description="Der erste Eintrag erscheint hier, sobald du etwas notierst."
            />
          )}
        </section>

        <section className="space-y-4 pb-8">
          <SectionHeader overline="Stadt & Saison" title="Was gerade passt" />

          <div className="space-y-3">
            <Card variant="glass" className="space-y-3 p-5">
              <div className="flex items-center gap-2">
                <SunMedium className="h-4 w-4 text-accent" />
                <p className="font-semibold text-on-surface">Saisonhinweis</p>
              </div>
              <p className="font-sans text-xl font-semibold text-on-surface">
                {learnItem?.title || "Heute reicht ein kurzer Check"}
              </p>
              <p className="text-sm leading-6 text-on-surface-variant">
                {learnItem?.content ||
                  "Bei guten Bedingungen reichen oft ein kurzer Check und ein klarer Eintrag."}
              </p>
              <Link href="/learn" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                Mehr dazu
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Card>

            <Card className="space-y-3 p-5">
              <div className="flex items-center gap-2">
                <CloudSun className="h-4 w-4 text-primary" />
                <p className="font-semibold text-on-surface">Standort</p>
              </div>
              <p className="font-sans text-xl font-semibold text-on-surface">
                {cityHive?.siteType ? cityHive.siteType : "Standort noch nicht beschrieben"}
              </p>
              <p className="text-sm leading-6 text-on-surface-variant">
                {cityHive?.neighborNotes ||
                  cityHive?.sensitiveArea ||
                  "Hier kannst du Hinweise zum Umfeld und zu sensiblen Bereichen festhalten."}
              </p>
              <Link href="/community" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                Zum Umfeld
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Card>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
