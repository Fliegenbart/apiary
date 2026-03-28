import { useState } from "react";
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
import { Card, Button, Badge, Dialog, Textarea } from "@/components/ui";
import {
  ArrowLeft,
  Calendar,
  Camera,
  CheckCircle2,
  Droplets,
  Leaf,
  Plus,
  Sparkles,
  Thermometer,
  Wind,
} from "lucide-react";
import { formatDate, formatDateTime, cn } from "@/lib/utils";
import { motion } from "framer-motion";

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
  const createNote = useCreateNote();
  const uploadPhoto = useUploadPhoto();

  const [activeTab, setActiveTab] = useState("logbuch");
  const tabs = [
    { key: "logbuch", label: "Logbuch" },
    { key: "behandlung", label: "Behandlung" },
    { key: "königin", label: "Königin" },
    { key: "media", label: "Fotos" },
    ...(canViewAudit ? [{ key: "aktivität", label: "Aktivität" }] : []),
  ];
  const roleLabels: Record<string, string> = {
    viewer: "Leser",
    editor: "Bearbeiter",
    admin: "Admin",
    owner: "Besitzer",
  };

  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const [newNote, setNewNote] = useState({ content: "", type: "Allgemein" });

  const [isPhotoUploading, setIsPhotoUploading] = useState(false);
  const getAuditActionLabel = (action: string) => {
    switch (action) {
      case "auth.register":
        return "Konto erstellt";
      case "auth.login":
        return "Anmeldung";
      case "auth.logout":
        return "Abmeldung";
      case "hive.create":
        return "Volk angelegt";
      case "hive.update":
        return "Volk bearbeitet";
      case "hive.delete":
        return "Volk gelöscht";
      case "note.create":
        return "Logbucheintrag";
      case "treatment.create":
        return "Behandlung angelegt";
      case "treatment.update":
        return "Behandlung geändert";
      case "photo.upload":
        return "Foto hochgeladen";
      case "voice_note.upload":
        return "Sprachnotiz hochgeladen";
      case "member.invite":
        return "Mitglied eingeladen";
      case "member.remove":
        return "Mitglied entfernt";
      case "member.accept_invite":
        return "Einladung angenommen";
      case "invite_link.create":
        return "Einladungslink erstellt";
      case "harvest.create":
        return "Ernte erfasst";
      default:
        return action.replaceAll(".", " · ");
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
    if (!file) return;
    if (!canEditHive) return;
    setIsPhotoUploading(true);
    try {
      await uploadPhoto.mutateAsync({ hiveId, data: { photo: file } });
      queryClient.invalidateQueries({ queryKey: getListPhotosQueryKey(hiveId) });
    } finally {
      setIsPhotoUploading(false);
    }
  };

  if (isHiveLoading || !hive) {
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
      <div className="space-y-6 px-5 pt-6 pb-8">
        <section className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#061b0e_0%,#1b3022_55%,#3c2800_100%)] p-6 text-white shadow-[0_24px_60px_rgba(6,27,14,0.22)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,186,53,0.18),transparent_26%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.12),transparent_30%)]" />
          <div className="relative flex items-start justify-between gap-4">
            <Link
              href="/"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div className="ml-auto flex flex-col items-end gap-2">
              <Badge className="bg-white/10 text-white" variant="outline">
                {hive.strength}
              </Badge>
              <Badge className="bg-white/10 text-white" variant="outline">
                {roleLabels[accessRole] || accessRole}
              </Badge>
            </div>
          </div>

          <div className="relative mt-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/65">Details zum Volk</p>
              <h1 className="mt-3 font-sans text-4xl font-bold tracking-tight text-white">{hive.name}</h1>
                <p className="mt-2 max-w-[18rem] text-sm leading-6 text-white/80">{hive.location}</p>
            </div>
            <div className="rounded-full bg-white/10 p-3 text-tertiary-fixed-dim backdrop-blur-md">
              <Sparkles className="h-5 w-5" />
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          <Card className="space-y-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-tertiary-fixed text-primary">
              <Droplets className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Gewicht</p>
              <p className="mt-1 font-sans text-3xl font-semibold text-on-surface">{hive.weight || "--"} kg</p>
            </div>
          </Card>
          <Card className="space-y-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-fixed text-primary">
              <Thermometer className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Temperatur</p>
              <p className="mt-1 font-sans text-3xl font-semibold text-on-surface">{hive.temperature || "--"} °C</p>
            </div>
          </Card>
          <Card className="space-y-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary-container text-primary">
              <Wind className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Luftfeuchtigkeit</p>
              <p className="mt-1 font-sans text-3xl font-semibold text-on-surface">{hive.humidity || "--"} %</p>
            </div>
          </Card>
        </section>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;

            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition-all",
                  active
                    ? "bg-primary text-white shadow-[0_12px_25px_rgba(6,27,14,0.18)]"
                    : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="space-y-6 pb-2">
          {activeTab === "logbuch" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="flex items-end justify-between gap-4">
              <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Logbuch</p>
              <h2 className="mt-1 font-sans text-3xl font-bold text-primary">Was zuletzt passiert ist</h2>
                </div>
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
              </div>

              {!canEditHive && (
                <p className="-mt-2 text-xs text-on-surface-variant">
                  Nur Bearbeiter, Admins und Besitzer können neue Logbucheinträge anlegen.
                </p>
              )}

              {notes?.length === 0 ? (
                <Card className="space-y-3 px-6 py-8 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[1.5rem] bg-secondary-container text-primary">
                    <Leaf className="h-6 w-6" />
                  </div>
                  <p className="font-sans text-2xl font-semibold text-on-surface">Noch keine Einträge</p>
                  <p className="text-sm leading-6 text-on-surface-variant">Halte die erste Durchsicht oder Beobachtung fest.</p>
                </Card>
              ) : (
                notes?.map((note) => (
                  <div key={note.id} className="relative pl-6 pb-6 last:pb-0">
                    <div className="absolute left-[9px] top-2 bottom-0 w-px bg-outline-variant/40 last:bg-transparent" />
                    <div className="absolute left-0 top-1.5 h-5 w-5 rounded-full border-[3px] border-background bg-primary" />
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
            </motion.div>
          )}

          {activeTab === "behandlung" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Behandlungen</p>
              <h2 className="mt-1 font-sans text-3xl font-bold text-primary">Geplante Behandlungen</h2>
              </div>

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
                      <Badge variant={treatment.status === "Erledigt" ? "success" : "warning"}>{treatment.status}</Badge>
                    </div>
                  {treatment.dosage ? <p className="text-sm text-on-surface-variant">Dosierung: {treatment.dosage}</p> : null}
                </Card>
              ))}
              {(!treatments || treatments.length === 0) && (
                <Card className="space-y-3 px-6 py-8 text-center">
                  <p className="font-sans text-2xl font-semibold text-on-surface">Keine Behandlungen</p>
                  <p className="text-sm leading-6 text-on-surface-variant">Für dieses Volk ist gerade nichts geplant.</p>
                </Card>
              )}
            </motion.div>
          )}

          {activeTab === "königin" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Königin</p>
                <h2 className="mt-1 font-sans text-3xl font-bold text-primary">Königinnenverlauf</h2>
              </div>

              {queenHistory?.map((queen) => (
                <Card key={queen.id} className="flex items-center gap-4">
                  <div
                    className="flex h-14 w-14 items-center justify-center rounded-full text-lg font-sans font-bold text-white shadow-inner"
                    style={{ backgroundColor: queen.color || "#1b3022" }}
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
                <Card className="space-y-3 px-6 py-8 text-center">
                  <p className="font-sans text-2xl font-semibold text-on-surface">Keine Königinnen-Historie</p>
                  <p className="text-sm leading-6 text-on-surface-variant">Hier erscheinen Einträge zur Königin, sobald du sie speicherst.</p>
                </Card>
              )}
            </motion.div>
          )}

          {activeTab === "media" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Medien</p>
                <h2 className="mt-1 font-sans text-3xl font-bold text-primary">Fotos speichern</h2>
              </div>

              <Card className="space-y-5 px-6 py-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.75rem] bg-secondary-container text-primary">
                  {isPhotoUploading ? (
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                  ) : (
                    <Camera className="h-8 w-8" />
                  )}
                </div>
                <div className="space-y-2">
                  <h3 className="font-sans text-2xl font-semibold text-on-surface">Bild hochladen</h3>
                  <p className="text-sm leading-6 text-on-surface-variant">
                    Lade ein Foto hoch, um den Zustand später leichter zu vergleichen.
                  </p>
                </div>
                <label className={cn("inline-block", canEditHive ? "cursor-pointer" : "cursor-not-allowed opacity-60")}>
                  <div className="inline-flex items-center justify-center rounded-[1.25rem] bg-primary px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_36px_rgba(6,27,14,0.22)] transition-colors hover:bg-primary/90">
                    Foto hochladen
                  </div>
                  <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} disabled={isPhotoUploading || !canEditHive} />
                </label>
                {!canEditHive && <p className="text-xs text-on-surface-variant">Nur Bearbeiter und Admins können Fotos hochladen.</p>}
              </Card>

              <div className="grid grid-cols-2 gap-4">
                {photos?.map((photo) => (
                  <Card key={photo.id} className="p-0 overflow-hidden">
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
                  </Card>
                ))}
                {(!photos || photos.length === 0) && (
                  <Card className="col-span-2 space-y-2 px-6 py-8 text-center">
                    <p className="font-sans text-2xl font-semibold text-on-surface">Noch keine Fotos</p>
                    <p className="text-sm leading-6 text-on-surface-variant">Sobald du ein Bild hochlädst, erscheint es hier.</p>
                  </Card>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "aktivität" && canViewAudit && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Aktivität</p>
                  <h2 className="mt-1 font-sans text-3xl font-bold text-primary">Änderungen</h2>
                </div>
                <Badge variant="outline">{auditEvents?.length ?? 0} Einträge</Badge>
              </div>

              {auditEvents?.length === 0 ? (
                <Card className="space-y-3 px-6 py-8 text-center">
                  <p className="font-sans text-2xl font-semibold text-on-surface">Noch keine Einträge</p>
                  <p className="text-sm leading-6 text-on-surface-variant">Hier siehst du, wer was zuletzt geändert hat.</p>
                </Card>
              ) : (
                auditEvents?.map((event) => (
                  <Card key={event.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-on-surface">{getAuditActionLabel(event.action)}</p>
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
            </motion.div>
          )}
        </div>
      </div>

        <Dialog isOpen={isNoteOpen} onClose={() => setIsNoteOpen(false)} title="Neue Notiz">
        <form onSubmit={handleAddNote} className="space-y-4">
          <div className="space-y-2">
            <label className="ml-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Art</label>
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
