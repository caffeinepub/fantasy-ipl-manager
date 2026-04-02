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
import { Skeleton } from "@/components/ui/skeleton";
import { Edit2, Loader2, Plus, Search, Trash2, Users } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Player, Team } from "../types/fantasy";

interface TeamsProps {
  teams: Team[];
  players: Player[];
  getTeamScore: (teamId: string) => number;
  isLoading: boolean;
  onAddTeam: (
    id: string,
    name: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  onUpdateTeam: (
    id: string,
    name: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  onDeleteTeam: (id: string) => Promise<{ ok: boolean; error?: string }>;
}

export function Teams({
  teams,
  players,
  getTeamScore,
  isLoading,
  onAddTeam,
  onUpdateTeam,
  onDeleteTeam,
}: TeamsProps) {
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [editTeam, setEditTeam] = useState<Team | null>(null);
  const [newId, setNewId] = useState("");
  const [newName, setNewName] = useState("");
  const [editName, setEditName] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = teams.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.id.toLowerCase().includes(search.toLowerCase()),
  );

  const handleAdd = async () => {
    if (!newId.trim() || !newName.trim()) {
      toast.error("Team ID and Name are required");
      return;
    }
    setSaving(true);
    const result = await onAddTeam(newId.trim().toUpperCase(), newName.trim());
    setSaving(false);
    if (result.ok) {
      toast.success("Team added successfully!");
      setAddOpen(false);
      setNewId("");
      setNewName("");
    } else {
      toast.error(result.error || "Failed to add team");
    }
  };

  const handleEdit = async () => {
    if (!editTeam || !editName.trim()) {
      toast.error("Team name is required");
      return;
    }
    setSaving(true);
    const result = await onUpdateTeam(editTeam.id, editName.trim());
    setSaving(false);
    if (result.ok) {
      toast.success("Team updated!");
      setEditTeam(null);
    } else {
      toast.error(result.error || "Failed to update team");
    }
  };

  const handleDelete = async (teamId: string) => {
    const result = await onDeleteTeam(teamId);
    if (result.ok) {
      toast.success("Team deleted");
    } else {
      toast.error(result.error || "Failed to delete team");
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton
            // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
            key={i}
            className="h-48 rounded-xl"
            style={{ background: "rgba(15,23,42,0.7)" }}
          />
        ))}
      </div>
    );
  }

  return (
    <div data-ocid="teams.section">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40"
            style={{ color: "#AAB3C2" }}
          />
          <Input
            data-ocid="teams.search_input"
            placeholder="Search teams…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 ipl-input"
            style={{
              background: "rgba(15,23,42,0.8)",
              border: "1px solid rgba(59,130,246,0.25)",
              color: "#fff",
            }}
          />
        </div>
        <Button
          data-ocid="teams.open_modal_button"
          onClick={() => setAddOpen(true)}
          className="font-bold tracking-wide"
          style={{
            background: "linear-gradient(135deg, #FFD700, #f59e0b)",
            color: "#0a0a1a",
            border: "none",
          }}
        >
          <Plus size={16} className="mr-2" />
          Add Team
        </Button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filtered.map((team, idx) => {
            const teamPlayers = players.filter(
              (p) => p.fantasyTeamId === team.id,
            );
            const score = getTeamScore(team.id);
            return (
              <motion.div
                key={team.id}
                data-ocid={`teams.item.${idx + 1}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: idx * 0.04, duration: 0.3 }}
                className="ipl-card p-5 flex flex-col gap-4 transition-all duration-200 hover:scale-[1.01]"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <div
                      className="text-xs font-bold uppercase tracking-widest mb-1"
                      style={{ color: "#FFD700" }}
                    >
                      {team.id}
                    </div>
                    <h3
                      className="font-display font-bold text-lg"
                      style={{ color: "#FFFFFF" }}
                    >
                      {team.name}
                    </h3>
                  </div>
                  <div className="text-right">
                    <div
                      className="text-xs uppercase tracking-wide mb-1"
                      style={{ color: "#AAB3C2" }}
                    >
                      Score
                    </div>
                    <div
                      className="font-display font-bold text-xl"
                      style={{ color: "#FFD700" }}
                    >
                      {score.toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Players List */}
                <div
                  className="rounded-lg p-3"
                  style={{
                    background: "rgba(26,58,143,0.1)",
                    border: "1px solid rgba(59,130,246,0.15)",
                  }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Users size={13} style={{ color: "#AAB3C2" }} />
                    <span
                      className="text-xs uppercase tracking-wider"
                      style={{ color: "#AAB3C2" }}
                    >
                      Players
                    </span>
                  </div>
                  {teamPlayers.length === 0 ? (
                    <p className="text-xs italic" style={{ color: "#AAB3C2" }}>
                      No players yet
                    </p>
                  ) : (
                    <ul className="space-y-1">
                      {teamPlayers.map((p) => (
                        <li key={p.id} className="text-sm flex justify-between">
                          <span style={{ color: "#E2E8F0" }}>{p.name}</span>
                          <span
                            className="text-xs"
                            style={{ color: "#7C3AED" }}
                          >
                            {p.iplTeam}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    data-ocid={`teams.edit_button.${idx + 1}`}
                    size="sm"
                    variant="outline"
                    className="flex-1 text-xs font-semibold"
                    style={{
                      background: "rgba(26,58,143,0.2)",
                      border: "1px solid rgba(59,130,246,0.3)",
                      color: "#93C5FD",
                    }}
                    onClick={() => {
                      setEditTeam(team);
                      setEditName(team.name);
                    }}
                  >
                    <Edit2 size={13} className="mr-1" />
                    Rename
                  </Button>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        data-ocid={`teams.delete_button.${idx + 1}`}
                        size="sm"
                        variant="outline"
                        className="flex-1 text-xs font-semibold"
                        style={{
                          background: "rgba(220,38,38,0.1)",
                          border: "1px solid rgba(220,38,38,0.3)",
                          color: "#FCA5A5",
                        }}
                      >
                        <Trash2 size={13} className="mr-1" />
                        Delete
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
                          Delete Team
                        </AlertDialogTitle>
                        <AlertDialogDescription style={{ color: "#AAB3C2" }}>
                          Are you sure you want to delete{" "}
                          <strong style={{ color: "#FFD700" }}>
                            {team.name}
                          </strong>
                          ? This will also remove all its players.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel
                          data-ocid="teams.cancel_button"
                          style={{
                            background: "rgba(15,23,42,0.8)",
                            color: "#AAB3C2",
                            border: "1px solid rgba(59,130,246,0.2)",
                          }}
                        >
                          Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                          data-ocid="teams.confirm_button"
                          onClick={() => handleDelete(team.id)}
                          style={{
                            background: "rgba(220,38,38,0.8)",
                            color: "#fff",
                          }}
                        >
                          Delete Team
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div
          data-ocid="teams.empty_state"
          className="text-center py-20"
          style={{ color: "#AAB3C2" }}
        >
          <Users size={48} className="mx-auto mb-4 opacity-20" />
          <p className="text-base">No teams found.</p>
        </div>
      )}

      {/* Add Team Modal */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent
          data-ocid="teams.dialog"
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
              Add New Team
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label style={{ color: "#AAB3C2" }}>Team ID</Label>
              <Input
                data-ocid="teams.input"
                placeholder="e.g. XYZ"
                value={newId}
                onChange={(e) => setNewId(e.target.value)}
                style={{
                  background: "rgba(15,23,42,0.8)",
                  border: "1px solid rgba(59,130,246,0.25)",
                  color: "#fff",
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label style={{ color: "#AAB3C2" }}>Team Name</Label>
              <Input
                placeholder="e.g. Thunder Kings"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                style={{
                  background: "rgba(15,23,42,0.8)",
                  border: "1px solid rgba(59,130,246,0.25)",
                  color: "#fff",
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              data-ocid="teams.cancel_button"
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
              data-ocid="teams.submit_button"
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
              Add Team
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Team Modal */}
      <Dialog
        open={!!editTeam}
        onOpenChange={(o) => {
          if (!o) setEditTeam(null);
        }}
      >
        <DialogContent
          data-ocid="teams.dialog"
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
              Rename Team
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label style={{ color: "#AAB3C2" }}>New Name</Label>
              <Input
                data-ocid="teams.input"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleEdit()}
                style={{
                  background: "rgba(15,23,42,0.8)",
                  border: "1px solid rgba(59,130,246,0.25)",
                  color: "#fff",
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              data-ocid="teams.cancel_button"
              variant="outline"
              onClick={() => setEditTeam(null)}
              style={{
                background: "transparent",
                border: "1px solid rgba(59,130,246,0.2)",
                color: "#AAB3C2",
              }}
            >
              Cancel
            </Button>
            <Button
              data-ocid="teams.save_button"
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
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
