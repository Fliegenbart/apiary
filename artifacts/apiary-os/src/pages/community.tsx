import { useState } from "react";
import { Link } from "wouter";
import { useListHives, useListMembers, useInviteMember, useCreateInviteLink, useRemoveMember } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { Card, Button, Badge, Dialog, Input } from "@/components/ui";
import { ArrowLeft, UserPlus, Link as LinkIcon, Mail, Trash2 } from "lucide-react";

export default function Community() {
  const { data: hives } = useListHives();
  const [selectedHiveId, setSelectedHiveId] = useState<number | null>(null);
  
  // We just take the first hive for demonstration if none selected, or let user pick.
  const activeHiveId = selectedHiveId || (hives?.[0]?.id ?? 0);
  
  const { data: members, refetch: refetchMembers } = useListMembers(activeHiveId, { query: { enabled: !!activeHiveId }});
  const inviteMember = useInviteMember();
  const createLink = useCreateInviteLink();
  const removeMember = useRemoveMember();

  const [inviteEmail, setInviteEmail] = useState("");
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [generatedLink, setGeneratedLink] = useState("");

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    await inviteMember.mutateAsync({ hiveId: activeHiveId, data: { email: inviteEmail, role: "editor" } });
    refetchMembers();
    setIsInviteOpen(false);
    setInviteEmail("");
  };

  const handleGenerateLink = async () => {
    const res = await createLink.mutateAsync({ hiveId: activeHiveId, data: { role: "viewer" } });
    setGeneratedLink(`${window.location.origin}/invite/${res.token}`);
  };

  const handleRemove = async (memberId: number) => {
    if(confirm("Mitglied wirklich entfernen?")) {
      await removeMember.mutateAsync({ hiveId: activeHiveId, memberId });
      refetchMembers();
    }
  };

  return (
    <AppLayout>
      <div className="p-6 pt-12">
        <Link href="/more" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
        </Link>
        <header className="mb-6">
          <h1 className="text-3xl font-serif font-bold text-foreground">Team & Community</h1>
          <p className="text-muted-foreground mt-2">Verwalten Sie den Zugriff auf Ihre Völker.</p>
        </header>

        {hives && hives.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-4 mb-4 hide-scrollbar">
            {hives.map(h => (
              <button
                key={h.id}
                onClick={() => setSelectedHiveId(h.id)}
                className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all ${activeHiveId === h.id ? 'bg-foreground text-background' : 'bg-white border text-muted-foreground'}`}
              >
                {h.name}
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-3 mb-8">
          <Button onClick={() => setIsInviteOpen(true)} className="flex-1 text-sm"><UserPlus className="w-4 h-4 mr-2" /> Per E-Mail</Button>
          <Button onClick={handleGenerateLink} variant="outline" className="flex-1 text-sm bg-white"><LinkIcon className="w-4 h-4 mr-2" /> Link erstellen</Button>
        </div>

        {generatedLink && (
          <Card className="mb-8 p-4 bg-green-50 border-green-200">
            <p className="text-sm font-medium text-green-800 mb-2">Einladungslink (Leserechte):</p>
            <div className="bg-white p-2 rounded border break-all text-xs font-mono text-muted-foreground select-all">
              {generatedLink}
            </div>
          </Card>
        )}

        <h3 className="font-serif font-bold text-xl mb-4">Mitglieder</h3>
        <div className="space-y-3">
          {members?.map(m => (
            <Card key={m.id} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-stone-100 rounded-full flex items-center justify-center text-stone-500 font-bold">
                  {m.userName?.charAt(0) || m.userEmail?.charAt(0) || '?'}
                </div>
                <div>
                  <p className="font-bold text-sm">{m.userName || m.userEmail}</p>
                  <p className="text-xs text-muted-foreground capitalize">{m.role}</p>
                </div>
              </div>
              {m.role !== 'owner' && (
                <button onClick={() => handleRemove(m.id)} className="p-2 text-destructive hover:bg-destructive/10 rounded-full transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </Card>
          ))}
          {members?.length === 0 && <p className="text-muted-foreground text-sm text-center py-4">Noch keine Mitglieder.</p>}
        </div>
      </div>

      <Dialog isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)} title="Mitglied einladen">
        <form onSubmit={handleInvite} className="space-y-4">
          <Input type="email" label="E-Mail Adresse" placeholder="imker@beispiel.de" required value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} />
          <p className="text-xs text-muted-foreground">Der Benutzer erhält Bearbeitungsrechte für dieses Volk.</p>
          <Button type="submit" size="lg" className="mt-4" isLoading={inviteMember.isPending}><Mail className="w-4 h-4 mr-2"/> Einladung senden</Button>
        </form>
      </Dialog>
    </AppLayout>
  );
}
