import { useState } from "react";
import { Link } from "wouter";
import { useGetMe, useListHives, useCreateHive, getListHivesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout";
import { Card, Button, Badge, Dialog, Input, Textarea } from "@/components/ui";
import { AlertCircle, ChevronRight, Droplets, Leaf, MapPin, Plus, Sparkles, Thermometer } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

export default function Dashboard() {
  const { data: user } = useGetMe();
  const { data: hives, isLoading } = useListHives();
  const queryClient = useQueryClient();
  const createHive = useCreateHive();
  const hiveList = Array.isArray(hives) ? hives : [];

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newHive, setNewHive] = useState({
    name: "",
    location: "",
    strength: "Mittel",
    status: "Aktiv",
    notes: "",
  });

  const handleAddHive = async (e: React.FormEvent) => {
    e.preventDefault();
    await createHive.mutateAsync({ data: newHive });
    queryClient.invalidateQueries({ queryKey: getListHivesQueryKey() });
    setIsAddOpen(false);
    setNewHive({ name: "", location: "", strength: "Mittel", status: "Aktiv", notes: "" });
  };

  const totalHives = hiveList.length;
  const activeHives = hiveList.filter((hive) => hive.status === "Aktiv").length;
  const needsAttention =
    hiveList.filter(
      (hive) => !hive.lastInspection || new Date(hive.lastInspection).getTime() < Date.now() - 14 * 24 * 60 * 60 * 1000,
    ).length;
  const healthRate = totalHives ? Math.round((activeHives / totalHives) * 100) : 0;
  const rawFirstName = user?.name?.split(" ")[0] || "Imker";
  const firstName = ["apiary", "apiaryos", "apiary os"].includes(rawFirstName.toLowerCase()) ? "Imker" : rawFirstName;

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6 px-5 pt-6">
        <section className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#061b0e_0%,#1b3022_55%,#3c2800_100%)] p-6 text-white shadow-[0_24px_60px_rgba(6,27,14,0.22)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,186,53,0.18),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.12),transparent_30%)]" />
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-tertiary-fixed-dim/20 blur-3xl" />
          <div className="relative space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/65">
                  Bienenstand-Überblick
                </p>
                <h1 className="mt-3 font-sans text-4xl font-bold tracking-tight text-white">Apiary OS</h1>
                <p className="mt-2 max-w-[18rem] text-sm leading-6 text-white/80 text-balance">
                  Guten Morgen, {firstName}. Sieh heute nach den Völkern, die Aufmerksamkeit brauchen.
                </p>
              </div>
              <div className="rounded-full bg-white/10 p-3 text-white backdrop-blur-md">
                <Sparkles className="h-5 w-5" />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <Card className="border-white/10 bg-white/10 p-4 text-white shadow-none backdrop-blur-md">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/65">Gesunde Völker</p>
                <div className="mt-2 flex items-end gap-2">
                  <span className="font-sans text-4xl font-semibold">{healthRate || 0}%</span>
                  <span className="pb-1 text-xs text-white/70">aller Stöcke</span>
                </div>
              </Card>
              <Card className="border-white/10 bg-white/10 p-4 text-white shadow-none backdrop-blur-md">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/65">Offene Aufgaben</p>
                <div className="mt-2 flex items-end gap-2">
                  <span className="font-sans text-4xl font-semibold">{needsAttention}</span>
                  <span className="pb-1 text-xs text-white/70">Hinweise</span>
                </div>
              </Card>
              <Card className="border-white/10 bg-white/10 p-4 text-white shadow-none backdrop-blur-md">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/65">Völker gesamt</p>
                <div className="mt-2 flex items-end gap-2">
                  <span className="font-sans text-4xl font-semibold">{totalHives}</span>
                  <span className="pb-1 text-xs text-white/70">erfasst</span>
                </div>
              </Card>
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <Card className="relative overflow-hidden bg-surface-container-lowest">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-secondary-container/70" />
            <div className="relative space-y-4">
              <div className="flex items-start justify-between gap-3">
              <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Aktive Völker</p>
                  <h2 className="mt-2 font-sans text-3xl font-bold text-primary">{activeHives}</h2>
                </div>
                <div className="rounded-full bg-secondary-container p-3 text-primary">
                  <Leaf className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm text-on-surface-variant">
                Diese Völker sind aktiv und aktuell erfasst.
              </p>
            </div>
          </Card>

          <Card className="relative overflow-hidden bg-primary-container text-white">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,186,53,0.22),transparent_32%)]" />
            <div className="relative space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/65">Handlungsbedarf</p>
                  <h2 className="mt-2 font-sans text-3xl font-bold text-white">{needsAttention}</h2>
                </div>
                <div className="rounded-full bg-white/10 p-3 text-tertiary-fixed-dim backdrop-blur-md">
                  <AlertCircle className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm text-white/80">
                Diese Völker solltest du als Nächstes durchsehen.
              </p>
            </div>
          </Card>
        </section>

        <section className="space-y-4 pb-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Dein Bienenstand</p>
              <h2 className="mt-1 font-sans text-3xl font-bold text-primary">Deine Völker</h2>
            </div>
            <Button size="sm" variant="outline" onClick={() => setIsAddOpen(true)} className="shrink-0">
              <Plus className="h-4 w-4" />
              Volk hinzufügen
            </Button>
          </div>

          {hiveList.length === 0 ? (
            <Card className="space-y-5 px-6 py-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.75rem] bg-secondary-container text-primary">
                <Leaf className="h-8 w-8" />
              </div>
              <div className="space-y-2">
                <h3 className="font-sans text-2xl font-semibold text-on-surface">Noch keine Völker</h3>
                <p className="text-sm leading-6 text-on-surface-variant">
                  Füge dein erstes Volk hinzu, um Durchsichten, Ernten und Notizen zu speichern.
                </p>
              </div>
              <Button onClick={() => setIsAddOpen(true)} size="lg">
                <Plus className="h-4 w-4" />
                Neues Volk anlegen
              </Button>
            </Card>
          ) : (
            <div className="space-y-4">
              {hiveList.map((hive) => {
                const overdue =
                  !hive.lastInspection ||
                  new Date(hive.lastInspection).getTime() < Date.now() - 14 * 24 * 60 * 60 * 1000;

                return (
                  <Link key={hive.id} href={`/hives/${hive.id}`} className="block group">
                    <Card className="relative overflow-hidden p-0 transition-all duration-300 group-active:scale-[0.985]">
                      <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-secondary-container/60" />
                      <div className="relative space-y-4 p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-sans text-2xl font-bold text-on-surface">{hive.name}</h3>
                            <p className="mt-1 flex items-center gap-1.5 text-sm text-on-surface-variant">
                              <MapPin className="h-4 w-4 text-secondary" />
                              {hive.location}
                            </p>
                          </div>
                          <Badge
                            variant={
                              hive.strength === "Stark"
                                ? "success"
                                : hive.strength === "Schwach"
                                  ? "danger"
                                  : "default"
                            }
                          >
                            {hive.strength}
                          </Badge>
                        </div>

                        <div className="grid gap-3 rounded-[1.5rem] bg-surface-container-low px-4 py-4 sm:grid-cols-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-tertiary-fixed text-primary">
                              <Droplets className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">
                                Gewicht
                              </p>
                              <p className="font-semibold text-on-surface">{hive.weight ? `${hive.weight} kg` : "--"}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-fixed text-primary">
                              <Thermometer className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">
                                Temperatur
                              </p>
                              <p className="font-semibold text-on-surface">
                                {hive.temperature ? `${hive.temperature}°C` : "--"}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 sm:justify-end">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary-container text-primary">
                              <Sparkles className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">
                                Zustand
                              </p>
                              <p className="font-semibold text-on-surface">
                                {overdue ? "Durchsicht fällig" : "Gerade geprüft"}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 border-t border-outline-variant/20 pt-4">
                          <div className="text-xs text-on-surface-variant">
                            {overdue ? (
                              <span className="inline-flex items-center gap-1.5 font-medium text-error">
                                <AlertCircle className="h-3.5 w-3.5" />
                                Durchsicht fällig
                              </span>
                            ) : (
                              <span>Zuletzt: {formatDate(hive.lastInspection)}</span>
                            )}
                          </div>
                          <ChevronRight className="h-4 w-4 text-on-surface-variant/50 transition-colors group-hover:text-primary" />
                        </div>
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <button
        onClick={() => setIsAddOpen(true)}
        className="fixed bottom-28 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-primary text-white shadow-[0_18px_36px_rgba(6,27,14,0.24)] transition-transform hover:-translate-y-0.5 active:translate-y-0"
        aria-label="Volk hinzufügen"
      >
        <Plus className="h-6 w-6" />
      </button>

      <Dialog isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Neues Volk">
        <form onSubmit={handleAddHive} className="space-y-4">
          <Input
            label="Volkname"
            value={newHive.name}
            onChange={(e) => setNewHive({ ...newHive, name: e.target.value })}
            required
            placeholder="z. B. Wiese #01"
          />
          <Input
            label="Standort"
            value={newHive.location}
            onChange={(e) => setNewHive({ ...newHive, location: e.target.value })}
            required
            placeholder="z. B. Südfeld"
          />

          <div className="space-y-2">
            <label className="ml-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Stärke</label>
            <div className="grid grid-cols-3 gap-2">
              {["Schwach", "Mittel", "Stark"].map((strength) => {
                const active = newHive.strength === strength;

                return (
                  <button
                    key={strength}
                    type="button"
                    onClick={() => setNewHive({ ...newHive, strength })}
                    className={cn(
                      "rounded-2xl px-3 py-3 text-sm font-semibold transition-all",
                      active
                        ? "bg-primary text-white shadow-[0_14px_30px_rgba(6,27,14,0.18)]"
                        : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high",
                    )}
                  >
                    {strength}
                  </button>
                );
              })}
            </div>
          </div>

          <Textarea
            label="Notizen"
            value={newHive.notes}
            onChange={(e) => setNewHive({ ...newHive, notes: e.target.value })}
            placeholder="Besondere Beobachtungen..."
          />

          <Button type="submit" size="lg" className="mt-4" isLoading={createHive.isPending}>
            Volk anlegen
          </Button>
        </form>
      </Dialog>
    </AppLayout>
  );
}
