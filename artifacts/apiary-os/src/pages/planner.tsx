import { useState } from "react";
import { useListAllTreatments, useUpdateTreatment, getListAllTreatmentsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout";
import { Card, Badge, Button } from "@/components/ui";
import { CheckCircle2, Calendar as CalendarIcon, Beaker } from "lucide-react";
import { formatDate, cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function Planner() {
  const { data: treatments, isLoading } = useListAllTreatments();
  const updateTreatment = useUpdateTreatment();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<'Geplant' | 'Erledigt'>('Geplant');

  const handleComplete = async (id: number) => {
    await updateTreatment.mutateAsync({ treatmentId: id, data: { status: 'Erledigt', completedDate: new Date().toISOString() } });
    queryClient.invalidateQueries({ queryKey: getListAllTreatmentsQueryKey() });
  };

  if (isLoading) return <AppLayout><div className="flex h-screen items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div></AppLayout>;

  const filtered = treatments?.filter(t => t.status === filter) || [];

  return (
    <AppLayout>
      <div className="p-6 pt-12">
        <header className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-foreground">Behandlungsplan</h1>
          <p className="text-muted-foreground mt-2 text-balance">Übersicht aller anstehenden und erledigten Maßnahmen für Ihre Völker.</p>
        </header>

        <div className="flex p-1 bg-stone-200/50 rounded-2xl mb-8">
          {['Geplant', 'Erledigt'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={cn(
                "flex-1 py-2.5 rounded-xl text-sm font-medium transition-all",
                filter === f ? "bg-white text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="text-center py-16 px-6">
              <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-stone-300" />
              </div>
              <h3 className="font-serif text-lg font-bold text-foreground">Alles erledigt!</h3>
              <p className="text-muted-foreground mt-1 text-sm">Es stehen aktuell keine Behandlungen an.</p>
            </div>
          ) : (
            filtered.map((t, i) => (
              <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="p-0 overflow-hidden group">
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <Badge variant="outline" className="mb-2 bg-stone-50">{t.hiveName || 'Unbekanntes Volk'}</Badge>
                        <h3 className="font-bold text-lg leading-tight">{t.type}</h3>
                      </div>
                      {filter === 'Erledigt' ? <Badge variant="success">Erledigt</Badge> : <Badge variant="warning">Anstehend</Badge>}
                    </div>
                    
                    <div className="flex flex-col gap-2 text-sm text-muted-foreground mb-4">
                      <div className="flex items-center gap-2"><Beaker className="w-4 h-4 text-primary"/> {t.product || "Kein Produkt"} {t.dosage ? `(${t.dosage})` : ''}</div>
                      <div className="flex items-center gap-2"><CalendarIcon className="w-4 h-4 text-primary"/> {formatDate(t.plannedDate)}</div>
                    </div>
                  </div>
                  
                  {filter === 'Geplant' && (
                    <div className="bg-stone-50 p-3 border-t border-border flex justify-end">
                      <Button size="sm" variant="outline" onClick={() => handleComplete(t.id)} isLoading={updateTreatment.isPending} className="bg-white hover:bg-primary/5 hover:border-primary/30">
                        <CheckCircle2 className="w-4 h-4 text-primary mr-1" /> Als erledigt markieren
                      </Button>
                    </div>
                  )}
                </Card>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}
