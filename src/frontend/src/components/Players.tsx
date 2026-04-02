import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Edit2, Loader2, Plus, Search, Trash2, User } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Player, Team } from "../types/fantasy";

interface PlayersProps {
  teams: Team[];
  players: Player[];
  getPlayerTotal: (player: Player) => number;
  isLoading: boolean;
  onAddPlayer: (
    name: string,
    iplTeam: string,
    fantasyTeamId: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  onUpdatePlayer: (
    id: string,
    name: string,
    iplTeam: string,
    fantasyTeamId: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  onDeletePlayer: (id: string) => Promise<{ ok: boolean; error?: string }>;
}

interface PlayerForm {
  name: string;
  iplTeam: string;
  fantasyTeamId: string;
}

const EMPTY_FORM: PlayerForm = { name: "", iplTeam: "", fantasyTeamId: "" };

export function Players({
  teams,
  players,
  getPlayerTotal,
  isLoading,
  onAddPlayer,
  onUpdatePlayer,
  onDeletePlayer,
}: PlayersProps) {
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [editPlayer, setEditPlayer] = useState<Player | null>(null);
  const [form, setForm] = useState<PlayerForm>(EMPTY_FORM);
  const [editForm, setEditForm] = useState<PlayerForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const filtered = players.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.iplTeam.toLowerCase().includes(search.toLowerCase()) ||
      p.fantasyTeamId.toLowerCase().includes(search.toLowerCase()),
  );

  const handleAdd = async () => {
    if (!form.name.trim() || !form.iplTeam.trim() || !form.fantasyTeamId) {
      toast.error("All fields are required");
      return;
    }
    setSaving(true);
    const result = await onAddPlayer(
      form.name.trim(),
      form.iplTeam.trim().toUpperCase(),
      form.fantasyTeamId,
    );
    setSaving(false);
    if (result.ok) {
      toast.success("Player added!");
      setAddOpen(false);
      setForm(EMPTY_FORM);
    } else {
      toast.error(result.error || "Failed to add player");
    }
  };

  const handleEdit = async () => {
    if (!editPlayer) return;
    if (
      !editForm.name.trim() ||
      !editForm.iplTeam.trim() ||
      !editForm.fantasyTeamId
    ) {
      toast.error("All fields are required");
      return;
    }
    setSaving(true);
    const result = await onUpdatePlayer(
      editPlayer.id,
      editForm.name.trim(),
      editForm.iplTeam.trim().toUpperCase(),
      editForm.fantasyTeamId,
    );
    setSaving(false);
    if (result.ok) {
      toast.success("Player updated!");
      setEditPlayer(null);
    } else {
      toast.error(result.error || "Failed to update player");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    const result = await onDeletePlayer(id);
    if (result.ok) {
      toast.success(`${name} removed`);
    } else {
      toast.error(result.error || "Failed to delete player");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton
            // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
            key={i}
            className="h-12 w-full rounded-lg"
            style={{ background: "rgba(15,23,42,0.7)" }}
          />
        ))}
      </div>
    );
  }

  const getTeamName = (id: string) =>
    teams.find((t) => t.id === id)?.name ?? id;

  return (
    <div data-ocid="players.section">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40"
            style={{ color: "#AAB3C2" }}
          />
          <Input
            data-ocid="players.search_input"
            placeholder="Search by name or IPL team…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            style={{
              background: "rgba(15,23,42,0.8)",
              border: "1px solid rgba(59,130,246,0.25)",
              color: "#fff",
            }}
          />
        </div>
        <Button
          data-ocid="players.open_modal_button"
          onClick={() => {
            setForm(EMPTY_FORM);
            setAddOpen(true);
          }}
          className="font-bold tracking-wide"
          style={{
            background: "linear-gradient(135deg,#FFD700,#f59e0b)",
            color: "#0a0a1a",
            border: "none",
          }}
        >
          <Plus size={16} className="mr-2" />
          Add Player
        </Button>
      </div>

      {/* Table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{
          border: "1px solid rgba(59,130,246,0.2)",
          boxShadow: "0 4px 32px rgba(0,0,0,0.4)",
        }}
      >
        {/* Header */}
        <div
          className="grid grid-cols-12 px-5 py-3 text-xs font-bold uppercase tracking-widest"
          style={{
            background: "rgba(26,58,143,0.3)",
            borderBottom: "1px solid rgba(59,130,246,0.2)",
            color: "#AAB3C2",
          }}
        >
          <span className="col-span-4">Player</span>
          <span className="col-span-2">IPL Team</span>
          <span className="col-span-3">Fantasy Team</span>
          <span className="col-span-1 text-right">Pts</span>
          <span className="col-span-2 text-right">Actions</span>
        </div>

        {/* Rows */}
        <AnimatePresence>
          {filtered.map((player, idx) => {
            const total = getPlayerTotal(player);
            return (
              <motion.div
                key={player.id}
                data-ocid={`players.item.${idx + 1}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: Math.min(idx * 0.02, 0.5) }}
                className="grid grid-cols-12 items-center px-5 py-3"
                style={{
                  background:
                    idx % 2 === 0 ? "rgba(15,23,42,0.7)" : "rgba(11,18,36,0.6)",
                  borderBottom:
                    idx < filtered.length - 1
                      ? "1px solid rgba(59,130,246,0.08)"
                      : "none",
                }}
              >
                <div className="col-span-4 flex items-center gap-2">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      background: "rgba(124,58,237,0.2)",
                      border: "1px solid rgba(124,58,237,0.3)",
                    }}
                  >
                    <User size={12} style={{ color: "#7C3AED" }} />
                  </div>
                  <span
                    className="text-sm font-medium truncate"
                    style={{ color: "#FFFFFF" }}
                  >
                    {player.name}
                  </span>
                </div>
                <div className="col-span-2">
                  <span
                    className="text-xs font-bold px-2 py-0.5 rounded"
                    style={{
                      background: "rgba(124,58,237,0.15)",
                      color: "#A78BFA",
                      border: "1px solid rgba(124,58,237,0.25)",
                    }}
                  >
                    {player.iplTeam}
                  </span>
                </div>
                <div
                  className="col-span-3 text-sm"
                  style={{ color: "#AAB3C2" }}
                >
                  {getTeamName(player.fantasyTeamId)}
                </div>
                <div
                  className="col-span-1 text-right font-bold font-display"
                  style={{ color: "#FFD700" }}
                >
                  {total}
                </div>
                <div className="col-span-2 flex justify-end gap-1">
                  <Button
                    data-ocid={`players.edit_button.${idx + 1}`}
                    size="sm"
                    variant="ghost"
                    className="h-7 w-7 p-0"
                    style={{ color: "#93C5FD" }}
                    onClick={() => {
                      setEditPlayer(player);
                      setEditForm({
                        name: player.name,
                        iplTeam: player.iplTeam,
                        fantasyTeamId: player.fantasyTeamId,
                      });
                    }}
                  >
                    <Edit2 size={13} />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        data-ocid={`players.delete_button.${idx + 1}`}
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        style={{ color: "#FCA5A5" }}
                      >
                        <Trash2 size={13} />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent
                      style={{
                        background: "#0F172A",
                        border: "1px solid rgba(59,130,246,0.2)",
                      }}
                    >
                      <AlertDialogHeader>
                        <AlertDialogTitle style={{ color: "#FFFFFF" }}>
                          Delete Player
                        </AlertDialogTitle>
                        <AlertDialogDescription style={{ color: "#AAB3C2" }}>
                          Remove{" "}
                          <strong style={{ color: "#FFD700" }}>
                            {player.name}
                          </strong>{" "}
                          from the fantasy league?
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel
                          data-ocid="players.cancel_button"
                          style={{
                            background: "rgba(15,23,42,0.8)",
                            color: "#AAB3C2",
                            border: "1px solid rgba(59,130,246,0.2)",
                          }}
                        >
                          Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                          data-ocid="players.confirm_button"
                          onClick={() => handleDelete(player.id, player.name)}
                          style={{
                            background: "rgba(220,38,38,0.8)",
                            color: "#fff",
                          }}
                        >
                          Remove Player
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filtered.length === 0 && (
          <div
            data-ocid="players.empty_state"
            className="text-center py-16"
            style={{ color: "#AAB3C2" }}
          >
            <User size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">No players found.</p>
          </div>
        )}
      </div>

      {/* Add Player Modal */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent
          data-ocid="players.dialog"
          style={{
            background: "#0F172A",
            border: "1px solid rgba(255,215,0,0.2)",
          }}
        >
          <DialogHeader>
            <DialogTitle
              style={{
                color: "#FFD700",
                fontFamily: "BricolageGrotesque, sans-serif",
              }}
            >
              Add Player
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label style={{ color: "#AAB3C2" }}>Player Name</Label>
              <Input
                data-ocid="players.input"
                placeholder="e.g. Virat Kohli"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                style={{
                  background: "rgba(15,23,42,0.8)",
                  border: "1px solid rgba(59,130,246,0.25)",
                  color: "#fff",
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label style={{ color: "#AAB3C2" }}>IPL Team</Label>
              <Input
                placeholder="e.g. RCB"
                value={form.iplTeam}
                onChange={(e) =>
                  setForm((f) => ({ ...f, iplTeam: e.target.value }))
                }
                style={{
                  background: "rgba(15,23,42,0.8)",
                  border: "1px solid rgba(59,130,246,0.25)",
                  color: "#fff",
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label style={{ color: "#AAB3C2" }}>Fantasy Team</Label>
              <Select
                value={form.fantasyTeamId}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, fantasyTeamId: v }))
                }
              >
                <SelectTrigger
                  data-ocid="players.select"
                  style={{
                    background: "rgba(15,23,42,0.8)",
                    border: "1px solid rgba(59,130,246,0.25)",
                    color: "#fff",
                  }}
                >
                  <SelectValue placeholder="Select team…" />
                </SelectTrigger>
                <SelectContent
                  style={{
                    background: "#0F172A",
                    border: "1px solid rgba(59,130,246,0.2)",
                  }}
                >
                  {teams.map((t) => (
                    <SelectItem
                      key={t.id}
                      value={t.id}
                      style={{ color: "#fff" }}
                    >
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              data-ocid="players.cancel_button"
              variant="outline"
              onClick={() => setAddOpen(false)}
              style={{
                background: "transparent",
                border: "1px solid rgba(59,130,246,0.2)",
                color: "#AAB3C2",
              }}
            >
              Cancel
            </Button>
            <Button
              data-ocid="players.submit_button"
              onClick={handleAdd}
              disabled={saving}
              style={{
                background: "linear-gradient(135deg,#FFD700,#f59e0b)",
                color: "#0a0a1a",
                border: "none",
              }}
            >
              {saving ? (
                <Loader2 size={14} className="animate-spin mr-2" />
              ) : null}
              Add Player
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Player Modal */}
      <Dialog
        open={!!editPlayer}
        onOpenChange={(o) => {
          if (!o) setEditPlayer(null);
        }}
      >
        <DialogContent
          data-ocid="players.dialog"
          style={{
            background: "#0F172A",
            border: "1px solid rgba(255,215,0,0.2)",
          }}
        >
          <DialogHeader>
            <DialogTitle
              style={{
                color: "#FFD700",
                fontFamily: "BricolageGrotesque, sans-serif",
              }}
            >
              Edit Player
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label style={{ color: "#AAB3C2" }}>Player Name</Label>
              <Input
                data-ocid="players.input"
                value={editForm.name}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, name: e.target.value }))
                }
                style={{
                  background: "rgba(15,23,42,0.8)",
                  border: "1px solid rgba(59,130,246,0.25)",
                  color: "#fff",
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label style={{ color: "#AAB3C2" }}>IPL Team</Label>
              <Input
                value={editForm.iplTeam}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, iplTeam: e.target.value }))
                }
                style={{
                  background: "rgba(15,23,42,0.8)",
                  border: "1px solid rgba(59,130,246,0.25)",
                  color: "#fff",
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label style={{ color: "#AAB3C2" }}>Fantasy Team</Label>
              <Select
                value={editForm.fantasyTeamId}
                onValueChange={(v) =>
                  setEditForm((f) => ({ ...f, fantasyTeamId: v }))
                }
              >
                <SelectTrigger
                  data-ocid="players.select"
                  style={{
                    background: "rgba(15,23,42,0.8)",
                    border: "1px solid rgba(59,130,246,0.25)",
                    color: "#fff",
                  }}
                >
                  <SelectValue placeholder="Select team…" />
                </SelectTrigger>
                <SelectContent
                  style={{
                    background: "#0F172A",
                    border: "1px solid rgba(59,130,246,0.2)",
                  }}
                >
                  {teams.map((t) => (
                    <SelectItem
                      key={t.id}
                      value={t.id}
                      style={{ color: "#fff" }}
                    >
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              data-ocid="players.cancel_button"
              variant="outline"
              onClick={() => setEditPlayer(null)}
              style={{
                background: "transparent",
                border: "1px solid rgba(59,130,246,0.2)",
                color: "#AAB3C2",
              }}
            >
              Cancel
            </Button>
            <Button
              data-ocid="players.save_button"
              onClick={handleEdit}
              disabled={saving}
              style={{
                background: "linear-gradient(135deg,#FFD700,#f59e0b)",
                color: "#0a0a1a",
                border: "none",
              }}
            >
              {saving ? (
                <Loader2 size={14} className="animate-spin mr-2" />
              ) : null}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
