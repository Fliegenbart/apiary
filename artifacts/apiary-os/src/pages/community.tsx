import { useState } from "react";
import { Link } from "wouter";
import {
  useGetMe,
  useListHives,
  useListMembers,
  useInviteMember,
  useCreateInviteLink,
  useRemoveMember,
  getListMembersQueryKey,
} from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { Card, Button, Badge, Dialog, Input } from "@/components/ui";
import { ArrowLeft, ChevronRight, Link as LinkIcon, Mail, Sparkles, Trash2, UserPlus, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Community() {
  const { data: currentUser } = useGetMe();
  const { data: hives } = useListHives();
  const [selectedHiveId, setSelectedHiveId] = useState<number | null>(null);

  const activeHiveId = selectedHiveId || (hives?.[0]?.id ?? 0);

  const { data: members, refetch: refetchMembers } = useListMembers(activeHiveId || 1, {
    query: {
      enabled: !!activeHiveId,
      queryKey: getListMembersQueryKey(activeHiveId || 1),
    },
  });
  const inviteMember = useInviteMember();
  const createLink = useCreateInviteLink();
  const removeMember = useRemoveMember();

  const [inviteEmail, setInviteEmail] = useState("");
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [generatedLink, setGeneratedLink] = useState("");

  const currentMembership = members?.find((member) => member.userEmail === currentUser?.email);
  const canManageMembers = currentMembership?.role === "owner" || currentMembership?.role === "admin";
  const roleLabels: Record<string, string> = {
    viewer: "Leser",
    editor: "Bearbeiter",
    admin: "Admin",
    owner: "Besitzer",
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageMembers) return;
    await inviteMember.mutateAsync({ hiveId: activeHiveId, data: { email: inviteEmail, role: "editor" } });
    refetchMembers();
    setIsInviteOpen(false);
    setInviteEmail("");
  };

  const handleGenerateLink = async () => {
    if (!canManageMembers) return;
    const res = await createLink.mutateAsync({ hiveId: activeHiveId, data: { role: "viewer" } });
    setGeneratedLink(`${window.location.origin}/invite/${res.token}`);
  };

  const handleRemove = async (memberId: number) => {
    if (!canManageMembers) return;
    if (confirm("Mitglied wirklich entfernen?")) {
      await removeMember.mutateAsync({ hiveId: activeHiveId, memberId });
      refetchMembers();
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6 px-5 pt-6 pb-8">
        <div className="flex items-center justify-between">
          <Link
            href="/more"
            className="inline-flex items-center gap-2 rounded-full bg-surface-container-low px-4 py-2 text-sm font-semibold text-on-surface-variant transition-colors hover:text-on-surface"
          >
            <ArrowLeft className="h-4 w-4" />
            Zurück
          </Link>
          <Badge variant="outline">{members?.length ?? 0} Personen</Badge>
        </div>

        <section className="relative overflow-hidden rounded-[2rem] bg-primary-container p-6 text-white shadow-[0_24px_60px_rgba(6,27,14,0.22)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,186,53,0.18),transparent_26%)]" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/65">Gemeinschaft</p>
              <h1 className="mt-3 font-sans text-4xl font-bold tracking-tight text-white">Wer an diesem Volk mitarbeitet</h1>
              <p className="mt-2 max-w-[20rem] text-sm leading-6 text-white/80">
                Lade Personen ein und lege fest, wer sehen, bearbeiten oder verwalten darf.
              </p>
            </div>
            <div className="rounded-full bg-white/10 p-3 text-tertiary-fixed-dim backdrop-blur-md">
              <Users className="h-5 w-5" />
            </div>
          </div>
        </section>

        {hives && hives.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {hives.map((hive) => {
              const active = activeHiveId === hive.id;

              return (
                <button
                  key={hive.id}
                  onClick={() => setSelectedHiveId(hive.id)}
                  className={cn(
                    "whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-all",
                    active
                      ? "bg-primary text-white shadow-[0_12px_25px_rgba(6,27,14,0.18)]"
                      : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high",
                  )}
                >
                  {hive.name}
                </button>
              );
            })}
          </div>
        )}

        <section className="grid gap-3 sm:grid-cols-2">
          <Button onClick={() => setIsInviteOpen(true)} disabled={!canManageMembers || !activeHiveId} className="w-full" size="lg">
            <UserPlus className="h-4 w-4" />
            Mitglied einladen
          </Button>
          <Button
            onClick={handleGenerateLink}
            disabled={!canManageMembers || !activeHiveId}
            variant="outline"
            className="w-full bg-surface-container-low"
            size="lg"
          >
            <LinkIcon className="h-4 w-4" />
            Link erstellen
          </Button>
        </section>

        {!canManageMembers && activeHiveId ? (
          <p className="text-xs text-on-surface-variant">
            Du kannst dieses Volk nur ansehen. Einladen und Bearbeiten ist für Besitzer und Admins reserviert.
          </p>
        ) : null}

        {generatedLink && (
          <Card className="space-y-3 bg-secondary-container/70">
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="h-4 w-4" />
              <p className="text-sm font-semibold">Einladungslink bereit</p>
            </div>
            <div className="rounded-2xl bg-surface-container-lowest px-4 py-3 text-xs font-mono break-all text-on-surface-variant select-all">
              {generatedLink}
            </div>
          </Card>
        )}

        <section className="space-y-4 pb-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Mitglieder</p>
              <h2 className="mt-1 font-sans text-3xl font-bold text-primary">Team</h2>
            </div>
          </div>

          <div className="space-y-3">
            {members?.map((member) => (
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
                    <Badge variant="outline" className="capitalize">
                      {roleLabels[member.role] || member.role}
                    </Badge>
                    {canManageMembers && member.role !== "owner" ? (
                      <button
                        onClick={() => handleRemove(member.id)}
                        className="rounded-full p-2 text-error transition-colors hover:bg-error-container/50"
                        aria-label="Remove member"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                </div>
              </Card>
            ))}
            {members?.length === 0 && (
              <Card className="space-y-3 px-6 py-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[1.5rem] bg-secondary-container text-primary">
                  <Users className="h-6 w-6" />
                </div>
                <p className="font-sans text-2xl font-semibold text-on-surface">Noch kein Team</p>
                <p className="text-sm leading-6 text-on-surface-variant">Lade die erste Person ein, die dieses Volk mitbetreut.</p>
              </Card>
            )}
          </div>
        </section>
      </div>

      <Dialog isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)} title="Mitglied einladen">
        <form onSubmit={handleInvite} className="space-y-4">
          <Input
            type="email"
            label="E-Mail-Adresse"
            placeholder="imker@beispiel.de"
            required
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
          />
          <p className="text-xs text-on-surface-variant">Die eingeladene Person kann dieses Volk bearbeiten.</p>
          <Button type="submit" size="lg" className="mt-4" isLoading={inviteMember.isPending} disabled={!canManageMembers}>
            <Mail className="h-4 w-4" />
            Einladung senden
          </Button>
        </form>
      </Dialog>
    </AppLayout>
  );
}
