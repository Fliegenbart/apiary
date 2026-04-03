import { useMemo, useState } from "react";
import {
  getListMembersQueryKey,
  getListNeighborhoodLogsQueryKey,
  useCreateInviteLink,
  useCreateNeighborhoodLog,
  useGetMe,
  useInviteMember,
  useListHives,
  useListMembers,
  useListNeighborhoodLogs,
  useRemoveMember,
} from "@workspace/api-client-react";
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
import {
  getNeighborhoodKindLabel,
  getNeighborhoodKindVariant,
  NEIGHBORHOOD_KIND_OPTIONS,
} from "@/lib/hive-profile";
import {
  AlertTriangle,
  Link as LinkIcon,
  Mail,
  Megaphone,
  QrCode,
  RadioTower,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";

type NeighborhoodDraft = {
  kind: "info" | "concern" | "incident";
  title: string;
  content: string;
};

const DEFAULT_DRAFT: NeighborhoodDraft = {
  kind: "info",
  title: "",
  content: "",
};

export default function Community() {
  const queryClient = useQueryClient();
  const { data: currentUser } = useGetMe();
  const { data: hives, isLoading: hivesLoading } = useListHives();
  const [selectedHiveId, setSelectedHiveId] = useState<number | null>(null);
  const activeHiveId = selectedHiveId || hives?.[0]?.id || 0;
  const activeHive = useMemo(
    () => hives?.find((hive) => hive.id === activeHiveId) ?? null,
    [activeHiveId, hives],
  );

  const { data: members, isLoading: membersLoading, refetch: refetchMembers } = useListMembers(
    activeHiveId || 1,
    {
      query: {
        enabled: Boolean(activeHiveId),
        queryKey: getListMembersQueryKey(activeHiveId || 1),
      },
    },
  );
  const { data: neighborhoodLogs, isLoading: logsLoading } = useListNeighborhoodLogs(activeHiveId || 1, {
    query: {
      enabled: Boolean(activeHiveId),
      queryKey: getListNeighborhoodLogsQueryKey(activeHiveId || 1),
    },
  });

  const inviteMember = useInviteMember();
  const createInviteLink = useCreateInviteLink();
  const createNeighborhoodLog = useCreateNeighborhoodLog();
  const removeMember = useRemoveMember();

  const [inviteEmail, setInviteEmail] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isNeighborhoodOpen, setIsNeighborhoodOpen] = useState(false);
  const [draft, setDraft] = useState<NeighborhoodDraft>(DEFAULT_DRAFT);

  const currentMembership = members?.find((member) => member.userEmail === currentUser?.email);
  const canManageMembers = currentMembership?.role === "owner" || currentMembership?.role === "admin";
  const canWriteNeighborhood =
    currentMembership?.role === "owner" ||
    currentMembership?.role === "admin" ||
    currentMembership?.role === "editor";

  const roleLabels: Record<string, string> = {
    viewer: "Gast",
    editor: "Mitbetreuend",
    admin: "Admin",
    owner: "Besitz",
  };

  const handleInvite = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!activeHiveId) return;
    await inviteMember.mutateAsync({ hiveId: activeHiveId, data: { email: inviteEmail, role: "editor" } });
    await refetchMembers();
    setInviteEmail("");
    setIsInviteOpen(false);
  };

  const handleCreateLink = async () => {
    if (!activeHiveId) return;
    const invite = await createInviteLink.mutateAsync({ hiveId: activeHiveId, data: { role: "viewer" } });
    setGeneratedLink(invite.token);
  };

  const handleCreateNeighborhoodEntry = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!activeHiveId) return;

    await createNeighborhoodLog.mutateAsync({ hiveId: activeHiveId, data: draft });
    await queryClient.invalidateQueries({ queryKey: getListNeighborhoodLogsQueryKey(activeHiveId) });
    setDraft(DEFAULT_DRAFT);
    setIsNeighborhoodOpen(false);
  };

  const handleRemoveMember = async (memberId: number) => {
    if (!activeHiveId) return;
    if (!confirm("Diese Person wirklich vom Standort lösen?")) return;
    await removeMember.mutateAsync({ hiveId: activeHiveId, memberId });
    await refetchMembers();
  };

  if (hivesLoading || membersLoading || logsLoading) {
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
          <p className="text-overline text-secondary">Rund um den Standort</p>
          <h1 className="text-display text-primary">Nachbarschaft</h1>
          <p className="max-w-[20rem] text-sm leading-6 text-on-surface-variant">
            Hier sammelst du Rückfragen, Hinweise und alles, was rund um den Standort wichtig wird.
          </p>
        </motion.section>

        {hives && hives.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {hives.map((hive) => {
              const active = hive.id === activeHiveId;
              return (
                <button
                  key={hive.id}
                  onClick={() => setSelectedHiveId(hive.id)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-primary text-white"
                      : "bg-surface-container-low text-on-surface-variant"
                  }`}
                >
                  {hive.name}
                </button>
              );
            })}
          </div>
        )}

        {activeHive ? (
          <Card variant="warm" className="space-y-4 p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-overline text-secondary">Standortkarte</p>
                <h2 className="mt-1 font-sans text-2xl font-semibold text-on-surface">{activeHive.name}</h2>
                <p className="mt-2 text-sm leading-6 text-on-surface-variant">
                  {activeHive.publicCardEnabled
                    ? activeHive.publicCardBody || activeHive.siteDescription || "Bereit für einen kurzen Einstieg per QR oder Aushang."
                    : "Hier kann später eine kurze öffentliche Karte daraus werden."}
                </p>
              </div>
              <Badge variant={activeHive.publicCardEnabled ? "gold" : "outline"}>
                {activeHive.publicCardEnabled ? "Sichtbar" : "Vorbereitet"}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-[1.25rem] bg-surface-container-lowest px-4 py-3">
                <p className="text-overline text-secondary">Sensible Umgebung</p>
                <p className="mt-1 text-on-surface">{activeHive.sensitiveArea || "Noch nichts vermerkt"}</p>
              </div>
              <div className="rounded-[1.25rem] bg-surface-container-lowest px-4 py-3">
                <p className="text-overline text-secondary">Nachbarschaftsnotiz</p>
                <p className="mt-1 text-on-surface">{activeHive.neighborNotes || "Noch nichts notiert"}</p>
              </div>
            </div>
          </Card>
          ) : (
            <EmptyState
              icon={RadioTower}
              title="Noch kein Standort gewählt"
              description="Sobald ein Volk da ist, kannst du hier Umfeld, Einträge und Zugänge verwalten."
            />
          )}

        <section className="grid gap-3 sm:grid-cols-2">
          <Button
            size="lg"
            onClick={() => setIsNeighborhoodOpen(true)}
            disabled={!activeHiveId || !canWriteNeighborhood}
          >
            <Megaphone className="h-4 w-4" />
            Eintrag festhalten
          </Button>
          <Button
            size="lg"
            variant="accent"
            onClick={handleCreateLink}
            disabled={!activeHiveId || !canManageMembers}
          >
            <QrCode className="h-4 w-4" />
            Link teilen
          </Button>
        </section>

        {generatedLink && (
          <Card className="space-y-3 p-4">
            <div className="flex items-center gap-2">
              <LinkIcon className="h-4 w-4 text-primary" />
              <p className="font-semibold text-on-surface">Link ist bereit</p>
            </div>
            <p className="rounded-[1.2rem] bg-surface-container-low px-4 py-3 text-xs font-mono text-on-surface-variant break-all">
              {generatedLink}
            </p>
          </Card>
        )}

        <section className="space-y-4">
          <SectionHeader
            overline="Kieznotizen"
            title="Einträge"
            action={<Badge variant="outline">{neighborhoodLogs?.length || 0}</Badge>}
          />

          {neighborhoodLogs && neighborhoodLogs.length > 0 ? (
            <div className="space-y-3">
              {neighborhoodLogs.map((entry) => (
                <Card key={entry.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant={getNeighborhoodKindVariant(entry.kind)}>
                          {getNeighborhoodKindLabel(entry.kind)}
                        </Badge>
                        <span className="text-xs text-on-surface-variant">{new Date(entry.createdAt).toLocaleString("de-DE")}</span>
                      </div>
                      <h3 className="mt-3 font-semibold text-on-surface">{entry.title}</h3>
                    </div>
                    {entry.kind === "incident" && <AlertTriangle className="h-4 w-4 text-error" />}
                  </div>
                  <p className="text-sm leading-6 text-on-surface-variant">{entry.content}</p>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Megaphone}
              title="Noch keine Kieznotiz"
              description="Wenn etwas auffällt, gut läuft oder geklärt werden muss, landet es hier."
            />
          )}
        </section>

        <section className="space-y-4 pb-8">
          <SectionHeader
            overline="Menschen am Stand"
            title="Team & Zugang"
            action={<Badge variant="outline">{members?.length || 0}</Badge>}
          />

          <div className="flex gap-3">
            <Button
              size="lg"
              variant="outline"
              onClick={() => setIsInviteOpen(true)}
              disabled={!activeHiveId || !canManageMembers}
            >
              <UserPlus className="h-4 w-4" />
              Person einladen
            </Button>
          </div>

          {members && members.length > 0 ? (
            <div className="space-y-3">
              {members.map((member) => (
                <Card key={member.id} className="p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary-container text-primary font-semibold">
                        {member.userName?.charAt(0) || member.userEmail?.charAt(0) || "?"}
                      </div>
                      <div>
                        <p className="font-semibold text-on-surface">{member.userName || member.userEmail}</p>
                        <p className="text-xs text-on-surface-variant">{member.userEmail}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge variant={member.role === "owner" ? "gold" : member.role === "admin" ? "sage" : "outline"}>
                        {roleLabels[member.role] || member.role}
                      </Badge>
                      {canManageMembers && member.role !== "owner" && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(member.id)}
                          className="rounded-full p-2 text-error transition-colors hover:bg-error-container/60"
                          aria-label="Person entfernen"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Users}
              title="Noch kein Team am Standort"
              description="Lade die erste Person ein, wenn ihr euch diesen Ort teilt."
            />
          )}
        </section>
      </div>

      <Dialog isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)} title="Person einladen">
        <form onSubmit={handleInvite} className="space-y-4">
          <Input
            label="E-Mail-Adresse"
            type="email"
            value={inviteEmail}
            onChange={(event) => setInviteEmail(event.target.value)}
            placeholder="name@beispiel.de"
            required
          />
          <div className="rounded-[1.3rem] surface-warm px-4 py-3 text-sm leading-6 text-on-surface-variant">
            Neue Personen starten hier zunächst mit einer mitbetreuenden Rolle.
          </div>
          <Button type="submit" size="lg" isLoading={inviteMember.isPending}>
            <Mail className="h-4 w-4" />
            Einladung senden
          </Button>
        </form>
      </Dialog>

      <Dialog
        isOpen={isNeighborhoodOpen}
        onClose={() => setIsNeighborhoodOpen(false)}
        title="Neuen Eintrag festhalten"
      >
        <form onSubmit={handleCreateNeighborhoodEntry} className="space-y-4">
          <div className="space-y-2">
            <label className="ml-1 text-overline text-secondary">Art</label>
            <div className="flex flex-wrap gap-2">
              {NEIGHBORHOOD_KIND_OPTIONS.map((option) => {
                const active = draft.kind === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setDraft((current) => ({ ...current, kind: option.value }))}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-primary text-white"
                        : "bg-surface-container-low text-on-surface-variant"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <Input
            label="Titel"
            value={draft.title}
            onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
            placeholder="Worum geht es?"
            required
          />
          <Textarea
            label="Was ist passiert?"
            value={draft.content}
            onChange={(event) => setDraft((current) => ({ ...current, content: event.target.value }))}
            rows={5}
            placeholder="Zum Beispiel: Nachfrage aus dem Haus, kurz besprochen und geklärt."
            required
          />
          <Button type="submit" size="lg" isLoading={createNeighborhoodLog.isPending}>
            <Sparkles className="h-4 w-4" />
            Eintrag speichern
          </Button>
        </form>
      </Dialog>
    </AppLayout>
  );
}
