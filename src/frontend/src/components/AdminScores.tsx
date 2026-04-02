import { Input } from "@/components/ui/input";
import { ChevronLeft, ChevronRight, Loader2, Search } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import type { Player, Team } from "../types/fantasy";

const MATCHES = Array.from({ length: 16 }, (_, i) => `M${i + 1}`);

interface AdminScoresProps {
  teams: Team[];
  players: Player[];
  savingRows: Set<string>;
  getPlayerTotal: (player: Player) => number;
  onUpdateScore: (
    playerId: string,
    matchIndex: number,
    score: number,
  ) => Promise<{ ok: boolean; error?: string }>;
}

interface CellEdit {
  playerId: string;
  matchIndex: number;
  value: string;
}

export function AdminScores({
  teams,
  players,
  savingRows,
  getPlayerTotal,
  onUpdateScore,
}: AdminScoresProps) {
  const [search, setSearch] = useState("");
  const [activeEdit, setActiveEdit] = useState<CellEdit | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = players.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.fantasyTeamId.toLowerCase().includes(search.toLowerCase()) ||
      p.iplTeam.toLowerCase().includes(search.toLowerCase()),
  );

  const sorted = [...filtered].sort((a, b) => {
    if (a.fantasyTeamId < b.fantasyTeamId) return -1;
    if (a.fantasyTeamId > b.fantasyTeamId) return 1;
    return a.name.localeCompare(b.name);
  });

  const getTeamName = (id: string) =>
    teams.find((t) => t.id === id)?.name ?? id;

  const handleCellClick = (
    playerId: string,
    matchIndex: number,
    currentValue: number,
  ) => {
    setActiveEdit({ playerId, matchIndex, value: String(currentValue) });
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleCellBlur = async () => {
    if (!activeEdit) return;
    const { playerId, matchIndex, value } = activeEdit;
    setActiveEdit(null);
    const numVal = Number.parseInt(value, 10);
    if (Number.isNaN(numVal) || numVal < 0) {
      toast.error("Score must be a non-negative number");
      return;
    }
    const player = players.find((p) => p.id === playerId);
    if (!player) return;
    const currentScore = Number(player.scores[matchIndex] ?? 0n);
    if (currentScore === numVal) return;
    const result = await onUpdateScore(playerId, matchIndex, numVal);
    if (result.ok) {
      toast.success("Score updated");
    } else {
      toast.error(result.error || "Failed to save score");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      handleCellBlur();
    }
    if (e.key === "Escape") {
      setActiveEdit(null);
    }
  };

  return (
    <div data-ocid="scores.section">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40"
            style={{ color: "#AAB3C2" }}
          />
          <Input
            data-ocid="scores.search_input"
            placeholder="Filter by player name, IPL team, or fantasy team…"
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
        <div
          className="flex items-center gap-2 text-xs"
          style={{ color: "#AAB3C2" }}
        >
          <ChevronLeft size={14} />
          <span>Scroll horizontally</span>
          <ChevronRight size={14} />
        </div>
      </div>

      <div
        className="rounded-xl overflow-auto"
        style={{
          border: "1px solid rgba(59,130,246,0.2)",
          boxShadow: "0 4px 32px rgba(0,0,0,0.5)",
          maxHeight: "calc(100vh - 320px)",
        }}
      >
        <table className="w-full border-collapse" style={{ minWidth: "900px" }}>
          {/* Sticky header */}
          <thead
            style={{
              position: "sticky",
              top: 0,
              background: "#0B1224",
              zIndex: 10,
              borderBottom: "1px solid rgba(59,130,246,0.25)",
            }}
          >
            <tr>
              <th
                className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest"
                style={{
                  color: "#AAB3C2",
                  background: "rgba(26,58,143,0.35)",
                  position: "sticky",
                  left: 0,
                  zIndex: 20,
                  minWidth: "160px",
                  borderRight: "1px solid rgba(59,130,246,0.2)",
                }}
              >
                Player
              </th>
              <th
                className="text-left px-3 py-3 text-xs font-bold uppercase tracking-widest"
                style={{
                  color: "#AAB3C2",
                  background: "rgba(26,58,143,0.35)",
                  minWidth: "90px",
                  borderRight: "1px solid rgba(59,130,246,0.1)",
                }}
              >
                Team
              </th>
              {MATCHES.map((m) => (
                <th
                  key={m}
                  className="px-2 py-3 text-xs font-bold uppercase tracking-widest text-center"
                  style={{
                    color: "#AAB3C2",
                    background: "rgba(26,58,143,0.35)",
                    minWidth: "52px",
                    borderRight: "1px solid rgba(59,130,246,0.08)",
                  }}
                >
                  {m}
                </th>
              ))}
              <th
                className="px-4 py-3 text-xs font-bold uppercase tracking-widest text-right"
                style={{
                  color: "#FFD700",
                  background: "rgba(26,58,143,0.35)",
                  minWidth: "70px",
                  position: "sticky",
                  right: 0,
                  zIndex: 20,
                  borderLeft: "1px solid rgba(255,215,0,0.15)",
                }}
              >
                Total
              </th>
            </tr>
          </thead>

          <tbody>
            {sorted.map((player, rowIdx) => {
              const isSaving = savingRows.has(player.id);
              const total = getPlayerTotal(player);
              return (
                <tr
                  key={player.id}
                  data-ocid={`scores.row.${rowIdx + 1}`}
                  style={{
                    background:
                      rowIdx % 2 === 0
                        ? "rgba(15,23,42,0.7)"
                        : "rgba(11,18,36,0.6)",
                    borderBottom: "1px solid rgba(59,130,246,0.07)",
                    opacity: isSaving ? 0.7 : 1,
                  }}
                >
                  {/* Player name - sticky */}
                  <td
                    className="px-4 py-2"
                    style={{
                      position: "sticky",
                      left: 0,
                      background: rowIdx % 2 === 0 ? "#0F172A" : "#0B1830",
                      zIndex: 5,
                      borderRight: "1px solid rgba(59,130,246,0.15)",
                    }}
                  >
                    <div className="flex items-center gap-2">
                      {isSaving && (
                        <Loader2
                          size={12}
                          className="animate-spin flex-shrink-0"
                          style={{ color: "#FFD700" }}
                        />
                      )}
                      <span
                        className="text-sm font-medium whitespace-nowrap"
                        style={{ color: "#FFFFFF" }}
                      >
                        {player.name}
                      </span>
                    </div>
                  </td>

                  {/* Fantasy Team */}
                  <td
                    className="px-3 py-2"
                    style={{ borderRight: "1px solid rgba(59,130,246,0.08)" }}
                  >
                    <span
                      className="text-xs font-semibold px-2 py-0.5 rounded"
                      style={{
                        background: "rgba(26,58,143,0.25)",
                        color: "#93C5FD",
                        border: "1px solid rgba(59,130,246,0.2)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {getTeamName(player.fantasyTeamId)}
                    </span>
                  </td>

                  {/* Score cells */}
                  {player.scores.map((score, mIdx) => {
                    const isEditing =
                      activeEdit?.playerId === player.id &&
                      activeEdit?.matchIndex === mIdx;
                    const val = Number(score);
                    return (
                      <td
                        // biome-ignore lint/suspicious/noArrayIndexKey: match index is stable
                        key={mIdx}
                        data-ocid="scores.canvas_target"
                        className="text-center px-1 py-1"
                        style={{
                          borderRight: "1px solid rgba(59,130,246,0.06)",
                        }}
                      >
                        {isEditing ? (
                          <input
                            ref={inputRef}
                            type="number"
                            min="0"
                            value={activeEdit.value}
                            onChange={(e) =>
                              setActiveEdit((prev) =>
                                prev
                                  ? { ...prev, value: e.target.value }
                                  : prev,
                              )
                            }
                            onBlur={handleCellBlur}
                            onKeyDown={handleKeyDown}
                            className="w-12 h-8 text-center text-sm font-bold rounded outline-none"
                            style={{
                              background: "rgba(255,215,0,0.1)",
                              border: "1px solid rgba(255,215,0,0.5)",
                              color: "#FFD700",
                            }}
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              handleCellClick(player.id, mIdx, val)
                            }
                            className="w-12 h-8 rounded text-sm font-bold transition-colors hover:bg-yellow-900/20"
                            style={{
                              color: val > 0 ? "#FFD700" : "#AAB3C2",
                              background: "transparent",
                              cursor: "pointer",
                            }}
                          >
                            {val}
                          </button>
                        )}
                      </td>
                    );
                  })}

                  {/* Total - sticky right */}
                  <td
                    className="px-4 py-2 text-right"
                    style={{
                      position: "sticky",
                      right: 0,
                      background: rowIdx % 2 === 0 ? "#0F172A" : "#0B1830",
                      zIndex: 5,
                      borderLeft: "1px solid rgba(255,215,0,0.15)",
                    }}
                  >
                    <span
                      className="font-display font-bold text-sm"
                      style={{ color: "#FFD700" }}
                    >
                      {total}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {sorted.length === 0 && (
          <div
            data-ocid="scores.empty_state"
            className="text-center py-16"
            style={{ color: "#AAB3C2" }}
          >
            <p className="text-sm">No players found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}
