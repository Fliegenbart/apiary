import { useState } from "react";
import { Link } from "wouter";
import { useCreateHive, useListHives, getListHivesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout";
import {
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  Input,
  PageLoader,
  SectionHeader,
  Textarea,
} from "@/components/ui";
import { formatDate } from "@/lib/utils";
import {
  FLIGHT_PATH_OPTIONS,
  HEAT_RISK_OPTIONS,
  HIVE_STATUS_OPTIONS,
  HIVE_STRENGTH_OPTIONS,
  INSPECTION_SPACE_OPTIONS,
  SITE_ACCESS_OPTIONS,
  SITE_TYPE_OPTIONS,
} from "@/lib/hive-profile";
import { type UrbanHiveSnapshot, deriveUrbanSiteProfile } from "@/lib/urban-insights";
import {
  ChevronRight,
  Compass,
  MapPin,
  Plus,
  RadioTower,
  ShieldAlert,
  Thermometer,
} from "lucide-react";

type HiveDraft = {
  name: string;
  location: string;
  strength: string;
  status: string;
  siteType: string;
  siteDescription: string;
  sunExposure: string;
  windProtection: string;
  waterSource: string;
  sensitiveArea: string;
  siteAccess: string;
  inspectionSpace: string;
  flightPath: string;
  heatRisk: string;
  siteSketch: string;
  neighborNotes: string;
  notes: string;
  publicCardEnabled: boolean;
  publicCardTitle: string;
  publicCardBody: string;
};

const DEFAULT_DRAFT: HiveDraft = {
  name: "",
  location: "",
  strength: "Mittel",
  status: "Aktiv",
  siteType: "Dach",
  siteDescription: "",
  sunExposure: "",
  windProtection: "",
  waterSource: "",
  sensitiveArea: "",
  siteAccess: "Mittel",
  inspectionSpace: "Genug Platz",
  flightPath: "Frei",
  heatRisk: "Mittel",
  siteSketch: "",
  neighborNotes: "",
  notes: "",
  publicCardEnabled: false,
  publicCardTitle: "",
  publicCardBody: "",
};

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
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
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function HivesPage() {
  const { data: hives, isLoading } = useListHives();
  const createHive = useCreateHive();
  const queryClient = useQueryClient();
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [draft, setDraft] = useState<HiveDraft>(DEFAULT_DRAFT);
  const hiveList = Array.isArray(hives) ? hives : [];

  const rooftopCount = hiveList.filter((hive) => hive.siteType === "Dach").length;
  const publishedCards = hiveList.filter((hive) => hive.publicCardEnabled).length;

  const handleCreateHive = async (event: React.FormEvent) => {
    event.preventDefault();
    await createHive.mutateAsync({ data: draft });
    await queryClient.invalidateQueries({ queryKey: getListHivesQueryKey() });
    setDraft(DEFAULT_DRAFT);
    setIsComposerOpen(false);
  };

  if (isLoading) {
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
          className="space-y-3"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <p className="text-overline text-secondary">Volk und Standort zusammen gedacht</p>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h1 className="text-display text-primary">Völker</h1>
              <p className="mt-2 max-w-[20rem] text-sm leading-6 text-on-surface-variant">
                Hier siehst du alle Völker mit den wichtigsten Standort-Hinweisen für deine Stadtimkerei.
              </p>
            </div>
            <Button size="sm" variant="outline" rounded onClick={() => setIsComposerOpen(true)}>
              <Plus className="h-4 w-4" />
              Neu
            </Button>
          </div>
        </motion.section>

        <motion.div
          className="grid grid-cols-2 gap-3"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          <Card variant="warm" className="space-y-3 p-4">
            <RadioTower className="h-5 w-5 text-accent" />
            <div>
              <p className="text-overline text-secondary">Dächer</p>
              <p className="mt-1 font-sans text-3xl font-semibold text-on-surface">{rooftopCount}</p>
            </div>
          </Card>
          <Card className="space-y-3 p-4">
            <Compass className="h-5 w-5 text-primary" />
            <div>
              <p className="text-overline text-secondary">Standortkarten</p>
              <p className="mt-1 font-sans text-3xl font-semibold text-on-surface">{publishedCards}</p>
            </div>
          </Card>
        </motion.div>

        <section className="space-y-4">
          <SectionHeader
            overline="Übersicht"
            title="Völker und Standorte"
            action={<Badge variant="outline">{hiveList.length} aktiv</Badge>}
          />

          {hiveList.length === 0 ? (
            <EmptyState
              icon={Compass}
              title="Noch kein Volk angelegt"
              description="Lege dein erstes Volk an und ergänze die wichtigsten Angaben zum Standort."
              action={
                <Button onClick={() => setIsComposerOpen(true)} size="lg">
                  <Plus className="h-4 w-4" />
                  Erstes Volk anlegen
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {hiveList.map((hive, index) => (
                (() => {
                  const urbanHive = hive as typeof hive & UrbanHiveSnapshot;
                  const siteProfile = deriveUrbanSiteProfile(urbanHive);
                  const heatRisk = urbanHive.heatRisk;
                  const riskVariant =
                    siteProfile.level === "high"
                      ? "warning"
                      : siteProfile.level === "medium"
                        ? "gold"
                        : "sage";

                  return (
                <motion.div
                  key={hive.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                >
                  <Link href={`/hives/${hive.id}`} className="block">
                    <Card className="space-y-4 p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-sans text-2xl font-semibold text-on-surface">{hive.name}</h2>
                            {hive.siteType && <Badge variant="sage">{hive.siteType}</Badge>}
                            <Badge variant={hive.status === "Aktiv" ? "gold" : "outline"}>{hive.status}</Badge>
                            <Badge variant={riskVariant}>{siteProfile.title}</Badge>
                          </div>
                          <p className="flex items-center gap-1.5 text-sm text-on-surface-variant">
                            <MapPin className="h-3.5 w-3.5 text-secondary" />
                            {hive.location}
                          </p>
                        </div>
                        <ChevronRight className="mt-1 h-5 w-5 text-on-surface-variant/40" />
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-sm text-on-surface-variant">
                        <div className="rounded-[1.35rem] bg-surface-container-low px-4 py-3">
                          <p className="text-overline text-secondary">Licht</p>
                          <p className="mt-1 line-clamp-2 text-on-surface">{hive.sunExposure || "Noch nicht eingetragen"}</p>
                        </div>
                        <div className="rounded-[1.35rem] bg-surface-container-low px-4 py-3">
                          <p className="text-overline text-secondary">Wind</p>
                          <p className="mt-1 line-clamp-2 text-on-surface">{hive.windProtection || "Noch nicht eingetragen"}</p>
                        </div>
                      </div>

                      <div className="rounded-[1.35rem] bg-surface-container-low px-4 py-4">
                        <div className="flex items-center gap-2">
                          <ShieldAlert className="h-4 w-4 text-primary" />
                          <p className="text-sm font-semibold text-on-surface">Urbanes Standortprofil</p>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-on-surface-variant">{siteProfile.summary}</p>
                        {siteProfile.flags.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2 text-xs">
                            {siteProfile.flags.slice(0, 3).map((flag) => (
                              <span
                                key={flag}
                                className="rounded-full bg-surface-container-high px-3 py-2 text-on-surface"
                              >
                                {flag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
                        {hive.siteDescription && (
                          <span className="rounded-full bg-surface-container-low px-3 py-2 text-on-surface">
                            {hive.siteDescription}
                          </span>
                        )}
                        {heatRisk && (
                          <span className="rounded-full bg-tertiary-container/70 px-3 py-2 text-on-tertiary-container">
                            <Thermometer className="mr-1 inline h-3.5 w-3.5" />
                            Hitze: {heatRisk}
                          </span>
                        )}
                        {hive.sensitiveArea && (
                          <span className="rounded-full bg-error-container/60 px-3 py-2 text-on-error-container">
                            Sensibler Bereich: {hive.sensitiveArea}
                          </span>
                        )}
                        {hive.lastInspection && (
                          <span className="rounded-full bg-surface-container-low px-3 py-2">
                            Letzter Check: {formatDate(hive.lastInspection)}
                          </span>
                        )}
                      </div>
                    </Card>
                  </Link>
                </motion.div>
                  );
                })()
              ))}
            </div>
          )}
        </section>
      </div>

      <Dialog isOpen={isComposerOpen} onClose={() => setIsComposerOpen(false)} title="Volk anlegen">
        <form onSubmit={handleCreateHive} className="space-y-4">
          <Input
            label="Name"
            placeholder="Zum Beispiel Dach West"
            value={draft.name}
            onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
            required
          />
          <Input
            label="Adresse oder Kiez"
            placeholder="Prenzlauer Berg, Haus 3"
            value={draft.location}
            onChange={(event) => setDraft((current) => ({ ...current, location: event.target.value }))}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label="Standorttyp"
              value={draft.siteType}
              options={SITE_TYPE_OPTIONS}
              onChange={(siteType) => setDraft((current) => ({ ...current, siteType }))}
            />
            <SelectField
              label="Stärke"
              value={draft.strength}
              options={HIVE_STRENGTH_OPTIONS}
              onChange={(strength) => setDraft((current) => ({ ...current, strength }))}
            />
          </div>

            <SelectField
              label="Status"
              value={draft.status}
              options={HIVE_STATUS_OPTIONS}
              onChange={(status) => setDraft((current) => ({ ...current, status }))}
            />

          <Textarea
            label="Beschreibung"
            rows={3}
            placeholder="Zum Beispiel Dachrand mit Abendsonne"
            value={draft.siteDescription}
            onChange={(event) => setDraft((current) => ({ ...current, siteDescription: event.target.value }))}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Sonnenlage"
              placeholder="Zum Beispiel morgens Sonne"
              value={draft.sunExposure}
              onChange={(event) => setDraft((current) => ({ ...current, sunExposure: event.target.value }))}
            />
            <Input
              label="Windschutz"
              placeholder="Zum Beispiel Brüstung, Hecke"
              value={draft.windProtection}
              onChange={(event) => setDraft((current) => ({ ...current, windProtection: event.target.value }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Wasserquelle"
              placeholder="Zum Beispiel Schale, Teich"
              value={draft.waterSource}
              onChange={(event) => setDraft((current) => ({ ...current, waterSource: event.target.value }))}
            />
            <Input
              label="Sensible Umgebung"
              placeholder="Zum Beispiel Fenster, Kita, Hof"
              value={draft.sensitiveArea}
              onChange={(event) => setDraft((current) => ({ ...current, sensitiveArea: event.target.value }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label="Zugang"
              value={draft.siteAccess}
              options={SITE_ACCESS_OPTIONS}
              onChange={(siteAccess) => setDraft((current) => ({ ...current, siteAccess }))}
            />
            <SelectField
              label="Inspektionsfläche"
              value={draft.inspectionSpace}
              options={INSPECTION_SPACE_OPTIONS}
              onChange={(inspectionSpace) => setDraft((current) => ({ ...current, inspectionSpace }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label="Flugweg"
              value={draft.flightPath}
              options={FLIGHT_PATH_OPTIONS}
              onChange={(flightPath) => setDraft((current) => ({ ...current, flightPath }))}
            />
            <SelectField
              label="Hitzestress"
              value={draft.heatRisk}
              options={HEAT_RISK_OPTIONS}
              onChange={(heatRisk) => setDraft((current) => ({ ...current, heatRisk }))}
            />
          </div>

          <Textarea
            label="Skizze oder Zugangsnotiz"
            rows={3}
            placeholder="Zum Beispiel: Zugang über Hofaufzug, Stand links an der Mauer, Flugrichtung nach Osten"
            value={draft.siteSketch}
            onChange={(event) => setDraft((current) => ({ ...current, siteSketch: event.target.value }))}
          />

          <Textarea
            label="Nachbarschaftsnotiz"
            rows={3}
            placeholder="Zum Beispiel Hausgemeinschaft informiert, Flugroute frei"
            value={draft.neighborNotes}
            onChange={(event) => setDraft((current) => ({ ...current, neighborNotes: event.target.value }))}
          />

          <Textarea
            label="Interne Notiz"
            rows={3}
            placeholder="Alles, was intern wichtig ist"
            value={draft.notes}
            onChange={(event) => setDraft((current) => ({ ...current, notes: event.target.value }))}
          />

          <label className="flex items-start gap-3 rounded-[1.5rem] bg-surface-container-low px-4 py-4">
            <input
              type="checkbox"
              checked={draft.publicCardEnabled}
              onChange={(event) =>
                setDraft((current) => ({ ...current, publicCardEnabled: event.target.checked }))
              }
              className="mt-1 h-4 w-4 rounded border-outline-variant text-primary"
            />
            <span className="space-y-1">
              <span className="block font-semibold text-on-surface">Standortkarte vorbereiten</span>
              <span className="block text-sm leading-6 text-on-surface-variant">
                Bereitet einen kurzen Text für QR-Code oder Aushang vor.
              </span>
            </span>
          </label>

          {draft.publicCardEnabled && (
            <div className="space-y-3 rounded-[1.5rem] surface-warm p-4">
              <Input
                label="Titel der Karte"
                placeholder="Zum Beispiel Bienen auf dem Hofdach"
                value={draft.publicCardTitle}
                onChange={(event) => setDraft((current) => ({ ...current, publicCardTitle: event.target.value }))}
              />
              <Textarea
                label="Kurzer Text"
                rows={3}
                placeholder="Kurzer Hinweis zum Standort"
                value={draft.publicCardBody}
                onChange={(event) => setDraft((current) => ({ ...current, publicCardBody: event.target.value }))}
              />
            </div>
          )}

          <Button type="submit" size="lg" isLoading={createHive.isPending}>
            Volk speichern
          </Button>
        </form>
      </Dialog>
    </AppLayout>
  );
}
