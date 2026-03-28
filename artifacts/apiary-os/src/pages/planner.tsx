import { useState } from "react";
import { useListAllTreatments, useUpdateTreatment, getListAllTreatmentsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout";
import { Card, Badge, Button } from "@/components/ui";
import { Beaker, Calendar as CalendarIcon, CheckCircle2, Sparkles } from "lucide-react";
import { formatDate, cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function Planner() {
  const { data: treatments, isLoading } = useListAllTreatments();
  const updateTreatment = useUpdateTreatment();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<"Geplant" | "Erledigt">("Geplant");

  const handleComplete = async (id: number) => {
    await updateTreatment.mutateAsync({
      treatmentId: id,
      data: { status: "Erledigt", completedDate: new Date().toISOString() },
    });
    queryClient.invalidateQueries({ queryKey: getListAllTreatmentsQueryKey() });
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  const plannedCount = treatments?.filter((t) => t.status === "Geplant")?.length || 0;
  const completedCount = treatments?.filter((t) => t.status === "Erledigt")?.length || 0;
  const filtered = treatments?.filter((t) => t.status === filter) || [];

  return (
    <AppLayout>
      <div className="space-y-6 px-5 pt-6">
        <section className="relative overflow-hidden rounded-[2rem] bg-primary-container p-6 text-white shadow-[0_24px_60px_rgba(6,27,14,0.22)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,186,53,0.18),transparent_26%)]" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/65">Behandlungsplaner</p>
              <h1 className="mt-3 font-sans text-4xl font-bold tracking-tight text-white">Behandlungen im Blick</h1>
              <p className="mt-2 max-w-[18rem] text-sm leading-6 text-white/80">
                Sieh sofort, was noch offen ist und was schon erledigt wurde.
              </p>
            </div>
            <div className="rounded-full bg-white/10 p-3 text-tertiary-fixed-dim backdrop-blur-md">
              <Sparkles className="h-5 w-5" />
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Card className="border-white/10 bg-white/10 p-4 text-white shadow-none backdrop-blur-md">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/65">Geplant</p>
              <p className="mt-2 font-sans text-4xl font-semibold">{plannedCount}</p>
              <p className="mt-1 text-sm text-white/75">Behandlungen, die noch ausstehen</p>
            </Card>
            <Card className="border-white/10 bg-white/10 p-4 text-white shadow-none backdrop-blur-md">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/65">Erledigt</p>
              <p className="mt-2 font-sans text-4xl font-semibold">{completedCount}</p>
              <p className="mt-1 text-sm text-white/75">Schon abgeschlossene Behandlungen</p>
            </Card>
          </div>
        </section>

        <div className="rounded-[1.75rem] bg-surface-container-low p-1 shadow-[0_12px_30px_rgba(27,28,25,0.05)]">
          <div className="grid grid-cols-2 gap-1">
            {["Geplant", "Erledigt"].map((value) => {
              const active = filter === value;

              return (
                <button
                  key={value}
                  onClick={() => setFilter(value as "Geplant" | "Erledigt")}
                  className={cn(
                    "rounded-[1.5rem] px-4 py-3 text-sm font-semibold transition-all",
                    active
                      ? "bg-surface-container-lowest text-on-surface shadow-[0_12px_25px_rgba(27,28,25,0.08)]"
                      : "text-on-surface-variant hover:text-on-surface",
                  )}
                >
                  {value}
                </button>
              );
            })}
          </div>
        </div>

        <section className="space-y-4 pb-8">
          {filtered.length === 0 ? (
            <Card className="space-y-5 px-6 py-10 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.75rem] bg-secondary-container text-primary">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-sans text-2xl font-semibold text-on-surface">
                  {filter === "Geplant" ? "Nichts offen" : "Noch nichts erledigt"}
                  </h3>
                  <p className="text-sm leading-6 text-on-surface-variant">
                  {filter === "Geplant"
                    ? "Im Moment ist keine Behandlung offen."
                    : "Sobald du etwas abschließt, erscheint es hier."}
                  </p>
                </div>
              </Card>
            ) : (
            filtered.map((treatment, index) => (
              <motion.div
                key={treatment.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="overflow-hidden p-0">
                  <div className="space-y-4 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Badge variant="outline" className="bg-surface-container-low">
                            {treatment.hiveName || "Unbekanntes Volk"}
                          </Badge>
                        <h3 className="mt-3 font-sans text-2xl font-semibold leading-tight text-on-surface">
                          {treatment.type}
                        </h3>
                      </div>
                      {filter === "Erledigt" ? <Badge variant="success">Erledigt</Badge> : <Badge variant="warning">Anstehend</Badge>}
                    </div>

                      <div className="grid gap-3 rounded-[1.5rem] bg-surface-container-low px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary-container text-primary">
                            <Beaker className="h-4 w-4" />
                          </div>
                          <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Mittel</p>
                          <p className="font-semibold text-on-surface">{treatment.product || "Kein Produkt"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-fixed text-primary">
                            <CalendarIcon className="h-4 w-4" />
                          </div>
                          <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Termin</p>
                          <p className="font-semibold text-on-surface">{formatDate(treatment.plannedDate)}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-on-surface-variant">
                          {treatment.dosage ? `Menge: ${treatment.dosage}` : "Keine Mengenangabe vorhanden."}
                          </p>
                          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-secondary">{treatment.status}</span>
                        </div>
                      </div>
                  </div>

                  {filter === "Geplant" && (
                    <div className="flex justify-end bg-surface-container-low px-5 py-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleComplete(treatment.id)}
                        isLoading={updateTreatment.isPending}
                        className="bg-surface-container-lowest"
                      >
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                        Als erledigt markieren
                      </Button>
                    </div>
                  )}
                </Card>
              </motion.div>
            ))
          )}
        </section>
      </div>
    </AppLayout>
  );
}
