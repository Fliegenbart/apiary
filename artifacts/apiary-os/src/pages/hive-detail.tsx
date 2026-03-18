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
import { ArrowLeft, Plus, Droplets, Thermometer, Wind, Camera, CheckCircle2, Calendar } from "lucide-react";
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
  const tabs = ["Logbuch", "Behandlung", "Königin", "Media", ...(canViewAudit ? ["Aktivität"] : [])];
  const roleLabels: Record<string, string> = {
    viewer: "Leser",
    editor: "Bearbeiter",
    admin: "Admin",
    owner: "Besitzer",
  };

  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const [newNote, setNewNote] = useState({ content: "", type: "General" });
  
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
    setNewNote({ content: "", type: "General" });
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

  if (isHiveLoading || !hive) return <AppLayout><div className="flex h-screen items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div></AppLayout>;

  return (
    <AppLayout>
      <div className="bg-gradient-to-b from-amber-900 to-amber-700 pt-12 pb-24 px-6 relative">
        <Link href="/" className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white mb-6 hover:bg-white/30 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex justify-between items-start">
          <div className="text-white">
            <h1 className="text-3xl font-serif font-bold mb-1">{hive.name}</h1>
            <p className="text-amber-100/80">{hive.location}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge variant="outline" className="text-white border-white/30 bg-white/10">{hive.strength}</Badge>
            <Badge variant={canEditHive ? "success" : "outline"} className="bg-white/15 text-white border-white/20">
              {roleLabels[accessRole] || accessRole}
            </Badge>
          </div>
        </div>
      </div>

      <div className="px-6 -mt-16 relative z-10 mb-6">
        <Card className="flex items-center justify-between p-4 shadow-xl shadow-black/5">
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 bg-amber-50 rounded-full flex items-center justify-center mb-1 text-amber-600"><Droplets className="w-5 h-5"/></div>
            <span className="text-xs font-medium text-muted-foreground">Gewicht</span>
            <span className="font-bold text-foreground">{hive.weight || '--'} kg</span>
          </div>
          <div className="w-px h-10 bg-border" />
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 bg-rose-50 rounded-full flex items-center justify-center mb-1 text-rose-500"><Thermometer className="w-5 h-5"/></div>
            <span className="text-xs font-medium text-muted-foreground">Temp</span>
            <span className="font-bold text-foreground">{hive.temperature || '--'} °C</span>
          </div>
          <div className="w-px h-10 bg-border" />
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center mb-1 text-blue-500"><Wind className="w-5 h-5"/></div>
            <span className="text-xs font-medium text-muted-foreground">Feuchte</span>
            <span className="font-bold text-foreground">{hive.humidity || '--'} %</span>
          </div>
        </Card>
      </div>

      <div className="px-2 mb-6 overflow-x-auto hide-scrollbar">
        <div className="flex gap-2 min-w-max px-4">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab.toLowerCase())}
              className={cn(
                "px-5 py-2.5 rounded-full text-sm font-medium transition-all",
                activeTab === tab.toLowerCase() ? "bg-foreground text-background shadow-md" : "bg-white text-muted-foreground border border-border/50 hover:bg-stone-50"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="px-6 pb-20">
        {activeTab === "logbuch" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-serif font-bold text-lg">Einträge</h3>
              <Button size="sm" variant="outline" onClick={() => setIsNoteOpen(true)} className="h-9 rounded-full px-4" disabled={!canEditHive}>
                <Plus className="w-4 h-4 mr-1"/> Neu
              </Button>
            </div>
            {!canEditHive && (
              <p className="text-xs text-muted-foreground -mt-2">
                Nur Bearbeiter, Admins und Besitzer können neue Logbucheinträge anlegen.
              </p>
            )}
            
            {notes?.length === 0 ? (
              <p className="text-muted-foreground text-center py-8 text-sm">Noch keine Einträge im Logbuch.</p>
            ) : (
              notes?.map(note => (
                <div key={note.id} className="relative pl-6 pb-6 last:pb-0">
                  <div className="absolute left-[9px] top-2 bottom-0 w-px bg-border last:bg-transparent" />
                  <div className="absolute left-0 top-1.5 w-5 h-5 rounded-full border-[3px] border-background bg-primary" />
                  <div className="bg-white rounded-2xl p-4 shadow-sm border border-border/40">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-medium text-primary">{note.type}</span>
                      <span className="text-xs text-muted-foreground">{formatDateTime(note.createdAt)}</span>
                    </div>
                    <p className="text-sm text-foreground/90 leading-relaxed">{note.content}</p>
                  </div>
                </div>
              ))
            )}
          </motion.div>
        )}

        {activeTab === "behandlung" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            {treatments?.map(treatment => (
              <Card key={treatment.id} className="p-4 border-l-4 border-l-secondary">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-foreground">{treatment.type}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{treatment.product || "Kein Produkt"}</p>
                    <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Geplant: {formatDate(treatment.plannedDate)}
                    </p>
                  </div>
                  <Badge variant={treatment.status === "Erledigt" ? "success" : "warning"}>{treatment.status}</Badge>
                </div>
              </Card>
            ))}
            {(!treatments || treatments.length === 0) && (
              <p className="text-center text-muted-foreground py-8">Keine Behandlungen für dieses Volk.</p>
            )}
          </motion.div>
        )}

        {activeTab === "königin" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            {queenHistory?.map(queen => (
              <Card key={queen.id} className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-serif font-bold shadow-inner" style={{ backgroundColor: queen.color || '#ccc' }}>
                  Q
                </div>
                <div>
                  <h4 className="font-bold">{queen.queenName || "Unbenannt"} <span className="text-muted-foreground text-sm font-normal">({queen.breed})</span></h4>
                  <p className="text-sm text-muted-foreground mt-1">Eingesetzt: {formatDate(queen.introduced)}</p>
                  <Badge variant="outline" className="mt-2">{queen.status}</Badge>
                </div>
              </Card>
            ))}
             {(!queenHistory || queenHistory.length === 0) && (
              <p className="text-center text-muted-foreground py-8">Keine Königinnen-Historie vorhanden.</p>
            )}
          </motion.div>
        )}

        {activeTab === "media" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-dashed border-border text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
                {isPhotoUploading ? <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" /> : <Camera className="w-8 h-8" />}
              </div>
              <h3 className="font-serif font-bold text-lg mb-2">Rahmen-Analyse</h3>
              <p className="text-sm text-muted-foreground mb-4">Laden Sie ein Foto eines Rähmchens hoch für automatische KI-Erkennung von Brut und Varroa.</p>
              <label className={cn("inline-block", canEditHive ? "cursor-pointer" : "cursor-not-allowed opacity-60")}>
                <div className="bg-foreground text-background px-6 py-3 rounded-full text-sm font-medium hover:bg-foreground/90 transition-colors">
                  Foto auswählen
                </div>
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} disabled={isPhotoUploading || !canEditHive} />
              </label>
              {!canEditHive && <p className="text-xs text-muted-foreground mt-3">Foto-Uploads sind für Bearbeiter/Admins vorbehalten.</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              {photos?.map(photo => (
                <div key={photo.id} className="relative rounded-2xl overflow-hidden aspect-[3/4] group">
                  <img src={photo.url} alt="Wabe" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <p className="text-white text-xs opacity-80">{formatDate(photo.createdAt)}</p>
                    {photo.analysisHealth && (
                      <div className="flex items-center gap-1 mt-1 text-emerald-400 text-xs font-medium">
                        <CheckCircle2 className="w-3 h-3" /> {photo.analysisHealth}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === "aktivität" && canViewAudit && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-serif font-bold text-lg">Audit-Verlauf</h3>
              <Badge variant="outline">{auditEvents?.length ?? 0} Einträge</Badge>
            </div>
            {auditEvents?.length === 0 ? (
              <p className="text-muted-foreground text-center py-8 text-sm">Noch keine sicherheitsrelevanten Aktionen protokolliert.</p>
            ) : (
              auditEvents?.map((event) => (
                <Card key={event.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-foreground">{getAuditActionLabel(event.action)}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {event.actorName || "System"} · {formatDateTime(event.createdAt)}
                      </p>
                    </div>
                    <Badge variant="outline" className="capitalize">{event.entityType}</Badge>
                  </div>
                  {event.metadata && Object.keys(event.metadata).length > 0 && (
                    <p className="text-xs text-muted-foreground mt-3">
                      {JSON.stringify(event.metadata)}
                    </p>
                  )}
                </Card>
              ))
            )}
          </motion.div>
        )}
      </div>

      <Dialog isOpen={isNoteOpen} onClose={() => setIsNoteOpen(false)} title="Neuer Eintrag">
        <form onSubmit={handleAddNote} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground/80 pl-1">Kategorie</label>
            <div className="flex flex-wrap gap-2">
              {['Allgemein', 'Fütterung', 'Honigraum', 'Durchsicht'].map(t => (
                <div 
                  key={t} 
                  onClick={() => setNewNote({...newNote, type: t})}
                  className={cn("px-4 py-2 text-sm rounded-xl border cursor-pointer transition-all", newNote.type === t ? "border-primary bg-primary/10 text-primary font-medium" : "border-border text-muted-foreground hover:bg-stone-50")}
                >
                  {t}
                </div>
              ))}
            </div>
          </div>
          <Textarea label="Bericht" value={newNote.content} onChange={e => setNewNote({...newNote, content: e.target.value})} rows={5} required placeholder="Was ist Ihnen aufgefallen?" />
          <Button type="submit" size="lg" className="mt-4" isLoading={createNote.isPending}>Speichern</Button>
        </form>
      </Dialog>
    </AppLayout>
  );
}
