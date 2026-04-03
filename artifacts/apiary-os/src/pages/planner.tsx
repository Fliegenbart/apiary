import { useState } from "react";
import {
  useListAllTreatments,
  useUpdateTreatment,
  getListAllTreatmentsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout";
import { Card, Badge, Button, SectionHeader, EmptyState, PageLoader } from "@/components/ui";
import { Beaker, Calendar as CalendarIcon, CheckCircle2 } from "lucide-react";
import { formatDate, cn } from "@/lib/utils";
import { motion, LayoutGroup } from "framer-motion";

export default function Planner() {
  const { data: treatments, isLoading } = useListAllTreatments();
  const updateTreatment = useUpdateTreatment();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<"Geplant" | "Erledigt">("Geplant");
  const filterLabels: Record<"Geplant" | "Erledigt", string> = {
    Geplant: "Offen",
    Erledigt: "Erledigt",
  };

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
        <PageLoader />
      </AppLayout>
    );
  }

  const plannedCount = treatments?.filter((t) => t.status === "Geplant")?.length || 0;
  const completedCount = treatments?.filter((t) => t.status === "Erledigt")?.length || 0;
  const filtered = treatments?.filter((t) => t.status === filter) || [];

  return (
    <AppLayout>
      <div className="space-y-6 px-5 pt-6">
        {/* ── Clean split header ── */}
        <motion.section
          className="flex items-end justify-between gap-4"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div>
            <p className="text-overline text-secondary">Pflege & Timing</p>
            <h1 className="mt-2 text-display text-primary">Checks</h1>
            <p className="mt-2 max-w-[19rem] text-sm leading-6 text-on-surface-variant">
              Alles, was ansteht oder schon erledigt ist.
            </p>
          </div>
          <div className="flex items-center gap-2 pb-1">
            <Badge variant="gold" size="lg">{plannedCount} offen</Badge>
            <Badge variant="sage" size="lg">{completedCount} erledigt</Badge>
          </div>
        </motion.section>

        {/* ── Segmented control with animated indicator ── */}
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
                  <span className="relative z-10">{filterLabels[value]}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        {/* ── Treatment list ── */}
        <section className="space-y-4 pb-8">
          {filtered.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title={filter === "Geplant" ? "Heute ist nichts offen" : "Hier steht, was erledigt ist"}
              description={
                filter === "Geplant"
                  ? "Im Moment ist nichts fällig. Vielleicht reicht heute ein kurzer Blick."
                  : "Abgehakte Checks bleiben hier als Verlauf sichtbar."
              }
            />
          ) : (
            <motion.div
              className="space-y-4"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
            >
              {filtered.map((treatment) => {
                const isCompleted = treatment.status === "Erledigt";
                return (
                  <motion.div
                    key={treatment.id}
                    variants={{
                      hidden: { opacity: 0, y: 16 },
                      show: { opacity: 1, y: 0 },
                    }}
                  >
                    <Card
                      className={cn(
                        "relative overflow-hidden border-l-4 p-0",
                        isCompleted ? "border-l-secondary opacity-70" : "border-l-accent",
                      )}
                    >
                      <div className="space-y-4 p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <Badge variant="outline" className="bg-surface-container-low">
                              {treatment.hiveName || "Volk"}
                            </Badge>
                            <h3
                              className={cn(
                                "mt-3 font-sans text-2xl font-semibold leading-tight text-on-surface",
                                isCompleted && "line-through decoration-secondary/40",
                              )}
                            >
                              {treatment.type}
                            </h3>
                          </div>
                          <Badge variant={isCompleted ? "sage" : "gold"}>
                            {treatment.status}
                          </Badge>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-on-surface-variant">
                          <span className="flex items-center gap-1.5">
                            <Beaker className="h-3.5 w-3.5 text-secondary" />
                            {treatment.product || "Kein Produkt"}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <CalendarIcon className="h-3.5 w-3.5 text-accent" />
                            {formatDate(treatment.plannedDate)}
                          </span>
                        </div>

                        {treatment.dosage && (
                          <p className="text-sm text-on-surface-variant">
                            Menge: {treatment.dosage}
                          </p>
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
            </motion.div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
