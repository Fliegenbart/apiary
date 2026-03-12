import { useState } from "react";
import { Link } from "wouter";
import { useGetMe, useListHives, useCreateHive, getListHivesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout";
import { Card, Button, Badge, Dialog, Input, Textarea } from "@/components/ui";
import { Plus, Droplets, Thermometer, Wind, AlertCircle, ChevronRight } from "lucide-react";
import { formatDate, cn } from "@/lib/utils";

export default function Dashboard() {
  const { data: user } = useGetMe();
  const { data: hives, isLoading } = useListHives();
  const queryClient = useQueryClient();
  const createHive = useCreateHive();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newHive, setNewHive] = useState({ name: "", location: "", strength: "Mittel", status: "Aktiv", notes: "" });

  const handleAddHive = async (e: React.FormEvent) => {
    e.preventDefault();
    await createHive.mutateAsync({ data: newHive });
    queryClient.invalidateQueries({ queryKey: getListHivesQueryKey() });
    setIsAddOpen(false);
    setNewHive({ name: "", location: "", strength: "Mittel", status: "Aktiv", notes: "" });
  };

  if (isLoading) return <AppLayout><div className="flex h-screen items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div></AppLayout>;

  const activeHives = hives?.filter(h => h.status === 'Aktiv')?.length || 0;
  const needsAttention = hives?.filter(h => !h.lastInspection || new Date(h.lastInspection).getTime() < Date.now() - 14 * 24 * 60 * 60 * 1000)?.length || 0;

  return (
    <AppLayout>
      <div className="p-6 pt-12">
        <header className="mb-8">
          <p className="text-muted-foreground font-medium mb-1">Guten Morgen,</p>
          <h1 className="text-3xl font-serif font-bold text-foreground">{user?.name?.split(' ')[0] || 'Imker'} 🐝</h1>
        </header>

        <div className="flex gap-4 mb-8 overflow-x-auto pb-4 -mx-6 px-6 snap-x">
          <div className="snap-start min-w-[140px] bg-gradient-to-br from-primary/90 to-amber-600 rounded-3xl p-5 text-white shadow-xl shadow-primary/20">
            <h3 className="text-4xl font-serif font-bold mb-1">{activeHives}</h3>
            <p className="text-white/80 font-medium text-sm">Aktive Völker</p>
          </div>
          <div className="snap-start min-w-[140px] bg-white border border-border rounded-3xl p-5 shadow-sm">
            <h3 className="text-4xl font-serif font-bold text-destructive mb-1">{needsAttention}</h3>
            <p className="text-muted-foreground font-medium text-sm">Aufgaben</p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-serif font-bold">Ihre Völker</h2>
          <button onClick={() => setIsAddOpen(true)} className="w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center hover:bg-primary/20 transition-colors">
            <Plus className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {hives?.length === 0 ? (
            <div className="text-center py-12 px-6 bg-white rounded-3xl border border-dashed border-border">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-serif font-bold mb-2">Keine Völker vorhanden</h3>
              <p className="text-muted-foreground mb-6">Fügen Sie Ihr erstes Bienenvolk hinzu, um das Tagebuch zu starten.</p>
              <Button onClick={() => setIsAddOpen(true)}>Erstes Volk anlegen</Button>
            </div>
          ) : (
            hives?.map(hive => (
              <Link key={hive.id} href={`/hives/${hive.id}`} className="block group">
                <Card className="hover:shadow-lg transition-shadow duration-300 relative overflow-hidden group-active:scale-[0.98]">
                  <div className="absolute right-0 top-0 w-24 h-24 bg-gradient-to-bl from-primary/10 to-transparent rounded-bl-full z-0" />
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="text-lg font-bold font-serif">{hive.name}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                          {hive.location}
                        </p>
                      </div>
                      <Badge variant={hive.strength === 'Stark' ? 'success' : hive.strength === 'Schwach' ? 'danger' : 'default'}>
                        {hive.strength}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4 bg-stone-50 rounded-xl p-3">
                      {hive.weight ? (
                         <div className="flex items-center gap-1.5"><Droplets className="w-4 h-4 text-amber-600"/>{hive.weight}kg</div>
                      ) : null}
                      {hive.temperature ? (
                        <div className="flex items-center gap-1.5"><Thermometer className="w-4 h-4 text-rose-500"/>{hive.temperature}°C</div>
                      ) : null}
                      {!hive.weight && !hive.temperature && <span className="italic text-xs">Keine Sensordaten</span>}
                    </div>

                    <div className="flex items-center justify-between border-t border-border/50 pt-3 mt-3">
                      <div className="flex items-center gap-2 text-xs">
                        {(!hive.lastInspection || new Date(hive.lastInspection).getTime() < Date.now() - 14 * 24 * 60 * 60 * 1000) ? (
                           <span className="flex items-center gap-1 text-destructive font-medium"><AlertCircle className="w-3.5 h-3.5"/> Durchsicht fällig</span>
                        ) : (
                          <span className="text-muted-foreground">Zuletzt: {formatDate(hive.lastInspection)}</span>
                        )}
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground/50 group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>

      <Dialog isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Neues Volk">
        <form onSubmit={handleAddHive} className="space-y-4">
          <Input label="Name des Volks" value={newHive.name} onChange={e => setNewHive({...newHive, name: e.target.value})} required placeholder="z.B. Volk 1, Rote Königin" />
          <Input label="Standort" value={newHive.location} onChange={e => setNewHive({...newHive, location: e.target.value})} required placeholder="z.B. Garten, Dach" />
          
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground/80 pl-1">Stärke</label>
            <div className="flex gap-2">
              {['Schwach', 'Mittel', 'Stark'].map(s => (
                <div 
                  key={s} 
                  onClick={() => setNewHive({...newHive, strength: s})}
                  className={cn("flex-1 py-2 text-center rounded-xl border cursor-pointer transition-all", newHive.strength === s ? "border-primary bg-primary/10 text-primary font-medium" : "border-border text-muted-foreground hover:bg-stone-50")}
                >
                  {s}
                </div>
              ))}
            </div>
          </div>
          
          <Textarea label="Notizen (Optional)" value={newHive.notes} onChange={e => setNewHive({...newHive, notes: e.target.value})} placeholder="Besonderheiten..." />
          <Button type="submit" size="lg" className="mt-4" isLoading={createHive.isPending}>Volk anlegen</Button>
        </form>
      </Dialog>
    </AppLayout>
  );
}
