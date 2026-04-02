import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, Trophy } from "lucide-react";
import { motion } from "motion/react";
import type { Team } from "../types/fantasy";

interface LeaderboardProps {
  teams: Team[];
  getTeamScore: (teamId: string) => number;
  isLoading: boolean;
}

export function Leaderboard({
  teams,
  getTeamScore,
  isLoading,
}: LeaderboardProps) {
  const ranked = [...teams]
    .map((t) => ({ ...t, total: getTeamScore(t.id) }))
    .sort((a, b) => b.total - a.total);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton
            // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
            key={i}
            className="h-14 w-full rounded-xl"
            style={{ background: "rgba(15,23,42,0.7)" }}
          />
        ))}
      </div>
    );
  }

  return (
    <div data-ocid="leaderboard.section">
      <div className="flex items-center gap-3 mb-6">
        <Trophy size={22} style={{ color: "#FFD700" }} />
        <h2
          className="font-display text-xl font-bold tracking-widest uppercase"
          style={{ color: "#FFD700" }}
        >
          Season Standings
        </h2>
      </div>

      <div
        className="rounded-xl overflow-hidden"
        style={{
          border: "1px solid rgba(59,130,246,0.2)",
          boxShadow: "0 4px 32px rgba(0,0,0,0.5)",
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
          <span className="col-span-2">Rank</span>
          <span className="col-span-7">Team</span>
          <span className="col-span-3 text-right">Total Score</span>
        </div>

        {/* Rows */}
        {ranked.map((team, idx) => {
          const isFirst = idx === 0;
          return (
            <motion.div
              key={team.id}
              data-ocid={`leaderboard.item.${idx + 1}`}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.04, duration: 0.3 }}
              className="grid grid-cols-12 items-center px-5 py-4 transition-colors"
              style={{
                background: isFirst
                  ? "linear-gradient(135deg, rgba(58,47,18,0.7) 0%, rgba(42,35,10,0.5) 100%)"
                  : idx % 2 === 0
                    ? "rgba(15,23,42,0.6)"
                    : "rgba(11,18,36,0.6)",
                borderBottom:
                  idx < ranked.length - 1
                    ? "1px solid rgba(59,130,246,0.1)"
                    : "none",
              }}
            >
              {/* Rank */}
              <div className="col-span-2 flex items-center gap-2">
                {isFirst ? (
                  <span className="text-2xl leading-none">🏆</span>
                ) : (
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                    style={{
                      background: "rgba(26,58,143,0.4)",
                      color: "#AAB3C2",
                      border: "1px solid rgba(59,130,246,0.2)",
                    }}
                  >
                    {idx + 1}
                  </span>
                )}
              </div>

              {/* Team Name */}
              <div className="col-span-7">
                <span
                  className="font-display font-bold text-base tracking-wide"
                  style={{ color: isFirst ? "#FFD700" : "#FFFFFF" }}
                >
                  {team.name}
                </span>
                {isFirst && (
                  <span
                    className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full"
                    style={{
                      background: "rgba(255,215,0,0.15)",
                      color: "#FFD700",
                      border: "1px solid rgba(255,215,0,0.3)",
                    }}
                  >
                    LEADER
                  </span>
                )}
              </div>

              {/* Score */}
              <div className="col-span-3 text-right">
                <span
                  className="font-display font-bold text-lg"
                  style={{ color: isFirst ? "#FFD700" : "#FFFFFF" }}
                >
                  {team.total.toLocaleString()}
                </span>
              </div>
            </motion.div>
          );
        })}

        {ranked.length === 0 && (
          <div
            data-ocid="leaderboard.empty_state"
            className="text-center py-16"
            style={{ color: "#AAB3C2" }}
          >
            <TrendingUp size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">No teams yet. Add teams to see standings.</p>
          </div>
        )}
      </div>
    </div>
  );
}
