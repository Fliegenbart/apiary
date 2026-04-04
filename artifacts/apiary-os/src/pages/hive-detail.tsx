import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useRoute } from "wouter";
import {
  getHiveAuditEventsQueryKey,
  getHiveQueryKey,
  getListHivesQueryKey,
  getListMembersQueryKey,
  getListNotesQueryKey,
  getListPhotosQueryKey,
  getListVoiceNotesQueryKey,
  useCreateNote,
  useGetConditions,
  useGetHive,
  useGetMe,
  useGetQueenHistory,
  useListHiveAuditEvents,
  useListHiveTreatments,
  useListMembers,
  useListNotes,
  useListPhotos,
  useListVoiceNotes,
  useUpdateHive,
  useUploadPhoto,
  useUploadVoiceNote,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { AppLayout } from "@/components/layout";
import {
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  HoneycombDecoration,
  Input,
  PageLoader,
  SectionHeader,
  StatValue,
  Textarea,
} from "@/components/ui";
import { getPhotoUploadFeedback } from "@/lib/photo-upload-feedback";
import { getAuditEntityLabel, getAuditMetadataLines } from "@/lib/audit-event-display";
import {
  FLIGHT_PATH_OPTIONS,
  HEAT_RISK_OPTIONS,
  HIVE_STATUS_OPTIONS,
  HIVE_STRENGTH_OPTIONS,
  INSPECTION_SPACE_OPTIONS,
  SITE_ACCESS_OPTIONS,
  SITE_TYPE_OPTIONS,
} from "@/lib/hive-profile";
import {
  deriveMicroclimateStatus,
  deriveUrbanSiteProfile,
  deriveUrbanSwarmAlert,
  type UrbanHiveSnapshot,
} from "@/lib/urban-insights";
import { cn, formatDate, formatDateTime } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  Calendar,
  Camera,
  CheckCircle2,
  Compass,
  Droplets,
  Leaf,
  MapPin,
  Mic,
  PencilLine,
  Plus,
  RadioTower,
  ShieldAlert,
  ShieldCheck,
  Thermometer,
  Wind,
} from "lucide-react";

type HiveProfileDraft = {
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
  publicCardEnabled: boolean;
  publicCardTitle: string;
  publicCardBody: string;
  notes: string;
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

export default function HiveDetail() {
  const [, params] = useRoute("/hives/:hiveId");
  const hiveId = parseInt(params?.hiveId || "0", 10);
  const routeSearch =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const initialTab = routeSearch?.get("tab") || "standort";
  const initialCompose = routeSearch?.get("compose") || "";

  const { data: currentUser } = useGetMe();
  const { data: hive, isLoading: isHiveLoading } = useGetHive(hiveId);
  const { data: conditions } = useGetConditions();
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
  const { data: voiceNotes } = useListVoiceNotes(hiveId, {
    query: {
      enabled: hiveId > 0,
      queryKey: getListVoiceNotesQueryKey(hiveId),
    },
  });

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
  const updateHive = useUpdateHive();
  const uploadPhoto = useUploadPhoto();
  const uploadVoiceNote = useUploadVoiceNote();

  const [activeTab, setActiveTab] = useState(initialTab);
  const prevTabIndex = useRef(0);
  const tabs = useMemo(
    () => [
      { key: "standort", label: "Standort" },
      { key: "logbuch", label: "Logbuch" },
      { key: "pflege", label: "Pflege" },
      { key: "königin", label: "Königin" },
      { key: "media", label: "Fotos" },
      { key: "voice", label: "Audio" },
      ...(canViewAudit ? [{ key: "aktivität", label: "Aktivität" }] : []),
    ],
    [canViewAudit],
  );
  const activeTabIndex = tabs.findIndex((tab) => tab.key === activeTab);
  const tabDirection = activeTabIndex >= prevTabIndex.current ? 1 : -1;

  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [newNote, setNewNote] = useState({ content: "", type: "Allgemein" });
  const [profileDraft, setProfileDraft] = useState<HiveProfileDraft>({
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
    publicCardEnabled: false,
    publicCardTitle: "",
    publicCardBody: "",
    notes: "",
  });
  const [isPhotoUploading, setIsPhotoUploading] = useState(false);
  const [isVoiceUploading, setIsVoiceUploading] = useState(false);
  const [photoUploadNotice, setPhotoUploadNotice] = useState<{
    tone: "info" | "success" | "error";
    message: string;
  } | null>(null);
  const [voiceUploadNotice, setVoiceUploadNotice] = useState<string | null>(null);

  const roleLabels: Record<string, string> = {
    viewer: "Gast",
    editor: "Mitbetreuend",
    admin: "Admin",
    owner: "Besitz",
  };

  useEffect(() => {
    if (!tabs.some((tab) => tab.key === activeTab)) {
      setActiveTab("standort");
    }
  }, [activeTab, tabs]);

  useEffect(() => {
    if (!hive) return;
    setProfileDraft({
      name: hive.name,
      location: hive.location,
      strength: hive.strength || "Mittel",
      status: hive.status || "Aktiv",
      siteType: hive.siteType || "Dach",
      siteDescription: hive.siteDescription || "",
      sunExposure: hive.sunExposure || "",
      windProtection: hive.windProtection || "",
      waterSource: hive.waterSource || "",
      sensitiveArea: hive.sensitiveArea || "",
      siteAccess: (hive as UrbanHiveSnapshot).siteAccess || "Mittel",
      inspectionSpace: (hive as UrbanHiveSnapshot).inspectionSpace || "Genug Platz",
      flightPath: (hive as UrbanHiveSnapshot).flightPath || "Frei",
      heatRisk: (hive as UrbanHiveSnapshot).heatRisk || "Mittel",
      siteSketch: (hive as UrbanHiveSnapshot).siteSketch || "",
      neighborNotes: hive.neighborNotes || "",
      publicCardEnabled: hive.publicCardEnabled || false,
      publicCardTitle: hive.publicCardTitle || "",
      publicCardBody: hive.publicCardBody || "",
      notes: hive.notes || "",
    });
  }, [hive]);

  useEffect(() => {
    if (initialCompose === "note") {
      setActiveTab("logbuch");
      setIsNoteOpen(true);
    }
    if (initialCompose === "voice") {
      setActiveTab("voice");
    }
  }, [initialCompose]);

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
        return "Standortprofil bearbeitet";
      case "note.create":
        return "Logbucheintrag";
      case "treatment.create":
        return "Pflegeschritt geplant";
      case "treatment.update":
        return "Pflegeschritt aktualisiert";
      case "photo.upload":
        return "Bild festgehalten";
      case "voice_note.upload":
        return "Sprachnotiz gespeichert";
      case "neighborhood_log.create":
        return "Eintrag zur Nachbarschaft";
      default:
        return action.replaceAll(".", " · ");
    }
  };

  const handleAddNote = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canEditHive) return;
    await createNote.mutateAsync({ hiveId, data: newNote });
    await queryClient.invalidateQueries({ queryKey: getListNotesQueryKey(hiveId) });
    setIsNoteOpen(false);
    setNewNote({ content: "", type: "Allgemein" });
  };

  const handleSaveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    await updateHive.mutateAsync({ hiveId, data: profileDraft });
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: getHiveQueryKey(hiveId) }),
      queryClient.invalidateQueries({ queryKey: getListHivesQueryKey() }),
    ]);
    setIsProfileOpen(false);
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !canEditHive) return;

    setIsPhotoUploading(true);
    setPhotoUploadNotice({
      tone: "info",
      message: "Foto wird hochgeladen. Wenn KI aktiviert ist, kommt danach eine erste Einordnung dazu.",
    });

    try {
      const photo = await uploadPhoto.mutateAsync({ hiveId, data: { photo: file } });
      await queryClient.invalidateQueries({ queryKey: getListPhotosQueryKey(hiveId) });
      const feedback = getPhotoUploadFeedback(photo);
      setPhotoUploadNotice({ tone: "success", message: feedback.description });
      toast({ title: feedback.title, description: feedback.description });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Foto konnte nicht gespeichert werden. Bitte versuch es später noch einmal.";
      setPhotoUploadNotice({ tone: "error", message });
      toast({
        variant: "destructive",
        title: "Foto konnte nicht gespeichert werden",
        description: message,
      });
    } finally {
      setIsPhotoUploading(false);
      event.target.value = "";
    }
  };

  const handleVoiceUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !canEditHive) return;

    setIsVoiceUploading(true);
    setVoiceUploadNotice("Sprachnotiz wird gespeichert.");

    try {
      await uploadVoiceNote.mutateAsync({ hiveId, data: { audio: file } });
      await queryClient.invalidateQueries({ queryKey: getListVoiceNotesQueryKey(hiveId) });
      setVoiceUploadNotice("Sprachnotiz gespeichert.");
      toast({
        title: "Sprachnotiz gespeichert",
        description: "Die Aufnahme ist jetzt direkt beim Volk gespeichert.",
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Sprachnotiz konnte nicht gespeichert werden.";
      setVoiceUploadNotice(message);
      toast({
        variant: "destructive",
        title: "Sprachnotiz fehlgeschlagen",
        description: message,
      });
    } finally {
      setIsVoiceUploading(false);
      event.target.value = "";
    }
  };

  const handleTabChange = (tabKey: string) => {
    prevTabIndex.current = activeTabIndex;
    setActiveTab(tabKey);
  };

  const urbanHive = (hive ?? {}) as UrbanHiveSnapshot;
  const siteProfile = deriveUrbanSiteProfile(urbanHive);
  const microclimate = deriveMicroclimateStatus(urbanHive, conditions ?? {});
  const swarmStatus = deriveUrbanSwarmAlert({ hive: urbanHive, check: {} });
  const sitePhoto = photos?.[0] ?? null;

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
        <section className="relative">
          <div className="pointer-events-none absolute -right-6 -top-4 opacity-[0.06]">
            <HoneycombDecoration className="h-36 w-36" color="#1d211d" opacity={1} />
          </div>

          <div className="flex items-center justify-between gap-3">
            <Link
              href="/hives"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant transition-colors hover:bg-surface-container-high"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div className="flex items-center gap-2">
              {hive.siteType && <Badge variant="outline">{hive.siteType}</Badge>}
              <Badge variant="gold">{hive.strength}</Badge>
              <Badge variant="sage">{roleLabels[accessRole] || accessRole}</Badge>
            </div>
          </div>

          <div className="mt-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-overline text-secondary">Standort</p>
              <h1 className="mt-2 text-display text-primary">{hive.name}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-on-surface-variant">
                <MapPin className="h-3.5 w-3.5 text-secondary" />
                {hive.location}
              </p>
            </div>
            {canEditHive && (
              <Button size="sm" variant="outline" rounded onClick={() => setIsProfileOpen(true)}>
                <PencilLine className="h-4 w-4" />
                Bearbeiten
              </Button>
            )}
          </div>
        </section>

        <Card variant="filled" className="flex items-center divide-x divide-outline-variant/20 p-0">
          <div className="flex-1 px-4 py-4">
            <StatValue label="Gewicht" value={hive.weight ? `${hive.weight} kg` : "--"} accent="tertiary" />
          </div>
          <div className="flex-1 px-4 py-4">
            <StatValue
              label="Temperatur"
              value={hive.temperature ? `${hive.temperature}°C` : "--"}
              accent="primary"
            />
          </div>
          <div className="flex-1 px-4 py-4">
            <StatValue
              label="Feuchte"
              value={hive.humidity ? `${hive.humidity}%` : "--"}
              accent="secondary"
            />
          </div>
        </Card>

        <Card className="space-y-3 p-5">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-primary" />
            <p className="font-semibold text-on-surface">Kurzprofil</p>
          </div>
          <p className="font-sans text-xl font-semibold text-on-surface">
            {hive.siteDescription || "Zu diesem Standort gibt es noch keine Beschreibung."}
          </p>
          <p className="text-sm leading-6 text-on-surface-variant">{siteProfile.summary}</p>
          <div className="flex flex-wrap gap-2 text-xs">
            {hive.sunExposure && <Badge variant="outline">Licht: {hive.sunExposure}</Badge>}
            {hive.windProtection && <Badge variant="outline">Wind: {hive.windProtection}</Badge>}
            {hive.waterSource && <Badge variant="outline">Wasser: {hive.waterSource}</Badge>}
            {urbanHive.heatRisk && <Badge variant="gold">Hitze: {urbanHive.heatRisk}</Badge>}
            {hive.sensitiveArea && <Badge variant="warning">Sensibler Bereich: {hive.sensitiveArea}</Badge>}
            <Badge variant={siteProfile.level === "high" ? "warning" : siteProfile.level === "medium" ? "gold" : "sage"}>
              {siteProfile.title}
            </Badge>
          </div>
        </Card>

        <LayoutGroup>
          <div className="relative overflow-x-auto rounded-full bg-surface-container-low p-1">
            <div className="flex w-max min-w-full gap-1">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => handleTabChange(tab.key)}
                    className={cn(
                      "relative whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold transition-colors",
                      isActive ? "text-primary" : "text-on-surface-variant hover:text-on-surface",
                    )}
                  >
                    {isActive && (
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
          </div>
        </LayoutGroup>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: tabDirection * 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: tabDirection * -18 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="space-y-5"
          >
            {activeTab === "standort" && (
              <div className="space-y-4">
                <SectionHeader
                  overline="Standort"
                  title="Details"
                  action={
                    canEditHive ? (
                      <Button size="sm" variant="outline" rounded onClick={() => setIsProfileOpen(true)}>
                        <PencilLine className="h-4 w-4" />
                        Bearbeiten
                      </Button>
                    ) : undefined
                  }
                />

                <div className="grid grid-cols-2 gap-3">
                  <Card className="space-y-2 p-4">
                    <p className="text-overline text-secondary">Standorttyp</p>
                    <p className="text-sm text-on-surface">{hive.siteType || "Noch nicht eingetragen"}</p>
                  </Card>
                  <Card className="space-y-2 p-4">
                    <p className="text-overline text-secondary">Wasserquelle</p>
                    <p className="text-sm text-on-surface">{hive.waterSource || "Noch nicht eingetragen"}</p>
                  </Card>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Card className="space-y-2 p-4">
                    <p className="text-overline text-secondary">Zugang</p>
                    <p className="text-sm text-on-surface">{urbanHive.siteAccess || "Noch nicht eingetragen"}</p>
                  </Card>
                  <Card className="space-y-2 p-4">
                    <p className="text-overline text-secondary">Inspektionsfläche</p>
                    <p className="text-sm text-on-surface">{urbanHive.inspectionSpace || "Noch nicht eingetragen"}</p>
                  </Card>
                  <Card className="space-y-2 p-4">
                    <p className="text-overline text-secondary">Flugweg</p>
                    <p className="text-sm text-on-surface">{urbanHive.flightPath || "Noch nicht eingetragen"}</p>
                  </Card>
                  <Card className="space-y-2 p-4">
                    <p className="text-overline text-secondary">Hitzestress</p>
                    <p className="text-sm text-on-surface">{urbanHive.heatRisk || "Noch nicht eingetragen"}</p>
                  </Card>
                </div>

                <Card
                  variant={
                    siteProfile.level === "high"
                      ? "warm"
                      : siteProfile.level === "medium"
                        ? "filled"
                        : "glass"
                  }
                  className="space-y-3 p-5"
                >
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-primary" />
                    <p className="font-semibold text-on-surface">Standort-Risiko</p>
                  </div>
                  <p className="font-sans text-xl font-semibold text-on-surface">{siteProfile.title}</p>
                  <p className="text-sm leading-6 text-on-surface-variant">{siteProfile.summary}</p>
                  {siteProfile.flags.length > 0 && (
                    <div className="flex flex-wrap gap-2 text-xs">
                      {siteProfile.flags.map((flag) => (
                        <Badge
                          key={flag}
                          variant={siteProfile.level === "high" ? "warning" : "outline"}
                        >
                          {flag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </Card>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Card
                    variant={
                      microclimate.level === "high"
                        ? "warm"
                        : microclimate.level === "medium"
                          ? "filled"
                          : "glass"
                    }
                    className="space-y-3 p-5"
                  >
                    <div className="flex items-center gap-2">
                      <Thermometer className="h-4 w-4 text-primary" />
                      <p className="font-semibold text-on-surface">Mikroklima heute</p>
                    </div>
                    <p className="text-sm leading-6 text-on-surface-variant">{microclimate.summary}</p>
                    {conditions && (
                      <p className="text-xs text-on-surface-variant/80">
                        Wetter gerade: {conditions.temperature}°C · {conditions.windSpeed} km/h Wind
                      </p>
                    )}
                  </Card>

                  <Card
                    variant={
                      swarmStatus.level === "red"
                        ? "warm"
                        : swarmStatus.level === "yellow"
                          ? "filled"
                          : "glass"
                    }
                    className="space-y-3 p-5"
                  >
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-primary" />
                      <p className="font-semibold text-on-surface">Schwarmstatus</p>
                    </div>
                    <p className="font-sans text-xl font-semibold text-on-surface">{swarmStatus.title}</p>
                    <p className="text-sm leading-6 text-on-surface-variant">{swarmStatus.message}</p>
                    <p className="text-xs text-on-surface-variant/80">
                      Richtwert: spätestens in {swarmStatus.followUpDays} Tagen wieder kurz schauen.
                    </p>
                  </Card>
                </div>

                <Card className="space-y-3 p-5">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-primary" />
                    <p className="font-semibold text-on-surface">Umfeld</p>
                  </div>
                  <p className="text-sm leading-6 text-on-surface-variant">
                    {hive.neighborNotes || "Noch keine Hinweise zum Umfeld eingetragen."}
                  </p>
                </Card>

                <Card className="space-y-3 p-5">
                  <div className="flex items-center gap-2">
                    <Camera className="h-4 w-4 text-primary" />
                    <p className="font-semibold text-on-surface">Standortfoto oder Skizze</p>
                  </div>
                  {sitePhoto ? (
                    <div className="space-y-3">
                      <div className="overflow-hidden rounded-[1.5rem]">
                        <img
                          src={sitePhoto.url}
                          alt={`Standortfoto von ${hive.name}`}
                          className="aspect-[16/10] w-full object-cover"
                        />
                      </div>
                      <p className="text-xs text-on-surface-variant">
                        Letztes Foto vom {formatDate(sitePhoto.createdAt)}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm leading-6 text-on-surface-variant">
                      Noch kein Foto hinterlegt. Du kannst im Reiter Fotos schnell ein Standortbild ergänzen.
                    </p>
                  )}
                  <p className="text-sm leading-6 text-on-surface-variant">
                    {urbanHive.siteSketch || "Noch keine Skizze oder Zugangsnotiz hinterlegt."}
                  </p>
                </Card>

                <Card variant={hive.publicCardEnabled ? "warm" : "outlined"} className="space-y-3 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-on-surface">Öffentliche Standortkarte</p>
                    <Badge variant={hive.publicCardEnabled ? "gold" : "outline"}>
                      {hive.publicCardEnabled ? "Aktiv" : "Inaktiv"}
                    </Badge>
                  </div>
                  <p className="font-sans text-xl font-semibold text-on-surface">
                    {hive.publicCardTitle || "Noch kein Titel"}
                  </p>
                  <p className="text-sm leading-6 text-on-surface-variant">
                    {hive.publicCardBody || "Hier kannst du einen kurzen Text für QR-Code oder Aushang hinterlegen."}
                  </p>
                </Card>
              </div>
            )}

            {activeTab === "logbuch" && (
              <div className="space-y-4">
                <SectionHeader
                  overline="Notizen"
                  title="Notizen"
                  action={
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setIsNoteOpen(true)}
                      rounded
                      disabled={!canEditHive}
                    >
                      <Plus className="h-4 w-4" />
                      Eintrag
                    </Button>
                  }
                />

                {!canEditHive && (
                  <p className="text-xs text-on-surface-variant">
                    Neue Einträge können nur Mitbetreuende, Admins und Besitzer anlegen.
                  </p>
                )}

                {notes && notes.length > 0 ? (
                  notes.map((note) => (
                    <div key={note.id} className="relative pl-6 pb-6 last:pb-0">
                      <div className="absolute left-[9px] top-2 bottom-0 w-px bg-outline-variant/30 last:bg-transparent" />
                      <div
                        className="absolute left-0 top-1.5 h-5 w-5 bg-primary"
                        style={{ clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" }}
                      />
                      <Card className="space-y-2 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <Badge variant="outline">{note.type}</Badge>
                          <span className="text-xs text-on-surface-variant">{formatDateTime(note.createdAt)}</span>
                        </div>
                        <p className="text-sm leading-6 text-on-surface">{note.content}</p>
                      </Card>
                    </div>
                  ))
                ) : (
                  <EmptyState
                    icon={Leaf}
                    title="Noch keine Notiz"
                    description="Der erste Eintrag erscheint hier, sobald du etwas notierst."
                  />
                )}
              </div>
            )}

            {activeTab === "pflege" && (
              <div className="space-y-4">
                <SectionHeader overline="Pflegeschritte" title="Geplant und erledigt" />
                

                {treatments && treatments.length > 0 ? (
                  treatments.map((treatment) => (
                    <Card key={treatment.id} className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-on-surface">{treatment.type}</h3>
                          <p className="mt-1 text-sm text-on-surface-variant">{treatment.product || "Kein Produkt eingetragen"}</p>
                        </div>
                        <Badge variant={treatment.status === "Erledigt" ? "sage" : "gold"}>{treatment.status}</Badge>
                      </div>
                      <p className="flex items-center gap-1.5 text-xs text-on-surface-variant">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(treatment.plannedDate)}
                      </p>
                      {treatment.notes && <p className="text-sm leading-6 text-on-surface-variant">{treatment.notes}</p>}
                    </Card>
                  ))
                ) : (
                  <EmptyState
                    icon={Calendar}
                    title="Noch kein Pflegeschritt"
                    description="Geplante Maßnahmen erscheinen hier."
                  />
                )}
              </div>
            )}

            {activeTab === "königin" && (
              <div className="space-y-4">
                <SectionHeader overline="Königin" title="Verlauf" />

                {queenHistory && queenHistory.length > 0 ? (
                  queenHistory.map((queen) => (
                    <Card key={queen.id} className="flex items-center gap-4 p-4">
                      <div
                        className="flex h-14 w-14 items-center justify-center text-lg font-sans font-bold text-white"
                        style={{
                          backgroundColor: queen.color || "#1d211d",
                          clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
                        }}
                      >
                        Q
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-on-surface">
                          {queen.queenName || "Ohne Namen"}{" "}
                          <span className="text-sm font-normal text-on-surface-variant">({queen.breed})</span>
                        </h3>
                        <p className="mt-1 text-sm text-on-surface-variant">Eingesetzt: {formatDate(queen.introduced)}</p>
                        <Badge variant="outline" className="mt-2">
                          {queen.status}
                        </Badge>
                      </div>
                    </Card>
                  ))
                ) : (
                  <EmptyState
                    icon={Leaf}
                    title="Noch kein Eintrag zur Königin"
                    description="Informationen zur Königin erscheinen hier, sobald du sie ergänzt."
                  />
                )}
              </div>
            )}

            {activeTab === "media" && (
              <div className="space-y-4">
                <SectionHeader overline="Fotos" title="Fotos" />

                <Card variant="warm" className="space-y-5 px-6 py-6 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.75rem] bg-secondary-container text-primary">
                    {isPhotoUploading ? (
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    ) : (
                      <Camera className="h-8 w-8" />
                    )}
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-headline text-on-surface">Foto hinzufügen</h3>
                    <p className="text-sm leading-6 text-on-surface-variant">
                      Fotos helfen dir, Entwicklungen später besser nachzuvollziehen. Wenn KI aktiviert ist, kommt eine erste Einordnung dazu.
                    </p>
                  </div>
                  <label
                    className={cn(
                      "inline-block",
                      canEditHive ? "cursor-pointer" : "cursor-not-allowed opacity-60",
                    )}
                  >
                    <div className="inline-flex items-center justify-center rounded-[1.25rem] bg-primary px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_36px_rgba(29,33,29,0.22)]">
                      Foto auswählen
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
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
                </Card>

                <div className="grid grid-cols-2 gap-4">
                  {photos && photos.length > 0 ? (
                    photos.map((photo) => (
                      <Card key={photo.id} className="overflow-hidden p-0">
                        <div className="relative aspect-[3/4]">
                          <img src={photo.url} alt="Volk" className="h-full w-full object-cover" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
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
                        {(photo.analysisHealth || photo.analysisBrood || photo.analysisVarroa || photo.analysisIssues) && (
                          <div className="space-y-2 px-4 py-4">
                            <p className="text-overline text-secondary">Bildnotiz</p>
                            {photo.analysisHealth && (
                              <p className="text-sm text-on-surface">
                                <span className="font-semibold text-primary">Zustand:</span> {photo.analysisHealth}
                              </p>
                            )}
                            {photo.analysisBrood && (
                              <p className="text-sm text-on-surface">
                                <span className="font-semibold text-primary">Brutbild:</span> {photo.analysisBrood}
                              </p>
                            )}
                            {photo.analysisVarroa && (
                              <p className="text-sm text-on-surface">
                                <span className="font-semibold text-primary">Varroa:</span> {photo.analysisVarroa}
                              </p>
                            )}
                            {photo.analysisIssues && (
                              <p className="text-sm text-on-surface">
                                <span className="font-semibold text-primary">Hinweis:</span> {photo.analysisIssues}
                              </p>
                            )}
                          </div>
                        )}
                      </Card>
                    ))
                  ) : (
                    <div className="col-span-2">
                      <EmptyState
                        icon={Camera}
                        title="Noch kein Foto"
                        description="Das erste Foto erscheint hier, sobald du eins hochlädst."
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "voice" && (
              <div className="space-y-4">
                <SectionHeader overline="Sprachnotizen" title="Sprachnotizen" />

                <Card className="space-y-4 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-[1rem] bg-secondary-container text-primary">
                      {isVoiceUploading ? (
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                      ) : (
                        <Mic className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-on-surface">Sprachnotiz hinzufügen</p>
                      <p className="text-sm text-on-surface-variant">
                        Für alles, was du lieber direkt einsprichst.
                      </p>
                    </div>
                  </div>

                  <label
                    className={cn(
                      "inline-block",
                      canEditHive ? "cursor-pointer" : "cursor-not-allowed opacity-60",
                    )}
                  >
                    <div className="inline-flex items-center justify-center rounded-[1.25rem] bg-primary px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_36px_rgba(29,33,29,0.22)]">
                      Aufnahme auswählen
                    </div>
                    <input
                      type="file"
                      accept="audio/*"
                      capture
                      className="hidden"
                      onChange={handleVoiceUpload}
                      disabled={isVoiceUploading || !canEditHive}
                    />
                  </label>

                  {voiceUploadNotice && (
                    <p className="text-sm leading-6 text-on-surface-variant">{voiceUploadNotice}</p>
                  )}
                </Card>

                {voiceNotes && voiceNotes.length > 0 ? (
                  <div className="space-y-3">
                    {voiceNotes.map((voiceNote) => (
                      <Card key={voiceNote.id} className="space-y-3 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-on-surface">{voiceNote.filename}</p>
                            <p className="text-xs text-on-surface-variant">{formatDateTime(voiceNote.createdAt)}</p>
                          </div>
                          {voiceNote.duration ? (
                            <Badge variant="outline">{Math.round(voiceNote.duration)} s</Badge>
                          ) : null}
                        </div>
                        <audio controls className="w-full">
                          <source src={voiceNote.url} />
                        </audio>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={Mic}
                    title="Noch keine Sprachnotiz"
                    description="Die erste Sprachnotiz erscheint hier, sobald du eine Aufnahme speicherst."
                  />
                )}
              </div>
            )}

            {activeTab === "aktivität" && canViewAudit && (
              <div className="space-y-4">
                <SectionHeader
                  overline="Verlauf"
                  title="Änderungen am Standort"
                  action={<Badge variant="outline">{auditEvents?.length ?? 0}</Badge>}
                />

                {auditEvents && auditEvents.length > 0 ? (
                  auditEvents.map((event) => (
                    <Card key={event.id} className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-on-surface">{getAuditActionLabel(event.action)}</p>
                          <p className="mt-1 text-xs text-on-surface-variant">
                            {event.actorName || "System"} · {formatDateTime(event.createdAt)}
                          </p>
                        </div>
                        <Badge variant="outline">{getAuditEntityLabel(event.entityType)}</Badge>
                      </div>
                      {event.metadata && getAuditMetadataLines(event.metadata).length > 0 && (
                        <div className="rounded-2xl bg-surface-container-low px-4 py-3">
                          <ul className="space-y-1 text-xs text-on-surface-variant">
                            {getAuditMetadataLines(event.metadata).map((line) => (
                              <li key={line}>{line}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </Card>
                  ))
                ) : (
                  <EmptyState
                    icon={RadioTower}
                    title="Noch keine Aktivität"
                    description="Änderungen an diesem Standort erscheinen hier."
                  />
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
                    onClick={() => setNewNote((current) => ({ ...current, type }))}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm font-semibold transition-all",
                      active
                        ? "bg-primary text-white shadow-[0_12px_25px_rgba(29,33,29,0.18)]"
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
            label="Was ist aufgefallen?"
            value={newNote.content}
            onChange={(event) => setNewNote((current) => ({ ...current, content: event.target.value }))}
            rows={5}
            required
            placeholder="Zum Beispiel: Ruhiger Flug, viel Pollen, Futter reicht noch."
          />
          <Button type="submit" size="lg" isLoading={createNote.isPending}>
            Eintrag speichern
          </Button>
        </form>
      </Dialog>

      <Dialog isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} title="Standort bearbeiten">
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <Input
            label="Name"
            value={profileDraft.name}
            onChange={(event) => setProfileDraft((current) => ({ ...current, name: event.target.value }))}
            required
          />
          <Input
            label="Adresse oder Kiez"
            value={profileDraft.location}
            onChange={(event) => setProfileDraft((current) => ({ ...current, location: event.target.value }))}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label="Standorttyp"
              value={profileDraft.siteType}
              options={SITE_TYPE_OPTIONS}
              onChange={(siteType) => setProfileDraft((current) => ({ ...current, siteType }))}
            />
            <SelectField
              label="Stärke"
              value={profileDraft.strength}
              options={HIVE_STRENGTH_OPTIONS}
              onChange={(strength) => setProfileDraft((current) => ({ ...current, strength }))}
            />
          </div>

          <SelectField
            label="Status"
            value={profileDraft.status}
            options={HIVE_STATUS_OPTIONS}
            onChange={(status) => setProfileDraft((current) => ({ ...current, status }))}
          />

          <Textarea
            label="Beschreibung"
            rows={3}
            value={profileDraft.siteDescription}
            onChange={(event) =>
              setProfileDraft((current) => ({ ...current, siteDescription: event.target.value }))
            }
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Sonnenlage"
              value={profileDraft.sunExposure}
              onChange={(event) => setProfileDraft((current) => ({ ...current, sunExposure: event.target.value }))}
            />
            <Input
              label="Windschutz"
              value={profileDraft.windProtection}
              onChange={(event) =>
                setProfileDraft((current) => ({ ...current, windProtection: event.target.value }))
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Wasserquelle"
              value={profileDraft.waterSource}
              onChange={(event) => setProfileDraft((current) => ({ ...current, waterSource: event.target.value }))}
            />
            <Input
              label="Sensible Umgebung"
              value={profileDraft.sensitiveArea}
              onChange={(event) =>
                setProfileDraft((current) => ({ ...current, sensitiveArea: event.target.value }))
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label="Zugang"
              value={profileDraft.siteAccess}
              options={SITE_ACCESS_OPTIONS}
              onChange={(siteAccess) => setProfileDraft((current) => ({ ...current, siteAccess }))}
            />
            <SelectField
              label="Inspektionsfläche"
              value={profileDraft.inspectionSpace}
              options={INSPECTION_SPACE_OPTIONS}
              onChange={(inspectionSpace) =>
                setProfileDraft((current) => ({ ...current, inspectionSpace }))
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label="Flugweg"
              value={profileDraft.flightPath}
              options={FLIGHT_PATH_OPTIONS}
              onChange={(flightPath) => setProfileDraft((current) => ({ ...current, flightPath }))}
            />
            <SelectField
              label="Hitzestress"
              value={profileDraft.heatRisk}
              options={HEAT_RISK_OPTIONS}
              onChange={(heatRisk) => setProfileDraft((current) => ({ ...current, heatRisk }))}
            />
          </div>

          <Textarea
            label="Skizze oder Zugangsnotiz"
            rows={3}
            value={profileDraft.siteSketch}
            onChange={(event) =>
              setProfileDraft((current) => ({ ...current, siteSketch: event.target.value }))
            }
          />

          <Textarea
            label="Nachbarschaftsnotiz"
            rows={3}
            value={profileDraft.neighborNotes}
            onChange={(event) =>
              setProfileDraft((current) => ({ ...current, neighborNotes: event.target.value }))
            }
          />

          <Textarea
            label="Interne Notiz"
            rows={3}
            value={profileDraft.notes}
            onChange={(event) => setProfileDraft((current) => ({ ...current, notes: event.target.value }))}
          />

          <label className="flex items-start gap-3 rounded-[1.5rem] bg-surface-container-low px-4 py-4">
            <input
              type="checkbox"
              checked={profileDraft.publicCardEnabled}
              onChange={(event) =>
                setProfileDraft((current) => ({ ...current, publicCardEnabled: event.target.checked }))
              }
              className="mt-1 h-4 w-4 rounded border-outline-variant text-primary"
            />
            <span className="space-y-1">
              <span className="block font-semibold text-on-surface">Öffentliche Standortkarte</span>
              <span className="block text-sm leading-6 text-on-surface-variant">
                Hinterlegt einen kurzen Text für QR-Code oder Aushang.
              </span>
            </span>
          </label>

          {profileDraft.publicCardEnabled && (
            <div className="space-y-3 rounded-[1.5rem] surface-warm p-4">
              <Input
                label="Kartentitel"
                value={profileDraft.publicCardTitle}
                onChange={(event) =>
                  setProfileDraft((current) => ({ ...current, publicCardTitle: event.target.value }))
                }
              />
              <Textarea
                label="Kartentext"
                rows={3}
                value={profileDraft.publicCardBody}
                onChange={(event) =>
                  setProfileDraft((current) => ({ ...current, publicCardBody: event.target.value }))
                }
              />
            </div>
          )}

          <Button type="submit" size="lg" isLoading={updateHive.isPending}>
            Änderungen speichern
          </Button>
        </form>
      </Dialog>
    </AppLayout>
  );
}
