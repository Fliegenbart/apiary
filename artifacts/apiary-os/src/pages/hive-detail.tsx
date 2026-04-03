import { useState, useRef } from "react";
import { useRoute, Link } from "wouter";
import {
  useGetHive,
  useGetMe,
  useListMembers,
  useListNotes,
  useCreateNote,
  useListHiveTreatments,
  useGetQueenHistory,
  useListPhotos,
  useUploadPhoto,
  useListHiveAuditEvents,
  getListNotesQueryKey,
  getListPhotosQueryKey,
  getListMembersQueryKey,
  getHiveAuditEventsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout";
import {
  Card,
  Button,
  Badge,
  Dialog,
  Textarea,
  SectionHeader,
  StatValue,
  EmptyState,
  PageLoader,
  HoneycombDecoration,
} from "@/components/ui";
import {
  ArrowLeft,
  Calendar,
  Camera,
  CheckCircle2,
  Droplets,
  Leaf,
  MapPin,
  Plus,
  Thermometer,
  Wind,
} from "lucide-react";
import { formatDate, formatDateTime, cn } from "@/lib/utils";
import { getPhotoUploadFeedback } from "@/lib/photo-upload-feedback";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";

export default function HiveDetail() {
  const [, params] = useRoute("/hives/:hiveId");
  const hiveId = parseInt(params?.hiveId || "0", 10);
  const { data: currentUser } = useGetMe();

  const { data: hive, isLoading: isHiveLoading } = useGetHive(hiveId);
  const { data: members } = useListMembers(hiveId, {
    query: {
      enabled: hiveId > 0,
      queryKey: getListMembersQueryKey(hiveId),
    },
  });
  const { data: notes } = useListNotes(hiveId);
  const { data: treatments } = useListHiveTreatments(hiveId);
  const { data: queenHistory } = useGetQueenHistory(hiveId);
  const { data: photos } = useListPhotos(hiveId);
  const currentMembership = members?.find((member) => member.userId === currentUser?.id);
  const accessRole = currentMembership?.role ?? "viewer";
  const canEditHive = accessRole === "editor" || accessRole === "admin" || accessRole === "owner";
  const canViewAudit = accessRole === "admin" || accessRole === "owner";
  const { data: auditEvents } = useListHiveAuditEvents(hiveId, {
    query: {
      enabled: canViewAudit && hiveId > 0,
      queryKey: getHiveAuditEventsQueryKey(hiveId),
    },
  });

  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createNote = useCreateNote();
  const uploadPhoto = useUploadPhoto();

  const [activeTab, setActiveTab] = useState("logbuch");
  const prevTabIndex = useRef(0);
  const tabs = [
    { key: "logbuch", label: "Logbuch" },
    { key: "behandlung", label: "Behandlung" },
    { key: "königin", label: "Königin" },
    { key: "media", label: "Fotos" },
    ...(canViewAudit ? [{ key: "aktivität", label: "Aktivität" }] : []),
  ];
  const activeTabIndex = tabs.findIndex((t) => t.key === activeTab);
  const tabDirection = activeTabIndex >= prevTabIndex.current ? 1 : -1;

  const roleLabels: Record<string, string> = {
    viewer: "Leser",
    editor: "Bearbeiter",
    admin: "Admin",
    owner: "Besitzer",
  };

  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const [newNote, setNewNote] = useState({ content: "", type: "Allgemein" });
  const [isPhotoUploading, setIsPhotoUploading] = useState(false);
  const [photoUploadNotice, setPhotoUploadNotice] = useState<{
    tone: "info" | "success" | "error";
    message: string;
  } | null>(null);

  const getAuditActionLabel = (action: string) => {
    switch (action) {
      case "auth.register": return "Konto erstellt";
      case "auth.login": return "Anmeldung";
      case "auth.logout": return "Abmeldung";
      case "hive.create": return "Volk angelegt";
      case "hive.update": return "Volk bearbeitet";
      case "hive.delete": return "Volk gelöscht";
      case "note.create": return "Logbucheintrag";
      case "treatment.create": return "Behandlung angelegt";
      case "treatment.update": return "Behandlung geändert";
      case "photo.upload": return "Foto hochgeladen";
      case "voice_note.upload": return "Sprachnotiz hochgeladen";
      case "member.invite": return "Mitglied eingeladen";
      case "member.remove": return "Mitglied entfernt";
      case "member.accept_invite": return "Einladung angenommen";
      case "invite_link.create": return "Einladungslink erstellt";
      case "harvest.create": return "Ernte erfasst";
      default: return action.replaceAll(".", " · ");
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditHive) return;
    await createNote.mutateAsync({ hiveId, data: newNote });
    queryClient.invalidateQueries({ queryKey: getListNotesQueryKey(hiveId) });
    setIsNoteOpen(false);
    setNewNote({ content: "", type: "Allgemein" });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !canEditHive) return;

    setIsPhotoUploading(true);
    setPhotoUploadNotice({
      tone: "info",
      message: "Foto wird lokal gespeichert. Wenn die KI aktiv ist, wird die Einschaetzung danach ergänzt.",
    });

    try {
      const photo = await uploadPhoto.mutateAsync({ hiveId, data: { photo: file } });
      queryClient.invalidateQueries({ queryKey: getListPhotosQueryKey(hiveId) });
      const feedback = getPhotoUploadFeedback(photo);
      setPhotoUploadNotice({
        tone: "success",
        message: feedback.description,
      });
      toast({
        title: feedback.title,
        description: feedback.description,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Das Foto konnte gerade nicht gespeichert werden. Bitte versuche es noch einmal.";
      setPhotoUploadNotice({
        tone: "error",
        message,
      });
      toast({
        variant: "destructive",
        title: "Foto konnte nicht gespeichert werden",
        description: message,
      });
    } finally {
      setIsPhotoUploading(false);
      e.target.value = "";
    }
  };

  const handleTabChange = (key: string) => {
    prevTabIndex.current = activeTabIndex;
    setActiveTab(key);
  };

  if (isHiveLoading || !hive) {
    return (
      <AppLayout>
        <PageLoader />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-5 px-5 pt-6 pb-8">
        {/* ── Profile header ── */}
        <section className="relative">
          {/* Honeycomb watermark */}
          <div className="absolute -right-6 -top-4 opacity-[0.06] pointer-events-none">
            <HoneycombDecoration className="h-36 w-36" color="#061b0e" opacity={1} />
          </div>

          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant transition-colors hover:bg-surface-container-high"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div className="flex items-center gap-2">
              <Badge variant="outline">{hive.strength}</Badge>
              <Badge variant="sage">{roleLabels[accessRole] || accessRole}</Badge>
            </div>
          </div>

          <div className="mt-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-overline text-secondary">Details zum Volk</p>
              <h1 className="mt-2 text-display text-primary">{hive.name}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-on-surface-variant">
                <MapPin className="h-3.5 w-3.5 text-secondary" />
                {hive.location}
              </p>
            </div>
          </div>
        </section>

        {/* ── Vitals strip ── */}
        <Card variant="filled" className="flex items-center divide-x divide-outline-variant/20 p-0">
          <div className="flex-1 px-4 py-4">
            <StatValue label="Gewicht" value={hive.weight ? `${hive.weight} kg` : "--"} accent="tertiary" />
          </div>
          <div className="flex-1 px-4 py-4">
            <StatValue label="Temperatur" value={hive.temperature ? `${hive.temperature}°C` : "--"} accent="primary" />
          </div>
          <div className="flex-1 px-4 py-4">
            <StatValue label="Feuchte" value={hive.humidity ? `${hive.humidity}%` : "--"} accent="secondary" />
          </div>
        </Card>

        {/* ── Segmented tabs ── */}
        <LayoutGroup>
          <div className="relative flex gap-1 rounded-full bg-surface-container-low p-1">
            {tabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => handleTabChange(tab.key)}
                  className={cn(
                    "relative z-10 flex-1 whitespace-nowrap rounded-full px-3 py-2.5 text-xs font-semibold transition-colors",
                    active ? "text-primary" : "text-on-surface-variant hover:text-on-surface",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="tab-indicator"
                      className="absolute inset-0 rounded-full bg-surface-container-lowest shadow-sm"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        {/* ── Tab content ── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: tabDirection * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: tabDirection * -20 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="space-y-6 pb-2"
          >
            {activeTab === "logbuch" && (
              <div className="space-y-4">
                <SectionHeader
                  overline="Logbuch"
                  title="Was zuletzt passiert ist"
                  action={
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setIsNoteOpen(true)}
                      className="h-10 rounded-full px-4"
                      disabled={!canEditHive}
                    >
                      <Plus className="h-4 w-4" />
                      Neu
                    </Button>
                  }
                />

                {!canEditHive && (
                  <p className="-mt-2 text-xs text-on-surface-variant">
                    Nur Bearbeiter, Admins und Besitzer können neue Logbucheinträge anlegen.
                  </p>
                )}

                {notes?.length === 0 ? (
                  <EmptyState
                    icon={Leaf}
                    title="Noch keine Einträge"
                    description="Halte die erste Durchsicht oder Beobachtung fest."
                  />
                ) : (
                  notes?.map((note) => (
                    <div key={note.id} className="relative pl-6 pb-6 last:pb-0">
                      <div className="absolute left-[9px] top-2 bottom-0 w-px bg-outline-variant/30 last:bg-transparent" />
                      {/* Hexagonal timeline dot */}
                      <div
                        className="absolute left-0 top-1.5 h-5 w-5 bg-primary"
                        style={{ clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" }}
                      />
                      <Card className="p-4">
                        <div className="mb-2 flex items-start justify-between gap-3">
                          <Badge variant="outline">{note.type}</Badge>
                          <span className="text-xs text-on-surface-variant">{formatDateTime(note.createdAt)}</span>
                        </div>
                        <p className="text-sm leading-6 text-on-surface">{note.content}</p>
                      </Card>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === "behandlung" && (
              <div className="space-y-4">
                <SectionHeader overline="Behandlungen" title="Geplante Behandlungen" />

                {treatments?.map((treatment) => (
                  <Card key={treatment.id} className="space-y-4 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-on-surface">{treatment.type}</h3>
                        <p className="mt-1 text-sm text-on-surface-variant">{treatment.product || "Kein Produkt"}</p>
                        <p className="mt-2 flex items-center gap-1 text-xs text-on-surface-variant">
                          <Calendar className="h-3.5 w-3.5" />
                          Termin: {formatDate(treatment.plannedDate)}
                        </p>
                      </div>
                      <Badge variant={treatment.status === "Erledigt" ? "success" : "gold"}>
                        {treatment.status}
                      </Badge>
                    </div>
                    {treatment.dosage && (
                      <p className="text-sm text-on-surface-variant">Dosierung: {treatment.dosage}</p>
                    )}
                  </Card>
                ))}
                {(!treatments || treatments.length === 0) && (
                  <EmptyState
                    icon={Calendar}
                    title="Keine Behandlungen"
                    description="Für dieses Volk ist gerade nichts geplant."
                  />
                )}
              </div>
            )}

            {activeTab === "königin" && (
              <div className="space-y-4">
                <SectionHeader overline="Königin" title="Königinnenverlauf" />

                {queenHistory?.map((queen) => (
                  <Card key={queen.id} className="flex items-center gap-4">
                    <div
                      className="flex h-14 w-14 items-center justify-center text-lg font-sans font-bold text-white shadow-inner"
                      style={{
                        backgroundColor: queen.color || "#1b3022",
                        clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
                      }}
                    >
                      Q
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-on-surface">
                        {queen.queenName || "Unbenannt"}{" "}
                        <span className="text-sm font-normal text-on-surface-variant">({queen.breed})</span>
                      </h3>
                      <p className="mt-1 text-sm text-on-surface-variant">Eingesetzt: {formatDate(queen.introduced)}</p>
                      <Badge variant="outline" className="mt-2">
                        {queen.status}
                      </Badge>
                    </div>
                  </Card>
                ))}
                {(!queenHistory || queenHistory.length === 0) && (
                  <EmptyState
                    icon={Leaf}
                    title="Keine Königinnen-Historie"
                    description="Hier erscheinen Einträge zur Königin, sobald du sie speicherst."
                  />
                )}
              </div>
            )}

            {activeTab === "media" && (
              <div className="space-y-4">
                <SectionHeader overline="Medien" title="Fotos speichern" />

                <Card variant="warm" className="space-y-5 px-6 py-6 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.75rem] bg-secondary-container text-primary">
                    {isPhotoUploading ? (
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    ) : (
                      <Camera className="h-8 w-8" />
                    )}
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-headline text-on-surface">Bild hochladen</h3>
                    <p className="text-sm leading-6 text-on-surface-variant">
                      Lade ein Foto hoch, um den Zustand spaeter leichter zu vergleichen. Wenn dein KI-Dienst aktiv ist,
                      bekommst du dazu eine vorsichtige Einschaetzung.
                    </p>
                  </div>
                  <label
                    className={cn(
                      "inline-block",
                      canEditHive ? "cursor-pointer" : "cursor-not-allowed opacity-60",
                    )}
                  >
                    <div className="inline-flex items-center justify-center rounded-[1.25rem] bg-primary px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_36px_rgba(6,27,14,0.22)] transition-colors hover:bg-primary/90">
                      Foto hochladen
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoUpload}
                      disabled={isPhotoUploading || !canEditHive}
                    />
                  </label>
                  {photoUploadNotice && (
                    <p
                      className={cn(
                        "text-sm leading-6",
                        photoUploadNotice.tone === "error" && "text-error",
                        photoUploadNotice.tone === "success" && "text-primary",
                        photoUploadNotice.tone === "info" && "text-on-surface-variant",
                      )}
                    >
                      {photoUploadNotice.message}
                    </p>
                  )}
                  {!canEditHive && (
                    <p className="text-xs text-on-surface-variant">
                      Nur Bearbeiter und Admins können Fotos hochladen.
                    </p>
                  )}
                </Card>

                <div className="grid grid-cols-2 gap-4">
                  {photos?.map((photo) => (
                    <Card key={photo.id} className="overflow-hidden p-0">
                      <div className="relative aspect-[3/4]">
                        <img src={photo.url} alt="Wabe" className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-3">
                          <p className="text-xs text-white/80">{formatDate(photo.createdAt)}</p>
                          {photo.analysisHealth && (
                            <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-secondary-fixed-dim">
                              <CheckCircle2 className="h-3 w-3" />
                              {photo.analysisHealth}
                            </div>
                          )}
                        </div>
                      </div>
                      {(photo.analysisHealth ||
                        photo.analysisBrood ||
                        photo.analysisVarroa ||
                        photo.analysisIssues) && (
                        <div className="space-y-2 px-4 py-4">
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-overline text-secondary">KI-Einschaetzung</p>
                            {typeof photo.analysisConfidence === "number" && (
                              <Badge variant="outline">
                                {Math.round(photo.analysisConfidence * 100)} % Sicherheit
                              </Badge>
                            )}
                          </div>
                          {photo.analysisHealth && (
                            <p className="text-sm text-on-surface">
                              <span className="font-semibold text-primary">Zustand:</span>{" "}
                              {photo.analysisHealth}
                            </p>
                          )}
                          {photo.analysisBrood && (
                            <p className="text-sm text-on-surface">
                              <span className="font-semibold text-primary">Brutbild:</span>{" "}
                              {photo.analysisBrood}
                            </p>
                          )}
                          {photo.analysisVarroa && (
                            <p className="text-sm text-on-surface">
                              <span className="font-semibold text-primary">Varroa:</span>{" "}
                              {photo.analysisVarroa}
                            </p>
                          )}
                          {photo.analysisIssues && (
                            <p className="text-sm text-on-surface">
                              <span className="font-semibold text-primary">Hinweis:</span>{" "}
                              {photo.analysisIssues}
                            </p>
                          )}
                        </div>
                      )}
                    </Card>
                  ))}
                  {(!photos || photos.length === 0) && (
                    <div className="col-span-2">
                      <EmptyState
                        icon={Camera}
                        title="Noch keine Fotos"
                        description="Sobald du ein Bild hochlädst, erscheint es hier."
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "aktivität" && canViewAudit && (
              <div className="space-y-4">
                <SectionHeader
                  overline="Aktivität"
                  title="Änderungen"
                  action={<Badge variant="outline">{auditEvents?.length ?? 0} Einträge</Badge>}
                />

                {auditEvents?.length === 0 ? (
                  <EmptyState
                    icon={Calendar}
                    title="Noch keine Einträge"
                    description="Hier siehst du, wer was zuletzt geändert hat."
                  />
                ) : (
                  auditEvents?.map((event) => (
                    <Card key={event.id} className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-on-surface">
                            {getAuditActionLabel(event.action)}
                          </p>
                          <p className="mt-1 text-xs text-on-surface-variant">
                            {event.actorName || "System"} · {formatDateTime(event.createdAt)}
                          </p>
                        </div>
                        <Badge variant="outline" className="capitalize">
                          {event.entityType}
                        </Badge>
                      </div>
                      {event.metadata && Object.keys(event.metadata).length > 0 && (
                        <pre className="overflow-x-auto rounded-2xl bg-surface-container-low px-4 py-3 text-xs text-on-surface-variant">
                          {JSON.stringify(event.metadata, null, 2)}
                        </pre>
                      )}
                    </Card>
                  ))
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <Dialog isOpen={isNoteOpen} onClose={() => setIsNoteOpen(false)} title="Neue Notiz">
        <form onSubmit={handleAddNote} className="space-y-4">
          <div className="space-y-2">
            <label className="ml-1 text-overline text-secondary">Art</label>
            <div className="flex flex-wrap gap-2">
              {["Allgemein", "Fütterung", "Honigraum", "Durchsicht"].map((type) => {
                const active = newNote.type === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setNewNote({ ...newNote, type })}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm font-semibold transition-all",
                      active
                        ? "bg-primary text-white shadow-[0_12px_25px_rgba(6,27,14,0.18)]"
                        : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high",
                    )}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>
          <Textarea
            label="Notiz"
            value={newNote.content}
            onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
            rows={5}
            required
            placeholder="Was ist passiert?"
          />
          <Button type="submit" size="lg" className="mt-4" isLoading={createNote.isPending}>
            Notiz speichern
          </Button>
        </form>
      </Dialog>
    </AppLayout>
  );
}
