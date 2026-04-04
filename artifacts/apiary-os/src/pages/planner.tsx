import { useEffect, useMemo, useState } from "react";
import {
  getListAllTreatmentsQueryKey,
  getListHiveTreatmentsQueryKey,
  getListHivesQueryKey,
  getListNotesQueryKey,
  getListRecentNotesQueryKey,
  useCreateNote,
  useCreateTreatment,
  useGetConditions,
  useListAllTreatments,
  useListHives,
  useUpdateTreatment,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, LayoutGroup } from "framer-motion";
import { AppLayout } from "@/components/layout";
import { buildCheckSummary, deriveCheckOutcome } from "@/lib/check-in";
import { deriveMicroclimateStatus, deriveUrbanSwarmAlert } from "@/lib/urban-insights";
import { cn, formatDate } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Badge, Button, Card, EmptyState, PageLoader, SectionHeader, Textarea } from "@/components/ui";
import { AlertTriangle, Calendar as CalendarIcon, CheckCircle2, Leaf, Sparkles } from "lucide-react";

type QuickCheckDraft = {
  hiveId: string;
  brood: string;
  queenSeen: string;
  food: string;
  swarmCells: string;
  mood: string;
  note: string;
};

const DEFAULT_CHECK: QuickCheckDraft = {
  hiveId: "",
  brood: "unauffällig",
  queenSeen: "ja",
  food: "genug",
  swarmCells: "keine",
  mood: "ruhig",
  note: "",
};

const BROOD_OPTIONS = ["unauffällig", "wenig", "auffällig"] as const;
const QUEEN_OPTIONS = ["ja", "nein", "unsicher"] as const;
const FOOD_OPTIONS = ["genug", "beobachten", "knapp"] as const;
const SWARM_OPTIONS = ["keine", "einzelne", "mehrere"] as const;
const MOOD_OPTIONS = ["ruhig", "nervös", "sehr aktiv"] as const;

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly (string | { value: string; label: string })[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="ml-1 text-overline text-secondary">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-transparent bg-surface-container-high px-4 py-3.5 text-sm text-on-surface shadow-sm outline-none transition-all focus:bg-surface-container-lowest focus:ring-1 focus:ring-outline-variant/70"
      >
        {options.map((option) => (
          <option
            key={typeof option === "string" ? option : option.value}
            value={typeof option === "string" ? option : option.value}
          >
            {typeof option === "string" ? option : option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function Planner() {
  const { data: hives, isLoading: hivesLoading } = useListHives();
  const { data: treatments, isLoading: treatmentsLoading } = useListAllTreatments();
  const { data: conditions } = useGetConditions();
  const createNote = useCreateNote();
  const createTreatment = useCreateTreatment();
  const updateTreatment = useUpdateTreatment();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [filter, setFilter] = useState<"Geplant" | "Erledigt">("Geplant");
  const [draft, setDraft] = useState<QuickCheckDraft>(DEFAULT_CHECK);

  const hiveList = Array.isArray(hives) ? hives : [];

  useEffect(() => {
    if (!draft.hiveId && hiveList[0]?.id) {
      setDraft((current) => ({ ...current, hiveId: String(hiveList[0]?.id ?? "") }));
    }
  }, [draft.hiveId, hiveList]);

  const selectedHive = hiveList.find((hive) => String(hive.id) === draft.hiveId);
  const outcome = useMemo(
    () =>
      deriveCheckOutcome({
        brood: draft.brood,
        queenSeen: draft.queenSeen,
        food: draft.food,
        swarmCells: draft.swarmCells,
        mood: draft.mood,
      }),
    [draft.brood, draft.food, draft.mood, draft.queenSeen, draft.swarmCells],
  );
  const urbanSwarm = useMemo(
    () =>
      deriveUrbanSwarmAlert({
        hive: selectedHive ?? {},
        check: {
          swarmCells: draft.swarmCells,
          mood: draft.mood,
        },
      }),
    [draft.mood, draft.swarmCells, selectedHive],
  );
  const microclimate = useMemo(
    () => deriveMicroclimateStatus(selectedHive ?? {}, conditions ?? {}),
    [conditions, selectedHive],
  );

  const plannedCount = treatments?.filter((t) => t.status === "Geplant")?.length || 0;
  const completedCount = treatments?.filter((t) => t.status === "Erledigt")?.length || 0;
  const filtered = treatments?.filter((t) => t.status === filter) || [];

  const handleComplete = async (id: number) => {
    await updateTreatment.mutateAsync({
      treatmentId: id,
      data: { status: "Erledigt", completedDate: new Date().toISOString() },
    });
    await queryClient.invalidateQueries({ queryKey: getListAllTreatmentsQueryKey() });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const hiveId = Number.parseInt(draft.hiveId, 10);

    if (!Number.isFinite(hiveId)) {
      toast({
        title: "Bitte zuerst ein Volk auswählen",
        description: "Dann kann ich den Schnellcheck sauber speichern.",
      });
      return;
    }

    const summary = buildCheckSummary(draft);
    const followUpDays = Math.min(outcome.followUpDays, urbanSwarm.followUpDays);
    const followUp = new Date();
    followUp.setDate(followUp.getDate() + followUpDays);

    await createNote.mutateAsync({
      hiveId,
      data: {
        type: "Check",
        content: `${summary} | Urban: ${urbanSwarm.message}`,
      },
    });

    await createTreatment.mutateAsync({
      hiveId,
      data: {
        type: "Nachkontrolle",
        product: selectedHive?.name ?? null,
        dosage: `In ${followUpDays} Tagen kurz wieder prüfen`,
        status: "Geplant",
        plannedDate: followUp.toISOString(),
        notes: `${outcome.nextStep} ${urbanSwarm.message}`,
      },
    });

    await Promise.all([
      queryClient.invalidateQueries({ queryKey: getListAllTreatmentsQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getListHivesQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getListRecentNotesQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getListNotesQueryKey(hiveId) }),
      queryClient.invalidateQueries({ queryKey: getListHiveTreatmentsQueryKey(hiveId) }),
    ]);

    setDraft((current) => ({ ...DEFAULT_CHECK, hiveId: current.hiveId }));
    toast({
      title: "Check gespeichert",
      description: `${outcome.nextStep} ${urbanSwarm.message}`,
    });
  };

  if (hivesLoading || treatmentsLoading) {
    return (
      <AppLayout>
        <PageLoader />
      </AppLayout>
    );
  }

  if (hiveList.length === 0) {
    return (
      <AppLayout>
        <div className="space-y-6 px-5 pt-6 pb-8">
          <EmptyState
            icon={Leaf}
            title="Lege zuerst ein Volk an"
            description="Sobald ein Volk angelegt ist, kannst du hier deinen Schnellcheck direkt speichern."
          />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6 px-5 pt-6 pb-8">
        <motion.section
          className="space-y-3"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-overline text-secondary">Am Stand schnell festhalten</p>
              <h1 className="mt-2 text-display text-primary">Checks</h1>
              <p className="mt-2 max-w-[20rem] text-sm leading-6 text-on-surface-variant">
                Ein kurzer Check reicht oft schon. Danach zeigt dir SummSumm direkt den nächsten sinnvollen Schritt.
              </p>
            </div>
            <Badge variant="gold" size="lg">
              {plannedCount} offen
            </Badge>
          </div>
        </motion.section>

        <section className="space-y-4">
          <SectionHeader overline="Schnellcheck" title="Jetzt erfassen" />

          <Card variant="elevated" className="space-y-5 p-5">
            <form className="space-y-4" onSubmit={handleSubmit}>
              <SelectField
                label="Volk"
                value={draft.hiveId}
                options={hiveList.map((hive) => ({
                  value: String(hive.id),
                  label: `${hive.name} · ${hive.location}`,
                }))}
                onChange={(value) => setDraft((current) => ({ ...current, hiveId: value }))}
              />

              {selectedHive && (
                <div className="rounded-[1.4rem] bg-surface-container-low px-4 py-4 text-sm text-on-surface-variant">
                  <p className="font-semibold text-on-surface">{selectedHive.name}</p>
                  <p className="mt-1">{selectedHive.location}</p>
                  <p className="mt-2 text-xs">
                    Letzte Durchsicht: {selectedHive.lastInspection ? formatDate(selectedHive.lastInspection) : "Noch kein Check"}
                  </p>
                  <p className="mt-2 text-xs">
                    Standort heute: {microclimate.summary}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <SelectField
                  label="Brut"
                  value={draft.brood}
                  options={BROOD_OPTIONS}
                  onChange={(value) => setDraft((current) => ({ ...current, brood: value }))}
                />
                <SelectField
                  label="Königin gesehen?"
                  value={draft.queenSeen}
                  options={QUEEN_OPTIONS}
                  onChange={(value) => setDraft((current) => ({ ...current, queenSeen: value }))}
                />
                <SelectField
                  label="Futter"
                  value={draft.food}
                  options={FOOD_OPTIONS}
                  onChange={(value) => setDraft((current) => ({ ...current, food: value }))}
                />
                <SelectField
                  label="Schwarmzellen"
                  value={draft.swarmCells}
                  options={SWARM_OPTIONS}
                  onChange={(value) => setDraft((current) => ({ ...current, swarmCells: value }))}
                />
              </div>

              <SelectField
                label="Stimmung"
                value={draft.mood}
                options={MOOD_OPTIONS}
                onChange={(value) => setDraft((current) => ({ ...current, mood: value }))}
              />

              <Textarea
                label="Freie Notiz"
                placeholder="Zum Beispiel: viel Pollen, ruhiger Flug, Wasserstelle gut angenommen."
                rows={4}
                value={draft.note}
                onChange={(event) => setDraft((current) => ({ ...current, note: event.target.value }))}
              />

              <Button
                type="submit"
                size="lg"
                isLoading={createNote.isPending || createTreatment.isPending}
              >
                Check speichern
              </Button>
            </form>
          </Card>

          <Card variant={outcome.tone === "alert" ? "warm" : "glass"} className="space-y-3 p-5">
            <div className="flex items-center gap-2">
              {outcome.tone === "alert" ? (
                <AlertTriangle className="h-4 w-4 text-accent" />
              ) : (
                <Sparkles className="h-4 w-4 text-accent" />
              )}
              <p className="font-semibold text-on-surface">So wirkt dein Check</p>
            </div>
            <p className="text-sm leading-6 text-on-surface-variant">{outcome.nextStep}</p>
            <p className="text-xs text-on-surface-variant/80">
              Beim Speichern wird automatisch eine Nachkontrolle in{" "}
              {Math.min(outcome.followUpDays, urbanSwarm.followUpDays)} Tagen angelegt.
            </p>
          </Card>

          <Card
            variant={
              urbanSwarm.level === "red"
                ? "warm"
                : urbanSwarm.level === "yellow"
                  ? "filled"
                  : "glass"
            }
            className="space-y-3 p-5"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-accent" />
              <p className="font-semibold text-on-surface">Urbaner Schwarmblick</p>
            </div>
            <p className="font-sans text-xl font-semibold text-on-surface">{urbanSwarm.title}</p>
            <p className="text-sm leading-6 text-on-surface-variant">{urbanSwarm.message}</p>
            <p className="text-xs text-on-surface-variant/80">
              Wenn der Standort sensibel ist, zieht SummSumm die Nachkontrolle bewusst vor.
            </p>
          </Card>
        </section>

        <section className="space-y-4">
          <SectionHeader
            overline="Danach"
            title="Nächste Schritte"
            action={
              <div className="flex items-center gap-2">
                <Badge variant="outline">{plannedCount} offen</Badge>
                <Badge variant="sage">{completedCount} erledigt</Badge>
              </div>
            }
          />

          <LayoutGroup>
            <div className="relative flex gap-1 rounded-full bg-surface-container-low p-1 shadow-[0_12px_30px_rgba(27,28,25,0.05)]">
              {(["Geplant", "Erledigt"] as const).map((value) => {
                const active = filter === value;
                return (
                  <button
                    key={value}
                    onClick={() => setFilter(value)}
                    className={cn(
                      "relative z-10 flex-1 rounded-full px-4 py-3 text-sm font-semibold transition-colors",
                      active ? "text-on-surface" : "text-on-surface-variant hover:text-on-surface",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="planner-tab"
                        className="absolute inset-0 rounded-full bg-surface-container-lowest shadow-sm"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10">{value === "Geplant" ? "Offen" : "Erledigt"}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          {filtered.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title={filter === "Geplant" ? "Im Moment ist nichts offen" : "Noch nichts erledigt"}
              description={
                filter === "Geplant"
                  ? "Nach deinem nächsten Check erscheinen die geplanten Nachkontrollen hier."
                  : "Erledigte Nachkontrollen sammeln sich hier."
              }
            />
          ) : (
            <div className="space-y-4">
              {filtered.map((treatment, index) => {
                const isCompleted = treatment.status === "Erledigt";
                return (
                  <motion.div
                    key={treatment.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card
                      className={cn(
                        "relative overflow-hidden border-l-4 p-0",
                        isCompleted ? "border-l-secondary opacity-75" : "border-l-accent",
                      )}
                    >
                      <div className="space-y-4 p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <Badge variant="outline" className="bg-surface-container-low">
                              {treatment.hiveName || "Volk"}
                            </Badge>
                            <h3 className="mt-3 font-sans text-2xl font-semibold leading-tight text-on-surface">
                              {treatment.type}
                            </h3>
                          </div>
                          <Badge variant={isCompleted ? "sage" : "gold"}>{treatment.status}</Badge>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-on-surface-variant">
                          <span className="flex items-center gap-1.5">
                            <CalendarIcon className="h-3.5 w-3.5 text-accent" />
                            {formatDate(treatment.plannedDate)}
                          </span>
                        </div>

                        {treatment.notes && (
                          <p className="text-sm leading-6 text-on-surface-variant">{treatment.notes}</p>
                        )}
                      </div>

                      {filter === "Geplant" && (
                        <div className="flex justify-end border-t border-outline-variant/15 bg-surface-container-low/40 px-5 py-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleComplete(treatment.id)}
                            isLoading={updateTreatment.isPending}
                          >
                            <CheckCircle2 className="h-4 w-4 text-primary" />
                            Erledigt
                          </Button>
                        </div>
                      )}
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
