import { Toaster } from "@/components/ui/sonner";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { AdminScores } from "./components/AdminScores";
import { Leaderboard } from "./components/Leaderboard";
import { Players } from "./components/Players";
import { Teams } from "./components/Teams";
import { useFantasyData } from "./hooks/useFantasyData";

const TABS = [
  { id: "leaderboard", label: "Leaderboard" },
  { id: "teams", label: "Teams" },
  { id: "players", label: "Players" },
  { id: "scores", label: "Match Scores" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>("leaderboard");
  const {
    teams,
    players,
    isLoading,
    savingRows,
    addTeam,
    updateTeam,
    deleteTeam,
    addPlayer,
    updatePlayer,
    deletePlayer,
    updateMatchScore,
    getTeamScore,
    getPlayerTotal,
  } = useFantasyData();

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: "linear-gradient(160deg,#060A14 0%,#0B1224 100%)",
        fontFamily: "Satoshi,system-ui,sans-serif",
      }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-50 flex items-center justify-between px-6 py-4"
        style={{
          background: "rgba(7,11,22,0.95)",
          borderBottom: "1px solid rgba(59,130,246,0.15)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">🏏</span>
          <div>
            <h1
              className="font-display font-bold text-lg tracking-widest uppercase leading-none"
              style={{ color: "#FFD700" }}
            >
              Fantasy IPL
            </h1>
            <p
              className="text-xs tracking-wider uppercase"
              style={{ color: "#AAB3C2" }}
            >
              Manager
            </p>
          </div>
        </div>

        {/* Desktop tab nav */}
        <nav className="hidden sm:flex items-center gap-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              data-ocid={`nav.${tab.id}.link`}
              onClick={() => setActiveTab(tab.id)}
              className="relative px-4 py-2 text-sm font-semibold rounded-lg transition-colors"
              style={{
                color: activeTab === tab.id ? "#FFD700" : "#AAB3C2",
                background:
                  activeTab === tab.id ? "rgba(255,215,0,0.08)" : "transparent",
              }}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div
                  layoutId="tab-underline"
                  className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full"
                  style={{ background: "#FFD700" }}
                />
              )}
            </button>
          ))}
        </nav>
      </header>

      {/* Hero band */}
      <div
        className="py-6 px-6 text-center"
        style={{
          background:
            "linear-gradient(180deg, rgba(26,58,143,0.15) 0%, transparent 100%)",
          borderBottom: "1px solid rgba(59,130,246,0.1)",
        }}
      >
        <p
          className="text-xs font-bold uppercase tracking-[0.3em] mb-1"
          style={{ color: "#FFD700" }}
        >
          IPL 2025 Season
        </p>
        <h2
          className="font-display text-3xl sm:text-4xl font-bold tracking-tight"
          style={{ color: "#FFFFFF" }}
        >
          Fantasy League Dashboard
        </h2>
        <p className="text-sm mt-2" style={{ color: "#AAB3C2" }}>
          {teams.length} Teams &middot; {players.length} Players &middot; 16
          Matches
        </p>
      </div>

      {/* Mobile Tab Nav */}
      <nav
        className="sm:hidden flex overflow-x-auto border-b px-4"
        style={{
          borderColor: "rgba(59,130,246,0.15)",
          background: "rgba(7,11,22,0.9)",
        }}
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-ocid={`nav.${tab.id}.link`}
            onClick={() => setActiveTab(tab.id)}
            className="flex-shrink-0 px-4 py-3 text-sm font-semibold transition-colors relative"
            style={{ color: activeTab === tab.id ? "#FFD700" : "#AAB3C2" }}
          >
            {tab.label}
            {activeTab === tab.id && (
              <div
                className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full"
                style={{ background: "#FFD700" }}
              />
            )}
          </button>
        ))}
      </nav>

      {/* Main content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {activeTab === "leaderboard" && (
              <Leaderboard
                teams={teams}
                getTeamScore={getTeamScore}
                isLoading={isLoading}
              />
            )}
            {activeTab === "teams" && (
              <Teams
                teams={teams}
                players={players}
                getTeamScore={getTeamScore}
                isLoading={isLoading}
                onAddTeam={addTeam}
                onUpdateTeam={updateTeam}
                onDeleteTeam={deleteTeam}
              />
            )}
            {activeTab === "players" && (
              <Players
                teams={teams}
                players={players}
                getPlayerTotal={getPlayerTotal}
                isLoading={isLoading}
                onAddPlayer={addPlayer}
                onUpdatePlayer={updatePlayer}
                onDeletePlayer={deletePlayer}
              />
            )}
            {activeTab === "scores" && (
              <AdminScores
                teams={teams}
                players={players}
                savingRows={savingRows}
                getPlayerTotal={getPlayerTotal}
                onUpdateScore={updateMatchScore}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer
        className="py-5 px-6"
        style={{
          background: "rgba(7,11,22,0.9)",
          borderTop: "1px solid rgba(59,130,246,0.12)",
        }}
      >
        <div
          className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
          style={{ color: "#AAB3C2" }}
        >
          <div className="flex items-center gap-2">
            <span className="text-base">🏏</span>
            <span
              className="font-bold tracking-wide"
              style={{ color: "#FFD700" }}
            >
              Fantasy IPL Manager
            </span>
          </div>
          <div className="flex gap-5">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className="hover:text-white transition-colors"
                style={{ color: "#AAB3C2" }}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <p>
            &copy; {new Date().getFullYear()}. Built with{" "}
            <span style={{ color: "#FFD700" }}>♥</span> using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
              style={{ color: "#FFD700" }}
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#0F172A",
            border: "1px solid rgba(255,215,0,0.3)",
            color: "#FFFFFF",
          },
        }}
      />
    </div>
  );
}
