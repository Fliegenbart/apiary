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
import { formatDate, formatDateTime } from "@/lib/utils";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  CloudSun,
  Leaf,
  Mic,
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
                  "Heute reicht oft schon ein kurzer Blick: aufs Volk, aufs Wetter und auf das, was als Nächstes dran ist."}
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
          <SectionHeader overline="Schnell festhalten" title="Direkt notieren" />

          {firstHive ? (
            <div className="grid grid-cols-3 gap-3">
              <Link href={`/hives/${firstHive.id}?tab=logbuch&compose=note`} className="block">
                <Card className="space-y-3 p-4">
                  <NotebookPen className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-semibold text-on-surface">Notiz</p>
                    <p className="mt-1 text-xs leading-5 text-on-surface-variant">Kurz notieren.</p>
                  </div>
                </Card>
              </Link>
              <Link href={`/hives/${firstHive.id}?tab=media`} className="block">
                <Card className="space-y-3 p-4">
                  <Camera className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-semibold text-on-surface">Foto</p>
                    <p className="mt-1 text-xs leading-5 text-on-surface-variant">Ein Bild für später.</p>
                  </div>
                </Card>
              </Link>
              <Link href={`/hives/${firstHive.id}?tab=voice`} className="block">
                <Card className="space-y-3 p-4">
                  <Mic className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-semibold text-on-surface">Audio</p>
                    <p className="mt-1 text-xs leading-5 text-on-surface-variant">Kurz einsprechen.</p>
                  </div>
                </Card>
              </Link>
            </div>
          ) : (
            <EmptyState
              icon={Leaf}
              title="Noch kein Volk angelegt"
              description="Lege dein erstes Volk an, dann wird aus Heute ein echter Startpunkt."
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
                  <p className="font-semibold text-on-surface">Völker mit offenem Blick</p>
                </div>
                <Badge variant="gold">{urgentHives.length}</Badge>
              </div>
              {urgentHives.length === 0 ? (
                <p className="text-sm leading-6 text-on-surface-variant">
                  Heute ist nichts dringend. Wenn du willst, ist das ein guter Moment für einen kurzen Eintrag.
                </p>
              ) : (
                <div className="space-y-2">
                  {urgentHives.slice(0, 3).map((hive) => (
                    <Link key={hive.id} href={`/hives/${hive.id}`} className="block">
                      <div className="flex items-center justify-between gap-3 rounded-[1.2rem] bg-surface-container-lowest px-4 py-3">
                        <div>
                          <p className="font-medium text-on-surface">{hive.name}</p>
                          <p className="text-xs text-on-surface-variant">
                            {hive.lastInspection
                              ? `Zuletzt notiert: ${formatDate(hive.lastInspection)}`
                              : "Noch keine Durchsicht gespeichert"}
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
                  Im Moment ist nichts offen. Gut so.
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
              description="Ein kurzer Satz reicht oft schon, damit der Tag später wieder greifbar wird."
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
                {learnItem?.title || "Heute reicht oft ein kurzer Blick"}
              </p>
              <p className="text-sm leading-6 text-on-surface-variant">
                {learnItem?.content ||
                  "Wenn die Bedingungen freundlich sind, helfen ein kurzer Blick und ein klarer Eintrag oft mehr als zu viel auf einmal."}
              </p>
              <Link href="/learn" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                Mehr aus der Saison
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
                  "Hier kannst du Wege, Nachbarschaft und sensible Stellen am Standort festhalten."}
              </p>
              <Link href="/community" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                Zur Nachbarschaft
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Card>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
